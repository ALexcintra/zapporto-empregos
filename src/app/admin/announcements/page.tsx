'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Plus, Edit, Trash2, Eye, EyeOff, CheckCircle, Info, AlertTriangle, AlertCircle, Sparkles } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

type AnnouncementType = 'SUCCESS' | 'INFO' | 'WARNING' | 'ERROR' | 'CELEBRATION'

interface Announcement {
  id: string
  title: string
  message: string
  type: AnnouncementType
  isActive: boolean
  priority: number
  startDate: string | null
  endDate: string | null
  showOnce: boolean
  createdAt: string
  updatedAt: string
}

interface AnnouncementFormData {
  title: string
  message: string
  type: AnnouncementType
  isActive: boolean
  priority: number
  startDate: string
  endDate: string
  showOnce: boolean
}

const typeConfig = {
  SUCCESS: { icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-100', label: 'Sucesso' },
  INFO: { icon: Info, color: 'text-blue-600', bg: 'bg-blue-100', label: 'Informação' },
  WARNING: { icon: AlertTriangle, color: 'text-yellow-600', bg: 'bg-yellow-100', label: 'Aviso' },
  ERROR: { icon: AlertCircle, color: 'text-red-600', bg: 'bg-red-100', label: 'Erro' },
  CELEBRATION: { icon: Sparkles, color: 'text-purple-600', bg: 'bg-purple-100', label: 'Celebração' }
}

export default function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingAnnouncement, setEditingAnnouncement] = useState<Announcement | null>(null)
  const [formData, setFormData] = useState<AnnouncementFormData>({
    title: '',
    message: '',
    type: 'INFO',
    isActive: true,
    priority: 1,
    startDate: '',
    endDate: '',
    showOnce: false
  })

  useEffect(() => {
    fetchAnnouncements()
  }, [])

  const fetchAnnouncements = async () => {
    try {
      const response = await fetch('/api/admin/announcements')
      if (response.ok) {
        const data = await response.json()
        setAnnouncements(data.announcements)
      } else {
        toast.error('Erro ao carregar anúncios')
      }
    } catch (error) {
      toast.error('Erro ao carregar anúncios')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      const url = editingAnnouncement 
        ? `/api/admin/announcements/${editingAnnouncement.id}`
        : '/api/admin/announcements'
      
      const method = editingAnnouncement ? 'PUT' : 'POST'
      
      const payload = {
        title: formData.title,
        message: formData.message,
        type: formData.type,
        isActive: formData.isActive,
        priority: formData.priority,
        startDate: formData.startDate ? new Date(formData.startDate).toISOString() : undefined,
        endDate: formData.endDate ? new Date(formData.endDate).toISOString() : undefined,
        showOnce: formData.showOnce
      }
      
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      if (response.ok) {
        toast.success(editingAnnouncement ? 'Anúncio atualizado!' : 'Anúncio criado!')
        setIsModalOpen(false)
        resetForm()
        fetchAnnouncements()
      } else {
        const error = await response.json()
        toast.error(error.error || 'Erro ao salvar anúncio')
      }
    } catch (error) {
      toast.error('Erro ao salvar anúncio')
    }
  }

  const handleEdit = (announcement: Announcement) => {
    setEditingAnnouncement(announcement)
    setFormData({
      title: announcement.title,
      message: announcement.message,
      type: announcement.type,
      isActive: announcement.isActive,
      priority: announcement.priority,
      startDate: announcement.startDate ? announcement.startDate.split('T')[0] : '',
      endDate: announcement.endDate ? announcement.endDate.split('T')[0] : '',
      showOnce: announcement.showOnce
    })
    setIsModalOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir este anúncio?')) return
    
    try {
      const response = await fetch(`/api/admin/announcements/${id}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        toast.success('Anúncio excluído!')
        fetchAnnouncements()
      } else {
        toast.error('Erro ao excluir anúncio')
      }
    } catch (error) {
      toast.error('Erro ao excluir anúncio')
    }
  }

  const toggleActive = async (announcement: Announcement) => {
    try {
      const response = await fetch(`/api/admin/announcements/${announcement.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !announcement.isActive })
      })

      if (response.ok) {
        toast.success(announcement.isActive ? 'Anúncio desativado!' : 'Anúncio ativado!')
        fetchAnnouncements()
      } else {
        toast.error('Erro ao alterar status')
      }
    } catch (error) {
      toast.error('Erro ao alterar status')
    }
  }

  const resetForm = () => {
    setFormData({
      title: '',
      message: '',
      type: 'INFO',
      isActive: true,
      priority: 1,
      startDate: '',
      endDate: '',
      showOnce: false
    })
    setEditingAnnouncement(null)
  }

  const openCreateModal = () => {
    resetForm()
    setIsModalOpen(true)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Carregando anúncios...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Anúncios Globais</h1>
          <p className="text-gray-600 mt-1">
            Gerencie mensagens que aparecem na página principal
          </p>
        </div>
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogTrigger asChild>
            <Button onClick={openCreateModal} className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Novo Anúncio
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {editingAnnouncement ? 'Editar Anúncio' : 'Criar Novo Anúncio'}
              </DialogTitle>
              <DialogDescription>
                {editingAnnouncement 
                  ? 'Edite as informações do anúncio que aparecerá na página principal.' 
                  : 'Crie um novo anúncio que aparecerá na página principal para todos os usuários.'}
              </DialogDescription>
            </DialogHeader>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Título</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Título do anúncio"
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="type">Tipo</Label>
                  <Select value={formData.type} onValueChange={(value: AnnouncementType) => setFormData({ ...formData, type: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(typeConfig).map(([key, config]) => {
                        const Icon = config.icon
                        return (
                          <SelectItem key={key} value={key}>
                            <div className="flex items-center gap-2">
                              <Icon className={cn("h-4 w-4", config.color)} />
                              {config.label}
                            </div>
                          </SelectItem>
                        )
                      })}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="message">Mensagem</Label>
                <Textarea
                  id="message"
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Conteúdo da mensagem..."
                  rows={4}
                  required
                />
              </div>
              
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="priority">Prioridade (1-5)</Label>
                  <Input
                    id="priority"
                    type="number"
                    min="1"
                    max="5"
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: parseInt(e.target.value) })}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="startDate">Data Início</Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="endDate">Data Fim</Label>
                  <Input
                    id="endDate"
                    type="date"
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                  />
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Switch
                    id="isActive"
                    checked={formData.isActive}
                    onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
                  />
                  <Label htmlFor="isActive">Ativo</Label>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Switch
                    id="showOnce"
                    checked={formData.showOnce}
                    onCheckedChange={(checked) => setFormData({ ...formData, showOnce: checked })}
                  />
                  <Label htmlFor="showOnce">Mostrar apenas uma vez</Label>
                </div>
              </div>
              
              <div className="flex justify-end gap-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
                  Cancelar
                </Button>
                <Button type="submit">
                  {editingAnnouncement ? 'Atualizar' : 'Criar'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Lista de Anúncios */}
      <div className="grid gap-4">
        {announcements.length === 0 ? (
          <Card>
            <CardContent className="flex items-center justify-center h-32">
              <p className="text-gray-500">Nenhum anúncio criado ainda</p>
            </CardContent>
          </Card>
        ) : (
          announcements.map((announcement) => {
            const config = typeConfig[announcement.type]
            const Icon = config.icon
            
            return (
              <Card key={announcement.id} className={cn(
                "transition-all duration-200",
                !announcement.isActive && "opacity-60"
              )}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <div className={cn(
                        "p-2 rounded-lg",
                        config.bg
                      )}>
                        <Icon className={cn("h-5 w-5", config.color)} />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{announcement.title}</CardTitle>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant={announcement.isActive ? "default" : "secondary"}>
                            {announcement.isActive ? 'Ativo' : 'Inativo'}
                          </Badge>
                          <Badge variant="outline">
                            Prioridade {announcement.priority}
                          </Badge>
                          {announcement.showOnce && (
                            <Badge variant="outline">Uma vez</Badge>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleActive(announcement)}
                        title={announcement.isActive ? 'Desativar' : 'Ativar'}
                      >
                        {announcement.isActive ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(announcement)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(announcement.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent>
                  <p className="text-gray-700 whitespace-pre-wrap mb-3">
                    {announcement.message}
                  </p>
                  
                  {(announcement.startDate || announcement.endDate) && (
                    <div className="text-sm text-gray-500">
                      {announcement.startDate && (
                        <span>Início: {new Date(announcement.startDate).toLocaleDateString('pt-BR')}</span>
                      )}
                      {announcement.startDate && announcement.endDate && ' • '}
                      {announcement.endDate && (
                        <span>Fim: {new Date(announcement.endDate).toLocaleDateString('pt-BR')}</span>
                      )}
                    </div>
                  )}
                  
                  <div className="text-xs text-gray-400 mt-2">
                    Criado em {new Date(announcement.createdAt).toLocaleDateString('pt-BR')} às {new Date(announcement.createdAt).toLocaleTimeString('pt-BR')}
                  </div>
                </CardContent>
              </Card>
            )
          })
        )}
      </div>
    </div>
  )
}