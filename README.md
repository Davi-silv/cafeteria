# ☕ Café Aconchego

Site institucional moderno e responsivo para cafeteria, desenvolvido com HTML5, CSS3 e JavaScript puro.

## 📋 Sobre o Projeto

O **Café Aconchego** é um site institucional que apresenta uma cafeteria com design elegante e acolhedor. O projeto oferece uma experiência de navegação fluida e responsiva, destacando o menu, ambiente, eventos e informações de contato.

## ✨ Funcionalidades

- **Design Responsivo**: Adaptável a todos os tamanhos de tela (mobile, tablet, desktop)
- **Menu Interativo**: Sistema de categorias para navegação entre Cafés, Bebidas, Doces e Salgados
- **Carrinho de Compras**: Sistema completo de carrinho com adicionar, remover e atualizar quantidades
- **Sistema de Pedidos**: Integração com API REST para processamento de pedidos
- **Avaliações de Produtos**: Sistema de avaliações com estrelas e comentários
- **Formulário de Contato**: Formulário funcional com integração ao backend
- **Animações Suaves**: Efeitos de scroll suave e animações de entrada para elementos
- **Efeito Visual**: Animação de fumaça de café em canvas na seção hero
- **Navegação Intuitiva**: Menu fixo com scroll suave entre seções
- **Performance Otimizada**: Lazy loading de imagens e otimizações de renderização
- **Acessibilidade**: Suporte a navegadores antigos com polyfills e fallbacks

## 🛠️ Tecnologias Utilizadas

### Frontend
- **HTML5**: Estrutura semântica e acessível
- **CSS3**: 
  - Flexbox e Grid Layout
  - Animações e transições
  - Media queries para responsividade
  - Gradientes e sombras modernas
- **JavaScript (Vanilla)**:
  - Intersection Observer API
  - Canvas API para animações
  - LocalStorage para persistência
  - Fetch API para comunicação com backend
  - Event listeners otimizados

### Backend
- **Node.js**: Runtime JavaScript
- **Express.js**: Framework web
- **CORS**: Controle de acesso entre origens
- **Body Parser**: Parsing de requisições
- **Nodemailer**: Envio de emails (opcional)

## 📁 Estrutura do Projeto

```
cafeteria/
│
├── index.html          # Página principal
├── style.css           # Estilos e layout responsivo
├── script.js           # Funcionalidades JavaScript
├── README.md           # Documentação do projeto
│
├── server.js           # Servidor Express (Backend)
├── package.json        # Dependências Node.js
├── .gitignore          # Arquivos ignorados pelo Git
│
├── data/               # Dados persistidos (gerado automaticamente)
│   ├── orders.json    # Pedidos salvos
│   ├── ratings.json   # Avaliações salvas
│   └── contacts.json  # Mensagens de contato
│
├── img/                # Imagens do projeto
│   ├── logo.svg        # Logo da cafeteria
│   ├── favicon-*.png   # Ícones para diferentes dispositivos
│   ├── *.jpg           # Imagens do menu e ambiente
│   └── *.jfif          # Imagens de eventos e ambiente
│
└── images/             # Diretório adicional de imagens
```

## 🚀 Como Usar

### Pré-requisitos

