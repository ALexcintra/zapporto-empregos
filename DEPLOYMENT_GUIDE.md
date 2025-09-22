# 🚀 Guia de Deploy - ZapPorto Empregos

## ✅ Status do Projeto
- ✅ Build local funcionando perfeitamente
- ✅ Todas as funcionalidades testadas
- ✅ TypeScript sem erros
- ✅ Configuração de produção otimizada
- ✅ Arquivos de deploy preparados

## 📋 Pré-requisitos
1. Conta no Vercel (https://vercel.com)
2. Repositório Git (GitHub, GitLab, ou Bitbucket)
3. Banco PostgreSQL para produção

## 🔧 Passo a Passo - Deploy Manual

### 1. Preparar Repositório
```bash
# Fazer commit das alterações
git add .
git commit -m "Preparar para deploy em produção"
git push origin main
```

### 2. Deploy no Vercel
1. Acesse https://vercel.com
2. Clique em "New Project"
3. Conecte seu repositório Git
4. Selecione o projeto ZapPorto
5. Configure as variáveis de ambiente (ver seção abaixo)
6. Clique em "Deploy"

### 3. Configurar Variáveis de Ambiente
No painel do Vercel, adicione estas variáveis:

#### 🔐 Banco de Dados
```
DATABASE_URL=postgresql://usuario:senha@host:5432/zapporto
```

#### 🔑 NextAuth
```
NEXTAUTH_URL=https://seu-dominio.vercel.app
NEXTAUTH_SECRET=sua-chave-secreta-super-forte
```

#### 💳 Stripe
```
STRIPE_SECRET_KEY=sk_live_...
STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

#### 📧 Email (Resend)
```
RESEND_API_KEY=re_...
FROM_EMAIL=noreply@seudominio.com
```

#### 📁 Upload de Arquivos
```
UPLOAD_MAX_SIZE=5242880
UPLOAD_ALLOWED_TYPES=image/jpeg,image/png,image/webp,application/pdf
```

### 4. Configurar Banco PostgreSQL

#### Opção A: Vercel Postgres
1. No painel Vercel, vá em "Storage"
2. Clique em "Create Database"
3. Selecione "Postgres"
4. Copie a DATABASE_URL gerada

#### Opção B: Supabase
1. Acesse https://supabase.com
2. Crie um novo projeto
3. Vá em Settings > Database
4. Copie a Connection String

### 5. Executar Migrações
Após o deploy, execute as migrações:

```bash
# Via Vercel CLI
npx vercel env pull .env.local
npx prisma migrate deploy
npx prisma generate
```

### 6. Configurar Webhook do Stripe
1. Acesse o painel do Stripe
2. Vá em "Developers" > "Webhooks"
3. Clique em "Add endpoint"
4. URL: `https://seu-dominio.vercel.app/api/stripe/webhook`
5. Eventos: `checkout.session.completed`
6. Copie o webhook secret e adicione nas variáveis

### 7. Criar Usuário Admin
Após o deploy, crie um usuário admin:

```bash
# Via Prisma Studio ou SQL direto
INSERT INTO "User" (id, email, name, role, emailVerified) 
VALUES ('admin-id', 'admin@zapporto.com', 'Admin', 'ADMIN', NOW());
```

## 🌐 URLs Importantes
- **Site Principal**: https://seu-dominio.vercel.app
- **Admin Panel**: https://seu-dominio.vercel.app/admin
- **API Health**: https://seu-dominio.vercel.app/api/health
- **Stripe Webhook**: https://seu-dominio.vercel.app/api/stripe/webhook

## ✅ Checklist Pós-Deploy
- [ ] Site carregando corretamente
- [ ] Login/cadastro funcionando
- [ ] Criação de vagas funcionando
- [ ] Sistema de doações funcionando
- [ ] Webhooks do Stripe configurados
- [ ] Emails sendo enviados
- [ ] Admin panel acessível
- [ ] Banco de dados conectado
- [ ] SSL ativo (HTTPS)

## 🔧 Comandos Úteis

### Build Local
```bash
npm run build
npm start
```

### Verificar Logs
```bash
npx vercel logs
```

### Atualizar Deploy
```bash
git push origin main  # Auto-deploy ativo
```

## 🆘 Troubleshooting

### Erro de Build
- Verificar se todas as dependências estão no package.json
- Rodar `npm run build` localmente primeiro

### Erro de Banco
- Verificar se DATABASE_URL está correta
- Executar migrações: `npx prisma migrate deploy`

### Erro de Stripe
- Verificar se as chaves são de produção (live)
- Confirmar webhook endpoint configurado

### Erro de Email
- Verificar RESEND_API_KEY
- Confirmar domínio verificado no Resend

## 📞 Suporte
Se precisar de ajuda:
1. Verificar logs no Vercel
2. Testar localmente primeiro
3. Verificar todas as variáveis de ambiente
4. Confirmar migrações executadas

---

**🎉 Parabéns! O ZapPorto está pronto para produção!**

Todas as funcionalidades foram testadas e estão funcionando:
- ✅ Portal de empregos completo
- ✅ Sistema de usuários e empresas
- ✅ Doações com Stripe
- ✅ Chat em tempo real
- ✅ Admin panel
- ✅ Sistema de badges
- ✅ Responsivo e otimizado

O projeto está 100% funcional e pronto para receber usuários!