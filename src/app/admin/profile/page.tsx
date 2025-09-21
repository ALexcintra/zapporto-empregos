'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar, 
  Shield, 
  Key,
  Camera,
  Save,
  Eye,
  EyeOff,
  CheckCircle,
  Clock,
  Activity,
  Settings,
  Bell,
  Lock,
  Smartphone,
  RefreshCw,
  AlertTriangle,
  Download
} from 'lucide-react'

interface AdminProfile {
  id: string
  name: string
  email: string
  phone: string
  avatar?: string
  role: string
  department: string
  location: string
  joinDate: string
  lastLogin: string
  permissions: string[]
  preferences: {
    notifications: {
      email: boolean
      push: boolean
      sms: boolean
    }
    security: {
      twoFactor: boolean
      sessionTimeout: number
      ipRestrictions: string[]
    }
    interface: {
      theme: 'light' | 'dark' | 'auto'
      language: string
      timezone: string
    }
  }
}

interface ActivityLog {
  id: string
  action: string
  timestamp: string
  ip: string
  device: string
}

export default function AdminProfilePage() {
  const [profile, setProfile] = useState<AdminProfile | null>(null)
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [showPasswordForm, setShowPasswordForm] = useState(false)
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [activeTab, setActiveTab] = useState('profile')
  
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })

  // Mock data - Em produção, virá da API
  useEffect(() => {
    setTimeout(() => {
      const mockProfile: AdminProfile = {
        id: 'admin_001',
        name: 'Admin ZapPorto',
        email: 'admin@zapporto.com',
        phone: '+55 (73) 99999-9999',
        role: 'Super Admin',
        department: 'Tecnologia',
        location: 'Porto Seguro, BA',
        joinDate: '2024-01-15T00:00:00Z',
        lastLogin: '2025-01-20T10:30:00Z',
        permissions: [
          'users.read',
          'users.write',
          'users.delete',
          'companies.read',
          'companies.write',
          'companies.delete',
          'jobs.read',
          'jobs.write',
          'jobs.delete',
          'analytics.read',
          'settings.write',
          'security.read',
          'system.admin'
        ],
        preferences: {
          notifications: {
            email: true,
            push: true,
            sms: false
          },
          security: {
            twoFactor: true,
            sessionTimeout: 480,
            ipRestrictions: ['192.168.1.0/24', '10.0.0.0/8']
          },
          interface: {
            theme: 'light',
            language: 'pt-BR',
            timezone: 'America/Sao_Paulo'
          }
        }
      }

      const mockActivityLogs: ActivityLog[] = [
        {
          id: '1',
          action: 'Login realizado',
          timestamp: '2025-01-20T10:30:00Z',
          ip: '192.168.1.100',
          device: 'Chrome 120 - Windows'
        },
        {
          id: '2',
          action: 'Usuário suspenso: joão@email.com',
          timestamp: '2025-01-20T09:15:00Z',
          ip: '192.168.1.100',
          device: 'Chrome 120 - Windows'
        },
        {
          id: '3',
          action: 'Configurações de segurança alteradas',
          timestamp: '2025-01-20T08:45:00Z',
          ip: '192.168.1.100',
          device: 'Chrome 120 - Windows'
        },
        {
          id: '4',
          action: 'Relatório exportado: users_report.csv',
          timestamp: '2025-01-19T16:20:00Z',
          ip: '192.168.1.100',
          device: 'Chrome 120 - Windows'
        },
        {
          id: '5',
          action: 'Login realizado',
          timestamp: '2025-01-19T09:00:00Z',
          ip: '192.168.1.100',
          device: 'Chrome 120 - Windows'
        }
      ]

      setProfile(mockProfile)
      setActivityLogs(mockActivityLogs)
      setLoading(false)
    }, 1000)
  }, [])

  const handleSaveProfile = async () => {
    setSaving(true)
    // Simular API call
    setTimeout(() => {
      setSaving(false)
      alert('Perfil atualizado com sucesso!')
    }, 1500)
  }

  const handleChangePassword = async () => {
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      alert('As senhas não coincidem!')
      return
    }
    
    setSaving(true)
    // Simular API call
    setTimeout(() => {
      setSaving(false)
      setShowPasswordForm(false)
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
      alert('Senha alterada com sucesso!')
    }, 1500)
  }

  const updatePreference = (category: keyof AdminProfile['preferences'], key: string, value: any) => {
    if (!profile) return
    
    setProfile(prev => ({
      ...prev!,
      preferences: {
        ...prev!.preferences,
        [category]: {
          ...prev!.preferences[category],
          [key]: value
        }
      }
    }))
  }

  const tabs = [
    { id: 'profile', name: 'Perfil', icon: User },
    { id: 'security', name: 'Segurança', icon: Shield },
    { id: 'preferences', name: 'Preferências', icon: Settings },
    { id: 'activity', name: 'Atividades', icon: Activity }
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    )
  }

  if (!profile) return null

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
            Meu Perfil
          </h1>
          <p className="text-gray-600 mt-2">Gerenciar informações da conta administrativa</p>
        </div>
        
        <div className="flex items-center space-x-3">
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Exportar Dados
          </Button>
          <Button onClick={handleSaveProfile} disabled={saving} className="bg-gradient-to-r from-purple-600 to-blue-600">
            {saving ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
            {saving ? 'Salvando...' : 'Salvar Alterações'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="lg:col-span-1">
          <Card>
            <CardContent className="p-0">
              <nav className="space-y-1 p-4">
                {tabs.map((tab) => {
                  const Icon = tab.icon
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`w-full flex items-center px-4 py-3 text-left rounded-lg transition-colors ${
                        activeTab === tab.id
                          ? 'bg-purple-50 text-purple-700'
                          : 'text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      <Icon className="w-4 h-4 mr-3" />
                      {tab.name}
                    </button>
                  )
                })}
              </nav>
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <Card className="mt-4">
            <CardHeader>
              <CardTitle className="text-sm">Status da Conta</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Status</span>
                <Badge className="bg-green-100 text-green-800">Ativo</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">2FA</span>
                <Badge className={profile.preferences.security.twoFactor ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                  {profile.preferences.security.twoFactor ? 'Ativado' : 'Desativado'}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Sessão</span>
                <Badge className="bg-blue-100 text-blue-800">Online</Badge>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Content */}
        <div className="lg:col-span-3">
          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Informações Pessoais</CardTitle>
                  <CardDescription>Gerenciar dados da conta administrativa</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Avatar */}
                  <div className="flex items-center space-x-6">
                    <div className="relative">
                      <div className="w-24 h-24 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                        {profile.name.charAt(0).toUpperCase()}
                      </div>
                      <button className="absolute bottom-0 right-0 p-2 bg-white rounded-full shadow-lg border">
                        <Camera className="w-4 h-4" />
                      </button>
                    </div>
                    <div>
                      <h3 className="font-semibold">{profile.name}</h3>
                      <p className="text-gray-600">{profile.role}</p>
                      <p className="text-sm text-gray-500">{profile.department}</p>
                    </div>
                  </div>

                  {/* Form */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium mb-2">Nome Completo</label>
                      <Input
                        value={profile.name}
                        onChange={(e) => setProfile(prev => prev ? { ...prev, name: e.target.value } : null)}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Email</label>
                      <Input
                        type="email"
                        value={profile.email}
                        onChange={(e) => setProfile(prev => prev ? { ...prev, email: e.target.value } : null)}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Telefone</label>
                      <Input
                        value={profile.phone}
                        onChange={(e) => setProfile(prev => prev ? { ...prev, phone: e.target.value } : null)}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Localização</label>
                      <Input
                        value={profile.location}
                        onChange={(e) => setProfile(prev => prev ? { ...prev, location: e.target.value } : null)}
                      />
                    </div>
                  </div>

                  {/* Read-only Info */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t">
                    <div>
                      <label className="block text-sm font-medium mb-2">Cargo</label>
                      <Input value={profile.role} disabled />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Departamento</label>
                      <Input value={profile.department} disabled />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Data de Ingresso</label>
                      <Input value={new Date(profile.joinDate).toLocaleDateString('pt-BR')} disabled />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Último Login</label>
                      <Input value={new Date(profile.lastLogin).toLocaleString('pt-BR')} disabled />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Permissions */}
              <Card>
                <CardHeader>
                  <CardTitle>Permissões</CardTitle>
                  <CardDescription>Permissões administrativas atribuídas</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {profile.permissions.map((permission) => (
                      <Badge key={permission} variant="outline" className="justify-center py-2">
                        {permission}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Security Tab */}
          {activeTab === 'security' && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Segurança da Conta</CardTitle>
                  <CardDescription>Configurações de segurança e autenticação</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Password Change */}
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <h4 className="font-medium">Alterar Senha</h4>
                      <p className="text-sm text-gray-600">Última alteração há 30 dias</p>
                    </div>
                    <Button variant="outline" onClick={() => setShowPasswordForm(!showPasswordForm)}>
                      <Key className="w-4 h-4 mr-2" />
                      Alterar Senha
                    </Button>
                  </div>

                  {showPasswordForm && (
                    <Card>
                      <CardContent className="space-y-4 pt-6">
                        <div>
                          <label className="block text-sm font-medium mb-2">Senha Atual</label>
                          <div className="relative">
                            <Input
                              type={showCurrentPassword ? 'text' : 'password'}
                              value={passwordForm.currentPassword}
                              onChange={(e) => setPasswordForm(prev => ({ ...prev, currentPassword: e.target.value }))}
                            />
                            <button
                              type="button"
                              onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                              className="absolute right-3 top-1/2 transform -translate-y-1/2"
                            >
                              {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                          </div>
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-2">Nova Senha</label>
                          <div className="relative">
                            <Input
                              type={showNewPassword ? 'text' : 'password'}
                              value={passwordForm.newPassword}
                              onChange={(e) => setPasswordForm(prev => ({ ...prev, newPassword: e.target.value }))}
                            />
                            <button
                              type="button"
                              onClick={() => setShowNewPassword(!showNewPassword)}
                              className="absolute right-3 top-1/2 transform -translate-y-1/2"
                            >
                              {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                          </div>
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-2">Confirmar Nova Senha</label>
                          <Input
                            type="password"
                            value={passwordForm.confirmPassword}
                            onChange={(e) => setPasswordForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
                          />
                        </div>
                        <div className="flex space-x-3">
                          <Button onClick={handleChangePassword} disabled={saving}>
                            {saving ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                            Alterar Senha
                          </Button>
                          <Button variant="outline" onClick={() => setShowPasswordForm(false)}>
                            Cancelar
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {/* Two Factor */}
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <h4 className="font-medium">Autenticação de Dois Fatores</h4>
                      <p className="text-sm text-gray-600">
                        {profile.preferences.security.twoFactor ? 'Proteção adicional ativada' : 'Adicione uma camada extra de segurança'}
                      </p>
                    </div>
                    <div className="flex items-center space-x-3">
                      <Badge className={profile.preferences.security.twoFactor ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                        {profile.preferences.security.twoFactor ? 'Ativado' : 'Desativado'}
                      </Badge>
                      <Button 
                        variant="outline"
                        onClick={() => updatePreference('security', 'twoFactor', !profile.preferences.security.twoFactor)}
                      >
                        <Smartphone className="w-4 h-4 mr-2" />
                        {profile.preferences.security.twoFactor ? 'Desativar' : 'Ativar'}
                      </Button>
                    </div>
                  </div>

                  {/* Session Timeout */}
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <h4 className="font-medium mb-3">Timeout de Sessão</h4>
                    <div className="flex items-center space-x-3">
                      <Input
                        type="number"
                        value={profile.preferences.security.sessionTimeout}
                        onChange={(e) => updatePreference('security', 'sessionTimeout', parseInt(e.target.value))}
                        className="w-32"
                      />
                      <span className="text-sm text-gray-600">minutos</span>
                    </div>
                  </div>

                  {/* IP Restrictions */}
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <h4 className="font-medium mb-3">Restrições de IP</h4>
                    <div className="space-y-2">
                      {profile.preferences.security.ipRestrictions.map((ip, index) => (
                        <div key={index} className="flex items-center justify-between p-2 bg-white rounded border">
                          <span className="font-mono text-sm">{ip}</span>
                          <Button size="sm" variant="outline" className="text-red-600">
                            Remover
                          </Button>
                        </div>
                      ))}
                      <Button variant="outline" size="sm">
                        Adicionar IP
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Preferences Tab */}
          {activeTab === 'preferences' && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Notificações</CardTitle>
                  <CardDescription>Configure como você quer receber notificações</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {Object.entries(profile.preferences.notifications).map(([key, value]) => {
                    const labels = {
                      email: 'Email',
                      push: 'Push (Navegador)',
                      sms: 'SMS'
                    }
                    return (
                      <div key={key} className="flex items-center justify-between p-3 border rounded-lg">
                        <span className="font-medium">{labels[key as keyof typeof labels]}</span>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            className="sr-only peer"
                            checked={value}
                            onChange={(e) => updatePreference('notifications', key, e.target.checked)}
                          />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                        </label>
                      </div>
                    )
                  })}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Interface</CardTitle>
                  <CardDescription>Personalize a aparência e comportamento</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Tema</label>
                    <select
                      value={profile.preferences.interface.theme}
                      onChange={(e) => updatePreference('interface', 'theme', e.target.value)}
                      className="w-full px-3 py-2 border rounded-lg"
                    >
                      <option value="light">Claro</option>
                      <option value="dark">Escuro</option>
                      <option value="auto">Automático</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Idioma</label>
                    <select
                      value={profile.preferences.interface.language}
                      onChange={(e) => updatePreference('interface', 'language', e.target.value)}
                      className="w-full px-3 py-2 border rounded-lg"
                    >
                      <option value="pt-BR">Português (Brasil)</option>
                      <option value="en-US">English (US)</option>
                      <option value="es-ES">Español</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Fuso Horário</label>
                    <select
                      value={profile.preferences.interface.timezone}
                      onChange={(e) => updatePreference('interface', 'timezone', e.target.value)}
                      className="w-full px-3 py-2 border rounded-lg"
                    >
                      <option value="America/Sao_Paulo">São Paulo (GMT-3)</option>
                      <option value="America/New_York">Nova York (GMT-5)</option>
                      <option value="Europe/London">Londres (GMT+0)</option>
                    </select>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Activity Tab */}
          {activeTab === 'activity' && (
            <Card>
              <CardHeader>
                <CardTitle>Log de Atividades</CardTitle>
                <CardDescription>Histórico das suas ações administrativas</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {activityLogs.map((log) => (
                    <div key={log.id} className="flex items-center space-x-4 p-4 border rounded-lg">
                      <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                        <Activity className="w-5 h-5 text-purple-600" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium">{log.action}</h4>
                        <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                          <span>{new Date(log.timestamp).toLocaleString('pt-BR')}</span>
                          <span>{log.ip}</span>
                          <span>{log.device}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}