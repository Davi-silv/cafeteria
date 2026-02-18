# 🚀 Instruções Rápidas

## Iniciar o Projeto

### 1. Instalar Dependências
```bash
npm install
```

### 2. Iniciar o Backend
```bash
npm start
```

O servidor estará rodando em `http://localhost:3000`

### 3. Abrir o Frontend
Abra o arquivo `index.html` no navegador ou use um servidor local:

```bash
# Com Python
python -m http.server 8000

# Com Node.js
npx http-server
```

## Funcionalidades Implementadas

### ✅ Carrinho de Compras
- Clique no ícone do carrinho no menu para abrir
- Adicione produtos clicando em "Adicionar" nos itens do menu
- Ajuste quantidades no carrinho
- Finalize o pedido clicando em "Finalizar Pedido"

### ✅ Sistema de Avaliações
- Cada produto tem um sistema de avaliações
- Clique nas estrelas para avaliar (1 a 5 estrelas)
- Adicione um comentário opcional
- Clique em "Enviar Avaliação"

### ✅ Formulário de Contato
- Role até a seção "Entre em Contato"
- Preencha o formulário
- Clique em "Enviar Mensagem"

### ✅ API de Pedidos
- Os pedidos são salvos automaticamente
- Dados são persistidos em `data/orders.json`
- Acesse `GET /api/orders` para ver todos os pedidos

## Estrutura de Dados

Os dados são salvos automaticamente na pasta `data/`:
- `orders.json` - Pedidos realizados
- `ratings.json` - Avaliações dos produtos
- `contacts.json` - Mensagens de contato

## Configuração de Email (Opcional)

Para habilitar envio de emails, edite `server.js` e configure as funções:
- `sendOrderConfirmationEmail()` - Confirmação de pedido
- `sendContactEmail()` - Notificação de contato

## Troubleshooting

### Backend não inicia
- Verifique se a porta 3000 está disponível
- Certifique-se de que o Node.js está instalado
- Execute `npm install` novamente

### Frontend não conecta ao backend
- Verifique se o backend está rodando
- Confirme que a URL no `script.js` está correta: `const API_URL = 'http://localhost:3000/api'`
- Verifique o console do navegador para erros

### CORS Errors
- O backend já está configurado com CORS
- Se ainda houver problemas, verifique a configuração no `server.js`

