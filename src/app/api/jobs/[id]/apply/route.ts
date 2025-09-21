import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { writeFile, mkdir } from 'fs/promises'
import { join } from 'path'
import { existsSync } from 'fs'

// Schema de validação manual para candidatura
interface ApplicationData {
  coverLetter?: string;
  resumeUrl?: string;
}

function validateApplicationData(data: any): ApplicationData {
  return {
    coverLetter: typeof data.coverLetter === 'string' ? data.coverLetter : undefined,
    resumeUrl: typeof data.resumeUrl === 'string' ? data.resumeUrl : undefined
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: jobId } = await params
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json(
        { error: 'Não autorizado. Faça login para se candidatar.' },
        { status: 401 }
      )
    }

    // Verificar se é um candidato
    if (session.user.role !== 'CANDIDATE') {
      return NextResponse.json(
        { error: 'Apenas candidatos podem se candidatar a vagas' },
        { status: 403 }
      )
    }

    // Buscar vaga
    const job = await prisma.job.findUnique({
      where: { id: jobId },
      include: {
        company: {
          select: {
            id: true,
            name: true,
            userId: true
          }
        }
      }
    })

    if (!job) {
      return NextResponse.json(
        { error: 'Vaga não encontrada' },
        { status: 404 }
      )
    }

    // Verificar se a vaga está ativa
    if (!job.isActive) {
      return NextResponse.json(
        { error: 'Esta vaga não está mais disponível' },
        { status: 400 }
      )
    }

    // Verificar se já não expirou
    if (job.expiresAt && job.expiresAt < new Date()) {
      return NextResponse.json(
        { error: 'Esta vaga já expirou' },
        { status: 400 }
      )
    }

    // Buscar candidato com dados do usuário
    const candidate = await prisma.candidate.findUnique({
      where: { userId: session.user.id },
      include: {
        user: {
          select: {
            name: true
          }
        }
      }
    })

    if (!candidate) {
      return NextResponse.json(
        { error: 'Perfil de candidato não encontrado. Complete seu cadastro primeiro.' },
        { status: 400 }
      )
    }

    // Verificar se já se candidatou
    const existingApplication = await prisma.application.findFirst({
      where: {
        candidateId: candidate.id,
        jobId: jobId
      }
    })

    if (existingApplication) {
      return NextResponse.json(
        { error: 'Você já se candidatou a esta vaga' },
        { status: 400 }
      )
    }

    // Verificar limite de candidaturas da vaga
    if (job.maxApplications) {
      const currentApplications = await prisma.application.count({
        where: { jobId: jobId }
      })

      if (currentApplications >= job.maxApplications) {
        return NextResponse.json(
          { error: 'Esta vaga atingiu o limite máximo de candidaturas' },
          { status: 400 }
        )
      }
    }

    // Processar FormData
    const formData = await request.formData()
    const coverLetter = formData.get('coverLetter') as string | null
    const resumeFile = formData.get('resume') as File | null
    
    let resumeUrl: string | undefined
    
    // Processar upload de currículo se fornecido
    if (resumeFile && resumeFile.size > 0) {
      try {
        // Validar arquivo
        const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
        if (!allowedTypes.includes(resumeFile.type)) {
          return NextResponse.json(
            { error: 'Tipo de arquivo não permitido. Use PDF, DOC ou DOCX.' },
            { status: 400 }
          )
        }
        
        if (resumeFile.size > 5 * 1024 * 1024) { // 5MB
          return NextResponse.json(
            { error: 'Arquivo muito grande. Máximo 5MB permitido.' },
            { status: 400 }
          )
        }
        
        // Criar diretório de uploads se não existir
        const uploadsDir = join(process.cwd(), 'public', 'uploads', 'resumes')
        if (!existsSync(uploadsDir)) {
          await mkdir(uploadsDir, { recursive: true })
        }
        
        // Gerar nome único para o arquivo
        const timestamp = Date.now()
        const fileExtension = resumeFile.name.split('.').pop()
        const fileName = `resume_${candidate.id}_${timestamp}.${fileExtension}`
        const filePath = join(uploadsDir, fileName)
        
        // Salvar arquivo
        const bytes = await resumeFile.arrayBuffer()
        const buffer = Buffer.from(bytes)
        await writeFile(filePath, buffer)
        
        resumeUrl = `/uploads/resumes/${fileName}`
        
      } catch (error) {
        console.error('Erro ao processar upload:', error)
        return NextResponse.json(
          { error: 'Erro ao processar arquivo. Tente novamente.' },
          { status: 500 }
        )
      }
    }
    
    // Validar dados
    const validatedData = validateApplicationData({
      coverLetter: coverLetter?.trim(),
      resumeUrl
    })

    // Criar candidatura
    const application = await prisma.application.create({
      data: {
        candidateId: candidate.id,
        jobId: jobId,
        coverLetter: validatedData.coverLetter,
        resumeUrl: validatedData.resumeUrl,
        status: 'PENDING',
        appliedAt: new Date()
      },
      include: {
        job: {
          select: {
            title: true,
            company: {
              select: {
                name: true
              }
            }
          }
        }
      }
    })

    // Atualizar contador de candidaturas da vaga
    await prisma.job.update({
      where: { id: jobId },
      data: {
        applications: {
          increment: 1
        }
      }
    })

    // Criar notificação para a empresa
    await prisma.notification.create({
      data: {
        userId: job.company.userId,
        type: 'APPLICATION_RECEIVED',
        title: 'Nova candidatura recebida',
        message: `${candidate.user?.name || 'Um candidato'} se candidatou à vaga "${job.title}"`,
        data: JSON.stringify({
          applicationId: application.id,
          jobId: jobId,
          candidateId: candidate.id
        }),
        isRead: false
      }
    }).catch(err => {
      // Falha na notificação não deve impedir a candidatura
      console.error('Erro ao criar notificação:', err)
    })

    return NextResponse.json({
      success: true,
      message: 'Candidatura enviada com sucesso!',
      data: {
        applicationId: application.id,
        appliedAt: application.appliedAt,
        jobTitle: application.job.title,
        companyName: application.job.company.name
      }
    })

  } catch (error: any) {
    console.error('Erro ao processar candidatura:', error)

    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

// GET - Verificar se já se candidatou
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: jobId } = await params
    const session = await getServerSession(authOptions)

    if (!session?.user || session.user.role !== 'CANDIDATE') {
      return NextResponse.json({
        success: true,
        data: { hasApplied: false }
      })
    }

    // Buscar candidato
    const candidate = await prisma.candidate.findUnique({
      where: { userId: session.user.id }
    })

    if (!candidate) {
      return NextResponse.json({
        success: true,
        data: { hasApplied: false }
      })
    }

    // Verificar se já se candidatou
    const application = await prisma.application.findFirst({
      where: {
        candidateId: candidate.id,
        jobId: jobId
      },
      select: {
        id: true,
        appliedAt: true,
        status: true
      }
    })

    return NextResponse.json({
      success: true,
      data: {
        hasApplied: !!application,
        application: application || null
      }
    })

  } catch (error) {
    console.error('Erro ao verificar candidatura:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}