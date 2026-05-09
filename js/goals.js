// Savings goals functionality

document.addEventListener('DOMContentLoaded', () => {
    // Initialize
    loadGoals();
    setupEventListeners();
    
    // Set default deadline to 3 months from now
    const deadline = new Date();
    deadline.setMonth(deadline.getMonth() + 3);
    document.getElementById('goal-deadline').valueAsDate = deadline;
});

// Load goals
function loadGoals() {
    const goals = Storage.getGoals();
    updateGoalsSummary(goals);
    displayActiveGoals(goals);
    displayCompletedGoals(goals);
}

// Update goals summary
function updateGoalsSummary(goals) {
    const activeGoals = goals.filter(g => !g.completed);
    const completedGoals = goals.filter(g => g.completed);
    
    const totalTarget = activeGoals.reduce((sum, g) => sum + g.target, 0);
    const totalSaved = activeGoals.reduce((sum, g) => sum + g.current, 0);
    
    document.getElementById('active-goals-count').textContent = activeGoals.length;
    document.getElementById('completed-goals-count').textContent = completedGoals.length;
    document.getElementById('total-target').textContent = formatCurrency(totalTarget);
    document.getElementById('total-saved').textContent = formatCurrency(totalSaved);
}

// Display active goals
function displayActiveGoals(goals) {
    const container = document.getElementById('active-goals');
    const activeGoals = goals.filter(g => !g.completed);
    
    if (activeGoals.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-bullseye"></i>
                <h4>No active goals yet</h4>
                <p>Create your first savings goal to get started!</p>
                <button id="create-first-goal" class="btn btn-primary">
                    <i class="fas fa-plus"></i> Create Goal
                </button>
            </div>
        `;
        
        // Add event listener to create first goal button
        document.getElementById('create-first-goal')?.addEventListener('click', () => {
            document.getElementById('goal-modal').classList.add('active');
        });
        
        return;
    }
    
    container.innerHTML = '';
    activeGoals.forEach(goal => {
        const goalElement = createGoalElement(goal);
        container.appendChild(goalElement);
    });
    
    // Add event listeners to goal buttons
    addGoalActionListeners();
}

// Display completed goals
function displayCompletedGoals(goals) {
    const container = document.getElementById('completed-goals');
    const completedGoals = goals.filter(g => g.completed);
    
    if (completedGoals.length === 0) {
        container.innerHTML = `
            <div class="empty-state" style="padding: 1rem;">
                <p>No completed goals yet</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = '';
    completedGoals.forEach(goal => {
        const goalElement = createGoalElement(goal, true);
        container.appendChild(goalElement);
    });
}

// Create goal element
function createGoalElement(goal, isCompleted = false) {
    const progress = (goal.current / goal.target) * 100;
    const daysLeft = calculateDaysLeft(goal.deadline);
    const progressClass = isCompleted ? 'progress-completed' : 
                         progress >= 100 ? 'progress-completed' :
                         daysLeft < 0 ? 'progress-overdue' : 'progress-active';
    
    const goalElement = document.createElement('div');
    goalElement.className = 'goal-card';
    goalElement.dataset.id = goal.id;
    goalElement.style.borderLeft = `4px solid ${goal.color}`;
    
    const icon = getGoalIcon(goal.icon);
    
    goalElement.innerHTML = `
        <div class="goal-header">
            <div class="goal-icon" style="background-color: ${goal.color}20; color: ${goal.color}">
                ${icon}
            </div>
            <div class="goal-info">
                <h4>${goal.name}</h4>
                <p class="goal-notes">${goal.notes || ''}</p>
            </div>
            <div class="goal-amounts">
                <div class="goal-current">${formatCurrency(goal.current)}</div>
                <div class="goal-target">${formatCurrency(goal.target)}</div>
            </div>
        </div>
        
        <div class="goal-progress">
            <div class="progress-bar">
                <div class="progress-fill ${progressClass}" style="width: ${Math.min(progress, 100)}%"></div>
            </div>
            <div class="progress-text">
                <span>${Math.round(progress)}% completed</span>
                <span>${isCompleted ? 'Completed!' : daysLeft >= 0 ? `${daysLeft} days left` : 'Overdue'}</span>
            </div>
        </div>
        
        <div class="goal-actions">
            ${!isCompleted ? `
                <button class="btn btn-small btn-primary add-funds" data-id="${goal.id}">
                    <i class="fas fa-plus"></i> Add Funds
                </button>
                <button class="btn btn-small btn-success mark-complete" data-id="${goal.id}">
                    <i class="fas fa-check"></i> Complete
                </button>
            ` : ''}
            <button class="btn-icon edit-goal" data-id="${goal.id}" title="Edit">
                <i class="fas fa-edit"></i>
            </button>
            <button class="btn-icon delete-goal" data-id="${goal.id}" title="Delete">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `;
    
    return goalElement;
}

// Get goal icon
function getGoalIcon(iconName) {
    const icons = {
        'laptop': '💻',
        'car': '🚗',
        'house': '🏠',
        'vacation': '✈️',
        'emergency': '💰',
        'education': '🎓',
        'gift': '🎁',
        'investment': '📈'
    };
    
    return icons[iconName] || '🎯';
}

// Calculate days left
function calculateDaysLeft(deadline) {
    const deadlineDate = new Date(deadline);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    deadlineDate.setHours(0, 0, 0, 0);
    
    const diffTime = deadlineDate - today;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

// Setup event listeners
function setupEventListeners() {
    // Add goal button
    document.getElementById('add-goal-btn').addEventListener('click', () => {
        document.getElementById('goal-modal').classList.add('active');
        
        // Set default deadline to 3 months from now
        const deadline = new Date();
        deadline.setMonth(deadline.getMonth() + 3);
        document.getElementById('goal-deadline').valueAsDate = deadline;
        
        // Set default current amount to 0
        document.getElementById('goal-current').value = 0;
    });
    
    // Goal form submission
    document.getElementById('goal-form').addEventListener('submit', (e) => {
        e.preventDefault();
        addGoal();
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

// Add goal
function addGoal() {
    const name = document.getElementById('goal-name').value;
    const target = parseFloat(document.getElementById('goal-target').value);
    const current = parseFloat(document.getElementById('goal-current').value);
    const deadline = document.getElementById('goal-deadline').value;
    const icon = document.getElementById('goal-icon').value;
    const color = document.querySelector('input[name="goal-color"]:checked').value;
    const notes = document.getElementById('goal-notes').value;
    
    if (!name || !target || current === undefined || !deadline) {
        alert('Please fill in all required fields');
        return;
    }
    
    if (current > target) {
        alert('Current amount cannot be greater than target amount');
        return;
    }
    
    const goals = Storage.getGoals();
    const newGoal = {
        id: Date.now(),
        name: name,
        target: target,
        current: current,
        deadline: deadline,
        icon: icon,
        color: color,
        notes: notes,
        completed: false,
        createdAt: new Date().toISOString()
    };
    
    goals.push(newGoal);
    Storage.saveGoals(goals);
    
    // Update display
    loadGoals();
    
    // Reset form and close modal
    document.getElementById('goal-form').reset();
    document.getElementById('goal-modal').classList.remove('active');
    
    // Show notification
    showNotification('Goal created successfully!');
}

// Add goal action listeners
function addGoalActionListeners() {
    // Add funds buttons
    document.querySelectorAll('.add-funds').forEach(button => {
        button.addEventListener('click', (e) => {
            const id = parseInt(e.currentTarget.dataset.id);
            openAddFundsModal(id);
        });
    });
    
    // Mark complete buttons
    document.querySelectorAll('.mark-complete').forEach(button => {
        button.addEventListener('click', (e) => {
            const id = parseInt(e.currentTarget.dataset.id);
            markGoalComplete(id);
        });
    });
    
    // Edit buttons
    document.querySelectorAll('.edit-goal').forEach(button => {
        button.addEventListener('click', (e) => {
            const id = parseInt(e.currentTarget.dataset.id);
            editGoal(id);
        });
    });
    
    // Delete buttons
    document.querySelectorAll('.delete-goal').forEach(button => {
        button.addEventListener('click', (e) => {
            const id = parseInt(e.currentTarget.dataset.id);
            deleteGoal(id);
        });
    });
}

// Open add funds modal
function openAddFundsModal(id) {
    const goals = Storage.getGoals();
    const goal = goals.find(g => g.id === id);
    
    if (!goal) return;
    
    // Update goal preview
    const preview = document.getElementById('funds-goal-preview');
    const progress = (goal.current / goal.target) * 100;
    
    preview.innerHTML = `
        <div class="goal-preview-header">
            <span class="goal-icon-small" style="background-color: ${goal.color}20; color: ${goal.color}">
                ${getGoalIcon(goal.icon)}
            </span>
            <div>
                <h4>${goal.name}</h4>
                <p>${formatCurrency(goal.current)} of ${formatCurrency(goal.target)} (${Math.round(progress)}%)</p>
            </div>
        </div>
    `;
    
    // Set up form
    document.getElementById('add-funds-form').dataset.goalId = id;
    document.getElementById('add-date').valueAsDate = new Date();
    
    // Show modal
    document.getElementById('add-funds-modal').classList.add('active');
    
    // Set up form submission
    const form = document.getElementById('add-funds-form');
    form.removeEventListener('submit', handleAddFunds);
    form.addEventListener('submit', handleAddFunds);
}

// Handle add funds form submission
function handleAddFunds(e) {
    e.preventDefault();
    
    const id = parseInt(e.target.dataset.goalId);
    const amount = parseFloat(document.getElementById('add-amount').value);
    const date = document.getElementById('add-date').value;
    const source = document.getElementById('add-source').value;
    const notes = document.getElementById('add-notes').value;
    
    if (!amount) {
        alert('Please enter an amount');
        return;
    }
    
    const goals = Storage.getGoals();
    const goalIndex = goals.findIndex(g => g.id === id);
    
    if (goalIndex !== -1) {
        const goal = goals[goalIndex];
        
        // Update goal amount
        const newCurrent = goal.current + amount;
        goals[goalIndex] = {
            ...goal,
            current: newCurrent,
            completed: newCurrent >= goal.target
        };
        
        // Save updated goals
        Storage.saveGoals(goals);
        
        // Update display
        loadGoals();
        
        // Reset form and close modal
        document.getElementById('add-funds-form').reset();
        document.getElementById('add-funds-modal').classList.remove('active');
        
        // Show notification
        showNotification(`₹${amount.toLocaleString()} added to goal "${goal.name}"!`);
    }
}

// Mark goal as complete
function markGoalComplete(id) {
    if (confirm('Mark this goal as complete?')) {
        const goals = Storage.getGoals();
        const goalIndex = goals.findIndex(g => g.id === id);
        
        if (goalIndex !== -1) {
            goals[goalIndex] = {
                ...goals[goalIndex],
                completed: true,
                current: goals[goalIndex].target // Ensure it's at 100%
            };
            
            Storage.saveGoals(goals);
            loadGoals();
            showNotification('Goal marked as complete!');
        }
    }
}

// Edit goal
function editGoal(id) {
    const goals = Storage.getGoals();
    const goal = goals.find(g => g.id === id);
    
    if (!goal) return;
    
    // Fill form with goal data
    document.getElementById('goal-name').value = goal.name;
    document.getElementById('goal-target').value = goal.target;
    document.getElementById('goal-current').value = goal.current;
    document.getElementById('goal-deadline').value = goal.deadline.split('T')[0];
    document.getElementById('goal-icon').value = goal.icon;
    document.querySelector(`input[name="goal-color"][value="${goal.color}"]`).checked = true;
    document.getElementById('goal-notes').value = goal.notes || '';
    
    // Change form to edit mode
    const form = document.getElementById('goal-form');
    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.textContent = 'Update Goal';
    submitBtn.dataset.editId = id;
    
    // Remove existing edit listener and add new one
    form.removeEventListener('submit', handleEditGoal);
    form.addEventListener('submit', handleEditGoal);
    
    // Show modal
    document.getElementById('goal-modal').classList.add('active');
}

// Handle edit goal form submission
function handleEditGoal(e) {
    e.preventDefault();
    
    const id = parseInt(e.target.querySelector('button[type="submit"]').dataset.editId);
    const name = document.getElementById('goal-name').value;
    const target = parseFloat(document.getElementById('goal-target').value);
    const current = parseFloat(document.getElementById('goal-current').value);
    const deadline = document.getElementById('goal-deadline').value;
    const icon = document.getElementById('goal-icon').value;
    const color = document.querySelector('input[name="goal-color"]:checked').value;
    const notes = document.getElementById('goal-notes').value;
    
    if (current > target) {
        alert('Current amount cannot be greater than target amount');
        return;
    }
    
    const goals = Storage.getGoals();
    const goalIndex = goals.findIndex(g => g.id === id);
    
    if (goalIndex !== -1) {
        goals[goalIndex] = {
            ...goals[goalIndex],
            name: name,
            target: target,
            current: current,
            deadline: deadline,
            icon: icon,
            color: color,
            notes: notes,
            completed: current >= target,
            updatedAt: new Date().toISOString()
        };
        
        Storage.saveGoals(goals);
        loadGoals();
        
        // Reset form and close modal
        document.getElementById('goal-form').reset();
        document.getElementById('goal-modal').classList.remove('active');
        
        showNotification('Goal updated successfully!');
    }
}

// Delete goal
function deleteGoal(id) {
    if (confirm('Are you sure you want to delete this goal?')) {
        const goals = Storage.getGoals();
        const filteredGoals = goals.filter(g => g.id !== id);
        
        Storage.saveGoals(filteredGoals);
        loadGoals();
        showNotification('Goal deleted successfully!');
    }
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

// Add CSS for goals page
const goalsStyles = `
    .goals-summary {
        margin-bottom: 2rem;
    }
    
    .summary-stats {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 1rem;
    }
    
    .stat-item {
        display: flex;
        align-items: center;
        gap: 1rem;
        padding: 1rem;
        background: var(--bg-tertiary);
        border-radius: 0.75rem;
    }
    
    .stat-icon {
        width: 50px;
        height: 50px;
        border-radius: 0.5rem;
        background: var(--bg-primary);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.25rem;
        color: var(--primary-color);
    }
    
    .stat-content h4 {
        font-size: 0.875rem;
        color: var(--text-secondary);
        margin-bottom: 0.25rem;
    }
    
    .stat-content p {
        font-size: 1.25rem;
        font-weight: 700;
        color: var(--text-primary);
    }
    
    .goals-section {
        margin-bottom: 2rem;
    }
    
    .section-subtitle {
        font-size: 0.875rem;
        color: var(--text-secondary);
    }
    
    .goals-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
        gap: 1.5rem;
    }
    
    .goal-card {
        background: var(--bg-primary);
        border-radius: 1rem;
        padding: 1.5rem;
        box-shadow: var(--card-shadow);
        border-left: 4px solid var(--primary-color);
    }
    
    .goal-header {
        display: flex;
        gap: 1rem;
        margin-bottom: 1.5rem;
    }
    
    .goal-icon {
        width: 50px;
        height: 50px;
        border-radius: 0.75rem;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.5rem;
        flex-shrink: 0;
    }
    
    .goal-info {
        flex: 1;
    }
    
    .goal-info h4 {
        margin-bottom: 0.25rem;
        color: var(--text-primary);
    }
    
    .goal-notes {
        font-size: 0.875rem;
        color: var(--text-secondary);
    }
    
    .goal-amounts {
        text-align: right;
        flex-shrink: 0;
    }
    
    .goal-current {
        font-size: 1.25rem;
        font-weight: 700;
        color: var(--text-primary);
    }
    
    .goal-target {
        font-size: 0.875rem;
        color: var(--text-secondary);
    }
    
    .goal-progress {
        margin-bottom: 1.5rem;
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
    
    .progress-active {
        background: linear-gradient(90deg, var(--primary-color), var(--primary-dark));
    }
    
    .progress-completed {
        background: var(--secondary-color);
    }
    
    .progress-overdue {
        background: var(--danger-color);
    }
    
    .progress-text {
        display: flex;
        justify-content: space-between;
        font-size: 0.875rem;
        color: var(--text-secondary);
    }
    
    .goal-actions {
        display: flex;
        gap: 0.5rem;
        flex-wrap: wrap;
    }
    
    .btn-small {
        padding: 0.5rem 1rem;
        font-size: 0.875rem;
    }
    
    .color-options {
        display: flex;
        gap: 1rem;
        flex-wrap: wrap;
    }
    
    .color-option {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        cursor: pointer;
    }
    
    .color-dot {
        width: 24px;
        height: 24px;
        border-radius: 50%;
        border: 2px solid transparent;
        transition: transform 0.2s;
    }
    
    .color-option input:checked + .color-dot {
        transform: scale(1.2);
        border-color: var(--text-primary);
    }
    
    .goal-preview {
        background: var(--bg-tertiary);
        padding: 1rem;
        border-radius: 0.75rem;
        margin-bottom: 1.5rem;
    }
    
    .goal-preview-header {
        display: flex;
        align-items: center;
        gap: 1rem;
    }
    
    .goal-icon-small {
        width: 40px;
        height: 40px;
        border-radius: 0.5rem;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.25rem;
    }
    
    .goal-preview-header h4 {
        margin-bottom: 0.25rem;
        color: var(--text-primary);
    }
    
    .goal-preview-header p {
        font-size: 0.875rem;
        color: var(--text-secondary);
    }
`;

// Add styles to document
const goalsStyleSheet = document.createElement('style');
goalsStyleSheet.textContent = goalsStyles;
document.head.appendChild(goalsStyleSheet);