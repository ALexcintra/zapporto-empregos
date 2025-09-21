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
  Target, 
  Brain, 
  MapPin, 
  DollarSign, 
  Building, 
  Clock, 
  Star,
  TrendingUp,
  Users,
  Briefcase,
  RefreshCw,
  Eye,
  ExternalLink,
  CheckCircle,
  AlertTriangle
} from 'lucide-react'
import Link from 'next/link'

interface MatchingScore {
  id: string
  candidateId: string
  jobId: string
  companyId: string
  overallScore: number
  skillsScore: number
  experienceScore: number
  locationScore: number
  salaryScore: number
  cultureScore?: number
  matchingFactors?: string
  missingSkills?: string
  recommendations?: string
  aiProvider: string
  aiModel: string
  confidence?: number
  createdAt: string
  updatedAt: string
  job: {
    id: string
    title: string
    description: string
    requirements?: string
    salary?: number
    salaryMax?: number
    location?: string
    workType: string
    experienceLevel: string
    category?: string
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
}

interface MatchesResponse {
  matches: MatchingScore[]
  pagination: {
    page: number
    limit: number
    total: number
    pages: number
  }
}

export default function CandidateMatchesPage() {
  const { data: session } = useSession()
  const [matches, setMatches] = useState<MatchingScore[]>([])
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [selectedMatch, setSelectedMatch] = useState<MatchingScore | null>(null)
  const [minScore, setMinScore] = useState(70)
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState<any>(null)

  useEffect(() => {
    if (session) {
      fetchMatches()
    }
  }, [session, page, minScore])

  const fetchMatches = async () => {
    try {
      setLoading(true)
      const response = await fetch(
        `/api/matching?minScore=${minScore}&page=${page}&limit=10`
      )
      
      if (!response.ok) {
        throw new Error('Erro ao carregar matches')
      }
      
      const data: MatchesResponse = await response.json()
      setMatches(data.matches)
      setPagination(data.pagination)
    } catch (error) {
      console.error('Erro ao carregar matches:', error)
      toast.error('Erro ao carregar matches')
    } finally {
      setLoading(false)
    }
  }

  const generateNewMatches = async () => {
    try {
      setGenerating(true)
      
      const response = await fetch('/api/matching', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          forceRefresh: true,
          aiProvider: 'openai'
        })
      })
      
      if (!response.ok) {
        throw new Error('Erro ao gerar matches')
      }
      
      const data = await response.json()
      toast.success(data.message)
      
