# 🚀 Guia para Envio do ZapPorto para GitHub

## ⚠️ IMPORTANTE: GitHub não aceita mais senhas

O GitHub descontinuou a autenticação por senha em 2021. É necessário usar um **Personal Access Token (PAT)**.

## 📋 Passos para Configurar o GitHub

### 1. Criar Personal Access Token

1. Acesse: https://github.com/settings/tokens
2. Clique em **"Generate new token"** → **"Generate new token (classic)"**
3. Configure:
   - **Note**: `ZapPorto Deploy Token`
   - **Expiration**: `90 days` (ou conforme preferir)
   - **Scopes**: Marque `repo` (acesso completo aos repositórios)
4. Clique em **"Generate token"**
5. **COPIE O TOKEN** (só aparece uma vez!)

### 2. Criar Repositório no GitHub

1. Acesse: https://github.com/new
2. Configure:
   - **Repository name**: `zapporto-empregos`
   - **Description**: `Portal de Empregos ZapPorto - Sistema completo com integração Stripe`
   - **Visibility**: Public ou Private (sua escolha)
3. **NÃO** marque "Add a README file"
4. Clique em **"Create repository"**

### 3. Comandos para Executar

Após criar o token e repositório, execute:

```bash
# Remover remote atual
git remote remove origin

# Adicionar novo remote com seu username
git remote add origin https://github.com/cintrixx/zapporto-empregos.git

# Fazer push (vai pedir credenciais)
git push -u origin master
```

**Quando pedir credenciais:**
- **Username**: `cintrixx`
- **Password**: `[SEU_PERSONAL_ACCESS_TOKEN]`

## 🔐 Segurança Garantida

✅ **Arquivos protegidos pelo .gitignore:**
- `.env.local` (dados sensíveis)
- `node_modules/`
- `prisma/dev.db` (banco local)
- Logs e arquivos temporários

## 📁 Estrutura Enviada

✅ **Código fonte completo**
✅ **Configurações de deploy**
✅ **Documentação**
✅ **Guias de instalação**
❌ **Dados sensíveis** (protegidos)

## 🎯 Próximos Passos

Após o push bem-sucedido:
1. **Deploy na Vercel** usando o repositório GitHub
2. **Configurar variáveis de ambiente** na Vercel
3. **Testar sistema** em produção

## 📞 Suporte

Se tiver dificuldades:
1. Verifique se o token foi criado corretamente
2. Confirme se o repositório foi criado
3. Use o token como senha (não a senha da conta)

---

**Status Atual:**
- ✅ Repositório Git configurado
- ✅ Commit inicial criado
- ✅ Arquivos sensíveis protegidos
- ⏳ Aguardando Personal Access Token para push