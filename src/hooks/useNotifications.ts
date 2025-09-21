'use client'

import { useState, useEffect, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import { Notification } from '@/components/notifications/NotificationCenter'

export function useNotifications() {
  const { data: session } = useSession()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)
  const [isNotificationCenterOpen, setIsNotificationCenterOpen] = useState(false)

  // Carregar notificações iniciais
  useEffect(() => {
    if (session?.user) {
      loadNotifications()
    }
  }, [session])

  // Simular carregamento de notificações
  const loadNotifications = async () => {
    try {
      setLoading(true)
      
      // Simular dados de notificações
      const mockNotifications: Notification[] = [
        {
          id: '1',
          type: 'job_match',
          title: 'Nova vaga compatível!',
          message: 'Encontramos uma vaga de Desenvolvedor React Sênior que combina com seu perfil.',
          timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(), // 5 min atrás
          isRead: false,
          priority: 'high',
          actionUrl: '/candidate/search',
          actionLabel: 'Ver vaga',
          metadata: {
            jobId: 'job-123',
            companyName: 'TechCorp Solutions'
          }
        },
        {
          id: '2',
          type: 'application_update',
          title: 'Candidatura atualizada',
          message: 'Sua candidatura para Designer UX/UI foi visualizada pela empresa.',
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2h atrás
          isRead: false,
          priority: 'medium',
          actionUrl: '/candidate/applications',
          actionLabel: 'Ver candidatura',
          metadata: {
            applicationId: 'app-456',
            companyName: 'Creative Digital Agency'
          }
        },
        {
          id: '3',
          type: 'message',
          title: 'Nova mensagem',
          message: 'Hotel Paradise Resort enviou uma nova mensagem sobre sua candidatura.',
          timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(), // 4h atrás
          isRead: false,
          priority: 'medium',
          actionUrl: '/candidate/messages',
          actionLabel: 'Ver mensagem',
          metadata: {
            messageId: 'msg-789',
            companyName: 'Hotel Paradise Resort'
          }
        },
        {
          id: '4',
          type: 'interview',
          title: 'Entrevista agendada',
          message: 'Sua entrevista com TechCorp Solutions foi agendada para quinta-feira às 14h.',
          timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // 1 dia atrás
          isRead: true,
          priority: 'high',
          actionUrl: '/candidate/applications',
          actionLabel: 'Ver detalhes',
          metadata: {
            companyName: 'TechCorp Solutions'
          }
        },
        {
          id: '5',
          type: 'system',
          title: 'Perfil atualizado',
          message: 'Seu perfil foi atualizado com sucesso. Agora você tem 95% de completude.',
          timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 dias atrás
          isRead: true,
          priority: 'low',
          actionUrl: '/candidate/profile',
          actionLabel: 'Ver perfil'
        },
        {
          id: '6',
          type: 'promotion',
          title: 'Oferta especial!',
          message: 'Upgrade para Premium e tenha acesso a vagas exclusivas por 50% de desconto.',
          timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 dias atrás
          isRead: true,
          priority: 'low',
          actionLabel: 'Ver oferta'
        }
      ]
      
      setNotifications(mockNotifications)
      
    } catch (error) {
      console.error('Erro ao carregar notificações:', error)
    } finally {
      setLoading(false)
    }
  }

  // Marcar notificação como lida
  const markAsRead = useCallback(async (notificationId: string) => {
    try {
      setNotifications(prev => 
        prev.map(notification => 
          notification.id === notificationId 
            ? { ...notification, isRead: true }
            : notification
        )
      )
      
      // Aqui você faria a chamada para a API
      // await api.markNotificationAsRead(notificationId)
      
    } catch (error) {
      console.error('Erro ao marcar notificação como lida:', error)
    }
  }, [])

  // Marcar todas as notificações como lidas
  const markAllAsRead = useCallback(async () => {
    try {
      setNotifications(prev => 
        prev.map(notification => ({ ...notification, isRead: true }))
      )
      
      // Aqui você faria a chamada para a API
      // await api.markAllNotificationsAsRead()
      
    } catch (error) {
      console.error('Erro ao marcar todas as notificações como lidas:', error)
    }
  }, [])

  // Deletar notificação
  const deleteNotification = useCallback(async (notificationId: string) => {
    try {
      setNotifications(prev => 
        prev.filter(notification => notification.id !== notificationId)
      )
      
      // Aqui você faria a chamada para a API
      // await api.deleteNotification(notificationId)
      
    } catch (error) {
      console.error('Erro ao deletar notificação:', error)
    }
  }, [])

  // Adicionar nova notificação (para uso interno do sistema)
  const addNotification = useCallback((notification: Omit<Notification, 'id' | 'timestamp'>) => {
    const newNotification: Notification = {
      ...notification,
      id: Date.now().toString(),
      timestamp: new Date().toISOString()
    }
    
    setNotifications(prev => [newNotification, ...prev])
  }, [])

  // Lidar com clique na notificação
  const handleNotificationClick = useCallback((notification: Notification) => {
    // Marcar como lida se não estiver
    if (!notification.isRead) {
      markAsRead(notification.id)
    }
    
    // Fechar o centro de notificações
    setIsNotificationCenterOpen(false)
    
    // Navegar para a URL da ação se existir
    if (notification.actionUrl) {
      window.location.href = notification.actionUrl
    }
  }, [markAsRead])

  // Contar notificações não lidas
  const unreadCount = notifications.filter(n => !n.isRead).length

  // Simular recebimento de novas notificações em tempo real
  useEffect(() => {
    if (!session?.user) return

    // Simular nova notificação a cada 30 segundos (apenas para demonstração)
    const interval = setInterval(() => {
      const shouldAddNotification = Math.random() > 0.8 // 20% de chance
      
      if (shouldAddNotification) {
        const randomNotifications = [
          {
            type: 'job_match' as const,
            title: 'Nova vaga encontrada!',
            message: 'Uma nova vaga que combina com seu perfil foi publicada.',
            isRead: false,
            priority: 'medium' as const,
            actionUrl: '/candidate/search',
            actionLabel: 'Ver vaga'
          },
          {
            type: 'message' as const,
            title: 'Nova mensagem',
            message: 'Você recebeu uma nova mensagem de um recrutador.',
            isRead: false,
            priority: 'high' as const,
            actionUrl: '/candidate/messages',
            actionLabel: 'Ver mensagem'
          }
        ]
        
        const randomNotification = randomNotifications[Math.floor(Math.random() * randomNotifications.length)]
        addNotification(randomNotification)
      }
    }, 30000) // 30 segundos

    return () => clearInterval(interval)
  }, [session, addNotification])

  return {
    notifications,
    loading,
    unreadCount,
    isNotificationCenterOpen,
    setIsNotificationCenterOpen,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    addNotification,
    handleNotificationClick,
    refreshNotifications: loadNotifications
  }
}