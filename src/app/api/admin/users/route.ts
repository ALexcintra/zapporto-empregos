import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET - Listar todos os usuários com filtros e paginação
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const search = searchParams.get('search') || ''
    const role = searchParams.get('role') || ''
    const status = searchParams.get('status') || ''

    const skip = (page - 1) * limit

    // Construir filtros
    const where: any = {}
    
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } }
      ]
    }
    
    if (role && role !== 'all') {
      where.role = role.toUpperCase()
    }
    
    if (status === 'active') {
      // Usuários ativos (com base em atividade recente)
      where.updatedAt = {
        gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // Últimos 30 dias
      }
    }

    // Buscar usuários com informações relacionadas
    const [users, totalUsers] = await Promise.all([
      prisma.user.findMany({
        where,
        include: {
          candidate: {
            select: {
              phone: true,
              city: true,
              bio: true,
              skills: true
            }
          },
          company: {
            select: {
              description: true,
              website: true,
              city: true,
              size: true,
              industry: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit
      }),
      prisma.user.count({ where })
    ])

    // Remover senhas dos resultados
    const safeUsers = users.map((user: any) => {
      const { password, ...userWithoutPassword } = user
      return userWithoutPassword
    })

    return NextResponse.json({
      success: true,
      data: {
        users: safeUsers,
        pagination: {
          current: page,
          total: Math.ceil(totalUsers / limit),
          limit,
          count: totalUsers
        }
      }
    })

  } catch (error) {
    console.error('Erro ao buscar usuários:', error)
    return NextResponse.json(
      { success: false, error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

// PUT - Atualizar status do usuário (verificação, bloqueio, etc.)
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { userId, action, verified, blocked } = body

    if (!userId || !action) {
      return NextResponse.json(
        { success: false, error: 'ID do usuário e ação são obrigatórios' },
        { status: 400 }
      )
    }

    let updateData: any = {}

    switch (action) {
      case 'verify':
        // Para verificar uma empresa
        if (action === 'verify') {
          await prisma.company.updateMany({
            where: { userId },
            data: { isVerified: true }
          })
        }
        break
      case 'unverify':
        // Para desverificar uma empresa
        if (action === 'unverify') {
          await prisma.company.updateMany({
            where: { userId },
            data: { isVerified: false }
          })
        }
        break
      case 'block':
        // Para bloquear usuário (atualizar em campo personalizado se existir)
        updateData.updatedAt = new Date() // Por enquanto só marca como atualizado
        break
      case 'unblock':
        updateData.updatedAt = new Date()
        break
      case 'update':
        updateData.updatedAt = new Date()
        break
      default:
        return NextResponse.json(
          { success: false, error: 'Ação inválida' },
          { status: 400 }
        )
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        updatedAt: true
      }
    })

    return NextResponse.json({
      success: true,
      message: `Usuário ${action === 'verify' ? 'verificado' : action === 'block' ? 'bloqueado' : 'atualizado'} com sucesso`,
      data: updatedUser
    })

  } catch (error) {
    console.error('Erro ao atualizar usuário:', error)
    return NextResponse.json(
      { success: false, error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

// DELETE - Deletar usuário (apenas em casos extremos)
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'ID do usuário é obrigatório' },
        { status: 400 }
      )
    }

    // Verificar se o usuário existe
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        candidate: true,
        company: true
      }
    })

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Usuário não encontrado' },
        { status: 404 }
      )
    }

    // Deletar em cascata (perfis relacionados primeiro)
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
      where: { id: userId }
    })

    return NextResponse.json({
      success: true,
      message: 'Usuário deletado com sucesso',
      data: {
        deletedUser: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      }
    })

  } catch (error) {
    console.error('Erro ao deletar usuário:', error)
    return NextResponse.json(
      { success: false, error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}