// Transactions page functionality

document.addEventListener('DOMContentLoaded', () => {
    // Initialize
    loadTransactions();
    setupEventListeners();
    setupFilters();
    
    // Set default dates for filters
    const now = new Date();
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    
    document.getElementById('filter-start-date').valueAsDate = firstDay;
    document.getElementById('filter-end-date').valueAsDate = lastDay;
});

// Load all transactions
function loadTransactions() {
    const transactions = Storage.getTransactions();
    displayTransactions(transactions);
    updateTransactionSummary(transactions);
}

// Display transactions in table
function displayTransactions(transactions) {
    const tbody = document.getElementById('transactions-body');
    tbody.innerHTML = '';
    
    if (transactions.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="empty-table">
                    <i class="fas fa-exchange-alt"></i>
                    <h4>No transactions yet</h4>
                    <p>Add your first transaction to get started!</p>
                </td>
            </tr>
        `;
        return;
    }
    
    transactions.forEach(transaction => {
        const row = document.createElement('tr');
        const typeClass = transaction.type === 'income' ? 'type-income' : 'type-expense';
        const typeIcon = transaction.type === 'income' ? 
            '<i class="fas fa-arrow-down text-success"></i>' : 
            '<i class="fas fa-arrow-up text-danger"></i>';
        
        row.innerHTML = `
            <td>${formatDate(transaction.date)}</td>
            <td><span class="transaction-type ${typeClass}">${typeIcon} ${transaction.type.charAt(0).toUpperCase() + transaction.type.slice(1)}</span></td>
            <td><span class="transaction-category">${getCategoryIcon(transaction.category)} ${transaction.category}</span></td>
            <td>${transaction.notes || '-'}</td>
            <td class="${transaction.type === 'income' ? 'text-success' : 'text-danger'}">
                ${transaction.type === 'income' ? '+' : '-'}${formatCurrency(transaction.amount)}
            </td>
            <td>
                <button class="btn-icon edit-transaction" data-id="${transaction.id}" title="Edit">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn-icon delete-transaction" data-id="${transaction.id}" title="Delete">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        
        tbody.appendChild(row);
    });
    
    // Add event listeners to action buttons
    addTransactionActionListeners();
}

// Get category icon
function getCategoryIcon(category) {
    const icons = {
        'Food': '🍕',
        'Rent': '🏠',
        'Travel': '🚕',
        'Shopping': '🛍️',
        'Entertainment': '🎬',
        'Healthcare': '🏥',
        'Utilities': '💡',
        'Salary': '💰',
        'Freelance': '💼',
        'Investment': '📈',
        'Gift': '🎁',
        'Other': '📝'
    };
    
    return icons[category] || '📝';
}

// Update transaction summary
function updateTransactionSummary(transactions) {
    const count = transactions.length;
    const total = transactions.reduce((sum, t) => {
        return t.type === 'income' ? sum + t.amount : sum - t.amount;
    }, 0);
    
    document.getElementById('transaction-count').textContent = `${count} transaction${count !== 1 ? 's' : ''}`;
    document.getElementById('transaction-total').textContent = `Total: ${formatCurrency(Math.abs(total))} ${total >= 0 ? 'gain' : 'loss'}`;
}

