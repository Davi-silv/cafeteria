# 📊 Guia do Painel Administrativo

## Acesso

1. Abra `admin.html` no navegador
2. Use as credenciais padrão:
   - **Usuário:** `admin`
   - **Senha:** `admin123`

⚠️ **IMPORTANTE:** Altere a senha padrão imediatamente após o primeiro acesso!

## Seções do Painel

### 📈 Dashboard

Visão geral do sistema com:
- Total de pedidos
- Receita total
- Número de avaliações
- Mensagens não lidas
- Pedidos recentes
- Status dos pedidos

### 🛒 Pedidos

Gerenciar todos os pedidos:
- Visualizar lista completa de pedidos
- Filtrar por status (Pendente, Processando, Enviado, Entregue, Cancelado)
- Ver detalhes completos de cada pedido
- Atualizar status do pedido
- Processar pedidos
- Marcar como entregue

**Status disponíveis:**
- `pendente` - Pedido recebido, aguardando processamento
- `processando` - Pedido sendo preparado
- `enviado` - Pedido enviado para entrega
- `entregue` - Pedido entregue ao cliente
- `cancelado` - Pedido cancelado

### ⭐ Avaliações

Gerenciar avaliações dos produtos:
- Visualizar todas as avaliações
- Ver produto, nota, comentário e cliente
- Excluir avaliações inadequadas

### 📧 Mensagens

Gerenciar mensagens de contato:
- Ver todas as mensagens recebidas
- Filtrar por status (Todas, Não Lidas, Lidas)
- Marcar mensagens como lidas
- Visualizar detalhes completos

### ⚙️ Configurações

#### Gateway de Pagamento

Configurar integração com provedores de pagamento:

1. **Stripe**
   - Obtenha suas chaves em: https://stripe.com
   - Insira a chave pública (pk_...) e secreta (sk_...)

2. **Mercado Pago**
   - Obtenha suas credenciais em: https://www.mercadopago.com.br
   - Insira o Access Token

3. **PagSeguro**
   - Obtenha suas credenciais em: https://pagseguro.uol.com.br
   - Insira o email e token

4. **Simulado** (Desenvolvimento)
   - Usado para testes
   - Não processa pagamentos reais

#### Segurança

Alterar senha do administrador:
1. Digite a nova senha
2. Confirme a senha
3. Clique em "Alterar Senha"

⚠️ Use uma senha forte com pelo menos 8 caracteres!

## Dicas de Uso

### Gerenciar Pedidos Eficientemente

1. **Filtre por status** para ver apenas pedidos pendentes
2. **Atualize o status** conforme o progresso do pedido
3. **Use o modal de detalhes** para ver informações completas

### Monitorar Avaliações

- Verifique avaliações regularmente
- Responda a avaliações negativas
- Remova avaliações inadequadas ou spam

### Organizar Mensagens

- Marque mensagens como lidas após responder
- Use o filtro para focar em mensagens não lidas
- Responda mensagens rapidamente

## Segurança

### Boas Práticas

1. ✅ Altere a senha padrão imediatamente
2. ✅ Use senha forte (mínimo 8 caracteres, com números e símbolos)
3. ✅ Não compartilhe suas credenciais
4. ✅ Faça logout ao terminar
5. ✅ Mantenha o backend atualizado

### Em Produção

- Configure HTTPS
- Use variáveis de ambiente para credenciais
- Implemente rate limiting
- Configure backup automático dos dados
- Monitore logs de acesso

## Troubleshooting

### Não consigo fazer login

- Verifique se o backend está rodando
- Confirme que está usando as credenciais corretas
- Limpe o cache do navegador
- Verifique o console do navegador para erros

### Dados não aparecem

- Verifique se o backend está acessível
- Confirme que está autenticado (token válido)
- Verifique os logs do servidor
- Recarregue a página

### Erro ao salvar configurações

- Verifique se está autenticado
- Confirme que o backend está rodando
- Verifique os logs do servidor
- Tente fazer logout e login novamente

## Suporte

Para problemas ou dúvidas:
1. Verifique os logs do servidor (`server.js`)
2. Verifique o console do navegador (F12)
3. Consulte a documentação da API no README.md

