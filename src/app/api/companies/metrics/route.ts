import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const companyId = searchParams.get('companyId')
    const timeframe = searchParams.get('timeframe') || '30' // dias

    if (!companyId) {
      return NextResponse.json(
        { error: 'ID da empresa é obrigatório' },
        { status: 400 }
      )
    }

    // Verificar se empresa existe
    const company = await prisma.company.findUnique({
      where: { id: companyId },
      include: {
        jobs: {
          include: {
            jobApplications: true
          }
        },
        ratings: true
      }
    })

    if (!company) {
      return NextResponse.json(
        { error: 'Empresa não encontrada' },
        { status: 404 }
      )
    }

    // Calcular período
    const daysAgo = parseInt(timeframe)
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - daysAgo)

    // Métricas de vagas
    const activeJobs = company.jobs.filter(job => job.isActive).length
    const totalJobs = company.jobs.length
    const totalApplications = company.jobs.reduce((sum, job) => sum + job.jobApplications.length, 0)

    // Métricas de candidaturas por período
    const recentApplications = await prisma.application.count({
      where: {
        job: {
          companyId: companyId
        },
        appliedAt: {
          gte: startDate
        }
      }
    })

    // Métricas de rating
    const avgRating = company.ratings.length > 0
      ? company.ratings.reduce((sum, rating) => sum + rating.rating, 0) / company.ratings.length
      : 0

    // Estatísticas de candidaturas por status
    const applicationStats = await prisma.application.groupBy({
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

    // Vagas mais populares (com mais candidaturas)
    const popularJobs = await prisma.job.findMany({
      where: {
        companyId: companyId,
        isActive: true
      },
      include: {
        _count: {
          select: {
            jobApplications: true
          }
        }
      },
      orderBy: {
        jobApplications: {
          _count: 'desc'
        }
      },
      take: 5
    })

    // Dados para gráficos - candidaturas por dia (últimos 30 dias)
    const applicationsByDay = await prisma.$queryRaw`
      SELECT 
        DATE(appliedAt) as date,
        COUNT(*) as count
      FROM applications a
      INNER JOIN jobs j ON a.jobId = j.id
      WHERE j.companyId = ${companyId}
        AND a.appliedAt >= ${startDate.toISOString()}
      GROUP BY DATE(appliedAt)
      ORDER BY date ASC
    ` as Array<{ date: string; count: number }>

    // Performance das vagas
    const jobPerformance = company.jobs.map(job => ({
      id: job.id,
      title: job.title,
      applications: job.jobApplications.length,
      views: job.views,
      conversionRate: job.views > 0 ? (job.jobApplications.length / job.views * 100).toFixed(2) : '0',
      isActive: job.isActive,
      createdAt: job.createdAt
    }))

    return NextResponse.json({
      success: true,
      data: {
        overview: {
          activeJobs,
          totalJobs,
          totalApplications,
          recentApplications,
          avgRating: Number(avgRating.toFixed(1)),
          totalRatings: company.ratings.length
        },
        applicationStats: applicationStats.map(stat => ({
          status: stat.status,
          count: stat._count._all
        })),
        popularJobs: popularJobs.map(job => ({
          id: job.id,
          title: job.title,
          applications: job._count.jobApplications,
          views: job.views
        })),
        applicationsByDay: applicationsByDay.map(item => ({
          date: item.date,
          applications: Number(item.count)
        })),
        jobPerformance,
        company: {
          id: company.id,
          name: company.name,
          industry: company.industry,
          size: company.size,
          rating: Number(avgRating.toFixed(1))
        }
      }
    })

  } catch (error: any) {
    console.error('Erro ao buscar métricas:', {
      message: error.message,
      timestamp: new Date().toISOString()
    })

    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}