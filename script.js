// Verificação de suporte a recursos modernos
const supportsIntersectionObserver = 'IntersectionObserver' in window;
const supportsSmooth = 'scrollBehavior' in document.documentElement.style;

// Polyfill para smooth scroll em navegadores antigos
function smoothScrollTo(element) {
    if (!supportsSmooth) {
        const targetPosition = element.getBoundingClientRect().top + window.pageYOffset;
        const startPosition = window.pageYOffset;
        const distance = targetPosition - startPosition;
        const duration = 1000;
        let start = null;

        window.requestAnimationFrame(step);

        function step(timestamp) {
            if (!start) start = timestamp;
            const progress = timestamp - start;
            window.scrollTo(0, easeInOutCubic(progress, startPosition, distance, duration));
            if (progress < duration) window.requestAnimationFrame(step);
        }
    } else {
        element.scrollIntoView({ behavior: 'smooth' });
    }
}

// Função de easing para animação suave
function easeInOutCubic(t, b, c, d) {
    t /= d/2;
    if (t < 1) return c/2*t*t*t + b;
    t -= 2;
    return c/2*(t*t*t + 2) + b;
}

// Animação suave ao rolar para as seções
document.querySelectorAll('nav a').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const targetId = this.getAttribute('href');
        const targetSection = document.querySelector(targetId);
        if (targetSection) {
            smoothScrollTo(targetSection);
        }
    });
});

// Navbar com detecção de scroll otimizada
let lastScrollTop = 0;
const header = document.querySelector('header');
const scrollThreshold = 100;
let ticking = false;

window.addEventListener('scroll', () => {
    if (!ticking) {
        window.requestAnimationFrame(() => {
            const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
            if (scrollTop > scrollThreshold) {
                header.style.backgroundColor = '#2c1810';
                header.style.boxShadow = '0 2px 10px rgba(0,0,0,0.1)';
            } else {
                header.style.backgroundColor = 'transparent';
                header.style.boxShadow = 'none';
            }
            lastScrollTop = scrollTop;
            ticking = false;
        });
        ticking = true;
    }
});

// Botão "Voltar ao topo" otimizado
const backToTopButton = document.createElement('button');
backToTopButton.innerHTML = '↑';
backToTopButton.className = 'back-to-top';
document.body.appendChild(backToTopButton);

backToTopButton.addEventListener('click', () => {
    if (supportsSmooth) {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    } else {
        smoothScrollTo(document.body);
    }
});

// Otimização do evento de scroll
let scrollTimeout;
window.addEventListener('scroll', () => {
    if (scrollTimeout) {
        window.cancelAnimationFrame(scrollTimeout);
    }

    scrollTimeout = window.requestAnimationFrame(() => {
        if (window.pageYOffset > 500) {
            backToTopButton.style.display = 'block';
        } else {
            backToTopButton.style.display = 'none';
        }
    });
});

// Animação de entrada dos cards com fallback
if (supportsIntersectionObserver) {
    const observerOptions = {
        threshold: 0.2,
        rootMargin: '50px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('card-visible');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    document.querySelectorAll('.card').forEach(card => {
        card.classList.add('card-animated');
        observer.observe(card);
    });
} else {
    // Fallback para navegadores sem suporte a IntersectionObserver
    document.querySelectorAll('.card').forEach(card => {
        card.classList.add('card-visible');
    });
}

// Sistema de armazenamento com verificação de suporte
function isStorageAvailable(type) {
    try {
        const storage = window[type];
        const x = '__storage_test__';
        storage.setItem(x, x);
        storage.removeItem(x);
        return true;
    } catch(e) {
        return false;
    }
}

const hasLocalStorage = isStorageAvailable('localStorage');

// Contador de visitas com fallback
function updateVisitCount(productId) {
    if (!hasLocalStorage) return;
    
    let count = localStorage.getItem(productId) || 0;
    count = parseInt(count) + 1;
    try {
        localStorage.setItem(productId, count);
        const countElement = document.querySelector(`#${productId} .visit-count`);
        if (countElement) {
            countElement.textContent = `${count} visualizações`;
        }
    } catch(e) {
        console.warn('Erro ao salvar contagem:', e);
    }
}

