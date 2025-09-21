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
const updateCompanyReviewSchema = z.object({
  overallRating: z.number().min(1).max(5).optional(),
  title: z.string().optional(),
  comment: z.string().optional(),
  workEnvironment: z.number().min(1).max(5).optional(),
  benefits: z.number().min(1).max(5).optional(),
  management: z.number().min(1).max(5).optional(),
  careerGrowth: z.number().min(1).max(5).optional(),
  workLifeBalance: z.number().min(1).max(5).optional(),
  compensation: z.number().min(1).max(5).optional(),
  culture: z.number().min(1).max(5).optional(),
  pros: z.string().optional(),
  cons: z.string().optional(),
  advice: z.string().optional(),
  jobTitle: z.string().optional(),
  department: z.string().optional(),
  workDuration: z.string().optional(),
  employmentType: z.enum(['FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERNSHIP', 'FREELANCE', 'TEMPORARY']).optional(),
});

// GET - Buscar avaliação específica
export async function GET(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  try {
    const reviewId = id;

    const review = await prisma.companyReview.findUnique({
      where: { id: reviewId },
      include: {
        company: {
          select: {
            name: true,
            logo: true,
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

      const candidate = await prisma.candidate.findUnique({
        where: { userId: session.user.id }
      });

      if (!candidate || candidate.id !== review.candidateId) {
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
    const validatedData = updateCompanyReviewSchema.parse(body);

    // Verificar se a avaliação existe e pertence ao usuário
    const candidate = await prisma.candidate.findUnique({
      where: { userId: session.user.id }
    });

    if (!candidate) {
      return NextResponse.json(
        { error: 'Apenas candidatos podem atualizar avaliações' },
        { status: 403 }
      );
    }

    const existingReview = await prisma.companyReview.findUnique({
      where: { id: reviewId }
    });

    if (!existingReview) {
      return NextResponse.json(
        { error: 'Avaliação não encontrada' },
        { status: 404 }
      );
    }

    if (existingReview.candidateId !== candidate.id) {
      return NextResponse.json(
        { error: 'Você só pode atualizar suas próprias avaliações' },
        { status: 403 }
      );
    }

    // Atualizar a avaliação
    const updatedReview = await prisma.companyReview.update({
      where: { id: reviewId },
      data: validatedData,
      include: {
        company: {
          select: {
            name: true,
            logo: true
          }
        }
      }
    });

    // Atualizar estatísticas da empresa se o rating mudou
    if (validatedData.overallRating && validatedData.overallRating !== existingReview.overallRating) {
      await updateCompanyRating(existingReview.companyId);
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
    const candidate = await prisma.candidate.findUnique({
      where: { userId: session.user.id }
    });

    if (!candidate) {
      return NextResponse.json(
        { error: 'Apenas candidatos podem deletar avaliações' },
        { status: 403 }
      );
    }

    const existingReview = await prisma.companyReview.findUnique({
      where: { id: reviewId }
    });

    if (!existingReview) {
      return NextResponse.json(
        { error: 'Avaliação não encontrada' },
        { status: 404 }
      );
    }

    if (existingReview.candidateId !== candidate.id) {
      return NextResponse.json(
        { error: 'Você só pode deletar suas próprias avaliações' },
        { status: 403 }
      );
    }

    // Deletar a avaliação
    await prisma.companyReview.delete({
      where: { id: reviewId }
    });

    // Atualizar estatísticas da empresa
    await updateCompanyRating(existingReview.companyId);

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

// Função auxiliar para atualizar rating da empresa
async function updateCompanyRating(companyId: string) {
  const reviews = await prisma.companyReview.findMany({
    where: {
      companyId,
      isPublic: true,
      isModerated: false
    },
    select: {
      overallRating: true
    }
  });

  if (reviews.length > 0) {
    const averageRating = reviews.reduce((sum, review) => sum + review.overallRating, 0) / reviews.length;
    
    await prisma.company.update({
      where: { id: companyId },
      data: {
        rating: Math.round(averageRating * 10) / 10,
        totalRatings: reviews.length
      }
    });
  } else {
    // Se não há avaliações, resetar rating
    await prisma.company.update({
      where: { id: companyId },
      data: {
        rating: 0,
        totalRatings: 0
      }
    });
  }
}