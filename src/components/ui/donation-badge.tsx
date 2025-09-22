import React from 'react'
import { cn } from '@/lib/utils'
import { Heart, Star, Sparkles } from 'lucide-react'

export type DonationTier = 'SUPPORTER' | 'CONTRIBUTOR' | 'SPONSOR' | null

interface DonationBadgeProps {
  tier: DonationTier
  className?: string
  showText?: boolean
}

export function DonationBadge({ tier, className, showText = true }: DonationBadgeProps) {
  if (!tier) return null

  const badgeConfig = {
    SUPPORTER: {
      icon: Heart,
      text: 'Apoiador',
      emoji: '🌱',
      className: 'bg-green-100 text-green-700 border-green-200',
      iconClassName: 'text-green-600'
    },
    CONTRIBUTOR: {
      icon: Star,
      text: 'Contribuidor',
      emoji: '🚀',
      className: 'bg-blue-100 text-blue-700 border-blue-200',
      iconClassName: 'text-blue-600'
    },
    SPONSOR: {
      icon: Sparkles,
      text: 'Patrocinador',
      emoji: '⭐',
      className: 'bg-yellow-100 text-yellow-700 border-yellow-200',
      iconClassName: 'text-yellow-600'
    }
  }

  const config = badgeConfig[tier]
  const Icon = config.icon

  return (
    <div className={cn(
      'inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium border',
      config.className,
      className
    )}>
      <Icon className={cn('h-3 w-3', config.iconClassName)} />
      {showText && (
        <span>{config.text}</span>
      )}
    </div>
  )
}

// Função para determinar o tier baseado no valor da doação
export function getDonationTier(amount: number): DonationTier {
  if (amount >= 100) return 'SPONSOR'
  if (amount >= 40) return 'CONTRIBUTOR'
  if (amount >= 10) return 'SUPPORTER'
  return null
}

// Hook para buscar o tier de doação de um usuário
export function useDonationTier(userId: string) {
  const [tier, setTier] = React.useState<DonationTier>(null)
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    async function fetchTier() {
      try {
        const response = await fetch(`/api/users/${userId}/donation-tier`)
        if (response.ok) {
          const data = await response.json()
          setTier(data.tier)
        }
      } catch (error) {
        console.error('Erro ao buscar tier de doação:', error)
      } finally {
        setLoading(false)
      }
    }

    if (userId) {
      fetchTier()
    }
  }, [userId])

  return { tier, loading }
}