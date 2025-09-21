'use client'

import { useEffect, useState } from 'react'
import { 
  Users, 
  Search, 
  Filter, 
  MoreHorizontal, 
  Eye, 
  Edit, 
  Trash2, 
  UserCheck, 
  UserX, 
  Mail,
  Phone,
  Calendar,
  MapPin,
  Building2,
  ChevronLeft,
  ChevronRight,
  Shield,
  ShieldCheck,
  AlertCircle,
  X
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import Header from '@/components/layout/Header'

interface User {
  id: string
  name: string
  email: string
  role: 'CANDIDATE' | 'COMPANY' | 'ADMIN'
  avatar?: string
  createdAt: string
  lastLogin?: string
  candidate?: {
    phone?: string
    city?: string
    profileCompleteness: number
  }
  company?: {
    name: string
    cnpj?: string
    isVerified: boolean
  }
}

interface UsersResponse {
  users: User[]
  pagination: {
    total: number
    pages: number
    current: number
  }
}

export default function AdminUsers() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [roleFilter, setRoleFilter] = useState<string>('')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalUsers, setTotalUsers] = useState(0)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [showUserModal, setShowUserModal] = useState(false)

  const fetchUsers = async (page = 1, search = '', role = '') => {
    try {
      setLoading(true)
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '20'
      })
      
      if (search) params.append('search', search)
      if (role) params.append('role', role)

      const response = await fetch(`/api/admin/users?${params}`)
      const data = await response.json()

      if (data.success) {
        setUsers(data.data.users)
        setTotalPages(data.data.pagination.pages)
        setTotalUsers(data.data.pagination.total)
        setCurrentPage(data.data.pagination.current)
      }
    } catch (error) {
      console.error('Erro ao carregar usuários:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers(currentPage, searchTerm, roleFilter)
  }, [currentPage, searchTerm, roleFilter])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setCurrentPage(1)
    fetchUsers(1, searchTerm, roleFilter)
  }

  const handleUserAction = async (userId: string, action: string) => {
    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ action })
      })

      const data = await response.json()
      
      if (data.success) {
        // Recarregar lista
        fetchUsers(currentPage, searchTerm, roleFilter)
        // Mostrar sucesso
        alert(`Ação "${action}" executada com sucesso!`)
      } else {
        alert(`Erro: ${data.error}`)
      }
    } catch (error) {
      console.error('Erro ao executar ação:', error)
      alert('Erro ao executar ação')
    }
  }

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'ADMIN':
        return 'bg-red-100 text-red-800 border-red-200'
      case 'COMPANY':
        return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'CANDIDATE':
        return 'bg-green-100 text-green-800 border-green-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getRoleName = (role: string) => {
    switch (role) {
      case 'ADMIN':
        return 'Administrador'
      case 'COMPANY':
        return 'Empresa'
      case 'CANDIDATE':
        return 'Candidato'
      default:
        return role
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        {/* Header */}
        <Header />
        <div className="max-w-7xl mx-auto p-6">
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Usuários
                </h1>
                <p className="text-gray-600 mt-2">
                  Total: {totalUsers.toLocaleString('pt-BR')} usuários cadastrados
                </p>
              </div>
            </div>
            
            <div className="flex items-center justify-center min-h-[400px]">
              <div className="text-center">
                <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-gray-600">Carregando usuários...</p>
              </div>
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
      
      <div className="max-w-7xl mx-auto p-6">
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Usuários
              </h1>
              <p className="text-gray-600 mt-2">
                Total: {totalUsers.toLocaleString('pt-BR')} usuários cadastrados
              </p>
            </div>
          </div>

          {/* Filters */}
          <Card>
            <CardContent className="p-6">
              <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <Input
                    type="text"
                    placeholder="Buscar por nome ou email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Todos os tipos</option>
                  <option value="CANDIDATE">Candidatos</option>
                  <option value="COMPANY">Empresas</option>
                  <option value="ADMIN">Administradores</option>
                </select>

                <Button type="submit" className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                  <Search className="w-4 h-4 mr-2" />
                  Buscar
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Users Table */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Users className="w-5 h-5 mr-2" />
                Lista de Usuários
              </CardTitle>
              <CardDescription>
                Gerenciar todos os usuários do sistema
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {loading ? (
                <div className="p-8 text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                  <p className="text-gray-500 mt-4">Carregando usuários...</p>
                </div>
              ) : users.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="text-left py-3 px-6 font-medium text-gray-900">Usuário</th>
                        <th className="text-left py-3 px-6 font-medium text-gray-900">Tipo</th>
                        <th className="text-left py-3 px-6 font-medium text-gray-900">Informações</th>
                        <th className="text-left py-3 px-6 font-medium text-gray-900">Cadastro</th>
                        <th className="text-left py-3 px-6 font-medium text-gray-900">Último Acesso</th>
                        <th className="text-center py-3 px-6 font-medium text-gray-900">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {users.map((user) => (
                        <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                          <td className="py-4 px-6">
                            <div className="flex items-center space-x-3">
                              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                                <span className="text-white font-semibold text-sm">
                                  {user.name.charAt(0).toUpperCase()}
                                </span>
                              </div>
                              <div>
                                <p className="font-semibold text-gray-900">{user.name}</p>
                                <p className="text-sm text-gray-500">{user.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-6">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getRoleColor(user.role)}`}>
                              {user.role === 'ADMIN' && <Shield className="w-3 h-3 mr-1" />}
                              {user.role === 'COMPANY' && <Building2 className="w-3 h-3 mr-1" />}
                              {user.role === 'CANDIDATE' && <Users className="w-3 h-3 mr-1" />}
                              {getRoleName(user.role)}
                            </span>
                          </td>
                          <td className="py-4 px-6">
                            {user.role === 'CANDIDATE' && user.candidate && (
                              <div className="text-sm text-gray-600">
                                {user.candidate.phone && (
                                  <div className="flex items-center mb-1">
                                    <Phone className="w-3 h-3 mr-1" />
                                    {user.candidate.phone}
                                  </div>
                                )}
                                {user.candidate.city && (
                                  <div className="flex items-center">
                                    <MapPin className="w-3 h-3 mr-1" />
                                    {user.candidate.city}
                                  </div>
                                )}
                                <div className="text-xs text-purple-600 mt-1">
                                  Perfil: {user.candidate.profileCompleteness}% completo
                                </div>
                              </div>
                            )}
                            {user.role === 'COMPANY' && user.company && (
                              <div className="text-sm text-gray-600">
                                <div className="font-medium">{user.company.name}</div>
                                {user.company.cnpj && (
                                  <div className="text-xs text-gray-500">{user.company.cnpj}</div>
                                )}
                                {user.company.isVerified && (
                                  <div className="flex items-center text-xs text-green-600 mt-1">
                                    <ShieldCheck className="w-3 h-3 mr-1" />
                                    Verificada
                                  </div>
                                )}
                              </div>
                            )}
                          </td>
                          <td className="py-4 px-6 text-sm text-gray-600">
                            <div className="flex items-center">
                              <Calendar className="w-3 h-3 mr-1" />
                              {formatDate(user.createdAt)}
                            </div>
                          </td>
                          <td className="py-4 px-6 text-sm text-gray-600">
                            {user.lastLogin ? (
                              <div className="flex items-center text-green-600">
                                <div className="w-2 h-2 bg-green-400 rounded-full mr-2"></div>
                                {formatDate(user.lastLogin)}
                              </div>
                            ) : (
                              <div className="flex items-center text-gray-400">
                                <AlertCircle className="w-3 h-3 mr-1" />
                                Nunca acessou
                              </div>
                            )}
                          </td>
                          <td className="py-4 px-6">
                            <div className="flex items-center justify-center space-x-2">
                              <button
                                onClick={() => {
                                  setSelectedUser(user)
                                  setShowUserModal(true)
                                }}
                                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                title="Ver detalhes"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                              
                              <button
                                onClick={() => handleUserAction(user.id, 'verify')}
                                className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                                title="Verificar usuário"
                              >
                                <UserCheck className="w-4 h-4" />
                              </button>
                              
                              <button
                                onClick={() => {
                                  if (confirm('Tem certeza que deseja bloquear este usuário?')) {
                                    handleUserAction(user.id, 'block')
                                  }
                                }}
                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                title="Bloquear usuário"
                              >
                                <UserX className="w-4 h-4" />
                              </button>
                              
                              <button
                                onClick={() => {
                                  if (confirm('Tem certeza que deseja deletar este usuário? Esta ação não pode ser desfeita.')) {
                                    handleUserAction(user.id, 'delete')
                                  }
                                }}
                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                title="Deletar usuário"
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
                  <Users className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">Nenhum usuário encontrado</p>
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

          {/* User Detail Modal */}
          {showUserModal && selectedUser && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                <div className="p-6 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-bold text-gray-900">Detalhes do Usuário</h2>
                    <button
                      onClick={() => setShowUserModal(false)}
                      className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                </div>
                
                <div className="p-6 space-y-6">
                  {/* User Basic Info */}
                  <div className="flex items-center space-x-4">
                    <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                      <span className="text-white font-bold text-xl">
                        {selectedUser.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900">{selectedUser.name}</h3>
                      <p className="text-gray-600">{selectedUser.email}</p>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border mt-2 ${getRoleColor(selectedUser.role)}`}>
                        {getRoleName(selectedUser.role)}
                      </span>
                    </div>
                  </div>

                  {/* Additional Info based on role */}
                  {selectedUser.role === 'CANDIDATE' && selectedUser.candidate && (
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <h4 className="font-semibold text-blue-900 mb-3">Informações do Candidato</h4>
                      <div className="space-y-2 text-sm">
                        {selectedUser.candidate.phone && (
                          <div className="flex items-center">
                            <Phone className="w-4 h-4 mr-2 text-blue-600" />
                            <span>{selectedUser.candidate.phone}</span>
                          </div>
                        )}
                        {selectedUser.candidate.city && (
                          <div className="flex items-center">
                            <MapPin className="w-4 h-4 mr-2 text-blue-600" />
                            <span>{selectedUser.candidate.city}</span>
                          </div>
                        )}
                        <div className="flex items-center">
                          <UserCheck className="w-4 h-4 mr-2 text-blue-600" />
                          <span>Perfil {selectedUser.candidate.profileCompleteness}% completo</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {selectedUser.role === 'COMPANY' && selectedUser.company && (
                    <div className="bg-green-50 p-4 rounded-lg">
                      <h4 className="font-semibold text-green-900 mb-3">Informações da Empresa</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center">
                          <Building2 className="w-4 h-4 mr-2 text-green-600" />
                          <span>{selectedUser.company.name}</span>
                        </div>
                        {selectedUser.company.cnpj && (
                          <div className="flex items-center">
                            <span className="w-4 h-4 mr-2 text-green-600 text-xs">CNPJ:</span>
                            <span>{selectedUser.company.cnpj}</span>
                          </div>
                        )}
                        <div className="flex items-center">
                          {selectedUser.company.isVerified ? (
                            <>
                              <ShieldCheck className="w-4 h-4 mr-2 text-green-600" />
                              <span className="text-green-600">Empresa Verificada</span>
                            </>
                          ) : (
                            <>
                              <AlertCircle className="w-4 h-4 mr-2 text-orange-600" />
                              <span className="text-orange-600">Aguardando Verificação</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Account Info */}
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-gray-900 mb-3">Informações da Conta</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center">
                        <Calendar className="w-4 h-4 mr-2 text-gray-600" />
                        <span>Cadastrado em: {formatDate(selectedUser.createdAt)}</span>
                      </div>
                      {selectedUser.lastLogin ? (
                        <div className="flex items-center">
                          <div className="w-2 h-2 bg-green-400 rounded-full mr-2"></div>
                          <span>Último acesso: {formatDate(selectedUser.lastLogin)}</span>
                        </div>
                      ) : (
                        <div className="flex items-center">
                          <AlertCircle className="w-4 h-4 mr-2 text-gray-400" />
                          <span>Nunca acessou o sistema</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap gap-3 pt-4 border-t border-gray-200">
                    <Button
                      onClick={() => handleUserAction(selectedUser.id, 'verify')}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      <UserCheck className="w-4 h-4 mr-2" />
                      Verificar
                    </Button>
                    
                    <Button
                      variant="outline"
                      onClick={() => window.open(`mailto:${selectedUser.email}`)}
                    >
                      <Mail className="w-4 h-4 mr-2" />
                      Enviar Email
                    </Button>
                    
                    <Button
                      variant="outline"
                      onClick={() => {
                        if (confirm('Tem certeza que deseja bloquear este usuário?')) {
                          handleUserAction(selectedUser.id, 'block')
                          setShowUserModal(false)
                        }
                      }}
                      className="text-red-600 border-red-200 hover:bg-red-50"
                    >
                      <UserX className="w-4 h-4 mr-2" />
                      Bloquear
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}