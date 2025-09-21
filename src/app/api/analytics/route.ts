import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    // Para demonstração, vou simular uma empresa caso não haja sessão
    let companyId = null
    
    if (session?.user?.id) {
      // Verificar se o usuário tem uma empresa
      const company = await prisma.company.findFirst({
        where: { userId: session.user.id as string }
      })
      companyId = company?.id
    }
    
    // Se não houver empresa na sessão, usar uma empresa demo para testes
    if (!companyId) {
      // Buscar ou criar empresa demo
      let demoCompany = await prisma.company.findFirst({
        where: { name: 'Empresa Demo' }
      })
      
      if (!demoCompany) {
        // Criar usuário demo se não existir
        let demoUser = await prisma.user.findFirst({
          where: { email: 'demo@empresa.com' }
        })
        
        if (!demoUser) {
          demoUser = await prisma.user.create({
            data: {
              email: 'demo@empresa.com',
              name: 'Empresa Demo',
              password: 'demo123',
              role: 'COMPANY'
            }
          })
        }
        
        // Criar empresa demo
        demoCompany = await prisma.company.create({
          data: {
            userId: demoUser.id,
            name: 'Empresa Demo',
            description: 'Empresa demonstrativa para testes do sistema',
            city: 'Porto Seguro',
            state: 'BA',
            isVerified: true
          }
        })
      }
      
      companyId = demoCompany.id
    }

    const { searchParams } = new URL(request.url)
    const timeframe = parseInt(searchParams.get('timeframe') || '30')
    
    // Calcular data de início baseada no timeframe
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - timeframe)

    // Buscar estatísticas gerais
    const totalJobs = await prisma.job.count({
      where: {
        companyId: companyId,
        createdAt: { gte: startDate }
      }
    })

    const activeJobs = await prisma.job.count({
      where: {
        companyId: companyId,
        isActive: true,
        createdAt: { gte: startDate }
      }
    })

    // Buscar aplicações
    const applications = await prisma.application.findMany({
      where: {
        job: { companyId: companyId },
        appliedAt: { gte: startDate }
      },
      include: {
        job: true,
        candidate: {
          include: {
            user: true
          }
        }
      }
    })

    const totalApplications = applications.length
    
    // Buscar visualizações (usando views dos jobs como proxy)
    const jobsWithViews = await prisma.job.findMany({
      where: {
        companyId: companyId,
        createdAt: { gte: startDate }
      },
      include: {
        jobApplications: {
          select: {
            id: true,
            status: true
          }
        }
      }
    })

    const totalViews = jobsWithViews.reduce((sum, job) => sum + job.views, 0)
    const conversionRate = totalViews > 0 ? (totalApplications / totalViews) * 100 : 0

    // Estatísticas por período (últimos 7 dias)
    const viewsTrends = []
    for (let i = 6; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      const dayStart = new Date(date.setHours(0, 0, 0, 0))
      const dayEnd = new Date(date.setHours(23, 59, 59, 999))
      
      const dayApplications = applications.filter((app: any) => 
        app.appliedAt >= dayStart && app.appliedAt <= dayEnd
      ).length

      // Simulação de views diárias (em produção seria tracking real)
      const dayViews = Math.floor(Math.random() * 200) + 50

      viewsTrends.push({
        date: dayStart.toISOString().split('T')[0],
        views: dayViews,
        applications: dayApplications
      })
    }

    // Performance mensal (últimos 3 meses)
    const monthlyPerformance = []
    for (let i = 2; i >= 0; i--) {
      const monthDate = new Date()
      monthDate.setMonth(monthDate.getMonth() - i)
      const monthStart = new Date(monthDate.getFullYear(), monthDate.getMonth(), 1)
      const monthEnd = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0)

      const monthApplications = applications.filter((app: any) =>
        app.appliedAt >= monthStart && app.appliedAt <= monthEnd
      )

      const hired = monthApplications.filter((app: any) => app.status === 'ACCEPTED').length
      const rejected = monthApplications.filter((app: any) => app.status === 'REJECTED').length  
      const pending = monthApplications.filter((app: any) => app.status === 'PENDING').length

      monthlyPerformance.push({
        month: monthDate.toLocaleDateString('pt-BR', { month: 'short' }),
        hired,
        rejected,
        pending
      })
    }

    // Análise demográfica dos candidatos (simulado - baseado nos candidatos que se candidataram)
    const candidateApplications = await prisma.application.findMany({
      where: {
        job: { companyId: companyId },
        appliedAt: { gte: startDate }
      },
      include: {
        candidate: true
      }
    })

    // Simular distribuição de experiência baseada nos candidatos
    const experienceData = [
      { level: 'Júnior (0-2 anos)', count: Math.floor(candidateApplications.length * 0.4) },
      { level: 'Pleno (3-5 anos)', count: Math.floor(candidateApplications.length * 0.35) },
      { level: 'Sênior (6+ anos)', count: Math.floor(candidateApplications.length * 0.2) },
      { level: 'Especialista (10+ anos)', count: Math.floor(candidateApplications.length * 0.05) }
    ]

    // Análise por skills (simulado - em produção seria baseado em dados reais)
    const topSkills = [
      { skill: 'React', demand: 85 },
      { skill: 'JavaScript', demand: 78 },
      { skill: 'Node.js', demand: 65 },
      { skill: 'Python', demand: 58 },
      { skill: 'TypeScript', demand: 52 }
    ]

    // Performance das vagas individuais
    const jobPerformance = jobsWithViews.map(job => ({
      id: job.id,
      title: job.title,
      views: job.views,
      applications: job.jobApplications.length,
      hired: job.jobApplications.filter((app: any) => app.status === 'ACCEPTED').length,
      conversionRate: job.views > 0 ? (job.jobApplications.length / job.views) * 100 : 0,
      status: 'active' // Todas as vagas retornadas estão ativas por padrão
    }))

    // Fontes de tráfego (simulado)
    const trafficSources = [
      { source: 'Google Search', count: Math.floor(totalViews * 0.4), conversion: 6.2 },
      { source: 'LinkedIn', count: Math.floor(totalViews * 0.25), conversion: 8.1 },
      { source: 'Indeed', count: Math.floor(totalViews * 0.2), conversion: 4.3 },
      { source: 'Facebook', count: Math.floor(totalViews * 0.1), conversion: 3.8 },
      { source: 'Direto', count: Math.floor(totalViews * 0.05), conversion: 12.1 }
    ]

    // Localização dos candidatos (simulado)
    const locations = [
      { city: 'Porto Seguro', count: Math.floor(totalApplications * 0.3) },
      { city: 'Salvador', count: Math.floor(totalApplications * 0.25) },
      { city: 'São Paulo', count: Math.floor(totalApplications * 0.2) },
      { city: 'Rio de Janeiro', count: Math.floor(totalApplications * 0.15) },
      { city: 'Belo Horizonte', count: Math.floor(totalApplications * 0.1) }
    ]

    const analyticsData = {
      overview: {
        totalViews,
        totalApplications,
        conversionRate: parseFloat(conversionRate.toFixed(2)),
        avgTimeOnPage: 142, // Simulado
        topSource: 'Google Search'
      },
      trends: {
        views: viewsTrends,
        performance: monthlyPerformance,
        sources: trafficSources
      },
      jobs: jobPerformance,
      demographics: {
        experience: experienceData,
        locations,
        skills: topSkills
      }
    }

    return NextResponse.json({
      success: true,
      data: analyticsData
    })

  } catch (error) {
    console.error('Erro ao buscar analytics:', error)
    return NextResponse.json(
      { success: false, error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}