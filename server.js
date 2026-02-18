const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Armazenamento em memória (em produção, usar banco de dados)
let orders = [];
let ratings = [];
let contacts = [];
let adminSettings = {
    username: 'admin',
    password: 'admin123', // Em produção, usar hash
    paymentProvider: 'simulado',
    paymentPublicKey: '',
    paymentSecretKey: ''
};
let adminTokens = {}; // Tokens de sessão

// Carregar dados salvos (se existirem)
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir);
}

function loadData() {
    try {
        if (fs.existsSync(path.join(dataDir, 'orders.json'))) {
            orders = JSON.parse(fs.readFileSync(path.join(dataDir, 'orders.json'), 'utf8'));
        }
        if (fs.existsSync(path.join(dataDir, 'ratings.json'))) {
            ratings = JSON.parse(fs.readFileSync(path.join(dataDir, 'ratings.json'), 'utf8'));
        }
        if (fs.existsSync(path.join(dataDir, 'contacts.json'))) {
            contacts = JSON.parse(fs.readFileSync(path.join(dataDir, 'contacts.json'), 'utf8'));
        }
        if (fs.existsSync(path.join(dataDir, 'settings.json'))) {
            const savedSettings = JSON.parse(fs.readFileSync(path.join(dataDir, 'settings.json'), 'utf8'));
            adminSettings = { ...adminSettings, ...savedSettings };
        }
    } catch (error) {
        console.error('Erro ao carregar dados:', error);
    }
}

function saveData() {
    try {
        fs.writeFileSync(path.join(dataDir, 'orders.json'), JSON.stringify(orders, null, 2));
        fs.writeFileSync(path.join(dataDir, 'ratings.json'), JSON.stringify(ratings, null, 2));
        fs.writeFileSync(path.join(dataDir, 'contacts.json'), JSON.stringify(contacts, null, 2));
        fs.writeFileSync(path.join(dataDir, 'settings.json'), JSON.stringify(adminSettings, null, 2));
    } catch (error) {
        console.error('Erro ao salvar dados:', error);
    }
}

// Middleware de autenticação
function authenticateAdmin(req, res, next) {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token || !adminTokens[token]) {
        return res.status(401).json({ error: 'Não autorizado' });
    }
    
    req.adminToken = token;
    next();
}

// Carregar dados ao iniciar
loadData();

// ==================== ROTAS DE PEDIDOS ====================

// Criar novo pedido
app.post('/api/orders', (req, res) => {
    try {
        const { name, email, phone, address, deliveryType, notes, items, total } = req.body;
        
        // Validação
        if (!name || !email || !phone || !items || items.length === 0) {
            return res.status(400).json({ 
                error: 'Campos obrigatórios faltando' 
            });
        }
        
        // Validar endereço apenas se for entrega
        if (deliveryType === 'entrega' && !address) {
            return res.status(400).json({ 
                error: 'Endereço é obrigatório para entrega' 
            });
        }
        
        // Validar tipo de entrega
        if (!deliveryType || !['retirada', 'consumo', 'entrega'].includes(deliveryType)) {
            return res.status(400).json({ 
                error: 'Tipo de pedido inválido' 
            });
        }
        
        const order = {
            id: Date.now().toString(),
            name,
            email,
            phone,
            address: address || (deliveryType === 'retirada' ? 'Retirada no balcão' : deliveryType === 'consumo' ? 'Consumo no local' : address),
            deliveryType: deliveryType,
            notes: notes || '',
            items,
            total: parseFloat(total),
            status: 'pendente',
            createdAt: new Date().toISOString()
        };
        
        orders.push(order);
        saveData();
        
        // Aqui você pode adicionar integração com serviço de email
        // sendOrderConfirmationEmail(order);
        
        res.status(201).json({
            success: true,
            message: 'Pedido criado com sucesso',
            orderId: order.id
        });
    } catch (error) {
        console.error('Erro ao criar pedido:', error);
        res.status(500).json({ error: 'Erro ao processar pedido' });
    }
});

// Listar todos os pedidos (para administração)
app.get('/api/orders', authenticateAdmin, (req, res) => {
    try {
        res.json({
            success: true,
            orders: orders
        });
    } catch (error) {
        console.error('Erro ao listar pedidos:', error);
        res.status(500).json({ error: 'Erro ao buscar pedidos' });
    }
});

