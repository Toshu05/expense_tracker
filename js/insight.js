// Insights and analytics functionality

document.addEventListener('DOMContentLoaded', () => {
    // Initialize
    generateInsights();
    setupEventListeners();
    
    // Initialize charts
    initializeInsightsCharts();
});

// Generate all insights
function generateInsights() {
    const transactions = Storage.getTransactions();
    const budgets = Storage.getBudgets();
    const goals = Storage.getGoals();
    
    // Update all insight sections
    updateSpendingPattern(transactions);
    updateMonthlyTrends(transactions);
    updateSavingsRate(transactions);
    updateWarnings(transactions, budgets);
    updateCategoryBreakdown(transactions);
    updateRecommendations(transactions, budgets, goals);
}

// Update spending pattern insight
function updateSpendingPattern(transactions) {
    const monthlyTransactions = getMonthlyTransactions(transactions);
    const expenseTransactions = monthlyTransactions.filter(t => t.type === 'expense');
    
    if (expenseTransactions.length === 0) {
        document.getElementById('spending-pattern').textContent = "No expenses this month";
        return;
    }
    
    // Calculate category totals
    const categoryTotals = {};
    expenseTransactions.forEach(t => {
        categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
    });
    
    // Find top categories
    const sortedCategories = Object.entries(categoryTotals)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3);
    
    let insightText = "";
    const tagsContainer = document.getElementById('spending-tags');
    tagsContainer.innerHTML = '';
    
    if (sortedCategories.length > 0) {
        const [topCategory, topAmount] = sortedCategories[0];
        const totalExpenses = expenseTransactions.reduce((sum, t) => sum + t.amount, 0);
        const percentage = Math.round((topAmount / totalExpenses) * 100);
        
        insightText = `You spend most on ${topCategory} (${percentage}% of expenses)`;
        
        // Add tags for top categories
        sortedCategories.forEach(([category, amount]) => {
            const tag = document.createElement('span');
            tag.className = 'insight-tag';
            tag.textContent = `${category}: ${formatCurrency(amount)}`;
            tagsContainer.appendChild(tag);
        });
    } else {
        insightText = "No significant spending pattern detected";
    }
    
    document.getElementById('spending-pattern').textContent = insightText;
}

// Update monthly trends
function updateMonthlyTrends(transactions) {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    // Get current month data
    const currentMonthTransactions = transactions.filter(t => {
        const transDate = new Date(t.date);
        return transDate.getMonth() === currentMonth && 
               transDate.getFullYear() === currentYear;
    });
    
    // Get previous month data
    const prevMonth = currentMonth === 0 ? 11 : currentMonth - 1;
    const prevYear = currentMonth === 0 ? currentYear - 1 : currentYear;
    
    const prevMonthTransactions = transactions.filter(t => {
        const transDate = new Date(t.date);
        return transDate.getMonth() === prevMonth && 
               transDate.getFullYear() === prevYear;
    });
    
    // Calculate totals
    const currentIncome = currentMonthTransactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);
    
    const currentExpenses = currentMonthTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);
    
    const prevIncome = prevMonthTransactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);
    
    const prevExpenses = prevMonthTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);
    
    // Calculate changes
    const incomeChange = prevIncome > 0 ? ((currentIncome - prevIncome) / prevIncome) * 100 : 0;
    const expenseChange = prevExpenses > 0 ? ((currentExpenses - prevExpenses) / prevExpenses) * 100 : 0;
    
    // Generate insight text
    let insightText = "";
    const trendIndicator = document.getElementById('trend-indicator');
    trendIndicator.innerHTML = '';
    
    if (prevIncome === 0 && prevExpenses === 0) {
        insightText = "First month of tracking!";
    } else {
        if (expenseChange > 10) {
            insightText = `Expenses increased by ${Math.abs(Math.round(expenseChange))}% vs last month`;
            trendIndicator.innerHTML = `<span class="trend-up">📈 Significant increase</span>`;
        } else if (expenseChange < -10) {
            insightText = `Expenses decreased by ${Math.abs(Math.round(expenseChange))}% vs last month`;
            trendIndicator.innerHTML = `<span class="trend-down">📉 Good decrease</span>`;
        } else {
            insightText = "Spending stable compared to last month";
            trendIndicator.innerHTML = `<span class="trend-stable">➡️ Stable</span>`;
        }
    }
    
    document.getElementById('monthly-trend').textContent = insightText;
}

