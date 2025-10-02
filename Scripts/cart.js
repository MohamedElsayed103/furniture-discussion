// Cart Page JavaScript

// Initialize cart page
function initCartPage() {
    displayCartItems();
    updateCartSummary();
}

// Display cart items
function displayCartItems() {
    const container = document.getElementById('cart-items-container');
    const cart = getCart();
    
    if (!container) {
        console.error('Cart items container not found');
        return;
    }

    if (cart.length === 0) {
        container.innerHTML = `
            <div class="empty-cart">
                <div class="empty-cart-icon">
                    <i class="fa-solid fa-cart-shopping"></i>
                </div>
                <h2>Your cart is empty</h2>
                <p>Add some items to your cart to get started!</p>
                <a href="products.html">
                    <i class="fa-solid fa-arrow-left"></i> Start Shopping
                </a>
            </div>
        `;
        return;
    }

    // Create cart items HTML
    const cartItemsHTML = cart.map(item => createCartItemHTML(item)).join('');
    container.innerHTML = cartItemsHTML;

    // Add event listeners to quantity buttons and remove buttons
    addCartEventListeners();
}

// Create HTML for a cart item
function createCartItemHTML(item) {
    const imageUrl = item.image_path || 'https://via.placeholder.com/120x120?text=No+Image';
    const itemPrice = item.discount_price || item.price;
    const itemTotal = (itemPrice * item.quantity).toFixed(2);

    return `
        <div class="cart-item" data-id="${item.id}">
            <div class="cart-item-image">
                <img src="${imageUrl}" alt="${item.name}" loading="lazy">
            </div>
            <div class="cart-item-details">
                <h3 class="cart-item-name">${item.name}</h3>
                <p class="cart-item-category">${item.category}</p>
                <p class="cart-item-price">$${itemPrice.toFixed(2)} each</p>
            </div>
            <div class="cart-item-actions">
                <div class="quantity-controls">
                    <button class="quantity-btn decrease-btn" data-id="${item.id}">
                        <i class="fa-solid fa-minus"></i>
                    </button>
                    <span class="quantity-display">${item.quantity}</span>
                    <button class="quantity-btn increase-btn" data-id="${item.id}">
                        <i class="fa-solid fa-plus"></i>
                    </button>
                </div>
                <div class="cart-item-total" style="font-size: 20px; font-weight: 700; color: #007BFF; margin: 8px 0;">
                    $${itemTotal}
                </div>
                <button class="remove-btn" data-id="${item.id}">
                    <i class="fa-solid fa-trash"></i> Remove
                </button>
            </div>
        </div>
    `;
}

// Add event listeners to cart item buttons
function addCartEventListeners() {
    // Increase quantity buttons
    document.querySelectorAll('.increase-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const productId = e.currentTarget.getAttribute('data-id');
            updateQuantity(productId, 1);
        });
    });

    // Decrease quantity buttons
    document.querySelectorAll('.decrease-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const productId = e.currentTarget.getAttribute('data-id');
            updateQuantity(productId, -1);
        });
    });

    // Remove buttons
    document.querySelectorAll('.remove-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const productId = e.currentTarget.getAttribute('data-id');
            removeFromCart(productId);
        });
    });
}

// Update quantity of item in cart
function updateQuantity(productId, change) {
    const cart = getCart();
    const itemIndex = cart.findIndex(item => item.id === productId);
    
    if (itemIndex !== -1) {
        cart[itemIndex].quantity += change;
        
        if (cart[itemIndex].quantity <= 0) {
            removeFromCart(productId);
            return;
        }
        
        saveCart(cart);
        displayCartItems();
        updateCartSummary();
        updateCartCount();
    }
}

// Remove item from cart
function removeFromCart(productId) {
    let cart = getCart();
    cart = cart.filter(item => item.id !== productId);
    saveCart(cart);
    displayCartItems();
    updateCartSummary();
    updateCartCount();
}

// Update cart summary (totals)
function updateCartSummary() {
    const cart = getCart();
    
    // Calculate subtotal
    const subtotal = cart.reduce((sum, item) => {
        const price = item.discount_price || item.price;
        return sum + (price * item.quantity);
    }, 0);
    
    // Total is same as subtotal (no tax)
    const total = subtotal;
    
    // Update display
    document.getElementById('cart-subtotal').textContent = `$${subtotal.toFixed(2)}`;
    document.getElementById('cart-total').textContent = `$${total.toFixed(2)}`;
    
    // Show/hide checkout button based on cart
    const checkoutBtn = document.getElementById('checkout-btn');
    if (checkoutBtn) {
        if (cart.length === 0) {
            checkoutBtn.style.display = 'none';
        } else {
            checkoutBtn.style.display = 'flex';
        }
    }
}

// Clear cart
function clearCart() {
    localStorage.removeItem('furnitureCart');
    displayCartItems();
    updateCartSummary();
    updateCartCount();
}

// Get cart from localStorage
function getCart() {
    const cartData = localStorage.getItem('furnitureCart');
    return cartData ? JSON.parse(cartData) : [];
}

// Save cart to localStorage
function saveCart(cart) {
    localStorage.setItem('furnitureCart', JSON.stringify(cart));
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
