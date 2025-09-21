import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET - Buscar atividades recentes do sistema
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '20')

    // Buscar atividades recentes de diferentes tipos
    const [recentUsers, recentJobs, recentApplications] = await Promise.all([
      // Usuários recentes
      prisma.user.findMany({
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          createdAt: true
        },
        orderBy: { createdAt: 'desc' },
        take: 5
      }),

      // Vagas recentes
      prisma.job.findMany({
        select: {
          id: true,
          title: true,
          company: {
            select: {
              user: {
                select: {
                  name: true
                }
              }
            }
          },
          createdAt: true
        },
        orderBy: { createdAt: 'desc' },
        take: 5
      }),

      // Candidaturas recentes
      prisma.application.findMany({
        select: {
          id: true,
          candidate: {
            select: {
              user: {
                select: {
                  name: true
                }
              }
            }
          },
          job: {
            select: {
              title: true,
              company: {
                select: {
                  user: {
                    select: {
                      name: true
                    }
                  }
                }
              }
            }
          },
          appliedAt: true
        },
        orderBy: {
          appliedAt: 'desc'
        },
        take: 5
      })
    ])

    // Combinar e formatar atividades
    const activities: any[] = []

    // Adicionar usuários
    recentUsers.forEach((user: any) => {
      activities.push({
        id: `user-${user.id}`,
        type: 'new_user',
        title: 'Novo usuário cadastrado',
        description: `${user.name} se cadastrou como ${user.role === 'CANDIDATE' ? 'candidato' : 'empresa'}`,
        user: user.name,
        timestamp: user.createdAt,
        icon: user.role === 'CANDIDATE' ? 'user' : 'building'
      })
    })

    // Adicionar vagas
    recentJobs.forEach((job: any) => {
      activities.push({
        id: `job-${job.id}`,
        type: 'new_job',
        title: 'Nova vaga publicada',
        description: `${job.company.user.name} publicou a vaga: ${job.title}`,
        user: job.company.user.name,
        timestamp: job.createdAt,
        icon: 'briefcase'
      })
    })

    // Adicionar candidaturas
    recentApplications.forEach((application: any) => {
      activities.push({
        id: `application-${application.id}`,
        type: 'new_application',
        title: 'Nova candidatura',
        description: `${application.candidate.user.name} se candidatou para ${application.job.title} na ${application.job.company.user.name}`,
        user: application.candidate.user.name,
        timestamp: application.appliedAt,
        icon: 'send'
      })
    })

    // Ordenar por data e limitar
    activities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    const limitedActivities = activities.slice(0, limit)

    return NextResponse.json({
      success: true,
      data: {
        activities: limitedActivities,
        count: limitedActivities.length
      }
    })

  } catch (error) {
    console.error('Erro ao buscar atividades:', error)
    return NextResponse.json(
      { success: false, error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}