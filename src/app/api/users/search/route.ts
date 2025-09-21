import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// GET - Buscar usuários por email
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const email = searchParams.get('email')
    const name = searchParams.get('name')
    const role = searchParams.get('role')

    if (!email && !name) {
      return NextResponse.json(
        { error: 'Email ou nome é obrigatório para busca' },
        { status: 400 }
      )
    }

    // Construir filtros de busca
    const whereClause: any = {
      AND: [
        // Excluir o próprio usuário
        { id: { not: session.user.id } }
      ]
    }

    if (email) {
      whereClause.AND.push({ email: { equals: email, mode: 'insensitive' } })
    }

    if (name) {
      whereClause.AND.push({ name: { contains: name, mode: 'insensitive' } })
    }

    if (role) {
      whereClause.AND.push({ role })
    }

    // Buscar usuários
    const users = await prisma.user.findMany({
      where: whereClause,
      select: {
        id: true,
        name: true,
        email: true,
        avatar: true,
        role: true,
        createdAt: true,
        // Incluir dados específicos baseado no role
        candidate: {
          select: {
            id: true,
            bio: true,
            skills: true,
            city: true,
            isPublic: true,
            allowMessages: true
          }
        },
        company: {
          select: {
            id: true,
            name: true,
            description: true,
            industry: true,
            city: true,
            isVerified: true,
            isPublic: true,
            isActive: true
          }
        }
      },
      take: 20 // Limitar resultados
    })

    // Filtrar usuários que permitem mensagens
    const filteredUsers = users.filter(user => {
      // Verificar se candidato permite mensagens
      if (user.role === 'CANDIDATE') {
        return user.candidate?.allowMessages && user.candidate?.isPublic
      }
      
      // Verificar se empresa está ativa e pública
      if (user.role === 'COMPANY') {
        return user.company?.isActive && user.company?.isPublic
      }
      
      // Admins sempre podem receber mensagens
      return user.role === 'ADMIN'
    })

    // Se busca por email específico, retornar apenas um usuário
    if (email) {
      const user = filteredUsers.find(u => u.email.toLowerCase() === email.toLowerCase())
      if (!user) {
        return NextResponse.json(
          { error: 'Usuário não encontrado ou não permite mensagens' },
          { status: 404 }
        )
      }
      return NextResponse.json(user)
    }

    // Retornar lista de usuários
    return NextResponse.json(filteredUsers)

  } catch (error) {
    console.error('Erro ao buscar usuários:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}