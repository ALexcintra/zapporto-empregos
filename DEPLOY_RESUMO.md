# 🚀 RESUMO - Deploy ZapPorto na Vercel

## ✅ Arquivos Criados para Deploy

- `vercel.json` - Configuração da Vercel
- `deploy.js` - Script automático de deploy
- `DEPLOY_GUIDE.md` - Guia completo detalhado
- `DEPLOY_MANUAL.md` - Guia passo a passo manual
- `README_DEPLOY.md` - Instruções rápidas

## 🎯 3 Opções de Deploy

### Opção 1: Dashboard Vercel (RECOMENDADO)

**Mais fácil e confiável devido aos problemas de conectividade**

1. Acesse: https://vercel.com/dashboard
2. Clique em "New Project"
3. Conecte seu repositório GitHub
4. Configure variáveis de ambiente (ver lista abaixo)
5. Clique em "Deploy"

### Opção 2: Vercel CLI (quando a rede melhorar)

```bash
npm install -g vercel
vercel login
vercel --prod
```

### Opção 3: Script Automático

```bash
node deploy.js
```

## 🔧 Variáveis de Ambiente OBRIGATÓRIAS

**Copie e cole na Vercel:**

```
DATABASE_URL=postgresql://usuario:senha@host:porta/database
NEXTAUTH_SECRET=46d9e7520990dc202a64889c28e0ffadf9fc56fdeb2879423251f35266404e9c
NEXTAUTH_URL=https://seu-app.vercel.app
STRIPE_SECRET_KEY=sk_live_sua_chave_live
STRIPE_PUBLISHABLE_KEY=pk_live_sua_chave_live
STRIPE_WEBHOOK_SECRET=whsec_seu_webhook
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=contato.zapporto@gmail.com
SMTP_PASSWORD=sua_senha_app
SMTP_FROM=ZapPorto Empregos <contato.zapporto@gmail.com>
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=5242880
NODE_ENV=production
```

## 📋 Checklist Pós-Deploy

### 1. Banco de Dados
- [ ] Criar PostgreSQL (Vercel Postgres ou Supabase)
- [ ] Executar: `npx prisma migrate deploy`
- [ ] Executar: `npx prisma generate`

### 2. Stripe
- [ ] Configurar webhook: `https://seu-app.vercel.app/api/stripe/webhook`
- [ ] Eventos: `checkout.session.completed`, `payment_intent.succeeded`
- [ ] Usar chaves LIVE para produção

### 3. Admin
- [ ] Registrar-se no site
- [ ] Alterar role para 'ADMIN' no banco

### 4. Testes
- [ ] Login/Registro funcionando
- [ ] Criação de vagas funcionando
- [ ] Sistema de doações funcionando
- [ ] Chat funcionando
- [ ] Upload de arquivos funcionando

## 🆘 Problemas Comuns

### Build Falha
- Verificar variáveis de ambiente
- Confirmar DATABASE_URL
- Verificar logs na Vercel

### Erro 500
- Banco de dados inacessível
- Migrações não executadas
- Chaves Stripe incorretas

### Doações não funcionam
- Usar chaves LIVE do Stripe
- Configurar webhook corretamente
- Testar com cartão real

## 📞 Suporte

- **Guia Completo:** `DEPLOY_GUIDE.md`
- **Passo a Passo:** `DEPLOY_MANUAL.md`
- **Instruções Rápidas:** `README_DEPLOY.md`

---

## 🎉 Próximo Passo

**Escolha a Opção 1 (Dashboard Vercel) e siga o arquivo `DEPLOY_MANUAL.md`**

Seu ZapPorto estará no ar em poucos minutos! 🚀