'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { toast } from 'sonner'
import { 
  TrendingUp, 
  TrendingDown, 
  BarChart3, 
  DollarSign, 
  MapPin, 
  Calendar, 
  Users, 
  Briefcase,
  Search,
  Brain,
  RefreshCw,
  Target,
  Award,
  AlertCircle
} from 'lucide-react'
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts'

interface MarketInsight {
  id: string
  type: string
  category: string
  subcategory?: string
  title: string
  description: string
  data: any
  avgSalary?: number
  minSalary?: number
  maxSalary?: number
  jobCount?: number
  demandScore?: number
  city?: string
  state?: string
  region?: string
  periodStart: string
  periodEnd: string
  confidence?: number
  sampleSize?: number
  createdAt: string
}

interface InsightsResponse {
  insights: MarketInsight[]
  pagination: {
    page: number
    limit: number
    total: number
    pages: number
  }
}

const INSIGHT_TYPES = [
  { value: 'SALARY_TREND', label: 'Tendências Salariais' },
  { value: 'JOB_DEMAND', label: 'Demanda por Vagas' },
  { value: 'SKILL_DEMAND', label: 'Demanda por Skills' },
  { value: 'MARKET_GROWTH', label: 'Crescimento do Mercado' },
  { value: 'COMPETITION_LEVEL', label: 'Nível de Competição' },
  { value: 'HIRING_TREND', label: 'Tendências de Contratação' }
]

const POPULAR_CATEGORIES = [
  'Desenvolvedor',
  'Designer',
  'Marketing',
  'Vendas',
  'Recursos Humanos',
  'Engenheiro',
  'Analista',
  'Gerente',
  'Consultor',
  'Coordenador'
]

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4']

