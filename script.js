const taskForm = document.querySelector("#task-form");
const taskName = document.querySelector("#task-name");
const taskDate = document.querySelector("#task-date");
const taskPriority = document.querySelector("#task-priority");

const columns = document.querySelectorAll(".column");

let tasks = [];

try {
    const savedTasks = JSON.parse(localStorage.getItem("myKanbanTasks"));
    tasks = Array.isArray(savedTasks) ? savedTasks : [];
} catch (error) {
    tasks = [];
}

// Make older task statuses compatible
tasks = tasks.map(task => {
    let status = task.status || "todo";

    if (status === "in-progress" || status === "in progress") {
        status = "inprogress";
    }

    if (!["todo", "inprogress", "done"].includes(status)) {
        status = "todo";
    }

    return {
        id: task.id || String(Date.now() + Math.random()),
        name: task.name || "",
        priority: task.priority || "low",
        due: task.due || "",
        status: status
    };
});

function saveTasks() {
    localStorage.setItem("myKanbanTasks", JSON.stringify(tasks));
}

function getTodayDate() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function formatDate(date) {
    if (!date) return "No due date";

    return date.split("-").reverse().join("-");
}

// Add a new task
taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = taskName.value.trim();

    if (!name) return;

    const newTask = {
        id: String(Date.now()) + Math.random(),
        name: name,
        priority: taskPriority.value,
        due: taskDate.value,
        status: "todo"
    };

    tasks.push(newTask);

    saveTasks();
    renderTasks();

    taskForm.reset();
});

// Create a task card
function createCard(task) {
    const card = document.createElement("div");
    card.className = "task-card";
    card.draggable = true;
    card.dataset.id = task.id;

    // Highlight overdue tasks
    if (
        task.due &&
        task.due < getTodayDate() &&
        task.status !== "done"
    ) {
        card.classList.add("overdue");
    }

    const heading = document.createElement("h3");
    heading.textContent = task.name;

    const priority = document.createElement("span");
    priority.className = `priority priority-${task.priority}`;
    priority.textContent =
        task.priority.charAt(0).toUpperCase() +
        task.priority.slice(1) + " Priority";

    const date = document.createElement("p");
    date.className = "due-date";
    date.textContent = "Due: " + formatDate(task.due);

    const actions = document.createElement("div");
    actions.className = "task-actions";

    // Edit button
    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.textContent = "Edit";
    editButton.className = "edit-task";

    editButton.addEventListener("click", function() {
        const newName = prompt("Edit your task:", task.name);

        if (newName === null) return;

        if (newName.trim() === "") {
            alert("Task name cannot be empty.");
            return;
        }

        task.name = newName.trim();

        saveTasks();
        renderTasks();
    });

    // Delete button
    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";
    deleteButton.className = "delete-task";

    deleteButton.addEventListener("click", function() {
        if (confirm("Are you sure you want to delete this task?")) {
            tasks = tasks.filter(item => item.id !== task.id);

            saveTasks();
            renderTasks();
        }
    });

    actions.appendChild(editButton);
    actions.appendChild(deleteButton);

    card.appendChild(heading);
    card.appendChild(priority);
    card.appendChild(date);
    card.appendChild(actions);

    // Drag task
    card.addEventListener("dragstart", function(event) {
        event.dataTransfer.setData("text/plain", task.id);
    });

    return card;
}

// Display all tasks
function renderTasks() {
    columns.forEach(column => {
        const taskList = column.querySelector(".task-list");
        const count = column.querySelector(".count");

        taskList.innerHTML = "";

        const status = column.dataset.status;

        const columnTasks = tasks.filter(
            task => task.status === status
        );

        columnTasks.forEach(task => {
            taskList.appendChild(createCard(task));
        });

        count.textContent = columnTasks.length;
    });
}

// Drag and drop between columns
columns.forEach(column => {
    column.addEventListener("dragover", function(event) {
        event.preventDefault();
    });

    column.addEventListener("drop", function(event) {
        event.preventDefault();

        const taskId = event.dataTransfer.getData("text/plain");

        const task = tasks.find(item => item.id === taskId);

        if (!task) return;

        task.status = column.dataset.status;

        saveTasks();
        renderTasks();
    });
});

// Show saved tasks when the website opens
renderTasks();