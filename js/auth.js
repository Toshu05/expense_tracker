// Authentication System
const Auth = {
    // Check if user is logged in
    isLoggedIn: () => {
        const user = localStorage.getItem('finTrackUser');
        return user !== null;
    },
    
    // Get current user
    getCurrentUser: () => {
        const user = localStorage.getItem('finTrackUser');
        return user ? JSON.parse(user) : null;
    },
    
    // Login user
    login: (email, password, rememberMe = false) => {
        // Demo users (in real app, this would be server-side)
        const demoUsers = [
            { email: 'demo@fintrack.com', password: 'demo123', name: 'Demo User', avatar: '👤' },
            { email: 'user@example.com', password: 'password123', name: 'Test User', avatar: '👨‍💼' }
        ];
        
        // Find user
        const user = demoUsers.find(u => u.email === email && u.password === password);
        
        if (user) {
            // Remove password before storing
            const { password: _, ...userData } = user;
            
            if (rememberMe) {
                localStorage.setItem('finTrackUser', JSON.stringify(userData));
            } else {
                sessionStorage.setItem('finTrackUser', JSON.stringify(userData));
            }
            
            return { success: true, user: userData };
        }
        
        return { success: false, message: 'Invalid email or password' };
    },
    
    // Sign up new user
    signup: (name, email, password) => {
        // Check if user already exists
        const existingUser = localStorage.getItem('finTrackUser');
        if (existingUser && JSON.parse(existingUser).email === email) {
            return { success: false, message: 'User already exists' };
        }
        
        // Create new user
        const newUser = {
            name: name,
            email: email,
            avatar: '👤',
            createdAt: new Date().toISOString()
        };
        
        // Store user
        localStorage.setItem('finTrackUser', JSON.stringify(newUser));
        
        return { success: true, user: newUser };
    },
    
    // Logout
    logout: () => {
        localStorage.removeItem('finTrackUser');
        sessionStorage.removeItem('finTrackUser');
        window.location.href = 'login.html';
    },
    
    // Guest login
    guestLogin: () => {
        const guestUser = {
            name: 'Guest User',
            email: 'guest@fintrack.com',
            avatar: '👤',
            isGuest: true
        };
        
        sessionStorage.setItem('finTrackUser', JSON.stringify(guestUser));
        return { success: true, user: guestUser };
    },
    
    // Update user profile
    updateProfile: (name, avatar) => {
        const currentUser = Auth.getCurrentUser();
        if (currentUser) {
            const updatedUser = {
                ...currentUser,
                name: name || currentUser.name,
                avatar: avatar || currentUser.avatar
            };
            
            if (currentUser.isGuest) {
                sessionStorage.setItem('finTrackUser', JSON.stringify(updatedUser));
            } else {
                localStorage.setItem('finTrackUser', JSON.stringify(updatedUser));
            }
            
            return updatedUser;
        }
        return null;
    }
};

// Initialize authentication on page load
document.addEventListener('DOMContentLoaded', () => {
    // Check if we're on login page
    if (window.location.pathname.includes('login.html') || 
        window.location.pathname.endsWith('login.html')) {
        initializeLoginPage();
    } else {
        // Check authentication for other pages
        checkAuthentication();
    }
});

// Initialize login page
function initializeLoginPage() {
    const loginForm = document.getElementById('login-form');
    const guestLoginBtn = document.getElementById('guest-login');
    const signupLink = document.getElementById('signup-link');
    const signupModal = document.getElementById('signup-modal');
    const signupForm = document.getElementById('signup-form');
    
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const rememberMe = document.getElementById('remember-me').checked;
            
            const result = Auth.login(email, password, rememberMe);
            
            if (result.success) {
                showNotification('Login successful! Redirecting...', 'success');
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 1000);
            } else {
                showNotification(result.message, 'error');
            }
        });
    }
    
    if (guestLoginBtn) {
        guestLoginBtn.addEventListener('click', () => {
            const result = Auth.guestLogin();
            if (result.success) {
                showNotification('Welcome Guest!', 'success');
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 1000);
            }
        });
    }
    
    if (signupLink) {
        signupLink.addEventListener('click', (e) => {
            e.preventDefault();
            signupModal.classList.add('active');
        });
    }
    
    if (signupForm) {
        signupForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const name = document.getElementById('signup-name').value;
            const email = document.getElementById('signup-email').value;
            const password = document.getElementById('signup-password').value;
            const confirmPassword = document.getElementById('confirm-password').value;
            
            if (password !== confirmPassword) {
                showNotification('Passwords do not match!', 'error');
                return;
            }
            
            if (password.length < 6) {
                showNotification('Password must be at least 6 characters', 'error');
                return;
            }
            
            const result = Auth.signup(name, email, password);
            
            if (result.success) {
                showNotification('Account created successfully!', 'success');
                signupModal.classList.remove('active');
                signupForm.reset();
                
                // Auto login after signup
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 1500);
            } else {
                showNotification(result.message, 'error');
            }
        });
    }
    
    // Close modal buttons
    document.querySelectorAll('.close-modal').forEach(button => {
        button.addEventListener('click', () => {
            document.querySelectorAll('.modal').forEach(modal => {
                modal.classList.remove('active');
            });
        });
    });
}

// Check authentication for protected pages
function checkAuthentication() {
    if (!Auth.isLoggedIn()) {
        // Redirect to login if not authenticated
        window.location.href = 'login.html';
        return false;
    }
    
    // Update UI with user info
    updateUserProfile();
    return true;
}

