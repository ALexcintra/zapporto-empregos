import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Iniciando seed do banco de dados...')

  // Limpar dados existentes
  await prisma.auditLog.deleteMany()
  await prisma.donation.deleteMany()
  await prisma.achievement.deleteMany()
  await prisma.careerGoal.deleteMany()
  await prisma.profileView.deleteMany()
  await prisma.notification.deleteMany()
  await prisma.message.deleteMany()
  await prisma.jobInvite.deleteMany()
  await prisma.companyRating.deleteMany()
  await prisma.candidateRating.deleteMany()
  await prisma.application.deleteMany()
  await prisma.job.deleteMany()
  await prisma.company.deleteMany()
  await prisma.candidate.deleteMany()
  await prisma.user.deleteMany()

  // Hash da senha padrão
  const hashedPassword = await bcrypt.hash('123456', 10)

  // Criar usuário admin
  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@zapportoempregos.com',
      name: 'Administrador',
      password: hashedPassword,
      role: 'ADMIN' as any,
    },
  })

  // Criar empresas de exemplo
  const empresaHotel = await prisma.user.create({
    data: {
      email: 'rh@hotelportoseguro.com',
      name: 'Hotel Porto Seguro',
      password: hashedPassword,
      role: 'COMPANY' as any,
      company: {
        create: {
          name: 'Hotel Porto Seguro',
          cnpj: '12.345.678/0001-90',
          description: 'Hotel de luxo localizado no centro histórico de Porto Seguro, oferecendo experiências únicas aos nossos hóspedes.',
          industry: 'Turismo e Hospitalidade',
          size: 'MEDIUM' as any,
          website: 'https://hotelportoseguro.com',
          city: 'Porto Seguro',
          state: 'BA',
          zipCode: '45810-000',
          isVerified: true,
          rating: 4.5,
          totalRatings: 23,
        },
      },
    },
    include: {
      company: true,
    },
  })

  const empresaRestaurante = await prisma.user.create({
    data: {
      email: 'contato@sabordabahia.com',
      name: 'Restaurante Sabor da Bahia',
      password: hashedPassword,
      role: 'COMPANY' as any,
      company: {
        create: {
          name: 'Restaurante Sabor da Bahia',
          cnpj: '98.765.432/0001-12',
          description: 'Restaurante especializado em culinária baiana autêntica, localizado na praia de Taperapuã.',
          industry: 'Alimentação',
          size: 'SMALL' as any,
          city: 'Porto Seguro',
          state: 'BA',
          zipCode: '45810-000',
          isVerified: true,
          rating: 4.2,
          totalRatings: 15,
        },
      },
    },
    include: {
      company: true,
    },
  })

  const empresaTech = await prisma.user.create({
    data: {
      email: 'tech@bahiadev.com',
      name: 'BahiaDev Tecnologia',
      password: hashedPassword,
      role: 'COMPANY' as any,
      company: {
        create: {
          name: 'BahiaDev Tecnologia',
          cnpj: '11.222.333/0001-44',
          description: 'Startup de tecnologia focada em soluções para o turismo local.',
          industry: 'Tecnologia',
          size: 'MICRO' as any,
          website: 'https://bahiadev.com',
          city: 'Porto Seguro',
          state: 'BA',
          zipCode: '45810-000',
          isVerified: true,
          rating: 4.8,
          totalRatings: 8,
        },
      },
    },
    include: {
      company: true,
    },
  })

  // Criar candidatos de exemplo
  const candidato1 = await prisma.user.create({
    data: {
      email: 'maria.silva@email.com',
      name: 'Maria Silva',
      password: hashedPassword,
      role: 'CANDIDATE' as any,
      candidate: {
        create: {
          phone: '(73) 99999-1234',
          cpf: '123.456.789-01',
          birthDate: new Date('1990-05-15'),
          address: 'Rua das Flores, 123',
          city: 'Porto Seguro',
          state: 'BA',
          zipCode: '45810-000',
          bio: 'Profissional experiente em hotelaria com mais de 5 anos de experiência em atendimento ao cliente e gestão de equipes.',
          skills: JSON.stringify(['Atendimento ao Cliente', 'Gestão de Equipes', 'Inglês Avançado', 'Espanhol Intermediário']),
          experience: JSON.stringify([
            {
              company: 'Hotel Bahia',
              position: 'Recepcionista',
              startDate: '2019-01-01',
              endDate: '2023-12-31',
              description: 'Responsável pelo atendimento aos hóspedes e check-in/check-out.'
            }
          ]),
          education: JSON.stringify([
            {
              institution: 'UNEB',
              course: 'Turismo',
              degree: 'Bacharelado',
              startDate: '2016-01-01',
              endDate: '2019-12-31'
            }
          ]),
          desiredSalary: 3000,
          workPreference: 'ONSITE' as any,
          rating: 4.7,
          totalRatings: 3,
          profileViewsCount: 45,
          profileCompleteness: 95,
        },
      },
    },
    include: {
      candidate: true,
    },
  })

  const candidato2 = await prisma.user.create({
    data: {
      email: 'joao.santos@email.com',
      name: 'João Santos',
      password: hashedPassword,
      role: 'CANDIDATE' as any,
      candidate: {
        create: {
          phone: '(73) 98888-5678',
          cpf: '987.654.321-09',
          birthDate: new Date('1985-08-22'),
          address: 'Av. Getúlio Vargas, 456',
          city: 'Porto Seguro',
          state: 'BA',
          zipCode: '45810-000',
          bio: 'Desenvolvedor Full Stack com experiência em React, Node.js e bancos de dados. Apaixonado por tecnologia e sempre em busca de novos desafios.',
          skills: JSON.stringify(['JavaScript', 'React', 'Node.js', 'Python', 'PostgreSQL', 'MongoDB']),
          experience: JSON.stringify([
            {
              company: 'TechSul',
              position: 'Desenvolvedor Frontend',
              startDate: '2020-03-01',
              endDate: '2024-01-31',
              description: 'Desenvolvimento de aplicações web usando React e TypeScript.'
            }
          ]),
          education: JSON.stringify([
            {
              institution: 'IFBA',
              course: 'Análise e Desenvolvimento de Sistemas',
              degree: 'Tecnólogo',
              startDate: '2018-01-01',
              endDate: '2020-12-31'
            }
          ]),
          desiredSalary: 5500,
          workPreference: 'REMOTE' as any,
          rating: 4.9,
          totalRatings: 2,
          profileViewsCount: 78,
          profileCompleteness: 90,
        },
      },
    },
    include: {
      candidate: true,
    },
  })

  // Criar vagas de exemplo
  await prisma.job.create({
    data: {
      companyId: empresaHotel.company!.id,
      title: 'Recepcionista',
      description: 'Vaga para recepcionista em hotel de luxo. Responsável pelo atendimento aos hóspedes, check-in/check-out e suporte geral.',
      requirements: 'Ensino médio completo, experiência em hotelaria, inglês intermediário, disponibilidade para trabalhar em turnos.',
      benefits: 'Vale transporte, vale refeição, plano de saúde, participação nos lucros.',
      salary: 2500,
      salaryType: 'MONTHLY' as any,
      workType: 'ONSITE' as any,
      location: 'Centro Histórico, Porto Seguro',
      category: 'Turismo',
      experienceLevel: 'JUNIOR' as any,
      skills: JSON.stringify(['Atendimento ao Cliente', 'Inglês', 'Informática Básica']),
      views: 156,
      applications: 12,
    },
  })

  await prisma.job.create({
    data: {
      companyId: empresaRestaurante.company!.id,
      title: 'Garçom/Garçonete',
      description: 'Oportunidade para trabalhar em restaurante renomado especializado em culinária baiana. Ambiente dinâmico e equipe colaborativa.',
      requirements: 'Experiência em restaurantes, boa comunicação, disponibilidade para fins de semana e feriados.',
      benefits: 'Gorjetas, vale transporte, refeições no local.',
      salary: 1800,
      salaryType: 'MONTHLY' as any,
      salaryMax: 2200,
      workType: 'ONSITE' as any,
      location: 'Praia de Taperapuã, Porto Seguro',
      category: 'Alimentação',
      experienceLevel: 'ENTRY' as any,
      skills: JSON.stringify(['Atendimento', 'Comunicação', 'Trabalho em Equipe']),
      views: 89,
      applications: 8,
    },
  })

  await prisma.job.create({
    data: {
      companyId: empresaTech.company!.id,
      title: 'Desenvolvedor Frontend React',
      description: 'Vaga para desenvolvedor frontend especializado em React. Trabalhará em projetos inovadores para o setor de turismo.',
      requirements: 'Experiência sólida com React, TypeScript, Git. Conhecimento em UI/UX é um diferencial.',
      benefits: 'Home office, flexibilidade de horários, plano de saúde, curso de inglês.',
      salary: 4500,
      salaryType: 'MONTHLY' as any,
      salaryMax: 6000,
      workType: 'HYBRID' as any,
      location: 'Porto Seguro',
      category: 'Tecnologia',
      experienceLevel: 'MID' as any,
      skills: JSON.stringify(['React', 'TypeScript', 'JavaScript', 'CSS', 'Git']),
      isFeatured: true,
      views: 234,
      applications: 15,
    },
  })

  // Criar algumas candidaturas
  await prisma.application.create({
    data: {
      candidateId: candidato1.candidate!.id,
      jobId: (await prisma.job.findFirst({ where: { title: 'Recepcionista' } }))!.id,
      coverLetter: 'Tenho grande interesse nesta vaga pois possuo experiência na área de hotelaria e estou sempre em busca de novos desafios profissionais.',
      status: 'REVIEWING' as any,
    },
  })

  await prisma.application.create({
    data: {
      candidateId: candidato2.candidate!.id,
      jobId: (await prisma.job.findFirst({ where: { title: 'Desenvolvedor Frontend React' } }))!.id,
      coverLetter: 'Sou desenvolvedor com experiência sólida em React e TypeScript. Tenho muito interesse em trabalhar em projetos relacionados ao turismo.',
      status: 'INTERVIEW' as any,
    },
  })

  console.log('✅ Seed concluído com sucesso!')
  console.log('📊 Dados criados:')
  console.log('- 1 Administrador')
  console.log('- 3 Empresas')
  console.log('- 2 Candidatos')
  console.log('- 3 Vagas')
  console.log('- 2 Candidaturas')
  console.log('')
  console.log('🔑 Credenciais de teste:')
  console.log('Admin: admin@zapportoempregos.com / 123456')
  console.log('Empresa: rh@hotelportoseguro.com / 123456')
  console.log('Candidato: maria.silva@email.com / 123456')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })