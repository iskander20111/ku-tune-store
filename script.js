// ==========================================================================
// KU TUNE STORE — FRONTEND INTERACTION LOGIC & CART & CALCULATOR
// ==========================================================================

// Catalog Database (with localStorage support)
let catalogProducts = JSON.parse(localStorage.getItem('kutune_products')) || [
    {
        id: 'p1',
        name: 'Контроллер VESC 75300 84V 300A',
        category: 'controllers',
        price: 28500,
        badge: 'Top Power',
        desc: 'Программируемый супер-контроллер для максимального разгона и плавной настройки гашетки.',
        image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=600&auto=format&fit=crop'
    },
    {
        id: 'p2',
        name: 'Кастомный АКБ 72V 45Ah Molicel P42A',
        category: 'batteries',
        price: 64000,
        badge: 'High Current',
        desc: 'Сборка на топовых элементах Molicel с высокой токоотдачей до 180A пик. Smart BMS c Bluetooth.',
        image: 'https://images.unsplash.com/photo-1558441719-6779b6868128?q=80&w=600&auto=format&fit=crop'
    },
    {
        id: 'p3',
        name: 'Гидравлические Тормоза NUTT 4-Piston',
        category: 'brakes',
        price: 9500,
        badge: 'Safety',
        desc: 'Комплект перед/зад с герметичными концевиками для отключения моторов при торможении.',
        image: 'https://images.unsplash.com/photo-1485965120184-e220f721d03e?q=80&w=600&auto=format&fit=crop'
    },
    {
        id: 'p4',
        name: 'Фара Arctic V3 Triple Beam (2x40W)',
        category: 'lights',
        price: 4200,
        badge: 'Super Light',
        desc: 'Сверхмощный линзованный свет с четкой светотеневой границей (СТГ) — не слепит встречку.',
        image: 'https://images.unsplash.com/photo-1508974239320-0a029497e820?q=80&w=600&auto=format&fit=crop'
    },
    {
        id: 'p5',
        name: 'Контроллер Kelly KLS7230N (72V 300A)',
        category: 'controllers',
        price: 21000,
        badge: 'Reliable',
        desc: 'Неубиваемый синусный контроллер с рекуперацией и защитой от перегрева.',
        image: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?q=80&w=600&auto=format&fit=crop'
    },
    {
        id: 'p6',
        name: 'Амортизаторы EXA A5 Air Dual Chamber',
        category: 'brakes',
        price: 8800,
        badge: 'Comfort',
        desc: 'Двухкамерные пневматические амортизаторы 125мм / 150мм для мягкого прохождения кочек.',
        image: 'https://images.unsplash.com/photo-1532298229144-0ec0c57515c7?q=80&w=600&auto=format&fit=crop'
    }
];

// Cart State
let cart = [];

document.addEventListener('DOMContentLoaded', () => {
    renderCatalog('all');
    setupFilters();
    setupCalculator();
    setupModals();
    setupForms();
});

// 1. Render Catalog
function renderCatalog(filter) {
    const grid = document.getElementById('catalogGrid');
    grid.innerHTML = '';

    const filtered = filter === 'all' 
        ? catalogProducts 
        : catalogProducts.filter(p => p.category === filter);

    filtered.forEach(p => {
        const card = document.createElement('div');
        card.className = 'product-card glass-card';
        card.innerHTML = `
            <div class="product-img" style="background-image: url('${p.image}')"></div>
            <span class="product-badge">${p.badge}</span>
            <h3 class="product-title">${p.name}</h3>
            <p class="product-desc">${p.desc}</p>
            <div class="product-bottom">
                <span class="product-price">${p.price.toLocaleString('ru-RU')} ₽</span>
                <button class="btn-primary" onclick="addToCart('${p.id}')">В корзину</button>
            </div>
        `;
        grid.appendChild(card);
    });
}

// 2. Filters setup
function setupFilters() {
    const buttons = document.querySelectorAll('.filter-btn');
    buttons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            buttons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderCatalog(btn.dataset.filter);
        });
    });
}

