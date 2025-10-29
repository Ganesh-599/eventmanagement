// script.js - Event Management System JavaScript

document.addEventListener('DOMContentLoaded', function() {
    // Initialize sample events if none exist
    initializeSampleEvents();

    // Initialize common functionalities
    initNavbar();
    initScrollToTop();

    // Page-specific initializations
    const currentPage = window.location.pathname.split('/').pop();
    switch (currentPage) {
        case 'index.html':
        case '':
            initHeroAnimations();
            break;
        case 'events.html':
            loadEvents();
            initEventCardAnimations();
            break;
        case 'admin.html':
            initAdminPanel();
            break;
        case 'register.html':
            initRegistrationForm();
            break;
        case 'payment.html':
            initPaymentPage();
            break;
        case 'success.html':
            initSuccessPage();
            break;
    }
});

// 1. Navbar & Smooth Scrolling
function initNavbar() {
    const navLinks = document.querySelectorAll('nav ul li a');
    const sections = document.querySelectorAll('section');

    // Smooth scrolling for nav links
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href.startsWith('#')) {
                e.preventDefault();
                const targetId = href.substring(1);
                const targetSection = document.getElementById(targetId);
                if (targetSection) {
                    targetSection.scrollIntoView({ behavior: 'smooth' });
                }
            }
        });
    });

    // Highlight active nav link on scroll
    window.addEventListener('scroll', function() {
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            if (pageYOffset >= sectionTop - 60) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    });

    // Live clock in navbar
    const nav = document.querySelector('nav ul');
    const clockDiv = document.createElement('div');
    clockDiv.id = 'live-clock';
    clockDiv.style.color = 'white';
    clockDiv.style.fontSize = '0.9rem';
    nav.appendChild(clockDiv);

    function updateClock() {
        const now = new Date();
        const timeString = now.toLocaleTimeString();
        clockDiv.textContent = timeString;
    }
    updateClock();
    setInterval(updateClock, 1000);
}

