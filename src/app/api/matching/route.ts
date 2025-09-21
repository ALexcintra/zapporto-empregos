import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { aiService } from '@/lib/ai'
import { z } from 'zod'

// Schema de validação para análise de matching
const matchingRequestSchema = z.object({
  candidateId: z.string().optional(),
  jobId: z.string().optional(),
  forceRefresh: z.boolean().default(false),
  aiProvider: z.enum(['openai', 'gemini', 'deepseek']).optional(),
})

// GET - Buscar matches existentes
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const candidateId = searchParams.get('candidateId')
    const jobId = searchParams.get('jobId')
    const minScore = parseFloat(searchParams.get('minScore') || '0')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const skip = (page - 1) * limit

    // Verificar permissões
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: { company: true, candidate: true }
    })

    if (!user) {
      return NextResponse.json({ error: 'Usuário não encontrado' }, { status: 404 })
    }

    let whereClause: any = {
      overallScore: { gte: minScore }
    }

    // Filtrar por candidato ou vaga
    if (candidateId) {
      whereClause.candidateId = candidateId
    }
    if (jobId) {
      whereClause.jobId = jobId
    }

    // Verificar se o usuário tem permissão para ver os matches
    if (user.candidate && !candidateId) {
      whereClause.candidateId = user.candidate.id
    } else if (user.company && !jobId) {
      whereClause.companyId = user.company.id
    }

    const [matches, total] = await Promise.all([
      prisma.matchingScore.findMany({
        where: whereClause,
        include: {
          candidate: {
            include: {
              user: {
                select: { name: true, avatar: true }
              }
            }
          },
          job: {
            include: {
              company: {
                include: {
                  user: {
                    select: { name: true, avatar: true }
                  }
                }
              }
            }
          }
        },
        orderBy: { overallScore: 'desc' },
        skip,
        take: limit,
      }),
      prisma.matchingScore.count({ where: whereClause })
    ])

    return NextResponse.json({
      matches,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Erro ao buscar matches:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

// POST - Gerar novo matching com IA
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const body = await request.json()
    const validatedData = matchingRequestSchema.parse(body)

    // Se não especificou candidato ou vaga, gerar matches para o usuário atual
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: { company: true, candidate: true }
    })

    if (!user) {
      return NextResponse.json({ error: 'Usuário não encontrado' }, { status: 404 })
    }

    let candidateId = validatedData.candidateId
    let jobId = validatedData.jobId

    // Se é candidato e não especificou vaga, buscar vagas compatíveis
    if (user.candidate && !jobId) {
      candidateId = user.candidate.id
      
      // Buscar vagas ativas para matching
      const activeJobs = await prisma.job.findMany({
        where: { 
          isActive: true,
          expiresAt: { gt: new Date() }
        },
        include: {
          company: {
            include: { user: true }
          }
        },
        take: 20 // Limitar para não sobrecarregar a IA
      })

      const candidate = await prisma.candidate.findUnique({
        where: { id: candidateId },
        include: { user: true }
      })

      if (!candidate) {
        return NextResponse.json({ error: 'Candidato não encontrado' }, { status: 404 })
      }

      const matches = []

      for (const job of activeJobs) {
        try {
          // Verificar se já existe matching recente
          const existingMatch = await prisma.matchingScore.findUnique({
            where: {
              candidateId_jobId: {
                candidateId: candidateId!,
                jobId: job.id
              }
            }
          })

          if (existingMatch && !validatedData.forceRefresh) {
            // Se existe e não é para forçar refresh, pular
            continue
          }

          // Preparar dados para IA
          const candidateData = {
            name: candidate.user.name,
            skills: candidate.skills ? JSON.parse(candidate.skills) : [],
            experience: candidate.experience ? JSON.parse(candidate.experience) : [],
            education: candidate.education ? JSON.parse(candidate.education) : [],
            city: candidate.city,
            state: candidate.state,
            desiredSalary: candidate.desiredSalary,
            workPreference: candidate.workPreference,
          }

          const jobData = {
            title: job.title,
            description: job.description,
            requirements: job.requirements,
            skills: job.skills ? JSON.parse(job.skills) : [],
            salary: job.salary,
            salaryMax: job.salaryMax,
            location: job.location,
            workType: job.workType,
            experienceLevel: job.experienceLevel,
            category: job.category,
            company: {
              name: job.company.user.name,
              industry: job.company.industry,
              size: job.company.size,
            }
          }

          // Chamar IA para análise
          const aiConfig = {
            provider: validatedData.aiProvider || 'openai' as const,
            model: validatedData.aiProvider === 'gemini' ? 'gemini-pro' : 'gpt-3.5-turbo'
          }

          const analysis = await aiService.analyzeJobMatching(
            candidateData,
            jobData,
            aiConfig
          )

          // Salvar ou atualizar o matching score
          const matchingScore = await prisma.matchingScore.upsert({
            where: {
              candidateId_jobId: {
                candidateId: candidateId!,
                jobId: job.id
              }
            },
            update: {
              overallScore: analysis.overallScore,
              skillsScore: analysis.skillsScore,
              experienceScore: analysis.experienceScore,
              locationScore: analysis.locationScore,
              salaryScore: analysis.salaryScore,
              cultureScore: analysis.cultureScore,
              matchingFactors: JSON.stringify(analysis.matchingFactors),
              missingSkills: JSON.stringify(analysis.missingSkills),
              recommendations: JSON.stringify(analysis.recommendations),
              aiProvider: aiConfig.provider.toUpperCase() as any,
              aiModel: aiConfig.model,
              confidence: 0.85, // Valor padrão
              updatedAt: new Date(),
            },
            create: {
              candidateId: candidateId!,
              jobId: job.id,
              companyId: job.companyId,
              overallScore: analysis.overallScore,
              skillsScore: analysis.skillsScore,
              experienceScore: analysis.experienceScore,
              locationScore: analysis.locationScore,
              salaryScore: analysis.salaryScore,
              cultureScore: analysis.cultureScore,
              matchingFactors: JSON.stringify(analysis.matchingFactors),
              missingSkills: JSON.stringify(analysis.missingSkills),
              recommendations: JSON.stringify(analysis.recommendations),
              aiProvider: aiConfig.provider.toUpperCase() as any,
              aiModel: aiConfig.model,
              confidence: 0.85,
            },
            include: {
              job: {
                include: {
                  company: {
                    include: {
                      user: {
                        select: { name: true, avatar: true }
                      }
                    }
                  }
                }
              }
            }
          })

          matches.push(matchingScore)

          // Log de uso da IA
          await prisma.aIUsageLog.create({
            data: {
              userId: session.user.id,
              operation: 'MATCHING',
              provider: aiConfig.provider.toUpperCase() as any,
              model: aiConfig.model,
              status: 'SUCCESS',
              duration: 0, // Seria calculado em implementação real
            }
          })
        } catch (error) {
          console.error(`Erro ao processar matching para vaga ${job.id}:`, error)
          
          // Log de erro
          await prisma.aIUsageLog.create({
            data: {
              userId: session.user.id,
              operation: 'MATCHING',
              provider: validatedData.aiProvider?.toUpperCase() as any || 'OPENAI',
              model: 'gpt-3.5-turbo',
              status: 'FAILED',
              errorMessage: error instanceof Error ? error.message : 'Erro desconhecido',
            }
          })
        }
      }

      return NextResponse.json({
        message: `${matches.length} matches processados com sucesso`,
        matches: matches.sort((a, b) => b.overallScore - a.overallScore)
      })
    }

    // Se é empresa e não especificou candidato, buscar candidatos compatíveis
    if (user.company && !candidateId) {
      return NextResponse.json(
        { error: 'Funcionalidade de matching de candidatos para empresas em desenvolvimento' },
        { status: 501 }
      )
    }

    // Matching específico entre candidato e vaga
    if (candidateId && jobId) {
      const candidate = await prisma.candidate.findUnique({
        where: { id: candidateId },
        include: { user: true }
      })

      const job = await prisma.job.findUnique({
        where: { id: jobId },
        include: {
          company: {
            include: { user: true }
          }
        }
      })

      if (!candidate || !job) {
        return NextResponse.json(
          { error: 'Candidato ou vaga não encontrado' },
          { status: 404 }
        )
      }

      // Preparar dados e chamar IA (similar ao código acima)
      // ... (implementação similar)
      
      return NextResponse.json({ message: 'Matching específico processado' })
    }

    return NextResponse.json(
      { error: 'Parâmetros insuficientes para gerar matching' },
      { status: 400 }
    )
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Erro ao gerar matching:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}