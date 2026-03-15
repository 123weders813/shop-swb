// Данные товаров
const products = [
  {
    id: 1,
    name: 'Смартфон Galaxy S23 Ultra',
    category: 'electronics',
    price: 28990,
    rating: 4.9,
    image: './images/s23.png',
  },
  {
    id: 2,
    name: 'Ноутбук MacBook Pro 14',
    category: 'electronics',
    price: 39800,
    rating: 4.9,
    image: './images/MacP14.png',
  },
  {
    id: 3,
    name: 'Кроссовки Nike Air Max',
    category: 'shoes',
    price: 3000,
    rating: 4.7,
    image: './images/Nike.png',
  },
  {
    id: 4,
    name: "Джинсы Levi's 501",
    category: 'clothing',
    price: 18050,
    rating: 4.6,
    image: './images/джинсы.png',
  },
  {
    id: 5,
    name: 'Планшет iPad Pro',
    category: 'electronics',
    price: 32950,
    rating: 4.8,
    image: './images/iPad.png',
  },
  {
    id: 6,
    name: 'Куртка зимняя',
    category: 'clothing',
    price: 3000,
    rating: 4.5,
    image: '/images/куртка.png',
  },
  {
    id: 7,
    name: 'Наушники Sony WH-1000XM5',
    category: 'electronics',
    price: 25900,
    rating: 4.9,
    image: '/images/',
  },
  {
    id: 8,
    name: 'Кеды Converse',
    category: 'shoes',
    price: 2,
    rating: 4.4,
    image: 'https://via.placeholder.com/300x200/8a3eb3/ffffff?text=Converse',
  },
];

// Состояние приложения
let currentCategory = 'all';
let filteredProducts = [...products];
let cart = [];
let searchQuery = '';

// DOM элементы
const productsGrid = document.getElementById('productsGrid');
const categoriesList = document.getElementById('categoriesList');
const cartIcon = document.getElementById('cartIcon');
const cartModal = document.getElementById('cartModal');
const closeCart = document.getElementById('closeCart');
const cartItems = document.getElementById('cartItems');
const cartCount = document.getElementById('cartCount');
const cartTotal = document.getElementById('cartTotal');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const minPriceInput = document.getElementById('minPrice');
const maxPriceInput = document.getElementById('maxPrice');
const applyFilter = document.getElementById('applyFilter');
const sortSelect = document.getElementById('sortSelect');

// Инициализация
document.addEventListener('DOMContentLoaded', () => {
  loadCategories();
  renderProducts();
  updateCartCount();
  loadCartFromStorage();
});

// Загрузка категорий
function loadCategories() {
  const categories = ['all', ...new Set(products.map((p) => p.category))];
  categoriesList.innerHTML = categories
    .map(
      (cat) =>
        `<li data-category="${cat}" class="${cat === currentCategory ? 'active' : ''}">
            ${getCategoryName(cat)}
        </li>`,
    )
    .join('');

  // Добавляем обработчики для категорий
  document.querySelectorAll('.categories-list li').forEach((item) => {
    item.addEventListener('click', () => {
      document
        .querySelectorAll('.categories-list li')
        .forEach((li) => li.classList.remove('active'));
      item.classList.add('active');
      currentCategory = item.dataset.category;
      applyFilters();
    });
  });
}

// Получение названия категории
function getCategoryName(category) {
  const names = {
    all: 'Все',
    electronics: 'Электроника',
    clothing: 'Одежда',
    shoes: 'Обувь',
  };
  return names[category] || category;
}

// Рендер товаров
function renderProducts() {
  if (filteredProducts.length === 0) {
    productsGrid.innerHTML = '<div class="no-products">Товары не найдены</div>';
    return;
  }

  productsGrid.innerHTML = filteredProducts
    .map(
      (product) => `
        <div class="product-card" data-id="${product.id}">
            <img src="${product.image}" alt="${product.name}" class="product-image">
            <div class="product-info">
                <h3 class="product-name">${product.name}</h3>
                <p class="product-category">${getCategoryName(product.category)}</p>
                <div class="product-price">${formatPrice(product.price)}</div>
                <div class="product-rating">
                    ${getRatingStars(product.rating)} <span>${product.rating}</span>
                </div>
                <button class="add-to-cart-btn" onclick="addToCart(${product.id})">
                    <i class="fas fa-shopping-cart"></i> В корзину
                </button>
            </div>
        </div>
    `,
    )
    .join('');
}

// Форматирование цены
function formatPrice(price) {
  return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₽';
}

// Звезды рейтинга
function getRatingStars(rating) {
  const fullStars = Math.floor(rating);
  const halfStar = rating % 1 >= 0.5;
  let stars = '';

  for (let i = 0; i < 5; i++) {
    if (i < fullStars) {
      stars += '<i class="fas fa-star"></i>';
    } else if (i === fullStars && halfStar) {
      stars += '<i class="fas fa-star-half-alt"></i>';
    } else {
      stars += '<i class="far fa-star"></i>';
    }
  }

  return stars;
}

