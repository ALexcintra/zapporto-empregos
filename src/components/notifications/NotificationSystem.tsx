'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useSocket } from '@/hooks/useSocket'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Bell, MessageCircle, Briefcase, Star, X } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'

interface Notification {
  id: string
  type: 'APPLICATION_RECEIVED' | 'APPLICATION_STATUS_CHANGED' | 'NEW_MESSAGE' | 'JOB_INVITE' | 'RATING_RECEIVED' | 'SYSTEM_ANNOUNCEMENT'
  title: string
  message: string
  data?: string
  isRead: boolean
  createdAt: Date
}

interface NotificationSystemProps {
  className?: string
}

export function NotificationSystem({ className }: NotificationSystemProps) {
  const { data: session } = useSession()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [isOpen, setIsOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  
  const { isConnected, onNotification } = useSocket()

  // Carregar notificações
  useEffect(() => {
    if (session?.user?.id) {
      loadNotifications()
    }
  }, [session?.user?.id])

  // Configurar listener para novas notificações
  useEffect(() => {
    if (isConnected) {
      onNotification((notification) => {
        // Adicionar nova notificação
        const newNotification: Notification = {
          id: Date.now().toString(), // Temporário até receber do servidor
          type: notification.type as any,
          title: notification.title,
          message: notification.message,
          data: JSON.stringify(notification.data),
          isRead: false,
          createdAt: new Date()
        }
        
        setNotifications(prev => [newNotification, ...prev])
        setUnreadCount(prev => prev + 1)
        
        // Mostrar notificação do navegador se permitido
        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification(notification.title, {
            body: notification.message,
            icon: '/favicon.ico',
            tag: newNotification.id
          })
        }
        
        // Mostrar toast
        toast.info(notification.title, {
          description: notification.message
        })
      })
    }
  }, [isConnected])

  const loadNotifications = async () => {
    try {
      setIsLoading(true)
      const response = await fetch('/api/notifications')
      if (response.ok) {
        const data = await response.json()
        setNotifications(data.notifications || [])
        setUnreadCount(data.unreadCount || 0)
      }
    } catch (error) {
      console.error('Erro ao carregar notificações:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const markAsRead = async (notificationId: string) => {
    try {
      const response = await fetch(`/api/notifications/${notificationId}/read`, {
        method: 'PATCH'
      })
      
      if (response.ok) {
        setNotifications(prev => prev.map(notif => 
          notif.id === notificationId 
            ? { ...notif, isRead: true }
            : notif
        ))
        setUnreadCount(prev => Math.max(0, prev - 1))
      }
    } catch (error) {
      console.error('Erro ao marcar notificação como lida:', error)
    }
  }

  const markAllAsRead = async () => {
    try {
      const response = await fetch('/api/notifications/read-all', {
        method: 'PATCH'
      })
      
      if (response.ok) {
        setNotifications(prev => prev.map(notif => ({ ...notif, isRead: true })))
        setUnreadCount(0)
      }
    } catch (error) {
      console.error('Erro ao marcar todas como lidas:', error)
    }
  }

  const deleteNotification = async (notificationId: string) => {
    try {
      const response = await fetch(`/api/notifications/${notificationId}`, {
        method: 'DELETE'
      })
      
      if (response.ok) {
        const notification = notifications.find(n => n.id === notificationId)
        setNotifications(prev => prev.filter(notif => notif.id !== notificationId))
        
        if (notification && !notification.isRead) {
          setUnreadCount(prev => Math.max(0, prev - 1))
        }
      }
    } catch (error) {
      console.error('Erro ao deletar notificação:', error)
    }
  }

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'NEW_MESSAGE':
        return <MessageCircle className="h-4 w-4 text-blue-600" />
      case 'APPLICATION_RECEIVED':
      case 'APPLICATION_STATUS_CHANGED':
        return <Briefcase className="h-4 w-4 text-green-600" />
      case 'JOB_INVITE':
        return <Briefcase className="h-4 w-4 text-purple-600" />
      case 'RATING_RECEIVED':
        return <Star className="h-4 w-4 text-yellow-600" />
      default:
        return <Bell className="h-4 w-4 text-gray-600" />
    }
  }

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'NEW_MESSAGE':
        return 'border-l-blue-500'
      case 'APPLICATION_RECEIVED':
      case 'APPLICATION_STATUS_CHANGED':
        return 'border-l-green-500'
      case 'JOB_INVITE':
        return 'border-l-purple-500'
      case 'RATING_RECEIVED':
        return 'border-l-yellow-500'
      default:
        return 'border-l-gray-500'
    }
  }

  const handleNotificationClick = (notification: Notification) => {
    if (!notification.isRead) {
      markAsRead(notification.id)
    }
    
    // Navegar baseado no tipo de notificação
    if (notification.data) {
      try {
        const data = JSON.parse(notification.data)
        
        if (notification.type === 'NEW_MESSAGE' && data.conversationId) {
          // Abrir chat (implementar navegação)
          console.log('Abrir conversa:', data.conversationId)
        } else if (notification.type === 'APPLICATION_STATUS_CHANGED' && data.applicationId) {
          // Navegar para candidaturas
          console.log('Abrir candidatura:', data.applicationId)
        }
      } catch (error) {
        console.error('Erro ao processar dados da notificação:', error)
      }
    }
  }

  if (!session?.user?.id) {
    return null
  }

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="sm" className={cn("relative", className)}>
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <Badge 
              variant="destructive" 
              className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
            >
              {unreadCount > 99 ? '99+' : unreadCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      
      <PopoverContent className="w-80 p-0" align="end">
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="font-semibold text-gray-900">Notificações</h3>
          <div className="flex items-center space-x-2">
            {unreadCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={markAllAsRead}
                className="text-xs"
              >
                Marcar todas como lidas
              </Button>
            )}
          </div>
        </div>
        
        <ScrollArea className="h-96">
          {isLoading ? (
            <div className="flex items-center justify-center h-32">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
            </div>
          ) : notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-32 text-gray-500">
              <Bell className="h-8 w-8 mb-2" />
              <p className="text-sm">Nenhuma notificação</p>
            </div>
          ) : (
            <div className="divide-y">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  onClick={() => handleNotificationClick(notification)}
                  className={cn(
                    "p-4 cursor-pointer hover:bg-gray-50 transition-colors border-l-4",
                    getNotificationColor(notification.type),
                    !notification.isRead && "bg-blue-50"
                  )}
                >
                  <div className="flex items-start space-x-3">
                    <div className="flex-shrink-0 mt-1">
                      {getNotificationIcon(notification.type)}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className={cn(
                            "text-sm font-medium",
                            notification.isRead ? "text-gray-900" : "text-gray-900 font-semibold"
                          )}>
                            {notification.title}
                          </p>
                          <p className="text-sm text-gray-600 mt-1">
                            {notification.message}
                          </p>
                          <p className="text-xs text-gray-500 mt-2">
                            {formatDistanceToNow(new Date(notification.createdAt), {
                              addSuffix: true,
                              locale: ptBR
                            })}
                          </p>
                        </div>
                        
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation()
                            deleteNotification(notification.id)
                          }}
                          className="ml-2 h-6 w-6 p-0"
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </PopoverContent>
    </Popover>
  )
}