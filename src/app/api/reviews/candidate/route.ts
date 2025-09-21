import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

// Schema de validação para criar review de candidato
const createCandidateReviewSchema = z.object({
  candidateId: z.string().cuid(),
  overallRating: z.number().min(1).max(5),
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

// POST - Criar avaliação de candidato
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Não autorizado' },
        { status: 401 }
      );
    }

    // Verificar se o usuário é uma empresa
    const company = await prisma.company.findUnique({
      where: { userId: session.user.id }
    });

    if (!company) {
      return NextResponse.json(
        { error: 'Apenas empresas podem avaliar candidatos' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const validatedData = createCandidateReviewSchema.parse(body);

    // Verificar se o candidato existe
    const candidate = await prisma.candidate.findUnique({
      where: { id: validatedData.candidateId }
    });

    if (!candidate) {
      return NextResponse.json(
        { error: 'Candidato não encontrado' },
        { status: 404 }
      );
    }

    // Verificar se a empresa já avaliou este candidato
    const existingReview = await prisma.candidateReview.findUnique({
      where: {
        candidateId_companyId: {
          candidateId: validatedData.candidateId,
          companyId: company.id
        }
      }
    });

    if (existingReview) {
      return NextResponse.json(
        { error: 'Você já avaliou este candidato' },
        { status: 409 }
      );
    }

    // Verificar se houve interação prévia (candidatura ou convite)
    const hasInteraction = await checkPreviousInteraction(company.id, validatedData.candidateId);
    
    if (!hasInteraction) {
      return NextResponse.json(
        { error: 'Você só pode avaliar candidatos com quem teve interação prévia' },
        { status: 403 }
      );
    }

    // Criar a avaliação
    const review = await prisma.candidateReview.create({
      data: {
        ...validatedData,
        companyId: company.id,
      },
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

    // Atualizar estatísticas do candidato
    await updateCandidateRating(validatedData.candidateId);

    return NextResponse.json({
      message: 'Avaliação criada com sucesso',
      review
    });

  } catch (error) {
    console.error('Erro ao criar avaliação:', error);
    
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

// GET - Buscar avaliações de candidatos
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const candidateId = searchParams.get('candidateId');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const order = searchParams.get('order') || 'desc';
    const minRating = searchParams.get('minRating');
    const maxRating = searchParams.get('maxRating');

    const skip = (page - 1) * limit;

    // Construir filtros
    const where: any = {
      isPublic: true,
      isModerated: false
    };

    if (candidateId) {
      where.candidateId = candidateId;
    }

    if (minRating || maxRating) {
      where.overallRating = {};
      if (minRating) where.overallRating.gte = parseInt(minRating);
      if (maxRating) where.overallRating.lte = parseInt(maxRating);
    }

    // Buscar avaliações
    const [reviews, total] = await Promise.all([
      prisma.candidateReview.findMany({
        where,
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
          }
        },
        orderBy: {
          [sortBy]: order
        },
        skip,
        take: limit
      }),
      prisma.candidateReview.count({ where })
    ]);

    return NextResponse.json({
      reviews,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Erro ao buscar avaliações:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

// Função auxiliar para verificar interação prévia
async function checkPreviousInteraction(companyId: string, candidateId: string): Promise<boolean> {
  // Verificar se houve candidatura
  const application = await prisma.application.findFirst({
    where: {
      candidateId,
      job: {
        companyId
      }
    }
  });

  if (application) return true;

  // Verificar se houve convite
  const invite = await prisma.jobInvite.findFirst({
    where: {
      candidateId,
      companyId
    }
  });

  if (invite) return true;

  return false;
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
        rating: Math.round(averageRating * 10) / 10, // Arredondar para 1 casa decimal
        totalRatings: reviews.length
      }
    });
  }
}