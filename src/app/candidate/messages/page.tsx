'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  MessageSquare,
  Search,
  Send,
  Building,
  Clock,
  CheckCheck,
  Check,
  Paperclip,
  Phone,
  Video,
  MoreVertical,
  Archive,
  Trash2
} from 'lucide-react'

interface Message {
  id: string
  content: string
  sentAt: string
  isFromCandidate: boolean
  isRead: boolean
  attachments?: {
    name: string
    url: string
    type: string
  }[]
}

interface Conversation {
  id: string
  company: {
    id: string
    name: string
    logo?: string
    isVerified: boolean
  }
  job?: {
    id: string
    title: string
  }
  lastMessage: {
    content: string
    sentAt: string
    isFromCandidate: boolean
  }
  unreadCount: number
  isArchived: boolean
  messages: Message[]
}

export default function CandidateMessages() {
  const { data: session } = useSession()
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null)
  const [newMessage, setNewMessage] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)

  useEffect(() => {
    loadConversations()
  }, [])

  const loadConversations = async () => {
    try {
      setLoading(true)
      
      // Simular dados de conversas
      const mockConversations: Conversation[] = [
        {
          id: '1',
          company: {
            id: 'comp1',
            name: 'TechCorp Solutions',
            logo: '',
            isVerified: true
          },
          job: {
            id: 'job1',
            title: 'Desenvolvedor React Sênior'
          },
          lastMessage: {
            content: 'Olá! Gostamos muito do seu perfil. Gostaria de agendar uma conversa?',
            sentAt: '2024-01-15T14:30:00Z',
            isFromCandidate: false
          },
          unreadCount: 2,
          isArchived: false,
          messages: [
            {
              id: 'm1',
              content: 'Olá! Vi que você se candidatou para nossa vaga de Desenvolvedor React. Seu perfil chamou nossa atenção!',
              sentAt: '2024-01-15T10:00:00Z',
              isFromCandidate: false,
              isRead: true
            },
            {
              id: 'm2',
              content: 'Olá! Muito obrigado pelo contato. Fico feliz em saber que meu perfil despertou interesse. Estou muito interessado na oportunidade!',
              sentAt: '2024-01-15T10:15:00Z',
              isFromCandidate: true,
              isRead: true
            },
            {
              id: 'm3',
              content: 'Perfeito! Gostaria de agendar uma conversa para conhecer melhor sua experiência. Você tem disponibilidade esta semana?',
              sentAt: '2024-01-15T14:20:00Z',
              isFromCandidate: false,
              isRead: true
            },
            {
              id: 'm4',
              content: 'Olá! Gostamos muito do seu perfil. Gostaria de agendar uma conversa?',
              sentAt: '2024-01-15T14:30:00Z',
              isFromCandidate: false,
              isRead: false
            }
          ]
        },
        {
          id: '2',
          company: {
            id: 'comp2',
            name: 'Creative Digital Agency',
            isVerified: false
          },
          job: {
            id: 'job2',
            title: 'Designer UX/UI'
          },
          lastMessage: {
            content: 'Obrigado pelo interesse! Vamos analisar seu portfólio.',
            sentAt: '2024-01-14T16:45:00Z',
            isFromCandidate: false
          },
          unreadCount: 0,
          isArchived: false,
          messages: [
            {
              id: 'm5',
              content: 'Olá! Me candidatei para a vaga de Designer UX/UI. Gostaria de compartilhar meu portfólio com vocês.',
              sentAt: '2024-01-14T15:30:00Z',
              isFromCandidate: true,
              isRead: true
            },
            {
              id: 'm6',
              content: 'Olá! Obrigado pelo interesse na nossa vaga. Vamos analisar seu portfólio e retornaremos em breve.',
              sentAt: '2024-01-14T16:45:00Z',
              isFromCandidate: false,
              isRead: true
            }
          ]
        },
        {
          id: '3',
          company: {
            id: 'comp3',
            name: 'Hotel Paradise Resort',
            isVerified: true
          },
          job: {
            id: 'job3',
            title: 'Gerente de Marketing Digital'
          },
          lastMessage: {
            content: 'Tenho disponibilidade na quinta-feira às 14h. Confirma?',
            sentAt: '2024-01-13T11:20:00Z',
            isFromCandidate: true
          },
          unreadCount: 1,
          isArchived: false,
          messages: [
            {
              id: 'm7',
              content: 'Olá! Gostaríamos de agendar uma entrevista. Você tem disponibilidade esta semana?',
              sentAt: '2024-01-13T09:00:00Z',
              isFromCandidate: false,
              isRead: true
            },
            {
              id: 'm8',
              content: 'Olá! Sim, tenho disponibilidade. Que dia e horário seria melhor para vocês?',
              sentAt: '2024-01-13T09:30:00Z',
              isFromCandidate: true,
              isRead: true
            },
            {
              id: 'm9',
              content: 'Que tal quinta-feira às 14h? Seria por videochamada.',
              sentAt: '2024-01-13T10:15:00Z',
              isFromCandidate: false,
              isRead: true
            },
            {
              id: 'm10',
              content: 'Perfeito! Tenho disponibilidade na quinta-feira às 14h. Confirma?',
              sentAt: '2024-01-13T11:20:00Z',
              isFromCandidate: true,
              isRead: false
            }
          ]
        }
      ]

      setConversations(mockConversations)
      if (mockConversations.length > 0) {
        setSelectedConversation(mockConversations[0])
      }
      
    } catch (error) {
      console.error('Erro ao carregar conversas:', error)
    } finally {
      setLoading(false)
    }
  }

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation || sending) return

    try {
      setSending(true)
      
      const message: Message = {
        id: Date.now().toString(),
        content: newMessage,
        sentAt: new Date().toISOString(),
        isFromCandidate: true,
        isRead: false
      }

      // Atualizar a conversa selecionada
      const updatedConversation = {
        ...selectedConversation,
        messages: [...selectedConversation.messages, message],
        lastMessage: {
          content: newMessage,
          sentAt: message.sentAt,
          isFromCandidate: true
        }
      }

      setSelectedConversation(updatedConversation)
      
      // Atualizar a lista de conversas
      setConversations(prev => 
        prev.map(conv => 
          conv.id === selectedConversation.id ? updatedConversation : conv
        )
      )

      setNewMessage('')
      
      // Aqui você faria a chamada real para a API
      
    } catch (error) {
      console.error('Erro ao enviar mensagem:', error)
    } finally {
      setSending(false)
    }
  }

  const markAsRead = async (conversationId: string) => {
    try {
      setConversations(prev => 
        prev.map(conv => 
          conv.id === conversationId 
            ? { ...conv, unreadCount: 0 }
            : conv
        )
      )
      // Aqui você faria a chamada para a API
    } catch (error) {
      console.error('Erro ao marcar como lida:', error)
    }
  }

  const formatTime = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffTime = Math.abs(now.getTime() - date.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    
    if (diffDays === 1) {
      return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    } else if (diffDays <= 7) {
      return date.toLocaleDateString('pt-BR', { weekday: 'short' })
    } else {
      return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
    }
  }

  const formatMessageTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('pt-BR', { 
      hour: '2-digit', 
      minute: '2-digit' 
    })
  }

  const filteredConversations = conversations.filter(conv => 
    conv.company.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    conv.job?.title.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const totalUnread = conversations.reduce((sum, conv) => sum + conv.unreadCount, 0)

  if (loading) {
    return (
      <div className="p-6 max-w-6xl mx-auto">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-96">
            <div className="bg-gray-200 rounded"></div>
            <div className="lg:col-span-2 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Mensagens</h1>
          <p className="text-gray-600 mt-1">
            {totalUnread > 0 ? `${totalUnread} mensagens não lidas` : 'Todas as mensagens lidas'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[600px]">
        {/* Lista de Conversas */}
        <Card className="flex flex-col">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Conversas</CardTitle>
              <Badge variant="secondary">{conversations.length}</Badge>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Buscar conversas..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto p-0">
            {filteredConversations.length === 0 ? (
              <div className="p-6 text-center">
                <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">Nenhuma conversa encontrada</p>
              </div>
            ) : (
              <div className="space-y-1">
                {filteredConversations.map((conversation) => (
                  <div
                    key={conversation.id}
                    className={`p-4 cursor-pointer hover:bg-gray-50 border-l-4 transition-colors ${
                      selectedConversation?.id === conversation.id
                        ? 'bg-blue-50 border-blue-600'
                        : 'border-transparent'
                    }`}
                    onClick={() => {
                      setSelectedConversation(conversation)
                      if (conversation.unreadCount > 0) {
                        markAsRead(conversation.id)
                      }
                    }}
                  >
                    <div className="flex items-start space-x-3">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={conversation.company.logo} />
                        <AvatarFallback className="bg-blue-600 text-white">
                          {conversation.company.name.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <h4 className="font-medium text-gray-900 truncate">
                              {conversation.company.name}
                            </h4>
                            {conversation.company.isVerified && (
                              <Badge variant="secondary" className="text-xs">
                                ✓
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-center space-x-2">
                            <span className="text-xs text-gray-500">
                              {formatTime(conversation.lastMessage.sentAt)}
                            </span>
                            {conversation.unreadCount > 0 && (
                              <Badge className="bg-blue-600 text-white text-xs">
                                {conversation.unreadCount}
                              </Badge>
                            )}
                          </div>
                        </div>
                        {conversation.job && (
                          <p className="text-xs text-gray-500 mb-1">
                            {conversation.job.title}
                          </p>
                        )}
                        <p className="text-sm text-gray-600 truncate">
                          {conversation.lastMessage.isFromCandidate ? 'Você: ' : ''}
                          {conversation.lastMessage.content}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Área de Mensagens */}
        <Card className="lg:col-span-2 flex flex-col">
          {selectedConversation ? (
            <>
              {/* Header da Conversa */}
              <CardHeader className="border-b">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={selectedConversation.company.logo} />
                      <AvatarFallback className="bg-blue-600 text-white">
                        {selectedConversation.company.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {selectedConversation.company.name}
                      </h3>
                      {selectedConversation.job && (
                        <p className="text-sm text-gray-600">
                          {selectedConversation.job.title}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <Button variant="outline" size="sm">
                      <Phone className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="sm">
                      <Video className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="sm">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>

              {/* Mensagens */}
              <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
                {selectedConversation.messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.isFromCandidate ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                        message.isFromCandidate
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-100 text-gray-900'
                      }`}
                    >
                      <p className="text-sm">{message.content}</p>
                      <div className="flex items-center justify-between mt-1">
                        <span className={`text-xs ${
                          message.isFromCandidate ? 'text-blue-100' : 'text-gray-500'
                        }`}>
                          {formatMessageTime(message.sentAt)}
                        </span>
                        {message.isFromCandidate && (
                          <div className="ml-2">
                            {message.isRead ? (
                              <CheckCheck className="h-3 w-3 text-blue-100" />
                            ) : (
                              <Check className="h-3 w-3 text-blue-100" />
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>

              {/* Input de Nova Mensagem */}
              <div className="border-t p-4">
                <div className="flex space-x-2">
                  <Button variant="outline" size="sm">
                    <Paperclip className="h-4 w-4" />
                  </Button>
                  <div className="flex-1 flex space-x-2">
                    <Textarea
                      placeholder="Digite sua mensagem..."
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault()
                          sendMessage()
                        }
                      }}
                      rows={1}
                      className="resize-none"
                    />
                    <Button 
                      onClick={sendMessage} 
                      disabled={!newMessage.trim() || sending}
                      size="sm"
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <CardContent className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Selecione uma conversa
                </h3>
                <p className="text-gray-600">
                  Escolha uma conversa da lista para começar a trocar mensagens
                </p>
              </div>
            </CardContent>
          )}
        </Card>
      </div>
    </div>
  )
}