'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { 
  Building2, 
  Star, 
  Briefcase, 
  Users, 
  Save,
  Loader2
} from 'lucide-react'

interface CompanyProfile {
  id: string
  name: string
  cnpj?: string
  description?: string
  industry?: string
  size?: 'MICRO' | 'SMALL' | 'MEDIUM' | 'LARGE'
  website?: string
  logo?: string
  address?: string
  city?: string
  state?: string
  zipCode?: string
  isVerified: boolean
  isPublic: boolean
  rating: number
  totalRatings: number
  totalJobs: number
  totalHires: number
}

interface FormData {
  name: string
  cnpj: string
  description: string
  industry: string
  size: string
  website: string
  city: string
  address: string
  state: string
  zipCode: string
}

interface FormErrors {
  name?: string
  cnpj?: string
  website?: string
  description?: string
}

export default function CompanyProfilePage() {
  const { data: session } = useSession() || {}
  const router = useRouter()
  const [profile, setProfile] = useState<CompanyProfile | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [errors, setErrors] = useState<FormErrors>({})
  
  const [formData, setFormData] = useState<FormData>({
    name: '',
    cnpj: '',
    description: '',
    industry: '',
    size: '',
    website: '',
    city: 'Porto Seguro',
    address: '',
    state: 'BA',
    zipCode: ''
  })

  useEffect(() => {
    if (!session?.user || session.user.role !== 'COMPANY') {
      router.push('/auth/login')
      return
    }
    loadProfile()
  }, [session, router])

  const loadProfile = async () => {
    try {
      setIsLoading(true)
      const response = await fetch('/api/company/profile')
      
      if (response.ok) {
        const data = await response.json()
        setProfile(data)
        setFormData({
          name: data.name || '',
          cnpj: data.cnpj || '',
          description: data.description || '',
          industry: data.industry || '',
          size: data.size || '',
          website: data.website || '',
          city: data.city || 'Porto Seguro',
          address: data.address || '',
          state: data.state || 'BA',
          zipCode: data.zipCode || ''
        })
      }
    } catch (error) {
      console.error('Erro ao carregar perfil:', error)
      setMessage('Erro ao carregar perfil da empresa')
    } finally {
      setIsLoading(false)
    }
  }

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {}
    
    if (!formData.name.trim()) {
      newErrors.name = 'Nome da empresa é obrigatório'
    }
    
    if (formData.cnpj && !/^\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}$/.test(formData.cnpj)) {
      newErrors.cnpj = 'CNPJ deve estar no formato XX.XXX.XXX/XXXX-XX'
    }
    
    if (formData.website && !/^https?:\/\/.+/.test(formData.website)) {
      newErrors.website = 'Website deve começar com http:// ou https://'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    if (errors[field as keyof FormErrors]) {
      setErrors(prev => ({ ...prev, [field]: undefined }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }
    
    try {
      setIsSaving(true)
      setMessage('')
      
      const response = await fetch('/api/company/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      })
      
      if (response.ok) {
        const updatedProfile = await response.json()
        setProfile(updatedProfile)
        setMessage('Perfil atualizado com sucesso!')
      } else {
        const error = await response.json()
        setMessage(error.message || 'Erro ao atualizar perfil')
      }
    } catch (error) {
      console.error('Erro ao salvar:', error)
      setMessage('Erro ao salvar perfil')
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-6">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-600">Carregando perfil da empresa...</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center">
                <Building2 className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Perfil da Empresa</h1>
                <p className="text-gray-600">Gerencie as informações da sua empresa</p>
              </div>
            </div>
            {profile?.isVerified && (
              <Badge className="bg-green-100 text-green-800 border-green-200">
                ✓ Verificada
              </Badge>
            )}
          </div>
        </div>

        {/* Estatísticas */}
        {profile && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="border-0 shadow-lg">
              <CardContent className="p-6">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Star className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Avaliação</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {profile.rating}/5
                    </p>
                    <p className="text-xs text-gray-500">{profile.totalRatings} avaliações</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg">
              <CardContent className="p-6">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <Briefcase className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Vagas Ativas</p>
                    <p className="text-2xl font-bold text-gray-900">{profile.totalJobs}</p>
                    <p className="text-xs text-gray-500">publicadas</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg">
              <CardContent className="p-6">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                    <Users className="w-6 h-6 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Porte</p>
                    <p className="text-lg font-bold text-gray-900">
                      {profile.size === 'MICRO' && 'Micro'}
                      {profile.size === 'SMALL' && 'Pequena'}
                      {profile.size === 'MEDIUM' && 'Média'}
                      {profile.size === 'LARGE' && 'Grande'}
                    </p>
                    <p className="text-xs text-gray-500">empresa</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Formulário de Edição */}
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Building2 className="w-5 h-5" />
              <span>Informações da Empresa</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Mensagens */}
            {message && (
              <div className={`p-4 rounded-lg ${
                message.includes('sucesso') 
                  ? 'bg-green-50 border border-green-200 text-green-800'
                  : 'bg-red-50 border border-red-200 text-red-800'
              }`}>
                {message}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Nome da Empresa */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Nome da Empresa *</label>
                  <Input
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    placeholder="Digite o nome da empresa"
                    className={errors.name ? 'border-red-500' : ''}
                  />
                  {errors.name && <p className="text-sm text-red-600">{errors.name}</p>}
                </div>

                {/* CNPJ */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">CNPJ</label>
                  <Input
                    value={formData.cnpj}
                    onChange={(e) => handleInputChange('cnpj', e.target.value)}
                    placeholder="XX.XXX.XXX/XXXX-XX"
                    className={errors.cnpj ? 'border-red-500' : ''}
                  />
                  {errors.cnpj && <p className="text-sm text-red-600">{errors.cnpj}</p>}
                </div>

                {/* Setor */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Setor de Atuação</label>
                  <Input
                    value={formData.industry}
                    onChange={(e) => handleInputChange('industry', e.target.value)}
                    placeholder="Ex: Tecnologia, Saúde, Educação"
                  />
                </div>

                {/* Porte */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Porte da Empresa</label>
                  <select
                    value={formData.size}
                    onChange={(e) => handleInputChange('size', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Selecione o porte</option>
                    <option value="MICRO">Micro (até 9 funcionários)</option>
                    <option value="SMALL">Pequena (10-49 funcionários)</option>
                    <option value="MEDIUM">Média (50-249 funcionários)</option>
                    <option value="LARGE">Grande (250+ funcionários)</option>
                  </select>
                </div>

                {/* Website */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Website</label>
                  <Input
                    value={formData.website}
                    onChange={(e) => handleInputChange('website', e.target.value)}
                    placeholder="https://www.empresa.com.br"
                    className={errors.website ? 'border-red-500' : ''}
                  />
                  {errors.website && <p className="text-sm text-red-600">{errors.website}</p>}
                </div>

                {/* Cidade */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Cidade</label>
                  <Input
                    value={formData.city}
                    onChange={(e) => handleInputChange('city', e.target.value)}
                    placeholder="Porto Seguro"
                  />
                </div>
              </div>

              {/* Descrição */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Descrição da Empresa</label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  placeholder="Descreva sua empresa, seus valores, missão e o que faz..."
                  rows={4}
                  className={errors.description ? 'border-red-500' : ''}
                />
                {errors.description && <p className="text-sm text-red-600">{errors.description}</p>}
              </div>

              {/* Botão de Salvar */}
              <div className="flex justify-end">
                <Button
                  type="submit"
                  disabled={isSaving}
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Salvando...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      Salvar Alterações
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}