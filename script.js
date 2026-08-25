// State
const state = {
    currentUser: null,
    complaints: [],
    serviceApplications: [],
    users: [],
    isAdmin: false,
    chatMessages: [],
    chatUnread: 0
};

// Chatbot Knowledge Base
const chatbotKnowledge = {
    faqs: {
        complaint: {
            keywords: ['complaint', 'register', 'report', 'issue'],
            response: `To register a complaint:\n1. Go to Complaints section\n2. Fill type, location, description\n3. Click "Submit Complaint"\n\nYou'll get a complaint ID to track status.`,
            actions: ['Go to Complaints']
        },
        services: {
            keywords: ['service', 'services', 'apply', 'certificate'],
            response: `We offer:\n📄 Certificates: Birth, Death, Marriage\n💰 Payments: Property Tax, Water, Electricity\n📋 Permits: Trade License, Building Permit\n\nWhich service?`,
            actions: ['View Services']
        },
        track: {
            keywords: ['track', 'status', 'application'],
            response: `To track:\n1. Go to Track section\n2. Enter your ID\n3. Click Track\n\nYou'll see complete status timeline.`,
            actions: ['Go to Track']
        },
        contact: {
            keywords: ['contact', 'phone', 'email', 'address'],
            response: `📍 Municipal Corporation, MG Road, Smart City\n📞 +91 231 2345678\n📧 support@smartcity.gov.in\n⏰ Mon-Sat: 10AM-6PM`,
            actions: ['Go to Contact']
        },
        hours: {
            keywords: ['hours', 'timing', 'open', 'close'],
            response: `🕐 Office: Mon-Sat, 10AM-6PM\n🕐 Online Services: 24/7`
        },
        hello: {
            keywords: ['hello', 'hi', 'hey', 'namaste'],
            response: `Hello! 👋 I'm your Smart City Assistant. How can I help you today?`
        },
        thanks: {
            keywords: ['thanks', 'thank you'],
            response: `You're welcome! 😊 Anything else I can help with?`
        }
    }
};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadFromStorage();
    setupEventListeners();
    animateStats();
    updateAuthUI();
    renderComplaints();
    loadChatHistory();
});

// Event Listeners
function setupEventListeners() {
    document.getElementById('loginBtn')?.addEventListener('click', () => openModal('loginModal'));
    document.getElementById('registerBtn')?.addEventListener('click', () => openModal('registerModal'));
    document.getElementById('logoutBtn')?.addEventListener('click', handleLogout);
    
    document.querySelectorAll('.close').forEach(btn => {
        btn.addEventListener('click', () => closeAllModals());
    });
    
    document.getElementById('showRegister')?.addEventListener('click', (e) => {
        e.preventDefault();
        switchModal('loginModal', 'registerModal');
    });
    
    document.getElementById('showLogin')?.addEventListener('click', (e) => {
        e.preventDefault();
        switchModal('registerModal', 'loginModal');
    });
    
    document.getElementById('loginForm')?.addEventListener('submit', handleLogin);
    document.getElementById('registerForm')?.addEventListener('submit', handleRegister);
    document.getElementById('complaintForm')?.addEventListener('submit', handleComplaintSubmit);
    document.getElementById('contactForm')?.addEventListener('submit', handleContactSubmit);
    document.getElementById('serviceForm')?.addEventListener('submit', handleServiceSubmit);
    
    document.querySelectorAll('.service-card .btn-service').forEach(btn => {
        btn.addEventListener('click', function() {
            const serviceName = this.closest('.service-card').querySelector('h3').textContent;
            openServiceModal(serviceName);
        });
    });
    
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            filterServices(this.dataset.filter);
        });
    });
    
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            e.target.style.display = 'none';
        }
    });
}

// Modal Functions
function openModal(modalId) {
    document.getElementById(modalId).style.display = 'block';
}

function closeAllModals() {
    document.querySelectorAll('.modal').forEach(m => m.style.display = 'none');
}

function switchModal(from, to) {
    document.getElementById(from).style.display = 'none';
    document.getElementById(to).style.display = 'block';
}

function openServiceModal(serviceName) {
    document.getElementById('serviceTitle').textContent = `Apply for ${serviceName}`;
    openModal('serviceModal');
}

// Auth Functions
function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    if (email === 'admin@smartcity.gov.in' && password === 'admin123') {
        state.currentUser = { name: 'Admin', email, role: 'admin' };
        state.isAdmin = true;
        saveToStorage();
        updateAuthUI();
        closeAllModals();
        alert('Welcome Admin!');
        return;
    }
    
    const user = state.users.find(u => u.email === email && u.password === password);
    if (user) {
        state.currentUser = user;
        saveToStorage();
        updateAuthUI();
        closeAllModals();
        alert('Login successful!');
    } else {
        alert('Invalid credentials');
    }
}

