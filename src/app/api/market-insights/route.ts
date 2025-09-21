import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { aiService } from '@/lib/ai'
import { z } from 'zod'

// Schema de validação para gerar insights
const insightRequestSchema = z.object({
  type: z.enum(['SALARY_TREND', 'JOB_DEMAND', 'SKILL_DEMAND', 'MARKET_GROWTH', 'COMPETITION_LEVEL', 'HIRING_TREND']),
  category: z.string().min(1, 'Categoria é obrigatória'),
  subcategory: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  region: z.string().optional(),
  periodMonths: z.number().min(1).max(24).default(6),
  forceRefresh: z.boolean().default(false),
  aiProvider: z.enum(['openai', 'gemini', 'deepseek']).optional(),
})

// GET - Buscar insights existentes
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type')
    const category = searchParams.get('category')
    const city = searchParams.get('city')
    const state = searchParams.get('state')
    const region = searchParams.get('region')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const skip = (page - 1) * limit

    let whereClause: any = {
      isPublic: true
    }

    if (type) whereClause.type = type
    if (category) whereClause.category = { contains: category, mode: 'insensitive' }
    if (city) whereClause.city = { contains: city, mode: 'insensitive' }
    if (state) whereClause.state = { contains: state, mode: 'insensitive' }
    if (region) whereClause.region = { contains: region, mode: 'insensitive' }

    const [insights, total] = await Promise.all([
      prisma.marketInsight.findMany({
        where: whereClause,
        orderBy: [
          { periodEnd: 'desc' },
          { createdAt: 'desc' }
        ],
        skip,
        take: limit,
      }),
      prisma.marketInsight.count({ where: whereClause })
    ])

    // Parsear dados JSON
    const enrichedInsights = insights.map(insight => ({
      ...insight,
      data: insight.data ? JSON.parse(insight.data) : null
    }))

    return NextResponse.json({
      insights: enrichedInsights,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Erro ao buscar insights:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

// POST - Gerar novos insights com IA
export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
  }

  try {

    const body = await request.json()
    const validatedData = insightRequestSchema.parse(body)

    // Verificar se já existe insight recente
    const existingInsight = await prisma.marketInsight.findFirst({
      where: {
        type: validatedData.type,
        category: validatedData.category,
        subcategory: validatedData.subcategory,
        city: validatedData.city,
        state: validatedData.state,
        region: validatedData.region,
        createdAt: {
          gte: new Date(Date.now() - 24 * 60 * 60 * 1000) // Últimas 24 horas
        }
      }
    })

    if (existingInsight && !validatedData.forceRefresh) {
      return NextResponse.json({
        message: 'Insight recente encontrado',
        insight: {
          ...existingInsight,
          data: existingInsight.data ? JSON.parse(existingInsight.data) : null
        }
      })
    }

    // Buscar dados de vagas para análise
    const periodStart = new Date()
    periodStart.setMonth(periodStart.getMonth() - validatedData.periodMonths)
    
    let jobsWhereClause: any = {
      createdAt: {
        gte: periodStart
      }
    }

    // Filtros de localização
    if (validatedData.city) {
      jobsWhereClause.OR = [
        { location: { contains: validatedData.city, mode: 'insensitive' } },
        { company: { city: { contains: validatedData.city, mode: 'insensitive' } } }
      ]
    }
    if (validatedData.state) {
      jobsWhereClause.company = {
        state: { contains: validatedData.state, mode: 'insensitive' }
      }
    }

    // Filtro de categoria
    if (validatedData.category) {
      jobsWhereClause.OR = [
        ...(jobsWhereClause.OR || []),
        { category: { contains: validatedData.category, mode: 'insensitive' } },
        { title: { contains: validatedData.category, mode: 'insensitive' } },
        { description: { contains: validatedData.category, mode: 'insensitive' } }
      ]
    }

    const jobsData = await prisma.job.findMany({
      where: jobsWhereClause,
      include: {
        company: {
          select: {
            name: true,
            industry: true,
            size: true,
            city: true,
            state: true
          }
        },
        jobApplications: {
          select: {
            status: true,
            appliedAt: true
          }
        }
      },
      take: 500 // Limitar para não sobrecarregar
    })

    if (jobsData.length === 0) {
      return NextResponse.json(
        { error: 'Dados insuficientes para gerar insights' },
        { status: 400 }
      )
    }

    const aiConfig = {
      provider: validatedData.aiProvider || 'openai' as const,
      model: validatedData.aiProvider === 'gemini' ? 'gemini-pro' : 'gpt-3.5-turbo'
    }

    // Gerar insights com IA
    const marketData = await aiService.generateMarketInsights(
      validatedData.category,
      validatedData.city || validatedData.state || 'Brasil',
      jobsData.map(job => ({
        id: job.id,
        title: job.title,
        description: job.description,
        salary: job.salary,
        salaryMax: job.salaryMax,
        salaryType: job.salaryType,
        workType: job.workType,
        experienceLevel: job.experienceLevel,
        category: job.category,
        location: job.location,
        createdAt: job.createdAt,
        applications: job.jobApplications.length,
        company: {
          industry: job.company.industry,
          size: job.company.size,
          city: job.company.city,
          state: job.company.state
        }
      })),
      aiConfig
    )

    // Calcular estatísticas adicionais
    const salaries = jobsData
      .filter(job => job.salary && job.salary > 0)
      .map(job => job.salary!)
    
    const avgSalary = salaries.length > 0 
      ? salaries.reduce((sum, salary) => sum + salary, 0) / salaries.length
      : marketData.avgSalary
    
    const minSalary = salaries.length > 0 
      ? Math.min(...salaries)
      : marketData.minSalary
    
    const maxSalary = salaries.length > 0 
      ? Math.max(...salaries)
      : marketData.maxSalary

    // Calcular demanda (baseado em aplicações por vaga)
    const totalApplications = jobsData.reduce((sum, job) => sum + job.jobApplications.length, 0)
    const avgApplicationsPerJob = jobsData.length > 0 ? totalApplications / jobsData.length : 0
    const demandScore = Math.min(100, (avgApplicationsPerJob / 10) * 100) // Normalizar para 0-100

    // Gerar tendências mensais
    const monthlyData: Array<{ period: string; value: number; change: number }> = []
    for (let i = validatedData.periodMonths - 1; i >= 0; i--) {
      const monthStart = new Date()
      monthStart.setMonth(monthStart.getMonth() - i)
      monthStart.setDate(1)
      
      const monthEnd = new Date(monthStart)
      monthEnd.setMonth(monthEnd.getMonth() + 1)
      monthEnd.setDate(0)
      
      const monthJobs = jobsData.filter(job => 
        job.createdAt >= monthStart && job.createdAt <= monthEnd
      )
      
      monthlyData.push({
        period: monthStart.toISOString().slice(0, 7), // YYYY-MM
        value: monthJobs.length,
        change: i === validatedData.periodMonths - 1 ? 0 : 
          monthJobs.length - (monthlyData[monthlyData.length - 1]?.value || 0)
      })
    }

    // Criar insight no banco
    const insight = await prisma.marketInsight.create({
      data: {
        type: validatedData.type,
        category: validatedData.category,
        subcategory: validatedData.subcategory,
        title: `Análise de ${validatedData.category} - ${validatedData.type}`,
        description: `Insights de mercado para ${validatedData.category} baseado em ${jobsData.length} vagas`,
        data: JSON.stringify({
          ...marketData,
          monthlyTrends: monthlyData,
          totalJobs: jobsData.length,
          totalApplications,
          avgApplicationsPerJob,
          topCompanies: jobsData
            .reduce((acc: any[], job) => {
              const existing = acc.find(c => c.name === job.company.name)
              if (existing) {
                existing.jobCount++
              } else {
                acc.push({
                  name: job.company.name,
                  industry: job.company.industry,
                  jobCount: 1
                })
              }
              return acc
            }, [])
            .sort((a, b) => b.jobCount - a.jobCount)
            .slice(0, 10)
        }),
        avgSalary,
        minSalary,
        maxSalary,
        jobCount: jobsData.length,
        demandScore,
        city: validatedData.city,
        state: validatedData.state,
        region: validatedData.region,
        periodStart,
        periodEnd: new Date(),
        confidence: 0.85,
        sampleSize: jobsData.length,
      }
    })

    // Log de uso da IA
    await prisma.aIUsageLog.create({
      data: {
        userId: session.user.id,
        operation: 'MARKET_ANALYSIS',
        provider: aiConfig.provider.toUpperCase() as any,
        model: aiConfig.model,
        status: 'SUCCESS',
      }
    })

    return NextResponse.json({
      message: 'Insight gerado com sucesso',
      insight: {
        ...insight,
        data: JSON.parse(insight.data)
      }
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Erro ao gerar insights:', error)
    
    // Log de erro
    if (session?.user?.id) {
      await prisma.aIUsageLog.create({
        data: {
          userId: session.user.id,
          operation: 'MARKET_ANALYSIS',
          provider: 'OPENAI',
          model: 'gpt-3.5-turbo',
          status: 'FAILED',
          errorMessage: error instanceof Error ? error.message : 'Erro desconhecido',
        }
      })
    }

    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}