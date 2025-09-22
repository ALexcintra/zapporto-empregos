import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getDonationTier, DonationTier } from '@/components/ui/donation-badge'
import Stripe from 'stripe'

// Inicializar Stripe apenas quando necessário
function getStripe() {
  if (!process.env.STRIPE_SECRET_KEY) {
    throw new Error('STRIPE_SECRET_KEY não configurado')
  }
  return new Stripe(process.env.STRIPE_SECRET_KEY, {
    apiVersion: '2025-08-27.basil'
  })
}

function getEndpointSecret() {
  if (!process.env.STRIPE_WEBHOOK_SECRET) {
    throw new Error('STRIPE_WEBHOOK_SECRET não configurado')
  }
  return process.env.STRIPE_WEBHOOK_SECRET
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.text()
    const signature = request.headers.get('stripe-signature')!

    let event: Stripe.Event

    try {
      const stripe = getStripe()
      const endpointSecret = getEndpointSecret()
      event = stripe.webhooks.constructEvent(body, signature, endpointSecret)
    } catch (err) {
      console.error('Webhook signature verification failed:', err)
      return NextResponse.json(
        { error: 'Webhook signature verification failed' },
        { status: 400 }
      )
    }

    // Processar evento de checkout concluído
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session
      
      if (session.metadata) {
        const { userId, amount, tier } = session.metadata
        const amountNumber = parseFloat(amount)
        
        try {
          // Converter string do tier para o tipo correto
          const donationTier: DonationTier = tier as DonationTier
          
          // Criar registro da doação no banco
          const donation = await prisma.donation.create({
            data: {
              userId: userId,
              amount: amountNumber,
              currency: 'BRL',
              status: 'COMPLETED',
              tier: donationTier,
              stripeSessionId: session.id,
              stripePaymentIntentId: session.payment_intent as string
            }
          })

          // Log da doação processada
          console.log(`Doação criada no banco: ID ${donation.id}`)

          console.log(`Doação processada: R$ ${amountNumber} - Tier: ${tier} - Usuário: ${userId}`)
        } catch (error) {
          console.error('Erro ao processar doação:', error)
        }
      }
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error('Erro no webhook do Stripe:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}