// Sistema de favoritos com verificação de suporte
function toggleFavorite(productId) {
    if (!hasLocalStorage) {
        alert('Seu navegador não suporta favoritos. Por favor, atualize para uma versão mais recente.');
        return;
    }

    try {
        const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
        const productElement = document.querySelector(`#${productId}`);
        const favoriteBtn = productElement.querySelector('.favorite-btn');
        
        if (favorites.includes(productId)) {
            const index = favorites.indexOf(productId);
            favorites.splice(index, 1);
            favoriteBtn.classList.remove('active');
        } else {
            favorites.push(productId);
            favoriteBtn.classList.add('active');
        }
        
        localStorage.setItem('favorites', JSON.stringify(favorites));
    } catch(e) {
        console.warn('Erro ao gerenciar favoritos:', e);
    }
}

// Carregamento lazy de imagens com fallback
document.addEventListener('DOMContentLoaded', () => {
    if (supportsIntersectionObserver) {
        const lazyImages = document.querySelectorAll('img[data-src]');
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.removeAttribute('data-src');
                    observer.unobserve(img);
                }
            });
        });
        
        lazyImages.forEach(img => imageObserver.observe(img));
    } else {
        // Fallback para navegadores sem suporte
        document.querySelectorAll('img[data-src]').forEach(img => {
            img.src = img.dataset.src;
            img.removeAttribute('data-src');
        });
    }
});

// Controle das categorias do menu
document.addEventListener('DOMContentLoaded', () => {
    const menuCategories = document.querySelectorAll('.menu-category');
    const menuItems = document.querySelectorAll('.menu-items');

    function showCategory(categoryId) {
        // Esconde todas as categorias
        menuItems.forEach(item => {
            item.classList.add('hidden');
        });

        // Remove a classe active de todos os botões
        menuCategories.forEach(cat => {
            cat.classList.remove('active');
        });

        // Mostra a categoria selecionada
        const selectedCategory = document.getElementById(categoryId);
        const selectedButton = document.querySelector(`[data-category="${categoryId}"]`);
        
        if (selectedCategory) {
            selectedCategory.classList.remove('hidden');
        }
        if (selectedButton) {
            selectedButton.classList.add('active');
        }
    }

    // Adiciona evento de clique para cada botão de categoria
    menuCategories.forEach(category => {
        category.addEventListener('click', () => {
            const categoryId = category.getAttribute('data-category');
            showCategory(categoryId);
        });
    });

    // Animação suave ao mostrar os itens do menu
    const menuSection = document.querySelector('.menu-section');
    const menuObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const menuItems = entry.target.querySelectorAll('.menu-item');
                menuItems.forEach((item, index) => {
                    setTimeout(() => {
                        item.style.opacity = '1';
                        item.style.transform = 'translateY(0)';
                    }, index * 100);
                });
            }
        });
    }, { threshold: 0.2 });

    if (menuSection) {
        menuObserver.observe(menuSection);
    }
}); 
function resizeSmokeCanvas() {
    const canvas = document.getElementById('coffee-smoke');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeSmokeCanvas();
  window.addEventListener('resize', resizeSmokeCanvas);
  
  const canvas = document.getElementById('coffee-smoke');
  const ctx = canvas.getContext('2d');
  
  class SmokeParticle {
    constructor() {
      this.reset();
    }
    reset() {
      this.x = window.innerWidth / 2 + (Math.random() - 0.5) * 80;
      this.y = window.innerHeight * 0.7 + Math.random() * 20;
      this.radius = 18 + Math.random() * 18;
      this.alpha = 0.18 + Math.random() * 0.12;
      this.speed = 0.5 + Math.random() * 0.7;
      this.dx = (Math.random() - 0.5) * 0.6;
      this.life = 0;
      this.maxLife = 120 + Math.random() * 60;
    }
    update() {
      this.x += this.dx;
      this.y -= this.speed;
      this.life++;
      if (this.life > this.maxLife) this.reset();
    }
    draw(ctx) {
      ctx.save();
      ctx.globalAlpha = this.alpha * (1 - this.life / this.maxLife);
      const grad = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.radius);
      grad.addColorStop(0, 'rgba(200,200,200,0.5)');
      grad.addColorStop(1, 'rgba(200,200,200,0)');
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.restore();
    }
  }
  
  const particles = [];
  for (let i = 0; i < 18; i++) {
    particles.push(new SmokeParticle());
  }
  
  function animateSmoke() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const p of particles) {
      p.update();
      p.draw(ctx);
    }
    requestAnimationFrame(animateSmoke);
  }
  animateSmoke();

