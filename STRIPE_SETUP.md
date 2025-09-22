# Configuração do Sistema de Doações com Stripe

## ✅ Status Atual
O sistema de doações está **FUNCIONANDO** e pronto para uso!

### 🎯 Funcionalidades Implementadas
- ✅ Página de doações (`/apoiar`) com botões funcionais
- ✅ API de checkout do Stripe (`/api/stripe/checkout`)
- ✅ Webhook para processar pagamentos (`/api/stripe/webhook`)
- ✅ Página de sucesso (`/apoiar/sucesso`)
- ✅ Sistema de badges de doação
- ✅ Integração com banco de dados

## 🔧 Configuração para Produção

### 1. Variáveis de Ambiente Necessárias

```env
# Stripe - Chaves de Produção
STRIPE_SECRET_KEY=sk_live_...
STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...

# URL da aplicação
NEXTAUTH_URL=https://seudominio.com
```

### 2. Configuração no Dashboard do Stripe

#### 2.1 Webhook Configuration
1. Acesse: https://dashboard.stripe.com/webhooks
2. Clique em "Add endpoint"
3. URL: `https://seudominio.com/api/stripe/webhook`
4. Eventos para escutar:
   - `checkout.session.completed`
5. Copie o "Signing secret" para `STRIPE_WEBHOOK_SECRET`

#### 2.2 Produtos e Preços (Opcional)
O sistema cria produtos dinamicamente, mas você pode pré-configurar:
- Apoiador: R$ 10-39
- Contribuidor: R$ 40-99  
- Patrocinador: R$ 100+

### 3. Tiers de Doação

| Tier | Valor | Badge | Benefícios |
|------|-------|-------|------------|
| 🌱 Apoiador | R$ 10-39 | Verde | Badge especial + gratidão |
| 🚀 Contribuidor | R$ 40-99 | Azul | Badge + acesso antecipado |
| ⭐ Patrocinador | R$ 100+ | Roxo | Badge premium + reconhecimento |

## 🧪 Como Testar

### Desenvolvimento (Chaves de Teste)
1. Use cartões de teste do Stripe:
   - **Sucesso**: `4242 4242 4242 4242`
   - **Falha**: `4000 0000 0000 0002`
   - CVV: qualquer 3 dígitos
   - Data: qualquer data futura

### Produção
1. Use cartões reais
2. Monitore webhooks no dashboard
3. Verifique logs de doações

## 🔄 Fluxo Completo

1. **Usuário acessa `/apoiar`**
2. **Clica em um botão de doação**
3. **Sistema verifica autenticação**
4. **Cria sessão de checkout no Stripe**
5. **Redireciona para checkout do Stripe**
6. **Usuário preenche dados do cartão**
7. **Stripe processa pagamento**
8. **Webhook recebe confirmação**
9. **Sistema salva doação no banco**
10. **Usuário é redirecionado para página de sucesso**
11. **Badge aparece no perfil automaticamente**

## 🐛 Troubleshooting

### Erro: "Usuário não autenticado"
- **Causa**: Usuário não está logado
- **Solução**: Fazer login antes de doar

### Erro: "STRIPE_SECRET_KEY não configurado"
- **Causa**: Variável de ambiente não definida
- **Solução**: Adicionar chave no `.env.local`

### Webhook não funciona
- **Causa**: URL incorreta ou secret inválido
- **Solução**: Verificar configuração no dashboard

### Badge não aparece
- **Causa**: Webhook não processou ou erro no banco
- **Solução**: Verificar logs e tabela `donations`

## 📊 Monitoramento

### Logs Importantes
```bash
# Doação processada com sucesso
"Doação processada: R$ 40 - Tier: Contribuidor - Usuário: user_id"

# Erro no webhook
"Erro ao processar doação: [detalhes]"
```

### Queries Úteis
```sql
-- Ver todas as doações
SELECT * FROM donations ORDER BY "createdAt" DESC;

-- Ver doações por usuário
SELECT u.name, d.amount, d.tier, d.status 
FROM donations d 
JOIN users u ON d."userId" = u.id;

-- Estatísticas de doações
SELECT 
  tier,
  COUNT(*) as quantidade,
  SUM(amount) as total
FROM donations 
WHERE status = 'COMPLETED'
GROUP BY tier;
```

## 🚀 Deploy

### Vercel
1. Configure as variáveis de ambiente no dashboard
2. Deploy normalmente
3. Configure webhook URL no Stripe

### Outros Provedores
1. Certifique-se que as variáveis estão configuradas
2. URL deve ser HTTPS em produção
3. Teste webhook após deploy

## 📞 Suporte

Em caso de problemas:
1. Verifique logs do servidor
2. Consulte dashboard do Stripe
3. Teste com cartões de teste primeiro
4. Verifique configuração de webhook

---

**✅ Sistema pronto para uso!** 

O sistema de doações está completamente funcional e integrado com:
- ✅ Stripe para pagamentos
- ✅ Banco de dados para persistência  
- ✅ Sistema de badges
- ✅ Autenticação de usuários
- ✅ Interface responsiva