'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { 
  MessageSquare, 
  Search, 
  Filter, 
  Send, 
  Users, 
  Building2, 
  Clock,
  CheckCircle2,
  AlertCircle,
  Archive,
  Reply,
  Forward,
  MoreVertical,
  Eye,
  Trash2,
  Star,
  Ban
} from 'lucide-react'

interface Message {
  id: string
  from: {
    name: string
    email: string
    avatar?: string
    type: 'candidate' | 'company'
  }
  to: {
    name: string
    email: string
    type: 'admin' | 'candidate' | 'company'
  }
  subject: string
  content: string
  timestamp: string
  status: 'new' | 'read' | 'replied' | 'archived'
  priority: 'low' | 'normal' | 'high' | 'urgent'
  category: 'support' | 'complaint' | 'feature_request' | 'general' | 'report'
  attachments?: number
}

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState<Message[]>([])
  const [filteredMessages, setFilteredMessages] = useState<Message[]>([])
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterCategory, setFilterCategory] = useState('all')
  const [loading, setLoading] = useState(true)

  // Mock data - Em produção, virá da API
  useEffect(() => {
    setTimeout(() => {
      const mockMessages: Message[] = [
        {
          id: '1',
          from: {
            name: 'João Silva',
            email: 'joao@email.com',
            type: 'candidate'
          },
          to: {
            name: 'Admin ZapPorto',
            email: 'admin@zapporto.com',
            type: 'admin'
          },
          subject: 'Problema com login na plataforma',
          content: 'Olá, estou tendo dificuldades para fazer login na minha conta. Quando insiro minhas credenciais, recebo um erro de "usuário não encontrado". Poderiam me ajudar?',
          timestamp: '2025-01-20T10:30:00Z',
          status: 'new',
          priority: 'high',
          category: 'support'
        },
        {
          id: '2',
          from: {
            name: 'TechCorp Bahia',
            email: 'rh@techcorp.com',
            type: 'company'
          },
          to: {
            name: 'Admin ZapPorto',
            email: 'admin@zapporto.com',
            type: 'admin'
          },
          subject: 'Solicitação de verificação empresarial',
          content: 'Gostaríamos de solicitar a verificação oficial da nossa empresa na plataforma. Seguem em anexo os documentos necessários.',
          timestamp: '2025-01-20T09:15:00Z',
          status: 'read',
          priority: 'normal',
          category: 'general',
          attachments: 3
        },
        {
          id: '3',
          from: {
            name: 'Maria Santos',
            email: 'maria@email.com',
            type: 'candidate'
          },
          to: {
            name: 'Admin ZapPorto',
            email: 'admin@zapporto.com',
            type: 'admin'
          },
          subject: 'Denúncia: Vaga falsa publicada',
          content: 'Gostaria de denunciar uma vaga que parece ser falsa. A empresa não existe e os dados de contato são inválidos. ID da vaga: #12345',
          timestamp: '2025-01-20T08:45:00Z',
          status: 'replied',
          priority: 'urgent',
          category: 'report'
        },
        {
          id: '4',
          from: {
            name: 'Carlos Oliveira',
            email: 'carlos@email.com',
            type: 'candidate'
          },
          to: {
            name: 'Admin ZapPorto',
            email: 'admin@zapporto.com',
            type: 'admin'
          },
          subject: 'Sugestão: Filtro por salário',
          content: 'Seria interessante ter um filtro por faixa salarial na busca de vagas. Isso facilitaria muito a procura.',
          timestamp: '2025-01-19T16:20:00Z',
          status: 'archived',
          priority: 'low',
          category: 'feature_request'
        },
        {
          id: '5',
          from: {
            name: 'Porto Seguro Empregos',
            email: 'contato@psempregos.com',
            type: 'company'
          },
          to: {
            name: 'Admin ZapPorto',
            email: 'admin@zapporto.com',
            type: 'admin'
          },
          subject: 'Reclamação sobre candidato',
          content: 'Gostaríamos de registrar uma reclamação sobre um candidato que não compareceu à entrevista marcada sem aviso prévio.',
          timestamp: '2025-01-19T14:10:00Z',
          status: 'new',
          priority: 'normal',
          category: 'complaint'
        }
      ]

      setMessages(mockMessages)
      setFilteredMessages(mockMessages)
      setLoading(false)
    }, 1000)
  }, [])

  // Filtros
  useEffect(() => {
    let filtered = messages

    if (searchTerm) {
      filtered = filtered.filter(msg => 
        msg.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
        msg.from.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        msg.content.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    if (filterStatus !== 'all') {
      filtered = filtered.filter(msg => msg.status === filterStatus)
    }

    if (filterCategory !== 'all') {
      filtered = filtered.filter(msg => msg.category === filterCategory)
    }

    setFilteredMessages(filtered)
  }, [messages, searchTerm, filterStatus, filterCategory])

  const getStatusBadge = (status: string) => {
    const variants = {
      new: 'bg-blue-100 text-blue-800',
      read: 'bg-gray-100 text-gray-800',
      replied: 'bg-green-100 text-green-800',
      archived: 'bg-yellow-100 text-yellow-800'
    }
    const labels = {
      new: 'Nova',
      read: 'Lida',
      replied: 'Respondida',
      archived: 'Arquivada'
    }
    return (
      <Badge className={variants[status as keyof typeof variants]}>
        {labels[status as keyof typeof labels]}
      </Badge>
    )
  }

  const getPriorityBadge = (priority: string) => {
    const variants = {
      low: 'bg-gray-100 text-gray-600',
      normal: 'bg-blue-100 text-blue-600',
      high: 'bg-orange-100 text-orange-600',
      urgent: 'bg-red-100 text-red-600'
    }
    const labels = {
      low: 'Baixa',
      normal: 'Normal',
      high: 'Alta',
      urgent: 'Urgente'
    }
    return (
      <Badge className={variants[priority as keyof typeof variants]}>
        {labels[priority as keyof typeof labels]}
      </Badge>
    )
  }

  const getCategoryIcon = (category: string) => {
    const icons = {
      support: <AlertCircle className="w-4 h-4" />,
      complaint: <Ban className="w-4 h-4" />,
      feature_request: <Star className="w-4 h-4" />,
      general: <MessageSquare className="w-4 h-4" />,
      report: <Eye className="w-4 h-4" />
    }
    return icons[category as keyof typeof icons] || <MessageSquare className="w-4 h-4" />
  }

  const markAsRead = (messageId: string) => {
    setMessages(prev => prev.map(msg => 
      msg.id === messageId ? { ...msg, status: 'read' as const } : msg
    ))
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
            Centro de Mensagens
          </h1>
          <p className="text-gray-600 mt-2">Gerenciar comunicações da plataforma</p>
        </div>
        
        <div className="flex items-center space-x-3">
          <Button variant="outline">
            <Archive className="w-4 h-4 mr-2" />
            Arquivar Selecionadas
          </Button>
          <Button className="bg-gradient-to-r from-purple-600 to-blue-600">
            <Send className="w-4 h-4 mr-2" />
            Nova Mensagem
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total</p>
                <p className="text-2xl font-bold">{messages.length}</p>
              </div>
              <MessageSquare className="w-8 h-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Não Lidas</p>
                <p className="text-2xl font-bold text-blue-600">
                  {messages.filter(m => m.status === 'new').length}
                </p>
              </div>
              <AlertCircle className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Urgentes</p>
                <p className="text-2xl font-bold text-red-600">
                  {messages.filter(m => m.priority === 'urgent').length}
                </p>
              </div>
              <Clock className="w-8 h-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Respondidas</p>
                <p className="text-2xl font-bold text-green-600">
                  {messages.filter(m => m.status === 'replied').length}
                </p>
              </div>
              <CheckCircle2 className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Lista de Mensagens */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Mensagens</CardTitle>
                <div className="flex items-center space-x-2">
                  {/* Busca */}
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                      placeholder="Buscar mensagens..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 w-64"
                    />
                  </div>
                  
                  {/* Filtros */}
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="px-3 py-2 border rounded-lg text-sm"
                  >
                    <option value="all">Todos Status</option>
                    <option value="new">Novas</option>
                    <option value="read">Lidas</option>
                    <option value="replied">Respondidas</option>
                    <option value="archived">Arquivadas</option>
                  </select>
                  
                  <select
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    className="px-3 py-2 border rounded-lg text-sm"
                  >
                    <option value="all">Todas Categorias</option>
                    <option value="support">Suporte</option>
                    <option value="complaint">Reclamação</option>
                    <option value="feature_request">Sugestão</option>
                    <option value="general">Geral</option>
                    <option value="report">Denúncia</option>
                  </select>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y">
                {filteredMessages.map((message) => (
                  <div
                    key={message.id}
                    className={`p-4 hover:bg-gray-50 cursor-pointer transition-colors ${
                      selectedMessage?.id === message.id ? 'bg-purple-50 border-l-4 border-purple-600' : ''
                    }`}
                    onClick={() => {
                      setSelectedMessage(message)
                      if (message.status === 'new') {
                        markAsRead(message.id)
                      }
                    }}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          {/* Avatar/Icon */}
                          <div className="w-10 h-10 rounded-full bg-gradient-to-r from-purple-500 to-blue-500 flex items-center justify-center">
                            {message.from.type === 'candidate' ? (
                              <Users className="w-5 h-5 text-white" />
                            ) : (
                              <Building2 className="w-5 h-5 text-white" />
                            )}
                          </div>
                          
                          <div className="flex-1">
                            <div className="flex items-center space-x-2">
                              {getCategoryIcon(message.category)}
                              <span className="font-medium text-gray-900">{message.from.name}</span>
                              <span className="text-sm text-gray-500">({message.from.email})</span>
                            </div>
                            <p className="text-sm text-gray-600">
                              {new Date(message.timestamp).toLocaleString('pt-BR')}
                            </p>
                          </div>
                        </div>
                        
                        <h3 className={`font-medium mb-1 ${message.status === 'new' ? 'font-bold' : ''}`}>
                          {message.subject}
                        </h3>
                        <p className="text-sm text-gray-600 line-clamp-2">
                          {message.content}
                        </p>
                        
                        <div className="flex items-center space-x-2 mt-3">
                          {getStatusBadge(message.status)}
                          {getPriorityBadge(message.priority)}
                          {message.attachments && (
                            <Badge variant="outline">
                              {message.attachments} anexo{message.attachments > 1 ? 's' : ''}
                            </Badge>
                          )}
                        </div>
                      </div>
                      
                      <button className="text-gray-400 hover:text-gray-600">
                        <MoreVertical className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Detalhes da Mensagem */}
        <div className="lg:col-span-1">
          {selectedMessage ? (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Detalhes</CardTitle>
                  <div className="flex items-center space-x-1">
                    <Button size="sm" variant="outline">
                      <Reply className="w-4 h-4" />
                    </Button>
                    <Button size="sm" variant="outline">
                      <Forward className="w-4 h-4" />
                    </Button>
                    <Button size="sm" variant="outline">
                      <Archive className="w-4 h-4" />
                    </Button>
                    <Button size="sm" variant="outline">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="font-semibold mb-2">{selectedMessage.subject}</h3>
                  
                  <div className="flex items-center space-x-2 mb-4">
                    {getStatusBadge(selectedMessage.status)}
                    {getPriorityBadge(selectedMessage.priority)}
                  </div>
                  
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="font-medium">De:</span> {selectedMessage.from.name} ({selectedMessage.from.email})
                    </div>
                    <div>
                      <span className="font-medium">Para:</span> {selectedMessage.to.name}
                    </div>
                    <div>
                      <span className="font-medium">Data:</span> {new Date(selectedMessage.timestamp).toLocaleString('pt-BR')}
                    </div>
                  </div>
                </div>
                
                <div className="border-t pt-4">
                  <h4 className="font-medium mb-2">Conteúdo</h4>
                  <p className="text-sm text-gray-700 leading-relaxed">
                    {selectedMessage.content}
                  </p>
                </div>
                
                {selectedMessage.attachments && (
                  <div className="border-t pt-4">
                    <h4 className="font-medium mb-2">Anexos ({selectedMessage.attachments})</h4>
                    <div className="space-y-2">
                      {Array.from({ length: selectedMessage.attachments }).map((_, i) => (
                        <div key={i} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                          <span className="text-sm">documento_{i + 1}.pdf</span>
                          <Button size="sm" variant="ghost">
                            <Eye className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                <div className="border-t pt-4">
                  <Button className="w-full bg-gradient-to-r from-purple-600 to-blue-600">
                    <Send className="w-4 h-4 mr-2" />
                    Responder
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-8 text-center">
                <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="font-medium text-gray-900 mb-2">Selecione uma mensagem</h3>
                <p className="text-sm text-gray-600">
                  Clique em uma mensagem na lista para ver os detalhes
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}