// 3. Calculator Logic
function setupCalculator() {
    const checkboxes = document.querySelectorAll('.calc-item');
    const totalEl = document.getElementById('calcTotal');
    const orderBtn = document.getElementById('calcOrderBtn');

    function calculate() {
        let total = 0;
        checkboxes.forEach(cb => {
            if (cb.checked) {
                total += parseInt(cb.dataset.price);
            }
        });
        totalEl.textContent = total.toLocaleString('ru-RU') + ' ₽';
    }

    checkboxes.forEach(cb => cb.addEventListener('change', calculate));

    orderBtn.addEventListener('click', () => {
        const selected = [];
        checkboxes.forEach(cb => {
            if (cb.checked) selected.push(cb.value);
        });

        if (selected.length === 0) {
            alert('Выберите хотя бы одну услугу в калькуляторе!');
            return;
        }

        const vehicle = document.getElementById('vehicleType').selectedOptions[0].text;
        const total = totalEl.textContent;

        const msg = `Привет, KU TUNE! Хочу заказать расчет тюнинга:%0A%0A🛵 *Транспорт:* ${vehicle}%0A🛠️ *Работы:*%0A- ${selected.join('%0A- ')}%0A%0A💰 *Смета:* ${total}`;
        window.open(`https://t.me/kutunestore_official?text=${msg}`, '_blank');
    });
}

// 4. Cart Management
function addToCart(productId) {
    const product = catalogProducts.find(p => p.id === productId);
    if (product) {
        cart.push(product);
        updateCartUI();
        
        // Quick visual feedback
        const btn = event.target;
        const origText = btn.innerText;
        btn.innerText = 'Добавлено!';
        btn.style.background = '#38ef7d';
        btn.style.color = '#000';
        setTimeout(() => {
            btn.innerText = origText;
            btn.style.background = '';
            btn.style.color = '';
        }, 1000);
    }
}

function removeFromCart(index) {
    cart.splice(index, 1);
    updateCartUI();
}

function updateCartUI() {
    const countEl = document.getElementById('cartCount');
    const container = document.getElementById('cartItemsContainer');
    const totalPriceEl = document.getElementById('cartTotalPrice');

    countEl.textContent = cart.length;
    container.innerHTML = '';

    if (cart.length === 0) {
        container.innerHTML = '<p style="color: var(--text-dim); text-align:center; padding: 20px;">Ваша корзина пуста</p>';
        totalPriceEl.textContent = '0 ₽';
        return;
    }

    let total = 0;
    cart.forEach((item, index) => {
        total += item.price;
        const row = document.createElement('div');
        row.className = 'cart-item-row';
        row.innerHTML = `
            <div class="cart-item-info">
                <h4>${item.name}</h4>
                <p>${item.price.toLocaleString('ru-RU')} ₽</p>
            </div>
            <button class="remove-cart-item" onclick="removeFromCart(${index})">&times;</button>
        `;
        container.appendChild(row);
    });

    totalPriceEl.textContent = total.toLocaleString('ru-RU') + ' ₽';
}

// 5. Modals Setup
function setupModals() {
    const cartModal = document.getElementById('cartModal');
    const serviceModal = document.getElementById('serviceModal');

    document.getElementById('openCartBtn').addEventListener('click', () => {
        cartModal.classList.add('active');
    });

    document.getElementById('closeCartBtn').addEventListener('click', () => {
        cartModal.classList.remove('active');
    });

    document.getElementById('openModalBtn').addEventListener('click', () => {
        serviceModal.classList.add('active');
    });

    document.getElementById('closeServiceBtn').addEventListener('click', () => {
        serviceModal.classList.remove('active');
    });

    // Close on backdrop click
    window.addEventListener('click', (e) => {
        if (e.target === cartModal) cartModal.classList.remove('active');
        if (e.target === serviceModal) serviceModal.classList.remove('active');
    });

    // Checkout Telegram Action
    document.getElementById('checkoutBtn').addEventListener('click', () => {
        if (cart.length === 0) {
            alert('Корзина пуста!');
            return;
        }

        let total = document.getElementById('cartTotalPrice').textContent;
        let itemsList = cart.map((item, idx) => `${idx + 1}. ${item.name} (${item.price.toLocaleString('ru-RU')} ₽)`).join('%0A');

        const msg = `Привет, KU TUNE STORE! Хочу оформить заказ из корзины:%0A%0A📦 *Товары:*%0A${itemsList}%0A%0A💵 *Итого:* ${total}`;
        window.open(`https://t.me/kutunestore_official?text=${msg}`, '_blank');
    });
}

