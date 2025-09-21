import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

// GET - Verificar se vaga está salva
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json(
        { isSaved: false }
      )
    }

    if (session.user.role !== 'CANDIDATE') {
      return NextResponse.json(
        { isSaved: false }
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
        { isSaved: false }
      )
    }

    // Verificar se vaga está salva
    const savedJob = await prisma.savedJob.findUnique({
      where: {
        candidateId_jobId: {
          candidateId: candidate.id,
          jobId: jobId
        }
      }
    })

    return NextResponse.json({
      isSaved: !!savedJob,
      savedAt: savedJob?.savedAt?.toISOString() || null
    })

  } catch (error) {
    console.error('Erro ao verificar vaga salva:', error)
    return NextResponse.json(
      { isSaved: false }
    )
  }
}