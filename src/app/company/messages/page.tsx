'use client'

import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { 
  MessageSquare, Send, Search, Plus, User, Calendar,
  ArrowLeft, Paperclip, Smile, MoreVertical, Star,
  Mail, Phone, Check, CheckCheck
} from 'lucide-react'
import Header from '@/components/layout/Header'

interface Message {
  id: string
  content: string
  sentAt: string
  isFromCompany: boolean
  read: boolean
}

interface Conversation {
  id: string
  candidate: {
    id: string
    name: string
    email: string
    avatar?: string
  }
  jobTitle: string
  lastMessage: {
    content: string
    sentAt: string
    isFromCompany: boolean
  }
  unreadCount: number
  status: 'active' | 'archived'
  messages: Message[]
}

export default function CompanyMessagesPage() {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null)
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [newMessage, setNewMessage] = useState('')
  const [isSending, setIsSending] = useState(false)

  const loadConversations = useCallback(async () => {
    try {
      setLoading(true)
      
      // Buscar conversações reais da API
      const response = await fetch('/api/messages')
      const data = await response.json()
      
      if (data.success) {
        setConversations(data.data || [])
      } else {
        console.error('Erro ao carregar conversas:', data.error)
        // Fallback para dados mock
        setConversations(getMockConversations())
      }
    } catch (error) {
      console.error('Erro ao carregar conversas:', error)
      // Fallback para dados mock
      setConversations(getMockConversations())
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadConversations()
  }, [loadConversations])

  const getMockConversations = (): Conversation[] => {
    return [
        {
          id: '1',
          candidate: {
            id: '1',
            name: 'Ana Silva Santos',
            email: 'ana.silva@email.com'
          },
          jobTitle: 'Desenvolvedor React Sênior',
          lastMessage: {
            content: 'Obrigada pelo feedback! Quando podemos agendar a entrevista?',
            sentAt: '2024-01-15T14:30:00Z',
            isFromCompany: false
          },
          unreadCount: 2,
          status: 'active',
          messages: [
            {
              id: '1',
              content: 'Olá Ana! Analisamos seu currículo e ficamos impressionados com sua experiência.',
              sentAt: '2024-01-15T10:00:00Z',
              isFromCompany: true,
              read: true
            },
            {
              id: '2',
              content: 'Gostaríamos de agendar uma entrevista técnica. Você tem disponibilidade esta semana?',
              sentAt: '2024-01-15T10:01:00Z',
              isFromCompany: true,
              read: true
            },
            {
              id: '3',
              content: 'Olá! Muito obrigada pelo contato. Fico muito feliz com o interesse.',
              sentAt: '2024-01-15T14:25:00Z',
              isFromCompany: false,
              read: true
            },
            {
              id: '4',
              content: 'Tenho disponibilidade de terça a sexta-feira, preferencialmente pela manhã.',
              sentAt: '2024-01-15T14:28:00Z',
              isFromCompany: false,
              read: false
            },
            {
              id: '5',
              content: 'Obrigada pelo feedback! Quando podemos agendar a entrevista?',
              sentAt: '2024-01-15T14:30:00Z',
              isFromCompany: false,
              read: false
            }
          ]
        },
        {
          id: '2',
          candidate: {
            id: '2',
            name: 'Carlos Eduardo Lima',
            email: 'carlos.lima@email.com'
          },
          jobTitle: 'Desenvolvedor React Sênior',
          lastMessage: {
            content: 'Perfeito! Estarei presente na entrevista às 10h.',
            sentAt: '2024-01-14T16:45:00Z',
            isFromCompany: false
          },
          unreadCount: 0,
          status: 'active',
          messages: [
            {
              id: '1',
              content: 'Olá Carlos! Confirmamos sua entrevista para amanhã às 10h via Google Meet.',
              sentAt: '2024-01-14T16:30:00Z',
              isFromCompany: true,
              read: true
            },
            {
              id: '2',
              content: 'Perfeito! Estarei presente na entrevista às 10h.',
              sentAt: '2024-01-14T16:45:00Z',
              isFromCompany: false,
              read: true
            }
          ]
        },
        {
          id: '3',
          candidate: {
            id: '3',
            name: 'Mariana Costa',
            email: 'mariana.costa@email.com'
          },
          jobTitle: 'Designer UX/UI',
          lastMessage: {
            content: 'Obrigado por considerar nossa proposta. Aguardamos seu retorno.',
            sentAt: '2024-01-13T11:20:00Z',
            isFromCompany: true
          },
          unreadCount: 1,
          status: 'active',
          messages: [
            {
              id: '1',
              content: 'Obrigado por considerar nossa proposta. Aguardamos seu retorno.',
              sentAt: '2024-01-13T11:20:00Z',
              isFromCompany: true,
              read: false
            }
          ]
        }
      ]
  }

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation || isSending) return

    try {
      setIsSending(true)
      
      // Enviar mensagem via API
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          receiverId: selectedConversation.candidate.id,
          content: newMessage,
          subject: `Re: ${selectedConversation.jobTitle}`
        })
      })

      const data = await response.json()
      
      if (data.success) {
        const message: Message = {
          id: data.data.id,
          content: newMessage,
          sentAt: data.data.createdAt,
          isFromCompany: true,
          read: true
        }

        // Atualizar conversa local
        const updatedConversation = {
          ...selectedConversation,
          messages: [...selectedConversation.messages, message],
          lastMessage: {
            content: newMessage,
            sentAt: message.sentAt,
            isFromCompany: true
          }
        }

        setSelectedConversation(updatedConversation)
        
        // Atualizar lista de conversas
        setConversations(conversations.map(conv => 
          conv.id === selectedConversation.id ? updatedConversation : conv
        ))

        setNewMessage('')
      } else {
        console.error('Erro ao enviar mensagem:', data.error)
        alert('Erro ao enviar mensagem')
      }

    } catch (error) {
      console.error('Erro ao enviar mensagem:', error)
      alert('Erro ao enviar mensagem')
    } finally {
      setIsSending(false)
    }
  }

  const filteredConversations = conversations.filter(conv =>
    conv.candidate.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    conv.candidate.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    conv.jobTitle.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const totalUnread = conversations.reduce((sum, conv) => sum + conv.unreadCount, 0)

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        {/* Header */}
        <Header />
        <div className="max-w-7xl mx-auto p-6">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-600">Carregando conversas...</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <Header />
      
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-6 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Central de Mensagens</h1>
              <p className="text-gray-600">Comunique-se com candidatos de forma profissional</p>
            </div>
            <div className="flex items-center space-x-4">
              {totalUnread > 0 && (
                <Badge className="bg-red-100 text-red-800 border-red-200">
                  {totalUnread} não lida{totalUnread > 1 ? 's' : ''}
                </Badge>
              )}
              <Button className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700">
                <Plus className="w-4 h-4 mr-2" />
                Nova Conversa
              </Button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-220px)]">
          {/* Conversations List */}
          <Card className="border-0 shadow-lg lg:col-span-1">
            <CardHeader className="border-b">
              <div className="relative">
                <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <Input
                  placeholder="Buscar conversas..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </CardHeader>
            <CardContent className="p-0 h-full overflow-y-auto">
              {filteredConversations.length === 0 ? (
                <div className="p-6 text-center">
                  <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600">Nenhuma conversa encontrada</p>
                </div>
              ) : (
                <div className="space-y-0">
                  {filteredConversations.map((conversation) => (
                    <div
                      key={conversation.id}
                      onClick={() => setSelectedConversation(conversation)}
                      className={`p-4 border-b cursor-pointer hover:bg-gray-50 transition-colors ${
                        selectedConversation?.id === conversation.id ? 'bg-blue-50 border-l-4 border-l-blue-500' : ''
                      }`}
                    >
                      <div className="flex items-start space-x-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-white font-semibold text-sm">
                            {conversation.candidate.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <h4 className="font-medium text-gray-900 truncate">
                              {conversation.candidate.name}
                            </h4>
                            {conversation.unreadCount > 0 && (
                              <Badge className="bg-red-500 text-white ml-2">
                                {conversation.unreadCount}
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-blue-600 mb-1">{conversation.jobTitle}</p>
                          <p className="text-sm text-gray-500 truncate">
                            {conversation.lastMessage.content}
                          </p>
                          <p className="text-xs text-gray-400 mt-1">
                            {new Date(conversation.lastMessage.sentAt).toLocaleDateString('pt-BR', {
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Chat Area */}
          <Card className="border-0 shadow-lg lg:col-span-2 flex flex-col">
            {selectedConversation ? (
              <>
                {/* Chat Header */}
                <CardHeader className="border-b">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="lg:hidden"
                        onClick={() => setSelectedConversation(null)}
                      >
                        <ArrowLeft className="w-4 h-4" />
                      </Button>
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-full flex items-center justify-center">
                        <span className="text-white font-semibold text-sm">
                          {selectedConversation.candidate.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                        </span>
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{selectedConversation.candidate.name}</h3>
                        <p className="text-sm text-blue-600">{selectedConversation.jobTitle}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button variant="ghost" size="sm">
                        <Mail className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Phone className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>

                {/* Messages */}
                <CardContent className="flex-1 p-0 overflow-y-auto">
                  <div className="p-4 space-y-4">
                    {selectedConversation.messages.map((message) => (
                      <div
                        key={message.id}
                        className={`flex ${message.isFromCompany ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                            message.isFromCompany
                              ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white'
                              : 'bg-gray-100 text-gray-900'
                          }`}
                        >
                          <p className="text-sm">{message.content}</p>
                          <div className={`flex items-center justify-end mt-1 space-x-1 ${
                            message.isFromCompany ? 'text-blue-100' : 'text-gray-500'
                          }`}>
                            <span className="text-xs">
                              {new Date(message.sentAt).toLocaleTimeString('pt-BR', {
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </span>
                            {message.isFromCompany && (
                              message.read ? (
                                <CheckCheck className="w-3 h-3" />
                              ) : (
                                <Check className="w-3 h-3" />
                              )
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>

                {/* Message Input */}
                <div className="border-t p-4">
                  <div className="flex items-end space-x-2">
                    <Button variant="ghost" size="sm">
                      <Paperclip className="w-4 h-4" />
                    </Button>
                    <div className="flex-1">
                      <textarea
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Digite sua mensagem..."
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                        rows={3}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault()
                            handleSendMessage()
                          }
                        }}
                      />
                    </div>
                    <Button variant="ghost" size="sm">
                      <Smile className="w-4 h-4" />
                    </Button>
                    <Button 
                      onClick={handleSendMessage}
                      disabled={!newMessage.trim() || isSending}
                      className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                    >
                      {isSending ? (
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <Send className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                </div>
              </>
            ) : (
              <CardContent className="flex-1 flex items-center justify-center">
                <div className="text-center">
                  <MessageSquare className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Selecione uma conversa</h3>
                  <p className="text-gray-600">
                    Escolha uma conversa da lista para começar a trocar mensagens
                  </p>
                </div>
              </CardContent>
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}