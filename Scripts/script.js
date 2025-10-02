// Global cache for all products
let productsCache = null;
let isFetchingProducts = false;

// Fetch ALL products from the Furniture API using offset pagination
async function fetchProducts() {
    // Return cached products if available
    if (productsCache !== null) {
        console.log('✅ Returning cached products:', productsCache.length);
        return productsCache;
    }
    
    // If already fetching, wait for it to complete
    if (isFetchingProducts) {
        console.log('⏳ Already fetching products, waiting...');
        // Wait for the fetch to complete by checking every 100ms
        while (isFetchingProducts) {
            await new Promise(resolve => setTimeout(resolve, 100));
        }
        return productsCache || [];
    }
    
    try {
        isFetchingProducts = true;
        console.log('🚀 Fetching ALL products from API using offset pagination...');
        
        let allProducts = [];
        let offset = 0;
        const limit = 100; // Maximum allowed by API
        let hasMore = true;
        
        while (hasMore) {
            const url = `https://furniture-api.fly.dev/v1/products?limit=${limit}&offset=${offset}`;
            console.log(`📡 Fetching with offset ${offset}...`);
            
            const response = await fetch(url);
            
            if (!response.ok) {
                const errorText = await response.text();
                console.error('API Error:', errorText);
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            const products = data.data || data || [];
            
            console.log(`📦 Offset ${offset}: Received ${products.length} products`);
            
            if (products.length > 0) {
                allProducts = allProducts.concat(products);
                offset += limit;
                
                // If we received fewer than limit, we've reached the end
                if (products.length < limit) {
                    hasMore = false;
                    console.log('🛑 Received fewer than limit, stopping');
                }
            } else {
                hasMore = false;
                console.log('🛑 No more products');
            }
        }
        
        // Cache the products
        productsCache = allProducts;
        console.log(`✅ Total products fetched and cached: ${allProducts.length}`);
        
        if (allProducts.length > 0) {
            console.log('📦 First product sample:', allProducts[0]);
            console.log('📦 Last product sample:', allProducts[allProducts.length - 1]);
            
            // Log unique categories
            const uniqueCategories = [...new Set(allProducts.map(p => p.category))];
            console.log('📂 Available categories:', uniqueCategories);
            console.log('📂 Total unique categories:', uniqueCategories.length);
        }
        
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
    // Use image_path from API response
    const imageUrl = product.image_path || 'https://via.placeholder.com/300x300?text=No+Image';
    const productName = product.name || 'Unnamed Product';
    const productCategory = product.category || 'Uncategorized';
    const productDescription = product.description || 'No description available';
    const productPrice = product.price ? product.price.toFixed(2) : '0.00';
    
    // Check if product is in favorites
    const favorites = getFavorites();
    const isFavorite = favorites.some(fav => fav.id === product.id);
    
    return `
        <div class="product-card" data-product-id="${product.id}">
            <div class="product-image">
                <img src="${imageUrl}" alt="${productName}" loading="lazy">
                <span class="product-category">${productCategory}</span>
                <button class="favorite-btn ${isFavorite ? 'active' : ''}" data-id="${product.id}" title="${isFavorite ? 'Remove from favorites' : 'Add to favorites'}">
                    <i class="fa-${isFavorite ? 'solid' : 'regular'} fa-heart"></i>
                </button>
            </div>
            <div class="product-info">
                <h3 class="product-name">${productName}</h3>
                <p class="product-description">${productDescription}</p>
                <div class="product-footer">
                    <div class="price-container">
                        <span class="product-price">$${productPrice}</span>
                    </div>
                    <button class="add-to-cart-btn" data-id="${product.id}">
                        <i class="fa-solid fa-cart-plus"></i> Add to Cart
                    </button>
                </div>
            </div>
        </div>
    `;
}

// Display products with a limit using reduce
function displayProducts(products, limit = 8) {
    // Use reduce to limit the number of products and create HTML
    const limitedProductsHTML = products.reduce((acc, product, index) => {
        if (index < limit) {
            return acc + createProductCard(product);
        }
        return acc;
    }, '');

    return limitedProductsHTML;
}

// Initialize and render products on the page
async function initProducts(containerId = 'products-container', productsLimit = 8   ) {
    console.log('🔧 initProducts called with:', { containerId, productsLimit });
    const container = document.getElementById(containerId);
    
    if (!container) {
        console.error(`❌ Container with id "${containerId}" not found`);
        return;
    }
    
    console.log('✅ Container found:', container);

    // Show loading state
    container.innerHTML = '<div class="loading">Loading products...</div>';

    // Fetch products
    console.log('📡 Fetching products...');
    const products = await fetchProducts();
    console.log('📦 Products received:', products.length);

    if (products.length === 0) {
        console.warn('⚠️ No products returned from API');
        container.innerHTML = '<div class="no-products">No products available at the moment.</div>';
        return;
    }

    // Display products with limit
    console.log('🎨 Rendering', productsLimit, 'products...');
    container.innerHTML = displayProducts(products, productsLimit);
    console.log('✅ Products rendered successfully');

    // Add event listeners to "Add to Cart" buttons
    const addToCartButtons = container.querySelectorAll('.add-to-cart-btn');
    addToCartButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            const productId = e.currentTarget.getAttribute('data-id');
            addToCart(productId, products);
        });
    });
    
    // Add event listeners to "Favorite" buttons
    const favoriteButtons = container.querySelectorAll('.favorite-btn');
    favoriteButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            e.stopPropagation();
            const productId = e.currentTarget.getAttribute('data-id');
            const isFavorited = toggleFavorite(productId, products);
            
            // Update button appearance
            const icon = button.querySelector('i');
            if (isFavorited) {
                button.classList.add('active');
                icon.className = 'fa-solid fa-heart';
                button.title = 'Remove from favorites';
            } else {
                button.classList.remove('active');
                icon.className = 'fa-regular fa-heart';
                button.title = 'Add to favorites';
            }
        });
    });
}

