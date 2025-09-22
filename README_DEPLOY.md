# 🚀 Deploy Rápido - ZapPorto Empregos

## Método 1: Deploy Automático (Recomendado)

### 1. Instalar Vercel CLI
```bash
npm install -g vercel
```

### 2. Fazer Login na Vercel
```bash
vercel login
```

### 3. Executar Deploy
```bash
node deploy.js
```

## Método 2: Deploy Manual via Dashboard

### 1. Acesse https://vercel.com/dashboard
### 2. Clique em "New Project"
### 3. Conecte seu repositório GitHub
### 4. Configure as variáveis de ambiente:

```
DATABASE_URL=postgresql://...
NEXTAUTH_SECRET=46d9e7520990dc202a64889c28e0ffadf9fc56fdeb2879423251f35266404e9c
NEXTAUTH_URL=https://seu-app.vercel.app
STRIPE_SECRET_KEY=sk_live_...
STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=contato.zapporto@gmail.com
SMTP_PASSWORD=sua_senha_app
SMTP_FROM=ZapPorto Empregos <contato.zapporto@gmail.com>
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=5242880
NODE_ENV=production
```

### 5. Clique em "Deploy"

## 📋 Pós-Deploy (IMPORTANTE)

### 1. Configurar Banco de Dados
- Crie um banco PostgreSQL (Vercel Postgres ou Supabase)
- Execute: `npx prisma migrate deploy`
- Execute: `npx prisma generate`

### 2. Configurar Stripe Webhook
- Acesse Dashboard do Stripe
- Webhooks > Add endpoint
- URL: `https://seu-app.vercel.app/api/stripe/webhook`
- Eventos: `checkout.session.completed`, `payment_intent.succeeded`

### 3. Criar Usuário Admin
- Registre-se no site
- No banco, altere role para 'ADMIN'

## 🔧 Troubleshooting

### Build Falha?
```bash
# Limpar cache local
rm -rf .next
npm run build
```

### Erro de Permissão?
```bash
# Windows
Remove-Item -Recurse -Force .next
# Linux/Mac
rm -rf .next
```

### Variáveis de Ambiente?
- Verifique se todas estão configuradas na Vercel
- Use chaves LIVE do Stripe para produção
- Configure NEXTAUTH_URL com domínio correto

## ✅ Checklist Final

- [ ] Deploy realizado com sucesso
- [ ] Banco PostgreSQL configurado
- [ ] Migrações executadas
- [ ] Variáveis de ambiente configuradas
- [ ] Webhook do Stripe configurado
- [ ] Usuário admin criado
- [ ] Site funcionando: login, vagas, doações

---

🎉 **Seu ZapPorto está no ar!**

📞 **Suporte**: Consulte DEPLOY_GUIDE.md para instruções detalhadas