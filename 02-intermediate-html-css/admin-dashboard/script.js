// ========================================
// LIFEOS — PERSONAL WORKSPACE
// ========================================


// Default life areas

const defaultCategories = [
    {
        id: "thesis",
        name: "Bachelor's Thesis",
        description: "Research, experiments and academic writing.",
        color: "#8B5CF6",
        icon: "graduation-cap"
    },
    {
        id: "odin",
        name: "The Odin Project",
        description: "My full-stack web development journey.",
        color: "#3B82F6",
        icon: "code"
    },
    {
        id: "wordpress",
        name: "WordPress",
        description: "Open-source contributions, community involvement and WordPress development.",
        color: "#21759B",
        icon: "globe"
    },
    {
        id: "certificates",
        name: "Certificate Courses",
        description: "Professional development and continuous learning.",
        color: "#D97706",
        icon: "award"
    },
    {
        id: "languages",
        name: "Language Learning",
        description: "Learning languages, one conversation at a time.",
        color: "#DB2777",
        icon: "languages"
    },
    {
        id: "finance",
        name: "Financial Goals",
        description: "Budgeting, saving and building financial independence.",
        color: "#16A34A",
        icon: "wallet"
    },
    {
        id: "wellness",
        name: "Personal Wellness",
        description: "Fitness, nutrition, rest and healthy habits.",
        color: "#0D9488",
        icon: "heart-pulse"
    },
    {
        id: "travel",
        name: "Travel & Adventures",
        description: "Exploring new places and making memories.",
        color: "#EA580C",
        icon: "plane"
    },
    {
        id: "work",
        name: "Work & Commitments",
        description: "Working hours, responsibilities and commitments.",
        color: "#64748B",
        icon: "briefcase"
    },
    {
        id: "personal",
        name: "Personal Time",
        description: "Time to recharge, relax and enjoy life.",
        color: "#A8A29E",
        icon: "coffee"
    }
];


// ========================================
// LOCAL STORAGE
// ========================================

function loadData(key, fallback) {
    try {
        const saved = localStorage.getItem(key);

        return saved ? JSON.parse(saved) : fallback;
    } catch (error) {
        console.error("Could not load saved data:", error);
        return fallback;
    }
}


// Load and merge existing categories

const savedCategories = loadData("lifeos-categories", []);

let categories = defaultCategories.map(category => {
    return savedCategories.find(item => item.id === category.id)
        || { ...category };
});


// Preserve custom categories

savedCategories.forEach(category => {
    const exists = categories.some(item => item.id === category.id);

    if (!exists) {
        categories.push(category);
    }
});


// Load existing tasks and activities

let tasks = loadData("lifeos-tasks", []);
let events = loadData("lifeos-events", []);

let taskFilter = "all";
let searchQuery = "";
let selectedCategory = null;

let editingTaskId = null;
let editingEventId = null;

let weekOffset = 0;


function saveData() {
    try {
        localStorage.setItem(
            "lifeos-categories",
            JSON.stringify(categories)
        );

        localStorage.setItem(
            "lifeos-tasks",
            JSON.stringify(tasks)
        );

        localStorage.setItem(
            "lifeos-events",
            JSON.stringify(events)
        );
    } catch (error) {
        console.error("Could not save data:", error);
        alert("Your changes could not be saved to browser storage.");
    }
}


// ========================================
// HELPER FUNCTIONS
// ========================================

function getCategory(id) {
    return categories.find(category => category.id === id);
}

function createId() {
    return crypto.randomUUID();
}

function escapeHTML(value) {
    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
}

function refreshIcons() {
    if (window.lucide) {
        lucide.createIcons();
    }
}