// Add to cart function
function addToCart(productId, products) {
    const product = products.find(p => p.id === productId);
    if (!product) {
        console.error('Product not found');
        return;
    }

    // Get current cart from localStorage
    const cartData = localStorage.getItem('furnitureCart');
    let cart = cartData ? JSON.parse(cartData) : [];

    // Check if product already exists in cart
    const existingItemIndex = cart.findIndex(item => item.id === productId);

    if (existingItemIndex !== -1) {
        // Increment quantity if product exists
        cart[existingItemIndex].quantity += 1;
    } else {
        // Add new product to cart
        cart.push({
            id: product.id,
            name: product.name,
            category: product.category,
            price: product.price,
            discount_price: product.discount_price,
            image_path: product.image_path,
            quantity: 1
        });
    }

    // Save cart to localStorage
    localStorage.setItem('furnitureCart', JSON.stringify(cart));
    
    // Update cart count if the function exists
    if (typeof updateCartCount === 'function') {
        updateCartCount();
    }

    console.log('Cart updated:', cart);
}

// ===== FAVORITES FUNCTIONS =====

// Get favorites from localStorage
function getFavorites() {
    const favoritesData = localStorage.getItem('furnitureFavorites');
    return favoritesData ? JSON.parse(favoritesData) : [];
}

// Add product to favorites
function addToFavorites(productId, products) {
    const product = products.find(p => p.id === productId);
    if (!product) {
        console.error('Product not found');
        return false;
    }

    let favorites = getFavorites();
    
    // Check if product already in favorites
    const exists = favorites.some(fav => fav.id === productId);
    if (exists) {
        console.log('Product already in favorites');
        return false;
    }

    // Add to favorites
    favorites.push({
        id: product.id,
        name: product.name,
        category: product.category,
        price: product.price,
        image_path: product.image_path,
        description: product.description
    });

    localStorage.setItem('furnitureFavorites', JSON.stringify(favorites));
    console.log('Added to favorites:', product.name);
    
    // Update favorites count if function exists
    if (typeof updateFavoritesCount === 'function') {
        updateFavoritesCount();
    }
    
    return true;
}

// Remove product from favorites
function removeFromFavorites(productId) {
    let favorites = getFavorites();
    favorites = favorites.filter(fav => fav.id !== productId);
    localStorage.setItem('furnitureFavorites', JSON.stringify(favorites));
    console.log('Removed from favorites:', productId);
    
    // Update favorites count if function exists
    if (typeof updateFavoritesCount === 'function') {
        updateFavoritesCount();
    }
    
    return true;
}