function handleRegister(e) {
    e.preventDefault();
    const name = document.getElementById('registerName').value;
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;
    
    if (state.users.find(u => u.email === email)) {
        alert('Email already registered');
        return;
    }
    
    const newUser = { name, email, password };
    state.users.push(newUser);
    state.currentUser = newUser;
    saveToStorage();
    updateAuthUI();
    closeAllModals();
    alert('Registration successful!');
}

function handleLogout() {
    state.currentUser = null;
    state.isAdmin = false;
    saveToStorage();
    updateAuthUI();
    alert('Logged out');
}

function updateAuthUI() {
    const userInfo = document.getElementById('userInfo');
    const authBtns = document.getElementById('authBtnsGroup');
    const userName = document.getElementById('userName');
    const adminLink = document.getElementById('adminLink');
    
    if (state.currentUser) {
        userInfo.style.display = 'flex';
        authBtns.style.display = 'none';
        userName.textContent = state.currentUser.name;
        if (state.isAdmin) adminLink.style.display = 'flex';
    } else {
        userInfo.style.display = 'none';
        authBtns.style.display = 'flex';
        adminLink.style.display = 'none';
    }
    
    renderComplaints();
}

// Service Functions
function filterServices(category) {
    document.querySelectorAll('.service-card').forEach(card => {
        if (category === 'all' || card.dataset.category === category) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

function handleServiceSubmit(e) {
    e.preventDefault();
    const app = {
        id: 'APP' + Date.now(),
        serviceName: document.getElementById('serviceTitle').textContent,
        applicantName: document.getElementById('serviceApplicantName').value,
        email: document.getElementById('serviceApplicantEmail').value,
        phone: document.getElementById('serviceApplicantPhone').value,
        status: 'pending',
        date: new Date().toLocaleDateString('en-IN')
    };
    
    state.serviceApplications.push(app);
    saveToStorage();
    closeAllModals();
    alert('Application submitted! ID: ' + app.id);
}

// Complaint Functions
function handleComplaintSubmit(e) {
    e.preventDefault();
    const complaint = {
        id: 'CMP' + Date.now(),
        type: document.getElementById('complaintType').value,
        location: document.getElementById('location').value,
        subject: document.getElementById('subject').value,
        description: document.getElementById('description').value,
        status: 'pending',
        date: new Date().toLocaleDateString('en-IN'),
        user: state.currentUser?.email || 'guest'
    };
    
    state.complaints.push(complaint);
    saveToStorage();
    renderComplaints();
    e.target.reset();
    alert('Complaint submitted! ID: ' + complaint.id);
}

function renderComplaints() {
    const list = document.getElementById('complaintsList');
    if (!state.currentUser && !state.isAdmin) {
        list.innerHTML = '<p style="text-align:center;color:var(--text-light);">Login to view complaints</p>';
        return;
    }
    
    const userComplaints = state.complaints.filter(c => state.isAdmin || c.user === state.currentUser?.email);
    if (userComplaints.length === 0) {
        list.innerHTML = '<p style="text-align:center;color:var(--text-light);">No complaints yet</p>';
        return;
    }
    
    list.innerHTML = userComplaints.map(c => `
        <div class="complaint-item ${c.status}">
            <strong>${c.type.toUpperCase()}</strong> - ${c.location}
            <p>${c.description}</p>
            <small>ID: ${c.id} | ${c.date}</small>
        </div>
    `).join('');
}

// Track Application
function trackApplication() {
    const id = document.getElementById('trackId').value.trim();
    const result = document.getElementById('trackResult');
    
    if (!id) {
        alert('Enter ID');
        return;
    }
    
    const complaint = state.complaints.find(c => c.id === id);
    if (complaint) {
        result.style.display = 'block';
        result.innerHTML = `
            <h3>Complaint Details</h3>
            <p><strong>ID:</strong> ${complaint.id}</p>
            <p><strong>Type:</strong> ${complaint.type.toUpperCase()}</p>
            <p><strong>Status:</strong> ${complaint.status}</p>
            <p><strong>Date:</strong> ${complaint.date}</p>
            <p><strong>Location:</strong> ${complaint.location}</p>
        `;
    } else {
        alert('Not found');
        result.style.display = 'none';
    }
}

// Contact Form
function handleContactSubmit(e) {
    e.preventDefault();
    e.target.reset();
    alert('Message sent! We will contact you soon.');
}

// Storage Functions
function loadFromStorage() {
    const saved = localStorage.getItem('smartCityData');
    if (saved) {
        const data = JSON.parse(saved);
        state.complaints = data.complaints || [];
        state.serviceApplications = data.applications || [];
        state.users = data.users || [];
        state.currentUser = data.currentUser || null;
        state.isAdmin = data.isAdmin || false;
    }
    
    if (state.currentUser && state.currentUser.role === 'admin') {
        state.isAdmin = true;
    }
}

function saveToStorage() {
    localStorage.setItem('smartCityData', JSON.stringify({
        complaints: state.complaints,
        applications: state.serviceApplications,
        users: state.users,
        currentUser: state.currentUser,
        isAdmin: state.isAdmin
    }));
}

// Animations
function animateStats() {
    document.querySelectorAll('.stat-number').forEach(stat => {
        const target = parseInt(stat.dataset.target);
        let count = 0;
        const inc = target / 50;
        const update = () => {
            if (count < target) {
                count += inc;
                stat.textContent = Math.ceil(count).toLocaleString();
                setTimeout(update, 30);
            } else {
                stat.textContent = target.toLocaleString();
            }
        };
        update();
    });
}

// Chatbot Functions
function toggleChat() {
    const chatWindow = document.getElementById('chatWindow');
    const chatToggle = document.getElementById('chatToggle');
    
    chatWindow.classList.toggle('active');
    
    if (chatWindow.classList.contains('active')) {
        chatToggle.innerHTML = '<i class="fas fa-times"></i>';
        setTimeout(() => document.getElementById('chatInput').focus(), 300);
        state.chatUnread = 0;
        updateChatBadge();
    } else {
        chatToggle.innerHTML = '<i class="fas fa-comments"></i>';
    }
}

function sendMessage() {
    const input = document.getElementById('chatInput');
    const message = input.value.trim();
    
    if (!message) return;
    
    // Add user message
    addChatMessage(message, 'user');
    input.value = '';
    
    // Process and respond
    setTimeout(() => {
        const response = processChatMessage(message);
        addChatMessage(response, 'bot');
    }, 800);
}

function handleKeyPress(event) {
    if (event.key === 'Enter') {
        sendMessage();
    }
}

function sendQuickReply(text) {
    document.getElementById('chatInput').value = text;
    sendMessage();
}

function addChatMessage(text, sender) {
    const container = document.getElementById('chatMessages');
    const html = `
        <div class="chat-message ${sender}-message">
            <div class="message-avatar">
                <i class="fas ${sender === 'bot' ? 'fa-robot' : 'fa-user'}"></i>
            </div>
            <div class="message-content">
                <div class="message-bubble">
                    <p>${text.replace(/\n/g, '<br>')}</p>
                </div>
            </div>
        </div>
    `;
    
    container.insertAdjacentHTML('beforeend', html);
    container.scrollTop = container.scrollHeight;
    
    state.chatMessages.push({ text, sender, time: new Date().toLocaleTimeString() });
    saveChatHistory();
    
    if (sender === 'bot' && !document.getElementById('chatWindow').classList.contains('active')) {
        state.chatUnread++;
        updateChatBadge();
    }
}

function processChatMessage(message) {
    const lower = message.toLowerCase();
    
    for (const [key, faq] of Object.entries(chatbotKnowledge.faqs)) {
        if (faq.keywords.some(k => lower.includes(k))) {
            return faq.response;
        }
    }
    
    return `I'm not sure. Try asking about "services", "complaints", "track", or "contact".`;
}

function updateChatBadge() {
    const badge = document.getElementById('chatBadge');
    badge.textContent = state.chatUnread;
    badge.style.display = state.chatUnread > 0 ? 'block' : 'none';
}

function loadChatHistory() {
    const saved = localStorage.getItem('chatHistory');
    if (saved) {
        state.chatMessages = JSON.parse(saved);
        const container = document.getElementById('chatMessages');
        container.innerHTML = state.chatMessages.map(msg => `
            <div class="chat-message ${msg.sender}-message">
                <div class="message-avatar">
                    <i class="fas ${msg.sender === 'bot' ? 'fa-robot' : 'fa-user'}"></i>
                </div>
                <div class="message-content">
                    <div class="message-bubble">
                        <p>${msg.text.replace(/\n/g, '<br>')}</p>
                    </div>
                </div>
            </div>
        `).join('');
    }
}

function saveChatHistory() {
    localStorage.setItem('chatHistory', JSON.stringify(state.chatMessages));
}

function closeNotification() {
    document.getElementById('notificationToast').classList.remove('show');
}

// Export
window.smartCity = { state, toggleChat, sendMessage };