// Buscar pedido por ID
app.get('/api/orders/:id', authenticateAdmin, (req, res) => {
    try {
        const order = orders.find(o => o.id === req.params.id);
        
        if (!order) {
            return res.status(404).json({ error: 'Pedido não encontrado' });
        }
        
        res.json({
            success: true,
            order
        });
    } catch (error) {
        console.error('Erro ao buscar pedido:', error);
        res.status(500).json({ error: 'Erro ao buscar pedido' });
    }
});

// Atualizar status do pedido
app.patch('/api/orders/:id/status', authenticateAdmin, (req, res) => {
    try {
        const { status } = req.body;
        const order = orders.find(o => o.id === req.params.id);
        
        if (!order) {
            return res.status(404).json({ error: 'Pedido não encontrado' });
        }
        
        order.status = status;
        order.updatedAt = new Date().toISOString();
        saveData();
        
        res.json({
            success: true,
            message: 'Status atualizado',
            order
        });
    } catch (error) {
        console.error('Erro ao atualizar status:', error);
        res.status(500).json({ error: 'Erro ao atualizar status' });
    }
});

// ==================== ROTAS DE AVALIAÇÕES ====================

// Criar nova avaliação
app.post('/api/ratings', (req, res) => {
    try {
        const { productId, rating, comment, name } = req.body;
        
        // Validação
        if (!productId || !rating || rating < 1 || rating > 5) {
            return res.status(400).json({ 
                error: 'Avaliação inválida' 
            });
        }
        
        const newRating = {
            id: Date.now().toString(),
            productId: parseInt(productId),
            rating: parseInt(rating),
            comment: comment || '',
            name: name || 'Anônimo',
            date: new Date().toISOString()
        };
        
        ratings.push(newRating);
        saveData();
        
        res.status(201).json({
            success: true,
            message: 'Avaliação criada com sucesso',
            rating: newRating
        });
    } catch (error) {
        console.error('Erro ao criar avaliação:', error);
        res.status(500).json({ error: 'Erro ao processar avaliação' });
    }
});

// Buscar avaliações de um produto
app.get('/api/ratings/:productId', (req, res) => {
    try {
        const productId = parseInt(req.params.productId);
        const productRatings = ratings.filter(r => r.productId === productId);
        
        // Calcular média
        const average = productRatings.length > 0
            ? productRatings.reduce((sum, r) => sum + r.rating, 0) / productRatings.length
            : 0;
        
        res.json({
            success: true,
            ratings: productRatings,
            average: average.toFixed(1),
            count: productRatings.length
        });
    } catch (error) {
        console.error('Erro ao buscar avaliações:', error);
        res.status(500).json({ error: 'Erro ao buscar avaliações' });
    }
});

// Listar todas as avaliações
app.get('/api/ratings', authenticateAdmin, (req, res) => {
    try {
        res.json({
            success: true,
            ratings: ratings
        });
    } catch (error) {
        console.error('Erro ao listar avaliações:', error);
        res.status(500).json({ error: 'Erro ao buscar avaliações' });
    }
});

// Deletar avaliação
app.delete('/api/ratings/:id', authenticateAdmin, (req, res) => {
    try {
        const index = ratings.findIndex(r => r.id === req.params.id);
        
        if (index === -1) {
            return res.status(404).json({ error: 'Avaliação não encontrada' });
        }
        
        ratings.splice(index, 1);
        saveData();
        
        res.json({
            success: true,
            message: 'Avaliação excluída'
        });
    } catch (error) {
        console.error('Erro ao excluir avaliação:', error);
        res.status(500).json({ error: 'Erro ao excluir avaliação' });
    }
});

// ==================== ROTAS DE CONTATO ====================

// Enviar mensagem de contato
app.post('/api/contact', (req, res) => {
    try {
        const { name, email, subject, message } = req.body;
        
        // Validação
        if (!name || !email || !subject || !message) {
            return res.status(400).json({ 
                error: 'Todos os campos são obrigatórios' 
            });
        }
        
        const contact = {
            id: Date.now().toString(),
            name,
            email,
            subject,
            message,
            createdAt: new Date().toISOString(),
            read: false
        };
        
        contacts.push(contact);
        saveData();
        
        // Aqui você pode adicionar integração com serviço de email
        // sendContactEmail(contact);
        
        res.status(201).json({
            success: true,
            message: 'Mensagem enviada com sucesso'
        });
    } catch (error) {
        console.error('Erro ao processar contato:', error);
        res.status(500).json({ error: 'Erro ao processar mensagem' });
    }
});

