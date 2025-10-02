// Cart Page JavaScript
const getCart = () => JSON.parse(localStorage.getItem('furnitureCart') || '[]');
const saveCart = (cart) => localStorage.setItem('furnitureCart', JSON.stringify(cart));

function initCartPage() {
    displayCartItems();
    updateCartSummary();
}

function displayCartItems() {
    const container = document.getElementById('cart-items-container');
    if (!container) return console.error('Cart items container not found');

    const cart = getCart();
    if (!cart.length) {
        container.innerHTML = `
            <div class="empty-cart">
                <div class="empty-cart-icon"><i class="fa-solid fa-cart-shopping"></i></div>
                <h2>Your cart is empty</h2>
                <p>Add some items to your cart to get started!</p>
                <a href="products.html"><i class="fa-solid fa-arrow-left"></i> Start Shopping</a>
            </div>
        `;
        return;
    }

    container.innerHTML = cart.map(createCartItemHTML).join('');
    addCartEventListeners();
}

function createCartItemHTML(item) {
    const itemPrice = item.discount_price || item.price;
    return `
        <div class="cart-item" data-id="${item.id}">
            <div class="cart-item-image">
                <img src="${item.image_path || 'https://via.placeholder.com/120x120?text=No+Image'}" alt="${item.name}" loading="lazy">
            </div>
            <div class="cart-item-details">
                <h3 class="cart-item-name">${item.name}</h3>
                <p class="cart-item-category">${item.category}</p>
                <p class="cart-item-price">$${itemPrice.toFixed(2)} each</p>
            </div>
            <div class="cart-item-actions">
                <div class="quantity-controls">
                    <button class="quantity-btn decrease-btn" data-id="${item.id}"><i class="fa-solid fa-minus"></i></button>
                    <span class="quantity-display">${item.quantity}</span>
                    <button class="quantity-btn increase-btn" data-id="${item.id}"><i class="fa-solid fa-plus"></i></button>
                </div>
                <div class="cart-item-total" style="font-size: 20px; font-weight: 700; color: #8B6F47; margin: 8px 0;">
                    $${(itemPrice * item.quantity).toFixed(2)}
                </div>
                <button class="remove-btn" data-id="${item.id}"><i class="fa-solid fa-trash"></i> Remove</button>
            </div>
        </div>
    `;
}

function addCartEventListeners() {
    document.querySelectorAll('.increase-btn').forEach(btn => 
        btn.addEventListener('click', (e) => updateQuantity(e.currentTarget.getAttribute('data-id'), 1))
    );
    document.querySelectorAll('.decrease-btn').forEach(btn => 
        btn.addEventListener('click', (e) => updateQuantity(e.currentTarget.getAttribute('data-id'), -1))
    );
    document.querySelectorAll('.remove-btn').forEach(btn => 
        btn.addEventListener('click', (e) => removeFromCart(e.currentTarget.getAttribute('data-id')))
    );
}

function updateQuantity(productId, change) {
    const cart = getCart();
    const item = cart.find(item => item.id === productId);
    
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) return removeFromCart(productId);
        
        saveCart(cart);
        displayCartItems();
        updateCartSummary();
        updateCartCount();
    }
}

function removeFromCart(productId) {
    const cart = getCart();
    const itemName = cart.find(item => item.id === productId)?.name || 'Item';
    
    saveCart(cart.filter(item => item.id !== productId));
    displayCartItems();
    updateCartSummary();
    updateCartCount();
    
    typeof showToast === 'function' && showToast('Item Removed', `${itemName} has been removed from your cart.`, 'info');
}

function updateCartSummary() {
    const cart = getCart();
    const subtotal = cart.reduce((sum, item) => sum + ((item.discount_price || item.price) * item.quantity), 0);
    
    document.getElementById('cart-subtotal').textContent = `$${subtotal.toFixed(2)}`;
    document.getElementById('cart-total').textContent = `$${subtotal.toFixed(2)}`;
    
    const checkoutBtn = document.getElementById('checkout-btn');
    checkoutBtn && (checkoutBtn.style.display = cart.length ? 'flex' : 'none');
}

function clearCart() {
    localStorage.removeItem('furnitureCart');
    displayCartItems();
    updateCartSummary();
    updateCartCount();
}

function updateCartCount() {
    const cartCountEl = document.getElementById('cart-count');
    if (cartCountEl) {
        const totalItems = getCart().reduce((sum, item) => sum + item.quantity, 0);
        cartCountEl.textContent = totalItems;
        cartCountEl.style.display = totalItems > 0 ? 'inline-block' : 'none';
    }
}