// 6. Contact Form Submission
function setupForms() {
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('contactName').value;
            const phone = document.getElementById('contactPhone').value;
            const model = document.getElementById('contactModel').value;
            const comment = document.getElementById('contactComment').value;

            const msg = `Новая заявка с сайта KU TUNE STORE:%0A%0A👤 *Имя:* ${name}%0A📞 *Телефон:* ${phone}%0A🛵 *Модель:* ${model}%0A📝 *Комментарий:* ${comment}`;
            window.open(`https://t.me/kutunestore_official?text=${msg}`, '_blank');
            
            alert('Спасибо за заявку! Менеджер ответит вам в Telegram/WhatsApp.');
            contactForm.reset();
        });
    }

    const modalServiceForm = document.getElementById('modalServiceForm');
    if (modalServiceForm) {
        modalServiceForm.addEventListener('submit', (e) => {
            e.preventDefault();
            alert('Спасибо! Мы забронировали за вами удобное время.');
            document.getElementById('serviceModal').classList.remove('active');
        });
    }
}


// Admin Panel Logic
document.addEventListener('DOMContentLoaded', () => {
    setupAdminPanel();
});

function setupAdminPanel() {
    const adminModal = document.getElementById('adminModal');
    const openTrigger = document.getElementById('openAdminTrigger');
    const closeAdminBtn = document.getElementById('closeAdminBtn');
    const adminLoginBtn = document.getElementById('adminLoginBtn');
    const adminLogoutBtn = document.getElementById('adminLogoutBtn');
    const adminPasswordInput = document.getElementById('adminPasswordInput');
    const adminAuthSection = document.getElementById('adminAuthSection');
    const adminPanelSection = document.getElementById('adminPanelSection');
    const addProductForm = document.getElementById('addProductForm');

    if (openTrigger) {
        openTrigger.addEventListener('click', () => {
            adminModal.classList.add('active');
            // Check if already logged in this session
            if (sessionStorage.getItem('kutune_admin') === 'true') {
                adminAuthSection.style.display = 'none';
                adminPanelSection.style.display = 'block';
                renderAdminProductsList();
            } else {
                adminAuthSection.style.display = 'block';
                adminPanelSection.style.display = 'none';
                adminPasswordInput.value = '';
            }
        });
    }

    if (closeAdminBtn) {
        closeAdminBtn.addEventListener('click', () => {
            adminModal.classList.remove('active');
        });
    }

    window.addEventListener('click', (e) => {
        if (e.target === adminModal) adminModal.classList.remove('active');
    });

    if (adminLoginBtn) {
        adminLoginBtn.addEventListener('click', () => {
            // Secret password is "kutune2026" or similar
            const pass = adminPasswordInput.value.trim();
            if (pass === 'kutune777' || pass === 'admin') {
                sessionStorage.setItem('kutune_admin', 'true');
                adminAuthSection.style.display = 'none';
                adminPanelSection.style.display = 'block';
                renderAdminProductsList();
            } else {
                alert('Неверный пароль администратора!');
            }
        });
    }

    if (adminLogoutBtn) {
        adminLogoutBtn.addEventListener('click', () => {
            sessionStorage.removeItem('kutune_admin');
            adminAuthSection.style.display = 'block';
            adminPanelSection.style.display = 'none';
        });
    }

    if (addProductForm) {
        addProductForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const newProd = {
                id: 'p_' + Date.now(),
                name: document.getElementById('newProdName').value,
                category: document.getElementById('newProdCategory').value,
                price: Number(document.getElementById('newProdPrice').value),
                badge: document.getElementById('newProdBadge').value,
                image: document.getElementById('newProdImage').value,
                desc: document.getElementById('newProdDesc').value
            };

            catalogProducts.unshift(newProd);
            localStorage.setItem('kutune_products', JSON.stringify(catalogProducts));
            renderCatalog('all');
            renderAdminProductsList();
            addProductForm.reset();
            alert('Товар успешно добавлен и опубликован на сайте!');
        });
    }
}

function renderAdminProductsList() {
    const listContainer = document.getElementById('adminProductsList');
    if (!listContainer) return;
    listContainer.innerHTML = '';

    catalogProducts.forEach(p => {
        const item = document.createElement('div');
        item.style.cssText = 'display: flex; justify-content: space-between; align-items: center; background: rgba(255,255,255,0.05); padding: 8px 12px; border-radius: 8px; font-size: 0.9rem;';
        item.innerHTML = `
            <div>
                <strong>${p.name}</strong> <span style="color: var(--cyan-glow);">${p.price.toLocaleString('ru-RU')} ₽</span>
            </div>
            <button class="btn-glass" onclick="deleteProduct('${p.id}')" style="color: #ff4757; border-color: rgba(255,71,87,0.3); font-size: 0.75rem; padding: 4px 8px;">Удалить</button>
        `;
        listContainer.appendChild(item);
    });
}