// ==================== CARRINHO DE COMPRAS ====================
let cart = JSON.parse(localStorage.getItem('cart')) || [];
const API_URL = 'http://localhost:3000/api';

// Inicializar carrinho
function initCart() {
    updateCartCount();
    renderCart();
    
    // Event listeners do carrinho
    document.getElementById('cartToggle')?.addEventListener('click', toggleCart);
    document.getElementById('cartClose')?.addEventListener('click', toggleCart);
    document.getElementById('cartOverlay')?.addEventListener('click', toggleCart);
    document.getElementById('checkoutBtn')?.addEventListener('click', openCheckout);
    document.getElementById('checkoutClose')?.addEventListener('click', closeCheckout);
    
    // Fechar modal ao clicar no overlay
    document.getElementById('checkoutModal')?.addEventListener('click', (e) => {
        if (e.target.id === 'checkoutModal') {
            closeCheckout();
        }
    });
}

function toggleCart() {
    const sidebar = document.getElementById('cartSidebar');
    const overlay = document.getElementById('cartOverlay');
    sidebar?.classList.toggle('active');
    overlay?.classList.toggle('active');
}

function addToCart(id, name, price, image) {
    const existingItem = cart.find(item => item.id === id);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id,
            name,
            price: parseFloat(price),
            image,
            quantity: 1
        });
    }
    
    saveCart();
    updateCartCount();
    renderCart();
    
    // Feedback visual
    showNotification(`${name} adicionado ao carrinho!`);
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    saveCart();
    updateCartCount();
    renderCart();
}

function updateCartQuantity(id, change) {
    const item = cart.find(item => item.id === id);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(id);
        } else {
            saveCart();
            updateCartCount();
            renderCart();
        }
    }
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function updateCartCount() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    const countElement = document.getElementById('cartCount');
    if (countElement) {
        countElement.textContent = count;
    }
}

function renderCart() {
    const cartItems = document.getElementById('cartItems');
    const checkoutBtn = document.getElementById('checkoutBtn');
    
    if (!cartItems) return;
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="cart-empty">Seu carrinho está vazio</p>';
        if (checkoutBtn) checkoutBtn.disabled = true;
        return;
    }
    
    if (checkoutBtn) checkoutBtn.disabled = false;
    
    cartItems.innerHTML = cart.map(item => `
        <div class="cart-item">
            <img src="${item.image}" alt="${item.name}">
            <div class="cart-item-info">
                <h4>${item.name}</h4>
                <p>R$ ${item.price.toFixed(2)}</p>
                <div class="cart-item-controls">
                    <button onclick="updateCartQuantity(${item.id}, -1)">-</button>
                    <span class="cart-item-quantity">${item.quantity}</span>
                    <button onclick="updateCartQuantity(${item.id}, 1)">+</button>
                </div>
            </div>
            <button class="cart-item-remove" onclick="removeFromCart(${item.id})">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `).join('');
    
    // Atualizar total
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const totalElement = document.getElementById('cartTotal');
    if (totalElement) {
        totalElement.textContent = `R$ ${total.toFixed(2).replace('.', ',')}`;
    }
}

