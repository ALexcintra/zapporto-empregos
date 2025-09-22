# 🚀 Guia Completo de Deploy na Vercel - ZapPorto Empregos

## 📋 Pré-requisitos

- [ ] Conta na Vercel
- [ ] Repositório Git (GitHub, GitLab ou Bitbucket)
- [ ] Banco PostgreSQL configurado
- [ ] Variáveis de ambiente preparadas

## 🗄️ 1. Configuração do Banco de Dados

### Opção A: Vercel Postgres (Recomendado)

1. **Acesse o Dashboard da Vercel**
2. **Vá para Storage > Create Database**
3. **Selecione Postgres**
4. **Configure:**
   - Nome: `zapporto-empregos-db`
   - Região: `Washington, D.C. (iad1)` (mais próxima do Brasil)
5. **Copie a DATABASE_URL** gerada

### Opção B: Supabase

1. **Acesse [supabase.com](https://supabase.com)**
2. **Crie novo projeto:**
   - Nome: `zapporto-empregos`
   - Região: `South America (São Paulo)`
3. **Vá para Settings > Database**
4. **Copie a Connection String**

## 🔐 2. Variáveis de Ambiente

### No Dashboard da Vercel:

1. **Acesse seu projeto > Settings > Environment Variables**
2. **Adicione as seguintes variáveis:**

```bash
# Database
DATABASE_URL=postgresql://username:password@hostname:5432/database_name

# NextAuth.js
NEXTAUTH_SECRET=sua-chave-secreta-32-caracteres-aqui
NEXTAUTH_URL=https://seu-dominio.vercel.app

# Stripe (Produção)
STRIPE_SECRET_KEY=sk_live_...
STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=seu-email@gmail.com
SMTP_PASSWORD=sua-senha-de-app
SMTP_FROM=ZapPorto Empregos <seu-email@gmail.com>

# AI (Opcional)
OPENAI_API_KEY=sk-...
GOOGLE_API_KEY=AIza...

# Configurações
NODE_ENV=production
RATE_LIMIT_LOGIN=5
RATE_LIMIT_REGISTER=3
RATE_LIMIT_API=100
```

### ⚠️ Importante:
- **NEXTAUTH_SECRET**: Gere uma chave segura de 32 caracteres
- **NEXTAUTH_URL**: Use seu domínio final da Vercel
- **Stripe**: Use chaves de PRODUÇÃO (sk_live_, pk_live_)

## 🚀 3. Deploy

### Método 1: Via Dashboard Vercel

1. **Acesse [vercel.com](https://vercel.com)**
2. **Clique em "New Project"**
3. **Conecte seu repositório Git**
4. **Configure:**
   - Framework Preset: `Next.js`
   - Root Directory: `./`
   - Build Command: `npm run build`
   - Output Directory: `.next`
5. **Clique em "Deploy"**

### Método 2: Via CLI

```bash
# Instalar Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel --prod
```

## 🗃️ 4. Configuração do Banco (Pós-Deploy)

### Executar Migrations

1. **No terminal local:**
```bash
# Configurar DATABASE_URL de produção
export DATABASE_URL="sua-database-url-de-producao"

# Gerar cliente Prisma
npx prisma generate

# Executar migrations
npx prisma db push
```

2. **Ou via Vercel CLI:**
```bash
vercel env pull .env.production
npx prisma db push
```

### Popular Dados Iniciais (Opcional)

```bash
# Executar seed
npx prisma db seed
```

## 👨‍💼 5. Criar Usuário Admin

### Método 1: Via API (Recomendado)

```bash
curl -X POST https://seu-dominio.vercel.app/api/admin/create-admin \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Alexandre de Cintra Martins",
    "email": "admin@contato.zapporto.com",
    "password": "SuaSenhaSegura123!"
  }'
```

### Método 2: Via Console do Browser

1. **Abra o console do navegador** (F12)
2. **Execute:**
```javascript
fetch('/api/admin/create-admin', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    name: 'Alexandre de Cintra Martins',
    email: 'admin@contato.zapporto.com',
    password: 'SuaSenhaSegura123!'
  })
})
.then(res => res.json())
.then(data => console.log(data))
```

## 🌐 6. Configurar Domínio Personalizado (Opcional)

1. **No Dashboard Vercel > Settings > Domains**
2. **Adicione seu domínio:** `zapportoempregos.com`
3. **Configure DNS:**
   - Tipo: `CNAME`
   - Nome: `@` ou `www`
   - Valor: `cname.vercel-dns.com`
4. **Atualize NEXTAUTH_URL** para seu domínio personalizado

## 🔧 7. Configurações Pós-Deploy

### Stripe Webhook

1. **No Dashboard Stripe > Webhooks**
2. **Adicione endpoint:**
   - URL: `https://seu-dominio.vercel.app/api/stripe/webhook`
   - Eventos: `payment_intent.succeeded`
3. **Copie o Webhook Secret** e adicione às variáveis de ambiente

### Email SMTP

1. **Configure senha de app no Gmail**
2. **Teste envio de email** via `/api/test-email`

## ✅ 8. Checklist Final

- [ ] Deploy realizado com sucesso
- [ ] Banco de dados configurado
- [ ] Migrations executadas
- [ ] Usuário admin criado
- [ ] Variáveis de ambiente configuradas
- [ ] Stripe webhook configurado
- [ ] Email funcionando
- [ ] Domínio personalizado (se aplicável)
- [ ] SSL/HTTPS ativo
- [ ] Teste de login admin
- [ ] Teste de funcionalidades principais

## 🚨 Troubleshooting

### Erro de Build
```bash
# Limpar cache local
rm -rf .next
npm run build
```

### Erro de Database
```bash
# Verificar conexão
npx prisma db pull
```

### Erro 500 em Produção
1. **Verifique logs** no Dashboard Vercel > Functions
2. **Confirme variáveis** de ambiente
3. **Teste DATABASE_URL** localmente

### Rate Limiting
- **Desenvolvimento**: Limites mais permissivos
- **Produção**: Limites restritivos ativados automaticamente

## 📞 Suporte

- **Vercel Docs**: [vercel.com/docs](https://vercel.com/docs)
- **Next.js Docs**: [nextjs.org/docs](https://nextjs.org/docs)
- **Prisma Docs**: [prisma.io/docs](https://prisma.io/docs)

---

## 🎉 Parabéns!

Seu **ZapPorto Empregos** está agora rodando em produção na Vercel!

**URL de Acesso**: https://seu-dominio.vercel.app
**Admin**: https://seu-dominio.vercel.app/admin

**Credenciais Admin**:
- Email: `admin@contato.zapporto.com`
- Senha: `SuaSenhaSegura123!`

---

*Desenvolvido com ❤️ para Porto Seguro*