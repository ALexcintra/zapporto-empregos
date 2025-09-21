'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { toast } from 'sonner'
import { 
  Mail, 
  Calendar, 
  MapPin, 
  DollarSign, 
  Building, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Eye,
  AlertCircle,
  Star
} from 'lucide-react'

interface CompanyInvite {
  id: string
  title: string
  message: string
  position?: string
  salaryOffer?: number
  benefits?: string
  status: 'PENDING' | 'ACCEPTED' | 'DECLINED' | 'EXPIRED'
  priority: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT'
  expiresAt?: string
  viewedAt?: string
  respondedAt?: string
  createdAt: string
  company: {
    id: string
    name: string
    industry?: string
    user: {
      name: string
      avatar?: string
    }
  }
}

interface InviteResponse {
  invites: CompanyInvite[]
  pagination: {
    page: number
    limit: number
    total: number
    pages: number
  }
}

export default function CandidateInvitesPage() {
  const { data: session } = useSession()
  const [invites, setInvites] = useState<CompanyInvite[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedInvite, setSelectedInvite] = useState<CompanyInvite | null>(null)
  const [response, setResponse] = useState('')
  const [responding, setResponding] = useState(false)
  const [activeTab, setActiveTab] = useState('received')
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState<any>(null)

  useEffect(() => {
    if (session) {
      fetchInvites()
    }
  }, [session, page, activeTab])

  const fetchInvites = async () => {
    try {
      setLoading(true)
      const response = await fetch(
        `/api/invites?type=received&page=${page}&limit=10`
      )
      
      if (!response.ok) {
        throw new Error('Erro ao carregar convites')
      }
      
      const data: InviteResponse = await response.json()
      setInvites(data.invites)
      setPagination(data.pagination)
    } catch (error) {
      console.error('Erro ao carregar convites:', error)
      toast.error('Erro ao carregar convites')
    } finally {
      setLoading(false)
    }
  }

  const handleInviteResponse = async (inviteId: string, status: 'ACCEPTED' | 'DECLINED') => {
    try {
      setResponding(true)
      
      const apiResponse = await fetch(`/api/invites/${inviteId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status,
          response: response.trim() || undefined
        })
      })
      
      if (!apiResponse.ok) {
        throw new Error('Erro ao responder convite')
      }
      
      const updatedInvite = await apiResponse.json()
      
      // Atualizar lista de convites
      setInvites(prev => 
        prev.map(invite => 
          invite.id === inviteId ? updatedInvite : invite
        )
      )
      
      setSelectedInvite(null)
      setResponse('')
      
      toast.success(
        status === 'ACCEPTED' 
          ? 'Convite aceito com sucesso!' 
          : 'Convite recusado'
      )
    } catch (error) {
      console.error('Erro ao responder convite:', error)
      toast.error('Erro ao responder convite')
    } finally {
      setResponding(false)
    }
  }

  const markAsViewed = async (inviteId: string) => {
    try {
      await fetch(`/api/invites/${inviteId}`, {
        method: 'GET'
      })
    } catch (error) {
      console.error('Erro ao marcar como visualizado:', error)
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'URGENT': return 'bg-red-100 text-red-800'
      case 'HIGH': return 'bg-orange-100 text-orange-800'
      case 'NORMAL': return 'bg-blue-100 text-blue-800'
      case 'LOW': return 'bg-gray-100 text-gray-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return 'bg-yellow-100 text-yellow-800'
      case 'ACCEPTED': return 'bg-green-100 text-green-800'
      case 'DECLINED': return 'bg-red-100 text-red-800'
      case 'EXPIRED': return 'bg-gray-100 text-gray-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const isExpired = (expiresAt?: string) => {
    if (!expiresAt) return false
    return new Date(expiresAt) < new Date()
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Convites de Empresas
        </h1>
        <p className="text-gray-600">
          Gerencie os convites recebidos de empresas interessadas no seu perfil
        </p>
      </div>

      <Tabs defaultValue={activeTab} className="mb-6">
        <TabsList>
          <TabsTrigger value="received">Recebidos</TabsTrigger>
          <TabsTrigger value="pending">Pendentes</TabsTrigger>
          <TabsTrigger value="responded">Respondidos</TabsTrigger>
        </TabsList>

        <TabsContent value="received" className="mt-6">
          {invites.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Mail className="h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Nenhum convite encontrado
                </h3>
                <p className="text-gray-500 text-center">
                  Quando empresas se interessarem pelo seu perfil,\n
                  os convites aparecerão aqui.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {invites.map((invite) => (
                <Card 
                  key={invite.id} 
                  className={`transition-all hover:shadow-md ${
                    !invite.viewedAt ? 'ring-2 ring-blue-200' : ''
                  }`}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Building className="h-5 w-5 text-gray-500" />
                          <span className="font-medium text-gray-900">
                            {invite.company.user.name}
                          </span>
                          {invite.company.industry && (
                            <Badge variant="outline">
                              {invite.company.industry}
                            </Badge>
                          )}
                        </div>
                        <CardTitle className="text-xl mb-2">
                          {invite.title}
                        </CardTitle>
                        {invite.position && (
                          <p className="text-gray-600 mb-2">
                            Posição: {invite.position}
                          </p>
                        )}
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <Badge className={getPriorityColor(invite.priority)}>
                          {invite.priority}
                        </Badge>
                        <Badge className={getStatusColor(invite.status)}>
                          {invite.status}
                        </Badge>
                        {!invite.viewedAt && (
                          <Badge className="bg-blue-100 text-blue-800">
                            <Eye className="h-3 w-3 mr-1" />
                            Novo
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  
                  <CardContent>
                    <div className="space-y-3">
                      <p className="text-gray-700">
                        {invite.message}
                      </p>
                      
                      <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                        {invite.salaryOffer && (
                          <div className="flex items-center gap-1">
                            <DollarSign className="h-4 w-4" />
                            <span>Oferta: {formatCurrency(invite.salaryOffer)}</span>
                          </div>
                        )}
                        
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          <span>Recebido: {formatDate(invite.createdAt)}</span>
                        </div>
                        
                        {invite.expiresAt && (
                          <div className={`flex items-center gap-1 ${
                            isExpired(invite.expiresAt) ? 'text-red-600' : ''
                          }`}>
                            <Clock className="h-4 w-4" />
                            <span>
                              {isExpired(invite.expiresAt) ? 'Expirado' : 'Expira'}: 
                              {formatDate(invite.expiresAt)}
                            </span>
                          </div>
                        )}
                      </div>
                      
                      {invite.benefits && (
                        <div className="mt-3">
                          <h4 className="font-medium text-gray-900 mb-1">Benefícios:</h4>
                          <p className="text-gray-600 text-sm">
                            {invite.benefits}
                          </p>
                        </div>
                      )}
                      
                      {invite.status === 'PENDING' && !isExpired(invite.expiresAt) && (
                        <div className="flex gap-2 pt-4">
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button 
                                variant="outline" 
                                className="flex-1"
                                onClick={() => {
                                  setSelectedInvite(invite)
                                  markAsViewed(invite.id)
                                }}
                              >
                                <Eye className="h-4 w-4 mr-2" />
                                Ver Detalhes
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-2xl">
                              <DialogHeader>
                                <DialogTitle>{invite.title}</DialogTitle>
                              </DialogHeader>
                              
                              <div className="space-y-4">
                                <div>
                                  <h4 className="font-medium mb-2">Mensagem da Empresa:</h4>
                                  <p className="text-gray-700">{invite.message}</p>
                                </div>
                                
                                {invite.position && (
                                  <div>
                                    <h4 className="font-medium mb-2">Posição Oferecida:</h4>
                                    <p className="text-gray-700">{invite.position}</p>
                                  </div>
                                )}
                                
                                {invite.salaryOffer && (
                                  <div>
                                    <h4 className="font-medium mb-2">Oferta Salarial:</h4>
                                    <p className="text-gray-700">
                                      {formatCurrency(invite.salaryOffer)}
                                    </p>
                                  </div>
                                )}
                                
                                {invite.benefits && (
                                  <div>
                                    <h4 className="font-medium mb-2">Benefícios:</h4>
                                    <p className="text-gray-700">{invite.benefits}</p>
                                  </div>
                                )}
                                
                                <div>
                                  <h4 className="font-medium mb-2">Sua Resposta (Opcional):</h4>
                                  <Textarea
                                    value={response}
                                    onChange={(e) => setResponse(e.target.value)}
                                    placeholder="Adicione uma mensagem para a empresa..."
                                    rows={3}
                                  />
                                </div>
                                
                                <div className="flex gap-2 pt-4">
                                  <Button
                                    onClick={() => handleInviteResponse(invite.id, 'ACCEPTED')}
                                    disabled={responding}
                                    className="flex-1 bg-green-600 hover:bg-green-700"
                                  >
                                    <CheckCircle className="h-4 w-4 mr-2" />
                                    {responding ? 'Processando...' : 'Aceitar Convite'}
                                  </Button>
                                  <Button
                                    variant="outline"
                                    onClick={() => handleInviteResponse(invite.id, 'DECLINED')}
                                    disabled={responding}
                                    className="flex-1 border-red-300 text-red-600 hover:bg-red-50"
                                  >
                                    <XCircle className="h-4 w-4 mr-2" />
                                    Recusar
                                  </Button>
                                </div>
                              </div>
                            </DialogContent>
                          </Dialog>
                        </div>
                      )}
                      
                      {invite.status !== 'PENDING' && (
                        <div className="pt-4 border-t">
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            {invite.status === 'ACCEPTED' ? (
                              <CheckCircle className="h-4 w-4 text-green-600" />
                            ) : (
                              <XCircle className="h-4 w-4 text-red-600" />
                            )}
                            <span>
                              {invite.status === 'ACCEPTED' ? 'Aceito' : 'Recusado'} em{' '}
                              {invite.respondedAt && formatDate(invite.respondedAt)}
                            </span>
                          </div>
                        </div>
                      )}
                      
                      {isExpired(invite.expiresAt) && invite.status === 'PENDING' && (
                        <div className="pt-4 border-t">
                          <div className="flex items-center gap-2 text-sm text-red-600">
                            <AlertCircle className="h-4 w-4" />
                            <span>Este convite expirou</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
              
              {pagination && pagination.pages > 1 && (
                <div className="flex justify-center gap-2 mt-6">
                  <Button
                    variant="outline"
                    onClick={() => setPage(page - 1)}
                    disabled={page === 1}
                  >
                    Anterior
                  </Button>
                  <span className="flex items-center px-4">
                    Página {page} de {pagination.pages}
                  </span>
                  <Button
                    variant="outline"
                    onClick={() => setPage(page + 1)}
                    disabled={page === pagination.pages}
                  >
                    Próxima
                  </Button>
                </div>
              )}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}