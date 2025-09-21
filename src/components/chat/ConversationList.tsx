'use client'

import { useState, useEffect } from 'react'
import { useSocket } from '@/hooks/useSocket'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Search, MessageCircle, Plus } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { cn } from '@/lib/utils'
import { Conversation, Message } from '@/types/chat'

interface ConversationListProps {
  currentUserId: string
  selectedConversationId?: string
  onSelectConversation: (conversation: Conversation) => void
  onNewConversation?: () => void
}

export function ConversationList({
  currentUserId,
  selectedConversationId,
  onSelectConversation,
  onNewConversation
}: ConversationListProps) {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [filteredConversations, setFilteredConversations] = useState<Conversation[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  
  const { isConnected, onNewMessage, onNotification } = useSocket()

  // Carregar conversas
  useEffect(() => {
    const loadConversations = async () => {
      try {
        setIsLoading(true)
        const response = await fetch('/api/conversations')
        if (response.ok) {
          const data = await response.json()
          setConversations(data)
          setFilteredConversations(data)
        }
      } catch (error) {
        console.error('Erro ao carregar conversas:', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadConversations()
  }, [])

  // Configurar listeners do Socket.IO
  useEffect(() => {
    if (isConnected) {
      // Atualizar lista quando receber nova mensagem
      onNewMessage((message) => {
        setConversations(prev => {
          const updated = prev.map(conv => {
            if (conv.id === message.conversationId) {
              return {
                ...conv,
                lastMessage: message,
                lastMessageAt: new Date(message.createdAt),
                unreadCount: message.receiverId === currentUserId 
                  ? conv.unreadCount + 1 
                  : conv.unreadCount
              }
            }
            return conv
          })
          
          // Reordenar por última mensagem
          return updated.sort((a, b) => 
            new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime()
          )
        })
      })

      // Atualizar quando receber notificação
      onNotification((notification) => {
        if (notification.type === 'NEW_MESSAGE' && notification.data?.conversationId) {
          // A atualização já foi feita no onNewMessage
        }
      })
    }
  }, [isConnected, currentUserId])

  // Filtrar conversas por busca
  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredConversations(conversations)
    } else {
      const filtered = conversations.filter(conv =>
        conv.participant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        conv.lastMessage?.content.toLowerCase().includes(searchQuery.toLowerCase())
      )
      setFilteredConversations(filtered)
    }
  }, [searchQuery, conversations])

  const formatLastMessageTime = (date: Date) => {
    const now = new Date()
    const messageDate = new Date(date)
    const diffInHours = (now.getTime() - messageDate.getTime()) / (1000 * 60 * 60)
    
    if (diffInHours < 24) {
      return messageDate.toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit'
      })
    } else if (diffInHours < 168) { // 7 dias
      return messageDate.toLocaleDateString('pt-BR', {
        weekday: 'short'
      })
    } else {
      return messageDate.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit'
      })
    }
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

  const truncateMessage = (content: string, maxLength: number = 50) => {
    if (content.length <= maxLength) return content
    return content.substring(0, maxLength) + '...'
  }

  const handleConversationClick = (conversation: Conversation) => {
    // Marcar como lida localmente
    setConversations(prev => prev.map(conv => 
      conv.id === conversation.id 
        ? { ...conv, unreadCount: 0 }
        : conv
    ))
    
    onSelectConversation(conversation)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full bg-white border rounded-lg shadow-sm">
      {/* Header */}
      <div className="p-4 border-b bg-gray-50">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center">
            <MessageCircle className="h-5 w-5 mr-2" />
            Conversas
          </h2>
          {onNewConversation && (
            <Button variant="ghost" size="sm" onClick={onNewConversation}>
              <Plus className="h-4 w-4" />
            </Button>
          )}
        </div>
        
        {/* Busca */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Buscar conversas..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Lista de conversas */}
      <ScrollArea className="flex-1">
        {filteredConversations.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-32 text-gray-500">
            <MessageCircle className="h-8 w-8 mb-2" />
            <p className="text-sm">
              {searchQuery ? 'Nenhuma conversa encontrada' : 'Nenhuma conversa ainda'}
            </p>
          </div>
        ) : (
          <div className="divide-y">
            {filteredConversations.map((conversation) => (
              <div
                key={conversation.id}
                onClick={() => handleConversationClick(conversation)}
                className={cn(
                  "p-4 cursor-pointer hover:bg-gray-50 transition-colors",
                  selectedConversationId === conversation.id && "bg-blue-50 border-r-2 border-blue-600"
                )}
              >
                <div className="flex items-start space-x-3">
                  <div className="relative">
                    <Avatar className="h-12 w-12">
                      <AvatarImage src={conversation.participant.avatar} />
                      <AvatarFallback>
                        {conversation.participant.name.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    {isConnected && (
                      <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-white rounded-full"></div>
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="font-medium text-gray-900 truncate">
                        {conversation.participant.name}
                      </h3>
                      <div className="flex items-center space-x-2">
                        {conversation.unreadCount > 0 && (
                          <Badge variant="destructive" className="text-xs px-2 py-1">
                            {conversation.unreadCount}
                          </Badge>
                        )}
                        <span className="text-xs text-gray-500">
                          {formatLastMessageTime(conversation.lastMessageAt)}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <Badge 
                          variant="secondary" 
                          className={cn("text-xs mb-1", getRoleColor(conversation.participant.role))}
                        >
                          {getRoleLabel(conversation.participant.role)}
                        </Badge>
                        
                        {conversation.lastMessage && (
                          <p className={cn(
                            "text-sm truncate",
                            conversation.unreadCount > 0 
                              ? "font-medium text-gray-900" 
                              : "text-gray-600"
                          )}>
                            {conversation.lastMessage.senderId === currentUserId && "Você: "}
                            {truncateMessage(conversation.lastMessage.content)}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </ScrollArea>
      
      {/* Status de conexão */}
      <div className="p-2 border-t bg-gray-50">
        <div className="flex items-center justify-center">
          <div className={cn(
            "flex items-center space-x-2 text-xs",
            isConnected ? "text-green-600" : "text-red-600"
          )}>
            <div className={cn(
              "w-2 h-2 rounded-full",
              isConnected ? "bg-green-500" : "bg-red-500"
            )}></div>
            <span>
              {isConnected ? "Conectado" : "Desconectado"}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}