// Update savings rate
function updateSavingsRate(transactions) {
    const monthlyTransactions = getMonthlyTransactions(transactions);
    
    const income = monthlyTransactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);
    
    const expenses = monthlyTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);
    
    if (income === 0) {
        document.getElementById('savings-rate').textContent = "No income recorded this month";
        document.getElementById('savings-percentage').textContent = "0%";
        document.getElementById('savings-progress-bar').style.width = "0%";
        return;
    }
    
    const savings = income - expenses;
    const savingsRate = (savings / income) * 100;
    const roundedRate = Math.round(savingsRate);
    
    let insightText = "";
    if (savingsRate > 20) {
        insightText = "Excellent savings rate! Keep it up! 💪";
    } else if (savingsRate > 10) {
        insightText = "Good savings habits forming";
    } else if (savingsRate > 0) {
        insightText = "Positive savings this month";
    } else if (savingsRate === 0) {
        insightText = "Breaking even this month";
    } else {
        insightText = "Spending exceeds income this month";
    }
    
    document.getElementById('savings-rate').textContent = insightText;
    document.getElementById('savings-percentage').textContent = `${roundedRate}%`;
    document.getElementById('savings-progress-bar').style.width = `${Math.min(roundedRate, 100)}%`;
    
    // Set color based on savings rate
    const progressBar = document.getElementById('savings-progress-bar');
    if (savingsRate >= 20) {
        progressBar.style.backgroundColor = "var(--secondary-color)";
    } else if (savingsRate >= 0) {
        progressBar.style.backgroundColor = "var(--warning-color)";
    } else {
        progressBar.style.backgroundColor = "var(--danger-color)";
    }
}

// Update warnings
function updateWarnings(transactions, budgets) {
    const warningsList = document.getElementById('warning-list');
    warningsList.innerHTML = '';
    
    const monthlyTransactions = getMonthlyTransactions(transactions);
    const expenseTransactions = monthlyTransactions.filter(t => t.type === 'expense');
    
    // Check for high spending categories
    const categoryTotals = {};
    expenseTransactions.forEach(t => {
        categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
    });
    
    const totalExpenses = expenseTransactions.reduce((sum, t) => sum + t.amount, 0);
    const warnings = [];
    
    // Check for categories exceeding 30% of total expenses
    Object.entries(categoryTotals).forEach(([category, amount]) => {
        const percentage = (amount / totalExpenses) * 100;
        if (percentage > 30 && totalExpenses > 0) {
            warnings.push(`${category} makes up ${Math.round(percentage)}% of your expenses`);
        }
    });
    
    // Check budget warnings
    const { month, year } = getCurrentMonthYear();
    const currentBudgets = budgets.filter(b => {
        const budgetDate = new Date(b.month + '-01');
        return budgetDate.getMonth() + 1 === month && budgetDate.getFullYear() === year;
    });
    
    currentBudgets.forEach(budget => {
        const spent = calculateCategorySpent(budget.category, transactions);
        const percentage = (spent / budget.amount) * 100;
        
        if (percentage >= 90) {
            warnings.push(`⚠ ${budget.category} budget nearly exhausted (${Math.round(percentage)}%)`);
        } else if (percentage >= 100) {
            warnings.push(`❌ ${budget.category} budget exceeded by ${formatCurrency(spent - budget.amount)}`);
        }
    });
    
    // Check for large transactions
    const largeTransactions = expenseTransactions.filter(t => t.amount > 5000);
    if (largeTransactions.length > 2) {
        warnings.push(`Multiple large transactions (${largeTransactions.length} over ₹5,000)`);
    }
    
    if (warnings.length === 0) {
        document.getElementById('insight-warnings').textContent = "No significant warnings";
        warningsList.innerHTML = '<div class="no-warnings">All good! No issues detected.</div>';
    } else {
        document.getElementById('insight-warnings').textContent = `${warnings.length} issue${warnings.length !== 1 ? 's' : ''} detected`;
        
        warnings.forEach(warning => {
            const warningElement = document.createElement('div');
            warningElement.className = 'warning-item';
            warningElement.innerHTML = `<i class="fas fa-exclamation-circle"></i> ${warning}`;
            warningsList.appendChild(warningElement);
        });
    }
}