// Update user profile in header
function updateUserProfile() {
    const user = Auth.getCurrentUser();
    if (!user) return;
    
    const userProfileElement = document.querySelector('.user-profile');
    if (userProfileElement) {
        // Update avatar/icon
        const iconElement = userProfileElement.querySelector('i');
        if (iconElement) {
            // You can use emoji or initials
            if (user.avatar && user.avatar.length <= 2) {
                iconElement.textContent = user.avatar;
                iconElement.classList.remove('fa-user-circle');
                iconElement.style.fontStyle = 'normal';
            } else {
                // Show user initials
                const initials = user.name
                    .split(' ')
                    .map(n => n[0])
                    .join('')
                    .toUpperCase()
                    .substring(0, 2);
                
                iconElement.textContent = initials;
                iconElement.classList.remove('fa-user-circle');
                iconElement.style.fontStyle = 'normal';
                iconElement.style.fontWeight = 'bold';
                iconElement.style.fontSize = '1rem';
                iconElement.style.background = 'var(--primary-color)';
                iconElement.style.color = 'white';
                iconElement.style.borderRadius = '50%';
                iconElement.style.width = '40px';
                iconElement.style.height = '40px';
                iconElement.style.display = 'flex';
                iconElement.style.alignItems = 'center';
                iconElement.style.justifyContent = 'center';
            }
        }
    }
}

// Create profile dropdown
function createProfileDropdown() {
    const user = Auth.getCurrentUser();
    if (!user) return;
    
    const userProfileElement = document.querySelector('.user-profile');
    if (!userProfileElement) return;
    
    // Remove existing dropdown if any
    const existingDropdown = document.querySelector('.profile-dropdown');
    if (existingDropdown) {
        existingDropdown.remove();
    }
    
    // Create dropdown container
    const dropdown = document.createElement('div');
    dropdown.className = 'profile-dropdown';
    
    dropdown.innerHTML = `
        <div class="dropdown-header">
            <div class="user-avatar">${user.avatar || '👤'}</div>
            <div class="user-info">
                <div class="user-name">${user.name}</div>
                <div class="user-email">${user.email}</div>
            </div>
        </div>
        <div class="dropdown-menu">
            <a href="profile.html" class="dropdown-item">
                <i class="fas fa-user"></i> My Profile
            </a>
            <a href="settings.html" class="dropdown-item">
                <i class="fas fa-cog"></i> Settings
            </a>
            <div class="dropdown-divider"></div>
            <a href="#" class="dropdown-item logout-btn">
                <i class="fas fa-sign-out-alt"></i> Logout
            </a>
        </div>
    `;
    
    // Add styles
    const style = document.createElement('style');
    style.textContent = `
        .user-profile {
            position: relative;
            cursor: pointer;
        }
        
        .profile-dropdown {
            position: absolute;
            top: 100%;
            right: 0;
            width: 250px;
            background: var(--bg-primary);
            border-radius: 0.5rem;
            box-shadow: var(--card-shadow-hover);
            border: 1px solid var(--border-color);
            z-index: 1000;
            display: none;
            margin-top: 0.5rem;
        }
        
        .profile-dropdown.active {
            display: block;
        }
        
        .dropdown-header {
            padding: 1rem;
            border-bottom: 1px solid var(--border-color);
            display: flex;
            align-items: center;
            gap: 1rem;
        }
        
        .user-avatar {
            width: 40px;
            height: 40px;
            border-radius: 50%;
            background: var(--primary-color);
            color: white;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 1.25rem;
            font-weight: bold;
        }
        
        .user-info {
            flex: 1;
        }
        
        .user-name {
            font-weight: 600;
            color: var(--text-primary);
        }
        
        .user-email {
            font-size: 0.875rem;
            color: var(--text-secondary);
        }
        
        .dropdown-menu {
            padding: 0.5rem 0;
        }
        
        .dropdown-item {
            display: flex;
            align-items: center;
            gap: 0.75rem;
            padding: 0.75rem 1rem;
            color: var(--text-primary);
            text-decoration: none;
            transition: background-color 0.2s;
        }
        
        .dropdown-item:hover {
            background-color: var(--bg-tertiary);
        }
        
        .dropdown-item i {
            width: 20px;
            color: var(--text-secondary);
        }
        
        .dropdown-divider {
            height: 1px;
            background: var(--border-color);
            margin: 0.5rem 0;
        }
        
        .logout-btn {
            color: var(--danger-color);
        }
        
        .logout-btn i {
            color: var(--danger-color);
        }
    `;
    document.head.appendChild(style);
    
    // Add dropdown to DOM
    userProfileElement.appendChild(dropdown);
    
    // Toggle dropdown on click
    userProfileElement.addEventListener('click', (e) => {
        e.stopPropagation();
        dropdown.classList.toggle('active');
    });
    
    // Close dropdown when clicking outside
    document.addEventListener('click', () => {
        dropdown.classList.remove('active');
    });
    
    // Handle logout
    const logoutBtn = dropdown.querySelector('.logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if (confirm('Are you sure you want to logout?')) {
                Auth.logout();
            }
        });
    }
}

// Enhanced notification function
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    // Styles based on type
    const bgColor = type === 'success' ? '#10b981' : 
                    type === 'error' ? '#ef4444' : 
                    type === 'warning' ? '#f59e0b' : 
                    '#3b82f6';
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${bgColor};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 0.5rem;
        box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
        z-index: 10000;
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Update utils.js to include auth initialization
// Add this to the end of utils.js initialization:
function initializeAuth() {
    // Only run on non-login pages
    if (!window.location.pathname.includes('login.html')) {
        if (checkAuthentication()) {
            createProfileDropdown();
        }
    }
}

// Call this in your main initialization
document.addEventListener('DOMContentLoaded', () => {
    // ... existing code ...
    initializeAuth();
});