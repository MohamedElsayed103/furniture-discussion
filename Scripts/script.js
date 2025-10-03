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
});

let productsCache = null;
let isFetchingProducts = false;

async function fetchProducts() {
    if (productsCache) return productsCache;
    
    if (isFetchingProducts) {
        while (isFetchingProducts) await new Promise(resolve => setTimeout(resolve, 100));
        return productsCache || [];
    }
    
    isFetchingProducts = true;
    const limit = 100;
    let allProducts = [], offset = 0, hasMore = true;
    
    while (hasMore) {
        const response = await fetch(`https://furniture-api.fly.dev/v1/products?limit=${limit}&offset=${offset}`);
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
    isFetchingProducts = false;
    return allProducts;
}

function createProductCard(product) {
    const isFavorite = getFavorites().some(fav => fav.id === product.id);
    return `
        <div class="product-card" data-product-id="${product.id}">
            <div class="product-image">
                <img src="${product.image_path}" alt="${product.name}>
                <span class="product-category">${product.category }</span>
                <button class="favorite-btn ${isFavorite ? 'active' : ''}" data-id="${product.id}"}">
                    <i class="fa-${isFavorite ? 'solid' : 'regular'} fa-heart"></i>
                </button>
            </div>
            <div class="product-info">
                <h3 class="product-name">${product.name }</h3>
                <p class="product-description">${product.description}</p>
                <div class="product-footer">
                    <div class="price-container">
                        <span class="product-price">$${product.price}</span>
                    </div>
                    <button class="add-to-cart-btn" data-id="${product.id}" title="Add to cart">
                        <i class="fa-solid fa-cart-shopping"></i>
                    </button>
                </div>
            </div>
        </div>
    `;
}

function displayProducts(products, limit = 8) {
    return products.slice(0, limit).map(createProductCard).join('');
}

async function initProducts(containerId = 'products-container', productsLimit = 8) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = '<div class="loading">Loading products...</div>';
    const products = await fetchProducts();

    if (!products.length) {
        container.innerHTML = '<div class="no-products">No products available at the moment.</div>';
        return;
    }

    container.innerHTML = displayProducts(products, productsLimit);

    container.querySelectorAll('.add-to-cart-btn').forEach(btn => 
        btn.addEventListener('click', (e) => addToCart(e.currentTarget.getAttribute('data-id'), products))
    );
    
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

function addToCart(productId, products) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const cart = JSON.parse(localStorage.getItem('furnitureCart') || '[]');
    const exists = cart.some(item => item.id === productId);

    if (!exists) {
        cart.push({ ...product, quantity: 1 });
        localStorage.setItem('furnitureCart', JSON.stringify(cart));
        typeof updateCartCount === 'function' && updateCartCount();
    }
}

function getFavorites() {
    return JSON.parse(localStorage.getItem('furnitureFavorites') || '[]');
}

function addToFavorites(productId, products) {
    const product = products.find(p => p.id === productId);
    if (!product) return false;

    const favorites = getFavorites();
    if (favorites.some(fav => fav.id === productId)) {
        return false;
    }

    favorites.push({ id: product.id, name: product.name, category: product.category, price: product.price, image_path: product.image_path, description: product.description });
    localStorage.setItem('furnitureFavorites', JSON.stringify(favorites));
    typeof updateFavoritesCount === 'function' && updateFavoritesCount();
    return true;
}

function removeFromFavorites(productId) {
    const favorites = getFavorites();
    const productName = favorites.find(fav => fav.id === productId)?.name || 'Item';
    
    localStorage.setItem('furnitureFavorites', JSON.stringify(favorites.filter(fav => fav.id !== productId)));
    typeof updateFavoritesCount === 'function' && updateFavoritesCount();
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

const categories = ['sofa', 'chair', 'stool', 'table', 'desk', 'kitchen', 'vanitory', 'matress', 'mirror', 'wardrove', 'lamp', 'tv table'];

async function fetchProductsByCategory(category) {
    const limit = 100;
    let allProducts = [], offset = 0, hasMore = true;
    
    while (hasMore) {
        const response = await fetch(`https://furniture-api.fly.dev/v1/products?category=${encodeURIComponent(category)}&limit=${limit}&offset=${offset}`);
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
}

function createCategoryCard(category, imageUrl) {
    const displayName = category.charAt(0).toUpperCase() + category.slice(1);
    return `
        <div class="category-card" data-category="${category}">
            <div class="category-image">
                <img src="${imageUrl || `https://via.placeholder.com/300x300?text=${encodeURIComponent(displayName)}`}" alt="${displayName}" loading="lazy">
                <div class="category-overlay">
                    <h3 class="category-name">${displayName}</h3>
                    <p class="category-cta">Shop Now</p>
                </div>
            </div>
        </div>
    `;
}

async function initCategories(containerId = 'categories-container') {
    const container = document.getElementById(containerId);
    if (!container) return;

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

typeof module !== 'undefined' && module.exports && (module.exports = {
    fetchProducts, createProductCard, displayProducts, initProducts,
    fetchProductsByCategory, createCategoryCard, initCategories, categories
});
