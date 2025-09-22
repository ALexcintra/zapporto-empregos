'use client'

import React, { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { X, CheckCircle, Info, AlertTriangle, AlertCircle, Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'

type AnnouncementType = 'SUCCESS' | 'INFO' | 'WARNING' | 'ERROR' | 'CELEBRATION'

interface Announcement {
  id: string
  title: string
  message: string
  type: AnnouncementType
  priority: number
  showOnce: boolean
  createdAt: string
}

interface AnnouncementModalProps {
  announcements: Announcement[]
  onClose: () => void
}

// Configurações visuais por tipo
const typeConfig = {
  SUCCESS: {
    icon: CheckCircle,
    bgColor: 'bg-green-50',
    borderColor: 'border-green-200',
    iconColor: 'text-green-600',
    titleColor: 'text-green-900',
    messageColor: 'text-green-800'
  },
  INFO: {
    icon: Info,
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-200',
    iconColor: 'text-blue-600',
    titleColor: 'text-blue-900',
    messageColor: 'text-blue-800'
  },
  WARNING: {
    icon: AlertTriangle,
    bgColor: 'bg-yellow-50',
    borderColor: 'border-yellow-200',
    iconColor: 'text-yellow-600',
    titleColor: 'text-yellow-900',
    messageColor: 'text-yellow-800'
  },
  ERROR: {
    icon: AlertCircle,
    bgColor: 'bg-red-50',
    borderColor: 'border-red-200',
    iconColor: 'text-red-600',
    titleColor: 'text-red-900',
    messageColor: 'text-red-800'
  },
  CELEBRATION: {
    icon: Sparkles,
    bgColor: 'bg-purple-50',
    borderColor: 'border-purple-200',
    iconColor: 'text-purple-600',
    titleColor: 'text-purple-900',
    messageColor: 'text-purple-800'
  }
}

export function AnnouncementModal({ announcements, onClose }: AnnouncementModalProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isOpen, setIsOpen] = useState(true)

  // Se não há anúncios, não mostrar modal
  if (!announcements || announcements.length === 0) {
    return null
  }

  const currentAnnouncement = announcements[currentIndex]
  const config = typeConfig[currentAnnouncement.type]
  const Icon = config.icon

  const handleClose = () => {
    setIsOpen(false)
    onClose()
  }

  const handleNext = () => {
    if (currentIndex < announcements.length - 1) {
      setCurrentIndex(currentIndex + 1)
    } else {
      handleClose()
    }
  }

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="max-w-md mx-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="sr-only">
              {currentAnnouncement.title}
            </DialogTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClose}
              className="h-6 w-6 p-0 hover:bg-gray-100"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>

        <div className={cn(
          "p-6 rounded-lg border-2",
          config.bgColor,
          config.borderColor
        )}>
          {/* Ícone e Título */}
          <div className="flex items-start gap-3 mb-4">
            <div className={cn(
              "flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center",
              config.bgColor
            )}>
              <Icon className={cn("h-5 w-5", config.iconColor)} />
            </div>
            <div className="flex-1">
              <h3 className={cn(
                "text-lg font-semibold leading-tight",
                config.titleColor
              )}>
                {currentAnnouncement.title}
              </h3>
            </div>
          </div>

          {/* Mensagem */}
          <div className="mb-6">
            <p className={cn(
              "text-sm leading-relaxed whitespace-pre-wrap",
              config.messageColor
            )}>
              {currentAnnouncement.message}
            </p>
          </div>

          {/* Controles */}
          <div className="flex items-center justify-between">
            {/* Indicador de múltiplos anúncios */}
            {announcements.length > 1 && (
              <div className="flex items-center gap-1">
                {announcements.map((_, index) => (
                  <div
                    key={index}
                    className={cn(
                      "w-2 h-2 rounded-full transition-colors",
                      index === currentIndex
                        ? config.iconColor.replace('text-', 'bg-')
                        : "bg-gray-300"
                    )}
                  />
                ))}
              </div>
            )}

            {/* Botões de navegação */}
            <div className="flex items-center gap-2 ml-auto">
              {announcements.length > 1 && currentIndex > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handlePrevious}
                  className="text-xs"
                >
                  Anterior
                </Button>
              )}
              
              <Button
                onClick={handleNext}
                size="sm"
                className={cn(
                  "text-xs text-white",
                  currentAnnouncement.type === 'SUCCESS' && "bg-green-600 hover:bg-green-700",
                  currentAnnouncement.type === 'INFO' && "bg-blue-600 hover:bg-blue-700",
                  currentAnnouncement.type === 'WARNING' && "bg-yellow-600 hover:bg-yellow-700",
                  currentAnnouncement.type === 'ERROR' && "bg-red-600 hover:bg-red-700",
                  currentAnnouncement.type === 'CELEBRATION' && "bg-purple-600 hover:bg-purple-700"
                )}
              >
                {currentIndex < announcements.length - 1 ? 'Próximo' : 'Fechar'}
              </Button>
            </div>
          </div>
        </div>

        {/* Contador de anúncios */}
        {announcements.length > 1 && (
          <div className="text-center text-xs text-gray-500 mt-2">
            {currentIndex + 1} de {announcements.length}
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

// Hook para gerenciar anúncios
export function useAnnouncements() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)

  useEffect(() => {
    fetchActiveAnnouncements()
  }, [])

  const fetchActiveAnnouncements = async () => {
    try {
      const response = await fetch('/api/announcements/active')
      if (response.ok) {
        const data = await response.json()
        const activeAnnouncements = data.announcements || []
        
        // Filtrar anúncios que já foram vistos (se showOnce = true)
        const filteredAnnouncements = activeAnnouncements.filter((announcement: Announcement) => {
          if (!announcement.showOnce) return true
          
          const viewedAnnouncements = JSON.parse(
            sessionStorage.getItem('viewedAnnouncements') || '[]'
          )
          return !viewedAnnouncements.includes(announcement.id)
        })
        
        setAnnouncements(filteredAnnouncements)
        setShowModal(filteredAnnouncements.length > 0)
      }
    } catch (error) {
      console.error('Erro ao buscar anúncios:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCloseModal = () => {
    // Marcar anúncios "showOnce" como visualizados
    const viewedAnnouncements = JSON.parse(
      sessionStorage.getItem('viewedAnnouncements') || '[]'
    )
    
    const newViewedAnnouncements = [
      ...viewedAnnouncements,
      ...announcements
        .filter(a => a.showOnce)
        .map(a => a.id)
    ]
    
    sessionStorage.setItem('viewedAnnouncements', JSON.stringify(newViewedAnnouncements))
    setShowModal(false)
  }

  return {
    announcements,
    loading,
    showModal,
    handleCloseModal
  }
}

// Componente principal que combina o hook com o modal
export default function AnnouncementModalWrapper() {
  const { announcements, showModal, handleCloseModal } = useAnnouncements()

  if (!showModal) {
    return null
  }

  return (
    <AnnouncementModal 
      announcements={announcements} 
      onClose={handleCloseModal} 
    />
  )
}