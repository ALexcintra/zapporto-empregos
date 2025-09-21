import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { aiService } from '@/lib/ai'
import { z } from 'zod'

// Schema de validação para gerar recomendações
const recommendationRequestSchema = z.object({
  type: z.enum(['JOB_FOR_CANDIDATE', 'CANDIDATE_FOR_JOB', 'SKILL_IMPROVEMENT', 'CAREER_PATH', 'SALARY_NEGOTIATION']),
  targetUserId: z.string().optional(),
  limit: z.number().min(1).max(20).default(10),
  forceRefresh: z.boolean().default(false),
  aiProvider: z.enum(['openai', 'gemini', 'deepseek']).optional(),
})

// GET - Buscar recomendações existentes
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type')
    const isDismissed = searchParams.get('dismissed') === 'true'
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const skip = (page - 1) * limit

    let whereClause: any = {
      userId: session.user.id,
      isDismissed
    }

    if (type) {
      whereClause.type = type
    }

    const [recommendations, total] = await Promise.all([
      prisma.recommendation.findMany({
        where: whereClause,
        orderBy: [
          { relevanceScore: 'desc' },
          { createdAt: 'desc' }
        ],
        skip,
        take: limit,
      }),
      prisma.recommendation.count({ where: whereClause })
    ])

    // Enriquecer recomendações com dados dos targets
    const enrichedRecommendations = await Promise.all(
      recommendations.map(async (rec) => {
        let targetData = null
        
        if (rec.targetType === 'job') {
          targetData = await prisma.job.findUnique({
            where: { id: rec.targetId },
            include: {
              company: {
                include: {
                  user: {
                    select: { name: true, avatar: true }
                  }
                }
              }
            }
          })
        } else if (rec.targetType === 'candidate') {
          targetData = await prisma.candidate.findUnique({
            where: { id: rec.targetId },
            include: {
              user: {
                select: { name: true, avatar: true }
              }
            }
          })
        }
        
        return {
          ...rec,
          targetData
        }
      })
    )

    return NextResponse.json({
      recommendations: enrichedRecommendations,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Erro ao buscar recomendações:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

// POST - Gerar novas recomendações com IA
export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
  }

  try {

    const body = await request.json()
    const validatedData = recommendationRequestSchema.parse(body)

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: { 
        company: true, 
        candidate: {
          include: {
            applications: {
              include: {
                job: {
                  include: {
                    company: true
                  }
                }
              }
            }
          }
        }
      }
    })

    if (!user) {
      return NextResponse.json({ error: 'Usuário não encontrado' }, { status: 404 })
    }

    const aiConfig = {
      provider: validatedData.aiProvider || 'openai' as const,
      model: validatedData.aiProvider === 'gemini' ? 'gemini-pro' : 'gpt-3.5-turbo'
    }

    let recommendations: any[] = []

    switch (validatedData.type) {
      case 'JOB_FOR_CANDIDATE':
        if (!user.candidate) {
          return NextResponse.json(
            { error: 'Usuário não é um candidato' },
            { status: 400 }
          )
        }

        // Buscar vagas ativas
        const availableJobs = await prisma.job.findMany({
          where: {
            isActive: true,
            expiresAt: { gt: new Date() }
          },
          include: {
            company: {
              include: {
                user: {
                  select: { name: true, avatar: true }
                }
              }
            }
          },
          take: 50 // Limitar para IA
        })

        // Preparar perfil do candidato
        const candidateProfile = {
          name: user.name,
          skills: user.candidate.skills ? JSON.parse(user.candidate.skills) : [],
          experience: user.candidate.experience ? JSON.parse(user.candidate.experience) : [],
          education: user.candidate.education ? JSON.parse(user.candidate.education) : [],
          city: user.candidate.city,
          state: user.candidate.state,
          desiredSalary: user.candidate.desiredSalary,
          workPreference: user.candidate.workPreference,
          bio: user.candidate.bio,
          appliedJobs: user.candidate.applications.map(app => ({
            jobTitle: app.job.title,
            company: app.job.company.name,
            status: app.status
          }))
        }

        // Chamar IA para gerar recomendações
        const jobRecommendations = await aiService.generateRecommendations(
          candidateProfile,
          'job',
          availableJobs.map(job => ({
            id: job.id,
            title: job.title,
            description: job.description,
            requirements: job.requirements,
            skills: job.skills ? JSON.parse(job.skills) : [],
            salary: job.salary,
            location: job.location,
            workType: job.workType,
            experienceLevel: job.experienceLevel,
            category: job.category,
            company: {
              name: job.company.user.name,
              industry: job.company.industry,
              size: job.company.size
            }
          })),
          aiConfig
        )

        // Salvar recomendações no banco
        for (const rec of jobRecommendations.slice(0, validatedData.limit)) {
          await prisma.recommendation.create({
            data: {
              userId: session.user.id,
              type: 'JOB_FOR_CANDIDATE',
              targetId: rec.targetId,
              targetType: 'job',
              relevanceScore: rec.relevanceScore,
              reason: rec.reason,
              factors: JSON.stringify(rec.factors),
              aiProvider: aiConfig.provider.toUpperCase() as any,
              aiModel: aiConfig.model,
            }
          })
        }

        recommendations = jobRecommendations
        break

      case 'CANDIDATE_FOR_JOB':
        if (!user.company) {
          return NextResponse.json(
            { error: 'Usuário não é uma empresa' },
            { status: 400 }
          )
        }

        // Buscar vagas da empresa
        const companyJobs = await prisma.job.findMany({
          where: {
            companyId: user.company.id,
            isActive: true
          }
        })

        if (companyJobs.length === 0) {
          return NextResponse.json(
            { error: 'Empresa não possui vagas ativas' },
            { status: 400 }
          )
        }

        // Buscar candidatos disponíveis
        const availableCandidates = await prisma.candidate.findMany({
          where: {
            isPublic: true,
            allowMessages: true
          },
          include: {
            user: {
              select: { name: true, avatar: true }
            }
          },
          take: 50
        })

        // Para cada vaga, gerar recomendações de candidatos
        const candidateRecommendations = await aiService.generateRecommendations(
          {
            company: {
              name: user.company.name,
              industry: user.company.industry,
              size: user.company.size
            },
            jobs: companyJobs.map(job => ({
              title: job.title,
              description: job.description,
              requirements: job.requirements,
              skills: job.skills ? JSON.parse(job.skills) : [],
              experienceLevel: job.experienceLevel
            }))
          },
          'candidate',
          availableCandidates.map(candidate => ({
            id: candidate.id,
            name: candidate.user.name,
            skills: candidate.skills ? JSON.parse(candidate.skills) : [],
            experience: candidate.experience ? JSON.parse(candidate.experience) : [],
            education: candidate.education ? JSON.parse(candidate.education) : [],
            city: candidate.city,
            bio: candidate.bio
          })),
          aiConfig
        )

        // Salvar recomendações
        for (const rec of candidateRecommendations.slice(0, validatedData.limit)) {
          await prisma.recommendation.create({
            data: {
              userId: session.user.id,
              type: 'CANDIDATE_FOR_JOB',
              targetId: rec.targetId,
              targetType: 'candidate',
              relevanceScore: rec.relevanceScore,
              reason: rec.reason,
              factors: JSON.stringify(rec.factors),
              aiProvider: aiConfig.provider.toUpperCase() as any,
              aiModel: aiConfig.model,
            }
          })
        }

        recommendations = candidateRecommendations
        break

      case 'SKILL_IMPROVEMENT':
        if (!user.candidate) {
          return NextResponse.json(
            { error: 'Recomendações de skills apenas para candidatos' },
            { status: 400 }
          )
        }

        // Analisar skills do mercado vs skills do candidato
        const marketJobs = await prisma.job.findMany({
          where: {
            isActive: true,
            category: user.candidate.bio ? 'tech' : undefined // Simplificado
          },
          select: {
            skills: true,
            title: true,
            experienceLevel: true
          },
          take: 100
        })

        const skillRecommendations = await aiService.generateRecommendations(
          {
            currentSkills: user.candidate.skills ? JSON.parse(user.candidate.skills) : [],
            experience: user.candidate.experience ? JSON.parse(user.candidate.experience) : [],
            careerGoals: 'Crescimento profissional' // Simplificado
          },
          'skill',
          marketJobs.map(job => ({
            skills: job.skills ? JSON.parse(job.skills) : [],
            title: job.title,
            level: job.experienceLevel
          })),
          aiConfig
        )

        // Salvar recomendações de skills
        for (const rec of skillRecommendations.slice(0, validatedData.limit)) {
          await prisma.recommendation.create({
            data: {
              userId: session.user.id,
              type: 'SKILL_IMPROVEMENT',
              targetId: 'skill_' + Date.now(), // ID fictício para skills
              targetType: 'skill',
              relevanceScore: rec.relevanceScore,
              reason: rec.reason,
              factors: JSON.stringify(rec.factors),
              aiProvider: aiConfig.provider.toUpperCase() as any,
              aiModel: aiConfig.model,
            }
          })
        }

        recommendations = skillRecommendations
        break

      default:
        return NextResponse.json(
          { error: 'Tipo de recomendação não implementado' },
          { status: 501 }
        )
    }

    // Log de uso da IA
    await prisma.aIUsageLog.create({
      data: {
        userId: session.user.id,
        operation: 'RECOMMENDATION',
        provider: aiConfig.provider.toUpperCase() as any,
        model: aiConfig.model,
        status: 'SUCCESS',
      }
    })

    return NextResponse.json({
      message: `${recommendations.length} recomendações geradas com sucesso`,
      recommendations,
      type: validatedData.type
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Erro ao gerar recomendações:', error)
    
    // Log de erro
    await prisma.aIUsageLog.create({
      data: {
        userId: session.user.id,
        operation: 'RECOMMENDATION',
        provider: 'OPENAI',
        model: 'gpt-3.5-turbo',
        status: 'FAILED',
        errorMessage: error instanceof Error ? error.message : 'Erro desconhecido',
      }
    })

    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}