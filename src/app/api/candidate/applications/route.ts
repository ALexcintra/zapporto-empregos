import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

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
        { error: 'Apenas candidatos podem acessar esta página' },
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

    // Buscar candidaturas do candidato
    const applications = await prisma.application.findMany({
      where: {
        candidateId: candidate.id
      },
      include: {
        job: {
          include: {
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

    // Calcular estatísticas
    const stats = {
      totalApplications: applications.length,
      pendingApplications: applications.filter(app => app.status === 'PENDING').length,
      interviewsScheduled: applications.filter(app => app.status === 'INTERVIEW').length,
      profileViews: candidate.profileViewsCount || 0
    }

    // Formatar dados das candidaturas
    const formattedApplications = applications.map(app => ({
      id: app.id,
      appliedAt: app.appliedAt.toISOString(),
      status: app.status,
      coverLetter: app.coverLetter,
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

    return NextResponse.json({
      success: true,
      data: {
        applications: formattedApplications,
        stats
      }
    })

  } catch (error) {
    console.error('Erro ao buscar candidaturas:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}