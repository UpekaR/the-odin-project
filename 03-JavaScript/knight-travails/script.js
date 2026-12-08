import {
    traceKnightMoves,
    getValidMoves
} from "./knightMoves.js";

// ------------------------------
// Application state
// ------------------------------

let start = [0, 0];
let end = [7, 7];

let selectionMode = "start";

let result = null;
let currentStep = 0;

let showLegalMoves = false;
let exploredSquares = new Map();

let animationId = 0;
let isPlaying = false;
let isExploring = false;

let challengeActive = false;
let correctAnswers = 0;
let attempts = 0;

const board = document.getElementById("chessboard");
const overlay = document.getElementById("path-overlay");

const squares = new Map();

const $ = id => document.getElementById(id);

function key(position) {
    return position.join(",");
}

function samePosition(a, b) {
    return a[0] === b[0] && a[1] === b[1];
}

function formatPosition(position) {
    return `[${position.join(",")}]`;
}

function setStatus(message, error = false) {
    $("status-message").textContent = message;

    $("status-message").classList.toggle(
        "error",
        error
    );
}

function delay(ms) {
    return new Promise(resolve => {
        setTimeout(resolve, ms);
    });
}

function getDelay() {
    return 1100 - Number($("speed-input").value);
}

// ------------------------------
// Build the chessboard
// ------------------------------

function createBoard() {
    board.replaceChildren();
    squares.clear();

    for (let y = 7; y >= 0; y--) {
        for (let x = 0; x < 8; x++) {
            const position = [x, y];

            const square = document.createElement("button");

            square.type = "button";

            square.className =
                `square ${(x + y) % 2 === 0 ? "dark" : "light"}`;

            square.dataset.position = key(position);

            square.setAttribute(
                "aria-label",
                `Square ${formatPosition(position)}`
            );

            square.addEventListener("click", () => {
                selectSquare(position);
            });

            squares.set(key(position), square);

            board.appendChild(square);
        }
    }
}

function selectSquare(position) {
    if (challengeActive) {
        return;
    }

    clearResult();

    if (selectionMode === "start") {
        start = [...position];

        setSelectionMode("end");

        setStatus(
            `Starting square set to ${formatPosition(start)}. Select a destination.`
        );
    } else {
        end = [...position];

        setStatus(
            `Destination set to ${formatPosition(end)}. Find the shortest path!`
        );
    }

    renderBoard();
    updateCoordinates();
}

function setSelectionMode(mode) {
    selectionMode = mode;

    $("select-start").classList.toggle(
        "active",
        mode === "start"
    );

    $("select-end").classList.toggle(
        "active",
        mode === "end"
    );
}

// ------------------------------
// Render board state
// ------------------------------

function renderBoard() {
    const currentPosition =
        result?.path?.[currentStep] || start;

    const traveledPath = result?.path
        ? result.path.slice(0, currentStep + 1)
        : [];

    const legalMoves = showLegalMoves
        ? getValidMoves(currentPosition)
        : [];

    for (const [positionKey, square] of squares) {
        const position = positionKey
            .split(",")
            .map(Number);

        const [x, y] = position;

        square.className =
            `square ${(x + y) % 2 === 0 ? "dark" : "light"}`;

        square.replaceChildren();

        const coordinate = document.createElement("span");

        coordinate.className = "square-coordinate";
        coordinate.textContent = positionKey;

        square.appendChild(coordinate);

        const isStart = samePosition(position, start);
        const isEnd = samePosition(position, end);

        const isCurrent = samePosition(
            position,
            currentPosition
        );

        const pathIndex = traveledPath.findIndex(
            p => samePosition(p, position)
        );

        const isLegal = legalMoves.some(
            p => samePosition(p, position)
        );

        if (isStart) {
            square.classList.add("start");
        }

        if (exploredSquares.has(positionKey)) {
            square.classList.add("explored");
        }

        if (pathIndex >= 0) {
            square.classList.add("path");
        }

        if (isEnd) {
            square.classList.add("destination");
        }

        if (isCurrent) {
            square.classList.add("current");

            addMarker(square, "knight", "♞");

        } else if (isEnd) {
            addMarker(
                square,
                "destination-icon",
                "⚑"
            );

        } else if (pathIndex >= 0) {
            addMarker(
                square,
                "step-number",
                pathIndex
            );

        } else if (isLegal) {
            addMarker(
                square,
                "legal-marker",
                ""
            );

        } else if (exploredSquares.has(positionKey)) {
            addMarker(
                square,
                "explore-number",
                exploredSquares.get(positionKey)
            );
        }

        square.disabled = challengeActive;
    }

    drawPath(traveledPath);

    updatePlayback();
    renderPathResult();
}

