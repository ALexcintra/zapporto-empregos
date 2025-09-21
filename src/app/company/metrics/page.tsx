'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { 
  TrendingUp, 
  Users, 
  Briefcase, 
  Star, 
  Target, 
  ArrowUp, 
  Eye, 
  Award 
} from 'lucide-react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar
} from 'recharts'

interface MetricsData {
  overview: {
    activeJobs: number
    totalJobs: number
    totalApplications: number
    recentApplications: number
    avgRating: number
    totalRatings: number
  }
  applicationsByDay: Array<{
    date: string
    applications: number
  }>
  applicationStats: Array<{
    status: string
    count: number
  }>
  popularJobs: Array<{
    title: string
    applications: number
    views: number
  }>
  jobPerformance: Array<{
    id: string
    title: string
    applications: number
    views: number
    conversionRate: string
    isActive: boolean
  }>
}

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6']

const statusLabels: Record<string, string> = {
  PENDING: 'Pendente',
  REVIEWING: 'Em análise',
  INTERVIEW: 'Entrevista',
  ACCEPTED: 'Aceito',
  REJECTED: 'Rejeitado'
}

export default function CompanyMetricsPage() {
  const { data: session } = useSession() || {}
  const router = useRouter()
  const [metrics, setMetrics] = useState<MetricsData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [timeframe, setTimeframe] = useState('30')

  useEffect(() => {
    if (!session?.user || session.user.role !== 'COMPANY') {
      router.push('/auth/login')
      return
    }
    loadMetrics()
  }, [session, router, timeframe])

  const loadMetrics = async () => {
    try {
      setIsLoading(true)
      setError('')
      
      // Mock data for demonstration
      const mockMetrics: MetricsData = {
        overview: {
          activeJobs: 8,
          totalJobs: 12,
          totalApplications: 156,
          recentApplications: 23,
          avgRating: 4.5,
          totalRatings: 28
        },
        applicationsByDay: [
          { date: '2024-01-15', applications: 12 },
          { date: '2024-01-16', applications: 8 },
          { date: '2024-01-17', applications: 15 },
          { date: '2024-01-18', applications: 10 },
          { date: '2024-01-19', applications: 18 },
          { date: '2024-01-20', applications: 14 },
          { date: '2024-01-21', applications: 7 }
        ],
        applicationStats: [
          { status: 'PENDING', count: 45 },
          { status: 'REVIEWING', count: 32 },
          { status: 'INTERVIEW', count: 18 },
          { status: 'ACCEPTED', count: 12 },
          { status: 'REJECTED', count: 49 }
        ],
        popularJobs: [
          { title: 'Desenvolvedor React', applications: 28, views: 156 },
          { title: 'Designer UX/UI', applications: 24, views: 142 },
          { title: 'Analista Marketing', applications: 19, views: 98 }
        ],
        jobPerformance: [
          { id: '1', title: 'Desenvolvedor React', applications: 28, views: 156, conversionRate: '17.9', isActive: true },
          { id: '2', title: 'Designer UX/UI', applications: 24, views: 142, conversionRate: '16.9', isActive: true },
          { id: '3', title: 'Analista de Marketing', applications: 19, views: 98, conversionRate: '19.4', isActive: true }
        ]
      }
      
      setMetrics(mockMetrics)
    } catch (error) {
      console.error('Erro ao carregar métricas:', error)
      setError('Erro ao carregar métricas da empresa')
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-600">Carregando métricas...</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <p className="text-red-600 mb-4">{error}</p>
              <Button onClick={loadMetrics}>Tentar Novamente</Button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!metrics) return null

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Métricas e Analytics</h1>
              <p className="text-gray-600">Acompanhe o desempenho da sua empresa</p>
            </div>
            <div className="flex items-center space-x-2">
              <select
                value={timeframe}
                onChange={(e) => setTimeframe(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="7">Últimos 7 dias</option>
                <option value="30">Últimos 30 dias</option>
                <option value="90">Últimos 90 dias</option>
              </select>
            </div>
          </div>
        </div>

        {/* Cards de Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="border-0 shadow-lg bg-gradient-to-r from-blue-500 to-blue-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100">Vagas Ativas</p>
                  <p className="text-3xl font-bold">{metrics.overview.activeJobs}</p>
                  <p className="text-blue-100 text-sm">de {metrics.overview.totalJobs} total</p>
                </div>
                <Briefcase className="w-12 h-12 text-blue-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-gradient-to-r from-green-500 to-green-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-100">Candidaturas</p>
                  <p className="text-3xl font-bold">{metrics.overview.totalApplications}</p>
                  <div className="flex items-center text-green-100 text-sm">
                    <ArrowUp className="w-4 h-4 mr-1" />
                    +{metrics.overview.recentApplications} este período
                  </div>
                </div>
                <Users className="w-12 h-12 text-green-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-gradient-to-r from-yellow-500 to-yellow-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-yellow-100">Avaliação</p>
                  <p className="text-3xl font-bold">{metrics.overview.avgRating}/5</p>
                  <p className="text-yellow-100 text-sm">{metrics.overview.totalRatings} avaliações</p>
                </div>
                <Star className="w-12 h-12 text-yellow-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-gradient-to-r from-purple-500 to-purple-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-100">Taxa Conversão</p>
                  <p className="text-3xl font-bold">15.2%</p>
                  <p className="text-purple-100 text-sm">visualizações → candidaturas</p>
                </div>
                <Target className="w-12 h-12 text-purple-200" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Gráficos */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Candidaturas por Dia */}
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <TrendingUp className="w-5 h-5" />
                <span>Candidaturas por Dia</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={metrics.applicationsByDay}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="date" 
                    tickFormatter={(value) => new Date(value).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}
                  />
                  <YAxis />
                  <Tooltip 
                    labelFormatter={(value) => new Date(value).toLocaleDateString('pt-BR')}
                    formatter={(value) => [value, 'Candidaturas']}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="applications" 
                    stroke="#3B82F6" 
                    strokeWidth={3}
                    dot={{ fill: '#3B82F6', strokeWidth: 2, r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Status das Candidaturas */}
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Award className="w-5 h-5" />
                <span>Status das Candidaturas</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={metrics.applicationStats}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ status, percent }) => `${statusLabels[status as string] || status} ${((percent as number) * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="count"
                  >
                    {metrics.applicationStats.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value, name) => [value, statusLabels[name as string] || name]} />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Vagas Mais Populares */}
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Eye className="w-5 h-5" />
              <span>Vagas Mais Populares</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={metrics.popularJobs}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="title" 
                  angle={-45}
                  textAnchor="end"
                  height={80}
                />
                <YAxis />
                <Tooltip />
                <Bar dataKey="applications" fill="#3B82F6" name="Candidaturas" />
                <Bar dataKey="views" fill="#10B981" name="Visualizações" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Performance das Vagas */}
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Target className="w-5 h-5" />
              <span>Performance das Vagas</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4">Vaga</th>
                    <th className="text-left py-3 px-4">Visualizações</th>
                    <th className="text-left py-3 px-4">Candidaturas</th>
                    <th className="text-left py-3 px-4">Taxa Conversão</th>
                    <th className="text-left py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {metrics.jobPerformance.map((job) => (
                    <tr key={job.id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4 font-medium">{job.title}</td>
                      <td className="py-3 px-4">{job.views}</td>
                      <td className="py-3 px-4">{job.applications}</td>
                      <td className="py-3 px-4">
                        <span className="font-medium text-green-600">
                          {job.conversionRate}%
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          job.isActive 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {job.isActive ? 'Ativa' : 'Inativa'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}