function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function readableDate(dateString) {
    if (!dateString) {
        return "No deadline";
    }

    return new Date(`${dateString}T00:00:00`)
        .toLocaleDateString("en-GB", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
}

function timeToMinutes(time) {
    const [hours, minutes] = time.split(":").map(Number);

    return hours * 60 + minutes;
}

function getWeekStart() {
    const date = new Date();

    const day = date.getDay();
    const difference = day === 0 ? -6 : 1 - day;

    date.setDate(
        date.getDate() + difference + weekOffset * 7
    );

    date.setHours(0, 0, 0, 0);

    return date;
}

function getWeekDates() {
    const start = getWeekStart();

    return Array.from({ length: 7 }, (_, index) => {
        const date = new Date(start);

        date.setDate(start.getDate() + index);

        return date;
    });
}

function matchesSearch(title, categoryId) {
    const category = getCategory(categoryId);

    const text = `${title} ${category?.name || ""}`.toLowerCase();

    return text.includes(searchQuery);
}


// ========================================
// LIGHT AND DARK MODE
// ========================================

const themeToggle = document.getElementById("theme-toggle");

let theme = loadData(
    "lifeos-theme",
    window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light"
);

function applyTheme() {
    document.documentElement.dataset.theme = theme;

    themeToggle.innerHTML = `
        <i data-lucide="${theme === "dark" ? "sun" : "moon"}"></i>
        <span>${theme === "dark" ? "Light mode" : "Dark mode"}</span>
    `;

    try {
        localStorage.setItem(
            "lifeos-theme",
            JSON.stringify(theme)
        );
    } catch (error) {
        console.error("Could not save theme:", error);
    }

    refreshIcons();
}

themeToggle.addEventListener("click", () => {
    theme = theme === "dark" ? "light" : "dark";
    applyTheme();
});


// ========================================
// GREETING AND DATE
// ========================================

function updateGreeting() {
    const now = new Date();
    const hour = now.getHours();

    let greeting = "Good evening";

    if (hour < 12) {
        greeting = "Good morning";
    } else if (hour < 18) {
        greeting = "Good afternoon";
    }

    document.getElementById("greeting").textContent =
        `${greeting}, Upeka!`;

    document.getElementById("current-date").textContent =
        now.toLocaleDateString("en-GB", {
            weekday: "long",
            day: "numeric",
            month: "long"
        });
}


// ========================================
// CATEGORY NAVIGATION
// ========================================

function renderCategoryNavigation() {
    const navigation = document.getElementById(
        "category-navigation"
    );

    navigation.innerHTML = categories.map(category => `
        <a
            href="#tasks"
            class="nav-link category-link"
            data-category="${category.id}"
        >
            <span
                class="category-dot"
                style="background: ${category.color}"
            ></span>

            ${escapeHTML(category.name)}
        </a>
    `).join("");

    navigation.querySelectorAll(".category-link")
        .forEach(link => {
            link.addEventListener("click", () => {
                selectedCategory = link.dataset.category;
                taskFilter = "all";

                updateTaskFilters();
                renderTasks();
            });
        });
}


// ========================================
// CATEGORY SELECT OPTIONS
// ========================================

function renderCategoryOptions() {
    const options = categories.map(category => `
        <option value="${category.id}">
            ${escapeHTML(category.name)}
        </option>
    `).join("");

    document.getElementById("task-category").innerHTML =
        options;

    document.getElementById("event-category").innerHTML =
        options;
}


// ========================================
// PROJECT CARDS
// ========================================

function renderProjects() {
    const grid = document.getElementById("projects-grid");

    const visibleCategories = categories.filter(category =>
        `${category.name} ${category.description}`
            .toLowerCase()
            .includes(searchQuery)
    );

    grid.innerHTML = visibleCategories.map(category => {
        const categoryTasks = tasks.filter(task =>
            task.category === category.id
        );

        const completed = categoryTasks.filter(task =>
            task.completed
        ).length;

        const progress = categoryTasks.length
            ? Math.round(completed / categoryTasks.length * 100)
            : 0;

        return `
            <article
                class="project-card"
                style="--category-color: ${category.color}"
            >

                <div class="project-top">

                    <div class="project-icon">
                        <i data-lucide="${category.icon}"></i>
                    </div>

                    <button
                        class="icon-button project-add"
                        data-category="${category.id}"
                        aria-label="Add task to ${escapeHTML(category.name)}"
                        title="Add task"
                    >
                        <i data-lucide="plus"></i>
                    </button>

                </div>

                <h3>${escapeHTML(category.name)}</h3>

                <p>${escapeHTML(category.description)}</p>

                <div class="progress-info">
                    <span>
                        ${completed} of ${categoryTasks.length} tasks
                    </span>
                    <strong>${progress}%</strong>
                </div>

                <div
                    class="progress-track"
                    role="progressbar"
                    aria-label="${escapeHTML(category.name)} progress"
                    aria-valuenow="${progress}"
                    aria-valuemin="0"
                    aria-valuemax="100"
                >
                    <div
                        class="progress-fill"
                        style="width: ${progress}%"
                    ></div>
                </div>

            </article>
        `;
    }).join("");

    if (!visibleCategories.length) {
        grid.innerHTML = `
            <p class="empty-state">No matching life areas.</p>
        `;
    }

    grid.querySelectorAll(".project-add")
        .forEach(button => {
            button.addEventListener("click", () => {
                openTaskDialog(null, button.dataset.category);
            });
        });

    refreshIcons();
}


// ========================================
// STATISTICS
// ========================================

function renderStatistics() {
    const completed = tasks.filter(task => task.completed).length;

    const weekDates = getWeekDates().map(formatDate);

    const weeklyMinutes = events
        .filter(event => weekDates.includes(event.date))
        .reduce((total, event) => {
            return total
                + timeToMinutes(event.end)
                - timeToMinutes(event.start);
        }, 0);

    const hours = Math.round(weeklyMinutes / 60 * 10) / 10;

    document.getElementById("total-tasks").textContent =
        tasks.length;

    document.getElementById("completed-tasks").textContent =
        completed;

    document.getElementById("planned-hours").textContent =
        `${hours}h`;

    document.getElementById("category-count").textContent =
        categories.length;
}


// ========================================
// UPCOMING DEADLINES
// ========================================

function renderDeadlines() {
    const container = document.getElementById("deadlines-list");

    const deadlines = tasks
        .filter(task => task.date && !task.completed)
        .sort((a, b) => a.date.localeCompare(b.date))
        .slice(0, 5);

    if (!deadlines.length) {
        container.innerHTML = `
            <p class="empty-state">
                No pending deadlines. Enjoy the breathing room!
            </p>
        `;

        return;
    }

    container.innerHTML = deadlines.map(task => {
        const category = getCategory(task.category);
        const overdue = task.date < formatDate(new Date());

        return `
            <div class="deadline-item">

                <span
                    class="category-dot"
                    style="background: ${overdue
                        ? "#DC2626"
                        : category.color}"
                ></span>

                <div>
                    <strong>${escapeHTML(task.title)}</strong>

                    <p>
                        ${overdue ? "Overdue · " : ""}
                        ${readableDate(task.date)}
                    </p>
                </div>

            </div>
        `;
    }).join("");
}


// ========================================
// TRENDING FOCUS
// ========================================

function renderFocus() {
    const container = document.getElementById("focus-list");
    const weekDates = getWeekDates().map(formatDate);

    const focus = categories.map(category => {
        const minutes = events
            .filter(event =>
                event.category === category.id &&
                weekDates.includes(event.date)
            )
            .reduce((total, event) =>
                total
                + timeToMinutes(event.end)
                - timeToMinutes(event.start), 0
            );

        return {
            ...category,
            minutes
        };
    })
    .filter(category => category.minutes > 0)
    .sort((a, b) => b.minutes - a.minutes)
    .slice(0, 4);

    if (!focus.length) {
        container.innerHTML = `
            <p class="empty-state">
                Schedule activities to discover your weekly focus.
            </p>
        `;

        return;
    }

    container.innerHTML = focus.map(category => `
        <div class="focus-item">

            <span
                class="category-dot"
                style="background: ${category.color}"
            ></span>

            <div>
                <strong>${escapeHTML(category.name)}</strong>
                <p>${Math.round(category.minutes / 60 * 10) / 10} hours planned</p>
            </div>

        </div>
    `).join("");
}


// ========================================
// TASK MANAGEMENT
// ========================================

const taskDialog = document.getElementById("task-dialog");
const taskForm = document.getElementById("task-form");

function openTaskDialog(task = null, categoryId = null) {
    taskForm.reset();

    editingTaskId = task ? task.id : null;

    document.getElementById("task-dialog-title").textContent =
        task ? "Edit task" : "New task";

    if (categoryId) {
        document.getElementById("task-category").value =
            categoryId;
    }

    if (task) {
        document.getElementById("task-title").value =
            task.title;

        document.getElementById("task-category").value =
            task.category;

        document.getElementById("task-date").value =
            task.date;

        document.getElementById("task-priority").value =
            task.priority;
    }

    taskDialog.showModal();
}

taskForm.addEventListener("submit", event => {
    event.preventDefault();

    const title = document.getElementById("task-title")
        .value.trim();

    if (!title) {
        return;
    }

    const existing = tasks.find(task =>
        task.id === editingTaskId
    );

    const task = {
        id: editingTaskId || createId(),
        title,
        category: document.getElementById("task-category").value,
        date: document.getElementById("task-date").value,
        priority: document.getElementById("task-priority").value,
        completed: existing ? existing.completed : false
    };

    if (editingTaskId) {
        tasks = tasks.map(item =>
            item.id === editingTaskId ? task : item
        );
    } else {
        tasks.push(task);
    }

    saveData();
    taskDialog.close();
    renderAll();
});


function renderTasks() {
    const container = document.getElementById("task-list");

    let visibleTasks = tasks.filter(task =>
        matchesSearch(task.title, task.category)
    );

    if (selectedCategory) {
        visibleTasks = visibleTasks.filter(task =>
            task.category === selectedCategory
        );
    }

    if (taskFilter === "pending") {
        visibleTasks = visibleTasks.filter(task =>
            !task.completed
        );
    }

    if (taskFilter === "completed") {
        visibleTasks = visibleTasks.filter(task =>
            task.completed
        );
    }

    const categoryHeading = selectedCategory
        ? `<p class="empty-state">
            Showing: ${escapeHTML(getCategory(selectedCategory).name)}
           </p>`
        : "";

    if (!visibleTasks.length) {
        container.innerHTML = categoryHeading + `
            <p class="empty-state">
                No tasks here yet. Add something to get started!
            </p>
        `;

        return;
    }

    container.innerHTML = categoryHeading
        + visibleTasks.map(task => {
            const category = getCategory(task.category);

            return `
                <div class="task-row ${task.completed ? "completed" : ""}">

                    <input
                        type="checkbox"
                        class="task-checkbox"
                        data-id="${task.id}"
                        aria-label="Complete ${escapeHTML(task.title)}"
                        ${task.completed ? "checked" : ""}
                    >

                    <div>

                        <p class="task-name">
                            ${escapeHTML(task.title)}
                        </p>

                        <p class="task-meta">
                            <span style="color: ${category.color}">
                                ●
                            </span>

                            ${escapeHTML(category.name)}
                            · ${readableDate(task.date)}
                        </p>

                    </div>

                    <span class="priority priority-${task.priority.toLowerCase()}">
                        ${task.priority}
                    </span>

                    <button
                        class="icon-button edit-task"
                        data-id="${task.id}"
                        aria-label="Edit task"
                    >
                        <i data-lucide="pencil"></i>
                    </button>

                    <button
                        class="icon-button remove-task"
                        data-id="${task.id}"
                        aria-label="Delete task"
                    >
                        <i data-lucide="trash-2"></i>
                    </button>

                </div>
            `;
        }).join("");

    container.querySelectorAll(".task-checkbox")
        .forEach(checkbox => {
            checkbox.addEventListener("change", () => {
                const task = tasks.find(item =>
                    item.id === checkbox.dataset.id
                );

                task.completed = checkbox.checked;

                saveData();
                renderAll();
            });
        });

    container.querySelectorAll(".edit-task")
        .forEach(button => {
            button.addEventListener("click", () => {
                const task = tasks.find(item =>
                    item.id === button.dataset.id
                );

                openTaskDialog(task);
            });
        });

    container.querySelectorAll(".remove-task")
        .forEach(button => {
            button.addEventListener("click", () => {
                if (!confirm("Delete this task?")) {
                    return;
                }

                tasks = tasks.filter(task =>
                    task.id !== button.dataset.id
                );

                saveData();
                renderAll();
            });
        });

    refreshIcons();
}

function updateTaskFilters() {
    document.querySelectorAll(".filter-button")
        .forEach(button => {
            button.classList.toggle(
                "active",
                button.dataset.filter === taskFilter
            );
        });
}

document.querySelectorAll(".filter-button")
    .forEach(button => {
        button.addEventListener("click", () => {
            taskFilter = button.dataset.filter;
            selectedCategory = null;

            updateTaskFilters();
            renderTasks();
        });
    });


// ========================================
// WEEKLY CALENDAR
// ========================================

function renderCalendar() {
    const calendar = document.getElementById("calendar-grid");
    const dates = getWeekDates();

    const today = formatDate(new Date());

    const first = dates[0].toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short"
    });

    const last = dates[6].toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });

    document.getElementById("week-label").textContent =
        `${first} – ${last}`;

    let html = `<div class="calendar-corner"></div>`;

    dates.forEach(date => {
        html += `
            <div class="day-heading ${formatDate(date) === today ? "today" : ""}">

                <span>
                    ${date.toLocaleDateString("en-GB", {
                        weekday: "short"
                    })}
                </span>

                <strong>${date.getDate()}</strong>

            </div>
        `;
    });

    html += `<div class="time-column">`;

    for (let hour = 0; hour < 24; hour++) {
        html += `
            <div class="time-label">
                ${String(hour).padStart(2, "0")}:00
            </div>
        `;
    }

    html += `</div>`;

    dates.forEach(date => {
        const dateString = formatDate(date);

        html += `<div class="day-column">`;

        for (let hour = 0; hour < 24; hour++) {
            html += `
                <button
                    class="hour-slot"
                    data-date="${dateString}"
                    data-hour="${hour}"
                    aria-label="Add activity at ${hour}:00 on ${dateString}"
                ></button>
            `;
        }

        const dayEvents = events.filter(event =>
            event.date === dateString &&
            matchesSearch(event.title, event.category)
        );

        dayEvents.forEach(event => {
            const category = getCategory(event.category);

            const start = timeToMinutes(event.start);
            const end = timeToMinutes(event.end);

            const top = start / 60 * 48;
            const height = Math.max(12, (end - start) / 60 * 48 - 2);

            html += `
                <button
                    class="calendar-event"
                    data-id="${event.id}"
                    style="
                        top: ${top}px;
                        height: ${height}px;
                        --event-color: ${category.color};
                    "
                    title="${escapeHTML(event.title)}: ${event.start} – ${event.end}"
                >
                    <strong>${escapeHTML(event.title)}</strong>
                    <span>${event.start} – ${event.end}</span>
                </button>
            `;
        });

        html += `</div>`;
    });

    calendar.innerHTML = html;

    calendar.querySelectorAll(".hour-slot")
        .forEach(slot => {
            slot.addEventListener("click", () => {
                const hour = Number(slot.dataset.hour);

                const start = `${String(hour).padStart(2, "0")}:00`;

                openEventDialog(null, slot.dataset.date, start);
            });
        });

    calendar.querySelectorAll(".calendar-event")
        .forEach(button => {
            button.addEventListener("click", () => {
                const event = events.find(item =>
                    item.id === button.dataset.id
                );

                openEventDialog(event);
            });
        });

    renderCalendarLegend();
}

