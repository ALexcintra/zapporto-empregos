'use client'

'use client'

import { useEffect, useState, useCallback } from 'react'
import { 
  Activity, 
  Users, 
  Building2, 
  Briefcase, 
  UserCheck, 
  Send,
  Eye,
  Calendar,
  Clock,
  Filter,
  Search,
  ChevronLeft,
  ChevronRight,
  RefreshCw
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

interface ActivityItem {
  id: string
  type: string
  title: string
  description: string
  user: string
  timestamp: string
  icon: string
}

interface ActivitiesResponse {
  activities: ActivityItem[]
  count: number
}

export default function AdminActivities() {
  const [activities, setActivities] = useState<ActivityItem[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [typeFilter, setTypeFilter] = useState<string>('')
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [limit] = useState(50)

  const fetchActivities = useCallback(async (page = 1, type = '', search = '') => {
    try {
      setLoading(page === 1)
      const params = new URLSearchParams({
        limit: (limit * page).toString()
      })
      
      if (type) params.append('type', type)
      if (search) params.append('search', search)

      const response = await fetch(`/api/admin/activities?${params}`)
      const data = await response.json()

      if (data.success) {
        setActivities(data.data.activities)
      }
    } catch (error) {
      console.error('Erro ao carregar atividades:', error)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [limit])

  useEffect(() => {
    fetchActivities(currentPage, typeFilter, searchTerm)
  }, [fetchActivities, currentPage, typeFilter, searchTerm])

  const handleRefresh = () => {
    setRefreshing(true)
    fetchActivities(currentPage, typeFilter, searchTerm)
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setCurrentPage(1)
    fetchActivities(1, typeFilter, searchTerm)
  }

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'new_user':
        return Users
      case 'new_job':
        return Briefcase
      case 'new_application':
        return Send
      case 'company_verified':
        return Building2
      case 'profile_updated':
        return UserCheck
      default:
        return Activity
    }
  }

  const getActivityColor = (type: string) => {
    switch (type) {
      case 'new_user':
        return 'bg-blue-100 text-blue-600 border-blue-200'
      case 'new_job':
        return 'bg-purple-100 text-purple-600 border-purple-200'
      case 'new_application':
        return 'bg-green-100 text-green-600 border-green-200'
      case 'company_verified':
        return 'bg-yellow-100 text-yellow-600 border-yellow-200'
      case 'profile_updated':
        return 'bg-indigo-100 text-indigo-600 border-indigo-200'
      default:
        return 'bg-gray-100 text-gray-600 border-gray-200'
    }
  }

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'new_user':
        return 'Novo Usuário'
      case 'new_job':
        return 'Nova Vaga'
      case 'new_application':
        return 'Nova Candidatura'
      case 'company_verified':
        return 'Empresa Verificada'
      case 'profile_updated':
        return 'Perfil Atualizado'
      default:
        return 'Atividade'
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60))
    
    if (diffInMinutes < 1) return 'Agora mesmo'
    if (diffInMinutes < 60) return `${diffInMinutes} min atrás`
    
    const diffInHours = Math.floor(diffInMinutes / 60)
    if (diffInHours < 24) return `${diffInHours}h atrás`
    
    const diffInDays = Math.floor(diffInHours / 24)
    if (diffInDays < 7) return `${diffInDays}d atrás`
    
    return date.toLocaleDateString('pt-BR')
  }

  const groupActivitiesByDate = (activities: ActivityItem[]) => {
    const groups: { [key: string]: ActivityItem[] } = {}
    
    activities.forEach(activity => {
      const date = new Date(activity.timestamp)
      const dateKey = date.toDateString()
      
      if (!groups[dateKey]) {
        groups[dateKey] = []
      }
      groups[dateKey].push(activity)
    })
    
    return groups
  }

  const groupedActivities = groupActivitiesByDate(activities)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
            Atividades do Sistema
          </h1>
          <p className="text-gray-600 mt-2">
            Acompanhe todas as atividades em tempo real
          </p>
        </div>
        <Button 
          onClick={handleRefresh}
          disabled={refreshing}
          className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
        >
          <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
          Atualizar
        </Button>
      </div>

      {/* Activity Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-600 text-sm font-medium">Novos Usuários</p>
                <p className="text-xl font-bold text-blue-900">
                  {activities.filter(a => a.type === 'new_user').length}
                </p>
              </div>
              <Users className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-600 text-sm font-medium">Novas Vagas</p>
                <p className="text-xl font-bold text-purple-900">
                  {activities.filter(a => a.type === 'new_job').length}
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
                <p className="text-green-600 text-sm font-medium">Candidaturas</p>
                <p className="text-xl font-bold text-green-900">
                  {activities.filter(a => a.type === 'new_application').length}
                </p>
              </div>
              <Send className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-orange-600 text-sm font-medium">Total</p>
                <p className="text-xl font-bold text-orange-900">{activities.length}</p>
              </div>
              <Activity className="w-8 h-8 text-orange-600" />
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
                placeholder="Buscar nas atividades..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="">Todos os tipos</option>
              <option value="new_user">Novos Usuários</option>
              <option value="new_job">Novas Vagas</option>
              <option value="new_application">Candidaturas</option>
              <option value="company_verified">Empresas Verificadas</option>
              <option value="profile_updated">Perfis Atualizados</option>
            </select>

            <Button type="submit" className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700">
              <Search className="w-4 h-4 mr-2" />
              Filtrar
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Activities Timeline */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Activity className="w-5 h-5 mr-2" />
            Timeline de Atividades
          </CardTitle>
          <CardDescription>
            Histórico completo de todas as atividades do sistema
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-8 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto"></div>
              <p className="text-gray-500 mt-4">Carregando atividades...</p>
            </div>
          ) : activities.length > 0 ? (
            <div className="max-h-[800px] overflow-y-auto">
              {Object.entries(groupedActivities).map(([dateKey, dayActivities]) => {
                const date = new Date(dateKey)
                const isToday = date.toDateString() === new Date().toDateString()
                const isYesterday = date.toDateString() === new Date(Date.now() - 86400000).toDateString()
                
                let dateLabel = date.toLocaleDateString('pt-BR', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })
                
                if (isToday) dateLabel = 'Hoje'
                else if (isYesterday) dateLabel = 'Ontem'
                
                return (
                  <div key={dateKey} className="border-b border-gray-100 last:border-b-0">
                    {/* Date Header */}
                    <div className="sticky top-0 bg-gray-50 px-6 py-3 border-b border-gray-200">
                      <div className="flex items-center space-x-2">
                        <Calendar className="w-4 h-4 text-gray-500" />
                        <h3 className="font-medium text-gray-900 capitalize">{dateLabel}</h3>
                        <span className="text-sm text-gray-500">({dayActivities.length} atividades)</span>
                      </div>
                    </div>
                    
                    {/* Activities for this date */}
                    <div className="space-y-0">
                      {dayActivities.map((activity, index) => {
                        const Icon = getActivityIcon(activity.type)
                        const isLast = index === dayActivities.length - 1
                        
                        return (
                          <div key={activity.id} className="relative flex items-start space-x-4 p-6 hover:bg-gray-50 transition-colors">
                            {/* Timeline line */}
                            {!isLast && (
                              <div className="absolute left-8 top-16 w-0.5 h-full bg-gray-200"></div>
                            )}
                            
                            {/* Icon */}
                            <div className={`relative z-10 p-2 rounded-full border-2 ${getActivityColor(activity.type)}`}>
                              <Icon className="w-4 h-4" />
                            </div>
                            
                            {/* Content */}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <div className="flex items-center space-x-2 mb-1">
                                    <h4 className="text-sm font-semibold text-gray-900">{activity.title}</h4>
                                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${getActivityColor(activity.type)}`}>
                                      {getTypeLabel(activity.type)}
                                    </span>
                                  </div>
                                  <p className="text-sm text-gray-600 mb-2">{activity.description}</p>
                                  <div className="flex items-center space-x-4 text-xs text-gray-500">
                                    <span className="flex items-center">
                                      <Users className="w-3 h-3 mr-1" />
                                      {activity.user}
                                    </span>
                                    <span className="flex items-center">
                                      <Clock className="w-3 h-3 mr-1" />
                                      {formatDate(activity.timestamp)}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="p-8 text-center">
              <Activity className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">Nenhuma atividade encontrada</p>
              <p className="text-sm text-gray-400 mt-2">
                Tente ajustar os filtros ou aguarde novas atividades
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Load More */}
      {activities.length >= limit && (
        <Card>
          <CardContent className="p-4 text-center">
            <Button
              variant="outline"
              onClick={() => {
                setCurrentPage(currentPage + 1)
                fetchActivities(currentPage + 1, typeFilter, searchTerm)
              }}
              disabled={loading}
              className="w-full"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  Carregando...
                </>
              ) : (
                <>
                  <ChevronRight className="w-4 h-4 mr-2" />
                  Carregar Mais Atividades
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}