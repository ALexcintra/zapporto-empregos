'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { 
  Shield, 
  Lock, 
  Eye, 
  AlertTriangle, 
  User, 
  Building2, 
  Globe, 
  Activity,
  Calendar,
  Search,
  Filter,
  Download,
  RefreshCw,
  Ban,
  CheckCircle,
  XCircle,
  Clock,
  TrendingUp,
  UserX,
  Settings,
  Database,
  Server
} from 'lucide-react'

interface SecurityLog {
  id: string
  timestamp: string
  event: string
  type: 'login' | 'failed_login' | 'logout' | 'password_change' | 'account_created' | 'account_suspended' | 'data_access' | 'admin_action' | 'security_violation'
  user: {
    id: string
    name: string
    email: string
    role: 'candidate' | 'company' | 'admin'
  }
  ip: string
  location: string
  device: string
  severity: 'low' | 'medium' | 'high' | 'critical'
  details: string
  status: 'success' | 'failed' | 'blocked' | 'investigated'
}

interface SecurityMetric {
  title: string
  value: number
  change: number
  icon: React.ComponentType<any>
  color: string
}

export default function AdminSecurityPage() {
  const [logs, setLogs] = useState<SecurityLog[]>([])
  const [filteredLogs, setFilteredLogs] = useState<SecurityLog[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [filterType, setFilterType] = useState('all')
  const [filterSeverity, setFilterSeverity] = useState('all')
  const [dateRange, setDateRange] = useState('7days')
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  // Mock data - Em produção, virá da API
  useEffect(() => {
    loadSecurityLogs()
  }, [])

  const loadSecurityLogs = async () => {
    setLoading(true)
    setTimeout(() => {
      const mockLogs: SecurityLog[] = [
        {
          id: '1',
          timestamp: '2025-01-20T10:30:00Z',
          event: 'Login suspeito detectado',
          type: 'security_violation',
          user: {
            id: 'u1',
            name: 'João Silva',
            email: 'joao@email.com',
            role: 'candidate'
          },
          ip: '192.168.1.100',
          location: 'São Paulo, SP',
          device: 'Chrome 120 - Windows',
          severity: 'high',
          details: 'Múltiplas tentativas de login de diferentes localizações em curto período',
          status: 'investigated'
        },
        {
          id: '2',
          timestamp: '2025-01-20T09:15:00Z',
          event: 'Falha na autenticação',
          type: 'failed_login',
          user: {
            id: 'u2',
            name: 'Maria Santos',
            email: 'maria@email.com',
            role: 'candidate'
          },
          ip: '10.0.0.50',
          location: 'Salvador, BA',
          device: 'Firefox 115 - Android',
          severity: 'medium',
          details: '5 tentativas consecutivas de login com senha incorreta',
          status: 'blocked'
        },
        {
          id: '3',
          timestamp: '2025-01-20T08:45:00Z',
          event: 'Ação administrativa executada',
          type: 'admin_action',
          user: {
            id: 'a1',
            name: 'Admin Sistema',
            email: 'admin@zapporto.com',
            role: 'admin'
          },
          ip: '172.16.0.1',
          location: 'Porto Seguro, BA',
          device: 'Chrome 120 - Windows',
          severity: 'low',
          details: 'Usuário suspenso por violação dos termos de uso',
          status: 'success'
        },
        {
          id: '4',
          timestamp: '2025-01-20T07:20:00Z',
          event: 'Acesso não autorizado a dados',
          type: 'data_access',
          user: {
            id: 'c1',
            name: 'TechCorp Bahia',
            email: 'rh@techcorp.com',
            role: 'company'
          },
          ip: '203.0.113.10',
          location: 'Porto Seguro, BA',
          device: 'Chrome 119 - Windows',
          severity: 'critical',
          details: 'Tentativa de acessar dados de candidatos sem permissão',
          status: 'blocked'
        },
        {
          id: '5',
          timestamp: '2025-01-19T18:30:00Z',
          event: 'Login bem-sucedido',
          type: 'login',
          user: {
            id: 'u3',
            name: 'Carlos Oliveira',
            email: 'carlos@email.com',
            role: 'candidate'
          },
          ip: '198.51.100.20',
          location: 'Salvador, BA',
          device: 'Safari 17 - macOS',
          severity: 'low',
          details: 'Login normal do usuário',
          status: 'success'
        }
      ]

      setLogs(mockLogs)
      setFilteredLogs(mockLogs)
      setLoading(false)
    }, 1000)
  }

  const refreshLogs = async () => {
    setRefreshing(true)
    await loadSecurityLogs()
    setRefreshing(false)
  }

  // Métricas de segurança
  const securityMetrics: SecurityMetric[] = [
    {
      title: 'Tentativas de Login',
      value: 1247,
      change: 12,
      icon: Lock,
      color: 'text-blue-600'
    },
    {
      title: 'Falhas de Login',
      value: 89,
      change: -8,
      icon: XCircle,
      color: 'text-red-600'
    },
    {
      title: 'IPs Bloqueados',
      value: 23,
      change: 5,
      icon: Ban,
      color: 'text-orange-600'
    },
    {
      title: 'Violações Detectadas',
      value: 7,
      change: -2,
      icon: AlertTriangle,
      color: 'text-red-600'
    }
  ]

  // Filtros
  useEffect(() => {
    let filtered = logs

    if (searchTerm) {
      filtered = filtered.filter(log => 
        log.event.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.ip.includes(searchTerm) ||
        log.location.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    if (filterType !== 'all') {
      filtered = filtered.filter(log => log.type === filterType)
    }

    if (filterSeverity !== 'all') {
      filtered = filtered.filter(log => log.severity === filterSeverity)
    }

    setFilteredLogs(filtered)
  }, [logs, searchTerm, filterType, filterSeverity])

  const getTypeIcon = (type: string) => {
    const icons = {
      login: <CheckCircle className="w-4 h-4" />,
      failed_login: <XCircle className="w-4 h-4" />,
      logout: <User className="w-4 h-4" />,
      password_change: <Lock className="w-4 h-4" />,
      account_created: <User className="w-4 h-4" />,
      account_suspended: <UserX className="w-4 h-4" />,
      data_access: <Database className="w-4 h-4" />,
      admin_action: <Settings className="w-4 h-4" />,
      security_violation: <AlertTriangle className="w-4 h-4" />
    }
    return icons[type as keyof typeof icons] || <Activity className="w-4 h-4" />
  }

  const getSeverityBadge = (severity: string) => {
    const variants = {
      low: 'bg-green-100 text-green-800',
      medium: 'bg-yellow-100 text-yellow-800',
      high: 'bg-orange-100 text-orange-800',
      critical: 'bg-red-100 text-red-800'
    }
    const labels = {
      low: 'Baixo',
      medium: 'Médio',
      high: 'Alto',
      critical: 'Crítico'
    }
    return (
      <Badge className={variants[severity as keyof typeof variants]}>
        {labels[severity as keyof typeof labels]}
      </Badge>
    )
  }

  const getStatusBadge = (status: string) => {
    const variants = {
      success: 'bg-green-100 text-green-800',
      failed: 'bg-red-100 text-red-800',
      blocked: 'bg-red-100 text-red-800',
      investigated: 'bg-blue-100 text-blue-800'
    }
    const labels = {
      success: 'Sucesso',
      failed: 'Falhou',
      blocked: 'Bloqueado',
      investigated: 'Investigado'
    }
    return (
      <Badge className={variants[status as keyof typeof variants]}>
        {labels[status as keyof typeof labels]}
      </Badge>
    )
  }

  const getRoleColor = (role: string) => {
    const colors = {
      admin: 'text-purple-600',
      company: 'text-blue-600',
      candidate: 'text-green-600'
    }
    return colors[role as keyof typeof colors] || 'text-gray-600'
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
            Centro de Segurança
          </h1>
          <p className="text-gray-600 mt-2">Monitoramento e logs de segurança da plataforma</p>
        </div>
        
        <div className="flex items-center space-x-3">
          <Button variant="outline" onClick={refreshLogs} disabled={refreshing}>
            <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            {refreshing ? 'Atualizando...' : 'Atualizar'}
          </Button>
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Exportar Logs
          </Button>
          <Button className="bg-gradient-to-r from-red-600 to-orange-600">
            <Shield className="w-4 h-4 mr-2" />
            Configurar Alertas
          </Button>
        </div>
      </div>

      {/* Métricas de Segurança */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {securityMetrics.map((metric, index) => {
          const Icon = metric.icon
          return (
            <Card key={index}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">{metric.title}</p>
                    <p className="text-2xl font-bold">{metric.value.toLocaleString()}</p>
                    <div className="flex items-center mt-1">
                      <TrendingUp className={`w-3 h-3 mr-1 ${metric.change > 0 ? 'text-red-500' : 'text-green-500'}`} />
                      <span className={`text-xs ${metric.change > 0 ? 'text-red-600' : 'text-green-600'}`}>
                        {metric.change > 0 ? '+' : ''}{metric.change}% últimos 7 dias
                      </span>
                    </div>
                  </div>
                  <Icon className={`w-8 h-8 ${metric.color}`} />
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Logs de Segurança */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center">
              <Activity className="w-5 h-5 mr-2" />
              Logs de Segurança
            </CardTitle>
            
            <div className="flex items-center space-x-2">
              {/* Busca */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Buscar logs..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-64"
                />
              </div>
              
              {/* Filtros */}
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="px-3 py-2 border rounded-lg text-sm"
              >
                <option value="all">Todos os Tipos</option>
                <option value="login">Login</option>
                <option value="failed_login">Falha Login</option>
                <option value="security_violation">Violação</option>
                <option value="admin_action">Ação Admin</option>
                <option value="data_access">Acesso Dados</option>
              </select>
              
              <select
                value={filterSeverity}
                onChange={(e) => setFilterSeverity(e.target.value)}
                className="px-3 py-2 border rounded-lg text-sm"
              >
                <option value="all">Todas Severidades</option>
                <option value="low">Baixo</option>
                <option value="medium">Médio</option>
                <option value="high">Alto</option>
                <option value="critical">Crítico</option>
              </select>
              
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="px-3 py-2 border rounded-lg text-sm"
              >
                <option value="24h">Últimas 24h</option>
                <option value="7days">Últimos 7 dias</option>
                <option value="30days">Últimos 30 dias</option>
                <option value="90days">Últimos 90 dias</option>
              </select>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y">
            {filteredLogs.map((log) => (
              <div key={log.id} className="p-4 hover:bg-gray-50 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4 flex-1">
                    {/* Icon & Severity */}
                    <div className="flex items-center space-x-2">
                      <div className={`p-2 rounded-full ${
                        log.severity === 'critical' ? 'bg-red-100' :
                        log.severity === 'high' ? 'bg-orange-100' :
                        log.severity === 'medium' ? 'bg-yellow-100' :
                        'bg-green-100'
                      }`}>
                        {getTypeIcon(log.type)}
                      </div>
                    </div>
                    
                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="font-medium text-gray-900">{log.event}</h3>
                        {getSeverityBadge(log.severity)}
                        {getStatusBadge(log.status)}
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
                        <div>
                          <span className="font-medium">Usuário:</span>{' '}
                          <span className={getRoleColor(log.user.role)}>
                            {log.user.name} ({log.user.email})
                          </span>
                        </div>
                        <div>
                          <span className="font-medium">IP:</span> {log.ip} • {log.location}
                        </div>
                        <div>
                          <span className="font-medium">Device:</span> {log.device}
                        </div>
                      </div>
                      
                      <p className="text-sm text-gray-700 mt-2">{log.details}</p>
                      
                      <div className="flex items-center text-xs text-gray-500 mt-2">
                        <Calendar className="w-3 h-3 mr-1" />
                        {new Date(log.timestamp).toLocaleString('pt-BR')}
                      </div>
                    </div>
                  </div>
                  
                  {/* Actions */}
                  <div className="flex items-center space-x-2">
                    <Button size="sm" variant="outline">
                      <Eye className="w-4 h-4" />
                    </Button>
                    {log.severity === 'critical' || log.severity === 'high' ? (
                      <Button size="sm" variant="outline" className="text-red-600">
                        <Ban className="w-4 h-4" />
                      </Button>
                    ) : null}
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          {filteredLogs.length === 0 && (
            <div className="p-8 text-center">
              <Shield className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="font-medium text-gray-900 mb-2">Nenhum log encontrado</h3>
              <p className="text-sm text-gray-600">
                Ajuste os filtros para ver mais resultados
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Status da Infraestrutura */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Server className="w-5 h-5 mr-2" />
              Status dos Serviços
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { service: 'API Principal', status: 'online', uptime: '99.9%' },
                { service: 'Banco de Dados', status: 'online', uptime: '99.8%' },
                { service: 'Sistema de Email', status: 'online', uptime: '98.5%' },
                { service: 'CDN', status: 'warning', uptime: '97.2%' },
                { service: 'Backup', status: 'online', uptime: '100%' }
              ].map((item, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className={`w-3 h-3 rounded-full ${
                      item.status === 'online' ? 'bg-green-500' :
                      item.status === 'warning' ? 'bg-yellow-500' :
                      'bg-red-500'
                    }`}></div>
                    <span className="font-medium">{item.service}</span>
                  </div>
                  <span className="text-sm text-gray-600">{item.uptime}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Globe className="w-5 h-5 mr-2" />
              Estatísticas de Acesso
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span>Usuários Online</span>
                <span className="font-bold text-green-600">127</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Sessões Ativas</span>
                <span className="font-bold">89</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Picos de Tráfego</span>
                <span className="font-bold">18:30 - 20:00</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Última Atualização</span>
                <span className="text-sm text-gray-600">
                  {new Date().toLocaleTimeString('pt-BR')}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}