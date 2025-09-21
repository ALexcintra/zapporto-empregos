const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function seedJobs() {
  try {
    console.log('🌱 Iniciando seed de vagas...')

    // Criar empresas de exemplo
    const companies = []
    
    // Empresa 1 - TechCorp
    const techCorpUser = await prisma.user.upsert({
      where: { email: 'contato@techcorp.com' },
      update: {},
      create: {
        email: 'contato@techcorp.com',
        name: 'TechCorp Solutions',
        password: await bcrypt.hash('123456', 10),
        role: 'COMPANY'
      }
    })

    const techCorp = await prisma.company.upsert({
      where: { userId: techCorpUser.id },
      update: {},
      create: {
        userId: techCorpUser.id,
        name: 'TechCorp Solutions',
        cnpj: '12.345.678/0001-90',
        description: 'Empresa líder em soluções tecnológicas para o mercado local de Porto Seguro.',
        industry: 'Tecnologia',
        size: 'MEDIUM',
        website: 'https://techcorp.com.br',
        address: 'Av. Getúlio Vargas, 1234',
        city: 'Porto Seguro',
        state: 'BA',
        zipCode: '45810-000',
        isVerified: true
      }
    })
    companies.push(techCorp)

    // Empresa 2 - Hotel Paradise
    const hotelUser = await prisma.user.upsert({
      where: { email: 'rh@hotelparadise.com' },
      update: {},
      create: {
        email: 'rh@hotelparadise.com',
        name: 'Hotel Paradise Porto Seguro',
        password: await bcrypt.hash('123456', 10),
        role: 'COMPANY'
      }
    })

    const hotel = await prisma.company.upsert({
      where: { userId: hotelUser.id },
      update: {},
      create: {
        userId: hotelUser.id,
        name: 'Hotel Paradise Porto Seguro',
        cnpj: '98.765.432/0001-10',
        description: 'Resort de luxo com vista para o mar, oferecendo experiências únicas aos hóspedes.',
        industry: 'Hotelaria',
        size: 'LARGE',
        website: 'https://hotelparadise.com.br',
        address: 'Praia de Taperapuã, s/n',
        city: 'Porto Seguro',
        state: 'BA',
        zipCode: '45810-000',
        isVerified: true
      }
    })
    companies.push(hotel)

    // Empresa 3 - Restaurante Sabor Local
    const restauranteUser = await prisma.user.upsert({
      where: { email: 'contato@saborlocal.com' },
      update: {},
      create: {
        email: 'contato@saborlocal.com',
        name: 'Restaurante Sabor Local',
        password: await bcrypt.hash('123456', 10),
        role: 'COMPANY'
      }
    })

    const restaurante = await prisma.company.upsert({
      where: { userId: restauranteUser.id },
      update: {},
      create: {
        userId: restauranteUser.id,
        name: 'Restaurante Sabor Local',
        cnpj: '11.222.333/0001-44',
        description: 'Restaurante especializado em culinária baiana com ingredientes frescos e locais.',
        industry: 'Alimentação',
        size: 'SMALL',
        website: 'https://saborlocal.com.br',
        address: 'Centro Histórico, Rua do Mucugê, 123',
        city: 'Porto Seguro',
        state: 'BA',
        zipCode: '45810-000',
        isVerified: true
      }
    })
    companies.push(restaurante)

    // Criar vagas de exemplo
    const jobs = [
      {
        companyId: techCorp.id,
        title: 'Desenvolvedor React Sênior',
        description: 'Oportunidade incrível para atuar com as mais modernas tecnologias do mercado. Trabalhamos com React, TypeScript, Next.js e muito mais. Você será responsável por desenvolver interfaces modernas e responsivas para nossos clientes.',
        requirements: 'Experiência com React, TypeScript, Next.js, Git. Conhecimento em testes automatizados é um diferencial.',
        benefits: 'Vale alimentação, plano de saúde, home office flexível, participação nos lucros',
        salary: 12000,
        salaryType: 'MONTHLY',
        workType: 'HYBRID',
        location: 'Porto Seguro, BA',
        category: 'Tecnologia',
        experienceLevel: 'SENIOR',
        skills: 'React, TypeScript, Next.js, Git, Jest',
        isActive: true,
        isFeatured: true,
        maxApplications: 50,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 dias
      },
      {
        companyId: techCorp.id,
        title: 'Designer UX/UI',
        description: 'Procuramos um designer criativo para criar experiências digitais incríveis. Você trabalhará em projetos diversos, desde aplicativos móveis até sistemas web complexos.',
        requirements: 'Experiência com Figma, Adobe Creative Suite, prototipagem, design responsivo',
        benefits: 'Vale alimentação, plano de saúde, home office flexível',
        salary: 8000,
        salaryType: 'MONTHLY',
        workType: 'HYBRID',
        location: 'Porto Seguro, BA',
        category: 'Design',
        experienceLevel: 'MID',
        skills: 'Figma, Adobe XD, Photoshop, Illustrator, Prototipagem',
        isActive: true,
        isFeatured: false,
        maxApplications: 30
      },
      {
        companyId: hotel.id,
        title: 'Recepcionista de Hotel',
        description: 'Vaga para recepcionista em hotel de luxo. Responsável pelo atendimento aos hóspedes, check-in/check-out, reservas e informações turísticas.',
        requirements: 'Ensino médio completo, experiência em hotelaria, inglês intermediário, boa comunicação',
        benefits: 'Vale alimentação, uniforme, desconto em hospedagens, plano de saúde',
        salary: 3500,
        salaryType: 'MONTHLY',
        workType: 'ONSITE',
        location: 'Porto Seguro, BA',
        category: 'Hotelaria',
        experienceLevel: 'JUNIOR',
        skills: 'Atendimento ao cliente, Inglês, Sistema hoteleiro',
        isActive: true,
        isFeatured: true,
        maxApplications: 20
      },
      {
        companyId: hotel.id,
        title: 'Garçom/Garçonete',
        description: 'Oportunidade para trabalhar no restaurante do resort. Atendimento aos hóspedes, conhecimento de vinhos e pratos da culinária local.',
        requirements: 'Experiência em restaurantes, boa apresentação, agilidade, conhecimento básico de inglês',
        benefits: 'Vale alimentação, uniforme, gorjetas, plano de saúde',
        salary: 2800,
        salaryType: 'MONTHLY',
        workType: 'ONSITE',
        location: 'Porto Seguro, BA',
        category: 'Alimentação',
        experienceLevel: 'ENTRY',
        skills: 'Atendimento, Inglês básico, Conhecimento em vinhos',
        isActive: true,
        isFeatured: false,
        maxApplications: 15
      },
      {
        companyId: restaurante.id,
        title: 'Cozinheiro(a) Especialista em Culinária Baiana',
        description: 'Procuramos cozinheiro especializado em pratos típicos baianos. Responsável pela preparação de moquecas, acarajés, bobós e outros pratos tradicionais.',
        requirements: 'Experiência comprovada em culinária baiana, conhecimento de temperos locais, criatividade',
        benefits: 'Vale alimentação, participação nas gorjetas, curso de aperfeiçoamento',
        salary: 4200,
        salaryType: 'MONTHLY',
        workType: 'ONSITE',
        location: 'Porto Seguro, BA',
        category: 'Alimentação',
        experienceLevel: 'MID',
        skills: 'Culinária baiana, Temperos locais, Criatividade culinária',
        isActive: true,
        isFeatured: false,
        maxApplications: 10
      },
      {
        companyId: techCorp.id,
        title: 'Analista de Marketing Digital',
        description: 'Vaga para profissional de marketing digital. Responsável por campanhas online, redes sociais, SEO e análise de métricas.',
        requirements: 'Experiência com Google Ads, Facebook Ads, Analytics, SEO, criação de conteúdo',
        benefits: 'Vale alimentação, plano de saúde, home office, cursos online',
        salary: 6500,
        salaryType: 'MONTHLY',
        workType: 'REMOTE',
        location: 'Porto Seguro, BA',
        category: 'Marketing',
        experienceLevel: 'MID',
        skills: 'Google Ads, Facebook Ads, SEO, Analytics, Copywriting',
        isActive: true,
        isFeatured: false,
        maxApplications: 25
      }
    ]

    // Inserir vagas
    for (const jobData of jobs) {
      await prisma.job.create({
        data: jobData
      })
    }

    // Contadores serão atualizados automaticamente pelos triggers do banco

    console.log('✅ Seed de vagas concluído com sucesso!')
    console.log(`📊 Criadas ${companies.length} empresas e ${jobs.length} vagas`)
    
  } catch (error) {
    console.error('❌ Erro no seed:', error)
    throw error
  } finally {
    await prisma.$disconnect()
  }
}

seedJobs()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })