import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

// GET - Listar candidatos da empresa
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Não autorizado' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const companyId = searchParams.get('companyId')
    const page = Math.max(1, parseInt(searchParams.get('page') || '1'))
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get('limit') || '20')))
    const search = searchParams.get('search')?.trim() || ''
    const status = searchParams.get('status') || 'all'
    const jobId = searchParams.get('jobId') || 'all'

    if (!companyId) {
      return NextResponse.json(
        { error: 'ID da empresa é obrigatório' },
        { status: 400 }
      )
    }

    // Verificar se o usuário tem acesso à empresa
    const company = await prisma.company.findFirst({
      where: { 
        id: companyId,
        userId: session.user.id
      }
    })

    if (!company) {
      return NextResponse.json(
        { error: 'Empresa não encontrada ou sem permissão' },
        { status: 403 }
      )
    }

    // Construir filtros para candidaturas
    const where: any = {
      job: {
        companyId: companyId
      }
    }

    // Filtro por status
    if (status !== 'all') {
      where.status = status
    }

    // Filtro por vaga específica
    if (jobId !== 'all') {
      where.jobId = jobId
    }

    // Filtro de busca por nome ou email do candidato
    if (search) {
      where.candidate = {
        user: {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { email: { contains: search, mode: 'insensitive' } }
          ]
        }
      }
    }

    const skip = (page - 1) * limit

    // Buscar candidaturas com dados dos candidatos
    const [applications, totalCount] = await Promise.all([
      prisma.application.findMany({
        where,
        include: {
          candidate: {
            include: {
              user: {
                select: {
                  name: true,
                  email: true
                }
              }
            }
          },
          job: {
            select: {
              id: true,
              title: true
            }
          }
        },
        skip,
        take: limit,
        orderBy: { appliedAt: 'desc' }
      }),
      prisma.application.count({ where })
    ])

    // Formatar dados dos candidatos
    const candidates = applications.map(app => ({
      id: app.candidate.id,
      name: app.candidate.user.name,
      email: app.candidate.user.email,
      phone: app.candidate.phone,
      city: app.candidate.city,
      state: app.candidate.state,
      appliedJob: {
        id: app.job.id,
        title: app.job.title,
        appliedAt: app.appliedAt.toISOString()
      },
      status: app.status,
      experience: app.candidate.experience || 'Não informado',
      education: app.candidate.education || 'Não informado',
      skills: app.candidate.skills ? JSON.parse(app.candidate.skills) : [],
      rating: app.candidate.rating,
      notes: app.notes,
      coverLetter: app.coverLetter,
      applicationId: app.id
    }))

    // Estatísticas por status
    const statusStats = await prisma.application.groupBy({
      by: ['status'],
      where: {
        job: {
          companyId: companyId
        }
      },
      _count: {
        _all: true
      }
    })

    const statusCounts = statusStats.reduce((acc, stat) => {
      acc[stat.status] = stat._count._all
      return acc
    }, {} as Record<string, number>)

    const totalPages = Math.ceil(totalCount / limit)

    return NextResponse.json({
      success: true,
      data: {
        candidates,
        pagination: {
          currentPage: page,
          totalPages,
          totalCount,
          limit,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1
        },
        statusCounts,
        filters: {
          search,
          status,
          jobId
        }
      }
    })

  } catch (error) {
    console.error('Erro ao listar candidatos:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

// PUT - Atualizar status do candidato
export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Não autorizado' },
        { status: 401 }
      )
    }

    const data = await request.json()
    const { applicationId, status, notes } = data

    if (!applicationId || !status) {
      return NextResponse.json(
        { error: 'applicationId e status são obrigatórios' },
        { status: 400 }
      )
    }

    // Validar status
    const validStatuses = ['PENDING', 'REVIEWING', 'INTERVIEW', 'ACCEPTED', 'REJECTED', 'WITHDRAWN']
    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { error: 'Status inválido' },
        { status: 400 }
      )
    }

    // Buscar a candidatura e verificar permissão
    const application = await prisma.application.findUnique({
      where: { id: applicationId },
      include: {
        job: {
          include: {
            company: true
          }
        }
      }
    })

    if (!application) {
      return NextResponse.json(
        { error: 'Candidatura não encontrada' },
        { status: 404 }
      )
    }

    // Verificar se o usuário tem permissão (é dono da empresa)
    if (application.job.company.userId !== session.user.id) {
      return NextResponse.json(
        { error: 'Sem permissão para alterar esta candidatura' },
        { status: 403 }
      )
    }

    // Atualizar candidatura
    const updatedApplication = await prisma.application.update({
      where: { id: applicationId },
      data: {
        status,
        notes: notes?.trim()
      },
      include: {
        candidate: {
          include: {
            user: {
              select: {
                name: true,
                email: true
              }
            }
          }
        },
        job: {
          select: {
            title: true
          }
        }
      }
    })

    return NextResponse.json({
      success: true,
      data: {
        id: updatedApplication.id,
        status: updatedApplication.status,
        notes: updatedApplication.notes,
        candidate: {
          name: updatedApplication.candidate.user.name,
          email: updatedApplication.candidate.user.email
        },
        job: {
          title: updatedApplication.job.title
        },
        updatedAt: updatedApplication.updatedAt.toISOString()
      }
    })

  } catch (error) {
    console.error('Erro ao atualizar candidatura:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}