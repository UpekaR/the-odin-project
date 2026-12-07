
import taskManager from "./taskManager.js";

import {
    filterByView,
    searchTasks,
    filterByPriority,
    sortTasks
} from "./filters.js";

import {
    formatDate,
    formatDuration,
    getGreeting,
    isOverdue
} from "./utils.js";

let currentView = "all";
let editingTaskId = null;
let editingProjectId = null;

const expandedTasks = new Set();

const viewNames = {
    all: "All Tasks",
    inbox: "Inbox",
    today: "Today",
    upcoming: "Upcoming",
    overdue: "Overdue",
    "quick-wins": "Quick Wins",
    "brain-dump": "Brain Dump",
    completed: "Completed"
};

function getElement(id) {
    return document.getElementById(id);
}

function createElement(tag, className, text) {
    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (text !== undefined) {
        element.textContent = text;
    }

    return element;
}

function createButton(text, className, label, action) {
    const button = createElement("button", className, text);

    button.type = "button";
    button.setAttribute("aria-label", label);
    button.title = label;
    button.addEventListener("click", action);

    return button;
}

// Dashboard

function renderStatistics() {
    const stats = taskManager.getStatistics();

    getElement("total-tasks").textContent = stats.total;
    getElement("completed-tasks").textContent = stats.completed;
    getElement("pending-tasks").textContent = stats.pending;
    getElement("progress-value").textContent = `${stats.progress}%`;
    getElement("progress-bar").style.width = `${stats.progress}%`;
}

function renderGreeting() {
    getElement("greeting").textContent = `${getGreeting()}.`;

    getElement("current-date").textContent =
        new Date().toLocaleDateString("en-GB", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });
}

// Navigation

function changeView(view) {
    currentView = view;

    getElement("search-input").value = "";
    getElement("priority-filter").value = "all";

    render();
}

function renderNavigation() {
    const tasks = taskManager.getAllTodos();

    document.querySelectorAll("[data-view]").forEach(button => {
        const view = button.dataset.view;

        button.classList.toggle(
            "active",
            view === currentView
        );

        const count = Object.hasOwn(viewNames, view)
            ? filterByView(tasks, view).length
            : tasks.filter(item => item.projectId === view).length;

        let counter = button.querySelector(".nav-count");

        if (!counter) {
            counter = document.createElement("span");
            counter.className = "nav-count";
            button.appendChild(counter);
        }

        counter.textContent = count;

        counter.classList.toggle(
            "overdue-count",
            view === "overdue" && count > 0
        );
    });
}

// Project Management

function renderProjects() {
    const container = getElement("project-list");

    container.replaceChildren();

    taskManager.getProjects().forEach(project => {
        if (project.id === "inbox") return;

        const row = createElement("div", "project-item");

        const button = createElement("button", "nav-btn");

        button.dataset.view = project.id;

        const dot = createElement("span", "project-dot");
        dot.style.backgroundColor = project.color;

        const name = createElement(
            "span",
            "project-name",
            project.name
        );

        button.append(dot, name);

        button.addEventListener("click", () => {
            changeView(project.id);
        });

        const editButton = createButton(
            "✎",
            "icon-btn project-edit-btn",
            `Edit ${project.name}`,
            () => openProjectDialog(project.id)
        );

        const deleteButton = createButton(
            "×",
            "icon-btn danger-btn",
            `Delete ${project.name}`,
            () => {
                const confirmed = confirm(
                    `Delete "${project.name}"? Its tasks will be moved to Inbox.`
                );

                if (!confirmed) return;

                taskManager.deleteProject(project.id);

                if (currentView === project.id) {
                    currentView = "inbox";
                }

                render();
            }
        );

        row.append(button, editButton, deleteButton);

        container.appendChild(row);
    });
}

// Task Rendering

