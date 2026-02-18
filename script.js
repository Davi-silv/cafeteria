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