function addMarker(square, className, value) {
    const marker = document.createElement("span");

    marker.className = className;
    marker.textContent = value;

    square.appendChild(marker);
}

// ------------------------------
// Draw SVG path
// ------------------------------

function drawPath(path) {
    overlay.replaceChildren();

    if (path.length < 2) {
        return;
    }

    const points = path.map(([x, y]) => {
        return `${x * 100 + 50},${(7 - y) * 100 + 50}`;
    });

    const line = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "polyline"
    );

    line.setAttribute("points", points.join(" "));
    line.setAttribute("fill", "none");
    line.setAttribute("stroke", "#f5d99e");
    line.setAttribute("stroke-width", "6");
    line.setAttribute("stroke-dasharray", "12 8");
    line.setAttribute("stroke-linecap", "round");
    line.setAttribute("stroke-linejoin", "round");

    overlay.appendChild(line);
}

// ------------------------------
// Statistics
// ------------------------------

function updateCoordinates() {
    $("start-position").textContent =
        formatPosition(start);

    $("end-position").textContent =
        formatPosition(end);
}

function updateStats(executionTime) {
    $("move-count").textContent =
        result.path.length - 1;

    $("visited-count").textContent =
        result.visitedCount;

    $("explored-count").textContent =
        result.exploredCount;

    $("execution-time").textContent =
        `${executionTime.toFixed(2)} ms`;
}

function clearStats() {
    $("move-count").textContent = "—";
    $("visited-count").textContent = "—";
    $("explored-count").textContent = "—";
    $("execution-time").textContent = "—";
}

// ------------------------------
// Shortest path
// ------------------------------

function calculatePath(addToHistory = true) {
    stopAnimation();

    exploredSquares.clear();

    const before = performance.now();

    result = traceKnightMoves(start, end);

    const executionTime =
        performance.now() - before;

    currentStep = 0;

    updateStats(executionTime);
    renderBoard();

    const moves = result.path.length - 1;

    setStatus(
        moves === 0
            ? "You are already at your destination!"
            : `Shortest path found in ${moves} ${
                moves === 1 ? "move" : "moves"
            }. Press Play to watch the knight.`
    );

    if (addToHistory) {
        addHistory(moves, executionTime);
    }
}

function renderPathResult() {
    const container = $("path-result");

    container.replaceChildren();

    if (challengeActive) {
        container.textContent =
            "The route is hidden until you submit your guess.";

        return;
    }

    if (!result?.path) {
        container.textContent =
            "Find a path to see the route.";

        return;
    }

    result.path.forEach((position, index) => {
        if (index > 0) {
            const arrow = document.createElement("span");

            arrow.textContent = "→";

            container.appendChild(arrow);
        }

        const chip = document.createElement("span");

        chip.className = "path-chip";

        if (index === currentStep) {
            chip.classList.add("active");
        }

        chip.textContent = formatPosition(position);

        container.appendChild(chip);
    });
}

function clearResult() {
    stopAnimation();

    result = null;
    currentStep = 0;

    exploredSquares.clear();

    clearStats();
    updatePlayback();
    renderPathResult();
}

// ------------------------------
// Playback controls
// ------------------------------

function updatePlayback() {
    const total = result?.path
        ? result.path.length - 1
        : 0;

    const hasPath = Boolean(result?.path);

    $("progress-label").textContent =
        `${currentStep} / ${total}`;

    const percentage = total > 0
        ? currentStep / total * 100
        : hasPath ? 100 : 0;

    $("progress-bar").style.width =
        `${percentage}%`;

    $("previous-btn").disabled =
        !hasPath ||
        currentStep === 0 ||
        isPlaying ||
        isExploring ||
        challengeActive;

    $("next-btn").disabled =
        !hasPath ||
        currentStep >= total ||
        isPlaying ||
        isExploring ||
        challengeActive;

    $("play-btn").disabled =
        !hasPath ||
        total === 0 ||
        isExploring ||
        challengeActive;

    $("restart-btn").disabled =
        !hasPath || challengeActive;

    $("play-btn").textContent =
        isPlaying ? "Ⅱ Pause" : "▶ Play";
}

function stopAnimation() {
    animationId++;

    isPlaying = false;
    isExploring = false;

    updatePlayback();
}

