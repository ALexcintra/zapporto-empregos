import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

// POST - Criar nova candidatura
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Não autorizado' },
        { status: 401 }
      )
    }

    if (session.user.role !== 'CANDIDATE') {
      return NextResponse.json(
        { error: 'Apenas candidatos podem se candidatar a vagas' },
        { status: 403 }
      )
    }

    const { jobId } = await request.json()

    if (!jobId) {
      return NextResponse.json(
        { error: 'ID da vaga é obrigatório' },
        { status: 400 }
      )
    }

    // Verificar se a vaga existe e está ativa
    const job = await prisma.job.findUnique({
      where: { id: jobId },
      include: {
        company: {
          select: {
            id: true,
            name: true
          }
        }
      }
    })

    if (!job) {
      return NextResponse.json(
        { error: 'Vaga não encontrada' },
        { status: 404 }
      )
    }

    if (!job.isActive) {
      return NextResponse.json(
        { error: 'Esta vaga não está mais ativa' },
        { status: 400 }
      )
    }

    // Buscar candidato
    const candidate = await prisma.candidate.findUnique({
      where: { userId: session.user.id }
    })

    if (!candidate) {
      return NextResponse.json(
        { error: 'Perfil de candidato não encontrado' },
        { status: 404 }
      )
    }

    // Verificar se já se candidatou
    const existingApplication = await prisma.jobApplication.findUnique({
      where: {
        candidateId_jobId: {
          candidateId: candidate.id,
          jobId: jobId
        }
      }
    })

    if (existingApplication) {
      return NextResponse.json(
        { error: 'Você já se candidatou a esta vaga' },
        { status: 400 }
      )
    }

    // Criar candidatura
    const application = await prisma.jobApplication.create({
      data: {
        candidateId: candidate.id,
        jobId: jobId,
        status: 'PENDING'
      },
      include: {
        job: {
          select: {
            title: true,
            company: {
              select: {
                name: true
              }
            }
          }
        }
      }
    })

    return NextResponse.json({
      success: true,
      message: 'Candidatura enviada com sucesso!',
      data: {
        id: application.id,
        status: application.status,
        appliedAt: application.appliedAt.toISOString(),
        job: {
          title: application.job.title,
          company: application.job.company.name
        }
      }
    })

  } catch (error) {
    console.error('Erro ao criar candidatura:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

// GET - Listar candidaturas do usuário
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Não autorizado' },
        { status: 401 }
      )
    }

    if (session.user.role !== 'CANDIDATE') {
      return NextResponse.json(
        { error: 'Apenas candidatos podem ver suas candidaturas' },
        { status: 403 }
      )
    }

    // Buscar candidato
    const candidate = await prisma.candidate.findUnique({
      where: { userId: session.user.id }
    })

    if (!candidate) {
      return NextResponse.json(
        { error: 'Perfil de candidato não encontrado' },
        { status: 404 }
      )
    }

    // Buscar candidaturas
    const applications = await prisma.jobApplication.findMany({
      where: {
        candidateId: candidate.id
      },
      include: {
        job: {
          select: {
            id: true,
            title: true,
            location: true,
            workType: true,
            salary: true,
            company: {
              select: {
                id: true,
                name: true,
                logo: true
              }
            }
          }
        }
      },
      orderBy: {
        appliedAt: 'desc'
      }
    })

    return NextResponse.json({
      success: true,
      data: applications.map(app => ({
        id: app.id,
        status: app.status,
        appliedAt: app.appliedAt.toISOString(),
        job: {
          id: app.job.id,
          title: app.job.title,
          location: app.job.location,
          workType: app.job.workType,
          salary: app.job.salary,
          company: {
            id: app.job.company.id,
            name: app.job.company.name,
            logo: app.job.company.logo
          }
        }
      }))
    })

  } catch (error) {
    console.error('Erro ao buscar candidaturas:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}