document.addEventListener('DOMContentLoaded', () => {
    const taskInput = document.getElementById('taskInput');
    const addBtn = document.getElementById('addBtn');
    const taskList = document.getElementById('taskList');
    const taskCount = document.getElementById('taskCount');
    const clearCompletedBtn = document.getElementById('clearCompletedBtn');

    let tasks = JSON.parse(localStorage.getItem('aurora_tasks')) || [];

    // Initialize
    renderTasks();
    updateStats();

    // Event Listeners
    addBtn.addEventListener('click', addTask);
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTask();
    });
    
    clearCompletedBtn.addEventListener('click', clearCompleted);

    function saveTasks() {
        localStorage.setItem('aurora_tasks', JSON.stringify(tasks));
        updateStats();
    }

    function addTask() {
        const text = taskInput.value.trim();
        if (!text) return;

        const newTask = {
            id: Date.now().toString(),
            text: text,
            completed: false
        };

        tasks.push(newTask);
        saveTasks();
        
        // Render efficiently instead of full re-render
        renderTaskElement(newTask);
        
        taskInput.value = '';
        taskInput.focus();
        
        checkEmptyState();
    }

    function toggleTask(id) {
        const taskIndex = tasks.findIndex(t => t.id === id);
        if (taskIndex > -1) {
            tasks[taskIndex].completed = !tasks[taskIndex].completed;
            saveTasks();
            
            const taskEl = document.getElementById(`task-${id}`);
            if (taskEl) {
                if (tasks[taskIndex].completed) {
                    taskEl.classList.add('completed');
                } else {
                    taskEl.classList.remove('completed');
                }
            }
        }
    }

    function deleteTask(id) {
        const taskEl = document.getElementById(`task-${id}`);
        if (taskEl) {
            // Animate out
            taskEl.classList.add('removing');
            
            setTimeout(() => {
                tasks = tasks.filter(t => t.id !== id);
                saveTasks();
                taskEl.remove();
                checkEmptyState();
            }, 300); // Matches CSS animation duration
        }
    }

    function clearCompleted() {
        const completedTasks = tasks.filter(t => t.completed);
        
        if(completedTasks.length === 0) return;

        completedTasks.forEach(task => {
            const taskEl = document.getElementById(`task-${task.id}`);
            if(taskEl) {
                taskEl.classList.add('removing');
            }
        });

        setTimeout(() => {
            tasks = tasks.filter(t => !t.completed);
            saveTasks();
            renderTasks(); // Full re-render after bulk clear is cleaner
        }, 300);
    }

    function renderTaskElement(task) {
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''}`;
        li.id = `task-${task.id}`;

        li.innerHTML = `
            <label class="checkbox-container">
                <input type="checkbox" ${task.completed ? 'checked' : ''}>
                <div class="checkmark">
                    <i class='bx bx-check'></i>
                </div>
            </label>
            <span class="task-text">${escapeHTML(task.text)}</span>
            <button class="delete-btn" aria-label="Delete task">
                <i class='bx bx-trash'></i>
            </button>
        `;

        // Event listeners for individual items
        const checkbox = li.querySelector('input[type="checkbox"]');
        checkbox.addEventListener('change', () => toggleTask(task.id));

        const deleteBtn = li.querySelector('.delete-btn');
        deleteBtn.addEventListener('click', () => deleteTask(task.id));

        // Prepend to list (newest first optionally, but let's just append)
        taskList.appendChild(li);
        
        // Scroll to bottom if needed
        taskList.scrollTop = taskList.scrollHeight;
    }

    function renderTasks() {
        taskList.innerHTML = '';
        
        if (tasks.length === 0) {
            checkEmptyState();
            return;
        }

        tasks.forEach(task => renderTaskElement(task));
    }

    function checkEmptyState() {
        if (tasks.length === 0) {
            taskList.innerHTML = `
                <div class="empty-state">
                    <i class='bx bx-notepad' ></i>
                    <p>No tasks yet. Add one above!</p>
                </div>
            `;
        } else {
            const emptyEl = taskList.querySelector('.empty-state');
            if (emptyEl) {
                emptyEl.remove();
            }
        }
    }

    function updateStats() {
        const activeCount = tasks.filter(t => !t.completed).length;
        taskCount.textContent = `${activeCount} task${activeCount !== 1 ? 's' : ''} left`;
        
        const hasCompleted = tasks.some(t => t.completed);
        clearCompletedBtn.style.opacity = hasCompleted ? '1' : '0.5';
        clearCompletedBtn.style.pointerEvents = hasCompleted ? 'auto' : 'none';
    }

    // Helper to prevent XSS
    function escapeHTML(str) {
        if (typeof str !== 'string') return str;
        const p = document.createElement('p');
        p.appendChild(document.createTextNode(str));
        return p.innerHTML;
    }
});
