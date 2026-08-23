document.addEventListener("DOMContentLoaded", () => {
    const todoForm = document.getElementById("todoForm");
    const taskInput = document.getElementById("task");
    const taskList = document.getElementById("list");
    const emptyMessage = document.getElementById("emptyMessage");
    const taskCount = document.getElementById("taskCount");
    const errorMessage = document.querySelector(".error-message");

    // FIX: Load tasks from localStorage
    loadTasksFromStorage();

    // FIX: Update task count on load
    updateTaskCount();

    // Add task via form submit (handles both click and Enter key)
    todoForm.addEventListener("submit", (e) => {
        e.preventDefault();
        
        // FIX: Clear previous error
        clearError();
        
        const taskText = taskInput.value.trim();

        // FIX: Enhanced validation
        if (taskText === "") {
            showError("Please enter a task");
            taskInput.classList.add("error");
            taskInput.focus();
            return;
        }

        // FIX: Check for duplicate tasks
        if (isDuplicateTask(taskText)) {
            showError("Task already exists!");
            taskInput.classList.add("error");
            taskInput.select();
            return;
        }

        // FIX: Check length
        if (taskText.length > 200) {
            showError("Task must be 200 characters or less");
            taskInput.classList.add("error");
            return;
        }

        createTaskElement(taskText);
        saveTaskToStorage(taskText);
        
        taskInput.value = "";
        taskInput.focus();
        updateEmptyMessage();
        updateTaskCount();
        
        // FIX: Show success feedback
        showSuccessFeedback();
    });

    // FIX: Clear error when user types
    taskInput.addEventListener("input", () => {
        if (taskInput.classList.contains("error")) {
            taskInput.classList.remove("error");
            clearError();
        }
    });

    // Handle list actions (Delete & Complete toggle) via event delegation
    taskList.addEventListener("click", (e) => {
        if (e.target.classList.contains("delete-btn")) {
            // FIX: Add animation before removal
            const taskElement = e.target.closest("li");
            const taskText = taskElement.querySelector("span").textContent;
            
            if (confirm(`Delete task: "${taskText}"?`)) {
                taskElement.classList.add("removing");
                
                // Wait for animation to complete
                setTimeout(() => {
                    taskElement.remove();
                    removeTaskFromStorage(taskText);
                    updateEmptyMessage();
                    updateTaskCount();
                }, 300);
            }
        } else if (e.target.tagName === "SPAN" || e.target.tagName === "LI") {
            // FIX: Allow clicking anywhere on task to toggle
            const li = e.target.closest("li");
            li.classList.toggle("completed");
            
            // FIX: Update completion status in storage
            updateTaskCompletion(li);
        }
    });

    // FIX: Add keyboard shortcut (Ctrl+Enter to add task)
    taskInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
            todoForm.dispatchEvent(new Event("submit"));
        }
    });

    // Create modern, safe DOM elements
    function createTaskElement(text, completed = false) {
        const li = document.createElement("li");
        li.className = completed ? "completed" : "";

        const span = document.createElement("span");
        span.textContent = text;
        span.title = "Click to toggle completion";

        const deleteBtn = document.createElement("button");
        deleteBtn.className = "delete-btn";
        deleteBtn.type = "button";
        deleteBtn.textContent = "Delete";
        deleteBtn.setAttribute("aria-label", `Delete task: ${text}`);
        deleteBtn.title = "Delete this task";

        li.appendChild(span);
        li.appendChild(deleteBtn);
        taskList.appendChild(li);
    }

    // FIX: Save task to localStorage
    function saveTaskToStorage(text) {
        const tasks = getTasksFromStorage();
        tasks.push({ text, completed: false, createdAt: new Date().toISOString() });
        localStorage.setItem("tasks", JSON.stringify(tasks));
    }

    // FIX: Remove task from localStorage
    function removeTaskFromStorage(text) {
        let tasks = getTasksFromStorage();
        tasks = tasks.filter(task => task.text !== text);
        localStorage.setItem("tasks", JSON.stringify(tasks));
    }

    // FIX: Get tasks from localStorage
    function getTasksFromStorage() {
        try {
            return JSON.parse(localStorage.getItem("tasks")) || [];
        } catch (error) {
            console.error("Error reading from localStorage:", error);
            return [];
        }
    }

    // FIX: Load tasks from localStorage
    function loadTasksFromStorage() {
        const tasks = getTasksFromStorage();
        tasks.forEach(task => {
            createTaskElement(task.text, task.completed);
        });
        updateEmptyMessage();
    }

    // FIX: Update task completion status in storage
    function updateTaskCompletion(taskElement) {
        const taskText = taskElement.querySelector("span").textContent;
        const isCompleted = taskElement.classList.contains("completed");
        const tasks = getTasksFromStorage();
        
        const updatedTasks = tasks.map(task => {
            if (task.text === taskText) {
                return { ...task, completed: isCompleted };
            }
            return task;
        });
        
        localStorage.setItem("tasks", JSON.stringify(updatedTasks));
    }

    // FIX: Check for duplicate tasks
    function isDuplicateTask(text) {
        const tasks = getTasksFromStorage();
        return tasks.some(task => task.text.toLowerCase() === text.toLowerCase());
    }

    // Toggle empty state message
    function updateEmptyMessage() {
        emptyMessage.style.display = taskList.children.length === 0 ? "block" : "none";
    }

    // FIX: Update task count
    function updateTaskCount() {
        const totalTasks = taskList.children.length;
        const completedTasks = document.querySelectorAll(".todo-list li.completed").length;
        
        if (totalTasks === 0) {
            taskCount.textContent = "0 tasks";
        } else if (totalTasks === 1) {
            taskCount.textContent = `1 task (${completedTasks} completed)`;
        } else {
            taskCount.textContent = `${totalTasks} tasks (${completedTasks} completed)`;
        }
    }

    // FIX: Show error message
    function showError(message) {
        errorMessage.textContent = message;
        errorMessage.classList.add("show");
    }

    // FIX: Clear error message
    function clearError() {
        errorMessage.textContent = "";
        errorMessage.classList.remove("show");
    }

    // FIX: Show success feedback
    function showSuccessFeedback() {
        const button = todoForm.querySelector("button");
        const originalText = button.textContent;
        button.textContent = "✓ Added!";
        button.style.backgroundColor = "#4CAF50";
        
        setTimeout(() => {
            button.textContent = originalText;
            button.style.backgroundColor = "";
        }, 1000);
    }

    // Initialize empty state
    updateEmptyMessage();
});