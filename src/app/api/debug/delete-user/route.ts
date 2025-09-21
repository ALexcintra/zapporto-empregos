import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// APENAS para desenvolvimento - remover em produção
export async function DELETE(request: NextRequest) {
  try {
    // Verificar se está em desenvolvimento
    if (process.env.NODE_ENV !== 'development') {
      return NextResponse.json(
        { error: 'Acesso negado' },
        { status: 403 }
      )
    }

    const { searchParams } = new URL(request.url)
    const email = searchParams.get('email')

    if (!email) {
      return NextResponse.json(
        { error: 'Email é obrigatório' },
        { status: 400 }
      )
    }

    // Buscar o usuário
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        candidate: true,
        company: true
      }
    })

    if (!user) {
      return NextResponse.json(
        { error: 'Usuário não encontrado' },
        { status: 404 }
      )
    }

    // Deletar perfis relacionados primeiro
    if (user.candidate) {
      await prisma.candidate.delete({
        where: { userId: user.id }
      })
    }

    if (user.company) {
      await prisma.company.delete({
        where: { userId: user.id }
      })
    }

    // Deletar o usuário
    await prisma.user.delete({
      where: { id: user.id }
    })

    return NextResponse.json({
      message: `Usuário ${email} deletado com sucesso (modo desenvolvimento)`,
      deletedUser: {
        name: user.name,
        email: user.email,
        role: user.role
      }
    })

  } catch (error) {
    console.error('Erro ao deletar usuário:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}