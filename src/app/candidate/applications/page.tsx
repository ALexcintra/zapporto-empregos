'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Briefcase,
  MapPin,
  Calendar,
  Clock,
  Eye,
  CheckCircle,
  XCircle,
  AlertCircle,
  Search,
  Filter,
  Download,
  ExternalLink,
  Building,
  DollarSign
} from 'lucide-react'

interface Application {
  id: string
  appliedAt: string
  status: 'PENDING' | 'REVIEWING' | 'INTERVIEW' | 'ACCEPTED' | 'REJECTED' | 'WITHDRAWN'
  coverLetter?: string
  notes?: string
  job: {
    id: string
    title: string
    location: string
    workType: string
    salary?: number
    company: {
      id: string
      name: string
      logo?: string
    }
  }
}

interface ApplicationStats {
  total: number
  pending: number
  reviewing: number
  interview: number
  accepted: number
  rejected: number
}

export default function CandidateApplications() {
  const { data: session } = useSession()
  const [applications, setApplications] = useState<Application[]>([])
  const [filteredApplications, setFilteredApplications] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [dateFilter, setDateFilter] = useState<string>('all')
  
  const [stats, setStats] = useState<ApplicationStats>({
    total: 0,
    pending: 0,
    reviewing: 0,
    interview: 0,
    accepted: 0,
    rejected: 0
  })

  useEffect(() => {
    loadApplications()
  }, [])

  useEffect(() => {
    filterApplications()
  }, [applications, searchTerm, statusFilter, dateFilter])

  const loadApplications = async () => {
    try {
      setLoading(true)
      
      // Simular dados de candidaturas
      const mockApplications: Application[] = [
        {
          id: '1',
          appliedAt: '2024-01-15T10:30:00Z',
          status: 'REVIEWING',
          coverLetter: 'Tenho grande interesse nesta posição...',
          job: {
            id: 'job1',
            title: 'Desenvolvedor React Sênior',
            location: 'Porto Seguro, BA',
            workType: 'HYBRID',
            salary: 12000,
            company: {
              id: 'comp1',
              name: 'TechCorp Solutions',
              logo: ''
            }
          }
        },
        {
          id: '2',
          appliedAt: '2024-01-10T14:20:00Z',
          status: 'INTERVIEW',
          coverLetter: 'Minha experiência em frontend...',
          notes: 'Entrevista agendada para 20/01 às 14h',
          job: {
            id: 'job2',
            title: 'Frontend Developer',
            location: 'Porto Seguro, BA',
            workType: 'REMOTE',
            salary: 8000,
            company: {
              id: 'comp2',
              name: 'Digital Agency'
            }
          }
        },
        {
          id: '3',
          appliedAt: '2024-01-05T09:15:00Z',
          status: 'ACCEPTED',
          job: {
            id: 'job3',
            title: 'Desenvolvedor Full Stack',
            location: 'Porto Seguro, BA',
            workType: 'ONSITE',
            salary: 10000,
            company: {
              id: 'comp3',
              name: 'StartupTech'
            }
          }
        },
        {
          id: '4',
          appliedAt: '2023-12-28T16:45:00Z',
          status: 'REJECTED',
          job: {
            id: 'job4',
            title: 'Desenvolvedor Backend',
            location: 'Porto Seguro, BA',
            workType: 'HYBRID',
            salary: 9000,
            company: {
              id: 'comp4',
              name: 'Enterprise Corp'
            }
          }
        },
        {
          id: '5',
          appliedAt: '2024-01-12T11:30:00Z',
          status: 'PENDING',
          job: {
            id: 'job5',
            title: 'Desenvolvedor Mobile',
            location: 'Porto Seguro, BA',
            workType: 'REMOTE',
            salary: 11000,
            company: {
              id: 'comp5',
              name: 'Mobile Solutions'
            }
          }
        }
      ]

      setApplications(mockApplications)
      
      // Calcular estatísticas
      const newStats = {
        total: mockApplications.length,
        pending: mockApplications.filter(app => app.status === 'PENDING').length,
        reviewing: mockApplications.filter(app => app.status === 'REVIEWING').length,
        interview: mockApplications.filter(app => app.status === 'INTERVIEW').length,
        accepted: mockApplications.filter(app => app.status === 'ACCEPTED').length,
        rejected: mockApplications.filter(app => app.status === 'REJECTED').length
      }
      setStats(newStats)
      
    } catch (error) {
      console.error('Erro ao carregar candidaturas:', error)
    } finally {
      setLoading(false)
    }
  }

  const filterApplications = () => {
    let filtered = applications

    // Filtro por termo de busca
    if (searchTerm) {
      filtered = filtered.filter(app => 
        app.job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.job.company.name.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    // Filtro por status
    if (statusFilter !== 'all') {
      filtered = filtered.filter(app => app.status === statusFilter)
    }

    // Filtro por data
    if (dateFilter !== 'all') {
      const now = new Date()
      const filterDate = new Date()
      
      switch (dateFilter) {
        case 'week':
          filterDate.setDate(now.getDate() - 7)
          break
        case 'month':
          filterDate.setMonth(now.getMonth() - 1)
          break
        case 'quarter':
          filterDate.setMonth(now.getMonth() - 3)
          break
      }
      
      filtered = filtered.filter(app => new Date(app.appliedAt) >= filterDate)
    }

    setFilteredApplications(filtered)
  }

  const getStatusColor = (status: string) => {
    const colors = {
      PENDING: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      REVIEWING: 'bg-blue-100 text-blue-800 border-blue-200',
      INTERVIEW: 'bg-purple-100 text-purple-800 border-purple-200',
      ACCEPTED: 'bg-green-100 text-green-800 border-green-200',
      REJECTED: 'bg-red-100 text-red-800 border-red-200',
      WITHDRAWN: 'bg-gray-100 text-gray-800 border-gray-200'
    }
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800'
  }

  const getStatusIcon = (status: string) => {
    const icons = {
      PENDING: <Clock className="w-4 h-4" />,
      REVIEWING: <Eye className="w-4 h-4" />,
      INTERVIEW: <Calendar className="w-4 h-4" />,
      ACCEPTED: <CheckCircle className="w-4 h-4" />,
      REJECTED: <XCircle className="w-4 h-4" />,
      WITHDRAWN: <AlertCircle className="w-4 h-4" />
    }
    return icons[status as keyof typeof icons] || <Clock className="w-4 h-4" />
  }

  const getStatusText = (status: string) => {
    const texts = {
      PENDING: 'Pendente',
      REVIEWING: 'Em análise',
      INTERVIEW: 'Entrevista',
      ACCEPTED: 'Aceito',
      REJECTED: 'Rejeitado',
      WITHDRAWN: 'Retirado'
    }
    return texts[status as keyof typeof texts] || status
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    })
  }

  const formatSalary = (salary?: number) => {
    if (!salary) return 'Não informado'
    return `R$ ${salary.toLocaleString()}`
  }

  const formatWorkType = (type: string) => {
    const types = {
      REMOTE: 'Remoto',
      ONSITE: 'Presencial',
      HYBRID: 'Híbrido'
    }
    return types[type as keyof typeof types] || type
  }

  if (loading) {
    return (
      <div className="p-6 max-w-6xl mx-auto">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-24 bg-gray-200 rounded"></div>
            ))}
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
          <h1 className="text-3xl font-bold text-gray-900">Minhas Candidaturas</h1>
          <p className="text-gray-600 mt-1">Acompanhe o status das suas aplicações</p>
        </div>
        <Button>
          <Download className="h-4 w-4 mr-2" />
          Exportar Relatório
        </Button>
      </div>

      {/* Estatísticas */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
            <div className="text-sm text-gray-600">Total</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
            <div className="text-sm text-gray-600">Pendentes</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-blue-600">{stats.reviewing}</div>
            <div className="text-sm text-gray-600">Em Análise</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-purple-600">{stats.interview}</div>
            <div className="text-sm text-gray-600">Entrevistas</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-green-600">{stats.accepted}</div>
            <div className="text-sm text-gray-600">Aceitos</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-red-600">{stats.rejected}</div>
            <div className="text-sm text-gray-600">Rejeitados</div>
          </CardContent>
        </Card>
      </div>

      {/* Filtros */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Buscar por vaga ou empresa..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os status</SelectItem>
                <SelectItem value="PENDING">Pendente</SelectItem>
                <SelectItem value="REVIEWING">Em análise</SelectItem>
                <SelectItem value="INTERVIEW">Entrevista</SelectItem>
                <SelectItem value="ACCEPTED">Aceito</SelectItem>
                <SelectItem value="REJECTED">Rejeitado</SelectItem>
              </SelectContent>
            </Select>
            <Select value={dateFilter} onValueChange={setDateFilter}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Período" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os períodos</SelectItem>
                <SelectItem value="week">Última semana</SelectItem>
                <SelectItem value="month">Último mês</SelectItem>
                <SelectItem value="quarter">Últimos 3 meses</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Lista de Candidaturas */}
      <div className="space-y-4">
        {filteredApplications.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <Briefcase className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Nenhuma candidatura encontrada
              </h3>
              <p className="text-gray-600 mb-4">
                {searchTerm || statusFilter !== 'all' || dateFilter !== 'all'
                  ? 'Tente ajustar os filtros para ver mais resultados.'
                  : 'Você ainda não se candidatou a nenhuma vaga.'}
              </p>
              <Button>
                <Search className="h-4 w-4 mr-2" />
                Buscar Vagas
              </Button>
            </CardContent>
          </Card>
        ) : (
          filteredApplications.map((application) => (
            <Card key={application.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-1">
                          {application.job.title}
                        </h3>
                        <div className="flex items-center text-gray-600 space-x-4 text-sm">
                          <div className="flex items-center">
                            <Building className="h-4 w-4 mr-1" />
                            {application.job.company.name}
                          </div>
                          <div className="flex items-center">
                            <MapPin className="h-4 w-4 mr-1" />
                            {application.job.location}
                          </div>
                          <div className="flex items-center">
                            <Briefcase className="h-4 w-4 mr-1" />
                            {formatWorkType(application.job.workType)}
                          </div>
                          {application.job.salary && (
                            <div className="flex items-center">
                              <DollarSign className="h-4 w-4 mr-1" />
                              {formatSalary(application.job.salary)}
                            </div>
                          )}
                        </div>
                      </div>
                      <Badge className={`${getStatusColor(application.status)} border`}>
                        <div className="flex items-center space-x-1">
                          {getStatusIcon(application.status)}
                          <span>{getStatusText(application.status)}</span>
                        </div>
                      </Badge>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center text-sm text-gray-500">
                        <Calendar className="h-4 w-4 mr-1" />
                        Candidatura enviada em {formatDate(application.appliedAt)}
                      </div>
                      <div className="flex space-x-2">
                        <Button variant="outline" size="sm">
                          <Eye className="h-4 w-4 mr-2" />
                          Ver Detalhes
                        </Button>
                        <Button variant="outline" size="sm">
                          <ExternalLink className="h-4 w-4 mr-2" />
                          Ver Vaga
                        </Button>
                      </div>
                    </div>

                    {application.notes && (
                      <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                        <p className="text-sm text-blue-800">
                          <strong>Observações:</strong> {application.notes}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}