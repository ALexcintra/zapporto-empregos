import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

// Schema de validação para voto útil
const helpfulVoteSchema = z.object({
  reviewType: z.enum(['company', 'candidate']),
  reviewId: z.string().cuid(),
  isHelpful: z.boolean(),
});

// POST - Votar se uma avaliação é útil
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
    const { reviewType, reviewId, isHelpful } = helpfulVoteSchema.parse(body);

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

    // Verificar se o usuário já votou nesta avaliação
    const existingVote = await prisma.reviewHelpfulVote.findFirst({
      where: {
        userId: session.user.id,
        ...(reviewType === 'company' 
          ? { companyReviewId: reviewId }
          : { candidateReviewId: reviewId }
        )
      }
    });

    let vote;
    if (existingVote) {
      // Atualizar voto existente
      vote = await prisma.reviewHelpfulVote.update({
        where: { id: existingVote.id },
        data: { isHelpful }
      });
    } else {
      // Criar novo voto
      vote = await prisma.reviewHelpfulVote.create({
        data: {
          userId: session.user.id,
          isHelpful,
          ...(reviewType === 'company' 
            ? { companyReviewId: reviewId }
            : { candidateReviewId: reviewId }
          )
        }
      });
    }

    // Atualizar contador de votos úteis na avaliação
    await updateHelpfulVotesCount(reviewType, reviewId);

    return NextResponse.json({
      message: 'Voto registrado com sucesso',
      vote
    });

  } catch (error) {
    console.error('Erro ao registrar voto:', error);
    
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

// DELETE - Remover voto
export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Não autorizado' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const reviewType = searchParams.get('reviewType') as 'company' | 'candidate';
    const reviewId = searchParams.get('reviewId');

    if (!reviewType || !reviewId) {
      return NextResponse.json(
        { error: 'Parâmetros obrigatórios: reviewType e reviewId' },
        { status: 400 }
      );
    }

    // Encontrar e deletar o voto
    const vote = await prisma.reviewHelpfulVote.findFirst({
      where: {
        userId: session.user.id,
        ...(reviewType === 'company' 
          ? { companyReviewId: reviewId }
          : { candidateReviewId: reviewId }
        )
      }
    });

    if (!vote) {
      return NextResponse.json(
        { error: 'Voto não encontrado' },
        { status: 404 }
      );
    }

    await prisma.reviewHelpfulVote.delete({
      where: { id: vote.id }
    });

    // Atualizar contador de votos úteis na avaliação
    await updateHelpfulVotesCount(reviewType, reviewId);

    return NextResponse.json({
      message: 'Voto removido com sucesso'
    });

  } catch (error) {
    console.error('Erro ao remover voto:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

// Função auxiliar para atualizar contador de votos úteis
async function updateHelpfulVotesCount(reviewType: 'company' | 'candidate', reviewId: string) {
  const helpfulVotes = await prisma.reviewHelpfulVote.count({
    where: {
      isHelpful: true,
      ...(reviewType === 'company' 
        ? { companyReviewId: reviewId }
        : { candidateReviewId: reviewId }
      )
    }
  });

  if (reviewType === 'company') {
    await prisma.companyReview.update({
      where: { id: reviewId },
      data: { helpfulVotes }
    });
  } else {
    await prisma.candidateReview.update({
      where: { id: reviewId },
      data: { helpfulVotes }
    });
  }
}