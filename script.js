// GSAP and ScrollTrigger Registration
gsap.registerPlugin(ScrollTrigger);

// DOM Elements
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');
const cartModal = document.getElementById('cartModal');
const cartItems = document.getElementById('cartItems');
const cartTotal = document.getElementById('cartTotal');
const cartCount = document.querySelector('.cart-count');
const checkoutPage = document.getElementById('checkoutPage');
const checkoutForm = document.getElementById('checkoutForm');
const productsGrid = document.getElementById('productsGrid');
const priceRange = document.getElementById('priceRange');
const priceValue = document.getElementById('priceValue');

// Sample Products Data - Exactly 3 products
const products = [
    {
        id: 1,
        title: "Professional DSLR Camera",
        price: 899,
        description: "High-quality DSLR camera perfect for professional photography",
        image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
    },
    {
        id: 2,
        title: "Studio Lighting Kit",
        price: 299,
        description: "Complete studio lighting setup for perfect shots",
        image: "https://images.unsplash.com/photo-1606983340126-99ab4feaa64a?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
    },
    {
        id: 3,
        title: "Portrait Lens 85mm",
        price: 599,
        description: "Professional portrait lens for stunning bokeh effects",
        image: "https://tse1.mm.bing.net/th/id/OIP.hnPGyYxXUMEqtWKgkSpgKQHaG7?o=7rm=3&rs=1&pid=ImgDetMain&o=7&rm=3"
    }
];

// Shopping Cart
let cart = [];
let cartItemCount = 0;

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    initializeAnimations();
    renderProducts();
    setupEventListeners();
    setupGSAPAnimations();
});

// GSAP Animations
function setupGSAPAnimations() {
    // Hero section animations
    gsap.timeline()
        .from('.hero-title', { opacity: 0, y: 50, duration: 1, ease: "power2.out" })
        .from('.hero-subtitle', { opacity: 0, y: 50, duration: 1, ease: "power2.out" }, "-=0.5")
        .from('.cta-button', { opacity: 0, y: 50, duration: 1, ease: "power2.out" }, "-=0.5");

    // Scroll animations - Fixed to keep cards in straight line with full visibility
    gsap.from('.service-card', {
        scrollTrigger: {
            trigger: '.services',
            start: 'top 80%',
            end: 'bottom 20%',
            toggleActions: 'play none none reverse'
        },
        opacity: 1,
        y: 0,
        duration: 0.5,
        stagger: 0.1,
        ease: "power2.out"
    });

    gsap.from('.product-card', {
        scrollTrigger: {
            trigger: '.products',
            start: 'top 80%',
            end: 'bottom 20%',
            toggleActions: 'play none none reverse'
        },
        opacity: 1,
        y: 0,
        duration: 0.5,
        stagger: 0.1,
        ease: "power2.out"
    });

    // Parallax effect for hero
    gsap.to('.hero-image img', {
        yPercent: -50,
        ease: "none",
        scrollTrigger: {
            trigger: '.hero',
            start: 'top bottom',
            end: 'bottom top',
            scrub: true
        }
    });
}

// Event Listeners
function setupEventListeners() {
    // Mobile menu toggle
    hamburger.addEventListener('click', toggleMobileMenu);

    // Cart functionality
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('add-to-cart')) {
            addToCart(e);
        }
    });

    document.querySelector('.cart-icon').addEventListener('click', openCart);
    document.querySelector('.close-cart').addEventListener('click', closeCart);
    document.querySelector('.checkout-btn').addEventListener('click', checkout);
    document.querySelector('.back-btn').addEventListener('click', backToCart);
    
    // Price filter
    priceRange.addEventListener('input', filterProducts);
    
    // Checkout form
    checkoutForm.addEventListener('submit', completeOrder);
}

// Mobile Menu Toggle
function toggleMobileMenu() {
    hamburger.classList.toggle('active');
    navMenu.classList.toggle('active');
}

