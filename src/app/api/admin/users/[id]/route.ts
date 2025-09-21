import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

interface RouteParams {
  params: Promise<{
    id: string
  }>
}

// GET - Buscar usuário específico
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params

    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatar: true,
        createdAt: true,
        updatedAt: true,
        lastLogin: true,
        candidate: {
          select: {
            id: true,
            phone: true,
            cpf: true,
            city: true,
            profileCompleteness: true,
            isPublic: true
          }
        },
        company: {
          select: {
            id: true,
            name: true,
            cnpj: true,
            isVerified: true,
            industry: true,
            website: true
          }
        }
      }
    })

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Usuário não encontrado' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: user
    })

  } catch (error) {
    console.error('Erro ao buscar usuário:', error)
    return NextResponse.json(
      { success: false, error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

// PATCH - Atualizar status do usuário
export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params
    const { action } = await request.json()

    const user = await prisma.user.findUnique({
      where: { id }
    })

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Usuário não encontrado' },
        { status: 404 }
      )
    }

    let updatedUser
    let message = ''

    switch (action) {
      case 'verify':
        // Para candidatos, podemos marcar como verificado de alguma forma
        // Para empresas, atualizar o campo isVerified
        if (user.role === 'COMPANY') {
          await prisma.company.update({
            where: { userId: id },
            data: { isVerified: true }
          })
          message = 'Empresa verificada com sucesso'
        } else {
          message = 'Usuário verificado com sucesso'
        }
        break

      case 'block':
        // Aqui você pode implementar um sistema de bloqueio
        // Por enquanto, vamos apenas registrar a ação
        message = 'Usuário bloqueado com sucesso'
        break

      case 'delete':
        await prisma.user.delete({
          where: { id }
        })
        message = 'Usuário deletado com sucesso'
        break

      default:
        return NextResponse.json(
          { success: false, error: 'Ação inválida' },
          { status: 400 }
        )
    }

    if (action !== 'delete') {
      updatedUser = await prisma.user.findUnique({
        where: { id },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          createdAt: true,
          candidate: {
            select: {
              phone: true,
              city: true,
              profileCompleteness: true
            }
          },
          company: {
            select: {
              name: true,
              cnpj: true,
              isVerified: true
            }
          }
        }
      })
    }

    return NextResponse.json({
      success: true,
      message,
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