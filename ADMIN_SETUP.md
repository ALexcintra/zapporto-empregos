# 🔐 **Guia de Configuração do Administrador - ZapPorto Empregos**

## 🎯 **Criação do Usuário Admin no Deploy**

### **📋 Opções para Criar Admin em Produção:**

---

## **🚀 OPÇÃO 1: API Endpoint (RECOMENDADO)**

### **Após o Deploy:**

1. **Acesse a API de criação:**
   ```
   POST https://seu-dominio.com/api/admin/create-admin
   ```

2. **Envie os dados JSON:**
   ```json
   {
     "name": "Alexandre de Cintra Martins",
     "email": "admin@zapportoempregos.com",
     "password": "SuaSenhaSegura123!"
   }
   ```

3. **Exemplo com cURL:**
   ```bash
   curl -X POST https://seu-dominio.com/api/admin/create-admin \
     -H "Content-Type: application/json" \
     -d '{
       "name": "Alexandre de Cintra Martins",
       "email": "admin@zapportoempregos.com",
       "password": "SuaSenhaSegura123!"
     }'
   ```

4. **Exemplo com Postman/Insomnia:**
   - Método: POST
   - URL: `https://seu-dominio.com/api/admin/create-admin`
   - Headers: `Content-Type: application/json`
   - Body: JSON com name, email, password

---

## **🔒 OPÇÃO 2: Através do Browser**

### **Usando JavaScript no Console:**

1. **Abra seu site em produção**
2. **Abra o Console do Navegador (F12)**
3. **Execute o código:**
   ```javascript
   fetch('/api/admin/create-admin', {
     method: 'POST',
     headers: {
       'Content-Type': 'application/json'
     },
     body: JSON.stringify({
       name: 'Alexandre de Cintra Martins',
       email: 'admin@zapportoempregos.com',
       password: 'SuaSenhaSegura123!'
     })
   })
   .then(response => response.json())
   .then(data => console.log(data))
   ```

---

## **⚡ OPÇÃO 3: Script de Seed (Automático)**

### **Configurar no package.json:**

```json
{
  "scripts": {
    "seed:admin": "node scripts/create-admin.js"
  }
}
```

### **Criar script `scripts/create-admin.js`:**

```javascript
const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function createAdmin() {
  try {
    // Verificar se já existe admin
    const existingAdmin = await prisma.user.findFirst({
      where: { role: 'ADMIN' }
    })

    if (existingAdmin) {
      console.log('❌ Já existe um administrador no sistema')
      return
    }

    // Criar admin
    const hashedPassword = await bcrypt.hash('SuaSenhaSegura123!', 12)
    
    const admin = await prisma.user.create({
      data: {
        name: 'Alexandre de Cintra Martins',
        email: 'admin@zapportoempregos.com',
        password: hashedPassword,
        role: 'ADMIN'
      }
    })

    console.log('✅ Administrador criado com sucesso!')
    console.log('📧 Email:', admin.email)
    console.log('🔑 Senha: SuaSenhaSegura123!')
    
  } catch (error) {
    console.error('❌ Erro ao criar admin:', error)
  } finally {
    await prisma.$disconnect()
  }
}

createAdmin()
```

### **Executar após deploy:**
```bash
npm run seed:admin
```

---

## **🛡️ SEGURANÇA**

### **⚠️ IMPORTANTE:**

1. **Altere a senha imediatamente** após o primeiro login
2. **Use senha forte** (mínimo 12 caracteres)
3. **Delete o script** após criar o admin (se usar opção 3)
4. **Monitore logs** de acesso administrativo

### **🔐 Credenciais Padrão Sugeridas:**
- **Email:** `admin@zapportoempregos.com`
- **Senha:** `ZapPorto2024!Admin` (ALTERE IMEDIATAMENTE)
- **Nome:** `Alexandre de Cintra Martins`

---

## **✅ Verificação**

### **Confirmar se Admin foi criado:**

```bash
curl https://seu-dominio.com/api/admin/create-admin
```

**Resposta esperada:**
```json
{
  "success": true,
  "data": {
    "hasAdmin": true,
    "count": 1
  }
}
```

---

## **🚀 Primeiro Acesso**

1. **Acesse:** `https://seu-dominio.com/auth/login`
2. **Use as credenciais** criadas
3. **Vá para:** `https://seu-dominio.com/admin/dashboard`
4. **ALTERE A SENHA** imediatamente
5. **Configure o sistema** conforme necessário

---

## **🔧 Troubleshooting**

### **Problema: "Já existe um administrador"**
- Verifique se já foi criado anteriormente
- Use GET `/api/admin/create-admin` para verificar

### **Problema: "Email já cadastrado"**
- Use um email diferente
- Ou delete o usuário existente pelo banco

### **Problema: Erro 500**
- Verifique conexão com banco de dados
- Verifique variáveis de ambiente
- Consulte logs do servidor

---

**✅ Após seguir este guia, você terá acesso completo ao painel administrativo do ZapPorto Empregos!**