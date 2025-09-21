'use client'

import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, AreaChart, Area
} from 'recharts'
import { 
  TrendingUp, Users, Briefcase, Eye, Calendar, Download,
  Target, Award, Star, MessageSquare, Clock, ArrowUp
} from 'lucide-react'
import Header from '@/components/layout/Header'

interface AnalyticsData {
  overview: {
    totalViews: number
    totalApplications: number
    conversionRate: number
    avgTimeOnPage: number
    topSource: string
  }
  trends: {
    views: Array<{ date: string; views: number; applications: number }>
    performance: Array<{ month: string; hired: number; rejected: number; pending: number }>
    sources: Array<{ source: string; count: number; conversion: number }>
  }
  jobs: Array<{
    id: string
    title: string
    views: number
    applications: number
    hired: number
    conversionRate: number
    status: string
  }>
  demographics: {
    experience: Array<{ level: string; count: number }>
    locations: Array<{ city: string; count: number }>
    skills: Array<{ skill: string; demand: number }>
  }
}

export default function CompanyAnalyticsPage() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [timeframe, setTimeframe] = useState('30')
  const [activeTab, setActiveTab] = useState('overview')

  const loadAnalytics = useCallback(async () => {
    try {
      setLoading(true)
      
      // Buscar dados reais da API
      const response = await fetch(`/api/analytics?timeframe=${timeframe}`)
      const data = await response.json()
      
      if (data.success) {
        setAnalytics(data.data)
      } else {
        console.error('Erro ao carregar analytics:', data.error)
        // Fallback para dados mock em caso de erro
        setAnalytics(getMockAnalytics())
      }

    } catch (error) {
      console.error('Erro ao carregar analytics:', error)
      // Fallback para dados mock em caso de erro
      setAnalytics(getMockAnalytics())
    } finally {
      setLoading(false)
    }
  }, [timeframe])

  useEffect(() => {
    loadAnalytics()
  }, [loadAnalytics])

  const getMockAnalytics = (): AnalyticsData => {
    return {
      overview: {
        totalViews: 2840,
        totalApplications: 156,
        conversionRate: 5.49,
        avgTimeOnPage: 142,
        topSource: 'Google Search'
      },
        trends: {
          views: [
            { date: '2024-01-01', views: 89, applications: 4 },
            { date: '2024-01-02', views: 156, applications: 8 },
            { date: '2024-01-03', views: 234, applications: 12 },
            { date: '2024-01-04', views: 198, applications: 9 },
            { date: '2024-01-05', views: 267, applications: 15 },
            { date: '2024-01-06', views: 301, applications: 18 },
            { date: '2024-01-07', views: 245, applications: 11 }
          ],
          performance: [
            { month: 'Nov', hired: 12, rejected: 28, pending: 15 },
            { month: 'Dez', hired: 18, rejected: 32, pending: 22 },
            { month: 'Jan', hired: 15, rejected: 45, pending: 28 }
          ],
          sources: [
            { source: 'Google Search', count: 890, conversion: 6.2 },
            { source: 'LinkedIn', count: 567, conversion: 8.1 },
            { source: 'Indeed', count: 445, conversion: 4.3 },
            { source: 'Facebook', count: 234, conversion: 3.8 },
            { source: 'Direto', count: 189, conversion: 12.1 }
          ]
        },
        jobs: [
          {
            id: '1',
            title: 'Desenvolvedor React Sênior',
            views: 456,
            applications: 28,
            hired: 2,
            conversionRate: 6.14,
            status: 'active'
          },
          {
            id: '2',
            title: 'Designer UX/UI',
            views: 334,
            applications: 19,
            hired: 1,
            conversionRate: 5.69,
            status: 'active'
          },
          {
            id: '3',
            title: 'Analista Marketing',
            views: 267,
            applications: 15,
            hired: 1,
            conversionRate: 5.62,
            status: 'paused'
          }
        ],
        demographics: {
          experience: [
            { level: 'Júnior (0-2 anos)', count: 45 },
            { level: 'Pleno (3-5 anos)', count: 38 },
            { level: 'Sênior (6+ anos)', count: 22 },
            { level: 'Especialista (10+ anos)', count: 12 }
          ],
          locations: [
            { city: 'Porto Seguro', count: 34 },
            { city: 'Salvador', count: 28 },
            { city: 'São Paulo', count: 23 },
            { city: 'Rio de Janeiro', count: 18 }
          ],
          skills: [
            { skill: 'React', demand: 85 },
            { skill: 'JavaScript', demand: 78 },
            { skill: 'Node.js', demand: 65 },
            { skill: 'Python', demand: 58 }
          ]
        }
      }
  }

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6']

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        {/* Header */}
        <Header />
        <div className="max-w-7xl mx-auto p-6">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-600">Carregando analytics...</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!analytics) return null

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <Header />
      
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Analytics Avançado</h1>
              <p className="text-gray-600">Insights detalhados sobre o desempenho da sua empresa</p>
            </div>
            <div className="flex items-center space-x-4">
              <select
                value={timeframe}
                onChange={(e) => setTimeframe(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="7">Últimos 7 dias</option>
                <option value="30">Últimos 30 dias</option>
                <option value="90">Últimos 90 dias</option>
              </select>
              <Button variant="outline">
                <Download className="w-4 h-4 mr-2" />
                Exportar
              </Button>
            </div>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <Card className="border-0 shadow-lg bg-gradient-to-r from-blue-500 to-blue-600 text-white">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100 text-sm">Visualizações</p>
                  <p className="text-2xl font-bold">{analytics.overview.totalViews.toLocaleString()}</p>
                  <div className="flex items-center text-blue-100 text-xs">
                    <ArrowUp className="w-3 h-3 mr-1" />
                    +12% vs período anterior
                  </div>
                </div>
                <Eye className="w-8 h-8 text-blue-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-gradient-to-r from-green-500 to-green-600 text-white">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-100 text-sm">Candidaturas</p>
                  <p className="text-2xl font-bold">{analytics.overview.totalApplications}</p>
                  <div className="flex items-center text-green-100 text-xs">
                    <ArrowUp className="w-3 h-3 mr-1" />
                    +8% vs período anterior
                  </div>
                </div>
                <Users className="w-8 h-8 text-green-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-gradient-to-r from-purple-500 to-purple-600 text-white">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-100 text-sm">Taxa Conversão</p>
                  <p className="text-2xl font-bold">{analytics.overview.conversionRate}%</p>
                  <p className="text-purple-100 text-xs">Meta: 5%</p>
                </div>
                <Target className="w-8 h-8 text-purple-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-gradient-to-r from-yellow-500 to-yellow-600 text-white">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-yellow-100 text-sm">Tempo Médio</p>
                  <p className="text-2xl font-bold">{analytics.overview.avgTimeOnPage}s</p>
                  <p className="text-yellow-100 text-xs">na página</p>
                </div>
                <Clock className="w-8 h-8 text-yellow-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-gradient-to-r from-indigo-500 to-indigo-600 text-white">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-indigo-100 text-sm">Principal Fonte</p>
                  <p className="text-lg font-bold">{analytics.overview.topSource}</p>
                  <p className="text-indigo-100 text-xs">de tráfego</p>
                </div>
                <TrendingUp className="w-8 h-8 text-indigo-200" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Analytics Tabs */}
        <Tabs defaultValue="overview">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Visão Geral</TabsTrigger>
            <TabsTrigger value="performance">Performance</TabsTrigger>
            <TabsTrigger value="sources">Fontes</TabsTrigger>
            <TabsTrigger value="demographics">Demografia</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Traffic Trends */}
              <Card className="border-0 shadow-lg">
                <CardHeader>
                  <CardTitle>Tendências de Tráfego</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={analytics.trends.views}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" tickFormatter={(value) => new Date(value).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })} />
                      <YAxis />
                      <Tooltip />
                      <Area type="monotone" dataKey="views" stackId="1" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.6} />
                      <Area type="monotone" dataKey="applications" stackId="2" stroke="#10B981" fill="#10B981" fillOpacity={0.8} />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Job Performance */}
              <Card className="border-0 shadow-lg">
                <CardHeader>
                  <CardTitle>Performance das Vagas</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {analytics.jobs.map((job) => (
                      <div key={job.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-900">{job.title}</h4>
                          <div className="flex items-center space-x-4 text-sm text-gray-600">
                            <span>{job.views} views</span>
                            <span>{job.applications} candidaturas</span>
                            <span>{job.hired} contratações</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold text-blue-600">{job.conversionRate}%</p>
                          <Badge className={job.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>
                            {job.status === 'active' ? 'Ativa' : 'Pausada'}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="performance" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Monthly Performance */}
              <Card className="border-0 shadow-lg">
                <CardHeader>
                  <CardTitle>Performance Mensal</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={analytics.trends.performance}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="hired" fill="#10B981" name="Contratados" />
                      <Bar dataKey="pending" fill="#F59E0B" name="Pendentes" />
                      <Bar dataKey="rejected" fill="#EF4444" name="Rejeitados" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Skills Demand */}
              <Card className="border-0 shadow-lg">
                <CardHeader>
                  <CardTitle>Demanda por Skills</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {analytics.demographics.skills.map((skill, index) => (
                      <div key={skill.skill} className="flex items-center justify-between">
                        <span className="font-medium">{skill.skill}</span>
                        <div className="flex items-center space-x-2">
                          <div className="w-24 h-2 bg-gray-200 rounded-full">
                            <div 
                              className="h-2 bg-blue-500 rounded-full"
                              style={{ width: `${skill.demand}%` }}
                            ></div>
                          </div>
                          <span className="text-sm text-gray-600">{skill.demand}%</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="sources" className="space-y-6">
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle>Fontes de Tráfego</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={analytics.trends.sources}
                        cx="50%"
                        cy="50%"
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="count"
                        label={({ source, percent }: any) => `${source} ${(percent * 100).toFixed(0)}%`}
                      >
                        {analytics.trends.sources.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                  
                  <div className="space-y-4">
                    {analytics.trends.sources.map((source, index) => (
                      <div key={source.source} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div 
                            className="w-4 h-4 rounded-full"
                            style={{ backgroundColor: COLORS[index % COLORS.length] }}
                          ></div>
                          <span className="font-medium">{source.source}</span>
                        </div>
                        <div className="text-right">
                          <p className="font-bold">{source.count}</p>
                          <p className="text-sm text-gray-600">{source.conversion}% conversão</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="demographics" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Experience Levels */}
              <Card className="border-0 shadow-lg">
                <CardHeader>
                  <CardTitle>Nível de Experiência</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={analytics.demographics.experience} layout="horizontal">
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis type="number" />
                      <YAxis dataKey="level" type="category" width={120} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#3B82F6" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Geographic Distribution */}
              <Card className="border-0 shadow-lg">
                <CardHeader>
                  <CardTitle>Distribuição Geográfica</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {analytics.demographics.locations.map((location) => (
                      <div key={location.city} className="flex items-center justify-between">
                        <span className="font-medium">{location.city}</span>
                        <div className="flex items-center space-x-2">
                          <div className="w-20 h-2 bg-gray-200 rounded-full">
                            <div 
                              className="h-2 bg-green-500 rounded-full"
                              style={{ width: `${(location.count / Math.max(...analytics.demographics.locations.map(l => l.count))) * 100}%` }}
                            ></div>
                          </div>
                          <span className="text-sm text-gray-600">{location.count}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}