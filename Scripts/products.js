// Products Page JavaScript
let filteredProducts = [];
const getCart = () => JSON.parse(localStorage.getItem('furnitureCart') || '[]');

async function initProductsPage() {
    const container = document.getElementById('all-products-container');
    if (!container) return console.error('Products container not found');

    const categoryFilter = document.getElementById('category-filter');
    const urlCategory = new URLSearchParams(window.location.search).get('category');
    
    if (urlCategory) {
        Array.from(categoryFilter.options).some(opt => {
            if (opt.value.toLowerCase() === urlCategory.toLowerCase()) {
                categoryFilter.value = opt.value;
                return true;
            }
        });
    }

    await applyFiltersAndSort();

    ['change', 'change', 'input'].forEach((event, i) => 
        [categoryFilter, document.getElementById('sort-select'), document.getElementById('search-input')][i]
            ?.addEventListener(event, applyFiltersAndSort)
    );
}

async function applyFiltersAndSort() {
    const container = document.getElementById('all-products-container');
    const selectedCategory = document.getElementById('category-filter').value;
    const selectedSort = document.getElementById('sort-select').value;
    const searchQuery = document.getElementById('search-input').value.toLowerCase().trim();

    container.innerHTML = '<div class="loading">Loading products...</div>';

    try {
        const allProds = await fetchProducts();
        filteredProducts = selectedCategory === 'all' 
            ? allProds 
            : allProds.filter(p => (p.category || '').toLowerCase().trim() === selectedCategory.toLowerCase().trim());
        
        if (searchQuery) {
            filteredProducts = filteredProducts.filter(p => (p.name || '').toLowerCase().includes(searchQuery));
        }
    } catch (error) {
        console.error('❌ Error in applyFiltersAndSort:', error);
        filteredProducts = [];
    }

    const sortFunctions = {
        'price-low': (a, b) => (a.discount_price || a.price) - (b.discount_price || b.price),
        'price-high': (a, b) => (b.discount_price || b.price) - (a.discount_price || a.price),
        'name-asc': (a, b) => a.name.localeCompare(b.name),
        'name-desc': (a, b) => b.name.localeCompare(a.name)
    };
    
    sortFunctions[selectedSort] && filteredProducts.sort(sortFunctions[selectedSort]);

    if (!filteredProducts.length) {
        container.innerHTML = '<div class="no-products">No products found with the selected filters.</div>';
    } else {
        container.innerHTML = filteredProducts.map(createProductCard).join('');
        
        container.querySelectorAll('.add-to-cart-btn').forEach(btn => 
            btn.addEventListener('click', (e) => addToCartFromPage(e.currentTarget.getAttribute('data-id')))
        );
        
        container.querySelectorAll('.favorite-btn').forEach(btn => 
            btn.addEventListener('click', async (e) => {
                e.stopPropagation();
                const productId = e.currentTarget.getAttribute('data-id');
                const isFavorited = toggleFavorite(productId, await fetchProducts());
                const icon = btn.querySelector('i');
                btn.classList.toggle('active', isFavorited);
                icon.className = `fa-${isFavorited ? 'solid' : 'regular'} fa-heart`;
                btn.title = isFavorited ? 'Remove from favorites' : 'Add to favorites';
            })
        );
    }

    updateResultsCount(filteredProducts.length);
}

function updateResultsCount(count) {
    const resultsCountEl = document.getElementById('results-count');
    resultsCountEl && (resultsCountEl.innerHTML = `Showing <strong>${count}</strong> product${count !== 1 ? 's' : ''}`);
}

function addToCartFromPage(productId) {
    const product = filteredProducts.find(p => p.id === productId);
    product && (addToCart(productId, filteredProducts), updateCartCount());
}

function updateCartCount() {
    const cartCountEl = document.getElementById('cart-count');
    if (cartCountEl) {
        const totalItems = getCart().reduce((sum, item) => sum + item.quantity, 0);
        cartCountEl.textContent = totalItems;
        cartCountEl.style.display = totalItems > 0 ? 'inline-block' : 'none';
    }
}