function nextMove() {
    if (!result?.path) {
        return;
    }

    if (currentStep < result.path.length - 1) {
        currentStep++;

        renderBoard();

        updateMoveStatus();
    }
}

function previousMove() {
    if (currentStep > 0) {
        currentStep--;

        renderBoard();

        updateMoveStatus();
    }
}

function updateMoveStatus() {
    const total = result.path.length - 1;

    if (currentStep === total) {
        setStatus(
            `Destination reached in ${total} ${
                total === 1 ? "move" : "moves"
            }!`
        );
    } else {
        setStatus(
            `Move ${currentStep} of ${total} — Knight at ${
                formatPosition(result.path[currentStep])
            }.`
        );
    }
}

async function playPath() {
    if (!result?.path || challengeActive) {
        return;
    }

    if (isPlaying) {
        stopAnimation();

        setStatus("Animation paused.");

        return;
    }

    stopAnimation();

    if (currentStep === result.path.length - 1) {
        currentStep = 0;
    }

    exploredSquares.clear();

    isPlaying = true;

    const token = animationId;

    renderBoard();

    while (currentStep < result.path.length - 1) {
        await delay(getDelay());

        if (token !== animationId) {
            return;
        }

        currentStep++;

        renderBoard();

        updateMoveStatus();
    }

    isPlaying = false;

    updatePlayback();
}

// ------------------------------
// BFS exploration animation
// ------------------------------

async function animateExploration() {
    if (challengeActive) {
        return;
    }

    calculatePath(false);

    stopAnimation();

    exploredSquares.clear();

    isExploring = true;

    const token = animationId;

    updatePlayback();

    for (let i = 0; i < result.explored.length; i++) {
        if (token !== animationId) {
            return;
        }

        const entry = result.explored[i];

        exploredSquares.set(
            key(entry.position),
            entry.depth
        );

        renderBoard();

        setStatus(
            `BFS depth ${entry.depth} — Exploring ${
                formatPosition(entry.position)
            } (${i + 1}/${result.explored.length}).`
        );

        await delay(Math.max(30, getDelay() / 4));
    }

    if (token !== animationId) {
        return;
    }

    isExploring = false;

    currentStep = result.path.length - 1;

    renderBoard();

    setStatus(
        `BFS complete! Explored ${result.exploredCount} squares and found a shortest path of ${
            result.path.length - 1
        } moves.`
    );
}

// ------------------------------
// Legal move preview
// ------------------------------

function toggleLegalMoves() {
    showLegalMoves = !showLegalMoves;

    $("legal-btn").textContent =
        showLegalMoves
            ? "Hide legal moves"
            : "Show legal moves";

    $("legal-btn").classList.toggle(
        "active",
        showLegalMoves
    );

    renderBoard();

    if (showLegalMoves) {
        const position =
            result?.path?.[currentStep] || start;

        const moves = getValidMoves(position);

        setStatus(
            `The knight has ${moves.length} legal moves from ${
                formatPosition(position)
            }.`
        );
    } else {
        setStatus("Legal move preview hidden.");
    }
}

// ------------------------------
// Random positions
// ------------------------------

function randomPosition() {
    return [
        Math.floor(Math.random() * 8),
        Math.floor(Math.random() * 8)
    ];
}

function generateRandomPositions() {
    clearResult();

    start = randomPosition();

    do {
        end = randomPosition();
    } while (samePosition(start, end));

    updateCoordinates();
    renderBoard();
}

function randomize() {
    cancelChallenge();

    generateRandomPositions();

    calculatePath();
}

function resetBoard() {
    cancelChallenge();

    clearResult();

    start = [0, 0];
    end = [7, 7];

    showLegalMoves = false;

    $("legal-btn").textContent =
        "Show legal moves";

    $("legal-btn").classList.remove("active");

    setSelectionMode("start");

    updateCoordinates();

    renderBoard();

    setStatus(
        "Board reset. Select a starting square."
    );
}

// ------------------------------
// Challenge mode
// ------------------------------

function updateChallengeControls() {
    const controls = [
        "select-start",
        "select-end",
        "find-btn",
        "explore-btn",
        "legal-btn",
        "random-btn"
    ];

    controls.forEach(id => {
        $(id).disabled = challengeActive;
    });

    $("guess-btn").disabled = !challengeActive;

    $("guess-input").disabled = !challengeActive;

    updatePlayback();
}