// Listar mensagens de contato (para administração)
app.get('/api/contact', authenticateAdmin, (req, res) => {
    try {
        res.json({
            success: true,
            contacts: contacts
        });
    } catch (error) {
        console.error('Erro ao listar contatos:', error);
        res.status(500).json({ error: 'Erro ao buscar mensagens' });
    }
});

// Marcar mensagem como lida
app.patch('/api/contact/:id/read', authenticateAdmin, (req, res) => {
    try {
        const contact = contacts.find(c => c.id === req.params.id);
        
        if (!contact) {
            return res.status(404).json({ error: 'Mensagem não encontrada' });
        }
        
        contact.read = true;
        saveData();
        
        res.json({
            success: true,
            message: 'Mensagem marcada como lida'
        });
    } catch (error) {
        console.error('Erro ao atualizar mensagem:', error);
        res.status(500).json({ error: 'Erro ao atualizar mensagem' });
    }
});

// ==================== ROTAS DE ADMINISTRAÇÃO ====================

// Login do admin
app.post('/api/admin/login', (req, res) => {
    try {
        const { username, password } = req.body;
        
        if (username === adminSettings.username && password === adminSettings.password) {
            const token = crypto.randomBytes(32).toString('hex');
            adminTokens[token] = {
                username,
                createdAt: new Date().toISOString()
            };
            
            res.json({
                success: true,
                token,
                message: 'Login realizado com sucesso'
            });
        } else {
            res.status(401).json({
                error: 'Credenciais inválidas'
            });
        }
    } catch (error) {
        console.error('Erro no login:', error);
        res.status(500).json({ error: 'Erro ao processar login' });
    }
});

// Verificar token
app.get('/api/admin/verify', authenticateAdmin, (req, res) => {
    res.json({
        success: true,
        message: 'Token válido'
    });
});

// Obter configurações
app.get('/api/admin/settings', authenticateAdmin, (req, res) => {
    res.json({
        success: true,
        settings: {
            paymentProvider: adminSettings.paymentProvider,
            paymentPublicKey: adminSettings.paymentPublicKey,
            // Não enviar chave secreta para o frontend
        }
    });
});

// Salvar configurações
app.post('/api/admin/settings', authenticateAdmin, (req, res) => {
    try {
        const { paymentProvider, paymentPublicKey, paymentSecretKey } = req.body;
        
        adminSettings.paymentProvider = paymentProvider || adminSettings.paymentProvider;
        adminSettings.paymentPublicKey = paymentPublicKey || adminSettings.paymentPublicKey;
        if (paymentSecretKey) {
            adminSettings.paymentSecretKey = paymentSecretKey;
        }
        
        saveData();
        
        res.json({
            success: true,
            message: 'Configurações salvas'
        });
    } catch (error) {
        console.error('Erro ao salvar configurações:', error);
        res.status(500).json({ error: 'Erro ao salvar configurações' });
    }
});

// Alterar senha
app.post('/api/admin/password', authenticateAdmin, (req, res) => {
    try {
        const { password } = req.body;
        
        if (!password || password.length < 6) {
            return res.status(400).json({ error: 'Senha deve ter pelo menos 6 caracteres' });
        }
        
        adminSettings.password = password;
        saveData();
        
        res.json({
            success: true,
            message: 'Senha alterada com sucesso'
        });
    } catch (error) {
        console.error('Erro ao alterar senha:', error);
        res.status(500).json({ error: 'Erro ao alterar senha' });
    }
});

// ==================== INTEGRAÇÃO COM GATEWAY DE PAGAMENTO ====================

