import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

interface RouteParams {
  params: Promise<{
    id: string;
  }>;
}

// Schema para atualizar review
const updateCandidateReviewSchema = z.object({
  overallRating: z.number().min(1).max(5).optional(),
  title: z.string().optional(),
  comment: z.string().optional(),
  technicalSkills: z.number().min(1).max(5).optional(),
  communication: z.number().min(1).max(5).optional(),
  teamwork: z.number().min(1).max(5).optional(),
  punctuality: z.number().min(1).max(5).optional(),
  workQuality: z.number().min(1).max(5).optional(),
  problemSolving: z.number().min(1).max(5).optional(),
  adaptability: z.number().min(1).max(5).optional(),
  leadership: z.number().min(1).max(5).optional(),
  strengths: z.string().optional(),
  areasForImprovement: z.string().optional(),
  recommendations: z.string().optional(),
  position: z.string().optional(),
  project: z.string().optional(),
  workDuration: z.string().optional(),
  wouldHireAgain: z.boolean().optional(),
  wouldRecommend: z.boolean().optional(),
});

// GET - Buscar avaliação específica
export async function GET(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  try {
    const reviewId = id;

    const review = await prisma.candidateReview.findUnique({
      where: { id: reviewId },
      include: {
        candidate: {
          select: {
            user: {
              select: {
                name: true,
                avatar: true
              }
            },
            city: true,
            state: true
          }
        },
        helpfulVotesList: {
          select: {
            userId: true,
            isHelpful: true
          }
        },
        reports: {
          select: {
            reason: true,
            status: true
          }
        }
      }
    });

    if (!review) {
      return NextResponse.json(
        { error: 'Avaliação não encontrada' },
        { status: 404 }
      );
    }

    // Verificar se a avaliação é pública ou se o usuário tem permissão para vê-la
    if (!review.isPublic) {
      const session = await getServerSession(authOptions);
      
      if (!session?.user?.id) {
        return NextResponse.json(
          { error: 'Avaliação não disponível' },
          { status: 403 }
        );
      }

      const company = await prisma.company.findUnique({
        where: { userId: session.user.id }
      });

      if (!company || company.id !== review.companyId) {
        return NextResponse.json(
          { error: 'Avaliação não disponível' },
          { status: 403 }
        );
      }
    }

    return NextResponse.json({ review });

  } catch (error) {
    console.error('Erro ao buscar avaliação:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

// PUT - Atualizar avaliação
export async function PUT(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Não autorizado' },
        { status: 401 }
      );
    }

    const reviewId = id;
    const body = await request.json();
    const validatedData = updateCandidateReviewSchema.parse(body);

    // Verificar se a avaliação existe e pertence ao usuário
    const company = await prisma.company.findUnique({
      where: { userId: session.user.id }
    });

    if (!company) {
      return NextResponse.json(
        { error: 'Apenas empresas podem atualizar avaliações' },
        { status: 403 }
      );
    }

    const existingReview = await prisma.candidateReview.findUnique({
      where: { id: reviewId }
    });

    if (!existingReview) {
      return NextResponse.json(
        { error: 'Avaliação não encontrada' },
        { status: 404 }
      );
    }

    if (existingReview.companyId !== company.id) {
      return NextResponse.json(
        { error: 'Você só pode atualizar suas próprias avaliações' },
        { status: 403 }
      );
    }

    // Atualizar a avaliação
    const updatedReview = await prisma.candidateReview.update({
      where: { id: reviewId },
      data: validatedData,
      include: {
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
      }
    });

    // Atualizar estatísticas do candidato se o rating mudou
    if (validatedData.overallRating && validatedData.overallRating !== existingReview.overallRating) {
      await updateCandidateRating(existingReview.candidateId);
    }

    return NextResponse.json({
      message: 'Avaliação atualizada com sucesso',
      review: updatedReview
    });

  } catch (error) {
    console.error('Erro ao atualizar avaliação:', error);
    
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

// DELETE - Deletar avaliação
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Não autorizado' },
        { status: 401 }
      );
    }

    const reviewId = id;

    // Verificar se a avaliação existe e pertence ao usuário
    const company = await prisma.company.findUnique({
      where: { userId: session.user.id }
    });

    if (!company) {
      return NextResponse.json(
        { error: 'Apenas empresas podem deletar avaliações' },
        { status: 403 }
      );
    }

    const existingReview = await prisma.candidateReview.findUnique({
      where: { id: reviewId }
    });

    if (!existingReview) {
      return NextResponse.json(
        { error: 'Avaliação não encontrada' },
        { status: 404 }
      );
    }

    if (existingReview.companyId !== company.id) {
      return NextResponse.json(
        { error: 'Você só pode deletar suas próprias avaliações' },
        { status: 403 }
      );
    }

    // Deletar a avaliação
    await prisma.candidateReview.delete({
      where: { id: reviewId }
    });

    // Atualizar estatísticas do candidato
    await updateCandidateRating(existingReview.candidateId);

    return NextResponse.json({
      message: 'Avaliação deletada com sucesso'
    });

  } catch (error) {
    console.error('Erro ao deletar avaliação:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

// Função auxiliar para atualizar rating do candidato
async function updateCandidateRating(candidateId: string) {
  const reviews = await prisma.candidateReview.findMany({
    where: {
      candidateId,
      isPublic: true,
      isModerated: false
    },
    select: {
      overallRating: true
    }
  });

  if (reviews.length > 0) {
    const averageRating = reviews.reduce((sum, review) => sum + review.overallRating, 0) / reviews.length;
    
    await prisma.candidate.update({
      where: { id: candidateId },
      data: {
        rating: Math.round(averageRating * 10) / 10,
        totalRatings: reviews.length
      }
    });
  } else {
    // Se não há avaliações, resetar rating
    await prisma.candidate.update({
      where: { id: candidateId },
      data: {
        rating: 0,
        totalRatings: 0
      }
    });
  }
}