'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import Header from '@/components/layout/Header'
import { Building2, Users, Briefcase, Star, TrendingUp, Eye, MessageSquare, Shield } from 'lucide-react'

interface Company {
  id: string
  name: string
  description?: string
  industry?: string
  size?: string
  website?: string
  city?: string
  state?: string
  isVerified: boolean
  isPublic: boolean
  rating: number
  totalRatings: number
  totalJobs: number
  totalHires: number
  user: {
    name: string
    email: string
  }
}

interface DashboardStats {
  profileViews: number
  activeJobs: number
  totalApplications: number
  newMessages: number
  pendingInterviews: number
  hiredCandidates: number
}

export default function CompanyDashboard() {
  const [company, setCompany] = useState<Company | null>(null)
  const [stats, setStats] = useState<DashboardStats>({
    profileViews: 0,
    activeJobs: 0,
    totalApplications: 0,
    newMessages: 0,
    pendingInterviews: 0,
    hiredCandidates: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      // Simular dados por enquanto - depois conectar com APIs reais
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      setCompany({
        id: '1',
        name: 'TechCorp Solutions',
        description: 'Empresa de tecnologia focada em soluções inovadoras para transformação digital.',
        industry: 'Tecnologia',
        size: 'MEDIUM',
        website: 'https://techcorp.com',
        city: 'Porto Seguro',
        state: 'BA',
        isVerified: true,
        isPublic: true,
        rating: 4.8,
        totalRatings: 24,
        totalJobs: 12,
        totalHires: 45,
        user: {
          name: 'TechCorp Solutions',
          email: 'contato@techcorp.com'
        }
      })

      setStats({
        profileViews: 1247,
        activeJobs: 8,
        totalApplications: 156,
        newMessages: 12,
        pendingInterviews: 5,
        hiredCandidates: 3
      })
    } catch (error) {
      console.error('Erro ao carregar dados:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="text-slate-600 font-medium">Carregando dashboard...</p>
        </div>
      </div>
    )
  }

  if (!company) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-slate-800 mb-2">Empresa não encontrada</h1>
          <p className="text-slate-600">Não foi possível carregar os dados da empresa.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <Header />
      
      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Quick Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-500 to-blue-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100 text-sm font-medium">Visualizações</p>
                  <p className="text-3xl font-bold">{stats.profileViews.toLocaleString()}</p>
                </div>
                <Eye className="w-8 h-8 text-blue-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-gradient-to-br from-green-500 to-green-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-100 text-sm font-medium">Vagas Ativas</p>
                  <p className="text-3xl font-bold">{stats.activeJobs}</p>
                </div>
                <Briefcase className="w-8 h-8 text-green-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-gradient-to-br from-purple-500 to-purple-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-100 text-sm font-medium">Candidaturas</p>
                  <p className="text-3xl font-bold">{stats.totalApplications}</p>
                </div>
                <Users className="w-8 h-8 text-purple-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-gradient-to-br from-orange-500 to-orange-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-orange-100 text-sm font-medium">Mensagens</p>
                  <p className="text-3xl font-bold">{stats.newMessages}</p>
                </div>
                <MessageSquare className="w-8 h-8 text-orange-200" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 lg:w-1/2">
            <TabsTrigger value="overview">Visão Geral</TabsTrigger>
            <TabsTrigger value="jobs">Vagas</TabsTrigger>
            <TabsTrigger value="candidates">Candidatos</TabsTrigger>
            <TabsTrigger value="analytics">Análises</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent Activity */}
              <Card className="border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <TrendingUp className="w-5 h-5 text-blue-600" />
                    <span>Atividade Recente</span>
                  </CardTitle>
                  <CardDescription>Últimas ações na sua conta</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center space-x-3 p-3 bg-slate-50 rounded-lg">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-slate-900">Nova candidatura recebida</p>
                      <p className="text-xs text-slate-500">Desenvolvedor Full Stack - há 2 horas</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3 p-3 bg-slate-50 rounded-lg">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-slate-900">Perfil visualizado</p>
                      <p className="text-xs text-slate-500">15 novas visualizações - há 1 dia</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3 p-3 bg-slate-50 rounded-lg">
                    <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-slate-900">Vaga publicada</p>
                      <p className="text-xs text-slate-500">Designer UX/UI - há 3 dias</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Quick Actions */}
              <Card className="border-0 shadow-lg">
                <CardHeader>
                  <CardTitle>Ações Rápidas</CardTitle>
                  <CardDescription>Tarefas importantes para hoje</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Button className="w-full justify-start" variant="outline">
                    <Briefcase className="w-4 h-4 mr-2" />
                    Criar Nova Vaga
                  </Button>
                  <Button className="w-full justify-start" variant="outline">
                    <Users className="w-4 h-4 mr-2" />
                    Revisar Candidaturas ({stats.pendingInterviews})
                  </Button>
                  <Button className="w-full justify-start" variant="outline">
                    <MessageSquare className="w-4 h-4 mr-2" />
                    Responder Mensagens ({stats.newMessages})
                  </Button>
                  <Button className="w-full justify-start" variant="outline">
                    <TrendingUp className="w-4 h-4 mr-2" />
                    Ver Relatórios
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Performance Metrics */}
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle>Métricas de Performance</CardTitle>
                <CardDescription>Acompanhe o desempenho da sua empresa</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg">
                    <p className="text-2xl font-bold text-blue-600">{company.totalJobs}</p>
                    <p className="text-sm text-blue-700 font-medium">Total de Vagas</p>
                  </div>
                  <div className="text-center p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-lg">
                    <p className="text-2xl font-bold text-green-600">{company.totalHires}</p>
                    <p className="text-sm text-green-700 font-medium">Contratações</p>
                  </div>
                  <div className="text-center p-4 bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg">
                    <p className="text-2xl font-bold text-purple-600">{(stats.totalApplications / stats.activeJobs || 0).toFixed(1)}</p>
                    <p className="text-sm text-purple-700 font-medium">Candidatos/Vaga</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="jobs">
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle>Gestão de Vagas</CardTitle>
                <CardDescription>Gerencie suas vagas ativas e arquivadas</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <Briefcase className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-slate-900 mb-2">Em desenvolvimento</h3>
                  <p className="text-slate-600">A gestão de vagas estará disponível em breve.</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="candidates">
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle>Candidatos</CardTitle>
                <CardDescription>Visualize e gerencie candidatos</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <Users className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-slate-900 mb-2">Em desenvolvimento</h3>
                  <p className="text-slate-600">A gestão de candidatos estará disponível em breve.</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics">
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle>Análises e Relatórios</CardTitle>
                <CardDescription>Insights sobre performance e tendências</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <TrendingUp className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-slate-900 mb-2">Em desenvolvimento</h3>
                  <p className="text-slate-600">Análises detalhadas estarão disponíveis em breve.</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}