function openCheckout() {
    const modal = document.getElementById('checkoutModal');
    const summary = document.getElementById('checkoutSummary');
    const total = document.getElementById('checkoutTotal');
    
    if (!modal || !summary) return;
    
    const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    summary.innerHTML = cart.map(item => `
        <div class="checkout-summary-item">
            <span>${item.name} x${item.quantity}</span>
            <span>R$ ${(item.price * item.quantity).toFixed(2).replace('.', ',')}</span>
        </div>
    `).join('');
    
    if (total) {
        total.textContent = `R$ ${totalPrice.toFixed(2).replace('.', ',')}`;
    }
    
    // Adicionar classe active com pequeno delay para garantir animação
    setTimeout(() => {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden'; // Prevenir scroll do body
    }, 10);
    
    toggleCart();
}

function closeCheckout() {
    const modal = document.getElementById('checkoutModal');
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = ''; // Restaurar scroll do body
    }
}

// Formulário de checkout
document.addEventListener('DOMContentLoaded', () => {
    const checkoutForm = document.getElementById('checkoutForm');
    const paymentMethod = document.getElementById('paymentMethod');
    const paymentDetails = document.getElementById('paymentDetails');
    const addressGroup = document.getElementById('addressGroup');
    const customerAddress = document.getElementById('customerAddress');
    const deliveryOptions = document.querySelectorAll('input[name="deliveryType"]');
    
    // Mostrar/ocultar campo de endereço baseado no tipo de pedido
    if (deliveryOptions) {
        deliveryOptions.forEach(option => {
            option.addEventListener('change', (e) => {
                if (e.target.value === 'entrega') {
                    addressGroup.style.display = 'block';
                    customerAddress.required = true;
                } else {
                    addressGroup.style.display = 'none';
                    customerAddress.required = false;
                    customerAddress.value = '';
                }
            });
        });
    }
    
    // Mostrar/ocultar detalhes do cartão
    if (paymentMethod) {
        paymentMethod.addEventListener('change', (e) => {
            if (e.target.value === 'cartao') {
                paymentDetails.style.display = 'block';
                document.getElementById('cardNumber').required = true;
                document.getElementById('cardExpiry').required = true;
                document.getElementById('cardCVC').required = true;
            } else {
                paymentDetails.style.display = 'none';
                document.getElementById('cardNumber').required = false;
                document.getElementById('cardExpiry').required = false;
                document.getElementById('cardCVC').required = false;
            }
        });
    }
    
    // Formatação do número do cartão
    const cardNumber = document.getElementById('cardNumber');
    if (cardNumber) {
        cardNumber.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\s/g, '');
            value = value.replace(/(.{4})/g, '$1 ').trim();
            e.target.value = value;
        });
    }
    
    // Formatação da validade
    const cardExpiry = document.getElementById('cardExpiry');
    if (cardExpiry) {
        cardExpiry.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length >= 2) {
                value = value.substring(0, 2) + '/' + value.substring(2, 4);
            }
            e.target.value = value;
        });
    }
    
    // Apenas números no CVC
    const cardCVC = document.getElementById('cardCVC');
    if (cardCVC) {
        cardCVC.addEventListener('input', (e) => {
            e.target.value = e.target.value.replace(/\D/g, '');
        });
    }
    
    if (checkoutForm) {
        checkoutForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const paymentMethodValue = document.getElementById('paymentMethod').value;
            if (!paymentMethodValue) {
                showNotification('Por favor, selecione um método de pagamento.', 'error');
                return;
            }
            
            const deliveryType = document.querySelector('input[name="deliveryType"]:checked')?.value;
            if (!deliveryType) {
                showNotification('Por favor, selecione o tipo de pedido.', 'error');
                return;
            }
            
            const formData = {
                name: document.getElementById('customerName').value,
                email: document.getElementById('customerEmail').value,
                phone: document.getElementById('customerPhone').value,
                address: deliveryType === 'entrega' ? document.getElementById('customerAddress').value : '',
                deliveryType: deliveryType,
                notes: document.getElementById('orderNotes').value,
                items: cart,
                total: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)
            };
            
            try {
                // Criar pedido
                const orderResponse = await fetch(`${API_URL}/orders`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(formData)
                });
                
                const orderResult = await orderResponse.json();
                
                if (!orderResponse.ok) {
                    showNotification('Erro ao processar pedido. Tente novamente.', 'error');
                    return;
                }
                
                // Processar pagamento
                let paymentData = {};
                if (paymentMethodValue === 'cartao') {
                    paymentData = {
                        cardNumber: document.getElementById('cardNumber').value.replace(/\s/g, ''),
                        cardExpiry: document.getElementById('cardExpiry').value,
                        cardCVC: document.getElementById('cardCVC').value
                    };
                }
                
                const paymentResponse = await fetch(`${API_URL}/payment/process`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        orderId: orderResult.orderId,
                        paymentMethod: paymentMethodValue,
                        paymentData: paymentData
                    })
                });
                
                const paymentResult = await paymentResponse.json();
                
                if (paymentResponse.ok) {
                    showNotification('Pedido e pagamento processados com sucesso!', 'success');
                    cart = [];
                    saveCart();
                    updateCartCount();
                    renderCart();
                    closeCheckout();
                    checkoutForm.reset();
                    paymentDetails.style.display = 'none';
                    addressGroup.style.display = 'none';
                    customerAddress.required = false;
                } else {
                    showNotification(paymentResult.error || 'Erro ao processar pagamento. O pedido foi criado, mas o pagamento falhou.', 'error');
                }
            } catch (error) {
                console.error('Erro:', error);
                showNotification('Erro ao conectar com o servidor. Verifique se o backend está rodando.', 'error');
            }
        });
    }
    
    initCart();
});