function renderCalendarLegend() {
    document.getElementById("calendar-legend").innerHTML =
        categories.map(category => `
            <div class="legend-item">

                <span
                    class="category-dot"
                    style="background: ${category.color}"
                ></span>

                ${escapeHTML(category.name)}

            </div>
        `).join("");
}

document.getElementById("previous-week")
    .addEventListener("click", () => {
        weekOffset--;
        renderCalendar();
        renderStatistics();
        renderFocus();
    });

document.getElementById("next-week")
    .addEventListener("click", () => {
        weekOffset++;
        renderCalendar();
        renderStatistics();
        renderFocus();
    });

document.getElementById("today-button")
    .addEventListener("click", () => {
        weekOffset = 0;
        renderCalendar();
        renderStatistics();
        renderFocus();
    });


// ========================================
// SCHEDULE MANAGEMENT
// ========================================

const eventDialog = document.getElementById("event-dialog");
const eventForm = document.getElementById("event-form");

function openEventDialog(event = null, date = null, start = "09:00") {
    eventForm.reset();

    editingEventId = event ? event.id : null;

    document.getElementById("event-error").textContent = "";

    document.getElementById("event-dialog-title").textContent =
        event ? "Edit activity" : "Schedule activity";

    document.getElementById("delete-event").hidden = !event;

    document.getElementById("event-date").value =
        date || formatDate(new Date());

    document.getElementById("event-start").value = start;

    const endHour = Number(start.split(":")[0]) + 1;

    document.getElementById("event-end").value =
        endHour >= 24
            ? "23:59"
            : `${String(endHour).padStart(2, "0")}:00`;

    if (event) {
        document.getElementById("event-title").value =
            event.title;

        document.getElementById("event-category").value =
            event.category;

        document.getElementById("event-date").value =
            event.date;

        document.getElementById("event-start").value =
            event.start;

        document.getElementById("event-end").value =
            event.end;
    }

    eventDialog.showModal();
}

