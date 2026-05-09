// Budget planner functionality

document.addEventListener('DOMContentLoaded', () => {
    // Initialize
    loadBudgets();
    setupEventListeners();
    updateCurrentMonth();
    
    // Set default month for budget form
    const now = new Date();
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    document.getElementById('budget-month').value = currentMonth;
});

// Load budgets
function loadBudgets() {
    const budgets = Storage.getBudgets();
    const transactions = Storage.getTransactions();
    const { month, year } = getCurrentMonthYear();
    
    // Filter budgets for current month
    const currentBudgets = budgets.filter(b => {
        const budgetDate = new Date(b.month + '-01');
        return budgetDate.getMonth() + 1 === month && budgetDate.getFullYear() === year;
    });
    
    displayBudgets(currentBudgets, transactions);
    updateBudgetSummary(currentBudgets, transactions);
    updateBudgetWarnings(currentBudgets, transactions);
}

// Display budgets
function displayBudgets(budgets, transactions) {
    const container = document.getElementById('budget-categories');
    container.innerHTML = '';
    
    if (budgets.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-wallet"></i>
                <h4>No budgets set for this month</h4>
                <p>Create your first budget to start tracking your spending!</p>
            </div>
        `;
        return;
    }
    
    budgets.forEach(budget => {
        const spent = calculateCategorySpent(budget.category, transactions);
        const percentage = (spent / budget.amount) * 100;
        const progressClass = percentage > 90 ? 'progress-danger' : percentage > 70 ? 'progress-warning' : 'progress-good';
        
        const budgetElement = document.createElement('div');
        budgetElement.className = 'budget-category';
        budgetElement.innerHTML = `
            <div class="budget-category-header">
                <div class="category-info">
                    <span class="category-icon">${getCategoryIcon(budget.category)}</span>
                    <div>
                        <h4>${budget.category}</h4>
                        <p class="budget-notes">${budget.notes || ''}</p>
                    </div>
                </div>
                <div class="budget-amounts">
                    <span class="spent">Spent: ${formatCurrency(spent)}</span>
                    <span class="total">Budget: ${formatCurrency(budget.amount)}</span>
                </div>
            </div>
            <div class="budget-progress">
                <div class="progress-bar">
                    <div class="progress-fill ${progressClass}" style="width: ${Math.min(percentage, 100)}%"></div>
                </div>
                <div class="progress-text">
                    <span>${Math.round(percentage)}% used</span>
                    <span>${formatCurrency(budget.amount - spent)} remaining</span>
                </div>
            </div>
            <div class="budget-actions">
                <button class="btn-icon edit-budget" data-id="${budget.id}" title="Edit">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn-icon delete-budget" data-id="${budget.id}" title="Delete">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        
        container.appendChild(budgetElement);
    });
    
    // Add event listeners to action buttons
    addBudgetActionListeners();
}

// Calculate category spent
function calculateCategorySpent(category, transactions) {
    const { month, year } = getCurrentMonthYear();
    
    return transactions
        .filter(t => {
            const transDate = new Date(t.date);
            return t.type === 'expense' && 
                   t.category === category &&
                   transDate.getMonth() + 1 === month &&
                   transDate.getFullYear() === year;
        })
        .reduce((sum, t) => sum + t.amount, 0);
}

// Update budget summary
function updateBudgetSummary(budgets, transactions) {
    const totalBudget = budgets.reduce((sum, b) => sum + b.amount, 0);
    const totalSpent = budgets.reduce((sum, b) => sum + calculateCategorySpent(b.category, transactions), 0);
    const remaining = totalBudget - totalSpent;
    const progress = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;
    
    document.getElementById('total-budget').textContent = formatCurrency(totalBudget);
    document.getElementById('amount-spent').textContent = formatCurrency(totalSpent);
    document.getElementById('remaining-budget').textContent = formatCurrency(remaining);
    document.getElementById('budget-progress').textContent = `${Math.round(progress)}%`;
}

