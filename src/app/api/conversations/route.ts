import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// GET - Listar conversas do usuário
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const userId = session.user.id

    const conversations = await prisma.conversation.findMany({
      where: {
        OR: [
          { participant1Id: userId },
          { participant2Id: userId }
        ],
        isActive: true
      },
      include: {
        participant1: {
          select: {
            id: true,
            name: true,
            avatar: true,
            role: true
          }
        },
        participant2: {
          select: {
            id: true,
            name: true,
            avatar: true,
            role: true
          }
        },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          select: {
            id: true,
            content: true,
            messageType: true,
            isRead: true,
            createdAt: true,
            senderId: true
          }
        },
        _count: {
          select: {
            messages: {
              where: {
                receiverId: userId,
                isRead: false
              }
            }
          }
        }
      },
      orderBy: { lastMessageAt: 'desc' }
    })

    // Formatar dados para o frontend
    const formattedConversations = conversations.map(conv => {
      const otherParticipant = conv.participant1Id === userId 
        ? conv.participant2 
        : conv.participant1
      
      return {
        id: conv.id,
        participant: otherParticipant,
        lastMessage: conv.messages[0] || null,
        unreadCount: conv._count.messages,
        lastMessageAt: conv.lastMessageAt,
        createdAt: conv.createdAt
      }
    })

    return NextResponse.json(formattedConversations)
  } catch (error) {
    console.error('Erro ao buscar conversas:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

// POST - Criar nova conversa
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const { participantId } = await req.json()
    const userId = session.user.id

    if (!participantId) {
      return NextResponse.json(
        { error: 'ID do participante é obrigatório' },
        { status: 400 }
      )
    }

    if (participantId === userId) {
      return NextResponse.json(
        { error: 'Não é possível criar conversa consigo mesmo' },
        { status: 400 }
      )
    }

    // Verificar se o participante existe
    const participant = await prisma.user.findUnique({
      where: { id: participantId },
      select: { id: true, name: true, role: true }
    })

    if (!participant) {
      return NextResponse.json(
        { error: 'Usuário não encontrado' },
        { status: 404 }
      )
    }

    // Verificar se já existe uma conversa entre os usuários
    const existingConversation = await prisma.conversation.findFirst({
      where: {
        OR: [
          {
            participant1Id: userId,
            participant2Id: participantId
          },
          {
            participant1Id: participantId,
            participant2Id: userId
          }
        ]
      },
      include: {
        participant1: {
          select: {
            id: true,
            name: true,
            avatar: true,
            role: true
          }
        },
        participant2: {
          select: {
            id: true,
            name: true,
            avatar: true,
            role: true
          }
        }
      }
    })

    if (existingConversation) {
      // Reativar conversa se estiver inativa
      if (!existingConversation.isActive) {
        await prisma.conversation.update({
          where: { id: existingConversation.id },
          data: { isActive: true }
        })
      }

      const otherParticipant = existingConversation.participant1Id === userId 
        ? existingConversation.participant2 
        : existingConversation.participant1

      return NextResponse.json({
        id: existingConversation.id,
        participant: otherParticipant,
        isExisting: true
      })
    }

    // Criar nova conversa
    const conversation = await prisma.conversation.create({
      data: {
        participant1Id: userId,
        participant2Id: participantId
      },
      include: {
        participant1: {
          select: {
            id: true,
            name: true,
            avatar: true,
            role: true
          }
        },
        participant2: {
          select: {
            id: true,
            name: true,
            avatar: true,
            role: true
          }
        }
      }
    })

    const otherParticipant = conversation.participant1Id === userId 
      ? conversation.participant2 
      : conversation.participant1

    return NextResponse.json({
      id: conversation.id,
      participant: otherParticipant,
      isExisting: false
    }, { status: 201 })

  } catch (error) {
    console.error('Erro ao criar conversa:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}