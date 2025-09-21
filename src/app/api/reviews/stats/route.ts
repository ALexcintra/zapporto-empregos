import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET - Buscar estatísticas e rankings
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type'); // 'companies' | 'candidates' | 'overview'
    const limit = parseInt(searchParams.get('limit') || '10');
    const city = searchParams.get('city');
    const state = searchParams.get('state');

    switch (type) {
      case 'companies':
        return await getCompanyStats(limit, city, state);
      case 'candidates':
        return await getCandidateStats(limit, city, state);
      case 'overview':
        return await getOverviewStats();
      default:
        return NextResponse.json(
          { error: 'Tipo de estatística inválido. Use: companies, candidates ou overview' },
          { status: 400 }
        );
    }

  } catch (error) {
    console.error('Erro ao buscar estatísticas:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

// Estatísticas de empresas
async function getCompanyStats(limit: number, city?: string | null, state?: string | null) {
  const where: any = {
    isActive: true,
    isPublic: true,
    totalRatings: {
      gt: 0
    }
  };

  if (city) where.city = city;
  if (state) where.state = state;

  // Top empresas por rating
  const topCompanies = await prisma.company.findMany({
    where,
    select: {
      id: true,
      name: true,
      logo: true,
      city: true,
      state: true,
      rating: true,
      totalRatings: true,
      industry: true,
      size: true,
      reviews: {
        where: {
          isPublic: true,
          isModerated: false
        },
        select: {
          overallRating: true,
          workEnvironment: true,
          benefits: true,
          management: true,
          careerGrowth: true,
          workLifeBalance: true,
          compensation: true,
          culture: true,
          createdAt: true
        },
        orderBy: {
          createdAt: 'desc'
        },
        take: 5
      }
    },
    orderBy: [
      { rating: 'desc' },
      { totalRatings: 'desc' }
    ],
    take: limit
  });

  // Estatísticas por categoria
  const categoryStats = await prisma.companyReview.groupBy({
    by: ['companyId'],
    where: {
      isPublic: true,
      isModerated: false,
      company: where
    },
    _avg: {
      workEnvironment: true,
      benefits: true,
      management: true,
      careerGrowth: true,
      workLifeBalance: true,
      compensation: true,
      culture: true
    },
    _count: {
      id: true
    }
  });

  // Calcular médias gerais
  const overallAverages = {
    workEnvironment: 0,
    benefits: 0,
    management: 0,
    careerGrowth: 0,
    workLifeBalance: 0,
    compensation: 0,
    culture: 0
  };

  if (categoryStats.length > 0) {
    const totals = categoryStats.reduce((acc, stat) => {
      acc.workEnvironment += stat._avg.workEnvironment || 0;
      acc.benefits += stat._avg.benefits || 0;
      acc.management += stat._avg.management || 0;
      acc.careerGrowth += stat._avg.careerGrowth || 0;
      acc.workLifeBalance += stat._avg.workLifeBalance || 0;
      acc.compensation += stat._avg.compensation || 0;
      acc.culture += stat._avg.culture || 0;
      return acc;
    }, { ...overallAverages });

    Object.keys(overallAverages).forEach(key => {
      overallAverages[key as keyof typeof overallAverages] = 
        Math.round((totals[key as keyof typeof totals] / categoryStats.length) * 10) / 10;
    });
  }

  return NextResponse.json({
    topCompanies,
    categoryAverages: overallAverages,
    totalCompaniesWithReviews: categoryStats.length
  });
}

// Estatísticas de candidatos
async function getCandidateStats(limit: number, city?: string | null, state?: string | null) {
  const where: any = {
    isPublic: true,
    totalRatings: {
      gt: 0
    }
  };

  if (city) where.city = city;
  if (state) where.state = state;

  // Top candidatos por rating
  const topCandidates = await prisma.candidate.findMany({
    where,
    select: {
      id: true,
      user: {
        select: {
          name: true,
          avatar: true
        }
      },
      city: true,
      state: true,
      rating: true,
      totalRatings: true,
      skills: true,
      receivedReviews: {
        where: {
          isPublic: true,
          isModerated: false
        },
        select: {
          overallRating: true,
          technicalSkills: true,
          communication: true,
          teamwork: true,
          punctuality: true,
          workQuality: true,
          problemSolving: true,
          adaptability: true,
          leadership: true,
          wouldHireAgain: true,
          wouldRecommend: true,
          createdAt: true
        },
        orderBy: {
          createdAt: 'desc'
        },
        take: 5
      }
    },
    orderBy: [
      { rating: 'desc' },
      { totalRatings: 'desc' }
    ],
    take: limit
  });

  // Estatísticas por habilidade
  const skillStats = await prisma.candidateReview.groupBy({
    by: ['candidateId'],
    where: {
      isPublic: true,
      isModerated: false,
      candidate: where
    },
    _avg: {
      technicalSkills: true,
      communication: true,
      teamwork: true,
      punctuality: true,
      workQuality: true,
      problemSolving: true,
      adaptability: true,
      leadership: true
    },
    _count: {
      id: true
    }
  });

  // Calcular médias gerais
  const overallAverages = {
    technicalSkills: 0,
    communication: 0,
    teamwork: 0,
    punctuality: 0,
    workQuality: 0,
    problemSolving: 0,
    adaptability: 0,
    leadership: 0
  };

  if (skillStats.length > 0) {
    const totals = skillStats.reduce((acc, stat) => {
      acc.technicalSkills += stat._avg.technicalSkills || 0;
      acc.communication += stat._avg.communication || 0;
      acc.teamwork += stat._avg.teamwork || 0;
      acc.punctuality += stat._avg.punctuality || 0;
      acc.workQuality += stat._avg.workQuality || 0;
      acc.problemSolving += stat._avg.problemSolving || 0;
      acc.adaptability += stat._avg.adaptability || 0;
      acc.leadership += stat._avg.leadership || 0;
      return acc;
    }, { ...overallAverages });

    Object.keys(overallAverages).forEach(key => {
      overallAverages[key as keyof typeof overallAverages] = 
        Math.round((totals[key as keyof typeof totals] / skillStats.length) * 10) / 10;
    });
  }

  // Estatísticas de recomendação
  const recommendationStats = await prisma.candidateReview.aggregate({
    where: {
      isPublic: true,
      isModerated: false,
      candidate: where,
      wouldHireAgain: { not: null },
      wouldRecommend: { not: null }
    },
    _count: {
      wouldHireAgain: true,
      wouldRecommend: true
    }
  });

  const wouldHireAgainCount = await prisma.candidateReview.count({
    where: {
      isPublic: true,
      isModerated: false,
      candidate: where,
      wouldHireAgain: true
    }
  });

  const wouldRecommendCount = await prisma.candidateReview.count({
    where: {
      isPublic: true,
      isModerated: false,
      candidate: where,
      wouldRecommend: true
    }
  });

  return NextResponse.json({
    topCandidates,
    skillAverages: overallAverages,
    recommendationStats: {
      wouldHireAgainPercentage: recommendationStats._count.wouldHireAgain > 0 
        ? Math.round((wouldHireAgainCount / recommendationStats._count.wouldHireAgain) * 100)
        : 0,
      wouldRecommendPercentage: recommendationStats._count.wouldRecommend > 0
        ? Math.round((wouldRecommendCount / recommendationStats._count.wouldRecommend) * 100)
        : 0
    },
    totalCandidatesWithReviews: skillStats.length
  });
}

// Estatísticas gerais
async function getOverviewStats() {
  const [companyReviewsCount, candidateReviewsCount, avgCompanyRating, avgCandidateRating] = await Promise.all([
    prisma.companyReview.count({
      where: {
        isPublic: true,
        isModerated: false
      }
    }),
    prisma.candidateReview.count({
      where: {
        isPublic: true,
        isModerated: false
      }
    }),
    prisma.companyReview.aggregate({
      where: {
        isPublic: true,
        isModerated: false
      },
      _avg: {
        overallRating: true
      }
    }),
    prisma.candidateReview.aggregate({
      where: {
        isPublic: true,
        isModerated: false
      },
      _avg: {
        overallRating: true
      }
    })
  ]);

  // Distribuição de ratings
  const companyRatingDistribution = await prisma.companyReview.groupBy({
    by: ['overallRating'],
    where: {
      isPublic: true,
      isModerated: false
    },
    _count: {
      id: true
    }
  });

  const candidateRatingDistribution = await prisma.candidateReview.groupBy({
    by: ['overallRating'],
    where: {
      isPublic: true,
      isModerated: false
    },
    _count: {
      id: true
    }
  });

  // Reviews recentes
  const recentCompanyReviews = await prisma.companyReview.findMany({
    where: {
      isPublic: true,
      isModerated: false
    },
    select: {
      id: true,
      overallRating: true,
      title: true,
      comment: true,
      createdAt: true,
      company: {
        select: {
          name: true,
          logo: true
        }
      }
    },
    orderBy: {
      createdAt: 'desc'
    },
    take: 5
  });

  const recentCandidateReviews = await prisma.candidateReview.findMany({
    where: {
      isPublic: true,
      isModerated: false
    },
    select: {
      id: true,
      overallRating: true,
      title: true,
      comment: true,
      createdAt: true,
      candidate: {
        select: {
          user: {
            select: {
              name: true,
              avatar: true
            }
          }
        }
      }
    },
    orderBy: {
      createdAt: 'desc'
    },
    take: 5
  });

  return NextResponse.json({
    overview: {
      totalCompanyReviews: companyReviewsCount,
      totalCandidateReviews: candidateReviewsCount,
      averageCompanyRating: Math.round((avgCompanyRating._avg.overallRating || 0) * 10) / 10,
      averageCandidateRating: Math.round((avgCandidateRating._avg.overallRating || 0) * 10) / 10
    },
    ratingDistribution: {
      companies: companyRatingDistribution,
      candidates: candidateRatingDistribution
    },
    recentReviews: {
      companies: recentCompanyReviews,
      candidates: recentCandidateReviews
    }
  });
}