// ==================== SISTEMA DE AVALIAÇÕES ====================
function initRatings() {
    document.querySelectorAll('.ratings-container').forEach(container => {
        const productId = container.getAttribute('data-product-id');
        if (productId) {
            loadRatings(productId, container);
            renderRatingForm(productId, container);
        }
    });
}

function loadRatings(productId, container) {
    fetch(`${API_URL}/ratings/${productId}`)
        .then(res => res.json())
        .then(data => {
            if (data.ratings && data.ratings.length > 0) {
                const average = data.average || 0;
                const count = data.ratings.length;
                
                const ratingDisplay = document.createElement('div');
                ratingDisplay.className = 'rating-display';
                ratingDisplay.innerHTML = `
                    <div class="rating-stars">
                        ${renderStars(average)}
                    </div>
                    <span class="rating-average">${average.toFixed(1)}</span>
                    <span class="rating-count">(${count} avaliações)</span>
                `;
                
                const ratingList = document.createElement('div');
                ratingList.className = 'rating-list';
                ratingList.innerHTML = data.ratings.map(rating => `
                    <div class="rating-item">
                        <div class="rating-item-header">
                            <span class="rating-item-name">${rating.name || 'Anônimo'}</span>
                            <div class="rating-stars">
                                ${renderStars(rating.rating)}
                            </div>
                            <span class="rating-item-date">${new Date(rating.date).toLocaleDateString('pt-BR')}</span>
                        </div>
                        ${rating.comment ? `<div class="rating-item-comment">${rating.comment}</div>` : ''}
                    </div>
                `).join('');
                
                container.appendChild(ratingDisplay);
                container.appendChild(ratingList);
            }
        })
        .catch(err => {
            console.error('Erro ao carregar avaliações:', err);
        });
}

