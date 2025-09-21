import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'
import { validateCompanyData } from '@/lib/validations/company'

// Interface para dados de login
interface LoginCompanyData {
  email: string
  password: string
}

export async function POST(request: NextRequest) {
  try {
    // Parse dos dados
    const rawData: LoginCompanyData = await request.json()

    // Validação básica de entrada
    if (!rawData.email || !rawData.password) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Email e senha são obrigatórios' 
        },
        { status: 400 }
      )
    }

    // Validação e sanitização do email
    const emailValidation = validateCompanyData.email(rawData.email)
    if (!emailValidation.isValid) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Email inválido' 
        },
        { status: 400 }
      )
    }

    // Buscar usuário com empresa
    const user = await prisma.user.findUnique({
      where: { 
        email: emailValidation.sanitized 
      },
      include: {
        company: {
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
            rating: true,
            totalRatings: true,
            totalJobs: true,
            totalHires: true
          }
        }
      }
    })

    // Verificar se usuário existe e é uma empresa
    if (!user || user.role !== 'COMPANY' || !user.company) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Credenciais inválidas' 
        },
        { status: 401 }
      )
    }

    // Verificar senha
    const passwordValid = await bcrypt.compare(rawData.password, user.password)
    if (!passwordValid) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Credenciais inválidas' 
        },
        { status: 401 }
      )
    }

    // Log de segurança (sem dados sensíveis)
    console.log(`[SECURITY] Login empresa: ${user.email} - ID: ${user.company.id} - ${new Date().toISOString()}`)

    // Resposta de sucesso (sem incluir senha)
    return NextResponse.json({
      success: true,
      message: 'Login realizado com sucesso',
      data: {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role
        },
        company: user.company
      }
    }, { status: 200 })

  } catch (error) {
    // Log de erro para monitoramento (sem dados sensíveis)
    console.error('[SECURITY ERROR] Erro no login de empresa:', {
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

// Método GET para verificar status de autenticação (se necessário)
export async function GET(request: NextRequest) {
  return NextResponse.json({
    message: 'Endpoint de login para empresas. Use POST para fazer login.'
  }, { status: 200 })
}