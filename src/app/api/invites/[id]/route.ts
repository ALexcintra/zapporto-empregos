import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

// Schema de validação para atualizar convite
const updateInviteSchema = z.object({
  status: z.enum(['PENDING', 'ACCEPTED', 'DECLINED', 'EXPIRED']).optional(),
  response: z.string().optional(), // Resposta do candidato
})

interface RouteParams {
  params: Promise<{
    id: string
  }>
}

// GET - Buscar convite específico
export async function GET(
  request: NextRequest,
  { params }: RouteParams
) {
  const { id } = await params
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const invite = await prisma.companyInvite.findUnique({
      where: { id },
      include: {
        company: {
          include: {
            user: {
              select: { name: true, avatar: true }
            }
          }
        },
        candidate: {
          include: {
            user: {
              select: { name: true, avatar: true }
            }
          }
        }
      }
    })

    if (!invite) {
      return NextResponse.json(
        { error: 'Convite não encontrado' },
        { status: 404 }
      )
    }

    // Verificar se o usuário tem permissão para ver este convite
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: { company: true, candidate: true }
    })

    const hasPermission = 
      (user?.company?.id === invite.companyId) ||
      (user?.candidate?.id === invite.candidateId)

    if (!hasPermission) {
      return NextResponse.json(
        { error: 'Sem permissão para acessar este convite' },
        { status: 403 }
      )
    }

    // Marcar como visualizado se for o candidato
    if (user?.candidate?.id === invite.candidateId && !invite.viewedAt) {
      await prisma.companyInvite.update({
          where: { id },
        data: { viewedAt: new Date() }
      })
    }

    return NextResponse.json(invite)
  } catch (error) {
    console.error('Erro ao buscar convite:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

// PATCH - Atualizar convite (aceitar/recusar)
export async function PATCH(
  request: NextRequest,
  { params }: RouteParams
) {
  const { id } = await params
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const body = await request.json()
    const validatedData = updateInviteSchema.parse(body)

    // Buscar o convite
    const invite = await prisma.companyInvite.findUnique({
      where: { id },
      include: {
        company: { include: { user: true } },
        candidate: { include: { user: true } }
      }
    })

    if (!invite) {
      return NextResponse.json(
        { error: 'Convite não encontrado' },
        { status: 404 }
      )
    }

    // Verificar permissões
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: { company: true, candidate: true }
    })

    // Apenas o candidato pode aceitar/recusar
    if (validatedData.status && ['ACCEPTED', 'DECLINED'].includes(validatedData.status)) {
      if (user?.candidate?.id !== invite.candidateId) {
        return NextResponse.json(
          { error: 'Apenas o candidato pode aceitar ou recusar o convite' },
          { status: 403 }
        )
      }

      if (invite.status !== 'PENDING') {
        return NextResponse.json(
          { error: 'Este convite já foi respondido' },
          { status: 409 }
        )
      }
    }

    // Atualizar o convite
    const updatedInvite = await prisma.companyInvite.update({
      where: { id },
      data: {
        ...validatedData,
        respondedAt: validatedData.status ? new Date() : undefined,
      },
      include: {
        company: {
          include: {
            user: {
              select: { name: true, avatar: true }
            }
          }
        },
        candidate: {
          include: {
            user: {
              select: { name: true, avatar: true }
            }
          }
        }
      }
    })

    // Criar notificação para a empresa se o status mudou
    if (validatedData.status && ['ACCEPTED', 'DECLINED'].includes(validatedData.status)) {
      const statusText = validatedData.status === 'ACCEPTED' ? 'aceitou' : 'recusou'
      
      await prisma.notification.create({
        data: {
          userId: invite.company.user.id,
          type: 'APPLICATION_STATUS_CHANGED',
          title: `Convite ${statusText}`,
          message: `${invite.candidate.user.name} ${statusText} seu convite: ${invite.title}`,
          data: JSON.stringify({ 
            inviteId: invite.id,
            status: validatedData.status,
            response: validatedData.response 
          })
        }
      })
    }

    return NextResponse.json(updatedInvite)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Erro ao atualizar convite:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

// DELETE - Cancelar convite (apenas empresa)
export async function DELETE(
  request: NextRequest,
  { params }: RouteParams
) {
  const { id } = await params
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    // Buscar o convite
    const invite = await prisma.companyInvite.findUnique({
      where: { id },
      include: {
        company: { include: { user: true } },
        candidate: { include: { user: true } }
      }
    })

    if (!invite) {
      return NextResponse.json(
        { error: 'Convite não encontrado' },
        { status: 404 }
      )
    }

    // Verificar se é a empresa que enviou o convite
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: { company: true }
    })

    if (user?.company?.id !== invite.companyId) {
      return NextResponse.json(
        { error: 'Apenas a empresa que enviou pode cancelar o convite' },
        { status: 403 }
      )
    }

    if (invite.status !== 'PENDING') {
      return NextResponse.json(
        { error: 'Não é possível cancelar um convite já respondido' },
        { status: 409 }
      )
    }

    // Deletar o convite
    await prisma.companyInvite.delete({
      where: { id }
    })

    // Criar notificação para o candidato
    await prisma.notification.create({
      data: {
        userId: invite.candidate.user.id,
        type: 'SYSTEM_ANNOUNCEMENT',
        title: 'Convite cancelado',
        message: `O convite "${invite.title}" de ${invite.company.user.name} foi cancelado`,
        data: JSON.stringify({ inviteId: invite.id })
      }
    })

    return NextResponse.json({ message: 'Convite cancelado com sucesso' })
  } catch (error) {
    console.error('Erro ao cancelar convite:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}