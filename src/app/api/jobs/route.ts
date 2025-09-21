import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

// GET - Listar vagas da empresa
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    // Para demonstração, vou simular uma empresa caso não haja sessão
    let companyId = null
    
    if (session?.user?.id) {
      const company = await prisma.company.findFirst({
        where: { userId: session.user.id as string }
      })
      companyId = company?.id
    }
    
    // Se não houver empresa na sessão, usar empresa demo
    if (!companyId) {
      const demoCompany = await prisma.company.findFirst({
        where: { name: 'Empresa Demo' }
      })
      companyId = demoCompany?.id
    }
    
    if (!companyId) {
      return NextResponse.json(
        { success: false, error: 'Empresa não encontrada' },
        { status: 404 }
      )
    }

    const { searchParams } = new URL(request.url)
    const page = Math.max(1, parseInt(searchParams.get('page') || '1'))
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get('limit') || '10')))
    const search = searchParams.get('search')?.trim() || ''
    const status = searchParams.get('status') || 'all' // all, active, inactive

    // Construir filtros
    const where: any = {
      companyId: companyId
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } }
      ]
    }

    if (status === 'active') {
      where.isActive = true
    } else if (status === 'inactive') {
      where.isActive = false
    }

    const skip = (page - 1) * limit

    // Buscar vagas com estatísticas
    const [jobs, totalCount] = await Promise.all([
      prisma.job.findMany({
        where,
        include: {
          _count: {
            select: {
              jobApplications: true
            }
          },
          jobApplications: {
            where: {
              appliedAt: {
                gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) // últimos 7 dias
              }
            },
            select: { id: true }
          }
        },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' }
      }),
      prisma.job.count({ where })
    ])

    // Formatar dados das vagas
    const formattedJobs = jobs.map(job => ({
      id: job.id,
      title: job.title,
      description: job.description,
      requirements: job.requirements,
      location: job.location,
      workType: job.workType,
      salary: job.salary?.toString(),
      experienceLevel: job.experienceLevel,
      isActive: job.isActive,
      isFeatured: job.isFeatured,
      views: job.views,
      createdAt: job.createdAt.toISOString(),
      updatedAt: job.updatedAt.toISOString(),
      applications: job._count.jobApplications,
      newApplications: job.jobApplications.length
    }))

    const totalPages = Math.ceil(totalCount / limit)

    return NextResponse.json({
      success: true,
      data: {
        jobs: formattedJobs,
        pagination: {
          currentPage: page,
          totalPages,
          totalCount,
          limit,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1
        }
      }
    })

  } catch (error) {
    console.error('Erro ao listar vagas:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

// POST - Criar nova vaga
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    // Para demonstração, vou simular uma empresa caso não haja sessão
    let companyId = null
    
    if (session?.user?.id) {
      const company = await prisma.company.findFirst({
        where: { userId: session.user.id as string }
      })
      companyId = company?.id
    }
    
    // Se não houver empresa na sessão, usar empresa demo
    if (!companyId) {
      const demoCompany = await prisma.company.findFirst({
        where: { name: 'Empresa Demo' }
      })
      companyId = demoCompany?.id
    }
    
    if (!companyId) {
      return NextResponse.json(
        { success: false, error: 'Empresa não encontrada' },
        { status: 404 }
      )
    }

    const data = await request.json()

    const {
      title,
      description,
      requirements,
      location,
      workType,
      salary,
      experienceLevel = 'MID',
      category,
      skills,
      benefits,
      isFeatured = false
    } = data

    // Validações obrigatórias
    if (!title || !description) {
      return NextResponse.json(
        { success: false, error: 'Título e descrição são obrigatórios' },
        { status: 400 }
      )
    }

    // Validar enums
    const validWorkTypes = ['REMOTE', 'ONSITE', 'HYBRID']
    const validExperienceLevels = ['ENTRY', 'JUNIOR', 'MID', 'SENIOR', 'EXECUTIVE']

    if (!validWorkTypes.includes(workType)) {
      return NextResponse.json(
        { error: 'workType deve ser: REMOTE, ONSITE ou HYBRID' },
        { status: 400 }
      )
    }

    if (!validExperienceLevels.includes(experienceLevel)) {
      return NextResponse.json(
        { error: 'experienceLevel deve ser: ENTRY, JUNIOR, MID, SENIOR ou EXECUTIVE' },
        { status: 400 }
      )
    }

    // Criar vaga
    const job = await prisma.job.create({
      data: {
        companyId,
        title: title.trim(),
        description: description.trim(),
        requirements: requirements?.trim(),
        location: location.trim(),
        workType,
        salary: salary ? parseFloat(salary) : null,
        experienceLevel,
        isFeatured: Boolean(isFeatured),
        isActive: true,
        views: 0
      },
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
        createdAt: job.createdAt.toISOString(),
        updatedAt: job.updatedAt.toISOString(),
        applications: job._count.jobApplications
      }
    }, { status: 201 })

  } catch (error) {
    console.error('Erro ao criar vaga:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}