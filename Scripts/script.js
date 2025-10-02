// ===== MOBILE NAVIGATION =====
document.addEventListener('DOMContentLoaded', () => {
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('navMenu');
    
    if (!hamburger || !navMenu) return;
    
    const closeMenu = () => {
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
        document.body.style.overflow = '';
    };
    
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
        document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : '';
    });
    
    navMenu.addEventListener('click', (e) => e.target === navMenu && closeMenu());
    navMenu.querySelectorAll('.nav-links a, .icons a').forEach(link => link.addEventListener('click', closeMenu));
    
    // Scroll to Top Button
    initScrollToTop();
});

// ===== SCROLL TO TOP BUTTON =====
function initScrollToTop() {
    const scrollBtn = document.createElement('button');
    scrollBtn.className = 'scroll-to-top';
    scrollBtn.innerHTML = '<i class="fa-solid fa-arrow-up"></i>';
    scrollBtn.setAttribute('aria-label', 'Scroll to top');
    document.body.appendChild(scrollBtn);

    window.addEventListener('scroll', () => {
        scrollBtn.classList.toggle('show', window.scrollY > 300);
    });

    scrollBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// Toast Notification System
let toastCount = 0;

function showToast(title, message, type = 'success', duration = 4000) {
    const toastContainer = document.querySelector('.toast-container') || (() => {
        const container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
        return container;
    })();

    const icons = {
        success: 'fa-check-circle',
        error: 'fa-exclamation-circle',
        warning: 'fa-exclamation-triangle',
        info: 'fa-info-circle'
    };

    const toastId = `toast-${++toastCount}`;
    const toast = document.createElement('div');
    toast.id = toastId;
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <div class="toast-icon"><i class="fa-solid ${icons[type] || icons.success}"></i></div>
        <div class="toast-content">
            <div class="toast-title">${title}</div>
            <div class="toast-message">${message}</div>
        </div>
        <button class="toast-close" onclick="closeToast('${toastId}')"><i class="fa-solid fa-times"></i></button>
        <div class="toast-progress"></div>
    `;

    toastContainer.appendChild(toast);
    setTimeout(() => toast.classList.add('show'), 10);
    toast.dataset.timeoutId = setTimeout(() => closeToast(toastId), duration);
    
    return toastId;
}

function closeToast(toastId) {
    const toast = document.getElementById(toastId);
    if (!toast) return;
    
    clearTimeout(parseInt(toast.dataset.timeoutId));
    toast.classList.remove('show');
    setTimeout(() => toast.parentNode?.removeChild(toast), 300);
}

// Global cache for all products
let productsCache = null;
let isFetchingProducts = false;

async function fetchProducts() {
    if (productsCache) return productsCache;
    
    if (isFetchingProducts) {
        while (isFetchingProducts) await new Promise(resolve => setTimeout(resolve, 100));
        return productsCache || [];
    }
    
    try {
        isFetchingProducts = true;
        const limit = 100;
        let allProducts = [], offset = 0, hasMore = true;
        
        while (hasMore) {
            const response = await fetch(`https://furniture-api.fly.dev/v1/products?limit=${limit}&offset=${offset}`);
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            
            const products = (await response.json()).data || [];
            if (products.length) {
                allProducts = allProducts.concat(products);
                offset += limit;
                hasMore = products.length === limit;
            } else {
                hasMore = false;
            }
        }
        
        productsCache = allProducts;
        console.log(`✅ Fetched ${allProducts.length} products`);
        return allProducts;
    } catch (error) {
        console.error('❌ Error fetching products:', error);
        return [];
    } finally {
        isFetchingProducts = false;
    }
}

// Create HTML card for a single product
function createProductCard(product) {
    const isFavorite = getFavorites().some(fav => fav.id === product.id);
    return `
        <div class="product-card" data-product-id="${product.id}">
            <div class="product-image">
                <img src="${product.image_path || 'https://via.placeholder.com/300x300?text=No+Image'}" alt="${product.name || 'Unnamed Product'}" loading="lazy">
                <span class="product-category">${product.category || 'Uncategorized'}</span>
                <button class="favorite-btn ${isFavorite ? 'active' : ''}" data-id="${product.id}" title="${isFavorite ? 'Remove from favorites' : 'Add to favorites'}">
                    <i class="fa-${isFavorite ? 'solid' : 'regular'} fa-heart"></i>
                </button>
            </div>
            <div class="product-info">
                <h3 class="product-name">${product.name || 'Unnamed Product'}</h3>
                <p class="product-description">${product.description || 'No description available'}</p>
                <div class="product-footer">
                    <div class="price-container">
                        <span class="product-price">$${product.price ? product.price.toFixed(2) : '0.00'}</span>
                    </div>
                    <button class="add-to-cart-btn" data-id="${product.id}">
                        <i class="fa-solid fa-cart-plus"></i> Add to Cart
                    </button>
                </div>
            </div>
        </div>
    `;
}

// Display products with a limit
function displayProducts(products, limit = 8) {
    return products.slice(0, limit).map(createProductCard).join('');
}

