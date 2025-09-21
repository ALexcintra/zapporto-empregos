import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// GET - Obter perfil da empresa
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Não autorizado' },
        { status: 401 }
      )
    }

    if (session.user.role !== 'COMPANY') {
      return NextResponse.json(
        { error: 'Acesso negado. Apenas empresas podem acessar este recurso.' },
        { status: 403 }
      )
    }

    // Buscar empresa pelo userId
    const company = await prisma.company.findFirst({
      where: {
        userId: session.user.id
      },
      include: {
        user: {
          select: {
            name: true,
            email: true
          }
        }
      }
    })

    if (!company) {
      return NextResponse.json(
        { error: 'Perfil da empresa não encontrado' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: {
        id: company.id,
        name: company.name,
        cnpj: company.cnpj,
        description: company.description,
        industry: company.industry,
        size: company.size,
        website: company.website,
        logo: company.logo,
        address: company.address,
        city: company.city,
        state: company.state,
        zipCode: company.zipCode,
        isVerified: company.isVerified,
        isPublic: company.isPublic,
        rating: company.rating,
        totalRatings: company.totalRatings,
        user: company.user
      }
    })

  } catch (error) {
    console.error('Erro ao buscar perfil da empresa:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

// PUT - Atualizar perfil da empresa
export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Não autorizado' },
        { status: 401 }
      )
    }

    if (session.user.role !== 'COMPANY') {
      return NextResponse.json(
        { error: 'Acesso negado. Apenas empresas podem acessar este recurso.' },
        { status: 403 }
      )
    }

    const data = await request.json()
    const {
      name,
      cnpj,
      description,
      industry,
      size,
      website,
      address,
      city,
      state,
      zipCode
    } = data

    // Buscar empresa pelo userId
    const existingCompany = await prisma.company.findFirst({
      where: {
        userId: session.user.id
      }
    })

    if (!existingCompany) {
      return NextResponse.json(
        { error: 'Perfil da empresa não encontrado' },
        { status: 404 }
      )
    }

    // Atualizar empresa
    const updatedCompany = await prisma.company.update({
      where: {
        id: existingCompany.id
      },
      data: {
        name,
        cnpj,
        description,
        industry,
        size,
        website,
        address,
        city,
        state,
        zipCode
      },
      include: {
        user: {
          select: {
            name: true,
            email: true
          }
        }
      }
    })

    return NextResponse.json({
      success: true,
      data: {
        id: updatedCompany.id,
        name: updatedCompany.name,
        cnpj: updatedCompany.cnpj,
        description: updatedCompany.description,
        industry: updatedCompany.industry,
        size: updatedCompany.size,
        website: updatedCompany.website,
        logo: updatedCompany.logo,
        address: updatedCompany.address,
        city: updatedCompany.city,
        state: updatedCompany.state,
        zipCode: updatedCompany.zipCode,
        isVerified: updatedCompany.isVerified,
        isPublic: updatedCompany.isPublic,
        rating: updatedCompany.rating,
        totalRatings: updatedCompany.totalRatings,
        user: updatedCompany.user
      }
    })

  } catch (error) {
    console.error('Erro ao atualizar perfil da empresa:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}