function newChallenge() {
    challengeActive = false;

    generateRandomPositions();

    showLegalMoves = false;

    $("legal-btn").textContent =
        "Show legal moves";

    $("legal-btn").classList.remove("active");

    challengeActive = true;

    $("challenge-area").hidden = false;

    $("challenge-question").textContent =
        `How many moves does it take to travel from ${
            formatPosition(start)
        } to ${formatPosition(end)}?`;

    $("challenge-feedback").textContent = "";

    $("guess-input").value = "";

    updateChallengeControls();

    renderBoard();

    setStatus(
        "Challenge mode! Predict the shortest route."
    );

    $("guess-input").focus();
}

function submitGuess() {
    if (!challengeActive) {
        return;
    }

    const raw = $("guess-input").value.trim();
    const guess = Number(raw);

    if (
        raw === "" ||
        !Number.isInteger(guess) ||
        guess < 0 ||
        guess > 6
    ) {
        $("challenge-feedback").textContent =
            "Enter a whole number between 0 and 6.";

        return;
    }

    const answer =
        traceKnightMoves(start, end).path.length - 1;

    attempts++;

    if (guess === answer) {
        correctAnswers++;

        $("challenge-feedback").textContent =
            `Correct! Exactly ${answer} ${
                answer === 1 ? "move" : "moves"
            }. Brilliant!`;

    } else {
        $("challenge-feedback").textContent =
            `Nice try! You guessed ${guess}, but the shortest route takes ${answer} ${
                answer === 1 ? "move" : "moves"
            }.`;
    }

    challengeActive = false;

    updateChallengeControls();

    updateChallengeStats();

    calculatePath();

    playPath();
}

function updateChallengeStats() {
    $("correct-count").textContent = correctAnswers;

    $("attempt-count").textContent = attempts;

    $("accuracy").textContent = attempts
        ? `${Math.round(correctAnswers / attempts * 100)}%`
        : "—";
}

function cancelChallenge() {
    challengeActive = false;

    $("challenge-area").hidden = true;

    updateChallengeControls();
}

// ------------------------------
// Search history
// ------------------------------

function addHistory(moves, executionTime) {
    const history = $("history");

    const item = document.createElement("div");

    item.className = "history-item";

    const details = document.createElement("div");

    const route = document.createElement("strong");

    route.textContent =
        `${formatPosition(start)} → ${formatPosition(end)}`;

    const time = document.createElement("small");

    time.textContent =
        `${new Date().toLocaleTimeString()} · ${
            executionTime.toFixed(2)
        } ms`;

    details.append(route, time);

    const moveLabel = document.createElement("span");

    moveLabel.className = "history-moves";

    moveLabel.textContent =
        `${moves} ${moves === 1 ? "move" : "moves"}`;

    item.append(details, moveLabel);

    history.prepend(item);

    while (history.children.length > 30) {
        history.lastElementChild.remove();
    }
}

// ------------------------------
// Event listeners
// ------------------------------

$("select-start").addEventListener("click", () => {
    setSelectionMode("start");

    setStatus("Select the knight's starting square.");
});

$("select-end").addEventListener("click", () => {
    setSelectionMode("end");

    setStatus("Select the destination square.");
});

$("find-btn").addEventListener("click", () => {
    calculatePath();
});

$("explore-btn").addEventListener(
    "click",
    animateExploration
);

$("legal-btn").addEventListener(
    "click",
    toggleLegalMoves
);

$("random-btn").addEventListener(
    "click",
    randomize
);

$("reset-btn").addEventListener(
    "click",
    resetBoard
);

$("previous-btn").addEventListener(
    "click",
    previousMove
);

$("next-btn").addEventListener(
    "click",
    nextMove
);

$("play-btn").addEventListener(
    "click",
    playPath
);

$("restart-btn").addEventListener("click", () => {
    stopAnimation();

    currentStep = 0;

    exploredSquares.clear();

    renderBoard();

    setStatus("Path animation reset.");
});

$("challenge-btn").addEventListener(
    "click",
    newChallenge
);

$("guess-btn").addEventListener(
    "click",
    submitGuess
);

$("guess-input").addEventListener("keydown", event => {
    if (event.key === "Enter") {
        submitGuess();
    }
});

$("clear-history-btn").addEventListener("click", () => {
    $("history").replaceChildren();
});

// ------------------------------
// Initialize KnightQuest
// ------------------------------

createBoard();

updateCoordinates();

updateChallengeStats();

calculatePath();

setSelectionMode("start");