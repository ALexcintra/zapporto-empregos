'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { toast } from 'sonner'
import { 
  Lightbulb, 
  Brain, 
  Target, 
  TrendingUp, 
  Briefcase, 
  GraduationCap, 
  DollarSign,
  Star,
  Eye,
  X,
  RefreshCw,
  ExternalLink,
  CheckCircle,
  Building,
  MapPin,
  Clock,
  Users,
  Award
} from 'lucide-react'
import Link from 'next/link'

interface Recommendation {
  id: string
  userId: string
  type: 'JOB_FOR_CANDIDATE' | 'CANDIDATE_FOR_JOB' | 'SKILL_IMPROVEMENT' | 'CAREER_PATH' | 'SALARY_NEGOTIATION'
  targetId: string
  targetType: string
  relevanceScore: number
  reason: string
  factors?: string
  isViewed: boolean
  isClicked: boolean
  isApplied: boolean
  isDismissed: boolean
  aiProvider: string
  aiModel: string
  createdAt: string
  viewedAt?: string
  clickedAt?: string
  targetData?: any
}

interface RecommendationsResponse {
  recommendations: Recommendation[]
  pagination: {
    page: number
    limit: number
    total: number
    pages: number
  }
}

const RECOMMENDATION_TYPES = [
  { 
    value: 'JOB_FOR_CANDIDATE', 
    label: 'Vagas Recomendadas',
    icon: <Briefcase className="h-5 w-5" />,
    color: 'bg-blue-100 text-blue-800'
  },
  { 
    value: 'CANDIDATE_FOR_JOB', 
    label: 'Candidatos Recomendados',
    icon: <Users className="h-5 w-5" />,
    color: 'bg-green-100 text-green-800'
  },
  { 
    value: 'SKILL_IMPROVEMENT', 
    label: 'Melhoria de Skills',
    icon: <GraduationCap className="h-5 w-5" />,
    color: 'bg-purple-100 text-purple-800'
  },
  { 
    value: 'CAREER_PATH', 
    label: 'Carreira',
    icon: <TrendingUp className="h-5 w-5" />,
    color: 'bg-orange-100 text-orange-800'
  },
  { 
    value: 'SALARY_NEGOTIATION', 
    label: 'Negociação Salarial',
    icon: <DollarSign className="h-5 w-5" />,
    color: 'bg-emerald-100 text-emerald-800'
  }
]