function renderTasks() {
    const container = getElement("task-list");

    let tasks = taskManager.getAllTodos();

    tasks = Object.hasOwn(viewNames, currentView)
        ? filterByView(tasks, currentView)
        : tasks.filter(item => item.projectId === currentView);

    tasks = searchTasks(
        tasks,
        getElement("search-input").value
    );

    tasks = filterByPriority(
        tasks,
        getElement("priority-filter").value
    );

    tasks = sortTasks(
        tasks,
        getElement("sort-filter").value
    );

    const project = taskManager.getProject(currentView);

    getElement("view-title").textContent =
        viewNames[currentView] || project?.name || "Tasks";

    getElement("task-count").textContent =
        `${tasks.length} ${tasks.length === 1 ? "task" : "tasks"}`;

    container.replaceChildren();

    if (tasks.length === 0) {
        renderEmptyState(container);
        return;
    }

    tasks.forEach(item => {
        container.appendChild(createTaskCard(item));
    });
}

function createTaskCard(item) {
    const { todo, projectName } = item;

    const card = createElement(
        "article",
        `task-card priority-${todo.priority}`
    );

    if (todo.completed) {
        card.classList.add("completed");
    }

    const main = createElement("div", "task-main");

    const check = createButton(
        todo.completed ? "✓" : "",
        `task-check ${todo.completed ? "checked" : ""}`,
        todo.completed ? "Mark incomplete" : "Mark complete",
        () => {
            taskManager.toggleTodo(todo.id);
            render();
        }
    );

    check.setAttribute("aria-pressed", String(todo.completed));

    const info = createElement("div", "task-info");

    const title = createElement(
        "h3",
        "task-title",
        todo.title
    );

    info.appendChild(title);

    if (todo.description) {
        info.appendChild(
            createElement(
                "p",
                "task-description",
                todo.description
            )
        );
    }

    const meta = createElement("div", "task-meta");

    const project = createElement(
        "span",
        "",
        `▤ ${projectName}`
    );

    const deadline = createElement(
        "span",
        "",
        `◷ ${formatDate(todo.dueDate)}`
    );

    if (!todo.completed && isOverdue(todo.dueDate)) {
        deadline.classList.add("overdue-text");
    }

    const duration = createElement(
        "span",
        "",
        formatDuration(todo.estimatedTime)
    );

    const priority = createElement(
        "span",
        `priority-label ${todo.priority}`,
        `⚑ ${todo.priority}`
    );

    meta.append(project, deadline, duration, priority);

    if (todo.checklist.length > 0) {
        meta.appendChild(
            createElement(
                "span",
                "",
                `✓ ${todo.checklist.filter(item => item.completed).length}/${todo.checklist.length}`
            )
        );
    }

    info.appendChild(meta);

    const actions = createElement("div", "task-actions");

    const expandButton = createButton(
        expandedTasks.has(todo.id) ? "⌃" : "⌄",
        "icon-btn",
        "Toggle task details",
        () => {
            if (expandedTasks.has(todo.id)) {
                expandedTasks.delete(todo.id);
            } else {
                expandedTasks.add(todo.id);
            }

            renderTasks();
        }
    );

    expandButton.setAttribute(
        "aria-expanded",
        String(expandedTasks.has(todo.id))
    );

    const editButton = createButton(
        "✎",
        "icon-btn",
        "Edit task",
        () => openTaskDialog(todo.id)
    );

    const deleteButton = createButton(
        "×",
        "icon-btn danger-btn",
        "Delete task",
        () => {
            if (!confirm(`Delete "${todo.title}"?`)) return;

            taskManager.deleteTodo(todo.id);
            expandedTasks.delete(todo.id);

            render();
        }
    );

    actions.append(
        expandButton,
        editButton,
        deleteButton
    );

    main.append(check, info, actions);
    card.appendChild(main);

    if (expandedTasks.has(todo.id)) {
        card.appendChild(createTaskDetails(todo));
    }

    return card;
}

// Task Details and Subtasks

