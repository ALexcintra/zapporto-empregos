import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

// GET - Verificar se candidato já se candidatou a uma vaga
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json(
        { hasApplied: false }
      )
    }

    if (session.user.role !== 'CANDIDATE') {
      return NextResponse.json(
        { hasApplied: false }
      )
    }

    const { id: jobId } = await params

    if (!jobId) {
      return NextResponse.json(
        { error: 'ID da vaga é obrigatório' },
        { status: 400 }
      )
    }

    // Buscar candidato
    const candidate = await prisma.candidate.findUnique({
      where: { userId: session.user.id }
    })

    if (!candidate) {
      return NextResponse.json(
        { hasApplied: false }
      )
    }

    // Verificar se já se candidatou
    const existingApplication = await prisma.jobApplication.findUnique({
      where: {
        candidateId_jobId: {
          candidateId: candidate.id,
          jobId: jobId
        }
      }
    })

    return NextResponse.json({
      hasApplied: !!existingApplication,
      applicationId: existingApplication?.id || null,
      status: existingApplication?.status || null,
      appliedAt: existingApplication?.appliedAt?.toISOString() || null
    })

  } catch (error) {
    console.error('Erro ao verificar candidatura:', error)
    return NextResponse.json(
      { hasApplied: false }
    )
  }
}