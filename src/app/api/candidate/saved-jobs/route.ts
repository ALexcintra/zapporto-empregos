import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

// POST - Salvar vaga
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
        { error: 'Apenas candidatos podem salvar vagas' },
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

    // Verificar se a vaga existe
    const job = await prisma.job.findUnique({
      where: { id: jobId }
    })

    if (!job) {
      return NextResponse.json(
        { error: 'Vaga não encontrada' },
        { status: 404 }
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

    // Verificar se já está salva
    const existingSavedJob = await prisma.savedJob.findUnique({
      where: {
        candidateId_jobId: {
          candidateId: candidate.id,
          jobId: jobId
        }
      }
    })

    if (existingSavedJob) {
      return NextResponse.json(
        { error: 'Vaga já está salva' },
        { status: 400 }
      )
    }

    // Salvar vaga
    const savedJob = await prisma.savedJob.create({
      data: {
        candidateId: candidate.id,
        jobId: jobId
      }
    })

    return NextResponse.json({
      success: true,
      message: 'Vaga salva com sucesso!',
      data: {
        id: savedJob.id,
        savedAt: savedJob.savedAt.toISOString()
      }
    })

  } catch (error) {
    console.error('Erro ao salvar vaga:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

// DELETE - Remover vaga salva
export async function DELETE(request: NextRequest) {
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
        { error: 'Apenas candidatos podem remover vagas salvas' },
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

    // Remover vaga salva
    const deletedSavedJob = await prisma.savedJob.deleteMany({
      where: {
        candidateId: candidate.id,
        jobId: jobId
      }
    })

    if (deletedSavedJob.count === 0) {
      return NextResponse.json(
        { error: 'Vaga não estava salva' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Vaga removida dos salvos!'
    })

  } catch (error) {
    console.error('Erro ao remover vaga salva:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

// GET - Listar vagas salvas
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
        { error: 'Apenas candidatos podem ver vagas salvas' },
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

    // Buscar vagas salvas
    const savedJobs = await prisma.savedJob.findMany({
      where: {
        candidateId: candidate.id
      },
      include: {
        job: {
          select: {
            id: true,
            title: true,
            description: true,
            location: true,
            workType: true,
            salary: true,
            experienceLevel: true,
            createdAt: true,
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
        savedAt: 'desc'
      }
    })

    return NextResponse.json({
      success: true,
      data: savedJobs.map(savedJob => ({
        id: savedJob.id,
        savedAt: savedJob.savedAt.toISOString(),
        job: {
          id: savedJob.job.id,
          title: savedJob.job.title,
          description: savedJob.job.description,
          location: savedJob.job.location,
          workType: savedJob.job.workType,
          salary: savedJob.job.salary,
          experienceLevel: savedJob.job.experienceLevel,
          createdAt: savedJob.job.createdAt.toISOString(),
          company: {
            id: savedJob.job.company.id,
            name: savedJob.job.company.name,
            logo: savedJob.job.company.logo
          }
        }
      }))
    })

  } catch (error) {
    console.error('Erro ao buscar vagas salvas:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}