function createTaskDetails(todo) {
    const details = createElement("div", "task-details");

    if (todo.notes) {
        details.appendChild(
            createElement("p", "", `Notes: ${todo.notes}`)
        );
    }

    const heading = createElement(
        "h4",
        "subtask-heading",
        `Break It Down · ${todo.getProgress()}%`
    );

    details.appendChild(heading);

    todo.checklist.forEach(subtask => {
        const row = createElement(
            "div",
            `subtask-item ${subtask.completed ? "done" : ""}`
        );

        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";
        checkbox.checked = subtask.completed;

        checkbox.setAttribute(
            "aria-label",
            subtask.title
        );

        checkbox.addEventListener("change", () => {
            taskManager.toggleSubtask(todo.id, subtask.id);
            render();
        });

        const title = createElement(
            "span",
            "",
            subtask.title
        );

        const remove = createButton(
            "×",
            "icon-btn danger-btn",
            "Remove subtask",
            () => {
                taskManager.deleteSubtask(
                    todo.id,
                    subtask.id
                );

                render();
            }
        );

        row.append(checkbox, title, remove);

        details.appendChild(row);
    });

    const form = createElement("form", "subtask-form");

    const input = document.createElement("input");

    input.type = "text";
    input.placeholder = "Add a smaller step...";
    input.required = true;
    input.maxLength = 150;
    input.setAttribute("aria-label", "New subtask");

    const button = createElement(
        "button",
        "secondary-btn",
        "Add"
    );

    button.type = "submit";

    form.append(input, button);

    form.addEventListener("submit", event => {
        event.preventDefault();

        if (!input.value.trim()) return;

        taskManager.addSubtask(todo.id, input.value);

        render();
    });

    details.appendChild(form);

    return details;
}

// Empty State

function renderEmptyState(container) {
    const empty = createElement("div", "empty-state");

    empty.append(
        createElement("div", "empty-icon", "☾"),
        createElement("h3", "", "Nothing here yet."),
        createElement(
            "p",
            "",
            "A little breathing room. Add a task or enjoy the calm."
        )
    );

    container.appendChild(empty);
}

// Task Dialog

function populateProjectOptions() {
    const select = getElement("task-project");

    select.replaceChildren();

    taskManager.getProjects().forEach(project => {
        const option = document.createElement("option");

        option.value = project.id;
        option.textContent = project.name;

        select.appendChild(option);
    });
}

function openTaskDialog(todoId = null) {
    editingTaskId = todoId;

    getElement("task-form").reset();

    populateProjectOptions();

    getElement("task-dialog-title").textContent =
        todoId ? "Edit Task" : "New Task";

    getElement("task-project").value =
        taskManager.getProject(currentView)
            ? currentView
            : "inbox";

    if (currentView === "today") {
        const now = new Date();

        const localDate = new Date(
            now.getTime() - now.getTimezoneOffset() * 60000
        );

        getElement("task-date").value =
            localDate.toISOString().slice(0, 10);
    }

    if (todoId) {
        const result = taskManager.findTodo(todoId);

        if (!result) return;

        const { todo, projectId } = result;

        getElement("task-title").value = todo.title;
        getElement("task-description").value = todo.description;
        getElement("task-date").value = todo.dueDate;
        getElement("task-priority").value = todo.priority;
        getElement("task-project").value = projectId;
        getElement("task-duration").value = todo.estimatedTime;
        getElement("task-notes").value = todo.notes;
    }

    getElement("task-dialog").showModal();
}

function handleTaskSubmit(event) {
    event.preventDefault();

    const data = {
        title: getElement("task-title").value.trim(),
        description: getElement("task-description").value.trim(),
        dueDate: getElement("task-date").value,
        priority: getElement("task-priority").value,
        estimatedTime: Number(getElement("task-duration").value) || 0,
        notes: getElement("task-notes").value.trim()
    };

    const projectId = getElement("task-project").value;

    if (!data.title) return;

    if (editingTaskId) {
        taskManager.updateTodo(editingTaskId, data);

        taskManager.moveTodo(editingTaskId, projectId);
    } else {
        taskManager.addTodo(data, projectId);
    }

    getElement("task-dialog").close();

    editingTaskId = null;

    render();
}

// Project Dialog

function openProjectDialog(id = null) {
    const project = id
        ? taskManager.getProject(id)
        : null;

    if (id && (!project || id === "inbox")) return;

    editingProjectId = id;

    getElement("project-form").reset();

    const dialog = getElement("project-dialog");

    dialog.querySelector("h2").textContent =
        id ? "Edit Project" : "New Project";

    dialog.querySelector('[type="submit"]').textContent =
        id ? "Save Changes" : "Create Project";

    getElement("project-name").value =
        project?.name || "";

    getElement("project-color").value =
        project?.color || "#8b5cf6";

    dialog.showModal();
}