// Initialize and render products on the page
async function initProducts(containerId = 'products-container', productsLimit = 8) {
    const container = document.getElementById(containerId);
    if (!container) return console.error(`❌ Container "${containerId}" not found`);

    container.innerHTML = '<div class="loading">Loading products...</div>';
    const products = await fetchProducts();

    if (!products.length) {
        container.innerHTML = '<div class="no-products">No products available at the moment.</div>';
        return;
    }

    container.innerHTML = displayProducts(products, productsLimit);

    // Add to Cart listeners
    container.querySelectorAll('.add-to-cart-btn').forEach(btn => 
        btn.addEventListener('click', (e) => addToCart(e.currentTarget.getAttribute('data-id'), products))
    );
    
    // Favorite listeners
    container.querySelectorAll('.favorite-btn').forEach(btn => 
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const productId = e.currentTarget.getAttribute('data-id');
            const isFavorited = toggleFavorite(productId, products);
            const icon = btn.querySelector('i');
            btn.classList.toggle('active', isFavorited);
            icon.className = `fa-${isFavorited ? 'solid' : 'regular'} fa-heart`;
            btn.title = isFavorited ? 'Remove from favorites' : 'Add to favorites';
        })
    );
}

// Add to cart function
function addToCart(productId, products) {
    const product = products.find(p => p.id === productId);
    if (!product) return showToast('Error', 'Product not found!', 'error');

    const cart = JSON.parse(localStorage.getItem('furnitureCart') || '[]');
    const exists = cart.some(item => item.id === productId);

    if (exists) {
        showToast('Already Added', `${product.name} - Already in cart! You can change quantity in the cart page.`, 'info');
    } else {
        cart.push({ ...product, quantity: 1 });
        localStorage.setItem('furnitureCart', JSON.stringify(cart));
        typeof updateCartCount === 'function' && updateCartCount();
        showToast('Cart Updated', `${product.name} - Added to cart successfully!`, 'success');
    }
}

// ===== FAVORITES FUNCTIONS =====

function getFavorites() {
    return JSON.parse(localStorage.getItem('furnitureFavorites') || '[]');
}

function addToFavorites(productId, products) {
    const product = products.find(p => p.id === productId);
    if (!product) return showToast('Error', 'Product not found!', 'error'), false;

    const favorites = getFavorites();
    if (favorites.some(fav => fav.id === productId)) {
        showToast('Already Added', `${product.name} is already in your favorites!`, 'info');
        return false;
    }

    favorites.push({ id: product.id, name: product.name, category: product.category, price: product.price, image_path: product.image_path, description: product.description });
    localStorage.setItem('furnitureFavorites', JSON.stringify(favorites));
    typeof updateFavoritesCount === 'function' && updateFavoritesCount();
    showToast('Added to Favorites', `${product.name} has been added to your favorites!`, 'success');
    return true;
}

function removeFromFavorites(productId) {
    const favorites = getFavorites();
    const productName = favorites.find(fav => fav.id === productId)?.name || 'Item';
    
    localStorage.setItem('furnitureFavorites', JSON.stringify(favorites.filter(fav => fav.id !== productId)));
    typeof updateFavoritesCount === 'function' && updateFavoritesCount();
    showToast('Removed from Favorites', `${productName} has been removed from your favorites!`, 'info');
    return true;
}

function toggleFavorite(productId, products) {
    return getFavorites().some(fav => fav.id === productId) 
        ? (removeFromFavorites(productId), false) 
        : (addToFavorites(productId, products), true);
}

function updateFavoritesCount() {
    const favCountEl = document.getElementById('favorites-count');
    if (favCountEl) {
        const count = getFavorites().length;
        favCountEl.textContent = count;
        favCountEl.style.display = count > 0 ? 'inline-block' : 'none';
    }
}

// Categories list
const categories = ['sofa', 'chair', 'stool', 'table', 'desk', 'kitchen', 'vanitory', 'matress', 'mirror', 'wardrove', 'lamp', 'tv table'];

async function fetchProductsByCategory(category) {
    try {
        const limit = 100;
        let allProducts = [], offset = 0, hasMore = true;
        
        while (hasMore) {
            const response = await fetch(`https://furniture-api.fly.dev/v1/products?category=${encodeURIComponent(category)}&limit=${limit}&offset=${offset}`);
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            
            const products = (await response.json()).data || [];
            if (products.length) {
                allProducts = allProducts.concat(products);
                offset += limit;
                hasMore = products.length === limit;
            } else {
                hasMore = false;
            }
        }
        
        return allProducts;
    } catch (error) {
        console.error(`Error fetching ${category}:`, error);
        return [];
    }
}

function createCategoryCard(category, imageUrl) {
    const displayName = category.charAt(0).toUpperCase() + category.slice(1);
    return `
        <div class="category-card" data-category="${category}">
            <div class="category-image">
                <img src="${imageUrl || `https://via.placeholder.com/300x300?text=${encodeURIComponent(displayName)}`}" alt="${displayName}" loading="lazy">
                <div class="category-overlay">
                    <h3 class="category-name">${displayName}</h3>
                    <p class="category-cta">Shop Now <i class="fa-solid fa-arrow-right"></i></p>
                </div>
            </div>
        </div>
    `;
}

async function initCategories(containerId = 'categories-container') {
    const container = document.getElementById(containerId);
    if (!container) return console.error(`Container "${containerId}" not found`);

    container.innerHTML = '<div class="loading">Loading categories...</div>';

    const categoryCardsHTML = await categories.reduce(async (accPromise, category) => {
        const products = await fetchProductsByCategory(category);
        return await accPromise + createCategoryCard(category, products[0]?.image_path);
    }, Promise.resolve(''));

    container.innerHTML = categoryCardsHTML;
    container.querySelectorAll('.category-card').forEach(card => 
        card.addEventListener('click', (e) => window.location.href = `products.html?category=${encodeURIComponent(e.currentTarget.getAttribute('data-category'))}`)
    );
}

// Export functions for use in other files if needed
typeof module !== 'undefined' && module.exports && (module.exports = {
    fetchProducts, createProductCard, displayProducts, initProducts,
    fetchProductsByCategory, createCategoryCard, initCategories, categories
});