eventForm.addEventListener("submit", event => {
    event.preventDefault();

    const title = document.getElementById("event-title")
        .value.trim();

    const date = document.getElementById("event-date").value;
    const start = document.getElementById("event-start").value;
    const end = document.getElementById("event-end").value;

    const error = document.getElementById("event-error");

    error.textContent = "";

    if (!title) {
        error.textContent = "Please enter an activity name.";
        return;
    }

    if (timeToMinutes(end) <= timeToMinutes(start)) {
        error.textContent =
            "End time must be later than start time.";

        return;
    }

    const overlaps = events.some(item =>
        item.id !== editingEventId &&
        item.date === date &&
        timeToMinutes(start) < timeToMinutes(item.end) &&
        timeToMinutes(end) > timeToMinutes(item.start)
    );

    if (overlaps) {
        error.textContent =
            "This activity overlaps an existing activity.";

        return;
    }

    const activity = {
        id: editingEventId || createId(),
        title,
        category: document.getElementById("event-category").value,
        date,
        start,
        end
    };

    if (editingEventId) {
        events = events.map(item =>
            item.id === editingEventId ? activity : item
        );
    } else {
        events.push(activity);
    }

    saveData();
    eventDialog.close();
    renderAll();
});

document.getElementById("delete-event")
    .addEventListener("click", () => {
        if (!confirm("Delete this activity?")) {
            return;
        }

        events = events.filter(event =>
            event.id !== editingEventId
        );

        saveData();
        eventDialog.close();
        renderAll();
    });