function handleProjectSubmit(event) {
    event.preventDefault();

    const name = getElement("project-name").value.trim();
    const color = getElement("project-color").value;

    if (!name) return;

    if (editingProjectId) {
        if (!taskManager.updateProject(
            editingProjectId,
            name,
            color
        )) return;

        editingProjectId = null;

        getElement("project-dialog").close();

        render();

    } else {
        const project = taskManager.addProject(name, color);

        if (!project) return;

        getElement("project-dialog").close();

        changeView(project.id);
    }
}

// Daily Motivation and Data Backup

const DATA_KEY = "midnight-focus-data";
const SESSION_KEY = "midnight-focus-sessions";

const quotes = [
    "Progress over perfection.",
    "Small steps still move you forward.",
    "Done is better than endlessly planned.",
    "Your future self is cheering for you.",
    "Rest is part of progress.",
    "One thing at a time is enough.",
    "Make room for what matters."
];

// Export Backup

function exportBackup() {
    try {
        const backup = {
            app: "Midnight Focus",
            version: 1,
            exportedAt: new Date().toISOString(),
            projects: JSON.parse(
                JSON.stringify(taskManager.getProjects())
            ),
            sessions: JSON.parse(
                localStorage.getItem(SESSION_KEY) || "[]"
            )
        };

        const url = URL.createObjectURL(
            new Blob(
                [JSON.stringify(backup, null, 2)],
                { type: "application/json" }
            )
        );

        const link = document.createElement("a");

        link.href = url;

        link.download =
            `midnight-focus-${new Date().toISOString().slice(0, 10)}.json`;

        document.body.appendChild(link);

        link.click();

        link.remove();

        setTimeout(() => URL.revokeObjectURL(url), 1000);

    } catch (error) {
        alert("Could not export your backup.");

        console.error(error);
    }
}

// Backup Validation

function validBackup(data) {
    const string = value => typeof value === "string";

    const id = value =>
        string(value) && value.length > 0;

    const unique = values =>
        new Set(values).size === values.length;

    const date = value =>
        string(value) && Number.isFinite(Date.parse(value));

    const optionalDate = value =>
        value == null || value === "" || date(value);

    if (
        !data ||
        data.app !== "Midnight Focus" ||
        data.version !== 1 ||
        !Array.isArray(data.projects) ||
        !Array.isArray(data.sessions)
    ) return false;

    if (!data.projects.every(p =>
        p &&
        id(p.id) &&
        string(p.name) &&
        p.name.trim() &&
        /^#[0-9a-f]{6}$/i.test(p.color) &&
        Array.isArray(p.todos)
    )) return false;

    if (
        !unique(data.projects.map(p => p.id)) ||
        !data.projects.some(p => p.id === "inbox")
    ) return false;

    const todos = data.projects.flatMap(p => p.todos);

    if (!todos.every(t =>
        t &&
        id(t.id) &&
        string(t.title) &&
        t.title.trim() &&
        string(t.description) &&
        string(t.notes) &&
        optionalDate(t.dueDate) &&
        ["low", "medium", "high", "urgent"].includes(t.priority) &&
        Number.isFinite(t.estimatedTime) &&
        t.estimatedTime >= 0 &&
        typeof t.completed === "boolean" &&
        date(t.createdAt) &&
        optionalDate(t.completedAt) &&
        Array.isArray(t.checklist) &&
        t.checklist.every(c =>
            c &&
            id(c.id) &&
            string(c.title) &&
            typeof c.completed === "boolean"
        ) &&
        unique(t.checklist.map(c => c.id))
    )) return false;

    return unique(todos.map(t => t.id)) &&
        data.sessions.every(s =>
            s &&
            id(s.id) &&
            (s.taskId == null || string(s.taskId)) &&
            string(s.taskTitle) &&
            Number.isFinite(s.duration) &&
            s.duration > 0 &&
            date(s.completedAt)
        );
}

// Restore Backup

