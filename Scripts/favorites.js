// Favorites Page JavaScript

// Display all favorited products
function displayFavoritesPage() {
    const container = document.getElementById('favorites-container');
    const emptyState = document.getElementById('empty-favorites');
    const favorites = getFavorites();

    if (favorites.length === 0) {
        // Show empty state
        container.style.display = 'none';
        emptyState.style.display = 'block';
        return;
    }

    // Hide empty state and show favorites
    emptyState.style.display = 'none';
    container.style.display = 'grid';

    // Create favorite item cards
    container.innerHTML = favorites.map(product => createFavoriteCard(product)).join('');

    // Add event listeners
    addFavoriteEventListeners(favorites);
}

// Create HTML card for a favorite item
function createFavoriteCard(product) {
    const imageUrl = product.image_path || 'https://via.placeholder.com/300x300?text=No+Image';
    const productName = product.name || 'Unnamed Product';
    const productCategory = product.category || 'Uncategorized';
    const productDescription = product.description || 'No description available';
    const productPrice = product.price ? product.price.toFixed(2) : '0.00';

    return `
        <div class="favorite-item" data-product-id="${product.id}">
            <div class="favorite-image">
                <img src="${imageUrl}" alt="${productName}" loading="lazy">
                <span class="favorite-category">${productCategory}</span>
                <button class="remove-favorite-btn" data-id="${product.id}" title="Remove from favorites">
                    <i class="fa-solid fa-heart-crack"></i>
                </button>
            </div>
            <div class="favorite-info">
                <h3 class="favorite-name">${productName}</h3>
                <p class="favorite-description">${productDescription}</p>
                <div class="favorite-footer">
                    <span class="favorite-price">$${productPrice}</span>
                    <button class="add-to-cart-from-fav" data-id="${product.id}">
                        <i class="fa-solid fa-cart-plus"></i> Add to Cart
                    </button>
                </div>
            </div>
        </div>
    `;
}

// Add event listeners to favorite items
function addFavoriteEventListeners(favorites) {
    // Remove from favorites buttons
    const removeButtons = document.querySelectorAll('.remove-favorite-btn');
    removeButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            e.stopPropagation();
            const productId = e.currentTarget.getAttribute('data-id');
            removeFromFavorites(productId);
            
            // Reload the page
            displayFavoritesPage();
            updateFavoritesCount();
        });
    });

    // Add to cart buttons
    const addToCartButtons = document.querySelectorAll('.add-to-cart-from-fav');
    addToCartButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            const productId = e.currentTarget.getAttribute('data-id');
            const product = favorites.find(p => p.id === productId);
            
            if (product) {
                // Use the addToCart function from script.js
                addToCart(productId, favorites);
                
                // Update cart count
                if (typeof updateCartCount === 'function') {
                    updateCartCount();
                }
                
                // Visual feedback
                e.currentTarget.innerHTML = '<i class="fa-solid fa-check"></i> Added!';
                e.currentTarget.style.background = '#28a745';
                
                setTimeout(() => {
                    e.currentTarget.innerHTML = '<i class="fa-solid fa-cart-plus"></i> Add to Cart';
                    e.currentTarget.style.background = '#007BFF';
                }, 1500);
            }
        });
    });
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