// Processar pagamento
app.post('/api/payment/process', async (req, res) => {
    try {
        const { orderId, paymentMethod, paymentData } = req.body;
        
        const order = orders.find(o => o.id === orderId);
        if (!order) {
            return res.status(404).json({ error: 'Pedido não encontrado' });
        }
        
        // Processar pagamento baseado no provedor configurado
        const provider = adminSettings.paymentProvider || 'simulado';
        let paymentResult;
        
        switch (provider) {
            case 'stripe':
                paymentResult = await processStripePayment(order, paymentData);
                break;
            case 'mercadopago':
                paymentResult = await processMercadoPagoPayment(order, paymentData);
                break;
            case 'pagseguro':
                paymentResult = await processPagSeguroPayment(order, paymentData);
                break;
            case 'simulado':
            default:
                paymentResult = await processSimulatedPayment(order);
                break;
        }
        
        if (paymentResult.success) {
            order.paymentStatus = 'pago';
            order.paymentId = paymentResult.paymentId;
            order.paidAt = new Date().toISOString();
            saveData();
            
            res.json({
                success: true,
                message: 'Pagamento processado com sucesso',
                paymentId: paymentResult.paymentId
            });
        } else {
            res.status(400).json({
                error: paymentResult.error || 'Erro ao processar pagamento'
            });
        }
    } catch (error) {
        console.error('Erro ao processar pagamento:', error);
        res.status(500).json({ error: 'Erro ao processar pagamento' });
    }
});

// Funções de processamento de pagamento
async function processSimulatedPayment(order) {
    // Simulação de pagamento para desenvolvimento
    return {
        success: true,
        paymentId: `sim_${Date.now()}`,
        message: 'Pagamento simulado com sucesso'
    };
}

async function processStripePayment(order, paymentData) {
    // Integração com Stripe
    // const stripe = require('stripe')(adminSettings.paymentSecretKey);
    // const paymentIntent = await stripe.paymentIntents.create({
    //     amount: Math.round(order.total * 100), // em centavos
    //     currency: 'brl',
    //     payment_method: paymentData.paymentMethodId,
    //     confirm: true
    // });
    // return { success: true, paymentId: paymentIntent.id };
    
    // Por enquanto, retorna simulação
    return processSimulatedPayment(order);
}

async function processMercadoPagoPayment(order, paymentData) {
    // Integração com Mercado Pago
    // const mercadopago = require('mercadopago');
    // mercadopago.configurations.setAccessToken(adminSettings.paymentSecretKey);
    // const payment = await mercadopago.payment.save({
    //     transaction_amount: order.total,
    //     token: paymentData.token,
    //     description: `Pedido #${order.id}`,
    //     installments: 1,
    //     payment_method_id: paymentData.paymentMethodId,
    //     payer: { email: order.email }
    // });
    // return { success: payment.status === 'approved', paymentId: payment.id };
    
    // Por enquanto, retorna simulação
    return processSimulatedPayment(order);
}

async function processPagSeguroPayment(order, paymentData) {
    // Integração com PagSeguro
    // Implementar conforme documentação do PagSeguro
    
    // Por enquanto, retorna simulação
    return processSimulatedPayment(order);
}

// ==================== ROTA DE SAÚDE ====================
app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        message: 'API está funcionando',
        timestamp: new Date().toISOString()
    });
});

// ==================== INICIAR SERVIDOR ====================
app.listen(PORT, () => {
    console.log(`🚀 Servidor rodando na porta ${PORT}`);
    console.log(`📡 API disponível em http://localhost:${PORT}/api`);
    console.log(`💚 Health check: http://localhost:${PORT}/api/health`);
});

// Função auxiliar para envio de emails (opcional)
// Configure suas credenciais de email aqui
function sendOrderConfirmationEmail(order) {
    // Implementar envio de email usando nodemailer
    // Exemplo de configuração:
    /*
    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: 'seu-email@gmail.com',
            pass: 'sua-senha'
        }
    });
    
    const mailOptions = {
        from: 'seu-email@gmail.com',
        to: order.email,
        subject: `Pedido #${order.id} - Café Aconchego`,
        html: `
            <h2>Pedido Confirmado!</h2>
            <p>Olá ${order.name},</p>
            <p>Seu pedido foi recebido com sucesso!</p>
            <p><strong>Total: R$ ${order.total.toFixed(2)}</strong></p>
            <p>Status: ${order.status}</p>
        `
    };
    
    transporter.sendMail(mailOptions);
    */
}

function sendContactEmail(contact) {
    // Implementar envio de email para o administrador
    // Similar ao exemplo acima
}

