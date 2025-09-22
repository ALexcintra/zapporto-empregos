import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'
import { validateCompleteCompanyData, sanitizeCompanyData } from '@/lib/validations/company'
import { rateLimit, rateLimitConfigs } from '@/lib/rate-limit'

// Interface para dados de registro
interface RegisterCompanyData {
  name: string
  email: string
  password: string
  cnpj?: string
  website?: string
  description?: string
  phone?: string
  address?: string
  city?: string
  state?: string
  zipCode?: string
  industry?: string
}

export async function POST(request: NextRequest) {
  try {
    // Aplicar rate limiting
    const rateLimitResponse = rateLimit(request, rateLimitConfigs.register)
    if (rateLimitResponse) {
      return rateLimitResponse
    }

    // Parse e validação inicial dos dados
    const rawData: RegisterCompanyData = await request.json()
    
    // Sanitização completa dos dados
    const sanitizedData = sanitizeCompanyData(rawData)
    
    // Validação robusta dos dados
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

    // Validação adicional de email
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
    if (!emailRegex.test(sanitizedData.email)) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Email inválido' 
        },
        { status: 400 }
      )
    }

    // Validação de senha forte
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/
    if (!passwordRegex.test(rawData.password)) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Senha deve ter pelo menos 8 caracteres, incluindo maiúscula, minúscula, número e símbolo' 
        },
        { status: 400 }
      )
    }

    // Verificar se usuário já existe com este email
    const existingUser = await prisma.user.findUnique({
      where: { email: sanitizedData.email }
    })

    if (existingUser) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Usuário já cadastrado com este email' 
        },
        { status: 409 }
      )
    }

    // Verificar se CNPJ já está em uso
    if (sanitizedData.cnpj) {
      const existingCompany = await prisma.company.findUnique({
        where: { cnpj: sanitizedData.cnpj }
      })

      if (existingCompany) {
        return NextResponse.json(
          { 
            success: false, 
            error: 'CNPJ já cadastrado' 
          },
          { status: 409 }
        )
      }
    }

    // Hash seguro da senha
    const saltRounds = 12 // Aumentado para maior segurança
    const hashedPassword = await bcrypt.hash(rawData.password, saltRounds)

    // Criar usuário e empresa em transação
    const result = await prisma.$transaction(async (tx) => {
      // Criar usuário primeiro
      const user = await tx.user.create({
        data: {
          name: validation.sanitizedData.name,
          email: sanitizedData.email.toLowerCase().trim(),
          password: hashedPassword,
          role: 'COMPANY'
        }
      })

      // Criar empresa vinculada ao usuário
      const company = await tx.company.create({
        data: {
          userId: user.id,
          name: validation.sanitizedData.name,
          cnpj: validation.sanitizedData.cnpj || null,
          website: validation.sanitizedData.website || null,
          description: validation.sanitizedData.description || null,
          industry: sanitizedData.industry || null,
          address: sanitizedData.address?.trim() || null,
          city: sanitizedData.city?.trim() || 'Porto Seguro',
          state: sanitizedData.state?.trim() || 'BA',
          zipCode: sanitizedData.zipCode?.replace(/[^\d]/g, '') || null,
          isVerified: false, // Empresa precisa ser verificada
          isPublic: false,   // Perfil privado por padrão
        },
        select: {
          id: true,
          name: true,
          cnpj: true,
          website: true,
          description: true,
          industry: true,
          address: true,
          city: true,
          state: true,
          zipCode: true,
          isVerified: true,
          isPublic: true,
          user: {
            select: {
              id: true,
              email: true,
              name: true
            }
          }
        }
      })

      return { user, company }
    })

    // Log de segurança (sem dados sensíveis)
    console.log(`[SECURITY] Nova empresa registrada: ${result.user.email} - ID: ${result.company.id} - ${new Date().toISOString()}`)

    // Resposta de sucesso (sem incluir senha ou dados sensíveis)
    return NextResponse.json({
      success: true,
      message: 'Empresa registrada com sucesso. Verifique seu email para ativar a conta.',
      data: {
        company: result.company,
        user: {
          id: result.user.id,
          email: result.user.email,
          name: result.user.name
        }
      }
    }, { status: 201 })

  } catch (error) {
    // Log de erro para monitoramento (sem dados sensíveis)
    console.error('[SECURITY ERROR] Erro no registro de empresa:', {
      error: error instanceof Error ? error.message : 'Erro desconhecido',
      timestamp: new Date().toISOString(),
      ip: request.headers.get('x-forwarded-for') || 'unknown'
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