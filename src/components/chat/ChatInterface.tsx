'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { ChatWindow } from './ChatWindow'
import { ConversationList } from './ConversationList'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { MessageCircle, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import { Conversation, Message } from '@/types/chat'

interface ChatInterfaceProps {
  className?: string
  isMinimized?: boolean
  onToggleMinimize?: () => void
}

export function ChatInterface({ className, isMinimized, onToggleMinimize }: ChatInterfaceProps) {
  const { data: session } = useSession()
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null)
  const [isNewConversationOpen, setIsNewConversationOpen] = useState(false)
  const [newConversationEmail, setNewConversationEmail] = useState('')
  const [isCreatingConversation, setIsCreatingConversation] = useState(false)
  const [isMobile, setIsMobile] = useState(false)

  // Detectar se é mobile
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768)
    }
    
    checkMobile()
    window.addEventListener('resize', checkMobile)
    
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  // Solicitar permissão para notificações
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
          toast.success('Notificações ativadas', {
            description: 'Você receberá notificações de novas mensagens'
          })
        }
      })
    }
  }, [])

  const handleCreateConversation = async () => {
    if (!newConversationEmail.trim()) {
      toast.error('Email é obrigatório')
      return
    }

    try {
      setIsCreatingConversation(true)
      
      // Primeiro, buscar o usuário pelo email
      const userResponse = await fetch(`/api/users/search?email=${encodeURIComponent(newConversationEmail)}`)
      if (!userResponse.ok) {
        toast.error('Usuário não encontrado')
        return
      }
      
      const userData = await userResponse.json()
      
      // Criar conversa
      const response = await fetch('/api/conversations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          participantId: userData.id
        })
      })

      if (response.ok) {
        const conversationData = await response.json()
        
        // Criar objeto de conversa compatível
        const newConversation: Conversation = {
          id: conversationData.id,
          participant: conversationData.participant,
          unreadCount: 0,
          lastMessageAt: new Date(),
          createdAt: new Date()
        }
        
        setSelectedConversation(newConversation)
        setIsNewConversationOpen(false)
        setNewConversationEmail('')
        
        toast.success(
          conversationData.isExisting 
            ? 'Conversa encontrada' 
            : 'Nova conversa criada'
        )
      } else {
        const error = await response.json()
        toast.error(error.error || 'Erro ao criar conversa')
      }
    } catch (error) {
      console.error('Erro ao criar conversa:', error)
      toast.error('Erro ao criar conversa')
    } finally {
      setIsCreatingConversation(false)
    }
  }

  const handleSelectConversation = (conversation: Conversation) => {
    setSelectedConversation(conversation)
  }

  const handleCloseChat = () => {
    setSelectedConversation(null)
  }

  if (!session?.user?.id) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-500">
        <p>Faça login para acessar o chat</p>
      </div>
    )
  }

  if (isMinimized) {
    return (
      <div className={cn("fixed bottom-4 right-4 z-50", className)}>
        <Button
          onClick={onToggleMinimize}
          className="rounded-full h-12 w-12 shadow-lg"
        >
          <MessageCircle className="h-6 w-6" />
        </Button>
      </div>
    )
  }

  return (
    <div className={cn(
      "bg-white border rounded-lg shadow-lg",
      isMobile 
        ? "fixed inset-4 z-50" 
        : "w-full max-w-4xl h-96",
      className
    )}>
      <div className="flex h-full">
        {/* Lista de conversas */}
        <div className={cn(
          "border-r",
          isMobile && selectedConversation 
            ? "hidden" 
            : "w-full md:w-1/3"
        )}>
          <ConversationList
            currentUserId={session.user.id}
            selectedConversationId={selectedConversation?.id}
            onSelectConversation={handleSelectConversation}
            onNewConversation={() => setIsNewConversationOpen(true)}
          />
        </div>

        {/* Janela de chat */}
        <div className={cn(
          isMobile && !selectedConversation 
            ? "hidden" 
            : "flex-1"
        )}>
          {selectedConversation ? (
            <ChatWindow
              conversation={selectedConversation}
              currentUserId={session.user.id}
              onClose={isMobile ? handleCloseChat : undefined}
            />
          ) : (
            <div className="flex items-center justify-center h-full text-gray-500 bg-gray-50">
              <div className="text-center">
                <MessageCircle className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <p className="text-lg font-medium mb-2">Selecione uma conversa</p>
                <p className="text-sm">Escolha uma conversa para começar a conversar</p>
              </div>
            </div>
          )}
        </div>

        {/* Botão de fechar (mobile) */}
        {isMobile && onToggleMinimize && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggleMinimize}
            className="absolute top-2 right-2 z-10"
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* Dialog para nova conversa */}
      <Dialog open={isNewConversationOpen} onOpenChange={setIsNewConversationOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nova Conversa</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="email">Email do usuário</Label>
              <Input
                id="email"
                type="email"
                placeholder="Digite o email do usuário"
                value={newConversationEmail}
                onChange={(e) => setNewConversationEmail(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    handleCreateConversation()
                  }
                }}
              />
            </div>
            <div className="flex justify-end space-x-2">
              <Button
                variant="outline"
                onClick={() => setIsNewConversationOpen(false)}
              >
                Cancelar
              </Button>
              <Button
                onClick={handleCreateConversation}
                disabled={isCreatingConversation || !newConversationEmail.trim()}
              >
                {isCreatingConversation ? 'Criando...' : 'Criar Conversa'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}