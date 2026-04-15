/* ========================================
   SOUNDSPHERE — JavaScript Interactions
   ======================================== */

document.addEventListener('DOMContentLoaded', () => {

    // ===== DOM ELEMENTS =====
    const navbar = document.getElementById('navbar');
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.getElementById('navLinks');
    const scrollTopBtn = document.getElementById('scrollTop');
    const cartBtn = document.getElementById('cartBtn');
    const cartSidebar = document.getElementById('cartSidebar');
    const cartOverlay = document.getElementById('cartOverlay');
    const cartClose = document.getElementById('cartClose');
    const cartItems = document.getElementById('cartItems');
    const cartCount = document.getElementById('cartCount');
    const cartTotal = document.getElementById('cartTotal');
    const cartFooter = document.getElementById('cartFooter');
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    const productGrid = document.getElementById('productGrid');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const contactForm = document.getElementById('contactForm');
    const newsletterForm = document.getElementById('newsletterForm');
    const startShopping = document.getElementById('startShopping');

    // ===== STATE =====
    let cart = [];

    // ===== NAVBAR SCROLL EFFECT =====
    function handleScroll() {
        const scrollY = window.scrollY;

        // Navbar background
        if (scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        // Scroll to top button
        if (scrollY > 400) {
            scrollTopBtn.classList.add('show');
        } else {
            scrollTopBtn.classList.remove('show');
        }

        // Active nav link
        updateActiveNavLink();

        // Reveal animations
        handleRevealAnimations();
    }

    window.addEventListener('scroll', handleScroll);

    // ===== ACTIVE NAV LINK =====
    function updateActiveNavLink() {
        const sections = document.querySelectorAll('section[id]');
        const scrollPos = window.scrollY + 200;

        sections.forEach(section => {
            const top = section.offsetTop;
            const height = section.offsetHeight;
            const id = section.getAttribute('id');
            const link = document.querySelector(`.nav-link[href="#${id}"]`);

            if (link) {
                if (scrollPos >= top && scrollPos < top + height) {
                    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
                    link.classList.add('active');
                }
            }
        });
    }

    // ===== MOBILE MENU =====
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navLinks.classList.toggle('active');
    });

    // Close mobile menu on link click
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navLinks.classList.remove('active');
        });
    });

    // ===== SCROLL TO TOP =====
    scrollTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // ===== CART FUNCTIONALITY =====
    function openCart() {
        cartSidebar.classList.add('active');
        cartOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeCart() {
        cartSidebar.classList.remove('active');
        cartOverlay.classList.remove('active');
        document.body.style.overflow = '';
    }

    cartBtn.addEventListener('click', (e) => {
        e.preventDefault();
        openCart();
    });

    cartClose.addEventListener('click', closeCart);
    cartOverlay.addEventListener('click', closeCart);

    if (startShopping) {
        startShopping.addEventListener('click', (e) => {
            e.preventDefault();
            closeCart();
            document.getElementById('products').scrollIntoView({ behavior: 'smooth' });
        });
    }

    // Add to cart
    document.querySelectorAll('.add-to-cart').forEach(btn => {
        btn.addEventListener('click', () => {
            const name = btn.getAttribute('data-name');
            const price = parseFloat(btn.getAttribute('data-price'));

            const existingItem = cart.find(item => item.name === name);
            if (existingItem) {
                existingItem.qty += 1;
            } else {
                cart.push({ name, price, qty: 1 });
            }

            updateCart();
            showToast(`${name} added to cart!`);

            // Button animation
            btn.style.transform = 'scale(0.9)';
            setTimeout(() => { btn.style.transform = ''; }, 200);
        });
    });

    function updateCart() {
        const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
        const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);

        // Update count badge
        cartCount.textContent = totalItems;
        if (totalItems > 0) {
            cartCount.classList.add('show');
        } else {
            cartCount.classList.remove('show');
        }

        // Update total
        cartTotal.textContent = `$${totalPrice.toFixed(2)}`;

        // Show/hide footer
        cartFooter.style.display = totalItems > 0 ? 'block' : 'none';

        // Render items
        if (cart.length === 0) {
            cartItems.innerHTML = `
                <div class="cart-empty">
                    <i class="fas fa-shopping-bag"></i>
                    <p>Your cart is empty</p>
                    <a href="#products" class="btn btn-small" id="startShopping">Start Shopping</a>
                </div>
            `;
            // Re-attach listener
            const newStartShopping = document.getElementById('startShopping');
            if (newStartShopping) {
                newStartShopping.addEventListener('click', (e) => {
                    e.preventDefault();
                    closeCart();
                    document.getElementById('products').scrollIntoView({ behavior: 'smooth' });
                });
            }
        } else {
            cartItems.innerHTML = cart.map((item, index) => `
                <div class="cart-item">
                    <div class="cart-item-info">
                        <h4>${item.name}</h4>
                        <span class="cart-item-price">$${(item.price * item.qty).toFixed(2)}</span>
                        <div class="cart-item-qty">
                            <button class="qty-btn" onclick="changeQty(${index}, -1)">
                                <i class="fas fa-minus"></i>
                            </button>
                            <span class="qty-value">${item.qty}</span>
                            <button class="qty-btn" onclick="changeQty(${index}, 1)">
                                <i class="fas fa-plus"></i>
                            </button>
                        </div>
                    </div>
                    <button class="cart-item-remove" onclick="removeFromCart(${index})">
                        <i class="fas fa-trash-alt"></i>
                    </button>
                </div>
            `).join('');
        }
    }

    // Expose cart functions globally
    window.changeQty = function(index, delta) {
        cart[index].qty += delta;
        if (cart[index].qty <= 0) {
            cart.splice(index, 1);
        }
        updateCart();
    };

    window.removeFromCart = function(index) {
        const name = cart[index].name;
        cart.splice(index, 1);
        updateCart();
        showToast(`${name} removed from cart`);
    };

    // Checkout
    document.getElementById('checkoutBtn').addEventListener('click', () => {
        showToast('Checkout feature coming soon!');
    });

    // ===== TOAST NOTIFICATION =====
    let toastTimeout;
    function showToast(message) {
        clearTimeout(toastTimeout);
        toastMessage.textContent = message;
        toast.classList.add('show');
        toastTimeout = setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }

    // ===== PRODUCT FILTER =====
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Update active button
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filter = btn.getAttribute('data-filter');
            const cards = productGrid.querySelectorAll('.product-card');

            cards.forEach((card, i) => {
                const type = card.getAttribute('data-type');
                const shouldShow = filter === 'all' || type === filter;

                if (shouldShow) {
                    card.style.display = '';
                    card.style.animation = `fadeInUp 0.4s ease ${i * 0.08}s both`;
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });

    // ===== CONTACT FORM =====
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        showToast('Thank you! Your message has been sent.');
        contactForm.reset();
    });

    // ===== NEWSLETTER FORM =====
    newsletterForm.addEventListener('submit', (e) => {
        e.preventDefault();
        showToast('You\'re subscribed to our newsletter!');
        newsletterForm.reset();
    });

    // ===== SCROLL REVEAL ANIMATIONS =====
    function createRevealElements() {
        const revealSelectors = [
            '.category-card',
            '.product-card',
            '.feature-card',
            '.testimonial-card',
            '.contact-card',
            '.about-image',
            '.about-content',
            '.newsletter-content',
            '.contact-form'
        ];

        revealSelectors.forEach(selector => {
            document.querySelectorAll(selector).forEach(el => {
                el.classList.add('reveal');
            });
        });
    }

    function handleRevealAnimations() {
        const reveals = document.querySelectorAll('.reveal');
        const windowHeight = window.innerHeight;

        reveals.forEach(el => {
            const elementTop = el.getBoundingClientRect().top;
            const revealPoint = 120;

            if (elementTop < windowHeight - revealPoint) {
                el.classList.add('visible');
            }
        });
    }

    createRevealElements();
    handleRevealAnimations();

    // ===== HERO PARTICLE EFFECT =====
    function createParticles() {
        const container = document.getElementById('heroParticles');
        if (!container) return;

        for (let i = 0; i < 30; i++) {
            const particle = document.createElement('div');
            particle.classList.add('hero-particle');
            particle.style.left = Math.random() * 100 + '%';
            particle.style.top = Math.random() * 100 + '%';
            particle.style.animationDelay = Math.random() * 6 + 's';
            particle.style.animationDuration = (4 + Math.random() * 4) + 's';
            particle.style.width = (2 + Math.random() * 4) + 'px';
            particle.style.height = particle.style.width;
            container.appendChild(particle);
        }
    }

    createParticles();

    // ===== COUNTER ANIMATION =====
    function animateCounters() {
        const counters = document.querySelectorAll('.stat-number');
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const counter = entry.target;
                    const target = parseFloat(counter.getAttribute('data-target'));
                    const isDecimal = target % 1 !== 0;
                    const duration = 2000;
                    const startTime = performance.now();

                    function update(currentTime) {
                        const elapsed = currentTime - startTime;
                        const progress = Math.min(elapsed / duration, 1);
                        
                        // Ease out cubic
                        const eased = 1 - Math.pow(1 - progress, 3);
                        const current = eased * target;
                        
                        counter.textContent = isDecimal ? current.toFixed(1) : Math.floor(current);

                        if (progress < 1) {
                            requestAnimationFrame(update);
                        }
                    }

                    requestAnimationFrame(update);
                    observer.unobserve(counter);
                }
            });
        }, { threshold: 0.5 });

        counters.forEach(counter => observer.observe(counter));
    }

    animateCounters();

    // ===== SMOOTH SCROLL FOR ALL ANCHOR LINKS =====
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href === '#') return;
            
            e.preventDefault();
            const target = document.querySelector(href);
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

    // ===== WISHLIST HEART TOGGLE =====
    document.querySelectorAll('.action-btn[title="Wishlist"]').forEach(btn => {
        btn.addEventListener('click', () => {
            const icon = btn.querySelector('i');
            if (icon.classList.contains('fas')) {
                icon.classList.replace('fas', 'far');
                btn.style.color = '';
                showToast('Removed from wishlist');
            } else {
                icon.classList.replace('far', 'fas');
                btn.style.color = 'var(--danger)';
                showToast('Added to wishlist!');
            }
        });
    });

    // ===== KEYBOARD ESCAPE TO CLOSE CART =====
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeCart();
            hamburger.classList.remove('active');
            navLinks.classList.remove('active');
        }
    });

    // ===== INITIAL SCROLL CHECK =====
    handleScroll();

});
