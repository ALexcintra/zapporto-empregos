import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

// Schema de validação para criar convite
const createInviteSchema = z.object({
  candidateId: z.string().min(1, 'ID do candidato é obrigatório'),
  title: z.string().min(1, 'Título é obrigatório'),
  message: z.string().min(1, 'Mensagem é obrigatória'),
  position: z.string().optional(),
  salaryOffer: z.number().positive().optional(),
  benefits: z.string().optional(),
  priority: z.enum(['LOW', 'NORMAL', 'HIGH', 'URGENT']).default('NORMAL'),
  expiresAt: z.string().datetime().optional(),
})

// GET - Listar convites (para empresas e candidatos)
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type') // 'sent' ou 'received'
    const status = searchParams.get('status')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const skip = (page - 1) * limit

    // Verificar se é empresa ou candidato
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: { company: true, candidate: true }
    })

    if (!user) {
      return NextResponse.json({ error: 'Usuário não encontrado' }, { status: 404 })
    }

    let whereClause: any = {}
    
    if (user.company && type === 'sent') {
      // Empresa vendo convites enviados
      whereClause.companyId = user.company.id
    } else if (user.candidate && type === 'received') {
      // Candidato vendo convites recebidos
      whereClause.candidateId = user.candidate.id
    } else {
      return NextResponse.json({ error: 'Tipo de consulta inválido' }, { status: 400 })
    }

    if (status) {
      whereClause.status = status
    }

    const [invites, total] = await Promise.all([
      prisma.companyInvite.findMany({
        where: whereClause,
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
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.companyInvite.count({ where: whereClause })
    ])

    return NextResponse.json({
      invites,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Erro ao buscar convites:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

// POST - Criar novo convite (apenas empresas)
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    // Verificar se é uma empresa
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: { company: true }
    })

    if (!user?.company) {
      return NextResponse.json(
        { error: 'Apenas empresas podem enviar convites' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const validatedData = createInviteSchema.parse(body)

    // Verificar se o candidato existe
    const candidate = await prisma.candidate.findUnique({
      where: { id: validatedData.candidateId },
      include: { user: true }
    })

    if (!candidate) {
      return NextResponse.json(
        { error: 'Candidato não encontrado' },
        { status: 404 }
      )
    }

    // Verificar se já existe um convite pendente
    const existingInvite = await prisma.companyInvite.findFirst({
      where: {
        companyId: user.company.id,
        candidateId: validatedData.candidateId,
        status: 'PENDING'
      }
    })

    if (existingInvite) {
      return NextResponse.json(
        { error: 'Já existe um convite pendente para este candidato' },
        { status: 409 }
      )
    }

    // Criar o convite
    const invite = await prisma.companyInvite.create({
      data: {
        companyId: user.company.id,
        candidateId: validatedData.candidateId,
        title: validatedData.title,
        message: validatedData.message,
        position: validatedData.position,
        salaryOffer: validatedData.salaryOffer,
        benefits: validatedData.benefits,
        priority: validatedData.priority,
        expiresAt: validatedData.expiresAt ? new Date(validatedData.expiresAt) : undefined,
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

    // Criar notificação para o candidato
    await prisma.notification.create({
      data: {
        userId: candidate.userId,
        type: 'JOB_INVITE',
        title: 'Novo convite de empresa',
        message: `${user.company.name} enviou um convite: ${validatedData.title}`,
        data: JSON.stringify({ inviteId: invite.id })
      }
    })

    return NextResponse.json(invite, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Erro ao criar convite:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}