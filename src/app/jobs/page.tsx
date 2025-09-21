'use client'

import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { useSession, signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Header from '@/components/layout/Header'
import { 
  Search, MapPin, Briefcase, Clock, DollarSign, Eye, Users, 
  Filter, Star, ArrowRight, Building, Award, Calendar, ChevronDown, Send, Upload
} from 'lucide-react'
import { FileUpload } from '@/components/ui/file-upload'

interface Job {
  id: string
  title: string
  description: string
  requirements?: string
  location: string
  workType: 'REMOTE' | 'ONSITE' | 'HYBRID'
  salary?: number
  experienceLevel: 'ENTRY' | 'JUNIOR' | 'MID' | 'SENIOR' | 'EXECUTIVE'
  category?: string
  skills?: string
  benefits?: string
  isFeatured: boolean
  views: number
  applicationsCount: number
  createdAt: string
  company: {
    id: string
    name: string
    logo?: string
    location: string
    rating?: number
    isVerified: boolean
  }
}

interface SearchFilters {
  search: string
  location: string
  workType: string
  experienceLevel: string
  category: string
  salaryMin: string
  salaryMax: string
  sortBy: string
}

export default function JobSearchPage() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [totalCount, setTotalCount] = useState(0)
  const [currentPage, setCurrentPage] = useState(1)
  const [showFilters, setShowFilters] = useState(false)
  const [applicationModal, setApplicationModal] = useState<{ isOpen: boolean; job: Job | null }>({ isOpen: false, job: null })
  const [coverLetter, setCoverLetter] = useState('')
  const [resumeFile, setResumeFile] = useState<File | null>(null)
  const [isApplying, setIsApplying] = useState(false)
  
  const { data: session } = useSession() || {}
  const router = useRouter()
  
  const [filters, setFilters] = useState<SearchFilters>({
    search: '',
    location: '',
    workType: '',
    experienceLevel: '',
    category: '',
    salaryMin: '',
    salaryMax: '',
    sortBy: 'recent'
  })

  const [filterStats, setFilterStats] = useState({
    locations: [],
    categories: [],
    experience: []
  })

  const searchJobs = useCallback(async () => {
    try {
      setLoading(true)
      
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: '12',
        sortBy: filters.sortBy
      })
      
      // Adicionar filtros não vazios
      Object.entries(filters).forEach(([key, value]) => {
        if (value && key !== 'sortBy') {
          params.append(key, value)
        }
      })
      
      const response = await fetch(`/api/jobs/search?${params}`)
      const data = await response.json()
      
      if (data.success) {
        setJobs(data.data.jobs)
        setTotalCount(data.data.pagination.totalCount)
        setFilterStats(data.data.filters)
      } else {
        console.error('Erro ao buscar vagas:', data.error)
        // Fallback para dados mock
        setJobs([
          {
            id: '1',
            title: 'Desenvolvedor React Sênior',
            description: 'Oportunidade incrível para atuar com as mais modernas tecnologias do mercado. Trabalhamos com React, TypeScript, Next.js e muito mais.',
            location: 'Porto Seguro, BA',
            workType: 'HYBRID',
            salary: 12000,
            experienceLevel: 'SENIOR',
            category: 'Tecnologia',
            skills: 'React, TypeScript, Next.js',
            isFeatured: true,
            views: 245,
            applicationsCount: 28,
            createdAt: new Date().toISOString(),
            company: {
              id: 'comp1',
              name: 'TechCorp Solutions',
              location: 'Porto Seguro, BA',
              rating: 4.8,
              isVerified: true
            }
          }
        ])
        setTotalCount(1)
      }
    } catch (error) {
      console.error('Erro ao buscar vagas:', error)
    } finally {
      setLoading(false)
    }
  }, [currentPage, filters])

  useEffect(() => {
    searchJobs()
  }, [searchJobs])

  const handleFilterChange = (key: keyof SearchFilters, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }))
    setCurrentPage(1) // Reset para primeira página
  }

  const handleSearch = () => {
    setCurrentPage(1)
    searchJobs()
  }

  const clearFilters = () => {
    setFilters({
      search: '',
      location: '',
      workType: '',
      experienceLevel: '',
      category: '',
      salaryMin: '',
      salaryMax: '',
      sortBy: 'recent'
    })
    setCurrentPage(1)
    searchJobs()
  }

  const formatSalary = (salary?: number) => {
    if (!salary) return 'Salário a combinar'
    return `R$ ${salary.toLocaleString()}`
  }

  const formatExperienceLevel = (level: string) => {
    const levels = {
      ENTRY: 'Iniciante',
      JUNIOR: 'Júnior',
      MID: 'Pleno',
      SENIOR: 'Sênior',
      EXECUTIVE: 'Executivo'
    }
    return levels[level as keyof typeof levels] || level
  }

  const formatWorkType = (type: string) => {
    const types = {
      REMOTE: 'Remoto',
      ONSITE: 'Presencial',
      HYBRID: 'Híbrido'
    }
    return types[type as keyof typeof types] || type
  }

  const handleApplyToJob = async (job: Job) => {
    if (!session) {
      alert('Faça login para se candidatar a vagas')
      router.push('/auth/login')
      return
    }

    if (session.user.role !== 'CANDIDATE') {
      alert('Apenas candidatos podem se candidatar a vagas')
      return
    }

    setApplicationModal({ isOpen: true, job })
    setCoverLetter('')
    setResumeFile(null)
  }

  const submitApplication = async () => {
    if (!applicationModal.job) return

    try {
      setIsApplying(true)
      
      // Criar FormData para enviar arquivo
      const formData = new FormData()
      if (coverLetter.trim()) {
        formData.append('coverLetter', coverLetter.trim())
      }
      if (resumeFile) {
        formData.append('resume', resumeFile)
      }

      const response = await fetch(`/api/jobs/${applicationModal.job.id}/apply`, {
        method: 'POST',
        body: formData
      })

      const data = await response.json()

      if (data.success) {
        alert('Candidatura enviada com sucesso!')
        setApplicationModal({ isOpen: false, job: null })
        setCoverLetter('')
        setResumeFile(null)
        // Atualizar a página para refletir a candidatura
        searchJobs()
      } else {
        alert(data.error || 'Erro ao enviar candidatura')
      }

    } catch (error) {
      console.error('Erro ao enviar candidatura:', error)
      alert('Erro interno. Tente novamente.')
    } finally {
      setIsApplying(false)
    }
  }

  if (loading && jobs.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        {/* Header */}
        <Header />
        
        {/* Loading */}
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-600">Carregando vagas...</p>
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
      
      {/* Hero Section */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Encontre sua próxima oportunidade
            </h1>
            <p className="text-xl text-gray-600">
              Descubra vagas incríveis em empresas que valorizam seu talento
            </p>
          </div>

          {/* Search Bar */}
          <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="md:col-span-5">
                  <div className="relative">
                    <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <Input
                      placeholder="Cargo, empresa ou palavra-chave..."
                      value={filters.search}
                      onChange={(e) => handleFilterChange('search', e.target.value)}
                      className="pl-10 h-12 text-lg"
                      onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                    />
                  </div>
                </div>
                <div className="md:col-span-4">
                  <div className="relative">
                    <MapPin className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <Input
                      placeholder="Localização..."
                      value={filters.location}
                      onChange={(e) => handleFilterChange('location', e.target.value)}
                      className="pl-10 h-12 text-lg"
                      onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                    />
                  </div>
                </div>
                <div className="md:col-span-3">
                  <div className="flex gap-2">
                    <Button 
                      onClick={handleSearch}
                      className="h-12 px-8 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-lg font-medium flex-1"
                    >
                      Buscar
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setShowFilters(!showFilters)}
                      className="h-12 px-4"
                    >
                      <Filter className="w-5 h-5" />
                    </Button>
                  </div>
                </div>
              </div>

              {/* Advanced Filters */}
              {showFilters && (
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
                    <select
                      value={filters.workType}
                      onChange={(e) => handleFilterChange('workType', e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Modalidade</option>
                      <option value="REMOTE">Remoto</option>
                      <option value="ONSITE">Presencial</option>
                      <option value="HYBRID">Híbrido</option>
                    </select>

                    <select
                      value={filters.experienceLevel}
                      onChange={(e) => handleFilterChange('experienceLevel', e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Experiência</option>
                      <option value="ENTRY">Iniciante</option>
                      <option value="JUNIOR">Júnior</option>
                      <option value="MID">Pleno</option>
                      <option value="SENIOR">Sênior</option>
                      <option value="EXECUTIVE">Executivo</option>
                    </select>

                    <Input
                      placeholder="Categoria"
                      value={filters.category}
                      onChange={(e) => handleFilterChange('category', e.target.value)}
                    />

                    <Input
                      placeholder="Salário mín"
                      type="number"
                      value={filters.salaryMin}
                      onChange={(e) => handleFilterChange('salaryMin', e.target.value)}
                    />

                    <Input
                      placeholder="Salário máx"
                      type="number"
                      value={filters.salaryMax}
                      onChange={(e) => handleFilterChange('salaryMax', e.target.value)}
                    />

                    <Button
                      variant="outline"
                      onClick={clearFilters}
                      className="w-full"
                    >
                      Limpar
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Results Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              {totalCount} vaga{totalCount !== 1 ? 's' : ''} encontrada{totalCount !== 1 ? 's' : ''}
            </h2>
            {filters.search && (
              <p className="text-gray-600">
                Resultados para &quot;{filters.search}&quot;
              </p>
            )}
          </div>
          
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">Ordenar por:</span>
            <select
              value={filters.sortBy}
              onChange={(e) => handleFilterChange('sortBy', e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="recent">Mais recentes</option>
              <option value="relevance">Relevância</option>
              <option value="salary">Maior salário</option>
              <option value="alphabetical">A-Z</option>
            </select>
          </div>
        </div>

        {/* Jobs Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {jobs.map((job) => (
            <Card key={job.id} className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 group cursor-pointer">
              <CardContent className="p-6">
                {/* Company Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
                      <Building className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                        {job.company.name}
                      </h3>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-500">{job.company.location}</span>
                        {job.company.isVerified && (
                          <Award className="w-4 h-4 text-blue-500" />
                        )}
                      </div>
                    </div>
                  </div>
                  {job.isFeatured && (
                    <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">
                      <Star className="w-3 h-3 mr-1" />
                      Destaque
                    </Badge>
                  )}
                </div>

                {/* Job Title */}
                <h4 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-blue-600 transition-colors">
                  {job.title}
                </h4>

                {/* Job Description */}
                <p className="text-gray-600 mb-4 line-clamp-3">
                  {job.description}
                </p>

                {/* Job Details */}
                <div className="space-y-2 mb-4">
                  <div className="flex items-center text-sm text-gray-500">
                    <MapPin className="w-4 h-4 mr-2" />
                    {job.location} • {formatWorkType(job.workType)}
                  </div>
                  <div className="flex items-center text-sm text-gray-500">
                    <Briefcase className="w-4 h-4 mr-2" />
                    {formatExperienceLevel(job.experienceLevel)}
                  </div>
                  <div className="flex items-center text-sm text-gray-500">
                    <DollarSign className="w-4 h-4 mr-2" />
                    {formatSalary(job.salary)}
                  </div>
                </div>

                {/* Skills */}
                {job.skills && (
                  <div className="mb-4">
                    <div className="flex flex-wrap gap-2">
                      {job.skills.split(',').slice(0, 3).map((skill, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {skill.trim()}
                        </Badge>
                      ))}
                      {job.skills.split(',').length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{job.skills.split(',').length - 3}
                        </Badge>
                      )}
                    </div>
                  </div>
                )}

                {/* Footer */}
                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                  <div className="flex items-center space-x-4 text-xs text-gray-500">
                    <div className="flex items-center">
                      <Eye className="w-3 h-3 mr-1" />
                      {job.views}
                    </div>
                    <div className="flex items-center">
                      <Users className="w-3 h-3 mr-1" />
                      {job.applicationsCount}
                    </div>
                    <div className="flex items-center">
                      <Calendar className="w-3 h-3 mr-1" />
                      {new Date(job.createdAt).toLocaleDateString('pt-BR')}
                    </div>
                  </div>

                  <Button
                    size="sm"
                    onClick={() => handleApplyToJob(job)}
                    className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 group-hover:shadow-lg transition-all"
                  >
                    {session?.user?.role === 'CANDIDATE' ? 'Candidatar-se' : 'Ver vaga'}
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* No Results */}
        {jobs.length === 0 && !loading && (
          <div className="text-center py-12">
            <Briefcase className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Nenhuma vaga encontrada
            </h3>
            <p className="text-gray-600 mb-6">
              Tente ajustar os filtros de busca ou procure por outros termos
            </p>
            <Button onClick={clearFilters} variant="outline">
              Limpar filtros
            </Button>
          </div>
        )}

        {/* Pagination */}
        {Math.ceil(totalCount / 12) > 1 && (
          <div className="flex justify-center mt-12">
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              >
                Anterior
              </Button>
              
              <span className="px-4 py-2 text-sm text-gray-600">
                Página {currentPage} de {Math.ceil(totalCount / 12)}
              </span>
              
              <Button
                variant="outline"
                disabled={currentPage >= Math.ceil(totalCount / 12)}
                onClick={() => setCurrentPage(prev => prev + 1)}
              >
                Próxima
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Modal de Candidatura */}
      {applicationModal.isOpen && applicationModal.job && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">
                    Candidatar-se à vaga
                  </h2>
                  <p className="text-gray-600">
                    {applicationModal.job?.title} - {applicationModal.job?.company.name}
                  </p>
                </div>
                <button
                  onClick={() => setApplicationModal({ isOpen: false, job: null })}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="space-y-6">
                {/* Informações da vaga */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-900 mb-2">Detalhes da vaga</h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500">Localização:</span>
                      <p className="font-medium">{applicationModal.job?.location}</p>
                    </div>
                    <div>
                      <span className="text-gray-500">Modalidade:</span>
                      <p className="font-medium">{formatWorkType(applicationModal.job?.workType || 'REMOTE')}</p>
                    </div>
                    <div>
                      <span className="text-gray-500">Nível:</span>
                      <p className="font-medium">{formatExperienceLevel(applicationModal.job?.experienceLevel || 'ENTRY')}</p>
                    </div>
                    <div>
                      <span className="text-gray-500">Salário:</span>
                      <p className="font-medium">{formatSalary(applicationModal.job?.salary)}</p>
                    </div>
                  </div>
                </div>

                {/* Upload de currículo */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Currículo (recomendado)
                  </label>
                  <FileUpload
                    onFileSelect={setResumeFile}
                    accept=".pdf,.doc,.docx"
                    maxSize={5}
                    placeholder="Clique para selecionar ou arraste seu currículo aqui"
                    disabled={isApplying}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Formatos aceitos: PDF, DOC, DOCX (máximo 5MB)
                  </p>
                </div>

                {/* Carta de apresentação */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Carta de apresentação (opcional)
                  </label>
                  <textarea
                    value={coverLetter}
                    onChange={(e) => setCoverLetter(e.target.value)}
                    placeholder="Conte um pouco sobre você, sua experiência e por que gostaria de trabalhar nesta empresa..."
                    rows={6}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                    disabled={isApplying}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Máximo 500 caracteres ({coverLetter.length}/500)
                  </p>
                </div>

                {/* Ações */}
                <div className="flex justify-end space-x-3">
                  <button
                    onClick={() => setApplicationModal({ isOpen: false, job: null })}
                    className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
                    disabled={isApplying}
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={submitApplication}
                    disabled={isApplying || coverLetter.length > 500}
                    className="px-6 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                  >
                    {isApplying ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                        Enviando...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4 mr-2" />
                        Enviar candidatura
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}