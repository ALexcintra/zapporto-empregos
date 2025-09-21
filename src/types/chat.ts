export interface Message {
  id: string
  conversationId: string
  senderId: string
  receiverId: string
  content: string
  messageType: 'TEXT' | 'IMAGE' | 'FILE' | 'SYSTEM'
  isRead: boolean
  readAt?: Date
  isDelivered: boolean
  deliveredAt?: Date
  createdAt: Date
  sender: {
    id: string
    name: string
    avatar?: string
    role: string
  }
  receiver: {
    id: string
    name: string
    avatar?: string
    role: string
  }
}

export interface Conversation {
  id: string
  participant: {
    id: string
    name: string
    avatar?: string
    role: string
  }
  lastMessage?: Message
  unreadCount: number
  lastMessageAt: Date
  createdAt: Date
}

export interface ChatUser {
  id: string
  name: string
  avatar?: string
  role: string
}