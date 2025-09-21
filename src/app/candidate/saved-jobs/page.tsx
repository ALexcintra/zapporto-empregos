'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Heart,
  MapPin,
  Calendar,
  Clock,
  Search,
  Filter,
  ExternalLink,
  Building,
  DollarSign,
  Briefcase,
  Trash2,
  Eye,
  Send
} from 'lucide-react'

interface SavedJob {
  id: string
  savedAt: string
  job: {
    id: string
    title: string
    description: string
    location: string
    workType: string
    salary?: number
    salaryMax?: number
    category: string
    experienceLevel: string
    isActive: boolean
    expiresAt?: string
    createdAt: string
    company: {
      id: string
      name: string
      logo?: string
      isVerified: boolean
    }
  }
}

export default function CandidateSavedJobs() {
  const { data: session } = useSession()
  const [savedJobs, setSavedJobs] = useState<SavedJob[]>([])
  const [filteredJobs, setFilteredJobs] = useState<SavedJob[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<string>('all')
  const [workTypeFilter, setWorkTypeFilter] = useState<string>('all')
  const [sortBy, setSortBy] = useState<string>('recent')

  useEffect(() => {
    loadSavedJobs()
  }, [])

  useEffect(() => {
    filterAndSortJobs()
  }, [savedJobs, searchTerm, categoryFilter, workTypeFilter, sortBy])

  const loadSavedJobs = async () => {
    try {
      setLoading(true)
      
      // Simular dados de vagas salvas
      const mockSavedJobs: SavedJob[] = [
        {
          id: '1',
          savedAt: '2024-01-15T10:30:00Z',
          job: {
            id: 'job1',
            title: 'Desenvolvedor React Sênior',
            description: 'Vaga para desenvolvedor React com experiência em TypeScript e Next.js...',
            location: 'Porto Seguro, BA',
            workType: 'HYBRID',
            salary: 10000,
            salaryMax: 15000,
            category: 'Tecnologia',
            experienceLevel: 'SENIOR',
            isActive: true,
            expiresAt: '2024-02-15T23:59:59Z',
            createdAt: '2024-01-10T08:00:00Z',
            company: {
              id: 'comp1',
              name: 'TechCorp Solutions',
              logo: '',
              isVerified: true
            }
          }
        },
        {
          id: '2',
          savedAt: '2024-01-12T14:20:00Z',
          job: {
            id: 'job2',
            title: 'Designer UX/UI',
            description: 'Procuramos designer criativo para criar experiências incríveis...',
            location: 'Porto Seguro, BA',
            workType: 'REMOTE',
            salary: 6000,
            salaryMax: 9000,
            category: 'Design',
            experienceLevel: 'MID',
            isActive: true,
            createdAt: '2024-01-08T10:00:00Z',
            company: {
              id: 'comp2',
              name: 'Creative Agency',
              isVerified: false
            }
          }
        },
        {
          id: '3',
          savedAt: '2024-01-08T09:15:00Z',
          job: {
            id: 'job3',
            title: 'Gerente de Marketing Digital',
            description: 'Lidere nossa estratégia de marketing digital e cresça conosco...',
            location: 'Porto Seguro, BA',
            workType: 'ONSITE',
            salary: 8000,
            salaryMax: 12000,
            category: 'Marketing',
            experienceLevel: 'SENIOR',
            isActive: true,
            createdAt: '2024-01-05T12:00:00Z',
            company: {
              id: 'comp3',
              name: 'Hotel Paradise Resort',
              isVerified: true
            }
          }
        },
        {
          id: '4',
          savedAt: '2024-01-05T16:45:00Z',
          job: {
            id: 'job4',
            title: 'Analista de Dados',
            description: 'Transforme dados em insights valiosos para o negócio...',
            location: 'Porto Seguro, BA',
            workType: 'HYBRID',
            salary: 7000,
            salaryMax: 10000,
            category: 'Tecnologia',
            experienceLevel: 'MID',
            isActive: false, // Vaga expirada
            expiresAt: '2024-01-20T23:59:59Z',
            createdAt: '2023-12-28T14:00:00Z',
            company: {
              id: 'comp4',
              name: 'DataTech Analytics',
              isVerified: true
            }
          }
        },
        {
          id: '5',
          savedAt: '2024-01-03T11:30:00Z',
          job: {
            id: 'job5',
            title: 'Desenvolvedor Mobile Flutter',
            description: 'Desenvolva aplicativos móveis inovadores com Flutter...',
            location: 'Porto Seguro, BA',
            workType: 'REMOTE',
            salary: 9000,
            salaryMax: 13000,
            category: 'Tecnologia',
            experienceLevel: 'SENIOR',
            isActive: true,
            createdAt: '2024-01-01T09:00:00Z',
            company: {
              id: 'comp5',
              name: 'Mobile Innovations',
              isVerified: false
            }
          }
        }
      ]

      setSavedJobs(mockSavedJobs)
      
    } catch (error) {
      console.error('Erro ao carregar vagas salvas:', error)
    } finally {
      setLoading(false)
    }
  }

  const filterAndSortJobs = () => {
    let filtered = savedJobs

    // Filtro por termo de busca
    if (searchTerm) {
      filtered = filtered.filter(item => 
        item.job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.job.company.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.job.description.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    // Filtro por categoria
    if (categoryFilter !== 'all') {
      filtered = filtered.filter(item => item.job.category === categoryFilter)
    }

    // Filtro por tipo de trabalho
    if (workTypeFilter !== 'all') {
      filtered = filtered.filter(item => item.job.workType === workTypeFilter)
    }

    // Ordenação
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'recent':
          return new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime()
        case 'oldest':
          return new Date(a.savedAt).getTime() - new Date(b.savedAt).getTime()
        case 'salary-high':
          return (b.job.salary || 0) - (a.job.salary || 0)
        case 'salary-low':
          return (a.job.salary || 0) - (b.job.salary || 0)
        case 'title':
          return a.job.title.localeCompare(b.job.title)
        default:
          return 0
      }
    })

    setFilteredJobs(filtered)
  }

  const removeSavedJob = async (jobId: string) => {
    try {
      // Aqui você faria a chamada para a API
      setSavedJobs(prev => prev.filter(item => item.id !== jobId))
    } catch (error) {
      console.error('Erro ao remover vaga salva:', error)
    }
  }

  const applyToJob = async (jobId: string) => {
    // Redirecionar para a página de candidatura
    window.open(`/jobs/${jobId}`, '_blank')
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    })
  }

  const formatSalary = (salary?: number, salaryMax?: number) => {
    if (!salary) return 'Não informado'
    if (salaryMax && salaryMax !== salary) {
      return `R$ ${salary.toLocaleString()} - R$ ${salaryMax.toLocaleString()}`
    }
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

  const formatExperienceLevel = (level: string) => {
    const levels = {
      ENTRY: 'Júnior',
      MID: 'Pleno',
      SENIOR: 'Sênior',
      LEAD: 'Líder'
    }
    return levels[level as keyof typeof levels] || level
  }

  const isJobExpired = (job: SavedJob['job']) => {
    if (!job.expiresAt) return false
    return new Date(job.expiresAt) < new Date()
  }

  const getUniqueCategories = () => {
    const categories = savedJobs.map(item => item.job.category)
    return Array.from(new Set(categories))
  }

  if (loading) {
    return (
      <div className="p-6 max-w-6xl mx-auto">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="h-64 bg-gray-200 rounded"></div>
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
          <h1 className="text-3xl font-bold text-gray-900">Vagas Salvas</h1>
          <p className="text-gray-600 mt-1">
            {savedJobs.length} {savedJobs.length === 1 ? 'vaga salva' : 'vagas salvas'}
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline">
            <Search className="h-4 w-4 mr-2" />
            Buscar Mais Vagas
          </Button>
        </div>
      </div>

      {/* Filtros */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Buscar vagas..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Categoria" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas as categorias</SelectItem>
                {getUniqueCategories().map(category => (
                  <SelectItem key={category} value={category}>{category}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={workTypeFilter} onValueChange={setWorkTypeFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Modalidade" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas as modalidades</SelectItem>
                <SelectItem value="REMOTE">Remoto</SelectItem>
                <SelectItem value="ONSITE">Presencial</SelectItem>
                <SelectItem value="HYBRID">Híbrido</SelectItem>
              </SelectContent>
            </Select>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger>
                <SelectValue placeholder="Ordenar por" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="recent">Mais recentes</SelectItem>
                <SelectItem value="oldest">Mais antigas</SelectItem>
                <SelectItem value="salary-high">Maior salário</SelectItem>
                <SelectItem value="salary-low">Menor salário</SelectItem>
                <SelectItem value="title">Título A-Z</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Lista de Vagas */}
      {filteredJobs.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <Heart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {searchTerm || categoryFilter !== 'all' || workTypeFilter !== 'all'
                ? 'Nenhuma vaga encontrada'
                : 'Nenhuma vaga salva ainda'}
            </h3>
            <p className="text-gray-600 mb-4">
              {searchTerm || categoryFilter !== 'all' || workTypeFilter !== 'all'
                ? 'Tente ajustar os filtros para ver mais resultados.'
                : 'Comece salvando vagas que te interessam para acessá-las facilmente depois.'}
            </p>
            <Button>
              <Search className="h-4 w-4 mr-2" />
              Buscar Vagas
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredJobs.map((savedJob) => {
            const { job } = savedJob
            const expired = isJobExpired(job)
            
            return (
              <Card key={savedJob.id} className={`hover:shadow-lg transition-shadow ${
                expired ? 'opacity-75 border-gray-300' : ''
              }`}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <h3 className="font-semibold text-gray-900 line-clamp-2">
                          {job.title}
                        </h3>
                        {job.company.isVerified && (
                          <Badge variant="secondary" className="text-xs">
                            Verificada
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center text-gray-600 text-sm mb-2">
                        <Building className="h-4 w-4 mr-1" />
                        {job.company.name}
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeSavedJob(savedJob.id)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="space-y-2 mb-4">
                    <div className="flex items-center text-gray-600 text-sm">
                      <MapPin className="h-4 w-4 mr-2" />
                      {job.location}
                    </div>
                    <div className="flex items-center text-gray-600 text-sm">
                      <Briefcase className="h-4 w-4 mr-2" />
                      {formatWorkType(job.workType)} • {formatExperienceLevel(job.experienceLevel)}
                    </div>
                    <div className="flex items-center text-gray-600 text-sm">
                      <DollarSign className="h-4 w-4 mr-2" />
                      {formatSalary(job.salary, job.salaryMax)}
                    </div>
                    <div className="flex items-center text-gray-600 text-sm">
                      <Heart className="h-4 w-4 mr-2" />
                      Salva em {formatDate(savedJob.savedAt)}
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex space-x-2">
                      <Badge variant="outline" className="text-xs">
                        {job.category}
                      </Badge>
                      {expired && (
                        <Badge variant="destructive" className="text-xs">
                          Expirada
                        </Badge>
                      )}
                      {!job.isActive && !expired && (
                        <Badge variant="secondary" className="text-xs">
                          Inativa
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="flex space-x-2 mt-4">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => window.open(`/jobs/${job.id}`, '_blank')}
                    >
                      <Eye className="h-4 w-4 mr-2" />
                      Ver Detalhes
                    </Button>
                    {job.isActive && !expired && (
                      <Button
                        size="sm"
                        className="flex-1"
                        onClick={() => applyToJob(job.id)}
                      >
                        <Send className="h-4 w-4 mr-2" />
                        Candidatar
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}