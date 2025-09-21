import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// APENAS para desenvolvimento - remover em produção
export async function GET() {
  try {
    // Verificar se está em desenvolvimento
    if (process.env.NODE_ENV !== 'development') {
      return NextResponse.json(
        { error: 'Acesso negado' },
        { status: 403 }
      )
    }

    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        // NUNCA incluir senha
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json({
      message: 'Usuários cadastrados (modo desenvolvimento)',
      users,
      total: users.length
    })

  } catch (error) {
    console.error('Erro ao buscar usuários:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}