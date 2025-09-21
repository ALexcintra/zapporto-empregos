'use client'

import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Briefcase, Plus, Search, Filter, Eye, Users, Calendar, 
  Edit3, Trash2, MapPin, DollarSign, Clock, MoreVertical, X
} from 'lucide-react'
import Header from '@/components/layout/Header'

interface Job {
  id: string
  title: string
  description: string
  requirements: string
  location: string
  workType: 'REMOTE' | 'ONSITE' | 'HYBRID'
  salary?: string
  experienceLevel: 'ENTRY' | 'JUNIOR' | 'MID' | 'SENIOR' | 'EXECUTIVE'
  isActive: boolean
  isFeatured: boolean
  views: number
  createdAt: string
  updatedAt: string
  applications: number
  newApplications: number
}

interface NewJobForm {
  title: string
  description: string
  requirements: string
  location: string
  workType: 'REMOTE' | 'ONSITE' | 'HYBRID'
  salary: string
  experienceLevel: 'ENTRY' | 'JUNIOR' | 'MID' | 'SENIOR' | 'EXECUTIVE'
  category: string
  skills: string
  benefits: string
}

export default function CompanyJobsPage() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive'>('all')
  const [sortBy, setSortBy] = useState<'recent' | 'applications' | 'views'>('recent')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [isCreating, setIsCreating] = useState(false)
  const [newJobForm, setNewJobForm] = useState<NewJobForm>({
    title: '',
    description: '',
    requirements: '',
    location: '',
    workType: 'ONSITE',
    salary: '',
    experienceLevel: 'MID',
    category: '',
    skills: '',
    benefits: ''
  })

  const loadJobs = useCallback(async () => {
    try {
      setLoading(true)
      
      // Buscar vagas reais da API
      const params = new URLSearchParams({
        status: filterStatus,
        page: '1',
        limit: '50'
      })
      
      if (searchTerm) {
        params.append('search', searchTerm)
      }
      
      // TODO: Obter companyId real da sessão
      const companyId = 'company-id-placeholder' // Será obtido da sessão
      params.append('companyId', companyId)
      
      const response = await fetch(`/api/jobs?${params}`)
      const data = await response.json()
      
      if (data.success) {
        setJobs(data.data.jobs)
      } else {
        console.error('Erro ao carregar vagas:', data.error)
        // Manter dados mock como fallback
        const mockJobs: Job[] = [
          {
            id: '1',
            title: 'Desenvolvedor React Sênior',
            description: 'Desenvolvimento de interfaces modernas com React e TypeScript. Experiência com Next.js e ferramentas modernas.',
            requirements: 'React, TypeScript, Next.js, 5+ anos experiência',
            location: 'Porto Seguro, BA',
            workType: 'HYBRID',
            salary: 'R$ 8.000 - R$ 12.000',
            experienceLevel: 'SENIOR',
            isActive: true,
            isFeatured: true,
            views: 245,
            createdAt: '2024-01-10',
            updatedAt: '2024-01-15',
            applications: 28,
            newApplications: 5
          },
          {
            id: '2', 
            title: 'Designer UX/UI',
            description: 'Criação de interfaces intuitivas e experiências memoráveis. Trabalho em equipe multidisciplinar.',
            requirements: 'Figma, Adobe Creative Suite, portfolio',
            location: 'Remote',
            workType: 'REMOTE',
            salary: 'R$ 5.000 - R$ 8.000',
            experienceLevel: 'SENIOR',
            isActive: true,
            isFeatured: false,
            views: 189,
            createdAt: '2024-01-08',
            updatedAt: '2024-01-12',
            applications: 15,
            newApplications: 2
          },
          {
            id: '3',
            title: 'Analista de Marketing Digital',
            description: 'Gestão de campanhas digitais e análise de métricas. Experiência em Google Ads e Facebook Ads.',
            requirements: 'Marketing Digital, Google Analytics, SEO',
            location: 'Salvador, BA',
            workType: 'ONSITE',
            salary: 'R$ 4.000 - R$ 6.000',
            experienceLevel: 'SENIOR',
            isActive: false,
            isFeatured: false,
            views: 156,
            createdAt: '2024-01-05',
            updatedAt: '2024-01-10',
            applications: 22,
            newApplications: 0
          }
        ]
        setJobs(mockJobs)
      }
    } catch (error) {
      console.error('Erro ao carregar vagas:', error)
      // Manter dados mock como fallback em caso de erro
      const mockJobs: Job[] = [
        {
          id: '1',
          title: 'Desenvolvedor React Sênior',
          description: 'Desenvolvimento de interfaces modernas com React e TypeScript.',
          requirements: 'React, TypeScript, Next.js, 5+ anos',
          location: 'Porto Seguro, BA',
          workType: 'HYBRID',
          salary: 'R$ 8.000 - R$ 12.000',
          experienceLevel: 'SENIOR',
          isActive: true,
          isFeatured: true,
          views: 245,
          createdAt: '2024-01-10',
          updatedAt: '2024-01-15',
          applications: 28,
          newApplications: 5
        }
      ]
      setJobs(mockJobs)
    } finally {
      setLoading(false)
    }
  }, [filterStatus, sortBy, searchTerm])

  useEffect(() => {
    loadJobs()
  }, [loadJobs])

  const handleCreateJob = async () => {
    if (!newJobForm.title || !newJobForm.description) {
      alert('Título e descrição são obrigatórios')
      return
    }

    try {
      setIsCreating(true)
      
      const response = await fetch('/api/jobs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          title: newJobForm.title,
          description: newJobForm.description,
          requirements: newJobForm.requirements,
          location: newJobForm.location,
          workType: newJobForm.workType,
          salary: newJobForm.salary ? parseFloat(newJobForm.salary) : undefined,
          experienceLevel: newJobForm.experienceLevel,
          category: newJobForm.category,
          skills: newJobForm.skills,
          benefits: newJobForm.benefits
        })
      })

      const data = await response.json()
      
      if (data.success) {
        // Recarregar lista de vagas
        loadJobs()
        // Resetar formulário
        setNewJobForm({
          title: '',
          description: '',
          requirements: '',
          location: '',
          workType: 'ONSITE',
          salary: '',
          experienceLevel: 'MID',
          category: '',
          skills: '',
          benefits: ''
        })
        setShowCreateModal(false)
        alert('Vaga criada com sucesso!')
      } else {
        alert('Erro ao criar vaga: ' + data.error)
      }
    } catch (error) {
      console.error('Erro ao criar vaga:', error)
      alert('Erro ao criar vaga')
    } finally {
      setIsCreating(false)
    }
  }

  const filteredJobs = jobs.filter(job => {
    const matchesSearch = job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         job.description.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesStatus = filterStatus === 'all' || 
                         (filterStatus === 'active' && job.isActive) ||
                         (filterStatus === 'inactive' && !job.isActive)
    
    return matchesSearch && matchesStatus
  })

  const sortedJobs = [...filteredJobs].sort((a, b) => {
    switch (sortBy) {
      case 'applications':
        return b.applications - a.applications
      case 'views':
        return b.views - a.views
      case 'recent':
      default:
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    }
  })

  const activeJobs = jobs.filter(job => job.isActive).length
  const totalApplications = jobs.reduce((sum, job) => sum + job.applications, 0)
  const totalViews = jobs.reduce((sum, job) => sum + job.views, 0)

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        {/* Header */}
        <Header />
        <div className="max-w-7xl mx-auto p-6">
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
      
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Gestão de Vagas</h1>
              <p className="text-gray-600">Gerencie suas vagas e acompanhe candidaturas</p>
            </div>
            <Button 
              onClick={() => setShowCreateModal(true)}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
            >
              <Plus className="w-4 h-4 mr-2" />
              Nova Vaga
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="border-0 shadow-lg bg-gradient-to-r from-blue-500 to-blue-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100">Vagas Ativas</p>
                  <p className="text-3xl font-bold">{activeJobs}</p>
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
                  <p className="text-3xl font-bold">{totalApplications}</p>
                </div>
                <Users className="w-12 h-12 text-green-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-gradient-to-r from-purple-500 to-purple-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-100">Visualizações</p>
                  <p className="text-3xl font-bold">{totalViews}</p>
                </div>
                <Eye className="w-12 h-12 text-purple-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-gradient-to-r from-yellow-500 to-yellow-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-yellow-100">Taxa Conversão</p>
                  <p className="text-3xl font-bold">{((totalApplications/totalViews)*100).toFixed(1)}%</p>
                </div>
                <Calendar className="w-12 h-12 text-yellow-200" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters and Search */}
        <Card className="border-0 shadow-lg">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <Input
                    placeholder="Buscar vagas..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <select 
                value={filterStatus} 
                onChange={(e) => setFilterStatus(e.target.value as any)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent w-48"
              >
                <option value="all">Todas as vagas</option>
                <option value="active">Ativas</option>
                <option value="inactive">Inativas</option>
              </select>
              <select 
                value={sortBy} 
                onChange={(e) => setSortBy(e.target.value as any)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent w-48"
              >
                <option value="recent">Mais recentes</option>
                <option value="applications">Mais candidaturas</option>
                <option value="views">Mais visualizações</option>
              </select>
            </div>
          </CardContent>
        </Card>

        {/* Jobs List */}
        <div className="space-y-4">
          {sortedJobs.length === 0 ? (
            <Card className="border-0 shadow-lg">
              <CardContent className="p-12 text-center">
                <Briefcase className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Nenhuma vaga encontrada</h3>
                <p className="text-gray-600 mb-6">
                  {searchTerm ? 'Tente ajustar os filtros de busca' : 'Crie sua primeira vaga para começar'}
                </p>
                <Button 
                  onClick={() => setShowCreateModal(true)}
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Criar Primeira Vaga
                </Button>
              </CardContent>
            </Card>
          ) : (
            sortedJobs.map((job) => (
              <Card key={job.id} className="border-0 shadow-lg hover:shadow-xl transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-start space-x-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
                          <Briefcase className="w-6 h-6 text-white" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <h3 className="text-lg font-semibold text-gray-900">{job.title}</h3>
                            {job.isFeatured && (
                              <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">
                                Destaque
                              </Badge>
                            )}
                            <Badge className={job.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
                              {job.isActive ? 'Ativa' : 'Inativa'}
                            </Badge>
                            {job.newApplications > 0 && (
                              <Badge className="bg-red-100 text-red-800 border-red-200">
                                {job.newApplications} nova{job.newApplications > 1 ? 's' : ''}
                              </Badge>
                            )}
                          </div>
                          
                          <p className="text-gray-600 mb-3 line-clamp-2">{job.description}</p>
                          
                          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                            <div className="flex items-center">
                              <MapPin className="w-4 h-4 mr-1" />
                              {job.location} • {job.workType === 'REMOTE' ? 'Remoto' : job.workType === 'HYBRID' ? 'Híbrido' : 'Presencial'}
                            </div>
                            {job.salary && (
                              <div className="flex items-center">
                                <DollarSign className="w-4 h-4 mr-1" />
                                {job.salary}
                              </div>
                            )}
                            <div className="flex items-center">
                              <Clock className="w-4 h-4 mr-1" />
                              {new Date(job.createdAt).toLocaleDateString('pt-BR')}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-4 ml-6">
                      <div className="text-center">
                        <p className="text-2xl font-bold text-blue-600">{job.applications}</p>
                        <p className="text-sm text-gray-500">Candidaturas</p>
                      </div>
                      <div className="text-center">
                        <p className="text-2xl font-bold text-green-600">{job.views}</p>
                        <p className="text-sm text-gray-500">Visualizações</p>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Button variant="outline" size="sm">
                          <Eye className="w-4 h-4 mr-1" />
                          Ver
                        </Button>
                        <Button variant="outline" size="sm">
                          <Edit3 className="w-4 h-4 mr-1" />
                          Editar
                        </Button>
                        <Button variant="outline" size="sm">
                          <Users className="w-4 h-4 mr-1" />
                          {job.applications}
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>

      {/* Create Job Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold text-gray-900">Criar Nova Vaga</h3>
                <button 
                  onClick={() => setShowCreateModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>
            
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Basic Information */}
                <div className="space-y-4">
                  <h4 className="font-medium text-gray-900">Informações Básicas</h4>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Título da Vaga *</label>
                    <input
                      type="text"
                      value={newJobForm.title}
                      onChange={(e) => setNewJobForm({...newJobForm, title: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Ex: Desenvolvedor React Sênior"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Categoria</label>
                    <input
                      type="text"
                      value={newJobForm.category}
                      onChange={(e) => setNewJobForm({...newJobForm, category: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Ex: Tecnologia, Marketing, Design"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Localização</label>
                    <input
                      type="text"
                      value={newJobForm.location}
                      onChange={(e) => setNewJobForm({...newJobForm, location: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Ex: Porto Seguro, BA"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Modalidade de Trabalho</label>
                    <select
                      value={newJobForm.workType}
                      onChange={(e) => setNewJobForm({...newJobForm, workType: e.target.value as any})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="ONSITE">Presencial</option>
                      <option value="REMOTE">Remoto</option>
                      <option value="HYBRID">Híbrido</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nível de Experiência</label>
                    <select
                      value={newJobForm.experienceLevel}
                      onChange={(e) => setNewJobForm({...newJobForm, experienceLevel: e.target.value as any})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="ENTRY">Iniciante</option>
                      <option value="JUNIOR">Júnior</option>
                      <option value="MID">Pleno</option>
                      <option value="SENIOR">Sênior</option>
                      <option value="EXECUTIVE">Executivo</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Salário (R$)</label>
                    <input
                      type="number"
                      value={newJobForm.salary}
                      onChange={(e) => setNewJobForm({...newJobForm, salary: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Ex: 5000"
                    />
                  </div>
                </div>
                
                {/* Detailed Information */}
                <div className="space-y-4">
                  <h4 className="font-medium text-gray-900">Descrição Detalhada</h4>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Descrição da Vaga *</label>
                    <textarea
                      value={newJobForm.description}
                      onChange={(e) => setNewJobForm({...newJobForm, description: e.target.value})}
                      rows={4}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Descreva as responsabilidades e atividades da posição..."
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Requisitos</label>
                    <textarea
                      value={newJobForm.requirements}
                      onChange={(e) => setNewJobForm({...newJobForm, requirements: e.target.value})}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Liste os requisitos necessários para a vaga..."
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Habilidades (separadas por vírgula)</label>
                    <input
                      type="text"
                      value={newJobForm.skills}
                      onChange={(e) => setNewJobForm({...newJobForm, skills: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Ex: React, TypeScript, Node.js"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Benefícios</label>
                    <textarea
                      value={newJobForm.benefits}
                      onChange={(e) => setNewJobForm({...newJobForm, benefits: e.target.value})}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Liste os benefícios oferecidos..."
                    />
                  </div>
                </div>
              </div>
            </div>
            
            <div className="p-6 border-t border-gray-200 bg-gray-50 rounded-b-xl">
              <div className="flex items-center justify-end space-x-3">
                <Button 
                  variant="outline"
                  onClick={() => setShowCreateModal(false)}
                  disabled={isCreating}
                >
                  Cancelar
                </Button>
                <Button 
                  onClick={handleCreateJob}
                  disabled={isCreating || !newJobForm.title || !newJobForm.description}
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                >
                  {isCreating ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                      Criando...
                    </>
                  ) : (
                    'Criar Vaga'
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}