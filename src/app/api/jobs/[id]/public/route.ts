import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET - Buscar vaga específica (acesso público para candidatos)
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: jobId } = await params

    if (!jobId) {
      return NextResponse.json(
        { error: 'ID da vaga é obrigatório' },
        { status: 400 }
      )
    }

    // Buscar vaga com dados da empresa
    const job = await prisma.job.findUnique({
      where: { 
        id: jobId,
        isActive: true // Apenas vagas ativas
      },
      include: {
        company: {
          select: {
            id: true,
            name: true,
            logo: true,
            description: true,
            size: true,
            industry: true,
            website: true
          }
        },
        _count: {
          select: {
            jobApplications: true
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

    // Incrementar contador de visualizações
    await prisma.job.update({
      where: { id: jobId },
      data: { views: { increment: 1 } }
    })

    // Retornar dados públicos da vaga
    return NextResponse.json({
      id: job.id,
      title: job.title,
      description: job.description,
      requirements: job.requirements || [],
      benefits: job.benefits || [],
      location: job.location,
      workType: job.workType,
      salary: job.salary,
      experienceLevel: job.experienceLevel,
      views: job.views,
      createdAt: job.createdAt.toISOString(),
      updatedAt: job.updatedAt.toISOString(),
      company: {
        id: job.company.id,
        name: job.company.name,
        logo: job.company.logo,
        description: job.company.description,
        size: job.company.size,
        industry: job.company.industry,
        website: job.company.website
      },
      _count: {
        applications: job._count.jobApplications
      }
    })

  } catch (error) {
    console.error('Erro ao buscar vaga:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}