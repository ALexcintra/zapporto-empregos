'use client'

import { useEffect, useState } from 'react'
import { 
  Users, 
  Building2, 
  Briefcase, 
  TrendingUp,
  Activity,
  Eye,
  UserCheck,
  Clock,
  ChevronRight,
  ArrowUp,
  ArrowDown,
  Star,
  MapPin,
  Calendar
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import Header from '@/components/layout/Header'

interface DashboardStats {
  totalUsers: number
  totalCompanies: number
  totalJobs: number
  totalApplications: number
  activeUsers: number
  verifiedCompanies: number
  jobsThisMonth: number
  applicationRate: number
  growthStats: {
    users: number
    companies: number
    jobs: number
    applications: number
  }
}

interface Activity {
  id: string
  type: string
  title: string
  description: string
  user: string
  timestamp: string
  icon: string
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [activities, setActivities] = useState<Activity[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Buscar estatísticas
        const statsResponse = await fetch('/api/admin/stats')
        const statsData = await statsResponse.json()
        
        // Buscar atividades
        const activitiesResponse = await fetch('/api/admin/activities?limit=10')
        const activitiesData = await activitiesResponse.json()

        if (statsData.success) {
          setStats(statsData.data)
        }

        if (activitiesData.success) {
          setActivities(activitiesData.data.activities)
        }
      } catch (error) {
        console.error('Erro ao carregar dashboard:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'new_user':
        return Users
      case 'new_job':
        return Briefcase
      case 'new_application':
        return UserCheck
      default:
        return Activity
    }
  }

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('pt-BR').format(num)
  }

  const formatPercentage = (num: number) => {
    return `${num > 0 ? '+' : ''}${num.toFixed(1)}%`
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        {/* Header */}
        <Header />
        <div className="max-w-7xl mx-auto p-6">
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                  Dashboard Administrativo
                </h1>
                <p className="text-gray-600 mt-2">Visão geral do sistema ZapPorto Empregos</p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-6">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div className="h-8 bg-gray-200 rounded w-1/2"></div>
                  </CardContent>
                </Card>
              ))}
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
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                Dashboard Administrativo
              </h1>
              <p className="text-gray-600 mt-2">Visão geral do sistema ZapPorto Empregos</p>
            </div>
            <div className="flex items-center space-x-2 text-sm text-gray-500">
              <Clock className="w-4 h-4" />
              <span>Última atualização: {new Date().toLocaleString('pt-BR')}</span>
            </div>
          </div>

          {/* Main Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200 hover:shadow-lg transition-all duration-300">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-blue-600 text-sm font-medium">Total de Usuários</p>
                    <p className="text-2xl font-bold text-blue-900">
                      {stats ? formatNumber(stats.totalUsers) : '0'}
                    </p>
                    {stats && (
                      <div className="flex items-center mt-1">
                        {stats.growthStats.users > 0 ? (
                          <ArrowUp className="w-4 h-4 text-green-500 mr-1" />
                        ) : (
                          <ArrowDown className="w-4 h-4 text-red-500 mr-1" />
                        )}
                        <span className={`text-sm ${stats.growthStats.users > 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {formatPercentage(stats.growthStats.users)}
                        </span>
                        <span className="text-xs text-gray-500 ml-1">vs mês anterior</span>
                      </div>
                    )}
                  </div>
                  <div className="p-3 bg-blue-500 rounded-full">
                    <Users className="w-6 h-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200 hover:shadow-lg transition-all duration-300">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-green-600 text-sm font-medium">Empresas Ativas</p>
                    <p className="text-2xl font-bold text-green-900">
                      {stats ? formatNumber(stats.totalCompanies) : '0'}
                    </p>
                    {stats && (
                      <div className="flex items-center mt-1">
                        {stats.growthStats.companies > 0 ? (
                          <ArrowUp className="w-4 h-4 text-green-500 mr-1" />
                        ) : (
                          <ArrowDown className="w-4 h-4 text-red-500 mr-1" />
                        )}
                        <span className={`text-sm ${stats.growthStats.companies > 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {formatPercentage(stats.growthStats.companies)}
                        </span>
                        <span className="text-xs text-gray-500 ml-1">vs mês anterior</span>
                      </div>
                    )}
                  </div>
                  <div className="p-3 bg-green-500 rounded-full">
                    <Building2 className="w-6 h-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200 hover:shadow-lg transition-all duration-300">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-purple-600 text-sm font-medium">Vagas Publicadas</p>
                    <p className="text-2xl font-bold text-purple-900">
                      {stats ? formatNumber(stats.totalJobs) : '0'}
                    </p>
                    {stats && (
                      <div className="flex items-center mt-1">
                        {stats.growthStats.jobs > 0 ? (
                          <ArrowUp className="w-4 h-4 text-green-500 mr-1" />
                        ) : (
                          <ArrowDown className="w-4 h-4 text-red-500 mr-1" />
                        )}
                        <span className={`text-sm ${stats.growthStats.jobs > 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {formatPercentage(stats.growthStats.jobs)}
                        </span>
                        <span className="text-xs text-gray-500 ml-1">vs mês anterior</span>
                      </div>
                    )}
                  </div>
                  <div className="p-3 bg-purple-500 rounded-full">
                    <Briefcase className="w-6 h-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200 hover:shadow-lg transition-all duration-300">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-orange-600 text-sm font-medium">Candidaturas</p>
                    <p className="text-2xl font-bold text-orange-900">
                      {stats ? formatNumber(stats.totalApplications) : '0'}
                    </p>
                    {stats && (
                      <div className="flex items-center mt-1">
                        {stats.growthStats.applications > 0 ? (
                          <ArrowUp className="w-4 h-4 text-green-500 mr-1" />
                        ) : (
                          <ArrowDown className="w-4 h-4 text-red-500 mr-1" />
                        )}
                        <span className={`text-sm ${stats.growthStats.applications > 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {formatPercentage(stats.growthStats.applications)}
                        </span>
                        <span className="text-xs text-gray-500 ml-1">vs mês anterior</span>
                      </div>
                    )}
                  </div>
                  <div className="p-3 bg-orange-500 rounded-full">
                    <TrendingUp className="w-6 h-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Secondary Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="hover:shadow-md transition-all duration-300">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm">Usuários Ativos</p>
                    <p className="text-xl font-semibold text-gray-900">
                      {stats ? formatNumber(stats.activeUsers) : '0'}
                    </p>
                  </div>
                  <Eye className="w-5 h-5 text-gray-400" />
                </div>
              </CardContent>
            </Card>

            <Card className="hover:shadow-md transition-all duration-300">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm">Empresas Verificadas</p>
                    <p className="text-xl font-semibold text-gray-900">
                      {stats ? formatNumber(stats.verifiedCompanies) : '0'}
                    </p>
                  </div>
                  <Star className="w-5 h-5 text-gray-400" />
                </div>
              </CardContent>
            </Card>

            <Card className="hover:shadow-md transition-all duration-300">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm">Vagas Este Mês</p>
                    <p className="text-xl font-semibold text-gray-900">
                      {stats ? formatNumber(stats.jobsThisMonth) : '0'}
                    </p>
                  </div>
                  <Calendar className="w-5 h-5 text-gray-400" />
                </div>
              </CardContent>
            </Card>

            <Card className="hover:shadow-md transition-all duration-300">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm">Taxa de Conversão</p>
                    <p className="text-xl font-semibold text-gray-900">
                      {stats ? `${stats.applicationRate.toFixed(1)}%` : '0%'}
                    </p>
                  </div>
                  <TrendingUp className="w-5 h-5 text-gray-400" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Activities */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="hover:shadow-lg transition-all duration-300">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg font-semibold flex items-center">
                  <Activity className="w-5 h-5 mr-2 text-purple-600" />
                  Atividades Recentes
                </CardTitle>
                <CardDescription>
                  Últimas atividades do sistema
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {activities.length > 0 ? (
                  activities.slice(0, 6).map((activity) => {
                    const Icon = getActivityIcon(activity.type)
                    return (
                      <div key={activity.id} className="flex items-start space-x-3 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                        <div className="p-2 bg-gradient-to-r from-purple-100 to-blue-100 rounded-full">
                          <Icon className="w-4 h-4 text-purple-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900">{activity.title}</p>
                          <p className="text-sm text-gray-600">{activity.description}</p>
                          <p className="text-xs text-gray-400 mt-1">
                            {new Date(activity.timestamp).toLocaleString('pt-BR')}
                          </p>
                        </div>
                      </div>
                    )
                  })
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <Activity className="w-12 h-12 mx-auto mb-4 opacity-30" />
                    <p>Nenhuma atividade recente</p>
                  </div>
                )}
                <div className="pt-4 border-t">
                  <a
                    href="/admin/activities"
                    className="flex items-center justify-center w-full py-2 text-sm text-purple-600 hover:text-purple-700 font-medium"
                  >
                    Ver todas as atividades
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </a>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="hover:shadow-lg transition-all duration-300">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg font-semibold">Ações Rápidas</CardTitle>
                <CardDescription>
                  Acesso direto às principais funções
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <a
                  href="/admin/users"
                  className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200 rounded-lg transition-all duration-200 group"
                >
                  <div className="flex items-center space-x-3">
                    <Users className="w-5 h-5 text-blue-600" />
                    <span className="font-medium text-blue-900">Gerenciar Usuários</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-blue-600 group-hover:translate-x-1 transition-transform" />
                </a>

                <a
                  href="/admin/companies"
                  className="flex items-center justify-between p-4 bg-gradient-to-r from-green-50 to-green-100 hover:from-green-100 hover:to-green-200 rounded-lg transition-all duration-200 group"
                >
                  <div className="flex items-center space-x-3">
                    <Building2 className="w-5 h-5 text-green-600" />
                    <span className="font-medium text-green-900">Gerenciar Empresas</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-green-600 group-hover:translate-x-1 transition-transform" />
                </a>

                <a
                  href="/admin/jobs"
                  className="flex items-center justify-between p-4 bg-gradient-to-r from-purple-50 to-purple-100 hover:from-purple-100 hover:to-purple-200 rounded-lg transition-all duration-200 group"
                >
                  <div className="flex items-center space-x-3">
                    <Briefcase className="w-5 h-5 text-purple-600" />
                    <span className="font-medium text-purple-900">Gerenciar Vagas</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-purple-600 group-hover:translate-x-1 transition-transform" />
                </a>

                <a
                  href="/admin/analytics"
                  className="flex items-center justify-between p-4 bg-gradient-to-r from-orange-50 to-orange-100 hover:from-orange-100 hover:to-orange-200 rounded-lg transition-all duration-200 group"
                >
                  <div className="flex items-center space-x-3">
                    <TrendingUp className="w-5 h-5 text-orange-600" />
                    <span className="font-medium text-orange-900">Ver Analytics</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-orange-600 group-hover:translate-x-1 transition-transform" />
                </a>
              </CardContent>
            </Card>
          </div>

          {/* System Status */}
          <Card className="hover:shadow-lg transition-all duration-300">
            <CardHeader>
              <CardTitle className="text-lg font-semibold flex items-center">
                <div className="w-3 h-3 bg-green-400 rounded-full mr-2"></div>
                Status do Sistema
              </CardTitle>
              <CardDescription>
                Todos os serviços estão funcionando normalmente
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <span className="text-sm font-medium text-green-900">Base de Dados</span>
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                </div>
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <span className="text-sm font-medium text-green-900">API Server</span>
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                </div>
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <span className="text-sm font-medium text-green-900">Sistema de Email</span>
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}