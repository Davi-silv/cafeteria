const API_URL = 'http://localhost:3000/api';
let authToken = localStorage.getItem('adminToken') || null;

// Verificar autenticação ao carregar
document.addEventListener('DOMContentLoaded', () => {
    if (authToken) {
        verifyAuth();
    } else {
        showLogin();
    }
});

// Login
document.getElementById('loginForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('adminUsername').value;
    const password = document.getElementById('adminPassword').value;
    const errorDiv = document.getElementById('loginError');

    try {
        const response = await fetch(`${API_URL}/admin/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        });

        const data = await response.json();

        if (response.ok) {
            authToken = data.token;
            localStorage.setItem('adminToken', authToken);
            showAdminPanel();
        } else {
            errorDiv.textContent = data.error || 'Credenciais inválidas';
            errorDiv.classList.add('show');
        }
    } catch (error) {
        errorDiv.textContent = 'Erro ao conectar com o servidor';
        errorDiv.classList.add('show');
    }
});

// Verificar autenticação
async function verifyAuth() {
    try {
        const response = await fetch(`${API_URL}/admin/verify`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });

        if (response.ok) {
            showAdminPanel();
        } else {
            showLogin();
        }
    } catch (error) {
        showLogin();
    }
}

// Logout
document.getElementById('logoutBtn')?.addEventListener('click', () => {
    authToken = null;
    localStorage.removeItem('adminToken');
    showLogin();
});

// Mostrar/Ocultar telas
function showLogin() {
    document.getElementById('loginScreen').style.display = 'flex';
    document.getElementById('adminPanel').style.display = 'none';
}

function showAdminPanel() {
    document.getElementById('loginScreen').style.display = 'none';
    document.getElementById('adminPanel').style.display = 'flex';
    loadDashboard();
    initNavigation();
}

// Navegação
function initNavigation() {
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const section = item.getAttribute('data-section');
            
            // Atualizar nav ativa
            document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');
            
            // Mostrar seção
            document.querySelectorAll('.content-section').forEach(sec => sec.classList.remove('active'));
            document.getElementById(section).classList.add('active');
            
            // Atualizar título
            document.getElementById('pageTitle').textContent = item.textContent.trim();
            
            // Carregar dados da seção
            loadSection(section);
        });
    });
}

function loadSection(section) {
    switch(section) {
        case 'dashboard':
            loadDashboard();
            break;
        case 'orders':
            loadOrders();
            break;
        case 'ratings':
            loadRatings();
            break;
        case 'contacts':
            loadContacts();
            break;
        case 'settings':
            loadSettings();
            break;
    }
}

// Dashboard
async function loadDashboard() {
    try {
        const [ordersRes, ratingsRes, contactsRes] = await Promise.all([
            fetch(`${API_URL}/orders`, {
                headers: { 'Authorization': `Bearer ${authToken}` }
            }),
            fetch(`${API_URL}/ratings`, {
                headers: { 'Authorization': `Bearer ${authToken}` }
            }),
            fetch(`${API_URL}/contact`, {
                headers: { 'Authorization': `Bearer ${authToken}` }
            })
        ]);

        const orders = await ordersRes.json();
        const ratings = await ratingsRes.json();
        const contacts = await contactsRes.json();

        // Estatísticas
        const totalOrders = orders.orders?.length || 0;
        const totalRevenue = orders.orders?.reduce((sum, o) => sum + (o.total || 0), 0) || 0;
        const totalRatings = ratings.ratings?.length || 0;
        const unreadContacts = contacts.contacts?.filter(c => !c.read).length || 0;

        document.getElementById('totalOrders').textContent = totalOrders;
        document.getElementById('totalRevenue').textContent = `R$ ${totalRevenue.toFixed(2).replace('.', ',')}`;
        document.getElementById('totalRatings').textContent = totalRatings;
        document.getElementById('unreadContacts').textContent = unreadContacts;

        // Badges
        document.getElementById('ordersBadge').textContent = totalOrders;
        document.getElementById('contactsBadge').textContent = unreadContacts;

        // Pedidos recentes
        const recentOrders = orders.orders?.slice(0, 5) || [];
        const recentOrdersDiv = document.getElementById('recentOrders');
        if (recentOrders.length > 0) {
            recentOrdersDiv.innerHTML = recentOrders.map(order => `
                <div style="padding: 0.8rem; border-bottom: 1px solid #e0e0e0;">
                    <strong>#${order.id}</strong> - ${order.name} - 
                    <span class="status-badge status-${order.status}">${order.status}</span>
                    <div style="color: #6d4c41; font-size: 0.9rem; margin-top: 0.3rem;">
                        R$ ${order.total.toFixed(2).replace('.', ',')} - 
                        ${new Date(order.createdAt).toLocaleDateString('pt-BR')}
                    </div>
                </div>
            `).join('');
        } else {
            recentOrdersDiv.innerHTML = '<p class="empty-state">Nenhum pedido ainda</p>';
        }

        // Status dos pedidos
        const statusCounts = {};
        orders.orders?.forEach(order => {
            statusCounts[order.status] = (statusCounts[order.status] || 0) + 1;
        });
        const statusDiv = document.getElementById('ordersStatus');
        statusDiv.innerHTML = Object.entries(statusCounts).map(([status, count]) => `
            <div style="padding: 0.8rem; border-bottom: 1px solid #e0e0e0; display: flex; justify-content: space-between;">
                <span class="status-badge status-${status}">${status}</span>
                <strong>${count}</strong>
            </div>
        `).join('') || '<p class="empty-state">Nenhum pedido ainda</p>';

    } catch (error) {
        console.error('Erro ao carregar dashboard:', error);
    }
}

// Pedidos
async function loadOrders() {
    const filter = document.getElementById('orderStatusFilter')?.value || 'all';
    
    try {
        const response = await fetch(`${API_URL}/orders`, {
            headers: { 'Authorization': `Bearer ${authToken}` }
        });
        const data = await response.json();
        
        let orders = data.orders || [];
        if (filter !== 'all') {
            orders = orders.filter(o => o.status === filter);
        }

        const tbody = document.getElementById('ordersTableBody');
        if (orders.length > 0) {
            tbody.innerHTML = orders.map(order => {
                const deliveryTypeLabels = {
                    'retirada': '<i class="fas fa-walking"></i> Retirada',
                    'consumo': '<i class="fas fa-utensils"></i> Consumo',
                    'entrega': '<i class="fas fa-truck"></i> Entrega'
                };
                const deliveryTypeLabel = deliveryTypeLabels[order.deliveryType] || order.deliveryType || 'N/A';
                
                return `
                <tr>
                    <td>#${order.id}</td>
                    <td>${order.name}</td>
                    <td>${order.items.length} item(ns)</td>
                    <td>R$ ${order.total.toFixed(2).replace('.', ',')}</td>
                    <td><span class="status-badge status-${order.status}">${order.status}</span></td>
                    <td>${deliveryTypeLabel}</td>
                    <td>${new Date(order.createdAt).toLocaleDateString('pt-BR')}</td>
                    <td>
                        <button class="btn-action btn-info" onclick="viewOrder('${order.id}')">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="btn-action btn-primary" onclick="updateOrderStatus('${order.id}', 'processando')">
                            Processar
                        </button>
                        <button class="btn-action btn-success" onclick="updateOrderStatus('${order.id}', 'entregue')">
                            Entregue
                        </button>
                    </td>
                </tr>
            `;
            }).join('');
        } else {
            tbody.innerHTML = '<tr><td colspan="7" class="empty-state">Nenhum pedido encontrado</td></tr>';
        }
    } catch (error) {
        console.error('Erro ao carregar pedidos:', error);
    }
}

document.getElementById('orderStatusFilter')?.addEventListener('change', loadOrders);

async function viewOrder(orderId) {
    try {
        const response = await fetch(`${API_URL}/orders/${orderId}`, {
            headers: { 'Authorization': `Bearer ${authToken}` }
        });
        const data = await response.json();
        const order = data.order;

        const modalContent = document.getElementById('orderModalContent');
        modalContent.innerHTML = `
            <div class="order-details">
                <div class="order-details-item">
                    <strong>ID:</strong> #${order.id}
                </div>
                <div class="order-details-item">
                    <strong>Cliente:</strong> ${order.name}
                </div>
                <div class="order-details-item">
                    <strong>E-mail:</strong> ${order.email}
                </div>
                <div class="order-details-item">
                    <strong>Telefone:</strong> ${order.phone}
                </div>
                <div class="order-details-item">
                    <strong>Tipo de Pedido:</strong> 
                    ${order.deliveryType === 'retirada' ? '<i class="fas fa-walking"></i> Retirada' : 
                      order.deliveryType === 'consumo' ? '<i class="fas fa-utensils"></i> Consumo no Local' : 
                      '<i class="fas fa-truck"></i> Entrega'}
                </div>
                <div class="order-details-item">
                    <strong>Endereço:</strong> ${order.address || 'N/A'}
                </div>
                <div class="order-details-item">
                    <strong>Status:</strong> <span class="status-badge status-${order.status}">${order.status}</span>
                </div>
                <div class="order-details-item">
                    <strong>Itens:</strong>
                    <ul style="margin-top: 0.5rem; margin-left: 1.5rem;">
                        ${order.items.map(item => `
                            <li>${item.name} x${item.quantity} - R$ ${(item.price * item.quantity).toFixed(2).replace('.', ',')}</li>
                        `).join('')}
                    </ul>
                </div>
                <div class="order-details-item">
                    <strong>Total:</strong> R$ ${order.total.toFixed(2).replace('.', ',')}
                </div>
                ${order.notes ? `
                    <div class="order-details-item">
                        <strong>Observações:</strong> ${order.notes}
                    </div>
                ` : ''}
                <div class="order-details-item">
                    <strong>Data:</strong> ${new Date(order.createdAt).toLocaleString('pt-BR')}
                </div>
            </div>
        `;

        document.getElementById('orderModal').classList.add('active');
    } catch (error) {
        console.error('Erro ao carregar pedido:', error);
    }
}

document.getElementById('orderModalClose')?.addEventListener('click', () => {
    document.getElementById('orderModal').classList.remove('active');
});

async function updateOrderStatus(orderId, status) {
    try {
        const response = await fetch(`${API_URL}/orders/${orderId}/status`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({ status })
        });

        if (response.ok) {
            loadOrders();
            loadDashboard();
        }
    } catch (error) {
        console.error('Erro ao atualizar status:', error);
    }
}

// Avaliações
async function loadRatings() {
    try {
        const response = await fetch(`${API_URL}/ratings`, {
            headers: { 'Authorization': `Bearer ${authToken}` }
        });
        const data = await response.json();
        const ratings = data.ratings || [];

        const tbody = document.getElementById('ratingsTableBody');
        if (ratings.length > 0) {
            tbody.innerHTML = ratings.map(rating => `
                <tr>
                    <td>Produto #${rating.productId}</td>
                    <td>
                        ${'★'.repeat(rating.rating)}${'☆'.repeat(5 - rating.rating)}
                    </td>
                    <td>${rating.comment || '-'}</td>
                    <td>${rating.name}</td>
                    <td>${new Date(rating.date).toLocaleDateString('pt-BR')}</td>
                    <td>
                        <button class="btn-action btn-danger" onclick="deleteRating('${rating.id}')">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `).join('');
        } else {
            tbody.innerHTML = '<tr><td colspan="6" class="empty-state">Nenhuma avaliação encontrada</td></tr>';
        }
    } catch (error) {
        console.error('Erro ao carregar avaliações:', error);
    }
}

async function deleteRating(ratingId) {
    if (!confirm('Tem certeza que deseja excluir esta avaliação?')) return;

    try {
        const response = await fetch(`${API_URL}/ratings/${ratingId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${authToken}` }
        });

        if (response.ok) {
            loadRatings();
            loadDashboard();
        }
    } catch (error) {
        console.error('Erro ao excluir avaliação:', error);
    }
}

// Contatos
async function loadContacts() {
    const filter = document.getElementById('contactFilter')?.value || 'all';
    
    try {
        const response = await fetch(`${API_URL}/contact`, {
            headers: { 'Authorization': `Bearer ${authToken}` }
        });
        const data = await response.json();
        
        let contacts = data.contacts || [];
        if (filter === 'unread') {
            contacts = contacts.filter(c => !c.read);
        } else if (filter === 'read') {
            contacts = contacts.filter(c => c.read);
        }

        const tbody = document.getElementById('contactsTableBody');
        if (contacts.length > 0) {
            tbody.innerHTML = contacts.map(contact => `
                <tr>
                    <td>${contact.name}</td>
                    <td>${contact.email}</td>
                    <td>${contact.subject}</td>
                    <td>${contact.message.substring(0, 50)}${contact.message.length > 50 ? '...' : ''}</td>
                    <td>${new Date(contact.createdAt).toLocaleDateString('pt-BR')}</td>
                    <td>${contact.read ? '<span style="color: #4caf50;">✓ Lida</span>' : '<span style="color: #f44336;">Não lida</span>'}</td>
                    <td>
                        ${!contact.read ? `
                            <button class="btn-action btn-success" onclick="markContactRead('${contact.id}')">
                                Marcar como lida
                            </button>
                        ` : ''}
                    </td>
                </tr>
            `).join('');
        } else {
            tbody.innerHTML = '<tr><td colspan="7" class="empty-state">Nenhuma mensagem encontrada</td></tr>';
        }
    } catch (error) {
        console.error('Erro ao carregar contatos:', error);
    }
}

document.getElementById('contactFilter')?.addEventListener('change', loadContacts);

async function markContactRead(contactId) {
    try {
        const response = await fetch(`${API_URL}/contact/${contactId}/read`, {
            method: 'PATCH',
            headers: { 'Authorization': `Bearer ${authToken}` }
        });

        if (response.ok) {
            loadContacts();
            loadDashboard();
        }
    } catch (error) {
        console.error('Erro ao marcar como lida:', error);
    }
}

// Configurações
async function loadSettings() {
    try {
        const response = await fetch(`${API_URL}/admin/settings`, {
            headers: { 'Authorization': `Bearer ${authToken}` }
        });
        const data = await response.json();
        
        if (data.settings) {
            document.getElementById('paymentProvider').value = data.settings.paymentProvider || 'simulado';
            document.getElementById('paymentPublicKey').value = data.settings.paymentPublicKey || '';
            document.getElementById('paymentSecretKey').value = data.settings.paymentSecretKey || '';
        }
    } catch (error) {
        console.error('Erro ao carregar configurações:', error);
    }
}

document.getElementById('paymentSettingsForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const settings = {
        paymentProvider: document.getElementById('paymentProvider').value,
        paymentPublicKey: document.getElementById('paymentPublicKey').value,
        paymentSecretKey: document.getElementById('paymentSecretKey').value
    };

    try {
        const response = await fetch(`${API_URL}/admin/settings`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify(settings)
        });

        if (response.ok) {
            alert('Configurações salvas com sucesso!');
        }
    } catch (error) {
        console.error('Erro ao salvar configurações:', error);
        alert('Erro ao salvar configurações');
    }
});

document.getElementById('securitySettingsForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    if (newPassword !== confirmPassword) {
        alert('As senhas não coincidem');
        return;
    }

    try {
        const response = await fetch(`${API_URL}/admin/password`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({ password: newPassword })
        });

        if (response.ok) {
            alert('Senha alterada com sucesso!');
            document.getElementById('securitySettingsForm').reset();
        }
    } catch (error) {
        console.error('Erro ao alterar senha:', error);
        alert('Erro ao alterar senha');
    }
});