export default function MarketInsightsPage() {
  const [insights, setInsights] = useState<MarketInsight[]>([])
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [selectedInsight, setSelectedInsight] = useState<MarketInsight | null>(null)
  const [filters, setFilters] = useState({
    type: '',
    category: '',
    city: '',
    state: ''
  })
  const [searchTerm, setSearchTerm] = useState('')
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState<any>(null)

  useEffect(() => {
    fetchInsights()
  }, [page, filters])

  const fetchInsights = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '12',
        ...(filters.type && { type: filters.type }),
        ...(filters.category && { category: filters.category }),
        ...(filters.city && { city: filters.city }),
        ...(filters.state && { state: filters.state })
      })
      
      const response = await fetch(`/api/market-insights?${params}`)
      
      if (!response.ok) {
        throw new Error('Erro ao carregar insights')
      }
      
      const data: InsightsResponse = await response.json()
      setInsights(data.insights)
      setPagination(data.pagination)
    } catch (error) {
      console.error('Erro ao carregar insights:', error)
      toast.error('Erro ao carregar insights')
    } finally {
      setLoading(false)
    }
  }

  const generateInsight = async (type: string, category: string) => {
    try {
      setGenerating(true)
      
      const response = await fetch('/api/market-insights', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type,
          category,
          city: filters.city || undefined,
          state: filters.state || undefined,
          periodMonths: 6,
          forceRefresh: true
        })
      })
      
      if (!response.ok) {
        throw new Error('Erro ao gerar insight')
      }
      
      const data = await response.json()
      toast.success('Insight gerado com sucesso!')
      
      // Recarregar insights
      await fetchInsights()
    } catch (error) {
      console.error('Erro ao gerar insight:', error)
      toast.error('Erro ao gerar insight com IA')
    } finally {
      setGenerating(false)
    }
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 0
    }).format(value)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      month: 'short',
      year: 'numeric'
    })
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'SALARY_TREND': return <DollarSign className="h-5 w-5" />
      case 'JOB_DEMAND': return <Briefcase className="h-5 w-5" />
      case 'SKILL_DEMAND': return <Target className="h-5 w-5" />
      case 'MARKET_GROWTH': return <TrendingUp className="h-5 w-5" />
      case 'COMPETITION_LEVEL': return <Users className="h-5 w-5" />
      case 'HIRING_TREND': return <BarChart3 className="h-5 w-5" />
      default: return <BarChart3 className="h-5 w-5" />
    }
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'SALARY_TREND': return 'bg-green-100 text-green-800'
      case 'JOB_DEMAND': return 'bg-blue-100 text-blue-800'
      case 'SKILL_DEMAND': return 'bg-purple-100 text-purple-800'
      case 'MARKET_GROWTH': return 'bg-emerald-100 text-emerald-800'
      case 'COMPETITION_LEVEL': return 'bg-orange-100 text-orange-800'
      case 'HIRING_TREND': return 'bg-cyan-100 text-cyan-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getDemandLevel = (score?: number) => {
    if (!score) return { label: 'N/A', color: 'bg-gray-100 text-gray-800' }
    if (score >= 80) return { label: 'Muito Alta', color: 'bg-red-100 text-red-800' }
    if (score >= 60) return { label: 'Alta', color: 'bg-orange-100 text-orange-800' }
    if (score >= 40) return { label: 'Média', color: 'bg-yellow-100 text-yellow-800' }
    if (score >= 20) return { label: 'Baixa', color: 'bg-blue-100 text-blue-800' }
    return { label: 'Muito Baixa', color: 'bg-green-100 text-green-800' }
  }

  const filteredInsights = insights.filter(insight => 
    !searchTerm || 
    insight.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    insight.category.toLowerCase().includes(searchTerm.toLowerCase())
  )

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
          Insights de Mercado
        </h1>
        <p className="text-gray-600">
          Análises inteligentes sobre tendências salariais e demanda do mercado de trabalho
        </p>
      </div>

      {/* Filtros e Busca */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Filtros e Busca
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div>
              <Input
                placeholder="Buscar por categoria..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <Select value={filters.type} onValueChange={(value) => 
              setFilters(prev => ({ ...prev, type: value }))
            }>
              <SelectTrigger>
                <SelectValue placeholder="Tipo de Insight" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Todos os tipos</SelectItem>
                {INSIGHT_TYPES.map(type => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Select value={filters.category} onValueChange={(value) => 
              setFilters(prev => ({ ...prev, category: value }))
            }>
              <SelectTrigger>
                <SelectValue placeholder="Categoria" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Todas as categorias</SelectItem>
                {POPULAR_CATEGORIES.map(category => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Input
              placeholder="Cidade"
              value={filters.city}
              onChange={(e) => setFilters(prev => ({ ...prev, city: e.target.value }))}
            />
            
            <Input
              placeholder="Estado"
              value={filters.state}
              onChange={(e) => setFilters(prev => ({ ...prev, state: e.target.value }))}
            />
          </div>
          
          <div className="flex gap-2 mt-4">
            <Button 
              onClick={() => setFilters({ type: '', category: '', city: '', state: '' })}
              variant="outline"
            >
              Limpar Filtros
            </Button>
            
            <Dialog>
              <DialogTrigger asChild>
                <Button className="bg-blue-600 hover:bg-blue-700">
                  <Brain className="h-4 w-4 mr-2" />
                  Gerar Novo Insight
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Gerar Insight com IA</DialogTitle>
                </DialogHeader>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Tipo de Insight
                    </label>
                    <Select onValueChange={(value) => {
                      const category = prompt('Digite a categoria (ex: Desenvolvedor, Designer):')
                      if (category) {
                        generateInsight(value, category)
                      }
                    }}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o tipo" />
                      </SelectTrigger>
                      <SelectContent>
                        {INSIGHT_TYPES.map(type => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="text-sm text-gray-600">
                    <p>Selecione o tipo de insight e você será solicitado a informar a categoria.</p>
                    <p className="mt-2">A IA analisará dados do mercado para gerar insights personalizados.</p>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>

      {/* Grid de Insights */}
      {filteredInsights.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <BarChart3 className="h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Nenhum insight encontrado
            </h3>
            <p className="text-gray-500 text-center mb-4">
              Gere novos insights com IA ou ajuste os filtros de busca.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredInsights.map((insight) => {
            const demandLevel = getDemandLevel(insight.demandScore)
            
            return (
              <Card key={insight.id} className="transition-all hover:shadow-lg cursor-pointer"
                    onClick={() => setSelectedInsight(insight)}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      {getTypeIcon(insight.type)}
                      <Badge className={getTypeColor(insight.type)}>
                        {INSIGHT_TYPES.find(t => t.value === insight.type)?.label || insight.type}
                      </Badge>
                    </div>
                    {insight.confidence && (
                      <Badge variant="outline">
                        {Math.round(insight.confidence * 100)}% confiança
                      </Badge>
                    )}
                  </div>
                  
                  <CardTitle className="text-lg">
                    {insight.title}
                  </CardTitle>
                  
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <div className="flex items-center gap-1">
                      <Target className="h-4 w-4" />
                      <span>{insight.category}</span>
                    </div>
                    
                    {insight.city && (
                      <div className="flex items-center gap-1">
                        <MapPin className="h-4 w-4" />
                        <span>{insight.city}</span>
                      </div>
                    )}
                  </div>
                </CardHeader>
                
                <CardContent>
                  <div className="space-y-4">
                    <p className="text-gray-700 text-sm line-clamp-2">
                      {insight.description}
                    </p>
                    
                    {/* Métricas principais */}
                    <div className="grid grid-cols-2 gap-4">
                      {insight.avgSalary && (
                        <div className="text-center">
                          <div className="text-lg font-bold text-green-600">
                            {formatCurrency(insight.avgSalary)}
                          </div>
                          <div className="text-xs text-gray-600">Salário Médio</div>
                        </div>
                      )}
                      
                      {insight.jobCount && (
                        <div className="text-center">
                          <div className="text-lg font-bold text-blue-600">
                            {insight.jobCount}
                          </div>
                          <div className="text-xs text-gray-600">Vagas Analisadas</div>
                        </div>
                      )}
                      
                      {insight.demandScore && (
                        <div className="text-center col-span-2">
                          <Badge className={demandLevel.color}>
                            Demanda: {demandLevel.label}
                          </Badge>
                        </div>
                      )}
                    </div>
                    
                    {/* Faixa salarial */}
                    {insight.minSalary && insight.maxSalary && (
                      <div className="bg-gray-50 rounded-lg p-3">
                        <div className="text-xs text-gray-600 mb-1">Faixa Salarial</div>
                        <div className="text-sm font-medium">
                          {formatCurrency(insight.minSalary)} - {formatCurrency(insight.maxSalary)}
                        </div>
                      </div>
                    )}
                    
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        <span>{formatDate(insight.createdAt)}</span>
                      </div>
                      
                      {insight.sampleSize && (
                        <div className="flex items-center gap-1">
                          <BarChart3 className="h-3 w-3" />
                          <span>{insight.sampleSize} amostras</span>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      {/* Paginação */}
      {pagination && pagination.pages > 1 && (
        <div className="flex justify-center gap-2 mt-8">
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

      {/* Modal de Detalhes */}
      {selectedInsight && (
        <Dialog open={!!selectedInsight} onOpenChange={() => setSelectedInsight(null)}>
          <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                {getTypeIcon(selectedInsight.type)}
                {selectedInsight.title}
              </DialogTitle>
            </DialogHeader>
            
            <div className="space-y-6">
              {/* Informações básicas */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {selectedInsight.avgSalary ? formatCurrency(selectedInsight.avgSalary) : 'N/A'}
                  </div>
                  <div className="text-sm text-gray-600">Salário Médio</div>
                </div>
                
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">
                    {selectedInsight.jobCount || 'N/A'}
                  </div>
                  <div className="text-sm text-gray-600">Vagas</div>
                </div>
                
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600">
                    {selectedInsight.demandScore ? Math.round(selectedInsight.demandScore) : 'N/A'}
                  </div>
                  <div className="text-sm text-gray-600">Score de Demanda</div>
                </div>
                
                <div className="text-center">
                  <div className="text-2xl font-bold text-orange-600">
                    {selectedInsight.confidence ? Math.round(selectedInsight.confidence * 100) + '%' : 'N/A'}
                  </div>
                  <div className="text-sm text-gray-600">Confiança</div>
                </div>
              </div>
              
              {/* Gráficos */}
              {selectedInsight.data && selectedInsight.data.monthlyTrends && (
                <div>
                  <h4 className="font-medium text-gray-900 mb-4">Tendência Mensal</h4>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={selectedInsight.data.monthlyTrends}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="period" />
                      <YAxis />
                      <Tooltip />
                      <Line 
                        type="monotone" 
                        dataKey="value" 
                        stroke="#3B82F6" 
                        strokeWidth={2}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
              
              {/* Top empresas */}
              {selectedInsight.data && selectedInsight.data.topCompanies && (
                <div>
                  <h4 className="font-medium text-gray-900 mb-4">Principais Empresas</h4>
                  <div className="space-y-2">
                    {selectedInsight.data.topCompanies.slice(0, 5).map((company: any, index: number) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <div className="font-medium">{company.name}</div>
                          <div className="text-sm text-gray-600">{company.industry}</div>
                        </div>
                        <Badge>{company.jobCount} vagas</Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              <div className="text-sm text-gray-600">
                <p><strong>Período de análise:</strong> {formatDate(selectedInsight.periodStart)} - {formatDate(selectedInsight.periodEnd)}</p>
                <p><strong>Amostra:</strong> {selectedInsight.sampleSize} registros</p>
                <p><strong>Gerado em:</strong> {formatDate(selectedInsight.createdAt)}</p>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}