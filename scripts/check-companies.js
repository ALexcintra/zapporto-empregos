const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function checkAndCreateCompanies() {
  try {
    console.log('Verificando empresas no banco...')
    
    const companies = await prisma.company.findMany({
      include: {
        user: true
      }
    })
    
    console.log(`Empresas encontradas: ${companies.length}`)
    
    if (companies.length === 0) {
      console.log('Criando empresa de teste...')
      
      // Verificar se já existe usuário empresa
      let companyUser = await prisma.user.findUnique({
        where: { email: 'empresa@teste.com' }
      })
      
      if (!companyUser) {
        // Criar usuário empresa
        const hashedPassword = await bcrypt.hash('123456', 10)
        companyUser = await prisma.user.create({
          data: {
            name: 'TechCorp Solutions',
            email: 'empresa@teste.com',
            password: hashedPassword,
            role: 'COMPANY'
          }
        })
        console.log('Usuário empresa criado:', companyUser.email)
      }
      
      // Criar empresa
      const company = await prisma.company.create({
        data: {
          name: 'TechCorp Solutions',
          cnpj: '12.345.678/0001-90',
          description: 'Empresa de tecnologia focada em soluções inovadoras',
          industry: 'Tecnologia',
          size: 'MEDIUM',
          website: 'https://techcorp.com',
          city: 'Porto Seguro',
          state: 'BA',
          address: 'Rua das Flores, 123',
          zipCode: '45810-000',
          isVerified: true,
          isPublic: true,
          userId: companyUser.id
        }
      })
      
      console.log('Empresa criada:', company.name, 'ID:', company.id)
      
      // Criar algumas vagas de exemplo
      const job1 = await prisma.job.create({
        data: {
          title: 'Desenvolvedor React Sênior',
          description: 'Vaga para desenvolvedor React com experiência em TypeScript',
          requirements: 'React, TypeScript, Node.js',
          location: 'Porto Seguro, BA',
          workType: 'HYBRID',
          salary: 12000,
          experienceLevel: 'SENIOR',
          category: 'Tecnologia',
          skills: JSON.stringify(['React', 'TypeScript', 'Node.js']),
          companyId: company.id,
          isActive: true
        }
      })
      
      console.log('Vaga criada:', job1.title)
      
    } else {
      companies.forEach(company => {
        console.log(`- ${company.name} (${company.user.email}) - ID: ${company.id}`)
      })
    }
    
  } catch (error) {
    console.error('Erro:', error)
  } finally {
    await prisma.$disconnect()
  }
}

checkAndCreateCompanies()