// Update budget warnings
function updateBudgetWarnings(budgets, transactions) {
    const warningsList = document.getElementById('warnings-list');
    warningsList.innerHTML = '';
    
    if (budgets.length === 0) {
        warningsList.innerHTML = `
            <div class="no-warnings">
                <p>No budgets set for this month. Set up budgets to receive warnings.</p>
            </div>
        `;
        return;
    }
    
    let hasWarnings = false;
    
    budgets.forEach(budget => {
        const spent = calculateCategorySpent(budget.category, transactions);
        const percentage = (spent / budget.amount) * 100;
        
        if (percentage >= 90) {
            hasWarnings = true;
            const warning = document.createElement('div');
            warning.className = 'warning-item warning-high';
            warning.innerHTML = `
                <i class="fas fa-exclamation-circle"></i>
                <div>
                    <strong>${budget.category}</strong>: You've used ${Math.round(percentage)}% of your budget
                    <p>Only ${formatCurrency(budget.amount - spent)} remaining</p>
                </div>
            `;
            warningsList.appendChild(warning);
        } else if (percentage >= 70) {
            hasWarnings = true;
            const warning = document.createElement('div');
            warning.className = 'warning-item warning-medium';
            warning.innerHTML = `
                <i class="fas fa-exclamation-triangle"></i>
                <div>
                    <strong>${budget.category}</strong>: You've used ${Math.round(percentage)}% of your budget
                    <p>${formatCurrency(budget.amount - spent)} remaining</p>
                </div>
            `;
            warningsList.appendChild(warning);
        }
    });
    
    if (!hasWarnings) {
        warningsList.innerHTML = `
            <div class="no-warnings">
                <p>All good! You're within your budget limits.</p>
            </div>
        `;
    }
}

// Setup event listeners
function setupEventListeners() {
    // Add budget button
    document.getElementById('add-budget-btn').addEventListener('click', () => {
        document.getElementById('budget-modal').classList.add('active');
        
        // Set default month
        const now = new Date();
        const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
        document.getElementById('budget-month').value = currentMonth;
    });
    
    // Budget form submission
    document.getElementById('budget-form').addEventListener('submit', (e) => {
        e.preventDefault();
        addBudget();
    });
    
    // Close modal buttons
    document.querySelectorAll('.close-modal').forEach(button => {
        button.addEventListener('click', () => {
            document.querySelectorAll('.modal').forEach(modal => {
                modal.classList.remove('active');
            });
        });
    });
}

// Add budget
function addBudget() {
    const category = document.getElementById('budget-category').value;
    const amount = parseFloat(document.getElementById('budget-amount').value);
    const month = document.getElementById('budget-month').value;
    const notes = document.getElementById('budget-notes').value;
    
    if (!category || !amount || !month) {
        alert('Please fill in all required fields');
        return;
    }
    
    const budgets = Storage.getBudgets();
    
    // Check if budget already exists for this category and month
    const existingIndex = budgets.findIndex(b => 
        b.category === category && b.month === month
    );
    
    const newBudget = {
        id: Date.now(),
        category: category,
        amount: amount,
        month: month,
        notes: notes,
        createdAt: new Date().toISOString()
    };
    
    if (existingIndex !== -1) {
        // Update existing budget
        budgets[existingIndex] = newBudget;
    } else {
        // Add new budget
        budgets.push(newBudget);
    }
    
    Storage.saveBudgets(budgets);
    
    // Update display
    loadBudgets();
    
    // Reset form and close modal
    document.getElementById('budget-form').reset();
    document.getElementById('budget-modal').classList.remove('active');
    
    // Show notification
    showNotification('Budget saved successfully!');
}

// Add budget action listeners
function addBudgetActionListeners() {
    // Edit buttons
    document.querySelectorAll('.edit-budget').forEach(button => {
        button.addEventListener('click', (e) => {
            const id = parseInt(e.currentTarget.dataset.id);
            editBudget(id);
        });
    });
    
    // Delete buttons
    document.querySelectorAll('.delete-budget').forEach(button => {
        button.addEventListener('click', (e) => {
            const id = parseInt(e.currentTarget.dataset.id);
            deleteBudget(id);
        });
    });
}

// Edit budget
function editBudget(id) {
    const budgets = Storage.getBudgets();
    const budget = budgets.find(b => b.id === id);
    
    if (!budget) return;
    
    // Fill form with budget data
    document.getElementById('budget-category').value = budget.category;
    document.getElementById('budget-amount').value = budget.amount;
    document.getElementById('budget-month').value = budget.month;
    document.getElementById('budget-notes').value = budget.notes || '';
    
    // Change form to edit mode
    const form = document.getElementById('budget-form');
    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.textContent = 'Update Budget';
    submitBtn.dataset.editId = id;
    
    // Remove existing edit listener and add new one
    form.removeEventListener('submit', handleEditBudget);
    form.addEventListener('submit', handleEditBudget);
    
    // Show modal
    document.getElementById('budget-modal').classList.add('active');
}

// Handle edit budget form submission
function handleEditBudget(e) {
    e.preventDefault();
    
    const id = parseInt(e.target.querySelector('button[type="submit"]').dataset.editId);
    const category = document.getElementById('budget-category').value;
    const amount = parseFloat(document.getElementById('budget-amount').value);
    const month = document.getElementById('budget-month').value;
    const notes = document.getElementById('budget-notes').value;
    
    const budgets = Storage.getBudgets();
    const index = budgets.findIndex(b => b.id === id);
    
    if (index !== -1) {
        budgets[index] = {
            ...budgets[index],
            category: category,
            amount: amount,
            month: month,
            notes: notes,
            updatedAt: new Date().toISOString()
        };
        
        Storage.saveBudgets(budgets);
        
        // Update display
        loadBudgets();
        
        // Reset form and close modal
        document.getElementById('budget-form').reset();
        document.getElementById('budget-modal').classList.remove('active');
        
        // Show notification
        showNotification('Budget updated successfully!');
    }
}