async function importBackup(file) {
    if (!file) return;

    try {
        const data = JSON.parse(await file.text());

        if (!validBackup(data)) {
            throw new Error("Invalid backup format");
        }

        const confirmed = confirm(
            "Restore this backup? Current tasks, projects and focus history will be replaced. Any running timer will stop. Export your current data first if needed."
        );

        if (!confirmed) return;

        const previousData =
            localStorage.getItem(DATA_KEY);

        const previousSessions =
            localStorage.getItem(SESSION_KEY);

        try {
            localStorage.setItem(
                DATA_KEY,
                JSON.stringify(data.projects)
            );

            localStorage.setItem(
                SESSION_KEY,
                JSON.stringify(data.sessions)
            );

        } catch (error) {
            if (previousData === null) {
                localStorage.removeItem(DATA_KEY);
            } else {
                localStorage.setItem(
                    DATA_KEY,
                    previousData
                );
            }

            if (previousSessions === null) {
                localStorage.removeItem(SESSION_KEY);
            } else {
                localStorage.setItem(
                    SESSION_KEY,
                    previousSessions
                );
            }

            throw error;
        }

        location.reload();

    } catch (error) {
        alert(
            "Could not restore the backup. Check that it is a valid Midnight Focus JSON file."
        );

        console.error(error);
    }
}

// Additional Interface Features

function initializeExtras() {
    const footer = document.querySelector(".sidebar-footer");

    const quote = footer.querySelector("p");

    let index = Math.floor(
        Math.random() * quotes.length
    );

    function rotateQuote() {
        quote.textContent = `✦ ${quotes[index]}`;

        index = (index + 1) % quotes.length;
    }

    rotateQuote();

    setInterval(rotateQuote, 30000);

    // Backup Controls

    const tools = createElement("div", "backup-tools");

    tools.appendChild(
        createElement("p", "section-label", "YOUR DATA")
    );

    const input = document.createElement("input");

    input.type = "file";
    input.accept = ".json,application/json";
    input.hidden = true;

    input.addEventListener("change", async () => {
        await importBackup(input.files[0]);

        input.value = "";
    });

    tools.append(
        createButton(
            "↓ Export Backup",
            "secondary-btn",
            "Export backup",
            exportBackup
        ),

        createButton(
            "↑ Restore Backup",
            "secondary-btn",
            "Restore backup",
            () => input.click()
        ),

        input
    );

    footer.before(tools);

    // Additional Styling

    const style = document.createElement("style");

    style.textContent = `
        .project-item {
            display: flex;
            align-items: center;
            gap: 4px;
            min-width: 0;
        }

        .project-item .nav-btn {
            flex: 1;
            min-width: 0;
        }

        .project-name {
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }

        .project-dot {
            flex-shrink: 0;
        }

        .project-item > .icon-btn {
            flex-shrink: 0;
            width: 24px;
            padding: 0;
        }

        .project-edit-btn:hover {
            color: #c4b5fd;
            background: rgba(139, 92, 246, 0.15);
        }

        .backup-tools {
            display: grid;
            gap: 8px;
            margin: 16px 0;
        }

        .backup-tools .secondary-btn {
            width: 100%;
            text-align: left;
            font-size: 12px;
        }

        .nav-count {
            background: #252535;
            color: #c4b5fd;
        }

        .nav-count.overdue-count {
            color: #f87171;
        }
    `;

    document.head.appendChild(style);
}

// Event Listeners

function bindEvents() {
    getElement("workspace-nav").addEventListener(
        "click",
        event => {
            const button = event.target.closest("[data-view]");

            if (button) {
                changeView(button.dataset.view);
            }
        }
    );

    getElement("add-task-btn").addEventListener(
        "click",
        () => openTaskDialog()
    );

    getElement("quick-add-btn").addEventListener(
        "click",
        () => openTaskDialog()
    );

    getElement("add-project-btn").addEventListener(
        "click",
        () => openProjectDialog()
    );

    getElement("task-form").addEventListener(
        "submit",
        handleTaskSubmit
    );

    getElement("project-form").addEventListener(
        "submit",
        handleProjectSubmit
    );

    getElement("search-input").addEventListener(
        "input",
        renderTasks
    );

    getElement("priority-filter").addEventListener(
        "change",
        renderTasks
    );

    getElement("sort-filter").addEventListener(
        "change",
        renderTasks
    );

    document.querySelectorAll(".close-dialog").forEach(button => {
        button.addEventListener("click", () => {
            button.closest("dialog").close();
        });
    });
}

// Main Rendering

function render() {
    renderGreeting();
    renderStatistics();
    renderProjects();
    renderNavigation();
    renderTasks();
}

// Initialize Application

export function initializeUI() {
    bindEvents();
    initializeExtras();
    render();
}
