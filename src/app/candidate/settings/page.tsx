'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import {
  Settings,
  User,
  Bell,
  Shield,
  Search,
  Eye,
  Mail,
  Smartphone,
  Globe,
  MapPin,
  DollarSign,
  Clock,
  Save,
  Trash2,
  Download,
  Upload,
  AlertTriangle
} from 'lucide-react'

interface UserSettings {
  // Configurações de Conta
  email: string
  phone: string
  language: string
  timezone: string
  
  // Configurações de Notificações
  emailNotifications: {
    newJobs: boolean
    applicationUpdates: boolean
    messages: boolean
    weeklyDigest: boolean
    promotions: boolean
  }
  pushNotifications: {
    newJobs: boolean
    applicationUpdates: boolean
    messages: boolean
  }
  
  // Configurações de Privacidade
  profileVisibility: 'public' | 'private' | 'companies'
  showSalaryExpectation: boolean
  allowRecruiterContact: boolean
  showLastActive: boolean
  
  // Configurações de Busca
  jobAlerts: {
    keywords: string[]
    location: string
    salaryRange: {
      min: number
      max: number
    }
    jobType: string[]
    frequency: 'daily' | 'weekly' | 'monthly'
  }
}

export default function CandidateSettings() {
  const { data: session } = useSession()
  const [settings, setSettings] = useState<UserSettings | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [activeTab, setActiveTab] = useState('account')
  const [newKeyword, setNewKeyword] = useState('')

  useEffect(() => {
    loadSettings()
  }, [])

  const loadSettings = async () => {
    try {
      setLoading(true)
      
      // Simular dados de configurações
      const mockSettings: UserSettings = {
        email: session?.user?.email || '',
        phone: '+55 11 99999-9999',
        language: 'pt-BR',
        timezone: 'America/Sao_Paulo',
        
        emailNotifications: {
          newJobs: true,
          applicationUpdates: true,
          messages: true,
          weeklyDigest: false,
          promotions: false
        },
        pushNotifications: {
          newJobs: true,
          applicationUpdates: true,
          messages: true
        },
        
        profileVisibility: 'companies',
        showSalaryExpectation: true,
        allowRecruiterContact: true,
        showLastActive: false,
        
        jobAlerts: {
          keywords: ['React', 'JavaScript', 'Frontend'],
          location: 'São Paulo, SP',
          salaryRange: {
            min: 8000,
            max: 15000
          },
          jobType: ['full-time', 'remote'],
          frequency: 'weekly'
        }
      }
      
      setSettings(mockSettings)
      
    } catch (error) {
      console.error('Erro ao carregar configurações:', error)
    } finally {
      setLoading(false)
    }
  }

  const saveSettings = async () => {
    if (!settings) return
    
    try {
      setSaving(true)
      
      // Aqui você faria a chamada para a API
      console.log('Salvando configurações:', settings)
      
      // Simular delay
      await new Promise(resolve => setTimeout(resolve, 1000))
      
    } catch (error) {
      console.error('Erro ao salvar configurações:', error)
    } finally {
      setSaving(false)
    }
  }

  const updateSettings = (path: string, value: any) => {
    if (!settings) return
    
    setSettings(prev => {
      if (!prev) return prev
      
      const keys = path.split('.')
      const newSettings = { ...prev }
      let current: any = newSettings
      
      for (let i = 0; i < keys.length - 1; i++) {
        current[keys[i]] = { ...current[keys[i]] }
        current = current[keys[i]]
      }
      
      current[keys[keys.length - 1]] = value
      return newSettings
    })
  }

  const addKeyword = () => {
    if (!newKeyword.trim() || !settings) return
    
    const keywords = [...settings.jobAlerts.keywords, newKeyword.trim()]
    updateSettings('jobAlerts.keywords', keywords)
    setNewKeyword('')
  }

  const removeKeyword = (index: number) => {
    if (!settings) return
    
    const keywords = settings.jobAlerts.keywords.filter((_, i) => i !== index)
    updateSettings('jobAlerts.keywords', keywords)
  }

  const exportData = () => {
    // Simular exportação de dados
    const data = {
      profile: session?.user,
      settings: settings,
      exportDate: new Date().toISOString()
    }
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'meus-dados-zapporto.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  const tabs = [
    { id: 'account', label: 'Conta', icon: User },
    { id: 'notifications', label: 'Notificações', icon: Bell },
    { id: 'privacy', label: 'Privacidade', icon: Shield },
    { id: 'job-alerts', label: 'Alertas de Vagas', icon: Search }
  ]

  if (loading || !settings) {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="h-64 bg-gray-200 rounded"></div>
            <div className="md:col-span-3 h-64 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Configurações</h1>
          <p className="text-gray-600 mt-1">
            Gerencie suas preferências e configurações de conta
          </p>
        </div>
        <Button onClick={saveSettings} disabled={saving}>
          <Save className="h-4 w-4 mr-2" />
          {saving ? 'Salvando...' : 'Salvar Alterações'}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Sidebar de Navegação */}
        <Card>
          <CardContent className="p-0">
            <nav className="space-y-1">
              {tabs.map((tab) => {
                const Icon = tab.icon
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center space-x-3 px-4 py-3 text-left hover:bg-gray-50 transition-colors ${
                      activeTab === tab.id
                        ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-600'
                        : 'text-gray-700'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    <span className="font-medium">{tab.label}</span>
                  </button>
                )
              })}
            </nav>
          </CardContent>
        </Card>

        {/* Conteúdo Principal */}
        <div className="md:col-span-3 space-y-6">
          {/* Configurações de Conta */}
          {activeTab === 'account' && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <User className="h-5 w-5" />
                  <span>Configurações de Conta</span>
                </CardTitle>
                <CardDescription>
                  Gerencie suas informações básicas de conta
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={settings.email}
                      onChange={(e) => updateSettings('email', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Telefone</Label>
                    <Input
                      id="phone"
                      value={settings.phone}
                      onChange={(e) => updateSettings('phone', e.target.value)}
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="language">Idioma</Label>
                    <Select value={settings.language} onValueChange={(value) => updateSettings('language', value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pt-BR">Português (Brasil)</SelectItem>
                        <SelectItem value="en-US">English (US)</SelectItem>
                        <SelectItem value="es-ES">Español</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="timezone">Fuso Horário</Label>
                    <Select value={settings.timezone} onValueChange={(value) => updateSettings('timezone', value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="America/Sao_Paulo">São Paulo (GMT-3)</SelectItem>
                        <SelectItem value="America/New_York">New York (GMT-5)</SelectItem>
                        <SelectItem value="Europe/London">London (GMT+0)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <Separator />
                
                <div className="space-y-4">
                  <h4 className="font-medium text-gray-900">Gerenciamento de Dados</h4>
                  <div className="flex space-x-4">
                    <Button variant="outline" onClick={exportData}>
                      <Download className="h-4 w-4 mr-2" />
                      Exportar Dados
                    </Button>
                    <Button variant="outline">
                      <Upload className="h-4 w-4 mr-2" />
                      Importar Dados
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Configurações de Notificações */}
          {activeTab === 'notifications' && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Bell className="h-5 w-5" />
                  <span>Notificações</span>
                </CardTitle>
                <CardDescription>
                  Configure como e quando você quer receber notificações
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <h4 className="font-medium text-gray-900 flex items-center space-x-2">
                    <Mail className="h-4 w-4" />
                    <span>Notificações por Email</span>
                  </h4>
                  
                  <div className="space-y-3">
                    {Object.entries({
                      newJobs: 'Novas vagas compatíveis',
                      applicationUpdates: 'Atualizações de candidaturas',
                      messages: 'Novas mensagens',
                      weeklyDigest: 'Resumo semanal',
                      promotions: 'Promoções e ofertas'
                    }).map(([key, label]) => (
                      <div key={key} className="flex items-center justify-between">
                        <Label htmlFor={`email-${key}`} className="text-sm">{label}</Label>
                        <Switch
                          id={`email-${key}`}
                          checked={settings.emailNotifications[key as keyof typeof settings.emailNotifications]}
                          onCheckedChange={(checked) => updateSettings(`emailNotifications.${key}`, checked)}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <Separator />

                <div className="space-y-4">
                  <h4 className="font-medium text-gray-900 flex items-center space-x-2">
                    <Smartphone className="h-4 w-4" />
                    <span>Notificações Push</span>
                  </h4>
                  
                  <div className="space-y-3">
                    {Object.entries({
                      newJobs: 'Novas vagas compatíveis',
                      applicationUpdates: 'Atualizações de candidaturas',
                      messages: 'Novas mensagens'
                    }).map(([key, label]) => (
                      <div key={key} className="flex items-center justify-between">
                        <Label htmlFor={`push-${key}`} className="text-sm">{label}</Label>
                        <Switch
                          id={`push-${key}`}
                          checked={settings.pushNotifications[key as keyof typeof settings.pushNotifications]}
                          onCheckedChange={(checked) => updateSettings(`pushNotifications.${key}`, checked)}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Configurações de Privacidade */}
          {activeTab === 'privacy' && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Shield className="h-5 w-5" />
                  <span>Privacidade</span>
                </CardTitle>
                <CardDescription>
                  Controle quem pode ver suas informações e como você aparece para recrutadores
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="profile-visibility">Visibilidade do Perfil</Label>
                    <Select 
                      value={settings.profileVisibility} 
                      onValueChange={(value) => updateSettings('profileVisibility', value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="public">Público - Visível para todos</SelectItem>
                        <SelectItem value="companies">Empresas - Apenas empresas verificadas</SelectItem>
                        <SelectItem value="private">Privado - Apenas você</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <Separator />

                <div className="space-y-4">
                  <h4 className="font-medium text-gray-900">Configurações de Visibilidade</h4>
                  
                  <div className="space-y-3">
                    {[
                      { key: 'showSalaryExpectation', label: 'Mostrar expectativa salarial', icon: DollarSign },
                      { key: 'allowRecruiterContact', label: 'Permitir contato de recrutadores', icon: Mail },
                      { key: 'showLastActive', label: 'Mostrar última atividade', icon: Clock }
                    ].map(({ key, label, icon: Icon }) => (
                      <div key={key} className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <Icon className="h-4 w-4 text-gray-500" />
                          <Label htmlFor={key} className="text-sm">{label}</Label>
                        </div>
                        <Switch
                          id={key}
                          checked={settings[key as keyof UserSettings] as boolean}
                          onCheckedChange={(checked) => updateSettings(key, checked)}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <Separator />

                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="flex items-start space-x-3">
                    <AlertTriangle className="h-5 w-5 text-red-600 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-red-900">Zona de Perigo</h4>
                      <p className="text-sm text-red-700 mt-1">
                        Ações irreversíveis que afetam permanentemente sua conta
                      </p>
                      <Button variant="destructive" size="sm" className="mt-3">
                        <Trash2 className="h-4 w-4 mr-2" />
                        Excluir Conta
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Alertas de Vagas */}
          {activeTab === 'job-alerts' && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Search className="h-5 w-5" />
                  <span>Alertas de Vagas</span>
                </CardTitle>
                <CardDescription>
                  Configure alertas personalizados para receber notificações sobre vagas relevantes
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Palavras-chave</Label>
                    <div className="flex space-x-2">
                      <Input
                        placeholder="Adicionar palavra-chave..."
                        value={newKeyword}
                        onChange={(e) => setNewKeyword(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && addKeyword()}
                      />
                      <Button onClick={addKeyword} disabled={!newKeyword.trim()}>
                        Adicionar
                      </Button>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {settings.jobAlerts.keywords.map((keyword, index) => (
                        <Badge key={index} variant="secondary" className="flex items-center space-x-1">
                          <span>{keyword}</span>
                          <button
                            onClick={() => removeKeyword(index)}
                            className="ml-1 hover:text-red-600"
                          >
                            ×
                          </button>
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="location">Localização</Label>
                    <Input
                      id="location"
                      value={settings.jobAlerts.location}
                      onChange={(e) => updateSettings('jobAlerts.location', e.target.value)}
                      placeholder="Ex: São Paulo, SP"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="salary-min">Salário Mínimo (R$)</Label>
                      <Input
                        id="salary-min"
                        type="number"
                        value={settings.jobAlerts.salaryRange.min}
                        onChange={(e) => updateSettings('jobAlerts.salaryRange.min', parseInt(e.target.value) || 0)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="salary-max">Salário Máximo (R$)</Label>
                      <Input
                        id="salary-max"
                        type="number"
                        value={settings.jobAlerts.salaryRange.max}
                        onChange={(e) => updateSettings('jobAlerts.salaryRange.max', parseInt(e.target.value) || 0)}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="frequency">Frequência dos Alertas</Label>
                    <Select 
                      value={settings.jobAlerts.frequency} 
                      onValueChange={(value) => updateSettings('jobAlerts.frequency', value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="daily">Diário</SelectItem>
                        <SelectItem value="weekly">Semanal</SelectItem>
                        <SelectItem value="monthly">Mensal</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}