// Toggle favorite status
function toggleFavorite(productId, products) {
    const favorites = getFavorites();
    const exists = favorites.some(fav => fav.id === productId);
    
    if (exists) {
        removeFromFavorites(productId);
        return false; // Not favorited anymore
    } else {
        addToFavorites(productId, products);
        return true; // Now favorited
    }
}

// Update favorites count in navbar
function updateFavoritesCount() {
    const favorites = getFavorites();
    const favCountEl = document.getElementById('favorites-count');
    if (favCountEl) {
        favCountEl.textContent = favorites.length;
        favCountEl.style.display = favorites.length > 0 ? 'inline-block' : 'none';
    }
}

// Categories list
const categories = [
    'sofa',
    'chair',
    'stool',
    'table',
    'desk',
    'kitchen',
    'vanitory',
    'matress',
    'mirror',
    'wardrove',
    'lamp',
    'tv table'
];

// Fetch ALL products by category using offset pagination
async function fetchProductsByCategory(category) {
    try {
        console.log(`Fetching ALL products for category: ${category}`);
        let allProducts = [];
        let offset = 0;
        const limit = 100;
        let hasMore = true;
        
        while (hasMore) {
            const url = `https://furniture-api.fly.dev/v1/products?category=${encodeURIComponent(category)}&limit=${limit}&offset=${offset}`;
            console.log(`📡 Fetching ${category} with offset ${offset}...`);
            
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            const products = data.data || data || [];
            
            console.log(`📦 ${category} offset ${offset}: Received ${products.length} products`);
            
            if (products.length > 0) {
                allProducts = allProducts.concat(products);
                offset += limit;
                
                // If we received fewer than limit, we've reached the end
                if (products.length < limit) {
                    hasMore = false;
                    console.log(`🛑 ${category}: Received fewer than limit, stopping`);
                }
            } else {
                hasMore = false;
                console.log(`🛑 ${category}: No more products`);
            }
        }
        
        console.log(`✅ Total ${category} products fetched: ${allProducts.length}`);
        return allProducts;
    } catch (error) {
        console.error(`Error fetching products for category ${category}:`, error);
        return [];
    }
}

// Create HTML card for a category
function createCategoryCard(category, imageUrl) {
    const displayName = category.charAt(0).toUpperCase() + category.slice(1);
    const fallbackImage = 'https://via.placeholder.com/300x300?text=' + encodeURIComponent(displayName);
    
    return `
        <div class="category-card" data-category="${category}">
            <div class="category-image">
                <img src="${imageUrl || fallbackImage}" alt="${displayName}" loading="lazy">
                <div class="category-overlay">
                    <h3 class="category-name">${displayName}</h3>
                    <p class="category-cta">Shop Now <i class="fa-solid fa-arrow-right"></i></p>
                </div>
            </div>
        </div>
    `;
}

// Initialize and render categories on the page
async function initCategories(containerId = 'categories-container') {
    const container = document.getElementById(containerId);
    
    if (!container) {
        console.error(`Container with id "${containerId}" not found`);
        return;
    }

    // Show loading state
    container.innerHTML = '<div class="loading">Loading categories...</div>';

    // Fetch first product image for each category using reduce
    const categoryCardsHTML = await categories.reduce(async (accPromise, category) => {
        const acc = await accPromise;
        const products = await fetchProductsByCategory(category);
        const firstProduct = products.length > 0 ? products[0] : null;
        const imageUrl = firstProduct ? firstProduct.image_path : null;
        
        return acc + createCategoryCard(category, imageUrl);
    }, Promise.resolve(''));

    // Display categories
    container.innerHTML = categoryCardsHTML;

    // Add click event listeners to category cards
    const categoryCards = container.querySelectorAll('.category-card');
    categoryCards.forEach(card => {
        card.addEventListener('click', (e) => {
            const category = e.currentTarget.getAttribute('data-category');
            handleCategoryClick(category);
        });
    });
}

// Handle category card click
function handleCategoryClick(category) {
    console.log(`Clicked on category: ${category}`);
    // Navigate to products page with category filter
    window.location.href = `products.html?category=${encodeURIComponent(category)}`;
}

// Export functions for use in other files if needed
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        fetchProducts,
        createProductCard,
        displayProducts,
        initProducts,
        fetchProductsByCategory,
        createCategoryCard,
        initCategories,
        categories
    };
}
