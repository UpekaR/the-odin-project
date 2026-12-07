
const STORAGE_KEY = "midnight-focus-sessions";

const durations = {
    focus: 25,
    short: 5,
    long: 15
};

let mode = "focus";
let totalSeconds = durations.focus * 60;
let remainingSeconds = totalSeconds;

let interval = null;
let endTime = null;
let running = false;
let selectedTask = null;

let onTick = () => {};
let onComplete = () => {};

// Session storage

function loadSessions() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        const data = saved ? JSON.parse(saved) : [];

        return Array.isArray(data) ? data : [];
    } catch {
        return [];
    }
}

let sessions = loadSessions();

function saveSessions() {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(sessions)
        );
    } catch (error) {
        console.warn("Could not save focus sessions.", error);
    }
}

// Timer state

function getState() {
    return {
        mode,
        totalSeconds,
        remainingSeconds,
        running,
        selectedTask,
        progress: remainingSeconds / totalSeconds * 100
    };
}

function notify() {
    onTick(getState());
}

function setCallbacks(tickCallback, completeCallback) {
    onTick = tickCallback;
    onComplete = completeCallback;
    notify();
}

function setMode(newMode) {
    if (!(newMode in durations)) return;

    pause();

    mode = newMode;
    totalSeconds = durations[mode] * 60;
    remainingSeconds = totalSeconds;

    notify();
}

function setDuration(minutes) {
    const value = Number(minutes);

    if (!Number.isInteger(value) || value < 1 || value > 180) {
        return false;
    }

    pause();

    durations[mode] = value;
    totalSeconds = value * 60;
    remainingSeconds = totalSeconds;

    notify();

    return true;
}

function setTask(task) {
    selectedTask = task;
    notify();
}

// Timer controls

function start() {
    if (running) return;

    if (remainingSeconds <= 0) {
        remainingSeconds = totalSeconds;
    }

    running = true;
    endTime = Date.now() + remainingSeconds * 1000;

    interval = setInterval(tick, 250);

    notify();
}

function tick() {
    remainingSeconds = Math.max(
        0,
        Math.ceil((endTime - Date.now()) / 1000)
    );

    if (remainingSeconds === 0) {
        finish();
        return;
    }

    notify();
}

function pause() {
    if (running) {
        remainingSeconds = Math.max(
            0,
            Math.ceil((endTime - Date.now()) / 1000)
        );

        if (remainingSeconds === 0) {
            finish();
            return;
        }
    }

    clearInterval(interval);

    interval = null;
    endTime = null;
    running = false;

    notify();
}

function reset() {
    pause();

    remainingSeconds = totalSeconds;

    notify();
}

function finish() {
    clearInterval(interval);

    interval = null;
    endTime = null;
    running = false;
    remainingSeconds = 0;

    if (mode === "focus") {
        sessions.push({
            id: crypto.randomUUID(),
            taskId: selectedTask?.id || null,
            taskTitle: selectedTask?.title || "Free focus",
            duration: totalSeconds / 60,
            completedAt: new Date().toISOString()
        });

        saveSessions();
    }

    notify();
    onComplete(getState());
}

// Formatting

function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainder = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
}

// Session statistics

function getTodaySessions() {
    const today = new Date().toDateString();

    return sessions.filter(session =>
        new Date(session.completedAt).toDateString() === today
    );
}

function getStatistics() {
    const todaySessions = getTodaySessions();

    return {
        todaySessions: todaySessions.length,

        todayMinutes: todaySessions.reduce(
            (total, session) => total + session.duration,
            0
        ),

        totalSessions: sessions.length,

        totalMinutes: sessions.reduce(
            (total, session) => total + session.duration,
            0
        )
    };
}

function getHistory() {
    return [...sessions].reverse();
}

export default {
    getState,
    setCallbacks,
    setMode,
    setDuration,
    setTask,
    start,
    pause,
    reset,
    formatTime,
    getStatistics,
    getHistory
};
