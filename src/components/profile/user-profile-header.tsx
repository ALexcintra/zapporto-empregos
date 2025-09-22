import React from 'react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { DonationBadge, useDonationTier } from '@/components/ui/donation-badge'
import { User } from 'lucide-react'

interface UserProfileHeaderProps {
  user: {
    id: string
    name: string
    email: string
    avatar?: string | null
    role: 'CANDIDATE' | 'COMPANY' | 'ADMIN'
  }
  showDonationBadge?: boolean
}

export function UserProfileHeader({ user, showDonationBadge = true }: UserProfileHeaderProps) {
  const { tier, loading } = useDonationTier(user.id)

  return (
    <div className="flex items-center gap-4 p-6 bg-white rounded-lg shadow-sm border">
      <Avatar className="h-16 w-16">
        <AvatarImage src={user.avatar || undefined} alt={user.name} />
        <AvatarFallback>
          <User className="h-8 w-8" />
        </AvatarFallback>
      </Avatar>
      
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-1">
          <h2 className="text-xl font-semibold text-gray-900">
            {user.name}
          </h2>
          {showDonationBadge && !loading && tier && (
            <DonationBadge tier={tier} />
          )}
        </div>
        
        <p className="text-gray-600">{user.email}</p>
        
        <div className="mt-2">
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
            {user.role === 'CANDIDATE' ? 'Candidato' : 
             user.role === 'COMPANY' ? 'Empresa' : 'Administrador'}
          </span>
        </div>
      </div>
    </div>
  )
}

// Exemplo de como usar em comentários/avaliações
export function UserComment({ 
  user, 
  comment, 
  date 
}: { 
  user: { id: string; name: string; avatar?: string | null }, 
  comment: string, 
  date: Date 
}) {
  const { tier } = useDonationTier(user.id)

  return (
    <div className="flex gap-3 p-4 border-b">
      <Avatar className="h-10 w-10">
        <AvatarImage src={user.avatar || undefined} alt={user.name} />
        <AvatarFallback>
          <User className="h-5 w-5" />
        </AvatarFallback>
      </Avatar>
      
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-1">
          <span className="font-medium text-gray-900">{user.name}</span>
          {tier && <DonationBadge tier={tier} showText={false} />}
          <span className="text-sm text-gray-500">
            {date.toLocaleDateString('pt-BR')}
          </span>
        </div>
        
        <p className="text-gray-700">{comment}</p>
      </div>
    </div>
  )
}