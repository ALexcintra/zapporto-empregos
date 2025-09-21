'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Search,
  MapPin,
  Calendar,
  Clock,
  Filter,
  Heart,
  Send,
  Building,
  DollarSign,
  Briefcase,
  Eye,
  Star,
  Upload,
  CheckCircle
} from 'lucide-react'

interface Job {
  id: string
  title: string
  description: string
  requirements: string
  benefits: string
  location: string
  workType: string
  salary?: number
  salaryMax?: number
  category: string
  experienceLevel: string
  skills: string[]
  isActive: boolean
  isFeatured: boolean
  expiresAt?: string
  createdAt: string
  views: number
  applications: number
  company: {
    id: string
    name: string
    logo?: string
    description: string
    isVerified: boolean
    rating?: number
  }
}

interface SearchFilters {
  query: string
  location: string
  workType: string
  category: string
  experienceLevel: string
  salaryMin: string
  salaryMax: string
  sortBy: string
}

export default function CandidateJobSearch() {
  const { data: session } = useSession()
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(false)
  const [savedJobs, setSavedJobs] = useState<Set<string>>(new Set())
  const [appliedJobs, setAppliedJobs] = useState<Set<string>>(new Set())
  const [selectedJob, setSelectedJob] = useState<Job | null>(null)
  const [showApplicationModal, setShowApplicationModal] = useState(false)
  const [applicationData, setApplicationData] = useState({
    coverLetter: '',
    resume: null as File | null
  })
  
  const [filters, setFilters] = useState<SearchFilters>({
    query: '',
    location: '',
    workType: 'all',
    category: 'all',
    experienceLevel: 'all',
    salaryMin: '',
    salaryMax: '',
    sortBy: 'recent'
  })

  const [stats, setStats] = useState({
    total: 0,
    newToday: 0,
    remote: 0,
    featured: 0
  })

  useEffect(() => {
    searchJobs()
  }, [filters])

  const searchJobs = async () => {
    try {
      setLoading(true)
      
      // Simular dados de vagas
      const mockJobs: Job[] = [
        {
          id: '1',
          title: 'Desenvolvedor React Sênior',
          description: 'Estamos procurando um desenvolvedor React experiente para se juntar à nossa equipe de tecnologia. Você trabalhará em projetos desafiadores usando as tecnologias mais modernas do mercado.',
          requirements: 'Experiência com React, TypeScript, Next.js, Node.js. Conhecimento em testes automatizados.',
          benefits: 'Vale alimentação, plano de saúde, home office flexível, auxílio educação.',
          location: 'Porto Seguro, BA',
          workType: 'HYBRID',
          salary: 10000,
          salaryMax: 15000,
          category: 'Tecnologia',
          experienceLevel: 'SENIOR',
          skills: ['React', 'TypeScript', 'Next.js', 'Node.js'],
          isActive: true,
          isFeatured: true,
          expiresAt: '2024-02-15T23:59:59Z',
          createdAt: '2024-01-10T08:00:00Z',
          views: 245,
          applications: 12,
          company: {
            id: 'comp1',
            name: 'TechCorp Solutions',
            description: 'Empresa líder em soluções tecnológicas para o setor de turismo.',
            isVerified: true,
            rating: 4.8
          }
        },
        {
          id: '2',
          title: 'Designer UX/UI Pleno',
          description: 'Procuramos um designer criativo e apaixonado por criar experiências digitais incríveis. Você será responsável por todo o processo de design, desde a pesquisa até a implementação.',
          requirements: 'Experiência com Figma, Adobe Creative Suite, prototipagem, pesquisa com usuários.',
          benefits: 'Plano de saúde, vale refeição, ambiente criativo, horário flexível.',
          location: 'Porto Seguro, BA',
          workType: 'REMOTE',
          salary: 6000,
          salaryMax: 9000,
          category: 'Design',
          experienceLevel: 'MID',
          skills: ['Figma', 'Adobe XD', 'Photoshop', 'Illustrator'],
          isActive: true,
          isFeatured: false,
          createdAt: '2024-01-12T10:00:00Z',
          views: 189,
          applications: 8,
          company: {
            id: 'comp2',
            name: 'Creative Digital Agency',
            description: 'Agência digital especializada em branding e experiências digitais.',
            isVerified: false,
            rating: 4.2
          }
        },
        {
          id: '3',
          title: 'Gerente de Marketing Digital',
          description: 'Lidere nossa estratégia de marketing digital e ajude a empresa a crescer no mercado online. Você será responsável por campanhas, análise de dados e gestão de equipe.',
          requirements: 'Experiência em marketing digital, Google Ads, Facebook Ads, Analytics, liderança de equipe.',
          benefits: 'Salário competitivo, participação nos lucros, plano de saúde premium.',
          location: 'Porto Seguro, BA',
          workType: 'ONSITE',
          salary: 8000,
          salaryMax: 12000,
          category: 'Marketing',
          experienceLevel: 'SENIOR',
          skills: ['Google Ads', 'Facebook Ads', 'Analytics', 'SEO'],
          isActive: true,
          isFeatured: true,
          createdAt: '2024-01-14T12:00:00Z',
          views: 156,
          applications: 15,
          company: {
            id: 'comp3',
            name: 'Hotel Paradise Resort',
            description: 'Resort de luxo em Porto Seguro, referência em hospitalidade.',
            isVerified: true,
            rating: 4.9
          }
        },
        {
          id: '4',
          title: 'Desenvolvedor Mobile Flutter',
          description: 'Desenvolva aplicativos móveis inovadores usando Flutter. Trabalhe em projetos que impactam milhares de usuários diariamente.',
          requirements: 'Flutter, Dart, Firebase, APIs REST, Git, conhecimento em design patterns.',
          benefits: 'Home office, equipamentos fornecidos, cursos e certificações pagas.',
          location: 'Porto Seguro, BA',
          workType: 'REMOTE',
          salary: 9000,
          salaryMax: 13000,
          category: 'Tecnologia',
          experienceLevel: 'MID',
          skills: ['Flutter', 'Dart', 'Firebase', 'REST API'],
          isActive: true,
          isFeatured: false,
          createdAt: '2024-01-13T09:00:00Z',
          views: 203,
          applications: 9,
          company: {
            id: 'comp4',
            name: 'Mobile Innovations',
            description: 'Startup focada em soluções móveis para o mercado brasileiro.',
            isVerified: false,
            rating: 4.1
          }
        },
        {
          id: '5',
          title: 'Analista de Dados Júnior',
          description: 'Transforme dados em insights valiosos para o negócio. Oportunidade perfeita para quem está começando na área de dados.',
          requirements: 'Python, SQL, Excel avançado, Power BI, estatística básica.',
          benefits: 'Mentoria especializada, treinamentos, plano de carreira estruturado.',
          location: 'Porto Seguro, BA',
          workType: 'HYBRID',
          salary: 4500,
          salaryMax: 6500,
          category: 'Tecnologia',
          experienceLevel: 'ENTRY',
          skills: ['Python', 'SQL', 'Power BI', 'Excel'],
          isActive: true,
          isFeatured: false,
          createdAt: '2024-01-15T14:00:00Z',
          views: 98,
          applications: 22,
          company: {
            id: 'comp5',
            name: 'DataTech Analytics',
            description: 'Consultoria especializada em análise de dados e business intelligence.',
            isVerified: true,
            rating: 4.6
          }
        }
      ]

      // Aplicar filtros
      let filteredJobs = mockJobs

      if (filters.query) {
        filteredJobs = filteredJobs.filter(job => 
          job.title.toLowerCase().includes(filters.query.toLowerCase()) ||
          job.company.name.toLowerCase().includes(filters.query.toLowerCase()) ||
          job.description.toLowerCase().includes(filters.query.toLowerCase())
        )
      }

      if (filters.workType !== 'all') {
        filteredJobs = filteredJobs.filter(job => job.workType === filters.workType)
      }

      if (filters.category !== 'all') {
        filteredJobs = filteredJobs.filter(job => job.category === filters.category)
      }

      if (filters.experienceLevel !== 'all') {
        filteredJobs = filteredJobs.filter(job => job.experienceLevel === filters.experienceLevel)
      }

      // Ordenação
      filteredJobs.sort((a, b) => {
        switch (filters.sortBy) {
          case 'recent':
            return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          case 'salary-high':
            return (b.salary || 0) - (a.salary || 0)
          case 'relevance':
            return b.views - a.views
          default:
            return 0
        }
      })

      setJobs(filteredJobs)
      
      // Calcular estatísticas
      setStats({
        total: filteredJobs.length,
        newToday: filteredJobs.filter(job => {
          const today = new Date()
          const jobDate = new Date(job.createdAt)
          return jobDate.toDateString() === today.toDateString()
        }).length,
        remote: filteredJobs.filter(job => job.workType === 'REMOTE').length,
        featured: filteredJobs.filter(job => job.isFeatured).length
      })
      
    } catch (error) {
      console.error('Erro ao buscar vagas:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleFilterChange = (key: keyof SearchFilters, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }))
  }

  const toggleSaveJob = async (jobId: string) => {
    try {
      const newSavedJobs = new Set(savedJobs)
      if (savedJobs.has(jobId)) {
        newSavedJobs.delete(jobId)
      } else {
        newSavedJobs.add(jobId)
      }
      setSavedJobs(newSavedJobs)
      // Aqui você faria a chamada para a API
    } catch (error) {
      console.error('Erro ao salvar/remover vaga:', error)
    }
  }

  const handleApplyToJob = (job: Job) => {
    setSelectedJob(job)
    setShowApplicationModal(true)
  }

  const submitApplication = async () => {
    try {
      if (!selectedJob) return
      
      // Aqui você faria a chamada para a API de candidatura
      setAppliedJobs(prev => new Set(Array.from(prev).concat([selectedJob.id])))
      setShowApplicationModal(false)
      setApplicationData({ coverLetter: '', resume: null })
      
      // Mostrar feedback de sucesso
      alert('Candidatura enviada com sucesso!')
      
    } catch (error) {
      console.error('Erro ao enviar candidatura:', error)
    }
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

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffTime = Math.abs(now.getTime() - date.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    
    if (diffDays === 1) return 'Hoje'
    if (diffDays === 2) return 'Ontem'
    if (diffDays <= 7) return `${diffDays} dias atrás`
    return date.toLocaleDateString('pt-BR')
  }

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Buscar Vagas</h1>
          <p className="text-gray-600 mt-1">Encontre sua próxima oportunidade profissional</p>
        </div>
      </div>

      {/* Estatísticas */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-blue-600">{stats.total}</div>
            <div className="text-sm text-gray-600">Vagas disponíveis</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-green-600">{stats.newToday}</div>
            <div className="text-sm text-gray-600">Novas hoje</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-purple-600">{stats.remote}</div>
            <div className="text-sm text-gray-600">Remotas</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-orange-600">{stats.featured}</div>
            <div className="text-sm text-gray-600">Em destaque</div>
          </CardContent>
        </Card>
      </div>

      {/* Filtros */}
      <Card>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
            <div className="relative lg:col-span-2">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Buscar por cargo, empresa ou palavra-chave..."
                value={filters.query}
                onChange={(e) => handleFilterChange('query', e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="relative">
              <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Localização"
                value={filters.location}
                onChange={(e) => handleFilterChange('location', e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <Select value={filters.workType} onValueChange={(value) => handleFilterChange('workType', value)}>
              <SelectTrigger>
                <SelectValue placeholder="Modalidade" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas</SelectItem>
                <SelectItem value="REMOTE">Remoto</SelectItem>
                <SelectItem value="ONSITE">Presencial</SelectItem>
                <SelectItem value="HYBRID">Híbrido</SelectItem>
              </SelectContent>
            </Select>
            
            <Select value={filters.category} onValueChange={(value) => handleFilterChange('category', value)}>
              <SelectTrigger>
                <SelectValue placeholder="Categoria" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas</SelectItem>
                <SelectItem value="Tecnologia">Tecnologia</SelectItem>
                <SelectItem value="Design">Design</SelectItem>
                <SelectItem value="Marketing">Marketing</SelectItem>
                <SelectItem value="Vendas">Vendas</SelectItem>
              </SelectContent>
            </Select>
            
            <Select value={filters.experienceLevel} onValueChange={(value) => handleFilterChange('experienceLevel', value)}>
              <SelectTrigger>
                <SelectValue placeholder="Experiência" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os níveis</SelectItem>
                <SelectItem value="ENTRY">Júnior</SelectItem>
                <SelectItem value="MID">Pleno</SelectItem>
                <SelectItem value="SENIOR">Sênior</SelectItem>
                <SelectItem value="LEAD">Líder</SelectItem>
              </SelectContent>
            </Select>
            
            <Input
              placeholder="Salário mín."
              value={filters.salaryMin}
              onChange={(e) => handleFilterChange('salaryMin', e.target.value)}
              type="number"
            />
            
            <Select value={filters.sortBy} onValueChange={(value) => handleFilterChange('sortBy', value)}>
              <SelectTrigger>
                <SelectValue placeholder="Ordenar" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="recent">Mais recentes</SelectItem>
                <SelectItem value="salary-high">Maior salário</SelectItem>
                <SelectItem value="relevance">Relevância</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Lista de Vagas */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-2/3"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : jobs.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <Search className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Nenhuma vaga encontrada
            </h3>
            <p className="text-gray-600 mb-4">
              Tente ajustar os filtros ou termos de busca para encontrar mais oportunidades.
            </p>
            <Button onClick={() => setFilters({
              query: '',
              location: '',
              workType: 'all',
              category: 'all',
              experienceLevel: 'all',
              salaryMin: '',
              salaryMax: '',
              sortBy: 'recent'
            })}>
              Limpar Filtros
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => (
            <Card key={job.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <h3 className="text-xl font-semibold text-gray-900">
                            {job.title}
                          </h3>
                          {job.isFeatured && (
                            <Badge className="bg-orange-100 text-orange-800">
                              Destaque
                            </Badge>
                          )}
                          {job.company.isVerified && (
                            <Badge variant="secondary">
                              Verificada
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center space-x-4 text-gray-600 text-sm mb-3">
                          <div className="flex items-center">
                            <Building className="h-4 w-4 mr-1" />
                            {job.company.name}
                          </div>
                          {job.company.rating && (
                            <div className="flex items-center">
                              <Star className="h-4 w-4 mr-1 text-yellow-400 fill-current" />
                              {job.company.rating}
                            </div>
                          )}
                          <div className="flex items-center">
                            <MapPin className="h-4 w-4 mr-1" />
                            {job.location}
                          </div>
                          <div className="flex items-center">
                            <Briefcase className="h-4 w-4 mr-1" />
                            {formatWorkType(job.workType)}
                          </div>
                          <div className="flex items-center">
                            <DollarSign className="h-4 w-4 mr-1" />
                            {formatSalary(job.salary, job.salaryMax)}
                          </div>
                        </div>
                        <p className="text-gray-700 mb-3 line-clamp-2">
                          {job.description}
                        </p>
                        <div className="flex items-center space-x-2 mb-3">
                          {job.skills.slice(0, 4).map((skill) => (
                            <Badge key={skill} variant="outline" className="text-xs">
                              {skill}
                            </Badge>
                          ))}
                          {job.skills.length > 4 && (
                            <Badge variant="outline" className="text-xs">
                              +{job.skills.length - 4}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        <div className="flex items-center">
                          <Calendar className="h-4 w-4 mr-1" />
                          {formatDate(job.createdAt)}
                        </div>
                        <div className="flex items-center">
                          <Eye className="h-4 w-4 mr-1" />
                          {job.views} visualizações
                        </div>
                        <div>{job.applications} candidaturas</div>
                      </div>
                      
                      <div className="flex space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => toggleSaveJob(job.id)}
                          className={savedJobs.has(job.id) ? 'text-red-600 border-red-600' : ''}
                        >
                          <Heart className={`h-4 w-4 mr-2 ${savedJobs.has(job.id) ? 'fill-current' : ''}`} />
                          {savedJobs.has(job.id) ? 'Salva' : 'Salvar'}
                        </Button>
                        
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => window.open(`/jobs/${job.id}`, '_blank')}
                        >
                          <Eye className="h-4 w-4 mr-2" />
                          Ver Detalhes
                        </Button>
                        
                        {appliedJobs.has(job.id) ? (
                          <Button size="sm" disabled className="bg-green-600">
                            <CheckCircle className="h-4 w-4 mr-2" />
                            Candidatura Enviada
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            onClick={() => handleApplyToJob(job)}
                          >
                            <Send className="h-4 w-4 mr-2" />
                            Candidatar-se
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Modal de Candidatura */}
      <Dialog open={showApplicationModal} onOpenChange={setShowApplicationModal}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Candidatar-se para {selectedJob?.title}</DialogTitle>
            <DialogDescription>
              {selectedJob?.company.name} • {selectedJob?.location}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">
                Carta de Apresentação (Opcional)
              </label>
              <Textarea
                placeholder="Conte por que você é o candidato ideal para esta vaga..."
                value={applicationData.coverLetter}
                onChange={(e) => setApplicationData(prev => ({ ...prev, coverLetter: e.target.value }))}
                rows={6}
              />
            </div>
            
            <div>
              <label className="text-sm font-medium mb-2 block">
                Currículo
              </label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-600 mb-2">
                  Clique para enviar seu currículo ou arraste aqui
                </p>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) {
                      setApplicationData(prev => ({ ...prev, resume: file }))
                    }
                  }}
                  className="hidden"
                  id="resume-upload"
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => document.getElementById('resume-upload')?.click()}
                >
                  Selecionar Arquivo
                </Button>
                {applicationData.resume && (
                  <p className="text-sm text-green-600 mt-2">
                    ✓ {applicationData.resume.name}
                  </p>
                )}
              </div>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowApplicationModal(false)}>
              Cancelar
            </Button>
            <Button onClick={submitApplication}>
              <Send className="h-4 w-4 mr-2" />
              Enviar Candidatura
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}