// Update category breakdown
function updateCategoryBreakdown(transactions) {
    const monthlyTransactions = getMonthlyTransactions(transactions);
    const expenseTransactions = monthlyTransactions.filter(t => t.type === 'expense');
    
    // Calculate category totals
    const categoryTotals = {};
    expenseTransactions.forEach(t => {
        categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
    });
    
    // Sort by amount (descending)
    const sortedCategories = Object.entries(categoryTotals)
        .sort((a, b) => b[1] - a[1]);
    
    // Update chart
    updateCategoryBreakdownChart(sortedCategories);
    
    // Update stats
    updateCategoryStats(sortedCategories, expenseTransactions);
}

// Update category breakdown chart
function updateCategoryBreakdownChart(categories) {
    const ctx = document.getElementById('category-breakdown-chart').getContext('2d');
    
    // Destroy existing chart if it exists
    if (window.categoryBreakdownChart) {
        window.categoryBreakdownChart.destroy();
    }
    
    if (categories.length === 0) {
        // Show empty state
        ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
        ctx.font = "16px Arial";
        ctx.fillStyle = "var(--text-secondary)";
        ctx.textAlign = "center";
        ctx.fillText("No expense data", ctx.canvas.width / 2, ctx.canvas.height / 2);
        return;
    }
    
    const labels = categories.map(item => item[0]);
    const data = categories.map(item => item[1]);
    
    window.categoryBreakdownChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: [
                    '#ef4444', '#f59e0b', '#10b981', '#3b82f6', 
                    '#8b5cf6', '#ec4899', '#14b8a6', '#f97316',
                    '#6366f1', '#84cc16', '#06b6d4', '#8b5cf6'
                ],
                borderWidth: 1,
                borderColor: 'var(--bg-primary)'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                        padding: 15,
                        usePointStyle: true,
                        font: {
                            size: 12
                        }
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const label = context.label || '';
                            const value = context.raw || 0;
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = Math.round((value / total) * 100);
                            return `${label}: ${formatCurrency(value)} (${percentage}%)`;
                        }
                    }
                }
            }
        }
    });
}

// Update category stats
function updateCategoryStats(categories, expenses) {
    const container = document.getElementById('category-stats');
    container.innerHTML = '';
    
    if (categories.length === 0) {
        container.innerHTML = '<p class="no-data">No expense data available</p>';
        return;
    }
    
    const totalExpenses = expenses.reduce((sum, t) => sum + t.amount, 0);
    
    // Show top 5 categories
    categories.slice(0, 5).forEach(([category, amount]) => {
        const percentage = Math.round((amount / totalExpenses) * 100);
        
        const statItem = document.createElement('div');
        statItem.className = 'category-stat-item';
        statItem.innerHTML = `
            <div class="stat-header">
                <span class="category-name">${getCategoryIcon(category)} ${category}</span>
                <span class="category-percentage">${percentage}%</span>
            </div>
            <div class="stat-bar">
                <div class="stat-bar-fill" style="width: ${percentage}%"></div>
            </div>
            <div class="stat-amount">${formatCurrency(amount)}</div>
        `;
        
        container.appendChild(statItem);
    });
    
    // Show "Other" if there are more categories
    if (categories.length > 5) {
        const otherAmount = categories.slice(5).reduce((sum, item) => sum + item[1], 0);
        const otherPercentage = Math.round((otherAmount / totalExpenses) * 100);
        
        const statItem = document.createElement('div');
        statItem.className = 'category-stat-item';
        statItem.innerHTML = `
            <div class="stat-header">
                <span class="category-name">📝 Other</span>
                <span class="category-percentage">${otherPercentage}%</span>
            </div>
            <div class="stat-bar">
                <div class="stat-bar-fill" style="width: ${otherPercentage}%"></div>
            </div>
            <div class="stat-amount">${formatCurrency(otherAmount)}</div>
        `;
        
        container.appendChild(statItem);
    }
}

// Initialize insights charts
function initializeInsightsCharts() {
    updateCategoryBreakdown(Storage.getTransactions());
    updateIncomeExpenseTrend(Storage.getTransactions());
}