// Render Products
function renderProducts(filteredProducts = products) {
    productsGrid.innerHTML = '';
    
    filteredProducts.forEach(product => {
        const productCard = document.createElement('div');
        productCard.className = 'product-card';
        productCard.innerHTML = `
            <img src="${product.image}" alt="${product.title}" class="product-image">
            <div class="product-info">
                <h3 class="product-title">${product.title}</h3>
                <p class="product-price">$${product.price}</p>
                <p class="product-description">${product.description}</p>
                <button class="add-to-cart" data-id="${product.id}">Add to Cart</button>
            </div>
        `;
        productsGrid.appendChild(productCard);
    });
}

// Add to Cart
function addToCart(e) {
    const productId = parseInt(e.target.dataset.id);
    const product = products.find(p => p.id === productId);
    
    if (product) {
        const existingItem = cart.find(item => item.id === productId);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({...product, quantity: 1});
        }
        
        cartItemCount += 1;
        updateCartDisplay();
        showCartNotification(`${product.title} added to cart!`);
    }
}

// Update Cart Display
function updateCartDisplay() {
    cartCount.textContent = cartItemCount;
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<p>Your cart is empty</p>';
        cartTotal.textContent = '0';
        return;
    }
    
    cartItems.innerHTML = '';
    let total = 0;
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <div>
                <h4>${item.title}</h4>
                <p>$${item.price} x ${item.quantity}</p>
            </div>
            <div>
                <p>$${itemTotal}</p>
                <button onclick="removeFromCart(${item.id})" style="background: none; border: none; color: red; cursor: pointer;">×</button>
            </div>
        `;
        cartItems.appendChild(cartItem);
    });
    
    cartTotal.textContent = total;
}

// Remove from Cart
function removeFromCart(productId) {
    const itemIndex = cart.findIndex(item => item.id === productId);
    
    if (itemIndex !== -1) {
        cartItemCount -= cart[itemIndex].quantity;
        cart.splice(itemIndex, 1);
        updateCartDisplay();
    }
}

// Filter Products
function filterProducts() {
    const maxPrice = parseInt(priceRange.value);
    priceValue.textContent = `$${maxPrice}`;
    
    const filteredProducts = products.filter(product => product.price <= maxPrice);
    renderProducts(filteredProducts);
}

// Cart Functions
function openCart() {
    cartModal.style.display = 'block';
    updateCartDisplay();
}

function closeCart() {
    cartModal.style.display = 'none';
}

function checkout() {
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }
    
    cartModal.style.display = 'none';
    checkoutPage.style.display = 'block';
    
    // Populate checkout page
    const orderItems = document.getElementById('orderItems');
    const orderTotal = document.getElementById('orderTotal');
    
    orderItems.innerHTML = '';
    let total = 0;
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        
        const orderItem = document.createElement('div');
        orderItem.innerHTML = `
            <p>${item.title} x ${item.quantity} - $${itemTotal}</p>
        `;
        orderItems.appendChild(orderItem);
    });
    
    orderTotal.textContent = total;
}

function backToCart() {
    checkoutPage.style.display = 'none';
    openCart();
}

function completeOrder(e) {
    e.preventDefault();
    
    const name = document.getElementById('customerName').value;
    const email = document.getElementById('customerEmail').value;
    const address = document.getElementById('customerAddress').value;
    
    if (!name || !email || !address) {
        alert('Please fill in all fields');
        return;
    }
    
    alert(`Order completed successfully!\n\nThank you ${name} for your purchase.`);
    
    // Clear cart
    cart = [];
    cartItemCount = 0;
    updateCartDisplay();
    
    checkoutPage.style.display = 'none';
}

// Show notification
function showCartNotification(message) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #667eea;
        color: white;
        padding: 1rem 2rem;
        border-radius: 10px;
        z-index: 3000;
        animation: slideIn 0.3s ease;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Initialize animations
function initializeAnimations() {
    // Smooth scroll behavior
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// CSS Animation Keyframes
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
`;
document.head.appendChild(style);
