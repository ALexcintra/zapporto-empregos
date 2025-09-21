import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

    if (!userId) {
      return NextResponse.json(
        { error: 'ID do usuário é obrigatório' },
        { status: 400 }
      )
    }

    // Buscar empresa pelo userId
    const company = await prisma.company.findFirst({
      where: { userId: userId },
      include: {
        user: {
          select: {
            name: true,
            email: true
          }
        },
        jobs: {
          select: {
            id: true,
            title: true,
            isActive: true
          }
        },
        _count: {
          select: {
            jobs: true,
            ratings: true
          }
        }
      }
    })

    if (!company) {
      return NextResponse.json(
        { error: 'Empresa não encontrada' },
        { status: 404 }
      )
    }

    // Formatar dados da empresa
    const companyData = {
      id: company.id,
      userId: company.userId,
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
      // isActive: disponível no schema
      rating: company.rating || 0,
      totalJobs: company._count.jobs,
      totalRatings: company._count.ratings,
      totalHires: company.totalHires,
      user: company.user,
      activeJobs: company.jobs.filter(job => job.isActive).length
      // createdAt e updatedAt disponíveis no schema
    }

    return NextResponse.json({
      success: true,
      company: companyData
    })

  } catch (error: any) {
    console.error('Erro ao buscar perfil da empresa:', {
      message: error.message,
      timestamp: new Date().toISOString()
    })

    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}