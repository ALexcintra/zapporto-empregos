import { Server as NetServer } from 'http'
import { NextApiRequest, NextApiResponse } from 'next'
import { Server as ServerIO } from 'socket.io'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export type NextApiResponseServerIO = NextApiResponse & {
  socket: {
    server: NetServer & {
      io: ServerIO
    }
  }
}

export const config = {
  api: {
    bodyParser: false,
  },
}

interface AuthenticatedSocket {
  userId: string
  userRole: string
}

export function initializeSocket(server: NetServer): ServerIO {
  const io = new ServerIO(server, {
    path: '/api/socket/io',
    addTrailingSlash: false,
    cors: {
      origin: process.env.NODE_ENV === 'production' 
        ? ['https://zapporto.com'] 
        : ['http://localhost:3000'],
      methods: ['GET', 'POST'],
      credentials: true
    }
  })

  // Middleware de autenticação
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token
      if (!token) {
        return next(new Error('Token de autenticação necessário'))
      }

      // Verificar token de sessão (simplificado)
      const session = await getServerSession(authOptions)
      if (!session?.user?.id) {
        return next(new Error('Sessão inválida'))
      }

      // Adicionar dados do usuário ao socket
      ;(socket as any).userId = session.user.id
      ;(socket as any).userRole = session.user.role
      
      next()
    } catch (error) {
      next(new Error('Falha na autenticação'))
    }
  })

  io.on('connection', (socket) => {
    const userId = (socket as any).userId
    const userRole = (socket as any).userRole
    
    console.log(`Usuário conectado: ${userId} (${userRole})`)

    // Entrar na sala do usuário
    socket.join(`user:${userId}`)

    // Evento: Entrar em uma conversa
    socket.on('join-conversation', async (conversationId: string) => {
      try {
        // Verificar se o usuário tem permissão para acessar a conversa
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
          socket.emit('error', { message: 'Conversa não encontrada ou sem permissão' })
          return
        }

        socket.join(`conversation:${conversationId}`)
        socket.emit('joined-conversation', { conversationId })
      } catch (error) {
        socket.emit('error', { message: 'Erro ao entrar na conversa' })
      }
    })

    // Evento: Sair de uma conversa
    socket.on('leave-conversation', (conversationId: string) => {
      socket.leave(`conversation:${conversationId}`)
      socket.emit('left-conversation', { conversationId })
    })

    // Evento: Enviar mensagem
    socket.on('send-message', async (data: {
      conversationId: string
      receiverId: string
      content: string
      messageType?: 'TEXT' | 'IMAGE' | 'FILE'
    }) => {
      try {
        const { conversationId, receiverId, content, messageType = 'TEXT' } = data

        // Verificar se a conversa existe e o usuário tem permissão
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
          socket.emit('error', { message: 'Conversa não encontrada' })
          return
        }

        // Criar a mensagem
        const message = await prisma.message.create({
          data: {
            conversationId,
            senderId: userId,
            receiverId,
            content,
            messageType,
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

        // Enviar mensagem para todos na conversa
        io.to(`conversation:${conversationId}`).emit('new-message', message)

        // Enviar notificação para o receptor
        io.to(`user:${receiverId}`).emit('new-notification', {
          type: 'NEW_MESSAGE',
          title: 'Nova mensagem',
          message: `${message.sender.name} enviou uma mensagem`,
          data: { conversationId, messageId: message.id }
        })

        // Criar notificação no banco
        await prisma.notification.create({
          data: {
            userId: receiverId,
            type: 'NEW_MESSAGE',
            title: 'Nova mensagem',
            message: `${message.sender.name} enviou uma mensagem`,
            data: JSON.stringify({ conversationId, messageId: message.id })
          }
        })

      } catch (error) {
        console.error('Erro ao enviar mensagem:', error)
        socket.emit('error', { message: 'Erro ao enviar mensagem' })
      }
    })

    // Evento: Marcar mensagem como lida
    socket.on('mark-as-read', async (data: { messageId: string }) => {
      try {
        const { messageId } = data

        const message = await prisma.message.update({
          where: {
            id: messageId,
            receiverId: userId // Só o receptor pode marcar como lida
          },
          data: {
            isRead: true,
            readAt: new Date()
          }
        })

        // Notificar o remetente que a mensagem foi lida
        io.to(`user:${message.senderId}`).emit('message-read', {
          messageId,
          readAt: message.readAt
        })

      } catch (error) {
        console.error('Erro ao marcar mensagem como lida:', error)
      }
    })

    // Evento: Usuário está digitando
    socket.on('typing', (data: { conversationId: string, isTyping: boolean }) => {
      socket.to(`conversation:${data.conversationId}`).emit('user-typing', {
        userId,
        isTyping: data.isTyping
      })
    })

    // Evento: Desconexão
    socket.on('disconnect', () => {
      console.log(`Usuário desconectado: ${userId}`)
    })
  })

  return io
}