import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'
import { rateLimit, rateLimitConfigs } from '@/lib/rate-limit'

export async function POST(request: NextRequest) {
  try {
    // Aplicar rate limiting
    const rateLimitResponse = rateLimit(request, rateLimitConfigs.register)
    if (rateLimitResponse) {
      return rateLimitResponse
    }

    // Verificar se o request tem body
    const contentType = request.headers.get('content-type')
    if (!contentType || !contentType.includes('application/json')) {
      return NextResponse.json(
        { error: 'Content-Type deve ser application/json' },
        { status: 400 }
      )
    }

    const body = await request.json()
    const { name, email, password, userType } = body

    // Validação básica mais robusta
    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      return NextResponse.json(
        { error: 'Nome deve ter pelo menos 2 caracteres' },
        { status: 400 }
      )
    }

    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return NextResponse.json(
        { error: 'Email deve ser válido' },
        { status: 400 }
      )
    }

    if (!password || typeof password !== 'string' || password.length < 6) {
      return NextResponse.json(
        { error: 'Senha deve ter pelo menos 6 caracteres' },
        { status: 400 }
      )
    }

    if (!userType || !['candidate', 'company'].includes(userType)) {
      return NextResponse.json(
        { error: 'Tipo de usuário deve ser candidate ou company' },
        { status: 400 }
      )
    }

    // Sanitizar dados
    const sanitizedName = name.trim()
    const sanitizedEmail = email.toLowerCase().trim()

    // Verificar se o email já existe
    const existingUser = await prisma.user.findUnique({
      where: { email: sanitizedEmail }
    })

    if (existingUser) {
      return NextResponse.json(
        { error: 'Email já cadastrado no sistema' },
        { status: 409 }
      )
    }

    // Hash da senha
    const hashedPassword = await bcrypt.hash(password, 12)

    // Usar transação para garantir consistência
    const result = await prisma.$transaction(async (tx) => {
      // Criar usuário primeiro
      const user = await tx.user.create({
        data: {
          name: sanitizedName,
          email: sanitizedEmail,
          password: hashedPassword,
          role: userType === 'candidate' ? 'CANDIDATE' : 'COMPANY'
        }
      })

      // Criar perfil específico baseado no tipo
      if (userType === 'candidate') {
        await tx.candidate.create({
          data: {
            userId: user.id,
            phone: '',
            address: '',
            city: 'Porto Seguro',
            state: 'BA',
            bio: '',
            skills: ''
          }
        })
      } else if (userType === 'company') {
        await tx.company.create({
          data: {
            userId: user.id,
            name: sanitizedName,
            description: '',
            website: '',
            industry: '',
            size: 'SMALL',
            city: 'Porto Seguro',
            state: 'BA'
          }
        })
      }

      return user
    })

    // Retornar sucesso (sem senha)
    const { password: _, ...userWithoutPassword } = result

    return NextResponse.json({
      message: 'Usuário cadastrado com sucesso!',
      user: userWithoutPassword
    }, { status: 201 })

  } catch (error: any) {
    console.error('Erro no cadastro:', {
      message: error.message,
      code: error.code,
      timestamp: new Date().toISOString()
    })
    
    // Tratamento específico de erros do Prisma
    if (error.code === 'P2002') {
      return NextResponse.json(
        { error: 'Email já cadastrado no sistema' },
        { status: 409 }
      )
    }
    
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}