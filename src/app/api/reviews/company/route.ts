import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

// Schema de validação para criar review de empresa
const createCompanyReviewSchema = z.object({
  companyId: z.string().cuid(),
  overallRating: z.number().min(1).max(5),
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

// POST - Criar avaliação de empresa
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Não autorizado' },
        { status: 401 }
      );
    }

    // Verificar se o usuário é um candidato
    const candidate = await prisma.candidate.findUnique({
      where: { userId: session.user.id }
    });

    if (!candidate) {
      return NextResponse.json(
        { error: 'Apenas candidatos podem avaliar empresas' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const validatedData = createCompanyReviewSchema.parse(body);

    // Verificar se a empresa existe
    const company = await prisma.company.findUnique({
      where: { id: validatedData.companyId }
    });

    if (!company) {
      return NextResponse.json(
        { error: 'Empresa não encontrada' },
        { status: 404 }
      );
    }

    // Verificar se o candidato já avaliou esta empresa
    const existingReview = await prisma.companyReview.findUnique({
      where: {
        companyId_candidateId: {
          companyId: validatedData.companyId,
          candidateId: candidate.id
        }
      }
    });

    if (existingReview) {
      return NextResponse.json(
        { error: 'Você já avaliou esta empresa' },
        { status: 409 }
      );
    }

    // Criar a avaliação
    const review = await prisma.companyReview.create({
      data: {
        ...validatedData,
        candidateId: candidate.id,
      },
      include: {
        company: {
          select: {
            name: true,
            logo: true
          }
        }
      }
    });

    // Atualizar estatísticas da empresa
    await updateCompanyRating(validatedData.companyId);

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

// GET - Buscar avaliações de empresas
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const companyId = searchParams.get('companyId');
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

    if (companyId) {
      where.companyId = companyId;
    }

    if (minRating || maxRating) {
      where.overallRating = {};
      if (minRating) where.overallRating.gte = parseInt(minRating);
      if (maxRating) where.overallRating.lte = parseInt(maxRating);
    }

    // Buscar avaliações
    const [reviews, total] = await Promise.all([
      prisma.companyReview.findMany({
        where,
        include: {
          company: {
            select: {
              name: true,
              logo: true,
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
      prisma.companyReview.count({ where })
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
        rating: Math.round(averageRating * 10) / 10, // Arredondar para 1 casa decimal
        totalRatings: reviews.length
      }
    });
  }
}