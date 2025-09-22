import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET - Buscar estatísticas reais da plataforma
export async function GET(request: NextRequest) {
  try {
    // Buscar estatísticas em paralelo para melhor performance
    const [activeJobs, totalCompanies, totalCandidates, verifiedCompanies] = await Promise.all([
      // Vagas ativas
      prisma.job.count({
        where: {
          isActive: true,
          OR: [
            { expiresAt: null },
            { expiresAt: { gt: new Date() } }
          ]
        }
      }),
      
      // Total de empresas
      prisma.company.count({
        where: {
          isActive: true
        }
      }),
      
      // Total de candidatos
      prisma.candidate.count(),
      
      // Empresas verificadas (para calcular taxa de confiança)
      prisma.company.count({
        where: {
          isActive: true,
          isVerified: true
        }
      })
    ])

    // Calcular taxa de confiança baseada em empresas verificadas
    const trustRate = totalCompanies > 0 ? Math.round((verifiedCompanies / totalCompanies) * 100) : 0

    // Buscar algumas estatísticas adicionais
    const [totalApplications, recentActivity] = await Promise.all([
      // Total de candidaturas
      prisma.application.count(),
      
      // Atividade recente (últimos 7 dias)
      prisma.user.count({
        where: {
          createdAt: {
            gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
          }
        }
      })
    ])

    const stats = {
      activeJobs,
      totalCompanies,
      totalCandidates,
      trustRate,
      totalApplications,
      recentActivity,
      lastUpdated: new Date().toISOString()
    }

    return NextResponse.json({
      success: true,
      data: stats
    })

  } catch (error) {
    console.error('Erro ao buscar estatísticas:', error)
    
    // Retornar dados padrão em caso de erro
    return NextResponse.json({
      success: false,
      data: {
        activeJobs: 0,
        totalCompanies: 0,
        totalCandidates: 0,
        trustRate: 0,
        totalApplications: 0,
        recentActivity: 0,
        lastUpdated: new Date().toISOString()
      },
      error: 'Erro interno do servidor'
    }, { status: 500 })
  }
}