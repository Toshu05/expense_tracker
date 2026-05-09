// Utility functions for the finance app

// Local Storage Management
const Storage = {
    // Transactions storage
    getTransactions: () => {
        const transactions = localStorage.getItem('finTrackTransactions');
        return transactions ? JSON.parse(transactions) : [];
    },
    
    saveTransactions: (transactions) => {
        localStorage.setItem('finTrackTransactions', JSON.stringify(transactions));
    },
    
    // Budget storage
    getBudgets: () => {
        const budgets = localStorage.getItem('finTrackBudgets');
        return budgets ? JSON.parse(budgets) : [];
    },
    
    saveBudgets: (budgets) => {
        localStorage.setItem('finTrackBudgets', JSON.stringify(budgets));
    },
    
    // Goals storage
    getGoals: () => {
        const goals = localStorage.getItem('finTrackGoals');
        return goals ? JSON.parse(goals) : [];
    },
    
    saveGoals: (goals) => {
        localStorage.setItem('finTrackGoals', JSON.stringify(goals));
    },
    
    // Theme preference
    getTheme: () => {
        return localStorage.getItem('finTrackTheme') || 'light';
    },
    
    saveTheme: (theme) => {
        localStorage.setItem('finTrackTheme', theme);
    }
};

// Format currency
const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(amount);
};

// Format date
const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    });
};

// Get current month and year
const getCurrentMonthYear = () => {
    const now = new Date();
    return {
        month: now.getMonth() + 1,
        year: now.getFullYear()
    };
};

// Calculate month's transactions
const getMonthlyTransactions = (transactions) => {
    const { month, year } = getCurrentMonthYear();
    return transactions.filter(t => {
        const transDate = new Date(t.date);
        return transDate.getMonth() + 1 === month && transDate.getFullYear() === year;
    });
};

// Calculate totals
const calculateTotals = (transactions) => {
    const monthlyTransactions = getMonthlyTransactions(transactions);
    
    const income = monthlyTransactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);
        
    const expenses = monthlyTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);
        
    const savings = income - expenses;
    
    return { income, expenses, savings };
};

// Initialize with sample data if empty
const initializeSampleData = () => {
    const transactions = Storage.getTransactions();
    
    if (transactions.length === 0) {
        const sampleTransactions = [
            { id: 1, type: 'income', amount: 45000, category: 'Salary', date: new Date().toISOString().split('T')[0], notes: 'Monthly salary' },
            { id: 2, type: 'expense', amount: 5000, category: 'Rent', date: new Date().toISOString().split('T')[0], notes: 'Monthly rent' },
            { id: 3, type: 'expense', amount: 3500, category: 'Food', date: new Date().toISOString().split('T')[0], notes: 'Groceries and dining' },
            { id: 4, type: 'expense', amount: 2000, category: 'Travel', date: new Date().toISOString().split('T')[0], notes: 'Fuel and transportation' },
            { id: 5, type: 'expense', amount: 3000, category: 'Shopping', date: new Date().toISOString().split('T')[0], notes: 'Clothing and accessories' },
            { id: 6, type: 'expense', amount: 2500, category: 'Entertainment', date: new Date().toISOString().split('T')[0], notes: 'Movies and subscriptions' },
            { id: 7, type: 'expense', amount: 2000, category: 'Utilities', date: new Date().toISOString().split('T')[0], notes: 'Electricity and water bill' },
            { id: 8, type: 'expense', amount: 1570, category: 'Healthcare', date: new Date().toISOString().split('T')[0], notes: 'Medicines and checkup' }
        ];
        
        Storage.saveTransactions(sampleTransactions);
    }
};

// Theme toggle functionality
const initializeTheme = () => {
    const theme = Storage.getTheme();
    const themeToggle = document.getElementById('theme-toggle');
    
    if (theme === 'dark') {
        document.body.classList.add('dark-mode');
        if (themeToggle) {
            themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
        }
    }
    
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            document.body.classList.toggle('dark-mode');
            
            if (document.body.classList.contains('dark-mode')) {
                themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
                Storage.saveTheme('dark');
            } else {
                themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
                Storage.saveTheme('light');
            }
        });
    }
};

// Modal handling
const initializeModals = () => {
    const modals = document.querySelectorAll('.modal');
    const closeButtons = document.querySelectorAll('.close-modal');
    
    closeButtons.forEach(button => {
        button.addEventListener('click', () => {
            modals.forEach(modal => modal.classList.remove('active'));
        });
    });
    
    // Close modal when clicking outside
    modals.forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('active');
            }
        });
    });
};

// Export data as CSV
const exportToCSV = (data, filename) => {
    const headers = Object.keys(data[0]);
    const csvContent = [
        headers.join(','),
        ...data.map(row => headers.map(header => row[header]).join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};

// Initialize the app
document.addEventListener('DOMContentLoaded', () => {
    initializeSampleData();
    initializeTheme();
    initializeModals();
});
