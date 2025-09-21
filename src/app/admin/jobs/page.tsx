'use client'

import { useEffect, useState } from 'react'
import { 
  Briefcase, 
  Search, 
  Eye, 
  Trash2, 
  Calendar,
  MapPin,
  Building2,
  Users,
  DollarSign,
  CheckCircle,
  XCircle,
  ChevronLeft,
  ChevronRight,
  X
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

interface Job {
  id: string
  title: string
  description: string
  salary?: number
  salaryType?: string
  workType: string
  location?: string
  isRemote: boolean
  category?: string
  experienceLevel: string
  isActive: boolean
  isFeatured: boolean
  views: number
  applications: number
  expiresAt?: string
  createdAt: string
  company: {
    id: string
    name: string
    user: {
      name: string
      email: string
    }
    isVerified: boolean
  }
}

export default function AdminJobs() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalJobs, setTotalJobs] = useState(0)
  const [selectedJob, setSelectedJob] = useState<Job | null>(null)
  const [showJobModal, setShowJobModal] = useState(false)

  const fetchJobs = async (page = 1, search = '', status = '') => {
    try {
      setLoading(true)
      // Mock data for now since we don't have the API yet
      const mockJobs: Job[] = [
        {
          id: '1',
          title: 'Desenvolvedor Frontend React',
          description: 'Vaga para desenvolvedor React com experiência em TypeScript',
          salary: 5000,
          salaryType: 'MONTHLY',
          workType: 'REMOTE',
          location: 'Porto Seguro',
          isRemote: true,
          category: 'Tecnologia',
          experienceLevel: 'MID',
          isActive: true,
          isFeatured: false,
          views: 150,
          applications: 25,
          createdAt: new Date().toISOString(),
          company: {
            id: '1',
            name: 'Tech Company',
            user: {
              name: 'Tech Company',
              email: 'tech@company.com'
            },
            isVerified: true
          }
        }
      ]
      
      setJobs(mockJobs)
      setTotalJobs(mockJobs.length)
      setTotalPages(1)
    } catch (error) {
      console.error('Erro ao carregar vagas:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchJobs(currentPage, searchTerm, statusFilter)
  }, [currentPage, searchTerm, statusFilter])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setCurrentPage(1)
    fetchJobs(1, searchTerm, statusFilter)
  }

  const getWorkTypeLabel = (workType: string) => {
    switch (workType) {
      case 'REMOTE': return 'Remoto'
      case 'HYBRID': return 'Híbrido'
      case 'ONSITE': return 'Presencial'
      default: return workType
    }
  }

  const getExperienceLevelLabel = (level: string) => {
    switch (level) {
      case 'ENTRY': return 'Iniciante'
      case 'JUNIOR': return 'Júnior'
      case 'MID': return 'Pleno'
      case 'SENIOR': return 'Sênior'
      case 'EXECUTIVE': return 'Executivo'
      default: return level
    }
  }

  const formatSalary = (salary?: number, salaryType?: string) => {
    if (!salary) return 'A combinar'
    
    const formatted = new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(salary)

    return salaryType === 'MONTHLY' ? `${formatted}/mês` : formatted
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR')
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
            Gerenciamento de Vagas
          </h1>
          <p className="text-gray-600 mt-2">
            Total: {totalJobs.toLocaleString('pt-BR')} vagas cadastradas
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-600 text-sm font-medium">Vagas Ativas</p>
                <p className="text-xl font-bold text-purple-900">
                  {jobs.filter(j => j.isActive).length}
                </p>
              </div>
              <Briefcase className="w-8 h-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-600 text-sm font-medium">Vagas Remotas</p>
                <p className="text-xl font-bold text-green-900">
                  {jobs.filter(j => j.isRemote || j.workType === 'REMOTE').length}
                </p>
              </div>
              <MapPin className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-600 text-sm font-medium">Total Candidaturas</p>
                <p className="text-xl font-bold text-blue-900">
                  {jobs.reduce((acc, job) => acc + job.applications, 0)}
                </p>
              </div>
              <Users className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-orange-600 text-sm font-medium">Vagas em Destaque</p>
                <p className="text-xl font-bold text-orange-900">
                  {jobs.filter(j => j.isFeatured).length}
                </p>
              </div>
              <CheckCircle className="w-8 h-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-6">
          <form onSubmit={handleSearch} className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                type="text"
                placeholder="Buscar por título da vaga ou empresa..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="">Todos os status</option>
              <option value="active">Ativas</option>
              <option value="inactive">Inativas</option>
              <option value="featured">Em destaque</option>
            </select>

            <Button type="submit" className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700">
              <Search className="w-4 h-4 mr-2" />
              Buscar
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Jobs Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Briefcase className="w-5 h-5 mr-2" />
            Lista de Vagas
          </CardTitle>
          <CardDescription>
            Gerenciar todas as vagas do sistema
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-8 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto"></div>
              <p className="text-gray-500 mt-4">Carregando vagas...</p>
            </div>
          ) : jobs.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="text-left py-3 px-6 font-medium text-gray-900">Vaga</th>
                    <th className="text-left py-3 px-6 font-medium text-gray-900">Empresa</th>
                    <th className="text-left py-3 px-6 font-medium text-gray-900">Detalhes</th>
                    <th className="text-left py-3 px-6 font-medium text-gray-900">Status</th>
                    <th className="text-left py-3 px-6 font-medium text-gray-900">Métricas</th>
                    <th className="text-center py-3 px-6 font-medium text-gray-900">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {jobs.map((job) => (
                    <tr key={job.id} className="hover:bg-gray-50 transition-colors">
                      <td className="py-4 px-6">
                        <div className="space-y-1">
                          <p className="font-semibold text-gray-900 truncate max-w-sm">
                            {job.title}
                          </p>
                          <div className="flex items-center space-x-2 text-sm text-gray-600">
                            <MapPin className="w-3 h-3" />
                            <span>{getWorkTypeLabel(job.workType)}</span>
                            {job.location && (
                              <>
                                <span>•</span>
                                <span>{job.location}</span>
                              </>
                            )}
                          </div>
                          <div className="text-sm text-gray-500">
                            <span className="bg-gray-100 px-2 py-1 rounded text-xs">
                              {getExperienceLevelLabel(job.experienceLevel)}
                            </span>
                            {job.category && (
                              <span className="ml-2 bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs">
                                {job.category}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      
                      <td className="py-4 px-6">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-blue-500 rounded-full flex items-center justify-center">
                            <span className="text-white font-semibold text-xs">
                              {job.company.name.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{job.company.name}</p>
                            <p className="text-sm text-gray-500">{job.company.user.email}</p>
                            {job.company.isVerified && (
                              <span className="inline-flex items-center text-xs text-green-600">
                                <CheckCircle className="w-3 h-3 mr-1" />
                                Verificada
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-6">
                        <div className="space-y-1 text-sm">
                          <div className="flex items-center text-gray-600">
                            <DollarSign className="w-3 h-3 mr-1" />
                            {formatSalary(job.salary, job.salaryType)}
                          </div>
                          <div className="flex items-center text-gray-600">
                            <Calendar className="w-3 h-3 mr-1" />
                            {formatDate(job.createdAt)}
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-6">
                        <div className="space-y-1">
                          {job.isActive ? (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 border border-green-200">
                              <CheckCircle className="w-3 h-3 mr-1" />
                              Ativa
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 border border-red-200">
                              <XCircle className="w-3 h-3 mr-1" />
                              Inativa
                            </span>
                          )}
                          
                          {job.isFeatured && (
                            <div>
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 border border-yellow-200">
                                ⭐ Destaque
                              </span>
                            </div>
                          )}
                        </div>
                      </td>

                      <td className="py-4 px-6">
                        <div className="space-y-1 text-sm">
                          <div className="flex items-center text-gray-600">
                            <Eye className="w-3 h-3 mr-1" />
                            {job.views.toLocaleString()} visualizações
                          </div>
                          <div className="flex items-center text-gray-600">
                            <Users className="w-3 h-3 mr-1" />
                            {job.applications} candidaturas
                          </div>
                          {job.applications > 0 && job.views > 0 && (
                            <div className="text-xs text-purple-600">
                              Taxa: {((job.applications / job.views) * 100).toFixed(1)}%
                            </div>
                          )}
                        </div>
                      </td>

                      <td className="py-4 px-6">
                        <div className="flex items-center justify-center space-x-2">
                          <button
                            onClick={() => {
                              setSelectedJob(job)
                              setShowJobModal(true)
                            }}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Ver detalhes"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          
                          <button
                            className={`p-2 rounded-lg transition-colors ${
                              job.isActive 
                                ? 'text-red-600 hover:bg-red-50' 
                                : 'text-green-600 hover:bg-green-50'
                            }`}
                            title={job.isActive ? 'Desativar vaga' : 'Ativar vaga'}
                          >
                            {job.isActive ? <XCircle className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
                          </button>
                          
                          <button
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Deletar vaga"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-8 text-center">
              <Briefcase className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">Nenhuma vaga encontrada</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Job Detail Modal */}
      {showJobModal && selectedJob && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900">Detalhes da Vaga</h2>
                <button
                  onClick={() => setShowJobModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            
            <div className="p-6 space-y-6">
              <div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">{selectedJob.title}</h3>
                <div className="flex items-center space-x-4 text-sm text-gray-600">
                  <span className="flex items-center">
                    <Building2 className="w-4 h-4 mr-1" />
                    {selectedJob.company.name}
                  </span>
                  <span className="flex items-center">
                    <MapPin className="w-4 h-4 mr-1" />
                    {getWorkTypeLabel(selectedJob.workType)}
                  </span>
                  <span className="flex items-center">
                    <DollarSign className="w-4 h-4 mr-1" />
                    {formatSalary(selectedJob.salary, selectedJob.salaryType)}
                  </span>
                </div>
              </div>

              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-semibold text-blue-900 mb-3">Descrição</h4>
                <p className="text-sm text-gray-700 whitespace-pre-wrap">
                  {selectedJob.description}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-green-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-green-900 mb-3">Métricas</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-green-600">Visualizações:</span>
                      <span className="font-semibold">{selectedJob.views.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-green-600">Candidaturas:</span>
                      <span className="font-semibold">{selectedJob.applications}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-gray-900 mb-3">Status</h4>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Ativa:</span>
                      {selectedJob.isActive ? (
                        <span className="flex items-center text-green-600">
                          <CheckCircle className="w-4 h-4 mr-1" />
                          Sim
                        </span>
                      ) : (
                        <span className="flex items-center text-red-600">
                          <XCircle className="w-4 h-4 mr-1" />
                          Não
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}