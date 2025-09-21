'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Header from '@/components/layout/Header'
import { 
  Briefcase, Eye, Heart, Calendar, Clock, MapPin, 
  DollarSign, Building, Star, Send, CheckCircle, 
  XCircle, AlertCircle, ArrowRight, Search
} from 'lucide-react'

interface Application {
  id: string
  appliedAt: string
  status: 'PENDING' | 'REVIEWING' | 'INTERVIEW' | 'ACCEPTED' | 'REJECTED' | 'WITHDRAWN'
  coverLetter?: string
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

interface SavedJob {
  id: string
  title: string
  location: string
  workType: string
  salary?: number
  company: {
    name: string
    logo?: string
  }
  savedAt: string
}

export default function CandidateDashboard() {
  const [applications, setApplications] = useState<Application[]>([])
  const [savedJobs, setSavedJobs] = useState<SavedJob[]>([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalApplications: 0,
    pendingApplications: 0,
    interviewsScheduled: 0,
    profileViews: 0
  })

  const { data: session } = useSession() || {}
  const router = useRouter()

  useEffect(() => {
    if (!session) {
      router.push('/auth/login')
      return
    }

    if (session.user?.role !== 'CANDIDATE') {
      router.push('/')
      return
    }

    loadDashboardData()
  }, [session, router])

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      
      // Carregar candidaturas
      const applicationsResponse = await fetch('/api/candidate/applications')
      if (applicationsResponse.ok) {
        const applicationsData = await applicationsResponse.json()
        if (applicationsData.success) {
          setApplications(applicationsData.data.applications)
          setStats(applicationsData.data.stats)
        }
      } else {
        // Fallback para dados mock
        setApplications([
          {
            id: '1',
            appliedAt: new Date().toISOString(),
            status: 'PENDING',
            coverLetter: 'Tenho grande interesse na vaga...',
            job: {
              id: 'job1',
              title: 'Desenvolvedor React Sênior',
              location: 'Porto Seguro, BA',
              workType: 'HYBRID',
              salary: 12000,
              company: {
                id: 'comp1',
                name: 'TechCorp Solutions'
              }
            }
          },
          {
            id: '2',
            appliedAt: new Date(Date.now() - 86400000).toISOString(),
            status: 'REVIEWING',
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
          }
        ])
        
        setStats({
          totalApplications: 2,
          pendingApplications: 1,
          interviewsScheduled: 0,
          profileViews: 45
        })
      }

      // Carregar vagas salvas
      const savedResponse = await fetch('/api/candidate/saved-jobs')
      if (savedResponse.ok) {
        const savedData = await savedResponse.json()
        if (savedData.success) {
          setSavedJobs(savedData.data)
        }
      }

    } catch (error) {
      console.error('Erro ao carregar dados:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    const colors = {
      PENDING: 'bg-yellow-100 text-yellow-800',
      REVIEWING: 'bg-blue-100 text-blue-800',
      INTERVIEW: 'bg-purple-100 text-purple-800',
      ACCEPTED: 'bg-green-100 text-green-800',
      REJECTED: 'bg-red-100 text-red-800',
      WITHDRAWN: 'bg-gray-100 text-gray-800'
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
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        <Header />
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando seu dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <Header />
      
      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Olá, {session?.user?.name}! 👋
            </h1>
            <p className="text-gray-600 mt-2">
              Acompanhe suas candidaturas e encontre novas oportunidades
            </p>
          </div>
          <Button
            onClick={() => router.push('/jobs')}
            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
          >
            <Search className="w-4 h-4 mr-2" />
            Buscar vagas
          </Button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Estatísticas */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                Total de Candidaturas
              </CardTitle>
              <Send className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalApplications}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                Em Análise
              </CardTitle>
              <Eye className="h-4 w-4 text-yellow-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.pendingApplications}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                Entrevistas
              </CardTitle>
              <Calendar className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.interviewsScheduled}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                Visualizações do Perfil
              </CardTitle>
              <Eye className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.profileViews}</div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="applications" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="applications">Minhas Candidaturas</TabsTrigger>
            <TabsTrigger value="saved">Vagas Salvas</TabsTrigger>
          </TabsList>

          {/* Candidaturas */}
          <TabsContent value="applications" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">
                Suas Candidaturas ({applications.length})
              </h2>
            </div>

            {applications.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Briefcase className="w-16 h-16 text-gray-400 mb-4" />
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    Nenhuma candidatura ainda
                  </h3>
                  <p className="text-gray-600 text-center mb-6">
                    Explore as vagas disponíveis e candidate-se às oportunidades que mais combinam com você
                  </p>
                  <Button
                    onClick={() => router.push('/jobs')}
                    className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                  >
                    Buscar vagas
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {applications.map((application) => (
                  <Card key={application.id} className="hover:shadow-lg transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-3">
                            <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
                              <Building className="w-6 h-6 text-white" />
                            </div>
                            <div>
                              <h3 className="text-xl font-semibold text-gray-900">
                                {application.job.title}
                              </h3>
                              <p className="text-gray-600">{application.job.company.name}</p>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                            <div className="flex items-center text-sm text-gray-600">
                              <MapPin className="w-4 h-4 mr-2" />
                              {application.job.location}
                            </div>
                            <div className="flex items-center text-sm text-gray-600">
                              <Briefcase className="w-4 h-4 mr-2" />
                              {formatWorkType(application.job.workType)}
                            </div>
                            <div className="flex items-center text-sm text-gray-600">
                              <DollarSign className="w-4 h-4 mr-2" />
                              {formatSalary(application.job.salary)}
                            </div>
                          </div>

                          <div className="flex items-center text-sm text-gray-500">
                            <Calendar className="w-4 h-4 mr-2" />
                            Candidatura enviada em {new Date(application.appliedAt).toLocaleDateString('pt-BR')}
                          </div>
                        </div>

                        <div className="flex flex-col items-end space-y-3">
                          <Badge className={`flex items-center space-x-1 ${getStatusColor(application.status)}`}>
                            {getStatusIcon(application.status)}
                            <span>{getStatusText(application.status)}</span>
                          </Badge>
                          
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => router.push(`/jobs/${application.job.id}`)}
                          >
                            Ver vaga
                            <ArrowRight className="w-4 h-4 ml-1" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Vagas Salvas */}
          <TabsContent value="saved" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">
                Vagas Salvas ({savedJobs.length})
              </h2>
            </div>

            {savedJobs.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Heart className="w-16 h-16 text-gray-400 mb-4" />
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    Nenhuma vaga salva
                  </h3>
                  <p className="text-gray-600 text-center mb-6">
                    Salve vagas interessantes para acessá-las rapidamente depois
                  </p>
                  <Button
                    onClick={() => router.push('/jobs')}
                    className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                  >
                    Explorar vagas
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {savedJobs.map((job) => (
                  <Card key={job.id} className="hover:shadow-lg transition-shadow cursor-pointer">
                    <CardContent className="p-6">
                      <div className="flex items-center space-x-3 mb-4">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
                          <Building className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900">{job.title}</h3>
                          <p className="text-sm text-gray-600">{job.company.name}</p>
                        </div>
                      </div>

                      <div className="space-y-2 mb-4">
                        <div className="flex items-center text-sm text-gray-600">
                          <MapPin className="w-4 h-4 mr-2" />
                          {job.location}
                        </div>
                        <div className="flex items-center text-sm text-gray-600">
                          <DollarSign className="w-4 h-4 mr-2" />
                          {formatSalary(job.salary)}
                        </div>
                      </div>

                      <Button
                        onClick={() => router.push(`/jobs/${job.id}`)}
                        className="w-full"
                        variant="outline"
                      >
                        Ver vaga
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}