      // Recarregar matches
      await fetchMatches()
    } catch (error) {
      console.error('Erro ao gerar matches:', error)
      toast.error('Erro ao gerar matches com IA')
    } finally {
      setGenerating(false)
    }
  }

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600'
    if (score >= 80) return 'text-blue-600'
    if (score >= 70) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getScoreLabel = (score: number) => {
    if (score >= 90) return 'Excelente'
    if (score >= 80) return 'Muito Bom'
    if (score >= 70) return 'Bom'
    if (score >= 60) return 'Regular'
    return 'Baixo'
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
      year: 'numeric'
    })
  }

  const parseJsonField = (jsonString?: string) => {
    if (!jsonString) return []
    try {
      return JSON.parse(jsonString)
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
              Matches Inteligentes
            </h1>
            <p className="text-gray-600">
              Vagas recomendadas por IA baseadas no seu perfil
            </p>
          </div>
          <Button 
            onClick={generateNewMatches}
            disabled={generating}
            className="bg-blue-600 hover:bg-blue-700"
          >
            <Brain className="h-4 w-4 mr-2" />
            {generating ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                Gerando...
              </>
            ) : (
              'Gerar Novos Matches'
            )}
          </Button>
        </div>
        
        <div className="flex items-center gap-4 mb-6">
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium">Score mínimo:</label>
            <select 
              value={minScore} 
              onChange={(e) => setMinScore(Number(e.target.value))}
              className="border rounded px-2 py-1 text-sm"
            >
              <option value={50}>50%</option>
              <option value={60}>60%</option>
              <option value={70}>70%</option>
              <option value={80}>80%</option>
              <option value={90}>90%</option>
            </select>
          </div>
          
          {pagination && (
            <div className="text-sm text-gray-600">
              {pagination.total} matches encontrados
            </div>
          )}
        </div>
      </div>

      {matches.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Target className="h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Nenhum match encontrado
            </h3>
            <p className="text-gray-500 text-center mb-4">
              Gere novos matches com IA para encontrar vagas compatíveis\n
              com seu perfil.
            </p>
            <Button onClick={generateNewMatches} disabled={generating}>
              <Brain className="h-4 w-4 mr-2" />
              Gerar Matches com IA
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {matches.map((match) => {
            const matchingFactors = parseJsonField(match.matchingFactors)
            const missingSkills = parseJsonField(match.missingSkills)
            const recommendations = parseJsonField(match.recommendations)
            
            return (
              <Card key={match.id} className="transition-all hover:shadow-lg">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Building className="h-5 w-5 text-gray-500" />
                        <span className="font-medium text-gray-900">
                          {match.job.company.user.name}
                        </span>
                        {match.job.company.industry && (
                          <Badge variant="outline">
                            {match.job.company.industry}
                          </Badge>
                        )}
                      </div>
                      <CardTitle className="text-xl mb-2">
                        {match.job.title}
                      </CardTitle>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        {match.job.location && (
                          <div className="flex items-center gap-1">
                            <MapPin className="h-4 w-4" />
                            <span>{match.job.location}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-1">
                          <Briefcase className="h-4 w-4" />
                          <span>{match.job.workType}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Users className="h-4 w-4" />
                          <span>{match.job.experienceLevel}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <div className="flex items-center gap-2 mb-2">
                        <Star className="h-5 w-5 text-yellow-500" />
                        <span className={`text-2xl font-bold ${getScoreColor(match.overallScore)}`}>
                          {Math.round(match.overallScore)}%
                        </span>
                      </div>
                      <Badge className={getScoreColor(match.overallScore)}>
                        {getScoreLabel(match.overallScore)}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent>
                  <div className="space-y-4">
                    {/* Scores detalhados */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs text-gray-600">Skills</span>
                          <span className="text-xs font-medium">
                            {Math.round(match.skillsScore)}%
                          </span>
                        </div>
                        <Progress value={match.skillsScore} className="h-2" />
                      </div>
                      
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs text-gray-600">Experiência</span>
                          <span className="text-xs font-medium">
                            {Math.round(match.experienceScore)}%
                          </span>
                        </div>
                        <Progress value={match.experienceScore} className="h-2" />
                      </div>
                      
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs text-gray-600">Localização</span>
                          <span className="text-xs font-medium">
                            {Math.round(match.locationScore)}%
                          </span>
                        </div>
                        <Progress value={match.locationScore} className="h-2" />
                      </div>
                      
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs text-gray-600">Salário</span>
                          <span className="text-xs font-medium">
                            {Math.round(match.salaryScore)}%
                          </span>
                        </div>
                        <Progress value={match.salaryScore} className="h-2" />
                      </div>
                    </div>
                    
                    {/* Informações da vaga */}
                    <div className="bg-gray-50 rounded-lg p-4">
                      <p className="text-gray-700 text-sm line-clamp-3">
                        {match.job.description}
                      </p>
                      
                      {(match.job.salary || match.job.salaryMax) && (
                        <div className="flex items-center gap-1 mt-2 text-sm text-gray-600">
                          <DollarSign className="h-4 w-4" />
                          <span>
                            {match.job.salary && formatCurrency(match.job.salary)}
                            {match.job.salaryMax && ` - ${formatCurrency(match.job.salaryMax)}`}
                          </span>
                        </div>
                      )}
                    </div>
                    
                    {/* Fatores de matching */}
                    {matchingFactors.length > 0 && (
                      <div>
                        <h4 className="font-medium text-gray-900 mb-2 flex items-center gap-2">
                          <CheckCircle className="h-4 w-4 text-green-600" />
                          Pontos Fortes
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {matchingFactors.slice(0, 3).map((factor: string, index: number) => (
                            <Badge key={index} className="bg-green-100 text-green-800">
                              {factor}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {/* Skills em falta */}
                    {missingSkills.length > 0 && (
                      <div>
                        <h4 className="font-medium text-gray-900 mb-2 flex items-center gap-2">
                          <AlertTriangle className="h-4 w-4 text-yellow-600" />
                          Skills para Desenvolver
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {missingSkills.slice(0, 3).map((skill: string, index: number) => (
                            <Badge key={index} className="bg-yellow-100 text-yellow-800">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {/* Ações */}
                    <div className="flex gap-2 pt-4 border-t">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="outline" className="flex-1">
                            <Eye className="h-4 w-4 mr-2" />
                            Ver Análise Completa
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle>
                              Análise de Compatibilidade - {match.job.title}
                            </DialogTitle>
                          </DialogHeader>
                          
                          <div className="space-y-6">
                            {/* Score geral */}
                            <div className="text-center">
                              <div className={`text-4xl font-bold ${getScoreColor(match.overallScore)} mb-2`}>
                                {Math.round(match.overallScore)}%
                              </div>
                              <p className="text-gray-600">
                                Compatibilidade Geral
                              </p>
                            </div>
                            
                            {/* Scores detalhados */}
                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-3">
                                <div>
                                  <div className="flex justify-between mb-1">
                                    <span className="font-medium">Skills Técnicas</span>
                                    <span>{Math.round(match.skillsScore)}%</span>
                                  </div>
                                  <Progress value={match.skillsScore} />
                                </div>
                                
                                <div>
                                  <div className="flex justify-between mb-1">
                                    <span className="font-medium">Experiência</span>
                                    <span>{Math.round(match.experienceScore)}%</span>
                                  </div>
                                  <Progress value={match.experienceScore} />
                                </div>
                                
                                <div>
                                  <div className="flex justify-between mb-1">
                                    <span className="font-medium">Localização</span>
                                    <span>{Math.round(match.locationScore)}%</span>
                                  </div>
                                  <Progress value={match.locationScore} />
                                </div>
                              </div>
                              
                              <div className="space-y-3">
                                <div>
                                  <div className="flex justify-between mb-1">
                                    <span className="font-medium">Expectativa Salarial</span>
                                    <span>{Math.round(match.salaryScore)}%</span>
                                  </div>
                                  <Progress value={match.salaryScore} />
                                </div>
                                
                                {match.cultureScore && (
                                  <div>
                                    <div className="flex justify-between mb-1">
                                      <span className="font-medium">Cultura da Empresa</span>
                                      <span>{Math.round(match.cultureScore)}%</span>
                                    </div>
                                    <Progress value={match.cultureScore} />
                                  </div>
                                )}
                                
                                <div className="text-sm text-gray-600">
                                  <div className="flex items-center gap-2">
                                    <Brain className="h-4 w-4" />
                                    <span>Análise por {match.aiProvider}</span>
                                  </div>
                                  <div className="flex items-center gap-2 mt-1">
                                    <Clock className="h-4 w-4" />
                                    <span>Atualizado em {formatDate(match.updatedAt)}</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                            
                            {/* Fatores detalhados */}
                            {matchingFactors.length > 0 && (
                              <div>
                                <h4 className="font-medium text-gray-900 mb-3">
                                  Fatores de Compatibilidade
                                </h4>
                                <div className="space-y-2">
                                  {matchingFactors.map((factor: string, index: number) => (
                                    <div key={index} className="flex items-center gap-2">
                                      <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
                                      <span className="text-sm">{factor}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                            
                            {/* Skills em falta */}
                            {missingSkills.length > 0 && (
                              <div>
                                <h4 className="font-medium text-gray-900 mb-3">
                                  Skills para Desenvolver
                                </h4>
                                <div className="space-y-2">
                                  {missingSkills.map((skill: string, index: number) => (
                                    <div key={index} className="flex items-center gap-2">
                                      <AlertTriangle className="h-4 w-4 text-yellow-600 flex-shrink-0" />
                                      <span className="text-sm">{skill}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                            
                            {/* Recomendações */}
                            {recommendations.length > 0 && (
                              <div>
                                <h4 className="font-medium text-gray-900 mb-3">
                                  Recomendações da IA
                                </h4>
                                <div className="space-y-2">
                                  {recommendations.map((rec: string, index: number) => (
                                    <div key={index} className="flex items-start gap-2">
                                      <TrendingUp className="h-4 w-4 text-blue-600 flex-shrink-0 mt-0.5" />
                                      <span className="text-sm">{rec}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </DialogContent>
                      </Dialog>
                      
                      <Link href={`/jobs/${match.job.id}`} className="flex-1">
                        <Button className="w-full">
                          <ExternalLink className="h-4 w-4 mr-2" />
                          Ver Vaga
                        </Button>
                      </Link>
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
    </div>
  )
}