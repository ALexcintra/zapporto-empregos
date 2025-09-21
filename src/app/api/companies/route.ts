import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET - Listar empresas com filtros e paginação
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    
    // Parâmetros de busca com validação
    const page = Math.max(1, parseInt(searchParams.get('page') || '1'))
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get('limit') || '10'))) // Máximo 50 por página
    const search = searchParams.get('search')?.trim() || ''
    const city = searchParams.get('city')?.trim() || ''
    const state = searchParams.get('state')?.trim() || ''
    const industry = searchParams.get('industry')?.trim() || ''
    const size = searchParams.get('size')?.trim() || ''
    const isVerified = searchParams.get('isVerified') === 'true'
    const isPublic = searchParams.get('isPublic') !== 'false' // Por padrão mostra apenas públicas

    // Construir filtros de busca
    const where: any = {
      isPublic: isPublic
    }

    // Filtro de verificação
    if (searchParams.has('isVerified')) {
      where.isVerified = isVerified
    }

    // Filtro de busca por nome ou descrição
    if (search) {
      where.OR = [
        {
          name: {
            contains: search,
            mode: 'insensitive'
          }
        },
        {
          description: {
            contains: search,
            mode: 'insensitive'
          }
        }
      ]
    }

    // Filtros específicos
    if (city) {
      where.city = {
        contains: city,
        mode: 'insensitive'
      }
    }

    if (state) {
      where.state = {
        contains: state,
        mode: 'insensitive'
      }
    }

    if (industry) {
      where.industry = {
        contains: industry,
        mode: 'insensitive'
      }
    }

    if (size && ['MICRO', 'SMALL', 'MEDIUM', 'LARGE'].includes(size)) {
      where.size = size
    }

    // Calcular offset para paginação
    const skip = (page - 1) * limit

    // Buscar empresas com paginação
    const [companies, totalCount] = await Promise.all([
      prisma.company.findMany({
        where,
        select: {
          id: true,
          name: true,
          description: true,
          industry: true,
          size: true,
          website: true,
          city: true,
          state: true,
          isVerified: true,
          isPublic: true,
          rating: true,
          totalRatings: true,
          totalJobs: true,
          totalHires: true,
          user: {
            select: {
              name: true,
              createdAt: true
            }
          }
        },
        skip,
        take: limit,
        orderBy: [
          { isVerified: 'desc' }, // Empresas verificadas primeiro
          { rating: 'desc' },     // Depois por rating
          { totalJobs: 'desc' }   // Depois por atividade
        ]
      }),
      prisma.company.count({
        where
      })
    ])

    // Calcular metadados de paginação
    const totalPages = Math.ceil(totalCount / limit)
    const hasNextPage = page < totalPages
    const hasPrevPage = page > 1

    // Log de acesso (sem dados sensíveis)
    console.log(`[ACCESS] Lista de empresas acessada - Filtros: ${JSON.stringify({ search, city, state, industry, size })} - ${new Date().toISOString()}`)

    return NextResponse.json({
      success: true,
      data: {
        companies,
        pagination: {
          currentPage: page,
          totalPages,
          totalCount,
          limit,
          hasNextPage,
          hasPrevPage
        },
        filters: {
          search,
          city,
          state,
          industry,
          size,
          isVerified,
          isPublic
        }
      }
    }, { status: 200 })

  } catch (error) {
    console.error('[ERROR] Erro ao listar empresas:', {
      error: error instanceof Error ? error.message : 'Erro desconhecido',
      timestamp: new Date().toISOString()
    })

    return NextResponse.json(
      { 
        success: false, 
        error: 'Erro interno do servidor' 
      },
      { status: 500 }
    )
  }
}

// POST - Busca avançada de empresas
export async function POST(request: NextRequest) {
  try {
    const searchData = await request.json()

    // Validação de entrada
    const {
      search = '',
      filters = {},
      sorting = { field: 'rating', order: 'desc' },
      pagination = { page: 1, limit: 10 }
    } = searchData

    // Validar paginação
    const page = Math.max(1, pagination.page)
    const limit = Math.min(50, Math.max(1, pagination.limit))

    // Construir filtros avançados
    const where: any = {
      isPublic: true // Apenas empresas públicas na busca
    }

    // Busca por texto
    if (search.trim()) {
      where.OR = [
        {
          name: {
            contains: search.trim(),
            mode: 'insensitive'
          }
        },
        {
          description: {
            contains: search.trim(),
            mode: 'insensitive'
          }
        },
        {
          industry: {
            contains: search.trim(),
            mode: 'insensitive'
          }
        }
      ]
    }

    // Aplicar filtros
    if (filters.city) {
      where.city = {
        contains: filters.city,
        mode: 'insensitive'
      }
    }

    if (filters.state) {
      where.state = filters.state
    }

    if (filters.industry) {
      where.industry = {
        contains: filters.industry,
        mode: 'insensitive'
      }
    }

    if (filters.size && ['MICRO', 'SMALL', 'MEDIUM', 'LARGE'].includes(filters.size)) {
      where.size = filters.size
    }

    if (filters.isVerified !== undefined) {
      where.isVerified = filters.isVerified
    }

    if (filters.minRating) {
      where.rating = {
        gte: filters.minRating
      }
    }

    if (filters.minJobs) {
      where.totalJobs = {
        gte: filters.minJobs
      }
    }

    // Configurar ordenação
    let orderBy: any = { createdAt: 'desc' } // Padrão

    if (sorting.field === 'rating') {
      orderBy = { rating: sorting.order || 'desc' }
    } else if (sorting.field === 'name') {
      orderBy = { name: sorting.order || 'asc' }
    } else if (sorting.field === 'totalJobs') {
      orderBy = { totalJobs: sorting.order || 'desc' }
    } else if (sorting.field === 'totalHires') {
      orderBy = { totalHires: sorting.order || 'desc' }
    }

    const skip = (page - 1) * limit

    // Executar busca
    const [companies, totalCount] = await Promise.all([
      prisma.company.findMany({
        where,
        select: {
          id: true,
          name: true,
          description: true,
          industry: true,
          size: true,
          website: true,
          city: true,
          state: true,
          isVerified: true,
          rating: true,
          totalRatings: true,
          totalJobs: true,
          totalHires: true,
          user: {
            select: {
              name: true,
              createdAt: true
            }
          }
        },
        skip,
        take: limit,
        orderBy
      }),
      prisma.company.count({ where })
    ])

    const totalPages = Math.ceil(totalCount / limit)

    return NextResponse.json({
      success: true,
      data: {
        companies,
        pagination: {
          currentPage: page,
          totalPages,
          totalCount,
          limit,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1
        },
        appliedFilters: {
          search,
          filters,
          sorting
        }
      }
    }, { status: 200 })

  } catch (error) {
    console.error('[ERROR] Erro na busca avançada de empresas:', {
      error: error instanceof Error ? error.message : 'Erro desconhecido',
      timestamp: new Date().toISOString()
    })

    return NextResponse.json(
      { 
        success: false, 
        error: 'Erro interno do servidor' 
      },
      { status: 500 }
    )
  }
}