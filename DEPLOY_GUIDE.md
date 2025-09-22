# 🚀 Guia de Deploy - ZapPorto Empregos na Vercel

## 📋 Pré-requisitos

- Conta na Vercel (https://vercel.com)
- Repositório Git (GitHub, GitLab ou Bitbucket)
- Banco de dados PostgreSQL para produção
- Chaves do Stripe para produção

## 🔧 Configuração do Banco de Dados

### Opção 1: Vercel Postgres (Recomendado)
1. Acesse o dashboard da Vercel
2. Vá em "Storage" > "Create Database" > "Postgres"
3. Copie a `DATABASE_URL` gerada

### Opção 2: Supabase
1. Crie um projeto no Supabase (https://supabase.com)
2. Vá em Settings > Database
3. Copie a Connection String (URI)

## 🌐 Deploy na Vercel

### 1. Conectar Repositório
1. Acesse https://vercel.com/dashboard
2. Clique em "New Project"
3. Conecte seu repositório Git
4. Selecione o projeto ZapPorto

### 2. Configurar Variáveis de Ambiente

Na seção "Environment Variables" da Vercel, adicione:

```bash
# Database
DATABASE_URL="postgresql://user:password@host:port/database"

# NextAuth.js
NEXTAUTH_SECRET="46d9e7520990dc202a64889c28e0ffadf9fc56fdeb2879423251f35266404e9c"
NEXTAUTH_URL="https://seu-dominio.vercel.app"

# Stripe (PRODUÇÃO - substitua pelas chaves live)
STRIPE_SECRET_KEY="sk_live_..."
STRIPE_PUBLISHABLE_KEY="pk_live_..."
STRIPE_WEBHOOK_SECRET="whsec_..."

# Email
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="contato.zapporto@gmail.com"
SMTP_PASSWORD="sua_senha_de_app"
SMTP_FROM="ZapPorto Empregos <contato.zapporto@gmail.com>"

# File uploads
UPLOAD_DIR="./uploads"
MAX_FILE_SIZE="5242880"

# AI Providers (opcional)
OPENAI_API_KEY=""
GOOGLE_API_KEY=""
DEEPSEEK_API_KEY=""
ANTHROPIC_API_KEY=""

# AI Configuration
DEFAULT_AI_PROVIDER="openai"
DEFAULT_AI_MODEL="gpt-3.5-turbo"
AI_RATE_LIMIT_PER_MINUTE="60"
AI_CACHE_TTL="3600"

# Environment
NODE_ENV="production"
```

### 3. Configurações de Build
- Framework Preset: **Next.js**
- Build Command: `npm run build`
- Output Directory: `.next`
- Install Command: `npm install`

### 4. Deploy
1. Clique em "Deploy"
2. Aguarde o build completar
3. Acesse a URL gerada

## 🔄 Pós-Deploy

### 1. Configurar Webhook do Stripe
1. Acesse o Dashboard do Stripe
2. Vá em "Developers" > "Webhooks"
3. Clique em "Add endpoint"
4. URL: `https://seu-dominio.vercel.app/api/stripe/webhook`
5. Eventos: `checkout.session.completed`, `payment_intent.succeeded`
6. Copie o webhook secret e adicione em `STRIPE_WEBHOOK_SECRET`

### 2. Executar Migrações do Banco
```bash
npx prisma migrate deploy
npx prisma generate
```

### 3. Criar Usuário Admin
1. Acesse: `https://seu-dominio.vercel.app/auth/signin`
2. Registre-se com email admin
3. No banco de dados, altere o role para 'ADMIN'

### 4. Testar Funcionalidades
- ✅ Login/Registro
- ✅ Criação de vagas
- ✅ Sistema de doações
- ✅ Chat em tempo real
- ✅ Upload de arquivos

## 🔒 Configurações de Segurança

### Headers de Segurança (next.config.js)
```javascript
const nextConfig = {
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY'
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff'
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin'
          }
        ]
      }
    ]
  }
}
```

## 🎯 Domínio Personalizado

1. Na Vercel, vá em "Settings" > "Domains"
2. Adicione seu domínio
3. Configure os DNS conforme instruções
4. Atualize `NEXTAUTH_URL` com o novo domínio

## 📊 Monitoramento

- **Analytics**: Vercel Analytics (automático)
- **Logs**: Vercel Functions Logs
- **Performance**: Vercel Speed Insights

## 🆘 Troubleshooting

### Build Falha
- Verifique as variáveis de ambiente
- Confirme se todas as dependências estão no package.json
- Verifique logs de build na Vercel

### Banco de Dados
- Confirme se a DATABASE_URL está correta
- Execute as migrações: `npx prisma migrate deploy`

### Stripe
- Use chaves LIVE para produção
- Configure webhook corretamente
- Teste com cartão real em produção

## ✅ Checklist Final

- [ ] Repositório conectado à Vercel
- [ ] Variáveis de ambiente configuradas
- [ ] Banco de dados PostgreSQL configurado
- [ ] Migrações executadas
- [ ] Webhook do Stripe configurado
- [ ] Usuário admin criado
- [ ] Domínio personalizado (opcional)
- [ ] Todas as funcionalidades testadas

---

🎉 **Parabéns! Seu ZapPorto Empregos está no ar!**

Acesse: https://seu-dominio.vercel.app