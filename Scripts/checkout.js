// Checkout Page JavaScript
let orderData = {};
const getCart = () => JSON.parse(localStorage.getItem('furnitureCart') || '[]');

function initCheckoutPage() {
    if (!getCart().length) return window.location.href = 'cart.html';

    displayOrderSummary();
    setupFormValidation();
    document.getElementById('checkout-form').addEventListener('submit', handleFormSubmit);
}

function displayOrderSummary() {
    const container = document.getElementById('checkout-items');
    if (!container) return;

    const cart = getCart();
    container.innerHTML = cart.map(item => {
        const price = item.discount_price || item.price;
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
                        <span class="order-item-total">$${(price * item.quantity).toFixed(2)}</span>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    const subtotal = cart.reduce((sum, item) => sum + ((item.discount_price || item.price) * item.quantity), 0);
    document.getElementById('checkout-subtotal').textContent = `$${subtotal.toFixed(2)}`;
    document.getElementById('checkout-total').textContent = `$${subtotal.toFixed(2)}`;
}

function setupFormValidation() {
    document.getElementById('checkout-form').querySelectorAll('input[required], select[required]').forEach(input => {
        input.addEventListener('blur', () => validateField(input));
        input.addEventListener('input', () => input.classList.contains('error') && clearError(input));
    });
}

function validateField(field) {
    const value = field.value.trim();
    let errorMessage = '';

    if (field.hasAttribute('required') && !value) errorMessage = 'This field is required';
    else if (field.type === 'email' && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) errorMessage = 'Please enter a valid email address';
    else if (field.type === 'tel' && value && !/^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,9}$/.test(value.replace(/[\s\-\(\)]/g, ''))) errorMessage = 'Please enter a valid phone number';
    else if (field.hasAttribute('minlength') && value.length < parseInt(field.getAttribute('minlength'))) errorMessage = `Must be at least ${field.getAttribute('minlength')} characters`;
    else if (field.hasAttribute('pattern') && value && !new RegExp(field.getAttribute('pattern')).test(value)) errorMessage = 'Invalid format';
    else if (field.tagName === 'SELECT' && !value) errorMessage = 'Please select an option';

    return errorMessage ? (showError(field, errorMessage), false) : (clearError(field), true);
}

function showError(field, message) {
    field.classList.add('error');
    const errorEl = field.parentElement.querySelector('.error-message');
    errorEl && (errorEl.textContent = message);
}

function clearError(field) {
    field.classList.remove('error');
    const errorEl = field.parentElement.querySelector('.error-message');
    errorEl && (errorEl.textContent = '');
}

function validateForm(form) {
    return Array.from(form.querySelectorAll('input[required], select[required]')).every(validateField);
}

function handleFormSubmit(e) {
    e.preventDefault();
    const form = e.target;
    
    if (!validateForm(form)) {
        form.querySelector('.error')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
    }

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
        orderNumber: 'FN' + Date.now() + Math.floor(Math.random() * 1000)
    };

    const submitBtn = document.getElementById('place-order-btn');
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Processing...';

    setTimeout(processOrder, 1500);
}

function processOrder() {
    localStorage.removeItem('furnitureCart');
    showSuccessModal();
    typeof updateCartCount === 'function' && updateCartCount();
}

function showSuccessModal() {
    document.getElementById('customer-name').textContent = orderData.fullName;
    document.getElementById('customer-email').textContent = orderData.email;
    document.getElementById('order-number').textContent = orderData.orderNumber;
    document.getElementById('success-modal').classList.add('show');
    console.log('🎉 Order placed!', orderData.orderNumber);
}

function updateCartCount() {
    const cartCountEl = document.getElementById('cart-count');
    if (cartCountEl) {
        const totalItems = getCart().reduce((sum, item) => sum + item.quantity, 0);
        cartCountEl.textContent = totalItems;
        cartCountEl.style.display = totalItems > 0 ? 'inline-block' : 'none';
    }
}
