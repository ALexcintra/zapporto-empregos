#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Iniciando deploy do ZapPorto na Vercel...');

// Verificar se o Vercel CLI está instalado
try {
  execSync('vercel --version', { stdio: 'ignore' });
} catch (error) {
  console.log('📦 Instalando Vercel CLI...');
  execSync('npm install -g vercel', { stdio: 'inherit' });
}

// Limpar cache do Next.js
console.log('🧹 Limpando cache...');
try {
  if (fs.existsSync('.next')) {
    fs.rmSync('.next', { recursive: true, force: true });
  }
} catch (error) {
  console.log('⚠️ Erro ao limpar cache:', error.message);
}

// Fazer deploy
console.log('🌐 Fazendo deploy na Vercel...');
try {
  execSync('vercel --prod', { stdio: 'inherit' });
  console.log('✅ Deploy concluído com sucesso!');
  console.log('📋 Próximos passos:');
  console.log('1. Configure as variáveis de ambiente na Vercel');
  console.log('2. Configure o banco de dados PostgreSQL');
  console.log('3. Execute as migrações do Prisma');
  console.log('4. Configure o webhook do Stripe');
  console.log('5. Crie um usuário admin');
  console.log('\n📖 Consulte DEPLOY_GUIDE.md para instruções detalhadas');
} catch (error) {
  console.error('❌ Erro no deploy:', error.message);
  console.log('\n🔧 Soluções:');
  console.log('1. Execute: npm install -g vercel');
  console.log('2. Execute: vercel login');
  console.log('3. Execute: node deploy.js');
  process.exit(1);
}