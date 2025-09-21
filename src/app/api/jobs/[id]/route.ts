import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

// GET - Buscar vaga específica
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Não autorizado' },
        { status: 401 }
      )
    }

    const { id: jobId } = await params

    if (!jobId) {
      return NextResponse.json(
        { error: 'ID da vaga é obrigatório' },
        { status: 400 }
      )
    }

    // Buscar vaga com dados da empresa para verificação de permissão
    const job = await prisma.job.findUnique({
      where: { id: jobId },
      include: {
        company: {
          select: {
            id: true,
            name: true,
            userId: true
          }
        },
        _count: {
          select: {
            jobApplications: true
          }
        },
        jobApplications: {
          include: {
            candidate: {
              select: {
                id: true,
                user: {
                  select: {
                    name: true,
                    email: true
                  }
                }
              }
            }
          },
          orderBy: { appliedAt: 'desc' },
          take: 10
        }
      }
    })

    if (!job) {
      return NextResponse.json(
        { error: 'Vaga não encontrada' },
        { status: 404 }
      )
    }

    // Verificar se o usuário tem permissão para ver esta vaga
    if (job.company.userId !== session.user.id) {
      return NextResponse.json(
        { error: 'Sem permissão para acessar esta vaga' },
        { status: 403 }
      )
    }

    // Incrementar contador de visualizações se não for o dono
    if (job.company.userId !== session.user.id) {
      await prisma.job.update({
        where: { id: jobId },
        data: { views: { increment: 1 } }
      })
    }

    return NextResponse.json({
      success: true,
      data: {
        id: job.id,
        title: job.title,
        description: job.description,
        requirements: job.requirements,
        location: job.location,
        workType: job.workType,
        salary: job.salary,
        experienceLevel: job.experienceLevel,
        isActive: job.isActive,
        isFeatured: job.isFeatured,
        views: job.views,
        applications: job._count.jobApplications,
        createdAt: job.createdAt.toISOString(),
        updatedAt: job.updatedAt.toISOString(),
        company: {
          id: job.company.id,
          name: job.company.name
        },
        recentApplications: job.jobApplications.map(app => ({
          id: app.id,
          status: app.status,
          appliedAt: app.appliedAt.toISOString(),
          candidate: {
            id: app.candidate.id,
            name: app.candidate.user.name,
            email: app.candidate.user.email
          }
        }))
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

// PUT - Atualizar vaga
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Não autorizado' },
        { status: 401 }
      )
    }

    const { id: jobId } = await params
    const data = await request.json()

    const {
      title,
      description,
      requirements,
      location,
      workType,
      salary,
      experienceLevel,
      isActive,
      isFeatured
    } = data

    // Buscar vaga existente
    const existingJob = await prisma.job.findUnique({
      where: { id: jobId },
      include: {
        company: true
      }
    })

    if (!existingJob) {
      return NextResponse.json(
        { error: 'Vaga não encontrada' },
        { status: 404 }
      )
    }

    // Verificar permissão
    if (existingJob.company.userId !== session.user.id) {
      return NextResponse.json(
        { error: 'Sem permissão para editar esta vaga' },
        { status: 403 }
      )
    }

    // Validar campos obrigatórios se fornecidos
    if (title && title.trim().length < 3) {
      return NextResponse.json(
        { error: 'Título deve ter pelo menos 3 caracteres' },
        { status: 400 }
      )
    }

    if (description && description.trim().length < 10) {
      return NextResponse.json(
        { error: 'Descrição deve ter pelo menos 10 caracteres' },
        { status: 400 }
      )
    }

    // Validar enums se fornecidos
    if (workType && !['REMOTE', 'ONSITE', 'HYBRID'].includes(workType)) {
      return NextResponse.json(
        { error: 'workType deve ser: REMOTE, ONSITE ou HYBRID' },
        { status: 400 }
      )
    }

    if (experienceLevel && !['ENTRY', 'JUNIOR', 'MID', 'SENIOR', 'EXECUTIVE'].includes(experienceLevel)) {
      return NextResponse.json(
        { error: 'experienceLevel deve ser: ENTRY, JUNIOR, MID, SENIOR ou EXECUTIVE' },
        { status: 400 }
      )
    }

    // Construir dados de atualização
    const updateData: any = {}
    
    if (title !== undefined) updateData.title = title.trim()
    if (description !== undefined) updateData.description = description.trim()
    if (requirements !== undefined) updateData.requirements = requirements?.trim()
    if (location !== undefined) updateData.location = location.trim()
    if (workType !== undefined) updateData.workType = workType
    if (salary !== undefined) updateData.salary = salary ? parseFloat(salary) : null
    if (experienceLevel !== undefined) updateData.experienceLevel = experienceLevel
    if (isActive !== undefined) updateData.isActive = Boolean(isActive)
    if (isFeatured !== undefined) updateData.isFeatured = Boolean(isFeatured)

    // Atualizar vaga
    const updatedJob = await prisma.job.update({
      where: { id: jobId },
      data: updateData,
      include: {
        _count: {
          select: {
            jobApplications: true
          }
        }
      }
    })

    return NextResponse.json({
      success: true,
      data: {
        id: updatedJob.id,
        title: updatedJob.title,
        description: updatedJob.description,
        requirements: updatedJob.requirements,
        location: updatedJob.location,
        workType: updatedJob.workType,
        salary: updatedJob.salary,
        experienceLevel: updatedJob.experienceLevel,
        isActive: updatedJob.isActive,
        isFeatured: updatedJob.isFeatured,
        views: updatedJob.views,
        applications: updatedJob._count.jobApplications,
        createdAt: updatedJob.createdAt.toISOString(),
        updatedAt: updatedJob.updatedAt.toISOString()
      }
    })

  } catch (error) {
    console.error('Erro ao atualizar vaga:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

// DELETE - Excluir vaga
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Não autorizado' },
        { status: 401 }
      )
    }

    const { id: jobId } = await params

    // Buscar vaga existente
    const existingJob = await prisma.job.findUnique({
      where: { id: jobId },
      include: {
        company: true,
        _count: {
          select: {
            jobApplications: true
          }
        }
      }
    })

    if (!existingJob) {
      return NextResponse.json(
        { error: 'Vaga não encontrada' },
        { status: 404 }
      )
    }

    // Verificar permissão
    if (existingJob.company.userId !== session.user.id) {
      return NextResponse.json(
        { error: 'Sem permissão para excluir esta vaga' },
        { status: 403 }
      )
    }

    // Verificar se há candidaturas ativas
    if (existingJob._count.jobApplications > 0) {
      // Soft delete - apenas desativar se há candidaturas
      await prisma.job.update({
        where: { id: jobId },
        data: { isActive: false }
      })

      return NextResponse.json({
        success: true,
        message: 'Vaga desativada com sucesso (há candidaturas ativas)'
      })
    } else {
      // Hard delete se não há candidaturas
      await prisma.job.delete({
        where: { id: jobId }
      })

      return NextResponse.json({
        success: true,
        message: 'Vaga excluída com sucesso'
      })
    }

  } catch (error) {
    console.error('Erro ao excluir vaga:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}