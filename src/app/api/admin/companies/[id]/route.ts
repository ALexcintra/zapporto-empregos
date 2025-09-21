import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

interface RouteParams {
  params: Promise<{
    id: string
  }>
}

// GET - Buscar empresa específica
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params

    const company = await prisma.company.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            createdAt: true,
            lastLogin: true
          }
        },
        jobs: {
          select: {
            id: true,
            title: true,
            isActive: true,
            createdAt: true
          },
          take: 10,
          orderBy: { createdAt: 'desc' }
        },
        ratings: {
          select: {
            rating: true,
            comment: true,
            createdAt: true
          },
          take: 5,
          orderBy: { createdAt: 'desc' }
        }
      }
    })

    if (!company) {
      return NextResponse.json(
        { success: false, error: 'Empresa não encontrada' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: company
    })

  } catch (error) {
    console.error('Erro ao buscar empresa:', error)
    return NextResponse.json(
      { success: false, error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

// PATCH - Atualizar status da empresa
export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params
    const { action } = await request.json()

    const company = await prisma.company.findUnique({
      where: { id },
      include: {
        user: true
      }
    })

    if (!company) {
      return NextResponse.json(
        { success: false, error: 'Empresa não encontrada' },
        { status: 404 }
      )
    }

    let updatedCompany
    let message = ''

    switch (action) {
      case 'verify':
        updatedCompany = await prisma.company.update({
          where: { id },
          data: { isVerified: true }
        })
        message = 'Empresa verificada com sucesso'
        break

      case 'unverify':
        updatedCompany = await prisma.company.update({
          where: { id },
          data: { isVerified: false }
        })
        message = 'Verificação da empresa removida'
        break

      case 'block':
        // Bloquear empresa (desativar perfil público)
        updatedCompany = await prisma.company.update({
          where: { id },
          data: { isPublic: false }
        })
        message = 'Empresa bloqueada com sucesso'
        break

      case 'unblock':
        updatedCompany = await prisma.company.update({
          where: { id },
          data: { isPublic: true }
        })
        message = 'Bloqueio da empresa removido'
        break

      case 'delete':
        // Deletar empresa e usuário associado
        await prisma.user.delete({
          where: { id: company.userId }
        })
        message = 'Empresa deletada com sucesso'
        break

      default:
        return NextResponse.json(
          { success: false, error: 'Ação inválida' },
          { status: 400 }
        )
    }

    if (action !== 'delete') {
      updatedCompany = await prisma.company.findUnique({
        where: { id },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              createdAt: true,
              lastLogin: true
            }
          }
        }
      })
    }

    return NextResponse.json({
      success: true,
      message,
      data: updatedCompany
    })

  } catch (error) {
    console.error('Erro ao atualizar empresa:', error)
    return NextResponse.json(
      { success: false, error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}