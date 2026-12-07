
import timer from "./timer.js";
import taskManager from "./taskManager.js";

let audioContext = null;

const messages = {
    focus: "TIME TO FOCUS",
    short: "TAKE A BREATHER",
    long: "REST AND RECHARGE"
};

function getElement(id) {
    return document.getElementById(id);
}

// Timer rendering

function renderTimer(state) {
    getElement("timer-display").textContent =
        timer.formatTime(state.remainingSeconds);

    getElement("timer-label").textContent =
        messages[state.mode];

    getElement("timer-circle").style.setProperty(
        "--timer-progress",
        `${state.progress}%`
    );

    const startButton = getElement("start-timer-btn");

    if (state.running) {
        startButton.textContent = "Ⅱ Pause";
    } else if (
        state.remainingSeconds > 0 &&
        state.remainingSeconds < state.totalSeconds
    ) {
        startButton.textContent = "▶ Resume";
    } else {
        startButton.textContent = "▶ Start Session";
    }

    document.querySelectorAll(".timer-mode").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.mode === state.mode
        );
    });

    getElement("focus-task").disabled =
        state.running ||
        (
            state.remainingSeconds > 0 &&
            state.remainingSeconds < state.totalSeconds
        );
}

// Task selection

function populateTasks() {
    const select = getElement("focus-task");
    const previousValue = timer.getState().selectedTask?.id || "";

    select.replaceChildren();

    const defaultOption = document.createElement("option");

    defaultOption.value = "";
    defaultOption.textContent = "Free focus";

    select.appendChild(defaultOption);

    taskManager.getAllTodos()
        .filter(item => !item.todo.completed)
        .forEach(({ todo }) => {
            const option = document.createElement("option");

            option.value = todo.id;
            option.textContent = todo.title;

            select.appendChild(option);
        });

    select.value = previousValue;

    if (!select.value && !select.disabled) {
        timer.setTask(null);
    }
}

// Statistics

function renderStatistics() {
    const stats = timer.getStatistics();

    getElement("today-sessions").textContent =
        stats.todaySessions;

    getElement("today-focus-time").textContent =
        `${stats.todayMinutes} min`;

    getElement("total-sessions").textContent =
        stats.totalSessions;
}

// Session history

function renderHistory() {
    const container = getElement("session-history");
    const history = timer.getHistory();

    container.replaceChildren();

    if (history.length === 0) {
        const message = document.createElement("p");

        message.className = "muted";
        message.textContent =
            "Your focus journey starts with one session.";

        container.appendChild(message);

        return;
    }

    history.slice(0, 20).forEach(session => {
        const row = document.createElement("div");
        row.className = "session-item";

        const details = document.createElement("div");

        const title = document.createElement("p");
        title.className = "session-title";
        title.textContent = session.taskTitle;

        const date = document.createElement("p");
        date.className = "session-date";

        date.textContent = new Date(
            session.completedAt
        ).toLocaleString("en-GB");

        const duration = document.createElement("span");
        duration.className = "session-duration";
        duration.textContent = `${session.duration} min`;

        details.append(title, date);
        row.append(details, duration);

        container.appendChild(row);
    });
}

// Audio notification

function prepareAudio() {
    try {
        const AudioContext =
            window.AudioContext || window.webkitAudioContext;

        if (!AudioContext) return;

        if (!audioContext) {
            audioContext = new AudioContext();
        }

        audioContext.resume().catch(() => {});
    } catch {
        // Audio is optional.
    }
}

function playNotification() {
    if (!audioContext) return;

    try {
        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();

        oscillator.type = "sine";
        oscillator.frequency.value = 660;

        gain.gain.setValueAtTime(
            0.12,
            audioContext.currentTime
        );

        gain.gain.exponentialRampToValueAtTime(
            0.001,
            audioContext.currentTime + 0.8
        );

        oscillator.connect(gain);
        gain.connect(audioContext.destination);

        oscillator.start();
        oscillator.stop(audioContext.currentTime + 0.8);
    } catch {
        // The timer works even without sound.
    }
}

// Session completion

function handleCompletion(state) {
    playNotification();

    getElement("focus-message").textContent =
        state.mode === "focus"
            ? "Session complete! Small victories count. ✦"
            : "Break complete. Ready when you are.";

    renderStatistics();
    renderHistory();
}

// Navigation

function openFocusStudio() {
    getElement("focus-studio").hidden = false;

    document.querySelector(".task-section").hidden = true;
    document.querySelector(".statistics").hidden = true;

    getElement("focus-studio-btn").classList.add("active");

    document.querySelectorAll("[data-view]").forEach(button => {
        button.classList.remove("active");
    });

    populateTasks();
    renderStatistics();
    renderHistory();
}

function closeFocusStudio() {
    getElement("focus-studio").hidden = true;

    document.querySelector(".task-section").hidden = false;
    document.querySelector(".statistics").hidden = false;

    getElement("focus-studio-btn").classList.remove("active");
}

// Event listeners

export function initializeFocusUI() {
    timer.setCallbacks(renderTimer, handleCompletion);

    getElement("focus-studio-btn").addEventListener(
        "click",
        openFocusStudio
    );

    getElement("close-focus-btn").addEventListener(
        "click",
        () => {
            closeFocusStudio();

            document.querySelector(
                '[data-view="all"]'
            ).click();
        }
    );

    document.addEventListener("click", event => {
        if (event.target.closest("[data-view]")) {
            closeFocusStudio();
        }
    });

    document.querySelectorAll(".timer-mode").forEach(button => {
        button.addEventListener("click", () => {
            timer.setMode(button.dataset.mode);

            getElement("custom-duration").value =
                timer.getState().totalSeconds / 60;

            getElement("focus-message").textContent =
                "A fresh session. A fresh start.";
        });
    });

    getElement("start-timer-btn").addEventListener("click", () => {
        if (timer.getState().running) {
            timer.pause();

            getElement("focus-message").textContent =
                "Paused. Take your time.";
        } else {
            prepareAudio();
            timer.start();

            getElement("focus-message").textContent =
                "Stay present. One moment at a time.";
        }
    });

    getElement("reset-timer-btn").addEventListener("click", () => {
        timer.reset();

        getElement("focus-message").textContent =
            "Starting over is still progress.";
    });

    getElement("apply-duration-btn").addEventListener("click", () => {
        const minutes = getElement("custom-duration").value;

        if (!timer.setDuration(minutes)) {
            getElement("focus-message").textContent =
                "Choose a duration between 1 and 180 minutes.";

            return;
        }

        getElement("focus-message").textContent =
            `Your ${minutes}-minute session is ready.`;
    });

    getElement("focus-task").addEventListener("change", event => {
        const taskId = event.target.value;

        const result = taskManager.getAllTodos().find(
            item => item.todo.id === taskId
        );

        timer.setTask(
            result
                ? {
                    id: result.todo.id,
                    title: result.todo.title
                }
                : null
        );
    });

    renderStatistics();
    renderHistory();
}
