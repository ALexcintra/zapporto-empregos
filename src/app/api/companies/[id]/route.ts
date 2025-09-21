import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { validateCompleteCompanyData, sanitizeCompanyData } from '@/lib/validations/company'

// GET - Buscar perfil da empresa
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: companyId } = await params

    // Validar ID
    if (!companyId || typeof companyId !== 'string') {
      return NextResponse.json(
        { 
          success: false, 
          error: 'ID da empresa é obrigatório' 
        },
        { status: 400 }
      )
    }

    // Buscar empresa com dados do usuário
    const company = await prisma.company.findUnique({
      where: { id: companyId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            createdAt: true
          }
        },
        jobs: {
          select: {
            id: true,
            title: true,
            isActive: true,
            createdAt: true
          },
          orderBy: { createdAt: 'desc' }
        },
        ratings: {
          select: {
            id: true,
            rating: true,
            comment: true,
            createdAt: true
          },
          orderBy: { createdAt: 'desc' }
        }
      }
    })

    if (!company) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Empresa não encontrada' 
        },
        { status: 404 }
      )
    }

    // Log de acesso (sem dados sensíveis)
    console.log(`[ACCESS] Perfil empresa acessado: ID ${companyId} - ${new Date().toISOString()}`)

    return NextResponse.json({
      success: true,
      data: company
    }, { status: 200 })

  } catch (error) {
    console.error('[ERROR] Erro ao buscar perfil da empresa:', {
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

// PUT - Atualizar perfil da empresa
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: companyId } = await params

    // Validar ID
    if (!companyId || typeof companyId !== 'string') {
      return NextResponse.json(
        { 
          success: false, 
          error: 'ID da empresa é obrigatório' 
        },
        { status: 400 }
      )
    }

    // Parse dos dados
    const rawData = await request.json()

    // Sanitização dos dados
    const sanitizedData = sanitizeCompanyData(rawData)

    // Validação dos dados
    const validation = validateCompleteCompanyData(sanitizedData)
    if (!validation.isValid) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Dados inválidos',
          details: validation.errors 
        },
        { status: 400 }
      )
    }

    // Verificar se empresa existe
    const existingCompany = await prisma.company.findUnique({
      where: { id: companyId }
    })

    if (!existingCompany) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Empresa não encontrada' 
        },
        { status: 404 }
      )
    }

    // Verificar se CNPJ já está em uso por outra empresa
    if (validation.sanitizedData.cnpj) {
      const cnpjInUse = await prisma.company.findFirst({
        where: {
          cnpj: validation.sanitizedData.cnpj,
          id: { not: companyId }
        }
      })

      if (cnpjInUse) {
        return NextResponse.json(
          { 
            success: false, 
            error: 'CNPJ já está em uso por outra empresa' 
          },
          { status: 409 }
        )
      }
    }

    // Atualizar empresa
    const updatedCompany = await prisma.company.update({
      where: { id: companyId },
      data: {
        name: validation.sanitizedData.name,
        cnpj: validation.sanitizedData.cnpj || null,
        website: validation.sanitizedData.website || null,
        description: validation.sanitizedData.description || null,
        industry: sanitizedData.industry || null,
        size: sanitizedData.size || null,
        address: sanitizedData.address?.trim() || null,
        city: sanitizedData.city?.trim() || null,
        state: sanitizedData.state?.trim() || null,
        zipCode: sanitizedData.zipCode?.replace(/[^\d]/g, '') || null,
        isPublic: sanitizedData.isPublic ?? existingCompany.isPublic
      },
      select: {
        id: true,
        name: true,
        cnpj: true,
        website: true,
        description: true,
        industry: true,
        size: true,
        address: true,
        city: true,
        state: true,
        zipCode: true,
        isVerified: true,
        isPublic: true,
        rating: true,
        totalRatings: true,
        totalJobs: true,
        totalHires: true
      }
    })

    // Log de segurança
    console.log(`[SECURITY] Perfil empresa atualizado: ID ${companyId} - ${new Date().toISOString()}`)

    return NextResponse.json({
      success: true,
      message: 'Perfil atualizado com sucesso',
      data: updatedCompany
    }, { status: 200 })

  } catch (error) {
    console.error('[SECURITY ERROR] Erro ao atualizar perfil da empresa:', {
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

// DELETE - Desativar empresa (soft delete por segurança)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: companyId } = await params

    // Validar ID
    if (!companyId || typeof companyId !== 'string') {
      return NextResponse.json(
        { 
          success: false, 
          error: 'ID da empresa é obrigatório' 
        },
        { status: 400 }
      )
    }

    // Verificar se empresa existe
    const existingCompany = await prisma.company.findUnique({
      where: { id: companyId }
    })

    if (!existingCompany) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Empresa não encontrada' 
        },
        { status: 404 }
      )
    }

    // Soft delete - apenas desativar
    await prisma.company.update({
      where: { id: companyId },
      data: {
        isPublic: false // Tornar perfil privado
      }
    })

    // Log de segurança crítico
    console.log(`[SECURITY CRITICAL] Empresa desativada: ID ${companyId} - ${new Date().toISOString()}`)

    return NextResponse.json({
      success: true,
      message: 'Empresa desativada com sucesso'
    }, { status: 200 })

  } catch (error) {
    console.error('[SECURITY ERROR] Erro ao desativar empresa:', {
      error: error instanceof Error ? error.message : 'Erro desconhecido',
      timestamp: new Date().toISOString(),
      companyId: 'unknown'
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