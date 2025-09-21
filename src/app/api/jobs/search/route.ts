import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET - Busca pública de vagas (sem autenticação)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    
    // Parâmetros de busca
    const search = searchParams.get('search')?.trim() || ''
    const location = searchParams.get('location')?.trim() || ''
    const workType = searchParams.get('workType') || ''
    const experienceLevel = searchParams.get('experienceLevel') || ''
    const category = searchParams.get('category')?.trim() || ''
    const salaryMin = searchParams.get('salaryMin') ? parseInt(searchParams.get('salaryMin')!) : null
    const salaryMax = searchParams.get('salaryMax') ? parseInt(searchParams.get('salaryMax')!) : null
    
    // Paginação
    const page = Math.max(1, parseInt(searchParams.get('page') || '1'))
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get('limit') || '12')))
    const skip = (page - 1) * limit

    // Ordenação
    const sortBy = searchParams.get('sortBy') || 'recent' // recent, salary, relevance

    // Construir filtros WHERE
    const where: any = {
      isActive: true // Apenas vagas ativas
    }

    // Filtro por texto (título, descrição, requirements)
    if (search) {
      where.AND = [
        {
          OR: [
            { title: { contains: search, mode: 'insensitive' } },
            { description: { contains: search, mode: 'insensitive' } },
            { requirements: { contains: search, mode: 'insensitive' } },
            { skills: { contains: search, mode: 'insensitive' } }
          ]
        }
      ]
    }

    // Filtro por localização
    if (location) {
      where.location = { contains: location, mode: 'insensitive' }
    }

    // Filtro por modalidade de trabalho
    if (workType && ['REMOTE', 'ONSITE', 'HYBRID'].includes(workType)) {
      where.workType = workType
    }

    // Filtro por nível de experiência
    if (experienceLevel && ['ENTRY', 'JUNIOR', 'MID', 'SENIOR', 'EXECUTIVE'].includes(experienceLevel)) {
      where.experienceLevel = experienceLevel
    }

    // Filtro por categoria
    if (category) {
      where.category = { contains: category, mode: 'insensitive' }
    }

    // Filtro por faixa salarial
    if (salaryMin !== null || salaryMax !== null) {
      where.salary = {}
      if (salaryMin !== null) {
        where.salary.gte = salaryMin
      }
      if (salaryMax !== null) {
        where.salary.lte = salaryMax
      }
    }

    // Definir ordenação
    let orderBy: any = { createdAt: 'desc' } // Padrão: mais recentes

    switch (sortBy) {
      case 'salary':
        orderBy = { salary: 'desc' }
        break
      case 'relevance':
        orderBy = [
          { isFeatured: 'desc' }, // Vagas em destaque primeiro
          { views: 'desc' },      // Mais visualizadas
          { createdAt: 'desc' }   // Mais recentes
        ]
        break
      case 'alphabetical':
        orderBy = { title: 'asc' }
        break
    }

    // Buscar vagas com informações da empresa
    const [jobs, totalCount] = await Promise.all([
      prisma.job.findMany({
        where,
        include: {
          company: {
            select: {
              id: true,
              name: true,
              logo: true,
              city: true,
              state: true,
              rating: true,
              isVerified: true
            }
          },
          _count: {
            select: {
              jobApplications: true
            }
          }
        },
        skip,
        take: limit,
        orderBy
      }),
      prisma.job.count({ where })
    ])

    // Incrementar views das vagas retornadas (async, não bloqueia resposta)
    if (jobs.length > 0) {
      const jobIds = jobs.map(job => job.id)
      prisma.job.updateMany({
        where: { id: { in: jobIds } },
        data: { views: { increment: 1 } }
      }).catch(err => console.error('Erro ao incrementar views:', err))
    }

    // Formatar dados para resposta
    const formattedJobs = jobs.map(job => ({
      id: job.id,
      title: job.title,
      description: job.description.length > 200 
        ? job.description.substring(0, 200) + '...' 
        : job.description,
      requirements: job.requirements,
      location: job.location,
      workType: job.workType,
      salary: job.salary,
      experienceLevel: job.experienceLevel,
      category: job.category,
      skills: job.skills,
      benefits: job.benefits,
      isFeatured: job.isFeatured,
      views: job.views,
      applicationsCount: job._count.jobApplications,
      createdAt: job.createdAt.toISOString(),
      company: {
        id: job.company.id,
        name: job.company.name,
        logo: job.company.logo,
        location: job.company.city && job.company.state 
          ? `${job.company.city}, ${job.company.state}`
          : job.company.city || job.company.state || 'Localização não informada',
        rating: job.company.rating,
        isVerified: job.company.isVerified
      }
    }))

    const totalPages = Math.ceil(totalCount / limit)

    // Buscar estatísticas adicionais para filtros
    const [locationStats, categoryStats, experienceStats] = await Promise.all([
      // Top localizações
      prisma.job.groupBy({
        by: ['location'],
        where: { isActive: true },
        _count: { location: true },
        orderBy: { _count: { location: 'desc' } },
        take: 10
      }),
      // Top categorias
      prisma.job.groupBy({
        by: ['category'],
        where: { 
          isActive: true,
          category: { not: null }
        },
        _count: { category: true },
        orderBy: { _count: { category: 'desc' } },
        take: 10
      }),
      // Distribuição por experiência
      prisma.job.groupBy({
        by: ['experienceLevel'],
        where: { isActive: true },
        _count: { experienceLevel: true }
      })
    ])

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
        },
        filters: {
          locations: locationStats.map(stat => ({
            name: stat.location,
            count: stat._count.location
          })),
          categories: categoryStats.map(stat => ({
            name: stat.category,
            count: stat._count.category
          })),
          experience: experienceStats.map(stat => ({
            level: stat.experienceLevel,
            count: stat._count.experienceLevel
          }))
        },
        searchMeta: {
          query: search,
          location,
          workType,
          experienceLevel,
          category,
          salaryRange: salaryMin || salaryMax ? { min: salaryMin, max: salaryMax } : null,
          sortBy
        }
      }
    })

  } catch (error) {
    console.error('Erro na busca de vagas:', error)
    return NextResponse.json(
      { success: false, error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}