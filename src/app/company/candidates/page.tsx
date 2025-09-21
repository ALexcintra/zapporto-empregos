'use client'

import { useState, useEffect, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Users, Search, Filter, Star, Mail, Phone, MapPin, 
  Calendar, Download, Eye, MessageSquare, FileText, 
  CheckCircle, XCircle, Clock, ArrowRight
} from 'lucide-react'
import Header from '@/components/layout/Header'
import { ChatInterface } from '@/components/chat/ChatInterface'
import { NotificationSystem } from '@/components/notifications/NotificationSystem'

interface Candidate {
  id: string
  name: string
  email: string
  phone?: string
  city?: string
  state?: string
  appliedJob: {
    id: string
    title: string
    appliedAt: string
  }
  status: 'PENDING' | 'REVIEWING' | 'INTERVIEW' | 'ACCEPTED' | 'REJECTED'
  experience: string
  education: string
  skills: string[]
  resumeUrl?: string
  linkedinUrl?: string
  portfolioUrl?: string
  rating?: number
  notes?: string
}

export default function CompanyCandidatesPage() {
  const [candidates, setCandidates] = useState<Candidate[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [filterJob, setFilterJob] = useState<string>('all')
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null)
  const [companyId, setCompanyId] = useState<string | null>(null)
  const [isChatOpen, setIsChatOpen] = useState(false)
  const [chatWithCandidate, setChatWithCandidate] = useState<string | null>(null)
  
  const { data: session, status } = useSession()
  const router = useRouter()

  // Verificar autenticação e obter companyId
  useEffect(() => {
    if (status === 'loading') return
    
    if (!session) {
      router.push('/auth/login')
      return
    }

    if (session.user.role !== 'COMPANY') {
      router.push('/')
      return
    }

    // Obter perfil da empresa para pegar o companyId
    const fetchCompanyProfile = async () => {
      try {
        const response = await fetch('/api/company/profile')
        const data = await response.json()
        
        if (data.success) {
          setCompanyId(data.data.id)
        } else {
          console.error('Erro ao obter perfil da empresa:', data.error)
        }
      } catch (error) {
        console.error('Erro ao buscar perfil da empresa:', error)
      }
    }

    fetchCompanyProfile()
  }, [session, status, router])

  const loadCandidates = useCallback(async () => {
    // Não carregar se não tiver companyId ainda
    if (!companyId) {
      return
    }

    try {
      setLoading(true)
      
      // Buscar candidatos reais da API
      const params = new URLSearchParams({
        status: filterStatus,
        job: filterJob,
        page: '1',
        limit: '50',
        companyId: companyId
      })
      
      if (searchTerm) {
        params.append('search', searchTerm)
      }
      
      const response = await fetch(`/api/candidates?${params}`)
      const data = await response.json()
      
      if (data.success) {
        setCandidates(data.data.candidates)
      } else {
        console.error('Erro ao carregar candidatos:', data.error)
        // Manter dados mock como fallback
        const mockCandidates: Candidate[] = [
          {
            id: '1',
            name: 'Ana Silva Santos',
            email: 'ana.silva@email.com',
            phone: '(75) 99999-1234',
            city: 'Porto Seguro',
            state: 'BA',
            appliedJob: {
              id: '1',
              title: 'Desenvolvedor React Sênior',
              appliedAt: '2024-01-15T10:30:00Z'
            },
            status: 'REVIEWING',
            experience: '5 anos',
            education: 'Bacharelado em Ciência da Computação',
            skills: ['React', 'TypeScript', 'Node.js', 'PostgreSQL'],
            rating: 4.5
          },
          {
            id: '2',
            name: 'Carlos Eduardo Lima',
            email: 'carlos.lima@email.com',
            phone: '(75) 98888-5678',
            city: 'Salvador',
            state: 'BA',
            appliedJob: {
              id: '1',
              title: 'Desenvolvedor React Sênior',
              appliedAt: '2024-01-14T14:20:00Z'
            },
            status: 'INTERVIEW',
            experience: '7 anos',
            education: 'Mestrado em Engenharia de Software',
            skills: ['React', 'Vue.js', 'Python', 'AWS'],
            rating: 4.8
          }
        ]
        setCandidates(mockCandidates)
      }

    } catch (error) {
      console.error('Erro ao carregar candidatos:', error)
      // Manter dados mock como fallback em caso de erro
      const mockCandidates: Candidate[] = [
        {
          id: '1',
          name: 'Ana Silva Santos',
          email: 'ana.silva@email.com',
          status: 'REVIEWING',
          experience: '5 anos',
          education: 'Bacharelado em Ciência da Computação',
          skills: ['React', 'TypeScript'],
          appliedJob: {
            id: '1',
            title: 'Desenvolvedor React Sênior',
            appliedAt: '2024-01-15T10:30:00Z'
          }
        }
      ]
      setCandidates(mockCandidates)
    } finally {
      setLoading(false)
    }
  }, [companyId, filterStatus, filterJob, searchTerm])

  useEffect(() => {
    if (companyId) {
      loadCandidates()
    }
  }, [loadCandidates, companyId])

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'REVIEWING': return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'INTERVIEW': return 'bg-purple-100 text-purple-800 border-purple-200'
      case 'ACCEPTED': return 'bg-green-100 text-green-800 border-green-200'
      case 'REJECTED': return 'bg-red-100 text-red-800 border-red-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'PENDING': return 'Pendente'
      case 'REVIEWING': return 'Em Análise'
      case 'INTERVIEW': return 'Entrevista'
      case 'ACCEPTED': return 'Aceito'
      case 'REJECTED': return 'Rejeitado'
      default: return status
    }
  }

  const filteredCandidates = candidates.filter(candidate => {
    const matchesSearch = candidate.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         candidate.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         candidate.appliedJob.title.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesStatus = filterStatus === 'all' || candidate.status === filterStatus
    const matchesJob = filterJob === 'all' || candidate.appliedJob.id === filterJob
    
    return matchesSearch && matchesStatus && matchesJob
  })

  const handleStartChat = async (candidateEmail: string) => {
    try {
      // Buscar usuário candidato pelo email
      const userResponse = await fetch(`/api/users/search?email=${encodeURIComponent(candidateEmail)}`)
      if (!userResponse.ok) {
        console.error('Candidato não encontrado')
        return
      }
      
      const userData = await userResponse.json()
      
      // Criar ou encontrar conversa
      const response = await fetch('/api/conversations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          participantId: userData.id
        })
      })

      if (response.ok) {
        setChatWithCandidate(userData.id)
        setIsChatOpen(true)
      }
    } catch (error) {
      console.error('Erro ao iniciar chat:', error)
    }
  }

  const statusCounts = {
    PENDING: candidates.filter(c => c.status === 'PENDING').length,
    REVIEWING: candidates.filter(c => c.status === 'REVIEWING').length,
    INTERVIEW: candidates.filter(c => c.status === 'INTERVIEW').length,
    ACCEPTED: candidates.filter(c => c.status === 'ACCEPTED').length,
    REJECTED: candidates.filter(c => c.status === 'REJECTED').length
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        {/* Header */}
        <Header />
        <div className="max-w-7xl mx-auto p-6">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-600">Carregando candidatos...</p>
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
      
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Gestão de Candidatos</h1>
              <p className="text-gray-600">Analise e gerencie candidaturas recebidas</p>
            </div>
            <div className="flex items-center space-x-2">
              <NotificationSystem />
              <Button variant="outline">
                <Download className="w-4 h-4 mr-2" />
                Exportar
              </Button>
              <Button 
                onClick={() => setIsChatOpen(true)}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
              >
                <MessageSquare className="w-4 h-4 mr-2" />
                Abrir Chat
              </Button>
            </div>
          </div>
        </div>

        {/* Status Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <Card className="border-0 shadow-lg bg-gradient-to-r from-yellow-400 to-yellow-500 text-white">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-yellow-100 text-sm">Pendentes</p>
                  <p className="text-2xl font-bold">{statusCounts.PENDING}</p>
                </div>
                <Clock className="w-8 h-8 text-yellow-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-gradient-to-r from-blue-500 to-blue-600 text-white">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100 text-sm">Em Análise</p>
                  <p className="text-2xl font-bold">{statusCounts.REVIEWING}</p>
                </div>
                <Eye className="w-8 h-8 text-blue-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-gradient-to-r from-purple-500 to-purple-600 text-white">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-100 text-sm">Entrevista</p>
                  <p className="text-2xl font-bold">{statusCounts.INTERVIEW}</p>
                </div>
                <MessageSquare className="w-8 h-8 text-purple-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-gradient-to-r from-green-500 to-green-600 text-white">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-100 text-sm">Aceitos</p>
                  <p className="text-2xl font-bold">{statusCounts.ACCEPTED}</p>
                </div>
                <CheckCircle className="w-8 h-8 text-green-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-gradient-to-r from-red-500 to-red-600 text-white">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-red-100 text-sm">Rejeitados</p>
                  <p className="text-2xl font-bold">{statusCounts.REJECTED}</p>
                </div>
                <XCircle className="w-8 h-8 text-red-200" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="border-0 shadow-lg">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <Input
                    placeholder="Buscar candidatos..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <select 
                value={filterStatus} 
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent w-48"
              >
                <option value="all">Todos os status</option>
                <option value="PENDING">Pendentes</option>
                <option value="REVIEWING">Em Análise</option>
                <option value="INTERVIEW">Entrevista</option>
                <option value="ACCEPTED">Aceitos</option>
                <option value="REJECTED">Rejeitados</option>
              </select>
              <select 
                value={filterJob} 
                onChange={(e) => setFilterJob(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent w-48"
              >
                <option value="all">Todas as vagas</option>
                <option value="1">Desenvolvedor React Sênior</option>
                <option value="2">Designer UX/UI</option>
                <option value="3">Analista de Marketing</option>
              </select>
            </div>
          </CardContent>
        </Card>

        {/* Candidates List */}
        <div className="space-y-4">
          {filteredCandidates.length === 0 ? (
            <Card className="border-0 shadow-lg">
              <CardContent className="p-12 text-center">
                <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Nenhum candidato encontrado</h3>
                <p className="text-gray-600">
                  Tente ajustar os filtros de busca ou aguarde novas candidaturas.
                </p>
              </CardContent>
            </Card>
          ) : (
            filteredCandidates.map((candidate) => (
              <Card key={candidate.id} className="border-0 shadow-lg hover:shadow-xl transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-4 flex-1">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-full flex items-center justify-center">
                        <span className="text-white font-semibold text-lg">
                          {candidate.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                        </span>
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <h3 className="text-lg font-semibold text-gray-900">{candidate.name}</h3>
                          <Badge className={getStatusColor(candidate.status)}>
                            {getStatusLabel(candidate.status)}
                          </Badge>
                          {candidate.rating && (
                            <div className="flex items-center">
                              <Star className="w-4 h-4 text-yellow-400 fill-current" />
                              <span className="text-sm text-gray-600 ml-1">{candidate.rating}</span>
                            </div>
                          )}
                        </div>
                        
                        <p className="text-sm text-blue-600 font-medium mb-2">
                          Candidato para: {candidate.appliedJob.title}
                        </p>
                        
                        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 mb-3">
                          <div className="flex items-center">
                            <Mail className="w-4 h-4 mr-1" />
                            {candidate.email}
                          </div>
                          {candidate.phone && (
                            <div className="flex items-center">
                              <Phone className="w-4 h-4 mr-1" />
                              {candidate.phone}
                            </div>
                          )}
                          {candidate.city && (
                            <div className="flex items-center">
                              <MapPin className="w-4 h-4 mr-1" />
                              {candidate.city}, {candidate.state}
                            </div>
                          )}
                          <div className="flex items-center">
                            <Calendar className="w-4 h-4 mr-1" />
                            {new Date(candidate.appliedJob.appliedAt).toLocaleDateString('pt-BR')}
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2 mb-3">
                          <span className="text-sm text-gray-600">Experiência:</span>
                          <span className="text-sm font-medium">{candidate.experience}</span>
                          <span className="text-gray-300">•</span>
                          <span className="text-sm text-gray-600">{candidate.education}</span>
                        </div>
                        
                        <div className="flex flex-wrap gap-2">
                          {candidate.skills.slice(0, 4).map((skill, index) => (
                            <span key={index} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                              {skill}
                            </span>
                          ))}
                          {candidate.skills.length > 4 && (
                            <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                              +{candidate.skills.length - 4} mais
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col space-y-2 ml-6">
                      <div className="flex space-x-2">
                        <Button variant="outline" size="sm">
                          <Eye className="w-4 h-4 mr-1" />
                          Ver Perfil
                        </Button>
                        {candidate.resumeUrl && (
                          <Button variant="outline" size="sm">
                            <FileText className="w-4 h-4 mr-1" />
                            Currículo
                          </Button>
                        )}
                      </div>
                      
                      <div className="flex space-x-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => handleStartChat(candidate.email)}
                        >
                          <MessageSquare className="w-4 h-4 mr-1" />
                          Conversar
                        </Button>
                        <Button size="sm" className="bg-gradient-to-r from-green-600 to-green-700">
                          <ArrowRight className="w-4 h-4 mr-1" />
                          Avançar
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
      
      {/* Chat Interface */}
      {isChatOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-6xl h-[80vh]">
            <ChatInterface 
              className="h-full"
              isMinimized={false}
              onToggleMinimize={() => setIsChatOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  )
}