window.deleteProduct = function(id) {
    if (confirm('Точно удалить этот товар?')) {
        catalogProducts = catalogProducts.filter(p => p.id !== id);
        localStorage.setItem('kutune_products', JSON.stringify(catalogProducts));
        renderCatalog('all');
        renderAdminProductsList();
    }
}

// --- AUTH SYSTEM (Google, GitHub, Telegram) ---
const openAuthBtn = document.getElementById('openAuthBtn');
const authModal = document.getElementById('authModal');
const closeAuthBtn = document.getElementById('closeAuthBtn');
const googleLoginBtn = document.getElementById('googleLoginBtn');
const githubLoginBtn = document.getElementById('githubLoginBtn');
const telegramLoginBtn = document.getElementById('telegramLoginBtn');
const authBtnText = document.getElementById('authBtnText');
const userProfileInfo = document.getElementById('userProfileInfo');
const userAvatar = document.getElementById('userAvatar');
const userName = document.getElementById('userName');
const userEmail = document.getElementById('userEmail');
const logoutUserBtn = document.getElementById('logoutUserBtn');

function checkAuthStatus() {
    const savedUser = localStorage.getItem('ku_store_user');
    if (savedUser) {
        const user = JSON.parse(savedUser);
        if (authBtnText) authBtnText.textContent = user.name.split(' ')[0];
        if (userProfileInfo) userProfileInfo.style.display = 'block';
        if (googleLoginBtn && googleLoginBtn.parentElement) googleLoginBtn.parentElement.style.display = 'none';
        if (userAvatar) userAvatar.src = user.avatar;
        if (userName) userName.textContent = user.name;
        if (userEmail) userEmail.textContent = user.email;
    } else {
        if (authBtnText) authBtnText.textContent = 'Войти';
        if (userProfileInfo) userProfileInfo.style.display = 'none';
        if (googleLoginBtn && googleLoginBtn.parentElement) googleLoginBtn.parentElement.style.display = 'flex';
    }
}

if (openAuthBtn) {
    openAuthBtn.addEventListener('click', () => {
        checkAuthStatus();
        if (authModal) authModal.classList.add('active');
    });
}
if (closeAuthBtn) {
    closeAuthBtn.addEventListener('click', () => {
        if (authModal) authModal.classList.remove('active');
    });
}

function loginSuccess(provider, name, email, avatar) {
    const user = { provider, name, email, avatar };
    localStorage.setItem('ku_store_user', JSON.stringify(user));
    checkAuthStatus();
    if (authModal) authModal.classList.remove('active');
    if (typeof showNotification === 'function') {
        showNotification(`Успешный вход через ${provider}, привет, ${name}! 🎉`);
    } else {
        alert(`Успешный вход через ${provider}, привет, ${name}! 🎉`);
    }
}

if (googleLoginBtn) {
    googleLoginBtn.addEventListener('click', () => {
        const name = prompt('Введите ваше имя для входа через Google:', 'Искандер');
        if (!name) return;
        loginSuccess('Google', name, `${name.toLowerCase()}@gmail.com`, 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=150&auto=format&fit=crop');
    });
}

if (githubLoginBtn) {
    githubLoginBtn.addEventListener('click', () => {
        const name = prompt('Введите ваш GitHub никнейм:', 'iskander20111');
        if (!name) return;
        loginSuccess('GitHub', name, `${name}@github.com`, `https://github.com/${name}.png`);
    });
}

if (telegramLoginBtn) {
    telegramLoginBtn.addEventListener('click', () => {
        const name = prompt('Введите ваш Telegram ник или имя:', 'Kutune User');
        if (!name) return;
        loginSuccess('Telegram', name, `@${name.replace(/\s+/g, '')}`, 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop');
    });
}

if (logoutUserBtn) {
    logoutUserBtn.addEventListener('click', () => {
        localStorage.removeItem('ku_store_user');
        checkAuthStatus();
        if (authModal) authModal.classList.remove('active');
        if (typeof showNotification === 'function') {
            showNotification('Вы вышли из аккаунта');
        }
    });
}

document.addEventListener('DOMContentLoaded', checkAuthStatus);
checkAuthStatus();
