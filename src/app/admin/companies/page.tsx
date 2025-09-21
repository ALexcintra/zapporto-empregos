'use client'

import { useEffect, useState } from 'react'
import { 
  Building2, 
  Search, 
  Eye, 
  UserCheck, 
  UserX, 
  Mail,
  Phone,
  Calendar,
  MapPin,
  Globe,
  Users,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  AlertCircle,
  X,
  Star,
  TrendingUp
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

interface Company {
  id: string
  name: string
  email: string
  description?: string
  industry?: string
  size?: string
  website?: string
  logo?: string
  address?: string
  city?: string
  cnpj?: string
  isVerified: boolean
  isPublic: boolean
  rating: number
  totalRatings: number
  totalJobs: number
  totalHires: number
  createdAt: string
  lastLogin?: string
}

interface CompaniesResponse {
  companies: Company[]
  pagination: {
    total: number
    pages: number
    current: number
  }
}

export default function AdminCompanies() {
  const [companies, setCompanies] = useState<Company[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [verifiedFilter, setVerifiedFilter] = useState<string>('')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalCompanies, setTotalCompanies] = useState(0)
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null)
  const [showCompanyModal, setShowCompanyModal] = useState(false)

  const fetchCompanies = async (page = 1, search = '', verified = '') => {
    try {
      setLoading(true)
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '20'
      })
      
      if (search) params.append('search', search)
      if (verified) params.append('verified', verified)

      const response = await fetch(`/api/admin/companies?${params}`)
      const data = await response.json()

      if (data.success) {
        setCompanies(data.data.companies)
        setTotalPages(data.data.pagination.pages)
        setTotalCompanies(data.data.pagination.total)
        setCurrentPage(data.data.pagination.current)
      }
    } catch (error) {
      console.error('Erro ao carregar empresas:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCompanies(currentPage, searchTerm, verifiedFilter)
  }, [currentPage, searchTerm, verifiedFilter])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setCurrentPage(1)
    fetchCompanies(1, searchTerm, verifiedFilter)
  }

  const handleCompanyAction = async (companyId: string, action: string) => {
    try {
      const response = await fetch(`/api/admin/companies/${companyId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ action })
      })

      const data = await response.json()
      
      if (data.success) {
        fetchCompanies(currentPage, searchTerm, verifiedFilter)
        alert(`Ação "${action}" executada com sucesso!`)
      } else {
        alert(`Erro: ${data.error}`)
      }
    } catch (error) {
      console.error('Erro ao executar ação:', error)
      alert('Erro ao executar ação')
    }
  }

  const getCompanySizeLabel = (size?: string) => {
    switch (size) {
      case 'MICRO':
        return 'Micro (até 9 funcionários)'
      case 'SMALL':
        return 'Pequena (10-49 funcionários)'
      case 'MEDIUM':
        return 'Média (50-249 funcionários)'
      case 'LARGE':
        return 'Grande (250+ funcionários)'
      default:
        return 'Não informado'
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR')
  }

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${
          i < Math.floor(rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'
        }`}
      />
    ))
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
            Gerenciamento de Empresas
          </h1>
          <p className="text-gray-600 mt-2">
            Total: {totalCompanies.toLocaleString('pt-BR')} empresas cadastradas
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-600 text-sm font-medium">Empresas Ativas</p>
                <p className="text-xl font-bold text-green-900">{totalCompanies}</p>
              </div>
              <Building2 className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-600 text-sm font-medium">Verificadas</p>
                <p className="text-xl font-bold text-blue-900">
                  {companies.filter(c => c.isVerified).length}
                </p>
              </div>
              <ShieldCheck className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-600 text-sm font-medium">Com Vagas Ativas</p>
                <p className="text-xl font-bold text-purple-900">
                  {companies.filter(c => c.totalJobs > 0).length}
                </p>
              </div>
              <Briefcase className="w-8 h-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-orange-600 text-sm font-medium">Avaliação Média</p>
                <p className="text-xl font-bold text-orange-900">
                  {companies.length > 0 
                    ? (companies.reduce((acc, c) => acc + c.rating, 0) / companies.length).toFixed(1)
                    : '0.0'
                  }
                </p>
              </div>
              <Star className="w-8 h-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-6">
          <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                type="text"
                placeholder="Buscar por nome da empresa..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <select
              value={verifiedFilter}
              onChange={(e) => setVerifiedFilter(e.target.value)}
              className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="">Todas as empresas</option>
              <option value="true">Apenas verificadas</option>
              <option value="false">Não verificadas</option>
            </select>

            <Button type="submit" className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700">
              <Search className="w-4 h-4 mr-2" />
              Buscar
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Companies Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Building2 className="w-5 h-5 mr-2" />
            Lista de Empresas
          </CardTitle>
          <CardDescription>
            Gerenciar todas as empresas do sistema
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-8 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto"></div>
              <p className="text-gray-500 mt-4">Carregando empresas...</p>
            </div>
          ) : companies.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="text-left py-3 px-6 font-medium text-gray-900">Empresa</th>
                    <th className="text-left py-3 px-6 font-medium text-gray-900">Status</th>
                    <th className="text-left py-3 px-6 font-medium text-gray-900">Informações</th>
                    <th className="text-left py-3 px-6 font-medium text-gray-900">Métricas</th>
                    <th className="text-left py-3 px-6 font-medium text-gray-900">Cadastro</th>
                    <th className="text-center py-3 px-6 font-medium text-gray-900">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {companies.map((company) => (
                    <tr key={company.id} className="hover:bg-gray-50 transition-colors">
                      <td className="py-4 px-6">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-blue-500 rounded-full flex items-center justify-center">
                            <span className="text-white font-semibold text-sm">
                              {company.name.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900">{company.name}</p>
                            <p className="text-sm text-gray-500">{company.email}</p>
                            {company.industry && (
                              <p className="text-xs text-blue-600">{company.industry}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="space-y-1">
                          {company.isVerified ? (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 border border-green-200">
                              <ShieldCheck className="w-3 h-3 mr-1" />
                              Verificada
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800 border border-orange-200">
                              <AlertCircle className="w-3 h-3 mr-1" />
                              Não Verificada
                            </span>
                          )}
                          {company.isPublic && (
                            <div className="text-xs text-green-600">Perfil Público</div>
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="text-sm text-gray-600 space-y-1">
                          {company.city && (
                            <div className="flex items-center">
                              <MapPin className="w-3 h-3 mr-1" />
                              {company.city}
                            </div>
                          )}
                          {company.website && (
                            <div className="flex items-center">
                              <Globe className="w-3 h-3 mr-1" />
                              <a 
                                href={company.website} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="text-blue-600 hover:underline truncate max-w-32"
                              >
                                {company.website.replace('https://', '').replace('http://', '')}
                              </a>
                            </div>
                          )}
                          {company.cnpj && (
                            <div className="text-xs text-gray-500">
                              CNPJ: {company.cnpj}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="space-y-2">
                          <div className="flex items-center space-x-1">
                            {renderStars(company.rating)}
                            <span className="text-sm text-gray-600 ml-1">
                              ({company.totalRatings})
                            </span>
                          </div>
                          <div className="text-sm text-gray-600">
                            <div className="flex items-center">
                              <Briefcase className="w-3 h-3 mr-1" />
                              {company.totalJobs} vagas
                            </div>
                            <div className="flex items-center">
                              <Users className="w-3 h-3 mr-1" />
                              {company.totalHires} contratações
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6 text-sm text-gray-600">
                        <div className="flex items-center">
                          <Calendar className="w-3 h-3 mr-1" />
                          {formatDate(company.createdAt)}
                        </div>
                        {company.lastLogin && (
                          <div className="flex items-center text-green-600 text-xs mt-1">
                            <div className="w-2 h-2 bg-green-400 rounded-full mr-2"></div>
                            Ativo
                          </div>
                        )}
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center justify-center space-x-2">
                          <button
                            onClick={() => {
                              setSelectedCompany(company)
                              setShowCompanyModal(true)
                            }}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Ver detalhes"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          
                          <button
                            onClick={() => handleCompanyAction(company.id, 'verify')}
                            className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                            title="Verificar empresa"
                          >
                            <UserCheck className="w-4 h-4" />
                          </button>
                          
                          <button
                            onClick={() => {
                              if (confirm('Tem certeza que deseja bloquear esta empresa?')) {
                                handleCompanyAction(company.id, 'block')
                              }
                            }}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Bloquear empresa"
                          >
                            <UserX className="w-4 h-4" />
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
              <Building2 className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">Nenhuma empresa encontrada</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-600">
                Página {currentPage} de {totalPages}
              </p>
              
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="flex items-center"
                >
                  <ChevronLeft className="w-4 h-4 mr-1" />
                  Anterior
                </Button>
                
                <div className="flex items-center space-x-1">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    const pageNum = i + 1
                    return (
                      <Button
                        key={pageNum}
                        variant={currentPage === pageNum ? "default" : "outline"}
                        size="sm"
                        onClick={() => setCurrentPage(pageNum)}
                        className="w-8 h-8 p-0"
                      >
                        {pageNum}
                      </Button>
                    )
                  })}
                </div>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  className="flex items-center"
                >
                  Próxima
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Company Detail Modal */}
      {showCompanyModal && selectedCompany && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900">Detalhes da Empresa</h2>
                <button
                  onClick={() => setShowCompanyModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            
            <div className="p-6 space-y-6">
              {/* Company Header */}
              <div className="flex items-start space-x-4">
                <div className="w-20 h-20 bg-gradient-to-r from-green-500 to-blue-500 rounded-2xl flex items-center justify-center">
                  <span className="text-white font-bold text-2xl">
                    {selectedCompany.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div className="flex-1">
                  <h3 className="text-2xl font-bold text-gray-900">{selectedCompany.name}</h3>
                  <p className="text-gray-600">{selectedCompany.email}</p>
                  {selectedCompany.industry && (
                    <p className="text-blue-600 font-medium">{selectedCompany.industry}</p>
                  )}
                  <div className="flex items-center space-x-4 mt-2">
                    {selectedCompany.isVerified ? (
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800 border border-green-200">
                        <ShieldCheck className="w-4 h-4 mr-2" />
                        Verificada
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-orange-100 text-orange-800 border border-orange-200">
                        <AlertCircle className="w-4 h-4 mr-2" />
                        Não Verificada
                      </span>
                    )}
                    {selectedCompany.isPublic && (
                      <span className="text-sm text-green-600">Perfil Público</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Company Details Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Basic Info */}
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-blue-900 mb-3">Informações Básicas</h4>
                  <div className="space-y-2 text-sm">
                    {selectedCompany.cnpj && (
                      <div className="flex items-center">
                        <span className="w-20 text-blue-600 font-medium">CNPJ:</span>
                        <span>{selectedCompany.cnpj}</span>
                      </div>
                    )}
                    <div className="flex items-center">
                      <span className="w-20 text-blue-600 font-medium">Tamanho:</span>
                      <span>{getCompanySizeLabel(selectedCompany.size)}</span>
                    </div>
                    {selectedCompany.website && (
                      <div className="flex items-center">
                        <Globe className="w-4 h-4 mr-2 text-blue-600" />
                        <a 
                          href={selectedCompany.website} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline"
                        >
                          {selectedCompany.website}
                        </a>
                      </div>
                    )}
                  </div>
                </div>

                {/* Location */}
                <div className="bg-green-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-green-900 mb-3">Localização</h4>
                  <div className="space-y-2 text-sm">
                    {selectedCompany.city && (
                      <div className="flex items-center">
                        <MapPin className="w-4 h-4 mr-2 text-green-600" />
                        <span>{selectedCompany.city}</span>
                      </div>
                    )}
                    {selectedCompany.address && (
                      <div className="flex items-start">
                        <span className="w-16 text-green-600 font-medium">Endereço:</span>
                        <span>{selectedCompany.address}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Metrics */}
                <div className="bg-purple-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-purple-900 mb-3">Métricas</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-purple-600">Avaliação:</span>
                      <div className="flex items-center">
                        {renderStars(selectedCompany.rating)}
                        <span className="ml-1">({selectedCompany.totalRatings})</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-purple-600">Vagas Publicadas:</span>
                      <span className="font-semibold">{selectedCompany.totalJobs}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-purple-600">Contratações:</span>
                      <span className="font-semibold">{selectedCompany.totalHires}</span>
                    </div>
                  </div>
                </div>

                {/* Account Info */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-gray-900 mb-3">Informações da Conta</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center">
                      <Calendar className="w-4 h-4 mr-2 text-gray-600" />
                      <span>Cadastrada em: {formatDate(selectedCompany.createdAt)}</span>
                    </div>
                    {selectedCompany.lastLogin ? (
                      <div className="flex items-center">
                        <div className="w-2 h-2 bg-green-400 rounded-full mr-2"></div>
                        <span>Último acesso: {formatDate(selectedCompany.lastLogin)}</span>
                      </div>
                    ) : (
                      <div className="flex items-center">
                        <AlertCircle className="w-4 h-4 mr-2 text-gray-400" />
                        <span>Nunca acessou o sistema</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Description */}
              {selectedCompany.description && (
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-gray-900 mb-3">Descrição</h4>
                  <p className="text-sm text-gray-700">{selectedCompany.description}</p>
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-wrap gap-3 pt-4 border-t border-gray-200">
                <Button
                  onClick={() => handleCompanyAction(selectedCompany.id, 'verify')}
                  className="bg-green-600 hover:bg-green-700"
                >
                  <ShieldCheck className="w-4 h-4 mr-2" />
                  Verificar Empresa
                </Button>
                
                <Button
                  variant="outline"
                  onClick={() => window.open(`mailto:${selectedCompany.email}`)}
                >
                  <Mail className="w-4 h-4 mr-2" />
                  Enviar Email
                </Button>
                
                {selectedCompany.website && (
                  <Button
                    variant="outline"
                    onClick={() => window.open(selectedCompany.website, '_blank')}
                  >
                    <Globe className="w-4 h-4 mr-2" />
                    Visitar Site
                  </Button>
                )}
                
                <Button
                  variant="outline"
                  onClick={() => {
                    if (confirm('Tem certeza que deseja bloquear esta empresa?')) {
                      handleCompanyAction(selectedCompany.id, 'block')
                      setShowCompanyModal(false)
                    }
                  }}
                  className="text-red-600 border-red-200 hover:bg-red-50"
                >
                  <UserX className="w-4 h-4 mr-2" />
                  Bloquear Empresa
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}