function renderRatingForm(productId, container) {
    const form = document.createElement('div');
    form.className = 'rating-form';
    form.innerHTML = `
        <div class="rating-form-title">Deixe sua avaliação:</div>
        <div class="rating-input" data-product-id="${productId}">
            <i class="fas fa-star" data-rating="1"></i>
            <i class="fas fa-star" data-rating="2"></i>
            <i class="fas fa-star" data-rating="3"></i>
            <i class="fas fa-star" data-rating="4"></i>
            <i class="fas fa-star" data-rating="5"></i>
        </div>
        <input type="text" class="rating-comment" placeholder="Comentário (opcional)" id="rating-comment-${productId}">
        <button class="btn-submit-rating" onclick="submitRating(${productId})">Enviar Avaliação</button>
    `;
    
    container.appendChild(form);
    
    // Event listeners para estrelas
    form.querySelectorAll('.rating-input i').forEach((star, index) => {
        star.addEventListener('mouseenter', () => {
            highlightStars(form.querySelector('.rating-input'), index + 1);
        });
        
        star.addEventListener('click', () => {
            const rating = index + 1;
            form.querySelector('.rating-input').setAttribute('data-selected', rating);
            highlightStars(form.querySelector('.rating-input'), rating);
        });
    });
    
    form.querySelector('.rating-input').addEventListener('mouseleave', () => {
        const selected = form.querySelector('.rating-input').getAttribute('data-selected') || 0;
        highlightStars(form.querySelector('.rating-input'), selected);
    });
}

function highlightStars(container, rating) {
    container.querySelectorAll('i').forEach((star, index) => {
        if (index < rating) {
            star.classList.add('active');
            star.classList.remove('empty');
        } else {
            star.classList.remove('active');
            star.classList.add('empty');
        }
    });
}

function renderStars(rating) {
    let stars = '';
    for (let i = 1; i <= 5; i++) {
        if (i <= Math.round(rating)) {
            stars += '<i class="fas fa-star"></i>';
        } else {
            stars += '<i class="fas fa-star empty"></i>';
        }
    }
    return stars;
}

async function submitRating(productId) {
    const container = document.querySelector(`.ratings-container[data-product-id="${productId}"]`);
    const ratingInput = container.querySelector('.rating-input');
    const selectedRating = ratingInput.getAttribute('data-selected');
    const comment = document.getElementById(`rating-comment-${productId}`)?.value || '';
    
    if (!selectedRating) {
        showNotification('Por favor, selecione uma avaliação.', 'error');
        return;
    }
    
    const ratingData = {
        productId: parseInt(productId),
        rating: parseInt(selectedRating),
        comment: comment.trim(),
        name: localStorage.getItem('userName') || 'Anônimo',
        date: new Date().toISOString()
    };
    
    try {
        const response = await fetch(`${API_URL}/ratings`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(ratingData)
        });
        
        const result = await response.json();
        
        if (response.ok) {
            showNotification('Avaliação enviada com sucesso!', 'success');
            container.innerHTML = '';
            loadRatings(productId, container);
            renderRatingForm(productId, container);
        } else {
            showNotification('Erro ao enviar avaliação.', 'error');
        }
    } catch (error) {
        console.error('Erro:', error);
        showNotification('Erro ao conectar com o servidor.', 'error');
    }
}

// ==================== FORMULÁRIO DE CONTATO ====================
document.addEventListener('DOMContentLoaded', () => {
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const formData = {
                name: document.getElementById('contactName').value,
                email: document.getElementById('contactEmail').value,
                subject: document.getElementById('contactSubject').value,
                message: document.getElementById('contactMessage').value
            };
            
            const statusDiv = document.getElementById('contactMessageStatus');
            
            try {
                const response = await fetch(`${API_URL}/contact`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(formData)
                });
                
                const result = await response.json();
                
                if (response.ok) {
                    statusDiv.textContent = 'Mensagem enviada com sucesso! Entraremos em contato em breve.';
                    statusDiv.className = 'success';
                    contactForm.reset();
                    
                    setTimeout(() => {
                        statusDiv.className = '';
                        statusDiv.textContent = '';
                    }, 5000);
                } else {
                    statusDiv.textContent = 'Erro ao enviar mensagem. Tente novamente.';
                    statusDiv.className = 'error';
                }
            } catch (error) {
                console.error('Erro:', error);
                statusDiv.textContent = 'Erro ao conectar com o servidor. Verifique se o backend está rodando.';
                statusDiv.className = 'error';
            }
        });
    }
    
    initRatings();
});

// ==================== NOTIFICAÇÕES ====================
function showNotification(message, type = 'success') {
    // Criar elemento de notificação
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: ${type === 'success' ? '#4caf50' : '#f44336'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 4000;
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Adicionar animações CSS para notificações
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);