export default function RecommendationsPage() {
  const { data: session } = useSession()
  const [recommendations, setRecommendations] = useState<Recommendation[]>([])
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [selectedRecommendation, setSelectedRecommendation] = useState<Recommendation | null>(null)
  const [activeTab, setActiveTab] = useState('all')
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState<any>(null)

  useEffect(() => {
    if (session) {
      fetchRecommendations()
    }
  }, [session, page, activeTab])

  const fetchRecommendations = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '10',
        dismissed: 'false',
        ...(activeTab !== 'all' && { type: activeTab })
      })
      
      const response = await fetch(`/api/recommendations?${params}`)
      
      if (!response.ok) {
        throw new Error('Erro ao carregar recomendações')
      }
      
      const data: RecommendationsResponse = await response.json()
      setRecommendations(data.recommendations)
      setPagination(data.pagination)
    } catch (error) {
      console.error('Erro ao carregar recomendações:', error)
      toast.error('Erro ao carregar recomendações')
    } finally {
      setLoading(false)
    }
  }

  const generateRecommendations = async (type: string) => {
    try {
      setGenerating(true)
      
      const response = await fetch('/api/recommendations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type,
          limit: 10,
          forceRefresh: true
        })
      })
      
      if (!response.ok) {
        throw new Error('Erro ao gerar recomendações')
      }
      
      const data = await response.json()
      toast.success(data.message)
      
      // Recarregar recomendações
      await fetchRecommendations()
    } catch (error) {
      console.error('Erro ao gerar recomendações:', error)
      toast.error('Erro ao gerar recomendações com IA')
    } finally {
      setGenerating(false)
    }
  }

  const markAsViewed = async (recommendationId: string) => {
    try {
      await fetch(`/api/recommendations/${recommendationId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ isViewed: true })
      })
      
      setRecommendations(prev => 
        prev.map(rec => 
          rec.id === recommendationId 
            ? { ...rec, isViewed: true, viewedAt: new Date().toISOString() }
            : rec
        )
      )
    } catch (error) {
      console.error('Erro ao marcar como visualizado:', error)
    }
  }

  const dismissRecommendation = async (recommendationId: string) => {
    try {
      await fetch(`/api/recommendations/${recommendationId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ isDismissed: true })
      })
      
      setRecommendations(prev => 
        prev.filter(rec => rec.id !== recommendationId)
      )
      
      toast.success('Recomendação removida')
    } catch (error) {
      console.error('Erro ao dispensar recomendação:', error)
      toast.error('Erro ao remover recomendação')
    }
  }

  const getRecommendationType = (type: string) => {
    return RECOMMENDATION_TYPES.find(t => t.value === type) || RECOMMENDATION_TYPES[0]
  }

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600'
    if (score >= 80) return 'text-blue-600'
    if (score >= 70) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getScoreLabel = (score: number) => {
    if (score >= 90) return 'Excelente'
    if (score >= 80) return 'Muito Relevante'
    if (score >= 70) return 'Relevante'
    if (score >= 60) return 'Moderado'
    return 'Baixo'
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

  const parseFactors = (factorsString?: string) => {
    if (!factorsString) return []
    try {
      return JSON.parse(factorsString)
    } catch {
      return []
    }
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
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Recomendações Personalizadas
            </h1>
            <p className="text-gray-600">
              Sugestões inteligentes baseadas no seu perfil e comportamento
            </p>
          </div>
          
          <div className="flex gap-2">
            {session?.user?.role === 'CANDIDATE' && (
              <>
                <Button 
                  onClick={() => generateRecommendations('JOB_FOR_CANDIDATE')}
                  disabled={generating}
                  variant="outline"
                >
                  <Briefcase className="h-4 w-4 mr-2" />
                  Vagas
                </Button>
                <Button 
                  onClick={() => generateRecommendations('SKILL_IMPROVEMENT')}
                  disabled={generating}
                  variant="outline"
                >
                  <GraduationCap className="h-4 w-4 mr-2" />
                  Skills
                </Button>
              </>
            )}
            
            {session?.user?.role === 'COMPANY' && (
              <Button 
                onClick={() => generateRecommendations('CANDIDATE_FOR_JOB')}
                disabled={generating}
                variant="outline"
              >
                <Users className="h-4 w-4 mr-2" />
                Candidatos
              </Button>
            )}
          </div>
        </div>
      </div>

      <Tabs defaultValue={activeTab} className="mb-6">
        <TabsList>
          <TabsTrigger value="all">Todas</TabsTrigger>
          {RECOMMENDATION_TYPES.map(type => (
            <TabsTrigger key={type.value} value={type.value}>
              {type.icon}
              <span className="ml-2">{type.label}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value={activeTab} className="mt-6">
          {recommendations.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Lightbulb className="h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Nenhuma recomendação encontrada
                </h3>
                <p className="text-gray-500 text-center mb-4">
                  Gere novas recomendações com IA para descobrir\n
                  oportunidades personalizadas.
                </p>
                <div className="flex gap-2">
                  {session?.user?.role === 'CANDIDATE' && (
                    <>
                      <Button 
                        onClick={() => generateRecommendations('JOB_FOR_CANDIDATE')}
                        disabled={generating}
                      >
                        <Brain className="h-4 w-4 mr-2" />
                        Gerar Recomendações de Vagas
                      </Button>
                      <Button 
                        onClick={() => generateRecommendations('SKILL_IMPROVEMENT')}
                        disabled={generating}
                        variant="outline"
                      >
                        <GraduationCap className="h-4 w-4 mr-2" />
                        Melhorar Skills
                      </Button>
                    </>
                  )}
                  
                  {session?.user?.role === 'COMPANY' && (
                    <Button 
                      onClick={() => generateRecommendations('CANDIDATE_FOR_JOB')}
                      disabled={generating}
                    >
                      <Brain className="h-4 w-4 mr-2" />
                      Gerar Recomendações de Candidatos
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {recommendations.map((recommendation) => {
                const type = getRecommendationType(recommendation.type)
                const factors = parseFactors(recommendation.factors)
                
                return (
                  <Card 
                    key={recommendation.id} 
                    className={`transition-all hover:shadow-md ${
                      !recommendation.isViewed ? 'ring-2 ring-blue-200' : ''
                    }`}
                  >
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            {type.icon}
                            <Badge className={type.color}>
                              {type.label}
                            </Badge>
                            {!recommendation.isViewed && (
                              <Badge className="bg-blue-100 text-blue-800">
                                <Eye className="h-3 w-3 mr-1" />
                                Novo
                              </Badge>
                            )}
                          </div>
                          
                          <CardTitle className="text-lg mb-2">
                            {recommendation.type === 'JOB_FOR_CANDIDATE' && recommendation.targetData && (
                              <>
                                {recommendation.targetData.title}
                                <div className="text-sm font-normal text-gray-600 mt-1">
                                  {recommendation.targetData.company?.user?.name}
                                </div>
                              </>
                            )}
                            
                            {recommendation.type === 'CANDIDATE_FOR_JOB' && recommendation.targetData && (
                              <>
                                {recommendation.targetData.user?.name}
                                <div className="text-sm font-normal text-gray-600 mt-1">
                                  Candidato recomendado
                                </div>
                              </>
                            )}
                            
                            {recommendation.type === 'SKILL_IMPROVEMENT' && (
                              'Melhoria de Skills Recomendada'
                            )}
                          </CardTitle>
                          
                          <p className="text-gray-700 mb-3">
                            {recommendation.reason}
                          </p>
                        </div>
                        
                        <div className="flex flex-col items-end gap-2">
                          <div className="flex items-center gap-2">
                            <Star className="h-4 w-4 text-yellow-500" />
                            <span className={`font-bold ${getScoreColor(recommendation.relevanceScore)}`}>
                              {Math.round(recommendation.relevanceScore)}%
                            </span>
                          </div>
                          <Badge className={getScoreColor(recommendation.relevanceScore)}>
                            {getScoreLabel(recommendation.relevanceScore)}
                          </Badge>
                          
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => dismissRecommendation(recommendation.id)}
                            className="text-gray-400 hover:text-red-600"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    
                    <CardContent>
                      <div className="space-y-4">
                        {/* Informações específicas por tipo */}
                        {recommendation.type === 'JOB_FOR_CANDIDATE' && recommendation.targetData && (
                          <div className="bg-gray-50 rounded-lg p-4">
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                              {recommendation.targetData.location && (
                                <div className="flex items-center gap-1">
                                  <MapPin className="h-4 w-4 text-gray-500" />
                                  <span>{recommendation.targetData.location}</span>
                                </div>
                              )}
                              
                              <div className="flex items-center gap-1">
                                <Briefcase className="h-4 w-4 text-gray-500" />
                                <span>{recommendation.targetData.workType}</span>
                              </div>
                              
                              <div className="flex items-center gap-1">
                                <Users className="h-4 w-4 text-gray-500" />
                                <span>{recommendation.targetData.experienceLevel}</span>
                              </div>
                              
                              {recommendation.targetData.salary && (
                                <div className="flex items-center gap-1">
                                  <DollarSign className="h-4 w-4 text-gray-500" />
                                  <span>
                                    {new Intl.NumberFormat('pt-BR', {
                                      style: 'currency',
                                      currency: 'BRL',
                                      minimumFractionDigits: 0
                                    }).format(recommendation.targetData.salary)}
                                  </span>
                                </div>
                              )}
                            </div>
                            
                            {recommendation.targetData.description && (
                              <p className="text-gray-700 text-sm mt-3 line-clamp-2">
                                {recommendation.targetData.description}
                              </p>
                            )}
                          </div>
                        )}
                        
                        {recommendation.type === 'CANDIDATE_FOR_JOB' && recommendation.targetData && (
                          <div className="bg-gray-50 rounded-lg p-4">
                            <div className="flex items-center gap-4">
                              {recommendation.targetData.user?.avatar && (
                                <img 
                                  src={recommendation.targetData.user.avatar} 
                                  alt={recommendation.targetData.user.name}
                                  className="w-12 h-12 rounded-full"
                                />
                              )}
                              <div>
                                <h4 className="font-medium">{recommendation.targetData.user?.name}</h4>
                                <p className="text-sm text-gray-600">
                                  {recommendation.targetData.city && `${recommendation.targetData.city}, `}
                                  {recommendation.targetData.state}
                                </p>
                                {recommendation.targetData.bio && (
                                  <p className="text-sm text-gray-700 mt-1 line-clamp-2">
                                    {recommendation.targetData.bio}
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                        )}
                        
                        {/* Fatores de recomendação */}
                        {factors.length > 0 && (
                          <div>
                            <h4 className="font-medium text-gray-900 mb-2 flex items-center gap-2">
                              <Target className="h-4 w-4" />
                              Fatores de Recomendação
                            </h4>
                            <div className="flex flex-wrap gap-2">
                              {factors.slice(0, 4).map((factor: string, index: number) => (
                                <Badge key={index} variant="outline">
                                  {factor}
                                </Badge>
                              ))}
                              {factors.length > 4 && (
                                <Badge variant="outline">
                                  +{factors.length - 4} mais
                                </Badge>
                              )}
                            </div>
                          </div>
                        )}
                        
                        {/* Ações */}
                        <div className="flex gap-2 pt-4 border-t">
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button 
                                variant="outline" 
                                className="flex-1"
                                onClick={() => {
                                  setSelectedRecommendation(recommendation)
                                  markAsViewed(recommendation.id)
                                }}
                              >
                                <Eye className="h-4 w-4 mr-2" />
                                Ver Detalhes
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-2xl">
                              <DialogHeader>
                                <DialogTitle className="flex items-center gap-2">
                                  {type.icon}
                                  {type.label}
                                </DialogTitle>
                              </DialogHeader>
                              
                              <div className="space-y-4">
                                <div className="text-center">
                                  <div className={`text-3xl font-bold ${getScoreColor(recommendation.relevanceScore)} mb-2`}>
                                    {Math.round(recommendation.relevanceScore)}%
                                  </div>
                                  <p className="text-gray-600">
                                    Score de Relevância
                                  </p>
                                </div>
                                
                                <div>
                                  <h4 className="font-medium mb-2">Motivo da Recomendação:</h4>
                                  <p className="text-gray-700">{recommendation.reason}</p>
                                </div>
                                
                                {factors.length > 0 && (
                                  <div>
                                    <h4 className="font-medium mb-2">Fatores Considerados:</h4>
                                    <div className="space-y-2">
                                      {factors.map((factor: string, index: number) => (
                                        <div key={index} className="flex items-center gap-2">
                                          <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
                                          <span className="text-sm">{factor}</span>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                                
                                <div className="text-sm text-gray-600">
                                  <div className="flex items-center gap-2">
                                    <Brain className="h-4 w-4" />
                                    <span>Gerado por {recommendation.aiProvider}</span>
                                  </div>
                                  <div className="flex items-center gap-2 mt-1">
                                    <Clock className="h-4 w-4" />
                                    <span>Criado em {formatDate(recommendation.createdAt)}</span>
                                  </div>
                                </div>
                              </div>
                            </DialogContent>
                          </Dialog>
                          
                          {recommendation.type === 'JOB_FOR_CANDIDATE' && recommendation.targetData && (
                            <Link href={`/jobs/${recommendation.targetId}`} className="flex-1">
                              <Button className="w-full">
                                <ExternalLink className="h-4 w-4 mr-2" />
                                Ver Vaga
                              </Button>
                            </Link>
                          )}
                          
                          {recommendation.type === 'CANDIDATE_FOR_JOB' && recommendation.targetData && (
                            <Link href={`/candidate/${recommendation.targetId}`} className="flex-1">
                              <Button className="w-full">
                                <ExternalLink className="h-4 w-4 mr-2" />
                                Ver Perfil
                              </Button>
                            </Link>
                          )}
                        </div>
                        
                        <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t">
                          <div className="flex items-center gap-4">
                            {recommendation.isViewed && (
                              <div className="flex items-center gap-1">
                                <Eye className="h-3 w-3" />
                                <span>Visualizado</span>
                              </div>
                            )}
                            
                            {recommendation.isClicked && (
                              <div className="flex items-center gap-1">
                                <ExternalLink className="h-3 w-3" />
                                <span>Clicado</span>
                              </div>
                            )}
                            
                            {recommendation.isApplied && (
                              <div className="flex items-center gap-1">
                                <CheckCircle className="h-3 w-3 text-green-600" />
                                <span>Aplicado</span>
                              </div>
                            )}
                          </div>
                          
                          <span>{formatDate(recommendation.createdAt)}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
              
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