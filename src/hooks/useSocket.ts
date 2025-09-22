'use client'

import { useEffect, useRef, useState } from 'react'
import { useSession } from 'next-auth/react'
import { io, Socket } from 'socket.io-client'
import { toast } from 'sonner'

interface Message {
  id: string
  conversationId: string
  senderId: string
  receiverId: string
  content: string
  messageType: 'TEXT' | 'IMAGE' | 'FILE' | 'SYSTEM'
  isRead: boolean
  readAt?: Date
  isDelivered: boolean
  deliveredAt?: Date
  createdAt: Date
  sender: {
    id: string
    name: string
    avatar?: string
    role: string
  }
  receiver: {
    id: string
    name: string
    avatar?: string
    role: string
  }
}

interface Notification {
  type: string
  title: string
  message: string
  data?: any
}

interface TypingUser {
  userId: string
  isTyping: boolean
}

interface UseSocketReturn {
  socket: Socket | null
  isConnected: boolean
  joinConversation: (conversationId: string) => void
  leaveConversation: (conversationId: string) => void
  sendMessage: (data: {
    conversationId: string
    receiverId: string
    content: string
    messageType?: 'TEXT' | 'IMAGE' | 'FILE'
  }) => void
  markAsRead: (messageId: string) => void
  setTyping: (conversationId: string, isTyping: boolean) => void
  onNewMessage: (callback: (message: Message) => void) => void
  onMessageRead: (callback: (data: { messageId: string; readAt: Date }) => void) => void
  onNotification: (callback: (notification: Notification) => void) => void
  onUserTyping: (callback: (data: TypingUser) => void) => void
  onError: (callback: (error: { message: string }) => void) => void
}

export function useSocket(): UseSocketReturn {
  const { data: session, status } = useSession()
  const socketRef = useRef<Socket | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const callbacksRef = useRef<{
    onNewMessage?: (message: Message) => void
    onMessageRead?: (data: { messageId: string; readAt: Date }) => void
    onNotification?: (notification: Notification) => void
    onUserTyping?: (data: TypingUser) => void
    onError?: (error: { message: string }) => void
  }>({})

  useEffect(() => {
    if (status === 'loading') return
    
    if (status === 'authenticated' && session?.user?.id && !socketRef.current) {
      // Inicializar Socket.IO
      const socket = io(process.env.NODE_ENV === 'production' 
        ? 'https://zapporto.com' 
        : 'http://localhost:3000', {
        path: '/api/socket/io',
        auth: {
          userId: session.user.id,
          sessionToken: session.user.email // Usar dados da sessão real
        },
        transports: ['websocket', 'polling']
      })

      socketRef.current = socket

      // Event listeners
      socket.on('connect', () => {
        console.log('Conectado ao Socket.IO')
        setIsConnected(true)
      })

      socket.on('disconnect', () => {
        console.log('Desconectado do Socket.IO')
        setIsConnected(false)
      })

      socket.on('new-message', (message: Message) => {
        console.log('Nova mensagem recebida:', message)
        callbacksRef.current.onNewMessage?.(message)
      })

      socket.on('message-read', (data: { messageId: string; readAt: Date }) => {
        console.log('Mensagem lida:', data)
        callbacksRef.current.onMessageRead?.(data)
      })

      socket.on('new-notification', (notification: Notification) => {
        console.log('Nova notificação:', notification)
        callbacksRef.current.onNotification?.(notification)
        
        // Mostrar toast para notificações
        if (notification.type === 'NEW_MESSAGE') {
          toast.info(notification.title, {
            description: notification.message
          })
        }
      })

      socket.on('user-typing', (data: TypingUser) => {
        callbacksRef.current.onUserTyping?.(data)
      })

      socket.on('error', (error: { message: string }) => {
        console.error('Erro do Socket.IO:', error)
        callbacksRef.current.onError?.(error)
        toast.error('Erro de conexão', {
          description: error.message
        })
      })

      socket.on('joined-conversation', (data: { conversationId: string }) => {
        console.log('Entrou na conversa:', data.conversationId)
      })

      socket.on('left-conversation', (data: { conversationId: string }) => {
        console.log('Saiu da conversa:', data.conversationId)
      })

    } else if (status === 'unauthenticated' && socketRef.current) {
      // Desconectar se não autenticado
      socketRef.current.disconnect()
      socketRef.current = null
      setIsConnected(false)
    }

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect()
        socketRef.current = null
        setIsConnected(false)
      }
    }
  }, [session, status])

  const joinConversation = (conversationId: string) => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit('join-conversation', conversationId)
    }
  }

  const leaveConversation = (conversationId: string) => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit('leave-conversation', conversationId)
    }
  }

  const sendMessage = (data: {
    conversationId: string
    receiverId: string
    content: string
    messageType?: 'TEXT' | 'IMAGE' | 'FILE'
  }) => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit('send-message', data)
    }
  }

  const markAsRead = (messageId: string) => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit('mark-as-read', { messageId })
    }
  }

  const setTyping = (conversationId: string, isTyping: boolean) => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit('typing', { conversationId, isTyping })
    }
  }

  const onNewMessage = (callback: (message: Message) => void) => {
    callbacksRef.current.onNewMessage = callback
  }

  const onMessageRead = (callback: (data: { messageId: string; readAt: Date }) => void) => {
    callbacksRef.current.onMessageRead = callback
  }

  const onNotification = (callback: (notification: Notification) => void) => {
    callbacksRef.current.onNotification = callback
  }

  const onUserTyping = (callback: (data: TypingUser) => void) => {
    callbacksRef.current.onUserTyping = callback
  }

  const onError = (callback: (error: { message: string }) => void) => {
    callbacksRef.current.onError = callback
  }

  return {
    socket: socketRef.current,
    isConnected,
    joinConversation,
    leaveConversation,
    sendMessage,
    markAsRead,
    setTyping,
    onNewMessage,
    onMessageRead,
    onNotification,
    onUserTyping,
    onError
  }
}