// Scroll to top button
function initScrollToTop() {
    const scrollBtn = document.createElement('button');
    scrollBtn.textContent = '↑';
    scrollBtn.id = 'scroll-to-top';
    scrollBtn.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: #3da9fc;
        color: white;
        border: none;
        border-radius: 50%;
        width: 50px;
        height: 50px;
        cursor: pointer;
        display: none;
        z-index: 1000;
    `;
    document.body.appendChild(scrollBtn);

    window.addEventListener('scroll', function() {
        if (window.pageYOffset > 300) {
            scrollBtn.style.display = 'block';
        } else {
            scrollBtn.style.display = 'none';
        }
    });

    scrollBtn.addEventListener('click', function() {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// 2. Registration Form Validation
function initRegistrationForm() {
    const form = document.querySelector('.register form');
    if (!form) return;

    // Populate event select with dynamic events
    const eventSelect = document.getElementById('event');
    if (eventSelect) {
        // Clear existing options except the first one
        eventSelect.innerHTML = '<option value="">Choose an event</option>';

        // Get events from localStorage
        const events = getEvents();
        events.forEach(event => {
            const option = document.createElement('option');
            option.value = event.name;
            option.textContent = event.name;
            eventSelect.appendChild(option);
        });
    }

    form.addEventListener('submit', function(e) {
        e.preventDefault();
        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();
        const phone = document.getElementById('phone').value.trim();
        const event = document.getElementById('event').value;

        // Clear previous errors
        clearErrors();

        let isValid = true;

        // Validate name
        if (name.length < 3) {
            showError('name', 'Name must be at least 3 characters.');
            isValid = false;
        }

        // Validate email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            showError('email', 'Please enter a valid email address.');
            isValid = false;
        }

        // Validate phone
        const phoneRegex = /^\d{10}$/;
        if (!phoneRegex.test(phone)) {
            showError('phone', 'Phone number must be 10 digits.');
            isValid = false;
        }

        // Validate event
        if (!event) {
            showError('event', 'Please select an event.');
            isValid = false;
        }

        if (isValid) {
            // Store data in localStorage
            localStorage.setItem('participantName', name);
            localStorage.setItem('participantEmail', email);
            localStorage.setItem('participantPhone', phone);
            localStorage.setItem('selectedEvent', event);

            // Show toast message
            showToast('Registration successful! Redirecting to payment...');

            // Redirect after 1 second
            setTimeout(() => {
                window.location.href = 'payment.html';
            }, 1000);
        }
    });

    // Form reset button
    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.textContent = 'Reset Form';
    resetBtn.style.cssText = `
        width: 100%;
        margin-top: 1rem;
        padding: 0.75rem;
        background: #ccc;
        color: #333;
        border: none;
        border-radius: 0.25rem;
        cursor: pointer;
    `;
    form.appendChild(resetBtn);

    resetBtn.addEventListener('click', function() {
        form.reset();
        clearErrors();
    });
}

function showError(fieldId, message) {
    const field = document.getElementById(fieldId);
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.textContent = message;
    errorDiv.style.color = 'red';
    errorDiv.style.fontSize = '0.9rem';
    errorDiv.style.marginBottom = '1rem';
    field.parentNode.insertBefore(errorDiv, field.nextSibling);
}

function clearErrors() {
    const errors = document.querySelectorAll('.error-message');
    errors.forEach(error => error.remove());
}

function showToast(message) {
    const toast = document.createElement('div');
    toast.textContent = message;
    toast.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #28a745;
        color: white;
        padding: 1rem;
        border-radius: 0.5rem;
        z-index: 1001;
        animation: fadeInOut 3s ease-in-out;
    `;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

// 3. Payment Simulation
function initPaymentPage() {
    const name = localStorage.getItem('participantName');
    const event = localStorage.getItem('selectedEvent');
    if (name && event) {
        const paymentSection = document.querySelector('.payment');
        const infoDiv = document.createElement('div');
        infoDiv.innerHTML = `<p><strong>Participant:</strong> ${name}</p><p><strong>Event:</strong> ${event}</p>`;
        paymentSection.insertBefore(infoDiv, paymentSection.querySelector('form'));
    }

    const form = document.querySelector('.payment form');
    if (!form) return;

    form.addEventListener('submit', function(e) {
        e.preventDefault();
        const method = document.getElementById('payment-method').value;
        if (!method) {
            alert('Please select a payment method.');
            return;
        }

        // Simulate payment delay
        const btn = form.querySelector('button');
        btn.disabled = true;
        btn.textContent = 'Processing...';

        setTimeout(() => {
            // Generate random TXN ID
            const txnId = 'TXN' + Math.floor(10000 + Math.random() * 90000);
            localStorage.setItem('transactionId', txnId);

            window.location.href = 'success.html';
        }, 2000);
    });
}

// 4. Success Page
function initSuccessPage() {
    const name = localStorage.getItem('participantName');
    const txnId = localStorage.getItem('transactionId');
    if (name && txnId) {
        const successSection = document.querySelector('.success');
        successSection.innerHTML = `
            <h1>Payment Successful, ${name}!</h1>
            <p>Thank you for your payment. Your registration is confirmed.</p>
            <p><strong>Transaction ID:</strong> ${txnId}</p>
            <a href="index.html" class="btn">Go to Home</a>
        `;

        // Clear localStorage
        localStorage.removeItem('participantName');
        localStorage.removeItem('participantEmail');
        localStorage.removeItem('participantPhone');
        localStorage.removeItem('selectedEvent');
        localStorage.removeItem('transactionId');
    }
}

// 5. Extra Features
function initHeroAnimations() {
    // Already handled in CSS, but can add more JS animations if needed
}

function initEventCardAnimations() {
    const cards = document.querySelectorAll('.event-card');
    cards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        setTimeout(() => {
            card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, index * 200);
    });
}

// 6. Admin Panel Functions
function initAdminPanel() {
    const loginForm = document.getElementById('login-form');
    const addEventForm = document.getElementById('add-event-form');
    const logoutBtn = document.getElementById('logout-btn');

    // Check if already logged in
    if (localStorage.getItem('adminLoggedIn') === 'true') {
        showDashboard();
    }

    // Login form submission
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;
            const errorDiv = document.getElementById('login-error');

            if (username === 'admin' && password === '1234') {
                localStorage.setItem('adminLoggedIn', 'true');
                showDashboard();
            } else {
                errorDiv.textContent = 'Invalid username or password.';
                errorDiv.style.display = 'block';
            }
        });
    }

    // Add event form submission
    if (addEventForm) {
        addEventForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const name = document.getElementById('event-name').value;
            const date = document.getElementById('event-date').value;
            const venue = document.getElementById('event-venue').value;
            const image = document.getElementById('event-image').value;

            const event = { name, date, venue, image };
            addEvent(event);
            addEventForm.reset();
            showToast('Event added successfully!');
            displayAdminEvents();
        });
    }

    // Logout button
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function() {
            localStorage.removeItem('adminLoggedIn');
            showLogin();
        });
    }
}

