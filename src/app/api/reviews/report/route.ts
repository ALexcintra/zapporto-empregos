import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

// Schema de validação para denúncia
const reportReviewSchema = z.object({
  reviewType: z.enum(['company', 'candidate']),
  reviewId: z.string().cuid(),
  reason: z.enum([
    'INAPPROPRIATE_CONTENT',
    'FAKE_REVIEW',
    'SPAM',
    'HARASSMENT',
    'DISCRIMINATION',
    'PRIVACY_VIOLATION',
    'OTHER'
  ]),
  details: z.string().optional(),
});

// POST - Denunciar uma avaliação
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Não autorizado' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { reviewType, reviewId, reason, details } = reportReviewSchema.parse(body);

    // Verificar se a avaliação existe
    let review;
    if (reviewType === 'company') {
      review = await prisma.companyReview.findUnique({
        where: { id: reviewId }
      });
    } else {
      review = await prisma.candidateReview.findUnique({
        where: { id: reviewId }
      });
    }

    if (!review) {
      return NextResponse.json(
        { error: 'Avaliação não encontrada' },
        { status: 404 }
      );
    }

    // Verificar se o usuário já denunciou esta avaliação
    const existingReport = await prisma.reviewReport.findFirst({
      where: {
        userId: session.user.id,
        ...(reviewType === 'company' 
          ? { companyReviewId: reviewId }
          : { candidateReviewId: reviewId }
        )
      }
    });

    if (existingReport) {
      return NextResponse.json(
        { error: 'Você já denunciou esta avaliação' },
        { status: 409 }
      );
    }

    // Criar a denúncia
    const report = await prisma.reviewReport.create({
      data: {
        userId: session.user.id,
        reason,
        details,
        ...(reviewType === 'company' 
          ? { companyReviewId: reviewId }
          : { candidateReviewId: reviewId }
        )
      }
    });

    // Atualizar contador de denúncias na avaliação
    await updateReportCount(reviewType, reviewId);

    // Se houver muitas denúncias, marcar para moderação
    const reportCount = await prisma.reviewReport.count({
      where: {
        ...(reviewType === 'company' 
          ? { companyReviewId: reviewId }
          : { candidateReviewId: reviewId }
        ),
        status: 'PENDING'
      }
    });

    // Se houver 3 ou mais denúncias, marcar para moderação
    if (reportCount >= 3) {
      if (reviewType === 'company') {
        await prisma.companyReview.update({
          where: { id: reviewId },
          data: { 
            isModerated: true,
            moderationNotes: 'Marcado para moderação devido a múltiplas denúncias'
          }
        });
      } else {
        await prisma.candidateReview.update({
          where: { id: reviewId },
          data: { 
            isModerated: true,
            moderationNotes: 'Marcado para moderação devido a múltiplas denúncias'
          }
        });
      }
    }

    return NextResponse.json({
      message: 'Denúncia registrada com sucesso',
      report: {
        id: report.id,
        reason: report.reason,
        status: report.status
      }
    });

  } catch (error) {
    console.error('Erro ao registrar denúncia:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

// GET - Buscar denúncias (apenas para admins)
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Não autorizado' },
        { status: 401 }
      );
    }

    // Verificar se o usuário é admin
    const user = await prisma.user.findUnique({
      where: { id: session.user.id }
    });

    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Acesso negado' },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const skip = (page - 1) * limit;

    const where: any = {};
    if (status) {
      where.status = status;
    }

    const [reports, total] = await Promise.all([
      prisma.reviewReport.findMany({
        where,
        include: {
          companyReview: {
            select: {
              id: true,
              title: true,
              comment: true,
              overallRating: true,
              company: {
                select: {
                  name: true
                }
              }
            }
          },
          candidateReview: {
            select: {
              id: true,
              title: true,
              comment: true,
              overallRating: true,
              candidate: {
                select: {
                  user: {
                    select: {
                      name: true
                    }
                  }
                }
              }
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        },
        skip,
        take: limit
      }),
      prisma.reviewReport.count({ where })
    ]);

    return NextResponse.json({
      reports,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Erro ao buscar denúncias:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

// Função auxiliar para atualizar contador de denúncias
async function updateReportCount(reviewType: 'company' | 'candidate', reviewId: string) {
  const reportCount = await prisma.reviewReport.count({
    where: {
      ...(reviewType === 'company' 
        ? { companyReviewId: reviewId }
        : { candidateReviewId: reviewId }
      )
    }
  });

  if (reviewType === 'company') {
    await prisma.companyReview.update({
      where: { id: reviewId },
      data: { reportCount }
    });
  } else {
    await prisma.candidateReview.update({
      where: { id: reviewId },
      data: { reportCount }
    });
  }
}