// Delete budget
function deleteBudget(id) {
    if (confirm('Are you sure you want to delete this budget?')) {
        const budgets = Storage.getBudgets();
        const filteredBudgets = budgets.filter(b => b.id !== id);
        
        Storage.saveBudgets(filteredBudgets);
        
        // Update display
        loadBudgets();
        
        // Show notification
        showNotification('Budget deleted successfully!');
    }
}

// Update current month display
function updateCurrentMonth() {
    const now = new Date();
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'];
    
    document.getElementById('current-month').textContent = 
        `${monthNames[now.getMonth()]} ${now.getFullYear()}`;
}

// Show notification
function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #10b981;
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

// Add CSS for budget page
const budgetStyles = `
    .budget-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1.5rem;
    }
    
    .budget-period {
        font-size: 0.875rem;
        color: var(--text-secondary);
    }
    
    .budget-stats {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 1rem;
    }
    
    .budget-stat {
        text-align: center;
        padding: 1rem;
        background: var(--bg-tertiary);
        border-radius: 0.5rem;
    }
    
    .stat-label {
        font-size: 0.875rem;
        color: var(--text-secondary);
        margin-bottom: 0.5rem;
    }
    
    .stat-value {
        font-size: 1.5rem;
        font-weight: 700;
    }
    
    .budget-category {
        background: var(--bg-tertiary);
        border-radius: 0.75rem;
        padding: 1rem;
        margin-bottom: 1rem;
    }
    
    .budget-category-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        margin-bottom: 1rem;
    }
    
    .category-info {
        display: flex;
        align-items: center;
        gap: 1rem;
    }
    
    .category-icon {
        font-size: 1.5rem;
    }
    
    .budget-amounts {
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 0.25rem;
    }
    
    .spent {
        font-weight: 600;
        color: var(--text-primary);
    }
    
    .total {
        font-size: 0.875rem;
        color: var(--text-secondary);
    }
    
    .budget-progress {
        margin-bottom: 1rem;
    }
    
    .progress-bar {
        height: 8px;
        background: var(--border-color);
        border-radius: 4px;
        overflow: hidden;
        margin-bottom: 0.5rem;
    }
    
    .progress-fill {
        height: 100%;
        transition: width 0.3s ease;
    }
    
    .progress-good {
        background: var(--secondary-color);
    }
    
    .progress-warning {
        background: var(--warning-color);
    }
    
    .progress-danger {
        background: var(--danger-color);
    }
    
    .progress-text {
        display: flex;
        justify-content: space-between;
        font-size: 0.875rem;
        color: var(--text-secondary);
    }
    
    .budget-actions {
        display: flex;
        justify-content: flex-end;
        gap: 0.5rem;
    }
    
    .budget-notes {
        font-size: 0.875rem;
        color: var(--text-secondary);
        margin-top: 0.25rem;
    }
    
    .warning-item {
        display: flex;
        align-items: flex-start;
        gap: 1rem;
        padding: 1rem;
        margin-bottom: 0.75rem;
        border-radius: 0.5rem;
    }
    
    .warning-high {
        background: rgba(239, 68, 68, 0.1);
        border-left: 4px solid var(--danger-color);
    }
    
    .warning-medium {
        background: rgba(245, 158, 11, 0.1);
        border-left: 4px solid var(--warning-color);
    }
    
    .warning-item i {
        font-size: 1.25rem;
        margin-top: 0.25rem;
    }
    
    .warning-high i {
        color: var(--danger-color);
    }
    
    .warning-medium i {
        color: var(--warning-color);
    }
    
    .warning-item strong {
        color: var(--text-primary);
    }
    
    .warning-item p {
        font-size: 0.875rem;
        color: var(--text-secondary);
        margin-top: 0.25rem;
    }
    
    .no-warnings {
        text-align: center;
        padding: 2rem;
        color: var(--text-secondary);
    }
    
    .empty-state {
        text-align: center;
        padding: 3rem;
        color: var(--text-secondary);
    }
    
    .empty-state i {
        font-size: 3rem;
        margin-bottom: 1rem;
        opacity: 0.5;
    }
    
    .empty-state h4 {
        margin-bottom: 0.5rem;
        color: var(--text-primary);
    }
`;

// Add styles to document
const budgetStyleSheet = document.createElement('style');
budgetStyleSheet.textContent = budgetStyles;
document.head.appendChild(budgetStyleSheet);