// Update income vs expense trend chart
function updateIncomeExpenseTrend(transactions) {
    const ctx = document.getElementById('income-expense-trend').getContext('2d');
    
    // Get last 6 months of data
    const now = new Date();
    const months = [];
    const incomeData = [];
    const expenseData = [];
    
    for (let i = 5; i >= 0; i--) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const monthYear = date.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
        months.push(monthYear);
        
        // Calculate income and expenses for this month
        const monthIncome = transactions
            .filter(t => {
                const transDate = new Date(t.date);
                return t.type === 'income' &&
                       transDate.getMonth() === date.getMonth() &&
                       transDate.getFullYear() === date.getFullYear();
            })
            .reduce((sum, t) => sum + t.amount, 0);
        
        const monthExpenses = transactions
            .filter(t => {
                const transDate = new Date(t.date);
                return t.type === 'expense' &&
                       transDate.getMonth() === date.getMonth() &&
                       transDate.getFullYear() === date.getFullYear();
            })
            .reduce((sum, t) => sum + t.amount, 0);
        
        incomeData.push(monthIncome);
        expenseData.push(monthExpenses);
    }
    
    // Destroy existing chart if it exists
    if (window.trendChart) {
        window.trendChart.destroy();
    }
    
    window.trendChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: months,
            datasets: [
                {
                    label: 'Income',
                    data: incomeData,
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    fill: true,
                    tension: 0.4
                },
                {
                    label: 'Expenses',
                    data: expenseData,
                    borderColor: '#ef4444',
                    backgroundColor: 'rgba(239, 68, 68, 0.1)',
                    fill: true,
                    tension: 0.4
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'top',
                },
                tooltip: {
                    mode: 'index',
                    intersect: false,
                    callbacks: {
                        label: function(context) {
                            return `${context.dataset.label}: ${formatCurrency(context.raw)}`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return formatCurrency(value);
                        }
                    }
                }
            }
        }
    });
}

// Update recommendations
function updateRecommendations(transactions, budgets, goals) {
    const container = document.getElementById('recommendations-list');
    container.innerHTML = '';
    
    const recommendations = [];
    const monthlyTransactions = getMonthlyTransactions(transactions);
    
    // Check for high spending categories
    const expenseTransactions = monthlyTransactions.filter(t => t.type === 'expense');
    const totalExpenses = expenseTransactions.reduce((sum, t) => sum + t.amount, 0);
    
    if (totalExpenses > 0) {
        const categoryTotals = {};
        expenseTransactions.forEach(t => {
            categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
        });
        
        // Find category with highest spending
        const highestCategory = Object.entries(categoryTotals)
            .sort((a, b) => b[1] - a[1])[0];
        
        if (highestCategory) {
            const [category, amount] = highestCategory;
            const percentage = (amount / totalExpenses) * 100;
            
            if (percentage > 40) {
                recommendations.push({
                    title: "High Spending Concentration",
                    message: `${category} accounts for ${Math.round(percentage)}% of your expenses. Consider diversifying your spending.`,
                    icon: "⚠️",
                    priority: "high"
                });
            }
        }
    }
    
    // Check for budgets
    const { month, year } = getCurrentMonthYear();
    const currentBudgets = budgets.filter(b => {
        const budgetDate = new Date(b.month + '-01');
        return budgetDate.getMonth() + 1 === month && budgetDate.getFullYear() === year;
    });
    
    if (currentBudgets.length === 0) {
        recommendations.push({
            title: "Set Up Budgets",
            message: "You haven't set any budgets for this month. Create budgets to track your spending limits.",
            icon: "📊",
            priority: "medium"
        });
    }
    
    // Check for savings goals
    const activeGoals = goals.filter(g => !g.completed);
    if (activeGoals.length === 0) {
        recommendations.push({
            title: "Create Savings Goals",
            message: "Set up savings goals to stay motivated and track your progress towards financial targets.",
            icon: "🎯",
            priority: "medium"
        });
    } else {
        // Check for goals that need attention
        activeGoals.forEach(goal => {
            const progress = (goal.current / goal.target) * 100;
            const daysLeft = calculateDaysLeft(goal.deadline);
            
            if (daysLeft < 30 && progress < 50) {
                recommendations.push({
                    title: "Goal Needs Attention",
                    message: `${goal.name} is ${Math.round(progress)}% complete with only ${daysLeft} days left. Consider increasing your savings rate.`,
                    icon: "⏰",
                    priority: "high"
                });
            }
        });
    }
    
    // Check for irregular income patterns
    const incomeTransactions = monthlyTransactions.filter(t => t.type === 'income');
    if (incomeTransactions.length === 1 && incomeTransactions[0].amount > 0) {
        recommendations.push({
            title: "Single Income Source",
            message: "You have only one income source this month. Consider diversifying your income streams.",
            icon: "💰",
            priority: "low"
        });
    }
    
    // Check for frequent small expenses
    const smallExpenses = expenseTransactions.filter(t => t.amount < 500).length;
    if (smallExpenses > 10) {
        recommendations.push({
            title: "Many Small Expenses",
            message: `You have ${smallExpenses} small expenses (<₹500). These can add up quickly. Track them carefully.`,
            icon: "🔍",
            priority: "medium"
        });
    }
    
    // Add default recommendation if none
    if (recommendations.length === 0) {
        recommendations.push({
            title: "Great Job!",
            message: "Your finances look healthy. Keep up the good work and continue tracking your expenses.",
            icon: "👍",
            priority: "low"
        });
    }
    
    // Sort by priority and display
    const priorityOrder = { high: 1, medium: 2, low: 3 };
    recommendations
        .sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority])
        .forEach(rec => {
            const recElement = document.createElement('div');
            recElement.className = `recommendation-item priority-${rec.priority}`;
            recElement.innerHTML = `
                <div class="rec-icon">${rec.icon}</div>
                <div class="rec-content">
                    <h4>${rec.title}</h4>
                    <p>${rec.message}</p>
                </div>
            `;
            container.appendChild(recElement);
        });
}

