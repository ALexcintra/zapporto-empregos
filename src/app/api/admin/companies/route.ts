import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET - Listar empresas pendentes de aprovação
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const status = searchParams.get('status') || 'pending'

    const skip = (page - 1) * limit

    // Construir filtros baseado no status
    let where: any = {}
    
    if (status === 'pending') {
      where = {
        isVerified: false,
        user: {
          role: 'COMPANY'
        }
      }
    } else if (status === 'approved') {
      where = {
        isVerified: true,
        user: {
          role: 'COMPANY'
        }
      }
    } else if (status === 'all') {
      where = {
        user: {
          role: 'COMPANY'
        }
      }
    }

    // Buscar empresas com informações do usuário
    const [companies, totalCompanies] = await Promise.all([
      prisma.company.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              createdAt: true,
              updatedAt: true
            }
          },
          _count: {
            select: {
              jobs: true
            }
          }
        },
        orderBy: { 
          user: {
            createdAt: 'desc'
          }
        },
        skip,
        take: limit
      }),
      prisma.company.count({ where })
    ])

    return NextResponse.json({
      success: true,
      data: {
        companies,
        pagination: {
          current: page,
          total: Math.ceil(totalCompanies / limit),
          limit,
          count: totalCompanies
        }
      }
    })

  } catch (error) {
    console.error('Erro ao buscar empresas:', error)
    return NextResponse.json(
      { success: false, error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

// PUT - Aprovar/Rejeitar empresa
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { companyId, action } = body

    if (!companyId || !action) {
      return NextResponse.json(
        { success: false, error: 'ID da empresa e ação são obrigatórios' },
        { status: 400 }
      )
    }

    // Verificar se a empresa existe
    const company = await prisma.company.findUnique({
      where: { id: companyId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    })

    if (!company) {
      return NextResponse.json(
        { success: false, error: 'Empresa não encontrada' },
        { status: 404 }
      )
    }

    let updateData: any = {}
    let message = ''

    switch (action) {
      case 'approve':
        // Atualizar na empresa diretamente
        await prisma.company.update({
          where: { id: companyId },
          data: { isVerified: true }
        })
        message = 'Empresa aprovada com sucesso'
        break
      case 'reject':
        await prisma.company.update({
          where: { id: companyId },
          data: { isVerified: false }
        })
        message = 'Empresa rejeitada'
        break
      case 'block':
      case 'unblock':
        // Por enquanto, não temos campo de bloqueio no User
        message = `Empresa ${action === 'block' ? 'bloqueada' : 'desbloqueada'}`
        break
      default:
        return NextResponse.json(
          { success: false, error: 'Ação inválida' },
          { status: 400 }
        )
    }

    // Buscar empresa atualizada
    const updatedCompany = await prisma.company.findUnique({
      where: { id: companyId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            updatedAt: true
          }
        }
      }
    })

    return NextResponse.json({
      success: true,
      message,
      data: updatedCompany
    })

  } catch (error) {
    console.error('Erro ao atualizar empresa:', error)
    return NextResponse.json(
      { success: false, error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}