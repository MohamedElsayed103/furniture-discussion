// Favorites Page JavaScript
const getCart = () => JSON.parse(localStorage.getItem('furnitureCart') || '[]');

function displayFavoritesPage() {
    const container = document.getElementById('favorites-container');
    const emptyState = document.getElementById('empty-favorites');
    const favorites = getFavorites();

    if (!favorites.length) {
        container.style.display = 'none';
        emptyState.style.display = 'block';
        return;
    }

    emptyState.style.display = 'none';
    container.style.display = 'grid';
    container.innerHTML = favorites.map(createFavoriteCard).join('');
    addFavoriteEventListeners(favorites);
}

function createFavoriteCard(product) {
    return `
        <div class="favorite-item" data-product-id="${product.id}">
            <div class="favorite-image">
                <img src="${product.image_path || 'https://via.placeholder.com/300x300?text=No+Image'}" alt="${product.name || 'Unnamed Product'}" loading="lazy">
                <span class="favorite-category">${product.category || 'Uncategorized'}</span>
                <button class="remove-favorite-btn" data-id="${product.id}" title="Remove from favorites">
                    <i class="fa-solid fa-heart-crack"></i>
                </button>
            </div>
            <div class="favorite-info">
                <h3 class="favorite-name">${product.name || 'Unnamed Product'}</h3>
                <p class="favorite-description">${product.description || 'No description available'}</p>
                <div class="favorite-footer">
                    <span class="favorite-price">$${product.price ? product.price.toFixed(2) : '0.00'}</span>
                    <button class="add-to-cart-from-fav" data-id="${product.id}">
                        <i class="fa-solid fa-cart-plus"></i> Add to Cart
                    </button>
                </div>
            </div>
        </div>
    `;
}

function addFavoriteEventListeners(favorites) {
    document.querySelectorAll('.remove-favorite-btn').forEach(btn => 
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            removeFromFavorites(e.currentTarget.getAttribute('data-id'));
            displayFavoritesPage();
            updateFavoritesCount();
        })
    );

    document.querySelectorAll('.add-to-cart-from-fav').forEach(btn => 
        btn.addEventListener('click', (e) => {
            const product = favorites.find(p => p.id === e.currentTarget.getAttribute('data-id'));
            if (product) {
                addToCart(product.id, favorites);
                typeof updateCartCount === 'function' && updateCartCount();
                
                e.currentTarget.innerHTML = '<i class="fa-solid fa-check"></i> Added!';
                e.currentTarget.style.background = '#28a745';
                setTimeout(() => {
                    e.currentTarget.innerHTML = '<i class="fa-solid fa-cart-plus"></i> Add to Cart';
                    e.currentTarget.style.background = '#8B6F47';
                }, 1500);
            }
        })
    );
}

function updateCartCount() {
    const cartCountEl = document.getElementById('cart-count');
    if (cartCountEl) {
        const totalItems = getCart().reduce((sum, item) => sum + item.quantity, 0);
        cartCountEl.textContent = totalItems;
        cartCountEl.style.display = totalItems > 0 ? 'inline-block' : 'none';
    }
}
