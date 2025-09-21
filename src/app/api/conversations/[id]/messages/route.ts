import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// GET - Buscar mensagens de uma conversa
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const conversationId = id
    const userId = session.user.id
    const { searchParams } = new URL(req.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '50')
    const offset = (page - 1) * limit

    // Verificar se o usuário tem acesso à conversa
    const conversation = await prisma.conversation.findFirst({
      where: {
        id: conversationId,
        OR: [
          { participant1Id: userId },
          { participant2Id: userId }
        ]
      }
    })

    if (!conversation) {
      return NextResponse.json(
        { error: 'Conversa não encontrada ou sem permissão' },
        { status: 404 }
      )
    }

    // Buscar mensagens
    const messages = await prisma.message.findMany({
      where: {
        conversationId,
        isDeleted: false
      },
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            avatar: true,
            role: true
          }
        },
        receiver: {
          select: {
            id: true,
            name: true,
            avatar: true,
            role: true
          }
        }
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset
    })

    // Contar total de mensagens
    const totalMessages = await prisma.message.count({
      where: {
        conversationId,
        isDeleted: false
      }
    })

    // Marcar mensagens como lidas (apenas as que o usuário recebeu)
    await prisma.message.updateMany({
      where: {
        conversationId,
        receiverId: userId,
        isRead: false
      },
      data: {
        isRead: true,
        readAt: new Date()
      }
    })

    return NextResponse.json({
      messages: messages.reverse(), // Reverter para ordem cronológica
      pagination: {
        page,
        limit,
        total: totalMessages,
        totalPages: Math.ceil(totalMessages / limit),
        hasNext: offset + limit < totalMessages,
        hasPrev: page > 1
      }
    })

  } catch (error) {
    console.error('Erro ao buscar mensagens:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

// POST - Enviar nova mensagem
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const conversationId = id
    const userId = session.user.id
    const { content, messageType = 'TEXT', attachmentUrl } = await req.json()

    if (!content?.trim()) {
      return NextResponse.json(
        { error: 'Conteúdo da mensagem é obrigatório' },
        { status: 400 }
      )
    }

    // Verificar se o usuário tem acesso à conversa
    const conversation = await prisma.conversation.findFirst({
      where: {
        id: conversationId,
        OR: [
          { participant1Id: userId },
          { participant2Id: userId }
        ]
      }
    })

    if (!conversation) {
      return NextResponse.json(
        { error: 'Conversa não encontrada ou sem permissão' },
        { status: 404 }
      )
    }

    // Determinar o receptor
    const receiverId = conversation.participant1Id === userId 
      ? conversation.participant2Id 
      : conversation.participant1Id

    // Criar a mensagem
    const message = await prisma.message.create({
      data: {
        conversationId,
        senderId: userId,
        receiverId,
        content: content.trim(),
        messageType,
        attachmentUrl,
        isDelivered: true,
        deliveredAt: new Date()
      },
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            avatar: true,
            role: true
          }
        },
        receiver: {
          select: {
            id: true,
            name: true,
            avatar: true,
            role: true
          }
        }
      }
    })

    // Atualizar timestamp da conversa
    await prisma.conversation.update({
      where: { id: conversationId },
      data: { lastMessageAt: new Date() }
    })

    // Criar notificação para o receptor
    await prisma.notification.create({
      data: {
        userId: receiverId,
        type: 'NEW_MESSAGE',
        title: 'Nova mensagem',
        message: `${message.sender.name} enviou uma mensagem`,
        data: JSON.stringify({ 
          conversationId, 
          messageId: message.id,
          senderName: message.sender.name
        })
      }
    })

    // Emitir evento via Socket.IO se disponível
    const io = (global as any).io
    if (io) {
      io.to(`conversation:${conversationId}`).emit('new-message', message)
      io.to(`user:${receiverId}`).emit('new-notification', {
        type: 'NEW_MESSAGE',
        title: 'Nova mensagem',
        message: `${message.sender.name} enviou uma mensagem`,
        data: { conversationId, messageId: message.id }
      })
    }

    return NextResponse.json(message, { status: 201 })

  } catch (error) {
    console.error('Erro ao enviar mensagem:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}