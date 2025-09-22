# 🚀 Deploy Manual - ZapPorto na Vercel

## ⚠️ Problema de Conectividade Detectado

Como há problemas de rede para instalar o Vercel CLI, vamos fazer o deploy manual através do dashboard.

## 📋 Passo a Passo Completo

### 1. Preparar o Repositório Git

```bash
# Se ainda não tem Git configurado:
git init
git add .
git commit -m "Preparando para deploy"

# Criar repositório no GitHub e conectar:
git remote add origin https://github.com/seu-usuario/zapporto.git
git push -u origin main
```

### 2. Acessar Vercel Dashboard

1. Acesse: https://vercel.com
2. Faça login ou crie uma conta
3. Clique em **"New Project"**

### 3. Conectar Repositório

1. Conecte sua conta GitHub/GitLab/Bitbucket
2. Selecione o repositório do ZapPorto
3. Clique em **"Import"**

### 4. Configurar o Projeto

**Framework Preset:** Next.js (detectado automaticamente)
**Root Directory:** `./` (padrão)
**Build Command:** `npm run build` (padrão)
**Output Directory:** `.next` (padrão)
**Install Command:** `npm install` (padrão)

### 5. Configurar Variáveis de Ambiente

**IMPORTANTE:** Clique em "Environment Variables" e adicione:

#### Banco de Dados
```
DATABASE_URL
postgresql://usuario:senha@host:porta/database
```

#### NextAuth
```
NEXTAUTH_SECRET
46d9e7520990dc202a64889c28e0ffadf9fc56fdeb2879423251f35266404e9c

NEXTAUTH_URL
https://seu-app.vercel.app
```

#### Stripe (PRODUÇÃO)
```
STRIPE_SECRET_KEY
sk_live_sua_chave_secreta_live

STRIPE_PUBLISHABLE_KEY
pk_live_sua_chave_publica_live

STRIPE_WEBHOOK_SECRET
whsec_seu_webhook_secret
```

#### Email
```
SMTP_HOST
smtp.gmail.com

SMTP_PORT
587

SMTP_USER
contato.zapporto@gmail.com

SMTP_PASSWORD
sua_senha_de_app_gmail

SMTP_FROM
ZapPorto Empregos <contato.zapporto@gmail.com>
```

#### Outros
```
UPLOAD_DIR
./uploads

MAX_FILE_SIZE
5242880

NODE_ENV
production
```

### 6. Deploy

1. Clique em **"Deploy"**
2. Aguarde o build (pode demorar 2-5 minutos)
3. Acesse a URL gerada

## 🔧 Configurações Pós-Deploy

### 1. Banco de Dados PostgreSQL

#### Opção A: Vercel Postgres
1. No dashboard da Vercel, vá em "Storage"
2. Clique em "Create Database" > "Postgres"
3. Copie a `DATABASE_URL`
4. Atualize a variável de ambiente

#### Opção B: Supabase (Gratuito)
1. Acesse https://supabase.com
2. Crie um novo projeto
3. Vá em Settings > Database
4. Copie a Connection String
5. Atualize a `DATABASE_URL`

### 2. Executar Migrações

```bash
# No terminal local:
npx prisma migrate deploy
npx prisma generate
```

### 3. Configurar Stripe Webhook

1. Acesse https://dashboard.stripe.com
2. Vá em "Developers" > "Webhooks"
3. Clique em "Add endpoint"
4. **Endpoint URL:** `https://seu-app.vercel.app/api/stripe/webhook`
5. **Events to send:**
   - `checkout.session.completed`
   - `payment_intent.succeeded`
6. Copie o **Signing secret**
7. Atualize `STRIPE_WEBHOOK_SECRET` na Vercel

### 4. Criar Usuário Admin

1. Acesse seu site: `https://seu-app.vercel.app`
2. Registre-se com seu email
3. No banco de dados, execute:
```sql
UPDATE "User" SET role = 'ADMIN' WHERE email = 'seu@email.com';
```

## ✅ Checklist de Verificação

- [ ] Site carregando: `https://seu-app.vercel.app`
- [ ] Login funcionando
- [ ] Criação de vagas funcionando
- [ ] Sistema de doações funcionando
- [ ] Chat em tempo real funcionando
- [ ] Upload de arquivos funcionando
- [ ] Emails sendo enviados

## 🆘 Problemas Comuns

### Build Falha
- Verifique se todas as variáveis de ambiente estão configuradas
- Confirme se a `DATABASE_URL` está correta
- Verifique os logs de build na Vercel

### Erro 500 nas APIs
- Confirme se o banco de dados está acessível
- Verifique se as migrações foram executadas
- Confirme as chaves do Stripe

### Doações não funcionam
- Use chaves LIVE do Stripe para produção
- Configure o webhook corretamente
- Teste com cartão real

## 🎯 Domínio Personalizado (Opcional)

1. Na Vercel, vá em "Settings" > "Domains"
2. Adicione seu domínio
3. Configure os DNS conforme instruções
4. Atualize `NEXTAUTH_URL` com o novo domínio

---

## 📞 Próximos Passos

1. **Teste todas as funcionalidades**
2. **Configure monitoramento**
3. **Faça backup do banco de dados**
4. **Configure SSL (automático na Vercel)**
5. **Monitore logs e performance**

🎉 **Parabéns! Seu ZapPorto Empregos está no ar!**

---

**💡 Dica:** Salve este guia e a URL do seu projeto para referência futura.