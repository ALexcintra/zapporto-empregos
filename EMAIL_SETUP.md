# 📧 Configuração de Email - ZapPorto Empregos

## 🎯 Objetivo
Configurar o Gmail para envio de emails da plataforma (notificações, recuperação de senha, etc.)

---

## 🔧 Configuração do Gmail

### 1. **Preparar Conta Gmail**

#### A. Ativar Verificação em 2 Etapas
1. Acesse [myaccount.google.com](https://myaccount.google.com)
2. Vá em **Segurança** → **Verificação em duas etapas**
3. **Ative** a verificação em 2 etapas (obrigatório para senhas de app)

#### B. Criar Senha de App
1. Ainda em **Segurança**, procure por **Senhas de app**
2. Clique em **Senhas de app**
3. Selecione **App**: `Email`
4. Selecione **Dispositivo**: `Outro (nome personalizado)`
5. Digite: `ZapPorto Empregos`
6. Clique **Gerar**
7. **COPIE** a senha gerada (16 caracteres)

---

## ⚙️ Configuração no .env.local

### 2. **Atualizar Variáveis de Ambiente**

Edite o arquivo `.env.local` e configure:

```env
# Email (for notifications) - Gmail SMTP Configuration
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="seu-email@gmail.com"  # Seu email Gmail
SMTP_PASSWORD="abcd efgh ijkl mnop"  # Senha de App (16 caracteres)
SMTP_FROM="ZapPorto Empregos <seu-email@gmail.com>"
```

### 3. **Exemplo de Configuração**

```env
# Exemplo com email fictício
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="contato@zapportoempregos.com"
SMTP_PASSWORD="abcd efgh ijkl mnop"
SMTP_FROM="ZapPorto Empregos <contato@zapportoempregos.com>"
```

---

## 🧪 Testar Configuração

### 4. **Teste Manual**

1. **Reinicie** o servidor de desenvolvimento:
   ```bash
   npm run dev
   ```

2. **Teste** através de:
   - Cadastro de novo usuário
   - Recuperação de senha
   - Sistema de notificações

### 5. **Verificar Logs**

Se houver problemas, verifique os logs do console para erros SMTP.

---

## 🚨 Troubleshooting

### Problemas Comuns:

#### **Erro: "Invalid login"**
- ✅ Verifique se a verificação em 2 etapas está ativada
- ✅ Use senha de app, não a senha normal da conta
- ✅ Confirme se o email está correto

#### **Erro: "Connection timeout"**
- ✅ Verifique se a porta 587 está liberada
- ✅ Teste com porta 465 (SSL):
  ```env
  SMTP_PORT="465"
  ```

#### **Erro: "Authentication failed"**
- ✅ Gere uma nova senha de app
- ✅ Verifique se não há espaços extras na senha

---

## 🔒 Segurança

### Boas Práticas:

1. **Nunca** compartilhe a senha de app
2. **Use** email dedicado para a plataforma
3. **Monitore** atividade suspeita na conta
4. **Revogue** senhas de app não utilizadas

---

## 📋 Checklist Final

- [ ] Verificação em 2 etapas ativada
- [ ] Senha de app criada
- [ ] `.env.local` configurado
- [ ] Servidor reiniciado
- [ ] Teste de email funcionando

---

## 🆘 Suporte

Se ainda houver problemas:

1. Verifique se o Gmail não bloqueou o acesso
2. Consulte [support.google.com](https://support.google.com/accounts/answer/185833)
3. Considere usar um email dedicado para a plataforma

---

**✅ Configuração concluída! Sua plataforma agora pode enviar emails via Gmail.**