// ========================================
// CUSTOM CATEGORIES
// ========================================

const categoryDialog = document.getElementById("category-dialog");
const categoryForm = document.getElementById("category-form");

document.getElementById("new-category")
    .addEventListener("click", () => {
        categoryForm.reset();
        categoryDialog.showModal();
    });

categoryForm.addEventListener("submit", event => {
    event.preventDefault();

    const name = document.getElementById("category-name")
        .value.trim();

    const description = document.getElementById(
        "category-description"
    ).value.trim();

    const color = document.getElementById("category-color").value;

    if (!name || !description) {
        return;
    }

    const exists = categories.some(category =>
        category.name.toLowerCase() === name.toLowerCase()
    );

    if (exists) {
        alert("A category with this name already exists.");
        return;
    }

    categories.push({
        id: createId(),
        name,
        description,
        color,
        icon: "folder"
    });

    saveData();

    renderCategoryNavigation();
    renderCategoryOptions();

    categoryDialog.close();
    renderAll();
});


// ========================================
// SEARCH
// ========================================

document.getElementById("search-input")
    .addEventListener("input", event => {
        searchQuery = event.target.value.trim().toLowerCase();

        renderProjects();
        renderTasks();
        renderCalendar();
    });


// ========================================
// BUTTONS AND NAVIGATION
// ========================================

document.getElementById("new-task")
    .addEventListener("click", () => openTaskDialog());

document.getElementById("add-task")
    .addEventListener("click", () => openTaskDialog());

document.getElementById("new-event")
    .addEventListener("click", () => openEventDialog());

document.getElementById("add-schedule")
    .addEventListener("click", () => openEventDialog());

document.querySelectorAll(".close-dialog")
    .forEach(button => {
        button.addEventListener("click", () => {
            button.closest("dialog").close();
        });
    });

document.querySelectorAll(".navigation > .nav-link")
    .forEach(link => {
        link.addEventListener("click", () => {
            document.querySelectorAll(".navigation > .nav-link")
                .forEach(item => item.classList.remove("active"));

            link.classList.add("active");

            selectedCategory = null;
            renderTasks();
        });
    });


// ========================================
// RENDER EVERYTHING
// ========================================

function renderAll() {
    renderProjects();
    renderStatistics();
    renderTasks();
    renderDeadlines();
    renderFocus();
    renderCalendar();
    refreshIcons();
}


// ========================================
// INITIALISE LIFEOS
// ========================================

saveData();
applyTheme();
updateGreeting();
renderCategoryNavigation();
renderCategoryOptions();
renderAll();