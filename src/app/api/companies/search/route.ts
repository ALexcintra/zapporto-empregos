import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    
    // Parâmetros de busca
    const query = searchParams.get('q') || ''
    const industry = searchParams.get('industry') || ''
    const city = searchParams.get('city') || ''
    const state = searchParams.get('state') || ''
    const size = searchParams.get('size') || ''
    const verified = searchParams.get('verified') === 'true'
    const hasJobs = searchParams.get('hasJobs') === 'true'
    const sortBy = searchParams.get('sortBy') || 'name' // name, rating, jobs, recent
    const order = searchParams.get('order') || 'asc' // asc, desc
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '12')

    // Construir filtros
    const where: any = {
      isActive: true,
      isPublic: true
    }

    // Filtro de texto (nome da empresa)
    if (query.trim()) {
      where.name = {
        contains: query.trim(),
        mode: 'insensitive'
      }
    }

    // Filtros específicos
    if (industry) {
      where.industry = industry
    }

    if (city) {
      where.city = {
        contains: city,
        mode: 'insensitive'
      }
    }

    if (state) {
      where.state = state
    }

    if (size) {
      where.size = size
    }

    if (verified) {
      where.isVerified = true
    }

    if (hasJobs) {
      where.jobs = {
        some: {
          isActive: true
        }
      }
    }

    // Ordenação
    let orderBy: any = {}
    switch (sortBy) {
      case 'rating':
        orderBy = { rating: order }
        break
      case 'jobs':
        orderBy = { totalJobs: order }
        break
      case 'recent':
        orderBy = { createdAt: order }
        break
      default:
        orderBy = { name: order }
    }

    // Executar busca com paginação
    const companies = await prisma.company.findMany({
      where,
      select: {
        id: true,
        name: true,
        industry: true,
        size: true,
        city: true,
        state: true,
        description: true,
        website: true,
        logo: true,
        rating: true,
        totalJobs: true,
        isVerified: true,
        createdAt: true,
        jobs: {
          where: { isActive: true },
          select: {
            id: true,
            title: true,
            workType: true,
            salary: true,
            location: true,
            createdAt: true,
            _count: {
              select: {
                jobApplications: true
              }
            }
          },
          take: 3,
          orderBy: { createdAt: 'desc' }
        },
        _count: {
          select: {
            jobs: true,
            ratings: true
          }
        }
      },
      orderBy,
      skip: (page - 1) * limit,
      take: limit
    })

    const total = await prisma.company.count({ where })

    // Processar dados das empresas
    const processedCompanies = companies.map(company => ({
      id: company.id,
      name: company.name,
      industry: company.industry,
      size: company.size,
      city: company.city,
      state: company.state,
      description: company.description 
        ? company.description.substring(0, 150) + (company.description.length > 150 ? '...' : '')
        : null,
      website: company.website,
      logo: company.logo,
      rating: company.rating,
      totalRatings: company._count.ratings,
      totalJobs: company._count.jobs,
      isVerified: company.isVerified,
      createdAt: company.createdAt,
      recentJobs: company.jobs.map(job => ({
        id: job.id,
        title: job.title,
        workType: job.workType,
        salary: job.salary,
        location: job.location,
        applications: job._count.jobApplications,
        createdAt: job.createdAt
      }))
    }))

    // Buscar filtros disponíveis
    const industriesData = await prisma.company.findMany({
      where: { isActive: true, isPublic: true },
      select: { industry: true },
      distinct: ['industry']
    })

    const citiesData = await prisma.company.findMany({
      where: { isActive: true, isPublic: true },
      select: { city: true },
      distinct: ['city']
    })

    const sizesData = await prisma.company.findMany({
      where: { isActive: true, isPublic: true },
      select: { size: true },
      distinct: ['size']
    })

    const availableFilters = {
      industries: industriesData.map(c => c.industry).filter(Boolean),
      cities: citiesData.map(c => c.city).filter(Boolean),
      states: ['BA', 'SP', 'RJ', 'MG'], // Estados principais
      sizes: sizesData.map(c => c.size).filter(Boolean)
    }

    // Metadados de paginação
    const totalPages = Math.ceil(total / limit)
    const hasNextPage = page < totalPages
    const hasPrevPage = page > 1

    return NextResponse.json({
      success: true,
      data: {
        companies: processedCompanies,
        pagination: {
          page,
          limit,
          total,
          totalPages,
          hasNextPage,
          hasPrevPage
        },
        filters: availableFilters,
        appliedFilters: {
          query,
          industry,
          city,
          state,
          size,
          verified,
          hasJobs,
          sortBy,
          order
        }
      }
    })

  } catch (error: any) {
    console.error('Erro na busca de empresas:', {
      message: error.message,
      timestamp: new Date().toISOString()
    })

    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}