function showDashboard() {
    document.getElementById('admin-login').style.display = 'none';
    document.getElementById('admin-dashboard').style.display = 'block';
    displayAdminEvents();
}

function showLogin() {
    document.getElementById('admin-login').style.display = 'block';
    document.getElementById('admin-dashboard').style.display = 'none';
}

// Event management functions
function getEvents() {
    const events = localStorage.getItem('eventsData');
    return events ? JSON.parse(events) : [];
}

function saveEvents(events) {
    localStorage.setItem('eventsData', JSON.stringify(events));
}

function addEvent(event) {
    const events = getEvents();
    events.push(event);
    saveEvents(events);
}

function deleteEvent(index) {
    const events = getEvents();
    events.splice(index, 1);
    saveEvents(events);
}

// Display events in admin dashboard
function displayAdminEvents() {
    const container = document.getElementById('events-container');
    if (!container) return;

    const events = getEvents();
    container.innerHTML = '';

    if (events.length === 0) {
        container.innerHTML = '<p>No events added yet.</p>';
        return;
    }

    events.forEach((event, index) => {
        const eventDiv = document.createElement('div');
        eventDiv.className = 'admin-event-card';
        eventDiv.innerHTML = `
            <img src="${event.image}" alt="${event.name}">
            <div class="admin-event-info">
                <h3>${event.name}</h3>
                <p><strong>Date:</strong> ${event.date}</p>
                <p><strong>Venue:</strong> ${event.venue}</p>
            </div>
            <button class="delete-btn" data-index="${index}">❌ Delete</button>
        `;
        container.appendChild(eventDiv);
    });

    // Add delete event listeners
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const index = this.getAttribute('data-index');
            if (confirm('Are you sure you want to delete this event?')) {
                deleteEvent(index);
                displayAdminEvents();
                showToast('Event deleted successfully!');
            }
        });
    });
}

// Initialize sample events, always update to latest version
function initializeSampleEvents() {
    const sampleEvents = [
        {
            name: 'Hackathon',
            date: '2025-11-01',
            venue: 'Tech Hub, chennai',
            image: 'images/hackathon-image.jpg?v=1'
        },
        {
            name: 'CodeSpirit',
            date: '2025-11-05',
            venue: 'Innovation Center, Hyderabad',
            image: 'images/codespirit_image.jpg?v=1'
        },
        {
            name: 'AI & ML Workshop',
            date: '2025-11-15',
            venue: 'AI Labs, Bangalore',
            image: 'images/ai_ml_workshop_image.jpg?v=1'
        },
        {
            name: 'Tech Conference 2025',
            date: '2025-12-10',
            venue: 'Convention Center, hyderabad',
            image: 'images/techconferences_image.webp?v=2'
        },
        {
            name: 'Tech Expo 2025',
            date: '2025-11-28',
            venue: 'Silicon Valley Expo Hall, Madurai',
            image: 'images/techo_expo_image.jpeg?v=2'
        },
        {
            name: 'Web Development Workshop',
            date: '2025-12-05',
            venue: 'Innovation Hub, vizag',
            image: 'images/web_devimage.jpg?v=2'
        }
    ];
    // Always save the latest sample events to override any cached data
    saveEvents(sampleEvents);
}

// Load and display events on events.html
function loadEvents() {
    const grid = document.getElementById('event-grid');
    if (!grid) return;

    const events = getEvents();
    grid.innerHTML = '';

    if (events.length === 0) {
        grid.innerHTML = '<p>No events available.</p>';
        return;
    }

    events.forEach(event => {
        const card = document.createElement('div');
        card.className = 'event-card';
        card.innerHTML = `
            <img src="${event.image}" alt="${event.name}">
            <div class="event-card-content">
                <h3>${event.name}</h3>
                <p>Date: ${event.date}</p>
                <p>Venue: ${event.venue}</p>
                <a href="register.html" class="btn">Register Now</a>
            </div>
        `;
        grid.appendChild(card);
    });
}
