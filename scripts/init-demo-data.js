const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function initDemoData() {
  console.log('Inicializando dados demo...')

  try {
    // Verificar se já existe usuário demo
    let demoUser = await prisma.user.findFirst({
      where: { email: 'demo@empresa.com' }
    })

    if (!demoUser) {
      console.log('Criando usuário demo...')
      demoUser = await prisma.user.create({
        data: {
          email: 'demo@empresa.com',
          name: 'Empresa Demo',
          password: 'demo123',
          role: 'COMPANY'
        }
      })
      console.log('Usuário demo criado!')
    }

    // Verificar se já existe empresa demo
    let demoCompany = await prisma.company.findFirst({
      where: { name: 'Empresa Demo' }
    })

    if (!demoCompany) {
      console.log('Criando empresa demo...')
      demoCompany = await prisma.company.create({
        data: {
          userId: demoUser.id,
          name: 'Empresa Demo',
          description: 'Empresa demonstrativa para testes do sistema',
          city: 'Porto Seguro',
          state: 'BA',
          isVerified: true
        }
      })
      console.log('Empresa demo criada!')
    }

    // Verificar se já existem vagas demo
    const existingJobs = await prisma.job.count({
      where: { companyId: demoCompany.id }
    })

    if (existingJobs === 0) {
      console.log('Criando vagas demo...')
      await prisma.job.createMany({
        data: [
          {
            companyId: demoCompany.id,
            title: 'Desenvolvedor React Sênior',
            description: 'Desenvolvimento de interfaces modernas com React e TypeScript. Experiência com Next.js e ferramentas modernas.',
            requirements: 'React, TypeScript, Next.js, 5+ anos de experiência',
            location: 'Porto Seguro, BA',
            workType: 'HYBRID',
            experienceLevel: 'SENIOR',
            isActive: true,
            isFeatured: true,
            views: 245
          },
          {
            companyId: demoCompany.id,
            title: 'Designer UX/UI',
            description: 'Criação de interfaces intuitivas e experiências memoráveis. Trabalho em equipe multidisciplinar.',
            requirements: 'Figma, Adobe Creative Suite, portfolio',
            location: 'Remote',
            workType: 'REMOTE',
            experienceLevel: 'MID',
            isActive: true,
            views: 189
          },
          {
            companyId: demoCompany.id,
            title: 'Analista de Marketing Digital',
            description: 'Gestão de campanhas digitais e análise de métricas. Experiência em Google Ads e Facebook Ads.',
            requirements: 'Marketing Digital, Google Analytics, SEO',
            location: 'Salvador, BA',
            workType: 'ONSITE',
            experienceLevel: 'MID',
            isActive: true,
            views: 156
          }
        ]
      })
      console.log('Vagas demo criadas!')
    }

    console.log('Dados demo inicializados com sucesso!')
    console.log(`Empresa ID: ${demoCompany.id}`)
    console.log(`Usuário ID: ${demoUser.id}`)

  } catch (error) {
    console.error('Erro ao inicializar dados demo:', error)
  } finally {
    await prisma.$disconnect()
  }
}

initDemoData()