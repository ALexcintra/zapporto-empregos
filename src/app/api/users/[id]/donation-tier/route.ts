import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getDonationTier } from '@/components/ui/donation-badge'

// GET - Buscar tier de doação de um usuário
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: userId } = await params

    // Buscar a maior doação do usuário para determinar o tier
    const highestDonation = await prisma.donation.findFirst({
      where: {
        userId: userId,
        status: 'COMPLETED'
      },
      orderBy: {
        amount: 'desc'
      }
    })

    let tier = null
    if (highestDonation) {
      tier = getDonationTier(highestDonation.amount)
    }

    return NextResponse.json({ tier })
  } catch (error) {
    console.error('Erro ao buscar tier de doação:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}