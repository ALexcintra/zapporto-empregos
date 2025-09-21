import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET - Estatísticas gerais do sistema
export async function GET() {
  try {
    const [
      totalUsers,
      totalCandidates, 
      totalCompanies,
      totalJobs,
      totalApplications,
      activeJobs,
      pendingCompanies,
      recentUsers,
      monthlyStats
    ] = await Promise.all([
      // Total de usuários
      prisma.user.count(),
      
      // Total de candidatos
      prisma.candidate.count(),
      
      // Total de empresas
      prisma.company.count(),
      
      // Total de vagas
      prisma.job.count(),
      
      // Total de candidaturas
      prisma.application.count(),
      
      // Vagas ativas
      prisma.job.count({
        where: { isActive: true }
      }),
      
      // Empresas não verificadas
      prisma.company.count({
        where: { 
          isVerified: false
        }
      }),
      
      // Usuários recentes (últimos 7 dias)
      prisma.user.count({
        where: {
          createdAt: {
            gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
          }
        }
      }),
      
      // Estatísticas do mês atual
      prisma.user.count({
        where: {
          createdAt: {
            gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
          }
        }
      })
    ])

    // Calcular taxa de crescimento (simulada por enquanto)
    const growthRate = monthlyStats > 0 ? ((recentUsers / monthlyStats) * 100).toFixed(1) : 0

    return NextResponse.json({
      success: true,
      data: {
        totalUsers,
        totalCandidates,
        totalCompanies,
        totalJobs,
        totalApplications,
        activeJobs,
        pendingCompanies,
        recentUsers,
        monthlyStats,
        growthRate: parseFloat(growthRate.toString()),
        // Dados adicionais para o dashboard
        activeUsers: recentUsers,
        verifiedCompanies: 0, // Por enquanto 0, implementar depois
        jobsThisMonth: monthlyStats,
        applicationRate: totalUsers > 0 ? ((totalApplications / totalUsers) * 100) : 0,
        // Estrutura de crescimento esperada pelo frontend
        growthStats: {
          users: parseFloat(growthRate.toString()),
          companies: 0, // Implementar cálculo real depois
          jobs: 0, // Implementar cálculo real depois
          applications: 0 // Implementar cálculo real depois
        },
        metrics: {
          userGrowth: growthRate,
          jobsPerCompany: totalCompanies > 0 ? (totalJobs / totalCompanies).toFixed(1) : 0,
          applicationsPerJob: totalJobs > 0 ? (totalApplications / totalJobs).toFixed(1) : 0,
          conversionRate: totalUsers > 0 ? ((totalApplications / totalUsers) * 100).toFixed(1) : 0
        }
      }
    })

  } catch (error) {
    console.error('Erro ao buscar estatísticas admin:', error)
    return NextResponse.json(
      { success: false, error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}