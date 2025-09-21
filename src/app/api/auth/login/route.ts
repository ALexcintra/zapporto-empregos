import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password, userType } = body

    // Validação básica
    if (!email || !password || !userType) {
      return NextResponse.json(
        { error: 'Todos os campos são obrigatórios' },
        { status: 400 }
      )
    }

    // Buscar usuário no banco
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        candidate: true,
        company: true
      }
    })

    if (!user) {
      return NextResponse.json(
        { error: 'Email ou senha incorretos' },
        { status: 401 }
      )
    }

    // Verificar senha
    const isPasswordValid = await bcrypt.compare(password, user.password)
    
    if (!isPasswordValid) {
      return NextResponse.json(
        { error: 'Email ou senha incorretos' },
        { status: 401 }
      )
    }

    // Verificar se o tipo de usuário está correto (exceto para admin)
    const userRole = user.role.toLowerCase()
    
    // Se for admin, pode acessar independente do userType selecionado
    if (userRole === 'admin') {
      const { password: _, ...userWithoutPassword } = user
      return NextResponse.json({
        message: 'Login de administrador realizado com sucesso!',
        user: userWithoutPassword,
        redirectTo: '/admin/dashboard'
      }, { status: 200 })
    }
    
    // Para usuários normais, verificar se o tipo está correto
    if (userType !== userRole) {
      return NextResponse.json(
        { error: `Você está cadastrado como ${userRole === 'candidate' ? 'candidato' : 'empresa'}. Selecione o tipo correto.` },
        { status: 400 }
      )
    }

    // Login bem-sucedido - retornar dados do usuário (sem senha)
    const { password: _, ...userWithoutPassword } = user

    return NextResponse.json({
      message: 'Login realizado com sucesso!',
      user: userWithoutPassword,
      redirectTo: userType === 'candidate' ? '/candidate/dashboard' : '/company/dashboard'
    }, { status: 200 })

  } catch (error) {
    console.error('Erro no login:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}