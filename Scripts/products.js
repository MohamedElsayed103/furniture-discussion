// Products Page JavaScript

let allProducts = [];
let filteredProducts = [];

// Initialize products page
async function initProductsPage() {
    const container = document.getElementById('all-products-container');
    const categoryFilter = document.getElementById('category-filter');
    const sortSelect = document.getElementById('sort-select');
    const searchInput = document.getElementById('search-input');
    
    if (!container) {
        console.error('Products container not found');
        return;
    }

    // Check if we have a category in URL
    const urlParams = new URLSearchParams(window.location.search);
    const categoryParam = urlParams.get('category');
    
    if (categoryParam) {
        // Set the filter value (case-insensitive match)
        const options = categoryFilter.options;
        for (let i = 0; i < options.length; i++) {
            if (options[i].value.toLowerCase() === categoryParam.toLowerCase()) {
                categoryFilter.value = options[i].value;
                break;
            }
        }
    }

    // Initial display - this will fetch the products based on selected category
    await applyFiltersAndSort();

    // Add event listeners
    categoryFilter.addEventListener('change', applyFiltersAndSort);
    sortSelect.addEventListener('change', applyFiltersAndSort);
    searchInput.addEventListener('input', applyFiltersAndSort);
}

// Apply filters and sorting
async function applyFiltersAndSort() {
    const categoryFilter = document.getElementById('category-filter');
    const sortSelect = document.getElementById('sort-select');
    const searchInput = document.getElementById('search-input');
    const container = document.getElementById('all-products-container');
    
    const selectedCategory = categoryFilter.value;
    const selectedSort = sortSelect.value;
    const searchQuery = searchInput.value.toLowerCase().trim();

    // Show loading state
    container.innerHTML = '<div class="loading">Loading products...</div>';

    try {
        // Always fetch all products first
        console.log('🔍 Starting to fetch ALL products...');
        const allProds = await fetchProducts();
        console.log('📦 All products fetched:', allProds.length);
        
        // Log unique categories available
        if (allProds.length > 0) {
            const uniqueCategories = [...new Set(allProds.map(p => p.category))];
            console.log('📂 Available categories in data:', uniqueCategories);
        }
        
        // Filter based on category
        if (selectedCategory === 'all') {
            console.log('✅ Showing all categories');
            filteredProducts = allProds;
        } else {
            // Client-side filtering by category
            console.log('🔎 Filtering by category:', selectedCategory);
            filteredProducts = allProds.filter(product => {
                const productCategory = (product.category || '').toLowerCase().trim();
                const filterCategory = selectedCategory.toLowerCase().trim();
                return productCategory === filterCategory;
            });
            
            console.log(`Found ${filteredProducts.length} products matching "${selectedCategory}"`);
        }
        
        // Filter by search query (name)
        if (searchQuery) {
            console.log('🔎 Filtering by search:', searchQuery);
            filteredProducts = filteredProducts.filter(product => {
                const productName = (product.name || '').toLowerCase();
                return productName.includes(searchQuery);
            });
            console.log(`Found ${filteredProducts.length} products matching search "${searchQuery}"`);
        }
        
        if (filteredProducts.length > 0) {
            console.log('✅ Sample filtered product:', filteredProducts[0]);
        } else {
            console.warn('⚠️ No products matched the filters!');
        }
    } catch (error) {
        console.error('❌ Error in applyFiltersAndSort:', error);
        filteredProducts = [];
    }

    // Sort products
    switch (selectedSort) {
        case 'price-low':
            filteredProducts.sort((a, b) => {
                const priceA = a.discount_price || a.price;
                const priceB = b.discount_price || b.price;
                return priceA - priceB;
            });
            break;
        case 'price-high':
            filteredProducts.sort((a, b) => {
                const priceA = a.discount_price || a.price;
                const priceB = b.discount_price || b.price;
                return priceB - priceA;
            });
            break;
        case 'name-asc':
            filteredProducts.sort((a, b) => a.name.localeCompare(b.name));
            break;
        case 'name-desc':
            filteredProducts.sort((a, b) => b.name.localeCompare(a.name));
            break;
        default:
            // Default order (as received from API)
            break;
    }

    // Display products
    if (filteredProducts.length === 0) {
        container.innerHTML = '<div class="no-products">No products found with the selected filters.</div>';
    } else {
        container.innerHTML = filteredProducts.map(product => createProductCard(product)).join('');
        
        // Add event listeners to "Add to Cart" buttons
        const addToCartButtons = container.querySelectorAll('.add-to-cart-btn');
        addToCartButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const productId = e.currentTarget.getAttribute('data-id');
                addToCartFromPage(productId);
            });
        });
        
        // Add event listeners to "Favorite" buttons
        const favoriteButtons = container.querySelectorAll('.favorite-btn');
        favoriteButtons.forEach(button => {
            button.addEventListener('click', async (e) => {
                e.stopPropagation();
                const productId = e.currentTarget.getAttribute('data-id');
                
                // Fetch all products to pass to toggleFavorite
                const allProds = await fetchProducts();
                const isFavorited = toggleFavorite(productId, allProds);
                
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

    // Update results count
    updateResultsCount(filteredProducts.length);
}

// Update results count display
function updateResultsCount(count) {
    const resultsCountEl = document.getElementById('results-count');
    if (resultsCountEl) {
        resultsCountEl.innerHTML = `Showing <strong>${count}</strong> product${count !== 1 ? 's' : ''}`;
    }
}

// Add product to cart from products page
function addToCartFromPage(productId) {
    const product = filteredProducts.find(p => p.id === productId);
    if (product) {
        addToCart(productId, filteredProducts);
        updateCartCount();
    }
}

// Update cart count badge
function updateCartCount() {
    const cart = getCart();
    const cartCountEl = document.getElementById('cart-count');
    if (cartCountEl) {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCountEl.textContent = totalItems;
        cartCountEl.style.display = totalItems > 0 ? 'inline-block' : 'none';
    }
}

// Get cart from localStorage
function getCart() {
    const cartData = localStorage.getItem('furnitureCart');
    return cartData ? JSON.parse(cartData) : [];
}
