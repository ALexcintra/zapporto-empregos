'use client'

import { useState, useEffect, useRef } from 'react'
import { useSocket } from '@/hooks/useSocket'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Send, Paperclip, MoreVertical, Phone, Video } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { cn } from '@/lib/utils'
import { Conversation, Message } from '@/types/chat'

interface ChatWindowProps {
  conversation: Conversation
  currentUserId: string
  onClose?: () => void
}

export function ChatWindow({ conversation, currentUserId, onClose }: ChatWindowProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isTyping, setIsTyping] = useState(false)
  const [typingUsers, setTypingUsers] = useState<Set<string>>(new Set())
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const typingTimeoutRef = useRef<NodeJS.Timeout>()
  
  const {
    isConnected,
    joinConversation,
    leaveConversation,
    sendMessage,
    markAsRead,
    setTyping,
    onNewMessage,
    onMessageRead,
    onUserTyping
  } = useSocket()

  // Carregar mensagens da conversa
  useEffect(() => {
    const loadMessages = async () => {
      try {
        setIsLoading(true)
        const response = await fetch(`/api/conversations/${conversation.id}/messages`)
        if (response.ok) {
          const data = await response.json()
          setMessages(data.messages || [])
        }
      } catch (error) {
        console.error('Erro ao carregar mensagens:', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadMessages()
  }, [conversation.id])

  // Configurar Socket.IO
  useEffect(() => {
    if (isConnected) {
      joinConversation(conversation.id)

      // Configurar listeners
      onNewMessage((message) => {
        if (message.conversationId === conversation.id) {
          setMessages(prev => [...prev, message])
          
          // Marcar como lida se for para o usuário atual
          if (message.receiverId === currentUserId) {
            markAsRead(message.id)
          }
        }
      })

      onMessageRead((data) => {
        setMessages(prev => prev.map(msg => 
          msg.id === data.messageId 
            ? { ...msg, isRead: true, readAt: data.readAt }
            : msg
        ))
      })

      onUserTyping((data) => {
        if (data.userId !== currentUserId) {
          setTypingUsers(prev => {
            const newSet = new Set(prev)
            if (data.isTyping) {
              newSet.add(data.userId)
            } else {
              newSet.delete(data.userId)
            }
            return newSet
          })
        }
      })
    }

    return () => {
      if (isConnected) {
        leaveConversation(conversation.id)
      }
    }
  }, [isConnected, conversation.id, currentUserId])

  // Auto scroll para a última mensagem
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !isConnected) return

    const messageContent = newMessage.trim()
    setNewMessage('')

    try {
      // Enviar via Socket.IO para tempo real
      sendMessage({
        conversationId: conversation.id,
        receiverId: conversation.participant.id,
        content: messageContent,
        messageType: 'TEXT'
      })

      // Também enviar via API para persistência
      await fetch(`/api/conversations/${conversation.id}/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          content: messageContent,
          messageType: 'TEXT'
        })
      })
    } catch (error) {
      console.error('Erro ao enviar mensagem:', error)
    }
  }

  const handleTyping = (value: string) => {
    setNewMessage(value)

    if (!isTyping && value.length > 0) {
      setIsTyping(true)
      setTyping(conversation.id, true)
    }

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current)
    }

    // Set new timeout
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false)
      setTyping(conversation.id, false)
    }, 1000)
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const formatMessageTime = (date: Date) => {
    return formatDistanceToNow(new Date(date), {
      addSuffix: true,
      locale: ptBR
    })
  }

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'COMPANY':
        return 'bg-blue-100 text-blue-800'
      case 'CANDIDATE':
        return 'bg-green-100 text-green-800'
      case 'ADMIN':
        return 'bg-purple-100 text-purple-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'COMPANY':
        return 'Empresa'
      case 'CANDIDATE':
        return 'Candidato'
      case 'ADMIN':
        return 'Admin'
      default:
        return role
    }
  }

  return (
    <div className="flex flex-col h-full bg-white border rounded-lg shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b bg-gray-50">
        <div className="flex items-center space-x-3">
          <Avatar className="h-10 w-10">
            <AvatarImage src={conversation.participant.avatar} />
            <AvatarFallback>
              {conversation.participant.name.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div>
            <h3 className="font-semibold text-gray-900">
              {conversation.participant.name}
            </h3>
            <div className="flex items-center space-x-2">
              <Badge 
                variant="secondary" 
                className={cn("text-xs", getRoleColor(conversation.participant.role))}
              >
                {getRoleLabel(conversation.participant.role)}
              </Badge>
              {isConnected && (
                <span className="text-xs text-green-600">● Online</span>
              )}
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button variant="ghost" size="sm">
            <Phone className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm">
            <Video className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm">
            <MoreVertical className="h-4 w-4" />
          </Button>
          {onClose && (
            <Button variant="ghost" size="sm" onClick={onClose}>
              ✕
            </Button>
          )}
        </div>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 p-4">
        {isLoading ? (
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((message) => {
              const isOwn = message.senderId === currentUserId
              
              return (
                <div
                  key={message.id}
                  className={cn(
                    "flex",
                    isOwn ? "justify-end" : "justify-start"
                  )}
                >
                  <div
                    className={cn(
                      "max-w-xs lg:max-w-md px-4 py-2 rounded-lg",
                      isOwn
                        ? "bg-blue-600 text-white"
                        : "bg-gray-100 text-gray-900"
                    )}
                  >
                    <p className="text-sm">{message.content}</p>
                    <div className={cn(
                      "flex items-center justify-between mt-1 text-xs",
                      isOwn ? "text-blue-100" : "text-gray-500"
                    )}>
                      <span>{formatMessageTime(message.createdAt)}</span>
                      {isOwn && (
                        <span className="ml-2">
                          {message.isRead ? "✓✓" : "✓"}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
            
            {/* Indicador de digitação */}
            {typingUsers.size > 0 && (
              <div className="flex justify-start">
                <div className="bg-gray-100 px-4 py-2 rounded-lg">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>
        )}
      </ScrollArea>

      {/* Input */}
      <div className="p-4 border-t bg-gray-50">
        <div className="flex items-center space-x-2">
          <Button variant="ghost" size="sm">
            <Paperclip className="h-4 w-4" />
          </Button>
          <Input
            value={newMessage}
            onChange={(e) => handleTyping(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Digite sua mensagem..."
            className="flex-1"
            disabled={!isConnected}
          />
          <Button 
            onClick={handleSendMessage}
            disabled={!newMessage.trim() || !isConnected}
            size="sm"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
        
        {!isConnected && (
          <p className="text-xs text-red-500 mt-2">
            Desconectado - Tentando reconectar...
          </p>
        )}
      </div>
    </div>
  )
}