// Setup event listeners
function setupEventListeners() {
    // Period selector
    document.getElementById('insights-period').addEventListener('change', (e) => {
        // Note: This would filter data based on period
        // For now, just regenerate insights
        generateInsights();
    });
    
    // Export buttons
    document.getElementById('export-transactions-csv').addEventListener('click', () => {
        exportTransactionsCSV();
    });
    
    document.getElementById('export-budgets-csv').addEventListener('click', () => {
        exportBudgetsCSV();
    });
    
    document.getElementById('export-goals-csv').addEventListener('click', () => {
        exportGoalsCSV();
    });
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

// Export budgets as CSV
function exportBudgetsCSV() {
    const budgets = Storage.getBudgets();
    
    if (budgets.length === 0) {
        alert('No budgets to export');
        return;
    }
    
    const csvData = budgets.map(b => ({
        'Month': b.month,
        'Category': b.category,
        'Budget Amount': b.amount,
        'Notes': b.notes || '',
        'Created': b.createdAt
    }));
    
    exportToCSV(csvData, `budgets_${new Date().toISOString().split('T')[0]}.csv`);
    showNotification('Budgets exported successfully!');
}

// Export goals as CSV
function exportGoalsCSV() {
    const goals = Storage.getGoals();
    
    if (goals.length === 0) {
        alert('No goals to export');
        return;
    }
    
    const csvData = goals.map(g => ({
        'Name': g.name,
        'Target Amount': g.target,
        'Current Amount': g.current,
        'Progress': `${Math.round((g.current / g.target) * 100)}%`,
        'Deadline': g.deadline,
        'Status': g.completed ? 'Completed' : 'Active',
        'Notes': g.notes || ''
    }));
    
    exportToCSV(csvData, `goals_${new Date().toISOString().split('T')[0]}.csv`);
    showNotification('Goals exported successfully!');
}

// Helper function to calculate category spent (same as in budget.js)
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

// Helper function to calculate days left (same as in goals.js)
function calculateDaysLeft(deadline) {
    const deadlineDate = new Date(deadline);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    deadlineDate.setHours(0, 0, 0, 0);
    
    const diffTime = deadlineDate - today;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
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

// Add CSS for insights page
const insightsStyles = `
    .insights-cards {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
        gap: 1.5rem;
        margin-bottom: 2rem;
    }
    
    .insight-card {
        display: flex;
        flex-direction: column;
    }
    
    .insight-icon {
        font-size: 2rem;
        color: var(--primary-color);
        margin-bottom: 1rem;
    }
    
    .insight-content h3 {
        font-size: 1.25rem;
        margin-bottom: 0.5rem;
        color: var(--text-primary);
    }
    
    .insight-content > p {
        color: var(--text-secondary);
        margin-bottom: 1rem;
        min-height: 3em;
    }
    
    .insight-tags {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
        margin-top: 1rem;
    }
    
    .insight-tag {
        background: var(--bg-tertiary);
        padding: 0.25rem 0.5rem;
        border-radius: 0.25rem;
        font-size: 0.875rem;
        color: var(--text-primary);
    }
    
    .trend-indicator {
        font-weight: 600;
        margin-top: 0.5rem;
    }
    
    .trend-up {
        color: var(--danger-color);
    }
    
    .trend-down {
        color: var(--secondary-color);
    }
    
    .trend-stable {
        color: var(--warning-color);
    }
    
    .progress-container {
        position: relative;
        margin-top: 0.5rem;
    }
    
    .progress-bar {
        height: 8px;
        background: var(--border-color);
        border-radius: 4px;
        overflow: hidden;
    }
    
    .progress-text {
        position: absolute;
        right: 0;
        top: -1.5rem;
        font-size: 0.875rem;
        color: var(--text-secondary);
    }
    
    .warning-list {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        margin-top: 0.5rem;
    }
    
    .warning-item {
        display: flex;
        align-items: flex-start;
        gap: 0.5rem;
        font-size: 0.875rem;
        color: var(--text-secondary);
    }
    
    .warning-item i {
        color: var(--warning-color);
        flex-shrink: 0;
        margin-top: 0.125rem;
    }
    
    .detailed-analysis {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
        gap: 1.5rem;
        margin-bottom: 2rem;
    }
    
    .analysis-content {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 1.5rem;
        min-height: 300px;
    }
    
    .category-stats {
        display: flex;
        flex-direction: column;
        gap: 1rem;
    }
    
    .category-stat-item {
        padding: 0.75rem;
        background: var(--bg-tertiary);
        border-radius: 0.5rem;
    }
    
    .stat-header {
        display: flex;
        justify-content: space-between;
        margin-bottom: 0.5rem;
    }
    
    .category-name {
        font-weight: 600;
        color: var(--text-primary);
        display: flex;
        align-items: center;
        gap: 0.5rem;
    }
    
    .category-percentage {
        font-weight: 700;
        color: var(--primary-color);
    }
    
    .stat-bar {
        height: 6px;
        background: var(--border-color);
        border-radius: 3px;
        overflow: hidden;
        margin-bottom: 0.25rem;
    }
    
    .stat-bar-fill {
        height: 100%;
        background: var(--primary-color);
        border-radius: 3px;
    }
    
    .stat-amount {
        font-size: 0.875rem;
        color: var(--text-secondary);
        text-align: right;
    }
    
    .recommendations-list {
        display: flex;
        flex-direction: column;
        gap: 1rem;
    }
    
    .recommendation-item {
        display: flex;
        gap: 1rem;
        padding: 1rem;
        border-radius: 0.75rem;
        border-left: 4px solid;
    }
    
    .priority-high {
        background: rgba(239, 68, 68, 0.05);
        border-left-color: var(--danger-color);
    }
    
    .priority-medium {
        background: rgba(245, 158, 11, 0.05);
        border-left-color: var(--warning-color);
    }
    
    .priority-low {
        background: rgba(16, 185, 129, 0.05);
        border-left-color: var(--secondary-color);
    }
    
    .rec-icon {
        font-size: 1.5rem;
        flex-shrink: 0;
    }
    
    .rec-content h4 {
        margin-bottom: 0.25rem;
        color: var(--text-primary);
    }
    
    .rec-content p {
        color: var(--text-secondary);
        font-size: 0.875rem;
    }
    
    .export-options {
        text-align: center;
        padding: 2rem;
    }
    
    .export-options p {
        color: var(--text-secondary);
        margin-bottom: 1.5rem;
    }
    
    .export-buttons {
        display: flex;
        gap: 1rem;
        justify-content: center;
        flex-wrap: wrap;
    }
    
    .no-data {
        text-align: center;
        color: var(--text-secondary);
        padding: 2rem;
    }
    
    .no-warnings {
        text-align: center;
        color: var(--text-secondary);
        padding: 1rem;
        font-style: italic;
    }
`;

// Add styles to document
const insightsStyleSheet = document.createElement('style');
insightsStyleSheet.textContent = insightsStyles;
document.head.appendChild(insightsStyleSheet);