- **Node.js** (versão 14 ou superior) - [Download](https://nodejs.org/)
- **npm** (vem com Node.js)

### Instalação

1. Clone o repositório ou baixe os arquivos:
```bash
git clone [url-do-repositório]
cd cafeteria
```

2. Instale as dependências do backend:
```bash
npm install
```

3. Inicie o servidor backend:
```bash
npm start
```

Ou para desenvolvimento com auto-reload:
```bash
npm run dev
```

O servidor estará rodando em `http://localhost:3000`

4. Abra o arquivo `index.html` no seu navegador:
   - Duplo clique no arquivo, ou
   - Use um servidor local para o frontend (recomendado)

### Servidor Local para Frontend (Opcional)

Para desenvolvimento do frontend, você pode usar um servidor local:

**Com Python:**
```bash
python -m http.server 8000
```

**Com Node.js (http-server):**
```bash
npx http-server
```

**Com PHP:**
```bash
php -S localhost:8000
```

Depois acesse `http://localhost:8000` no navegador.

### ⚠️ Importante

- O backend deve estar rodando na porta 3000 para que as funcionalidades de carrinho, pedidos, avaliações e contato funcionem
- Se você mudar a porta do backend, atualize a constante `API_URL` no arquivo `script.js`

## 🎨 Seções do Site

### 🏠 Hero Section
- Apresentação principal com animação de fumaça de café
- Call-to-action para o menu

### 📖 Menu
- **Cafés**: Espresso, Cappuccino, Latte Art
- **Bebidas**: Limonada Suíça, Smoothie, Chá Gelado
- **Doces**: Brownie, Torta de Limão, Bolo de Chocolate
- **Salgados**: Croissant, Pão de Queijo, Quiche Lorraine

### 🏡 Ambiente
- Espaço Acolhedor
- Área Externa
- Espaço de Trabalho

### 🎉 Eventos
- Noites Musicais
- Workshop de Café
- Degustações

### 📞 Contato
- Informações de contato
- Redes sociais
- Localização

## 📱 Responsividade

O site é totalmente responsivo com breakpoints para:

- **Desktop**: > 1024px
- **Tablet**: 768px - 1024px
- **Mobile**: 480px - 768px
- **Mobile Pequeno**: < 480px

## 🌐 Compatibilidade de Navegadores

- ✅ Chrome (últimas versões)
- ✅ Firefox (últimas versões)
- ✅ Safari (últimas versões)
- ✅ Edge (últimas versões)
- ✅ Navegadores móveis (iOS Safari, Chrome Mobile)

*Inclui polyfills para recursos modernos em navegadores antigos*

## 🎯 Recursos de Performance

- **Lazy Loading**: Imagens carregadas sob demanda
- **Request Animation Frame**: Animações otimizadas
- **Intersection Observer**: Detecção eficiente de elementos visíveis
- **CSS Optimizations**: Uso de `will-change` e `transform` para aceleração por GPU

## 🔧 Personalização

### Cores

As cores principais podem ser alteradas no arquivo `style.css`:

```css
/* Cores principais */
--primary-dark: #2c1810;      /* Marrom escuro */
--primary-gold: #c1a173;      /* Dourado */
--primary-light: #ffe0b2;     /* Bege claro */
--text-dark: #3e2723;         /* Texto escuro */
--text-light: #6d4c41;        /* Texto médio */
```

### Conteúdo

Edite o arquivo `index.html` para alterar:
- Textos e descrições
- Preços dos produtos
- Informações de contato
- Links de redes sociais

### Imagens

Substitua as imagens na pasta `img/` mantendo os mesmos nomes ou atualize as referências no HTML.

## 🔌 API Endpoints

### Pedidos
- `POST /api/orders` - Criar novo pedido
- `GET /api/orders` - Listar todos os pedidos (admin)
- `GET /api/orders/:id` - Buscar pedido por ID (admin)
- `PATCH /api/orders/:id/status` - Atualizar status do pedido (admin)

### Pagamento
- `POST /api/payment/process` - Processar pagamento de um pedido

### Avaliações
- `POST /api/ratings` - Criar nova avaliação
- `GET /api/ratings/:productId` - Buscar avaliações de um produto
- `GET /api/ratings` - Listar todas as avaliações (admin)
- `DELETE /api/ratings/:id` - Deletar avaliação (admin)

### Contato
- `POST /api/contact` - Enviar mensagem de contato
- `GET /api/contact` - Listar mensagens (admin)
- `PATCH /api/contact/:id/read` - Marcar mensagem como lida (admin)

### Administração
- `POST /api/admin/login` - Login do administrador
- `GET /api/admin/verify` - Verificar token de autenticação
- `GET /api/admin/settings` - Obter configurações (admin)
- `POST /api/admin/settings` - Salvar configurações (admin)
- `POST /api/admin/password` - Alterar senha (admin)

### Saúde
- `GET /api/health` - Verificar status da API

## 📝 Licença

Este projeto está sob a licença MIT. Sinta-se livre para usar, modificar e distribuir.

## 👨‍💻 Desenvolvimento

### Funcionalidades Implementadas

- [x] Sistema de carrinho de compras
- [x] Integração com API de pedidos
- [x] Formulário de contato funcional
- [x] Sistema de avaliações
- [x] Sistema de autenticação
- [x] Painel administrativo
- [x] Integração com gateway de pagamento

### Melhorias Futuras

- [ ] Modo escuro/claro
- [ ] PWA (Progressive Web App)
- [ ] Integração com banco de dados (PostgreSQL/MongoDB)
- [ ] Integração real com Stripe/Mercado Pago/PagSeguro
- [ ] Envio de emails automáticos
- [ ] Relatórios e gráficos avançados
- [ ] Sistema de cupons de desconto
- [ ] Programa de fidelidade

## 🔐 Painel Administrativo

O projeto inclui um painel administrativo completo para gerenciar pedidos, avaliações e mensagens.

### Acessar o Painel

1. Abra o arquivo `admin.html` no navegador
2. Faça login com as credenciais padrão:
   - **Usuário:** `admin`
   - **Senha:** `admin123`

⚠️ **Importante:** Altere a senha padrão em produção!

### Funcionalidades do Painel

- **Dashboard:** Visão geral com estatísticas e gráficos
- **Pedidos:** Gerenciar pedidos, atualizar status
- **Avaliações:** Visualizar e gerenciar avaliações dos produtos
- **Mensagens:** Ver e marcar mensagens de contato como lidas
- **Configurações:** Configurar gateway de pagamento e alterar senha

## 💳 Gateway de Pagamento

O sistema suporta integração com múltiplos gateways de pagamento:

- **Stripe** - Cartões de crédito/débito internacionais
- **Mercado Pago** - Popular no Brasil e América Latina
- **PagSeguro** - Gateway brasileiro
- **Simulado** - Modo de desenvolvimento (padrão)

### Configurar Gateway

1. Acesse o painel administrativo
2. Vá em **Configurações > Gateway de Pagamento**
3. Selecione o provedor desejado
4. Insira as chaves de API (pública e secreta)
5. Salve as configurações

### Métodos de Pagamento Suportados

- Cartão de Crédito/Débito
- PIX
- Dinheiro (na entrega)

**Nota:** A integração atual usa modo simulado. Para produção, descomente e configure as funções de pagamento no `server.js`.

## 📧 Contato

Para dúvidas ou sugestões sobre o projeto, entre em contato através dos canais disponíveis no rodapé do site.

---

**Desenvolvido com ☕ e ❤️ para amantes de café**