// Применение фильтров
function applyFilters() {
  let result = [...products];

  // Фильтр по категории
  if (currentCategory !== 'all') {
    result = result.filter((p) => p.category === currentCategory);
  }

  // Фильтр по поиску
  if (searchQuery) {
    const query = searchQuery.toLowerCase();
    result = result.filter(
      (p) =>
        p.name.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query),
    );
  }

  // Фильтр по цене
  const minPrice = minPriceInput.value ? parseInt(minPriceInput.value) : 0;
  const maxPrice = maxPriceInput.value
    ? parseInt(maxPriceInput.value)
    : Infinity;
  result = result.filter((p) => p.price >= minPrice && p.price <= maxPrice);

  // Сортировка
  const sortValue = sortSelect.value;
  switch (sortValue) {
    case 'priceAsc':
      result.sort((a, b) => a.price - b.price);
      break;
    case 'priceDesc':
      result.sort((a, b) => b.price - a.price);
      break;
    case 'nameAsc':
      result.sort((a, b) => a.name.localeCompare(b.name));
      break;
    case 'nameDesc':
      result.sort((a, b) => b.name.localeCompare(a.name));
      break;
  }

  filteredProducts = result;
  renderProducts();
}

// Поиск
searchInput.addEventListener('input', (e) => {
  searchQuery = e.target.value;
  applyFilters();
});

searchBtn.addEventListener('click', () => {
  searchQuery = searchInput.value;
  applyFilters();
});

// Применение фильтра цены
applyFilter.addEventListener('click', applyFilters);

// Сортировка
sortSelect.addEventListener('change', applyFilters);

// Корзина
function addToCart(productId) {
  const product = products.find((p) => p.id === productId);
  if (!product) return;

  const existingItem = cart.find((item) => item.id === productId);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      ...product,
      quantity: 1,
    });
  }

  updateCartCount();
  saveCartToStorage();
  showNotification('Товар добавлен в корзину');
}

function updateCartCount() {
  const total = cart.reduce((sum, item) => sum + item.quantity, 0);
  cartCount.textContent = total;
}

function renderCart() {
  if (cart.length === 0) {
    cartItems.innerHTML = '<div class="empty-cart">Корзина пуста</div>';
    cartTotal.textContent = '0 ₽';
    return;
  }

  cartItems.innerHTML = cart
    .map(
      (item) => `
        <div class="cart-item" data-id="${item.id}">
            <img src="${item.image}" alt="${item.name}" class="cart-item-image">
            <div class="cart-item-details">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-price">${formatPrice(item.price)}</div>
                <div class="cart-item-quantity">
                    <button class="quantity-btn" onclick="updateQuantity(${item.id}, ${item.quantity - 1})">-</button>
                    <span class="quantity-value">${item.quantity}</span>
                    <button class="quantity-btn" onclick="updateQuantity(${item.id}, ${item.quantity + 1})">+</button>
                </div>
            </div>
            <div class="remove-item" onclick="removeFromCart(${item.id})">
                <i class="fas fa-trash"></i>
            </div>
        </div>
    `,
    )
    .join('');

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  cartTotal.textContent = formatPrice(total);
}

function updateQuantity(productId, newQuantity) {
  if (newQuantity <= 0) {
    removeFromCart(productId);
    return;
  }

  const item = cart.find((i) => i.id === productId);
  if (item) {
    item.quantity = newQuantity;
    updateCartCount();
    renderCart();
    saveCartToStorage();
  }
}

function removeFromCart(productId) {
  cart = cart.filter((item) => item.id !== productId);
  updateCartCount();
  renderCart();
  saveCartToStorage();
}

// Сохранение корзины
function saveCartToStorage() {
  localStorage.setItem('wbCart', JSON.stringify(cart));
}

function loadCartFromStorage() {
  const savedCart = localStorage.getItem('wbCart');
  if (savedCart) {
    cart = JSON.parse(savedCart);
    updateCartCount();
  }
}

// Уведомления
function showNotification(message) {
  const notification = document.createElement('div');
  notification.className = 'notification';
  notification.textContent = message;
  notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background-color: #6f2da8;
        color: white;
        padding: 15px 25px;
        border-radius: 5px;
        z-index: 2000;
        animation: slideInRight 0.3s ease;
    `;

  document.body.appendChild(notification);

  setTimeout(() => {
    notification.remove();
  }, 3000);
}

// Открытие/закрытие корзины
cartIcon.addEventListener('click', () => {
  cartModal.classList.add('active');
  renderCart();
});

closeCart.addEventListener('click', () => {
  cartModal.classList.remove('active');
});

// Закрытие по клику вне корзины
cartModal.addEventListener('click', (e) => {
  if (e.target === cartModal) {
    cartModal.classList.remove('active');
  }
});

// Оформление заказа
document.querySelector('.checkout-btn').addEventListener('click', () => {
  if (cart.length === 0) {
    showNotification('Корзина пуста');
    return;
  }

  alert('Спасибо за заказ! оформление заказа не реализовано.');
});

// Добавляем стили для уведомлений и пустых состояний
const style = document.createElement('style');
style.textContent = `
    .notification {
        position: fixed;
        top: 20px;
        right: 20px;
        background-color: #6f2da8;
        color: white;
        padding: 15px 25px;
        border-radius: 5px;
        z-index: 2000;
        animation: slideInRight 0.3s ease;
        box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    }
    
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    .no-products, .empty-cart {
        text-align: center;
        padding: 50px;
        color: #999;
        font-size: 18px;
        grid-column: 1 / -1;
    }
    
    .empty-cart {
        padding: 30px;
    }
    
    .fa-star, .fa-star-half-alt {
        color: #ffd700;
    }
    
    .far.fa-star {
        color: #ddd;
    }
`;

document.head.appendChild(style);