// Setup event listeners
function setupEventListeners() {
    // Add transaction button
    document.getElementById('add-transaction-btn').addEventListener('click', () => {
        document.getElementById('transaction-modal').classList.add('active');
        populateCategoryOptions();
        document.getElementById('transaction-date').valueAsDate = new Date();
    });
    
    // Export CSV button
    document.getElementById('export-btn').addEventListener('click', exportTransactionsCSV);
    
    // Transaction form submission
    document.getElementById('transaction-form').addEventListener('submit', (e) => {
        e.preventDefault();
        addTransactionFromForm();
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

// Setup filters
function setupFilters() {
    document.getElementById('apply-filters').addEventListener('click', applyFilters);
    document.getElementById('reset-filters').addEventListener('click', resetFilters);
}

// Apply filters
function applyFilters() {
    const transactions = Storage.getTransactions();
    const typeFilter = document.getElementById('filter-type').value;
    const categoryFilter = document.getElementById('filter-category').value;
    const startDate = document.getElementById('filter-start-date').value;
    const endDate = document.getElementById('filter-end-date').value;
    
    let filteredTransactions = transactions;
    
    // Filter by type
    if (typeFilter !== 'all') {
        filteredTransactions = filteredTransactions.filter(t => t.type === typeFilter);
    }
    
    // Filter by category
    if (categoryFilter !== 'all') {
        filteredTransactions = filteredTransactions.filter(t => t.category === categoryFilter);
    }
    
    // Filter by date range
    if (startDate) {
        const start = new Date(startDate);
        filteredTransactions = filteredTransactions.filter(t => new Date(t.date) >= start);
    }
    
    if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        filteredTransactions = filteredTransactions.filter(t => new Date(t.date) <= end);
    }
    
    displayTransactions(filteredTransactions);
    updateTransactionSummary(filteredTransactions);
}

// Reset filters
function resetFilters() {
    document.getElementById('filter-type').value = 'all';
    document.getElementById('filter-category').value = 'all';
    
    const now = new Date();
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    
    document.getElementById('filter-start-date').valueAsDate = firstDay;
    document.getElementById('filter-end-date').valueAsDate = lastDay;
    
    loadTransactions();
}

// Populate category options based on transaction type
function populateCategoryOptions() {
    const type = document.getElementById('transaction-type').value;
    const categorySelect = document.getElementById('transaction-category');
    categorySelect.innerHTML = '<option value="">Select Category</option>';
    
    const categories = type === 'income' ? 
        ['Salary', 'Freelance', 'Investment', 'Gift', 'Other'] :
        ['Food', 'Rent', 'Travel', 'Shopping', 'Entertainment', 'Healthcare', 'Utilities', 'Other'];
    
    categories.forEach(category => {
        const option = document.createElement('option');
        option.value = category;
        option.textContent = `${getCategoryIcon(category)} ${category}`;
        categorySelect.appendChild(option);
    });
    
    // Update categories when type changes
    document.getElementById('transaction-type').addEventListener('change', populateCategoryOptions);
}

// Add transaction from form
function addTransactionFromForm() {
    const type = document.getElementById('transaction-type').value;
    const amount = parseFloat(document.getElementById('transaction-amount').value);
    const category = document.getElementById('transaction-category').value;
    const date = document.getElementById('transaction-date').value;
    const notes = document.getElementById('transaction-notes').value;
    
    if (!type || !amount || !category || !date) {
        alert('Please fill in all required fields');
        return;
    }
    
    const transactions = Storage.getTransactions();
    const newTransaction = {
        id: Date.now(),
        type: type,
        amount: amount,
        category: category,
        date: date,
        notes: notes
    };
    
    transactions.unshift(newTransaction);
    Storage.saveTransactions(transactions);
    
    // Update display
    applyFilters(); // This will show the newly added transaction with current filters
    
    // Reset form and close modal
    document.getElementById('transaction-form').reset();
    document.getElementById('transaction-modal').classList.remove('active');
    
    // Show notification
    showNotification(`${type === 'income' ? 'Income' : 'Expense'} added successfully!`);
}

// Add transaction action listeners
function addTransactionActionListeners() {
    // Edit buttons
    document.querySelectorAll('.edit-transaction').forEach(button => {
        button.addEventListener('click', (e) => {
            const id = parseInt(e.currentTarget.dataset.id);
            editTransaction(id);
        });
    });
    
    // Delete buttons
    document.querySelectorAll('.delete-transaction').forEach(button => {
        button.addEventListener('click', (e) => {
            const id = parseInt(e.currentTarget.dataset.id);
            deleteTransaction(id);
        });
    });
}

// Edit transaction
function editTransaction(id) {
    const transactions = Storage.getTransactions();
    const transaction = transactions.find(t => t.id === id);
    
    if (!transaction) return;
    
    // Fill form with transaction data
    document.getElementById('transaction-type').value = transaction.type;
    populateCategoryOptions(); // This needs to be called first
    setTimeout(() => {
        document.getElementById('transaction-category').value = transaction.category;
    }, 100);
    document.getElementById('transaction-amount').value = transaction.amount;
    document.getElementById('transaction-date').value = transaction.date;
    document.getElementById('transaction-notes').value = transaction.notes || '';
    
    // Change form to edit mode
    const form = document.getElementById('transaction-form');
    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.textContent = 'Update Transaction';
    submitBtn.dataset.editId = id;
    
    // Remove existing edit listener and add new one
    form.removeEventListener('submit', handleEditTransaction);
    form.addEventListener('submit', handleEditTransaction);
    
    // Show modal
    document.getElementById('transaction-modal').classList.add('active');
}

// Handle edit transaction form submission
function handleEditTransaction(e) {
    e.preventDefault();
    
    const id = parseInt(e.target.querySelector('button[type="submit"]').dataset.editId);
    const type = document.getElementById('transaction-type').value;
    const amount = parseFloat(document.getElementById('transaction-amount').value);
    const category = document.getElementById('transaction-category').value;
    const date = document.getElementById('transaction-date').value;
    const notes = document.getElementById('transaction-notes').value;
    
    const transactions = Storage.getTransactions();
    const index = transactions.findIndex(t => t.id === id);
    
    if (index !== -1) {
        transactions[index] = {
            ...transactions[index],
            type: type,
            amount: amount,
            category: category,
            date: date,
            notes: notes
        };
        
        Storage.saveTransactions(transactions);
        
        // Update display
        applyFilters();
        
        // Reset form and close modal
        document.getElementById('transaction-form').reset();
        document.getElementById('transaction-modal').classList.remove('active');
        
        // Show notification
        showNotification('Transaction updated successfully!');
    }
}

// Delete transaction
function deleteTransaction(id) {
    if (confirm('Are you sure you want to delete this transaction?')) {
        const transactions = Storage.getTransactions();
        const filteredTransactions = transactions.filter(t => t.id !== id);
        
        Storage.saveTransactions(filteredTransactions);
        
        // Update display
        applyFilters();
        
        // Show notification
        showNotification('Transaction deleted successfully!');
    }
}

// Export transactions as CSV
function exportTransactionsCSV() {
    const transactions = Storage.getTransactions();
    
    if (transactions.length === 0) {
        alert('No transactions to export');
        return;
    }
    
    const csvData = transactions.map(t => ({
        'Date': t.date,
        'Type': t.type,
        'Category': t.category,
        'Amount': t.amount,
        'Notes': t.notes || ''
    }));
    
    exportToCSV(csvData, `transactions_${new Date().toISOString().split('T')[0]}.csv`);
    showNotification('Transactions exported successfully!');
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

// Add CSS for table styles if not already present
const tableStyles = `
    .transaction-type {
        padding: 0.25rem 0.5rem;
        border-radius: 0.25rem;
        font-size: 0.875rem;
        font-weight: 600;
        display: inline-flex;
        align-items: center;
        gap: 0.25rem;
    }
    
    .type-income {
        background-color: rgba(16, 185, 129, 0.1);
        color: #10b981;
    }
    
    .type-expense {
        background-color: rgba(239, 68, 68, 0.1);
        color: #ef4444;
    }
    
    .transaction-category {
        display: flex;
        align-items: center;
        gap: 0.5rem;
    }
    
    .empty-table {
        text-align: center;
        padding: 3rem !important;
    }
    
    .empty-table i {
        font-size: 3rem;
        color: var(--text-secondary);
        margin-bottom: 1rem;
    }
    
    .empty-table h4 {
        margin-bottom: 0.5rem;
        color: var(--text-primary);
    }
    
    .empty-table p {
        color: var(--text-secondary);
    }
    
    .text-success {
        color: var(--secondary-color) !important;
        font-weight: 700;
    }
    
    .text-danger {
        color: var(--danger-color) !important;
        font-weight: 700;
    }
    
    .table-responsive {
        overflow-x: auto;
    }
    
    table {
        width: 100%;
        border-collapse: collapse;
    }
    
    th {
        text-align: left;
        padding: 1rem;
        background-color: var(--bg-tertiary);
        color: var(--text-secondary);
        font-weight: 600;
        font-size: 0.875rem;
        text-transform: uppercase;
        letter-spacing: 0.05em;
    }
    
    td {
        padding: 1rem;
        border-bottom: 1px solid var(--border-color);
    }
    
    tr:hover {
        background-color: var(--bg-tertiary);
    }
    
    .table-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1rem;
    }
    
    .table-summary {
        display: flex;
        gap: 1rem;
        font-size: 0.875rem;
        color: var(--text-secondary);
    }
    
    .table-footer {
        margin-top: 1rem;
        padding-top: 1rem;
        border-top: 1px solid var(--border-color);
        display: flex;
        justify-content: center;
    }
    
    .filters-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 1rem;
        margin-top: 1rem;
    }
    
    .page-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 2rem;
    }
    
    .page-actions {
        display: flex;
        gap: 1rem;
    }
`;

// Add styles to document
const styleSheet = document.createElement('style');
styleSheet.textContent = tableStyles;
document.head.appendChild(styleSheet);