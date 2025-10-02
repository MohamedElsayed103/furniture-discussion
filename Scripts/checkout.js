// Checkout Page JavaScript

let orderData = {};

// Initialize checkout page
function initCheckoutPage() {
    // Check if cart has items
    const cart = getCart();
    if (cart.length === 0) {
        // Redirect to cart if empty
        window.location.href = 'cart.html';
        return;
    }

    // Display order summary
    displayOrderSummary();

    // Setup form validation
    setupFormValidation();

    // Handle form submission
    const form = document.getElementById('checkout-form');
    form.addEventListener('submit', handleFormSubmit);
}

// Display order summary
function displayOrderSummary() {
    const cart = getCart();
    const container = document.getElementById('checkout-items');

    if (!container) return;

    // Create order items HTML
    const itemsHTML = cart.map(item => {
        const price = item.discount_price || item.price;
        const total = price * item.quantity;
        return `
            <div class="order-item">
                <div class="order-item-image">
                    <img src="${item.image_path || 'https://via.placeholder.com/80'}" alt="${item.name}">
                </div>
                <div class="order-item-details">
                    <div class="order-item-name">${item.name}</div>
                    <div class="order-item-meta">${item.category}</div>
                    <div class="order-item-price">
                        <span class="order-item-quantity">Qty: ${item.quantity}</span>
                        <span class="order-item-total">$${total.toFixed(2)}</span>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    container.innerHTML = itemsHTML;

    // Calculate totals
    const subtotal = cart.reduce((sum, item) => {
        const price = item.discount_price || item.price;
        return sum + (price * item.quantity);
    }, 0);

    document.getElementById('checkout-subtotal').textContent = `$${subtotal.toFixed(2)}`;
    document.getElementById('checkout-total').textContent = `$${subtotal.toFixed(2)}`;
}

// Setup form validation
function setupFormValidation() {
    const form = document.getElementById('checkout-form');
    const inputs = form.querySelectorAll('input[required], select[required]');

    inputs.forEach(input => {
        // Validate on blur
        input.addEventListener('blur', () => validateField(input));
        
        // Clear error on input
        input.addEventListener('input', () => {
            if (input.classList.contains('error')) {
                clearError(input);
            }
        });
    });
}

// Validate individual field
function validateField(field) {
    const value = field.value.trim();
    const fieldName = field.name;
    let errorMessage = '';

    // Check if required field is empty
    if (field.hasAttribute('required') && !value) {
        errorMessage = 'This field is required';
    }
    // Email validation
    else if (field.type === 'email' && value) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
            errorMessage = 'Please enter a valid email address';
        }
    }
    // Phone validation
    else if (field.type === 'tel' && value) {
        const phoneRegex = /^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,9}$/;
        if (!phoneRegex.test(value.replace(/[\s\-\(\)]/g, ''))) {
            errorMessage = 'Please enter a valid phone number';
        }
    }
    // Minimum length validation
    else if (field.hasAttribute('minlength')) {
        const minLength = parseInt(field.getAttribute('minlength'));
        if (value.length < minLength) {
            errorMessage = `Must be at least ${minLength} characters`;
        }
    }
    // Pattern validation
    else if (field.hasAttribute('pattern') && value) {
        const pattern = new RegExp(field.getAttribute('pattern'));
        if (!pattern.test(value)) {
            errorMessage = 'Invalid format';
        }
    }
    // Select validation
    else if (field.tagName === 'SELECT' && !value) {
        errorMessage = 'Please select an option';
    }

    if (errorMessage) {
        showError(field, errorMessage);
        return false;
    } else {
        clearError(field);
        return true;
    }
}

// Show error message
function showError(field, message) {
    field.classList.add('error');
    const errorElement = field.parentElement.querySelector('.error-message');
    if (errorElement) {
        errorElement.textContent = message;
    }
}

// Clear error message
function clearError(field) {
    field.classList.remove('error');
    const errorElement = field.parentElement.querySelector('.error-message');
    if (errorElement) {
        errorElement.textContent = '';
    }
}

// Validate entire form
function validateForm(form) {
    let isValid = true;
    const inputs = form.querySelectorAll('input[required], select[required]');

    inputs.forEach(input => {
        if (!validateField(input)) {
            isValid = false;
        }
    });

    return isValid;
}

// Handle form submission
function handleFormSubmit(e) {
    e.preventDefault();

    const form = e.target;
    
    // Validate form
    if (!validateForm(form)) {
        // Scroll to first error
        const firstError = form.querySelector('.error');
        if (firstError) {
            firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        return;
    }

    // Collect form data
    const formData = new FormData(form);
    orderData = {
        fullName: formData.get('fullName'),
        email: formData.get('email'),
        phone: formData.get('phone'),
        address: formData.get('address'),
        city: formData.get('city'),
        state: formData.get('state'),
        zip: formData.get('zip'),
        country: formData.get('country'),
        notes: formData.get('notes') || 'None',
        items: getCart(),
        orderDate: new Date().toISOString(),
        orderNumber: generateOrderNumber()
    };

    // Disable submit button
    const submitBtn = document.getElementById('place-order-btn');
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Processing...';

    // Simulate API call delay
    setTimeout(() => {
        processOrder();
    }, 1500);
}

// Generate random order number
function generateOrderNumber() {
    return 'FN' + Date.now() + Math.floor(Math.random() * 1000);
}

// Process order
function processOrder() {
    console.log('Order Data:', orderData);

    // Clear cart
    localStorage.removeItem('furnitureCart');

    // Show success modal
    showSuccessModal();

    // Update cart count
    if (typeof updateCartCount === 'function') {
        updateCartCount();
    }
}

// Show success modal
function showSuccessModal() {
    const modal = document.getElementById('success-modal');
    const customerName = document.getElementById('customer-name');
    const customerEmail = document.getElementById('customer-email');
    const orderNumber = document.getElementById('order-number');

    // Populate modal with customer info
    customerName.textContent = orderData.fullName;
    customerEmail.textContent = orderData.email;
    orderNumber.textContent = orderData.orderNumber;

    // Show modal
    modal.classList.add('show');

    // Confetti effect (optional - just a console log)
    console.log('🎉 Order placed successfully!');
    console.log('Order Number:', orderData.orderNumber);
    console.log('Customer:', orderData.fullName);
    console.log('Email:', orderData.email);
}

// Get cart from localStorage
function getCart() {
    const cartData = localStorage.getItem('furnitureCart');
    return cartData ? JSON.parse(cartData) : [];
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
