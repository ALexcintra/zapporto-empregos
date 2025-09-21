import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

// POST - Criar dados de teste
export async function POST(request: NextRequest) {
  try {
    console.log('🌱 Criando dados de teste...')

    // Hash da senha padrão
    const hashedPassword = await bcrypt.hash('123456', 10)

    // Verificar se já existem dados
    const existingUser = await prisma.user.findFirst({
      where: { email: 'empresa@teste.com' }
    })

    if (existingUser) {
      return NextResponse.json({
        success: true,
        message: 'Dados de teste já existem!',
        data: 'Use GET /api/test-data para ver os dados existentes'
      })
    }

    // Criar empresa de exemplo
    const empresaUser = await prisma.user.create({
      data: {
        email: 'empresa@teste.com',
        name: 'Empresa Teste',
        password: hashedPassword,
        role: 'COMPANY',
      },
    })

    const empresa = await prisma.company.create({
      data: {
        userId: empresaUser.id,
        name: 'Hotel Porto Seguro',
        description: 'Hotel de luxo localizado no centro histórico de Porto Seguro.',
        industry: 'Turismo e Hospitalidade',
        size: 'MEDIUM',
        city: 'Porto Seguro',
        state: 'BA',
        isVerified: true,
      },
    })

    // Criar candidato de exemplo
    const candidatoUser = await prisma.user.create({
      data: {
        email: 'candidato@teste.com',
        name: 'João Silva',
        password: hashedPassword,
        role: 'CANDIDATE',
      },
    })

    const candidato = await prisma.candidate.create({
      data: {
        userId: candidatoUser.id,
        phone: '(73) 99999-1234',
        city: 'Porto Seguro',
        state: 'BA',
        bio: 'Profissional experiente em hotelaria.',
        skills: JSON.stringify(['Atendimento ao Cliente', 'Inglês']),
      },
    })

    // Criar vagas de exemplo
    const vaga1 = await prisma.job.create({
      data: {
        companyId: empresa.id,
        title: 'Recepcionista de Hotel',
        description: 'Vaga para recepcionista em hotel de luxo. Responsável pelo atendimento aos hóspedes, check-in e check-out.',
        requirements: JSON.stringify([
          'Ensino médio completo',
          'Experiência em atendimento ao cliente',
          'Inglês básico',
          'Disponibilidade para trabalhar em turnos'
        ]),
        benefits: JSON.stringify([
          'Vale alimentação',
          'Vale transporte',
          'Plano de saúde',
          'Desconto em hospedagem'
        ]),
        salary: 2500,
        location: 'Porto Seguro, BA',
        workType: 'ONSITE',
        experienceLevel: 'ENTRY',
        isActive: true,
      },
    })

    const vaga2 = await prisma.job.create({
      data: {
        companyId: empresa.id,
        title: 'Garçom/Garçonete',
        description: 'Oportunidade para trabalhar no restaurante do hotel. Atendimento aos hóspedes durante café da manhã, almoço e jantar.',
        requirements: JSON.stringify([
          'Experiência em restaurante',
          'Boa comunicação',
          'Agilidade no atendimento',
          'Disponibilidade para fins de semana'
        ]),
        benefits: JSON.stringify([
          'Vale alimentação',
          'Vale transporte',
          'Gorjetas',
          'Treinamento'
        ]),
        salary: 2200,
        location: 'Porto Seguro, BA',
        workType: 'ONSITE',
        experienceLevel: 'ENTRY',
        isActive: true,
      },
    })

    console.log('✅ Dados de teste criados com sucesso!')
    console.log(`Empresa: ${empresa.name} (ID: ${empresa.id})`)
    console.log(`Candidato: ${candidato.userId} (ID: ${candidato.id})`)
    console.log(`Vaga 1: ${vaga1.title} (ID: ${vaga1.id})`)
    console.log(`Vaga 2: ${vaga2.title} (ID: ${vaga2.id})`)

    return NextResponse.json({
      success: true,
      message: 'Dados de teste criados com sucesso!',
      data: {
        empresa: {
          id: empresa.id,
          name: empresa.name,
          userId: empresa.userId
        },
        candidato: {
          id: candidato.id,
          userId: candidato.userId
        },
        vagas: [
          {
            id: vaga1.id,
            title: vaga1.title
          },
          {
            id: vaga2.id,
            title: vaga2.title
          }
        ]
      }
    })

  } catch (error) {
    console.error('Erro ao criar dados de teste:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor', details: error },
      { status: 500 }
    )
  }
}

// GET - Listar dados de teste
export async function GET() {
  try {
    const users = await prisma.user.count()
    const companies = await prisma.company.count()
    const candidates = await prisma.candidate.count()
    const jobs = await prisma.job.count()

    const recentJobs = await prisma.job.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        company: {
          select: {
            name: true
          }
        }
      }
    })

    return NextResponse.json({
      success: true,
      stats: {
        users,
        companies,
        candidates,
        jobs
      },
      recentJobs: recentJobs.map(job => ({
        id: job.id,
        title: job.title,
        company: job.company.name,
        createdAt: job.createdAt
      }))
    })

  } catch (error) {
    console.error('Erro ao buscar dados:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}