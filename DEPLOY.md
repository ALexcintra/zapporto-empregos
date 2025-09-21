# 🚀 Guia de Deploy - ZapPorto Empregos

## 📋 Pré-requisitos

- Node.js 18+ 
- PostgreSQL (produção) ou SQLite (desenvolvimento)
- Conta no Vercel, Netlify ou servidor VPS
- Domínio configurado (opcional)

## 🔧 Configuração de Ambiente

### 1. Variáveis de Ambiente

Copie o arquivo `.env.example` para `.env` e configure:

```bash
cp .env.example .env
```

**Variáveis obrigatórias:**
- `DATABASE_URL`: String de conexão do banco
- `NEXTAUTH_URL`: URL do seu domínio
- `NEXTAUTH_SECRET`: Chave secreta (gere com: `openssl rand -base64 32`)

### 2. Banco de Dados

**PostgreSQL (Produção):**
```bash
# Instalar dependências
npm install

# Gerar cliente Prisma
npx prisma generate

# Executar migrações
npx prisma db push

# Popular dados iniciais (opcional)
npm run seed
```

## 🌐 Deploy na Vercel

### 1. Preparação
```bash
# Build local para testar
npm run build
npm start
```

### 2. Deploy
```bash
# Instalar Vercel CLI
npm i -g vercel

# Login na Vercel
vercel login

# Deploy
vercel --prod
```

### 3. Configurar Variáveis na Vercel
1. Acesse o dashboard da Vercel
2. Vá em Settings > Environment Variables
3. Adicione todas as variáveis do `.env.example`

## 🐳 Deploy com Docker

### 1. Dockerfile
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]
```

### 2. Docker Compose
```yaml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=postgresql://user:pass@db:5432/zapporto
      - NEXTAUTH_URL=https://yourdomain.com
      - NEXTAUTH_SECRET=your-secret
    depends_on:
      - db
  
  db:
    image: postgres:15
    environment:
      - POSTGRES_DB=zapporto
      - POSTGRES_USER=user
      - POSTGRES_PASSWORD=pass
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

## 🔒 Configurações de Segurança

### 1. Headers de Segurança
Já configurados no `next.config.js`:
- X-Frame-Options: DENY
- X-Content-Type-Options: nosniff
- X-XSS-Protection: 1; mode=block

### 2. HTTPS
- Configure SSL/TLS no seu provedor
- Use certificados Let's Encrypt (gratuito)

### 3. Variáveis Sensíveis
- Nunca commite arquivos `.env`
- Use secrets do provedor de cloud
- Rotacione chaves regularmente

## 📊 Monitoramento

### 1. Logs
```bash
# Vercel
vercel logs

# Docker
docker logs container_name
```

### 2. Métricas
- Configure Google Analytics (opcional)
- Use Vercel Analytics
- Monitor performance com Web Vitals

## 🔄 CI/CD

### GitHub Actions
```yaml
name: Deploy
on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
      - run: npm ci
      - run: npm run build
      - run: npm run test
      - uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID }}
          vercel-project-id: ${{ secrets.PROJECT_ID }}
```

## 🚨 Troubleshooting

### Problemas Comuns

1. **Build falha**
   ```bash
   # Limpar cache
   rm -rf .next
   npm run build
   ```

2. **Erro de banco**
   ```bash
   # Resetar migrações
   npx prisma migrate reset
   npx prisma db push
   ```

3. **Erro de autenticação**
   - Verifique NEXTAUTH_URL
   - Confirme NEXTAUTH_SECRET

### Logs Úteis
```bash
# Verificar status do build
npm run build 2>&1 | tee build.log

# Verificar conexão do banco
npx prisma db pull
```

## 📝 Checklist de Deploy

- [ ] ✅ Build local funcionando
- [ ] ✅ Variáveis de ambiente configuradas
- [ ] ✅ Banco de dados configurado
- [ ] ✅ Migrações executadas
- [ ] ✅ SSL/HTTPS configurado
- [ ] ✅ Domínio apontando corretamente
- [ ] ✅ Monitoramento ativo
- [ ] ✅ Backup configurado

## 🆘 Suporte

Em caso de problemas:
1. Verifique os logs
2. Consulte a documentação do Next.js
3. Verifique issues no GitHub
4. Entre em contato com a equipe

---

**🎉 Parabéns! Seu ZapPorto Empregos está no ar!**

Acesse: https://seudominio.com
Admin: /admin/dashboard
Empresas: /company/dashboard
Candidatos: /candidate/dashboard