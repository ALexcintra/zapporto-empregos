import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// GET - Listar notificações do usuário
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const userId = session.user.id
    const { searchParams } = new URL(req.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '50')
    const unreadOnly = searchParams.get('unread') === 'true'
    const offset = (page - 1) * limit

    // Construir filtros
    const whereClause: any = {
      userId
    }

    if (unreadOnly) {
      whereClause.isRead = false
    }

    // Buscar notificações
    const notifications = await prisma.notification.findMany({
      where: whereClause,
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset
    })

    // Contar total de notificações
    const totalNotifications = await prisma.notification.count({
      where: whereClause
    })

    // Contar notificações não lidas
    const unreadCount = await prisma.notification.count({
      where: {
        userId,
        isRead: false
      }
    })

    return NextResponse.json({
      notifications,
      unreadCount,
      pagination: {
        page,
        limit,
        total: totalNotifications,
        totalPages: Math.ceil(totalNotifications / limit),
        hasNext: offset + limit < totalNotifications,
        hasPrev: page > 1
      }
    })

  } catch (error) {
    console.error('Erro ao buscar notificações:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

// POST - Criar nova notificação (uso interno)
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const { userId, type, title, message, data } = await req.json()

    if (!userId || !type || !title || !message) {
      return NextResponse.json(
        { error: 'Campos obrigatórios: userId, type, title, message' },
        { status: 400 }
      )
    }

    // Verificar se o usuário tem permissão para criar notificações
    // (apenas admins ou sistema)
    if (session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Sem permissão para criar notificações' },
        { status: 403 }
      )
    }

    const notification = await prisma.notification.create({
      data: {
        userId,
        type,
        title,
        message,
        data: data ? JSON.stringify(data) : null
      }
    })

    // Emitir via Socket.IO se disponível
    const io = (global as any).io
    if (io) {
      io.to(`user:${userId}`).emit('new-notification', {
        type,
        title,
        message,
        data
      })
    }

    return NextResponse.json(notification, { status: 201 })

  } catch (error) {
    console.error('Erro ao criar notificação:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}