// XOXO - Tic Tac Toe
// Little squares. Big rivalries.


// ========================================
// GAMEBOARD MODULE
// ========================================

const Gameboard = (() => {

    const board = Array(9).fill("");

    const winningCombinations = [
        [0, 1, 2],
        [3, 4, 5],
        [6, 7, 8],
        [0, 3, 6],
        [1, 4, 7],
        [2, 5, 8],
        [0, 4, 8],
        [2, 4, 6]
    ];


    function getBoard() {

        return [...board];

    }


    function placeMarker(index, marker) {

        if (!Number.isInteger(index) ||
            index < 0 ||
            index > 8 ||
            board[index] !== "") {

            return false;

        }

        board[index] = marker;

        return true;

    }


    function getWinningLine(currentBoard, marker) {

        return winningCombinations.find(combination => {

            return combination.every(index => {

                return currentBoard[index] === marker;

            });

        }) || null;

    }


    function isFull(currentBoard = board) {

        return currentBoard.every(cell => cell !== "");

    }


    function getEmptyCells(currentBoard = board) {

        const emptyCells = [];

        currentBoard.forEach((cell, index) => {

            if (cell === "") {

                emptyCells.push(index);

            }

        });

        return emptyCells;

    }


    function reset() {

        board.fill("");

    }


    return {
        getBoard,
        placeMarker,
        getWinningLine,
        isFull,
        getEmptyCells,
        reset
    };

})();


// ========================================
// PLAYER FACTORY
// ========================================

function createPlayer(name, marker, isComputer = false) {

    return {
        name,
        marker,
        isComputer
    };

}


// ========================================
// GAME CONTROLLER
// ========================================

const GameController = (() => {

    let players = [
        createPlayer("Player 1", "X"),
        createPlayer("Player 2", "O")
    ];

    let currentPlayerIndex = 0;

    let gameOver = false;
    let result = null;

    let round = 1;

    let scores = {
        X: 0,
        O: 0,
        draw: 0
    };

    let history = [];


    function getCurrentPlayer() {

        return players[currentPlayerIndex];

    }


    function getPlayers() {

        return players.map(player => ({ ...player }));

    }


    function getScores() {

        return { ...scores };

    }


    function getHistory() {

        return history.map(item => ({ ...item }));

    }


    function getRound() {

        return round;

    }


    function isGameOver() {

        return gameOver;

    }


    function getResult() {

        return result;

    }


    function switchPlayer() {

        currentPlayerIndex =
            currentPlayerIndex === 0 ? 1 : 0;

    }


    function finishGame(winner, winningLine = null) {

        gameOver = true;

        if (winner) {

            scores[winner.marker]++;

            result = {
                type: "win",
                winner,
                winningLine
            };

            history.unshift({
                round,
                type: "win",
                name: winner.name,
                marker: winner.marker,
                date: new Date().toISOString()
            });

        } else {

            scores.draw++;

            result = {
                type: "draw"
            };

            history.unshift({
                round,
                type: "draw",
                name: "Draw",
                marker: "",
                date: new Date().toISOString()
            });

        }

        saveProgress();

    }


    function playRound(index) {

        if (gameOver) {

            return false;

        }

        const player = getCurrentPlayer();

        const validMove = Gameboard.placeMarker(
            index,
            player.marker
        );

        if (!validMove) {

            return false;

        }

        const board = Gameboard.getBoard();

        const winningLine = Gameboard.getWinningLine(
            board,
            player.marker
        );

        if (winningLine) {

            finishGame(player, winningLine);

        } else if (Gameboard.isFull()) {

            finishGame(null);

        } else {

            switchPlayer();

        }

        return true;

    }


    function restartRound() {

        // A completed round cannot be replayed for extra points.

        if (gameOver) {

            round++;

        }

        Gameboard.reset();

        currentPlayerIndex = 0;
        gameOver = false;
        result = null;

        saveProgress();

    }


    function nextRound() {

        if (!gameOver) {

            return false;

        }

        restartRound();

        return true;

    }


    function startGame(nameOne, nameTwo, mode) {

        players = [
            createPlayer(nameOne, "X"),
            createPlayer(
                mode === "computer" ? "Computer" : nameTwo,
                "O",
                mode === "computer"
            )
        ];

        scores = {
            X: 0,
            O: 0,
            draw: 0
        };

        history = [];
        round = 1;

        Gameboard.reset();

        currentPlayerIndex = 0;
        gameOver = false;
        result = null;

        saveProgress();

    }


    function resetScores() {

        scores = {
            X: 0,
            O: 0,
            draw: 0
        };

        history = [];
        round = 1;

        Gameboard.reset();

        currentPlayerIndex = 0;
        gameOver = false;
        result = null;

        saveProgress();

    }


    function saveProgress() {

        try {

            localStorage.setItem(
                "xoxo-progress",
                JSON.stringify({
                    players,
                    scores,
                    history,
                    round,
                    gameOver
                })
            );

        } catch (error) {

            console.error("Could not save game:", error);

        }

    }


    function loadProgress() {

        try {

            const saved = localStorage.getItem("xoxo-progress");

            if (!saved) {

                return;

            }

            const data = JSON.parse(saved);

            players = data.players || players;
            scores = data.scores || scores;
            history = data.history || [];

            round = data.round || 1;

            // Start a fresh round if the previous one ended.

            if (data.gameOver) {

                round++;

            }

            Gameboard.reset();

            currentPlayerIndex = 0;
            gameOver = false;
            result = null;

            saveProgress();

        } catch (error) {

            console.error("Could not load game:", error);

        }

    }


    return {
        getCurrentPlayer,
        getPlayers,
        getScores,
        getHistory,
        getRound,
        getResult,
        isGameOver,
        playRound,
        restartRound,
        nextRound,
        startGame,
        resetScores,
        loadProgress
    };

})();


// ========================================
// COMPUTER PLAYER
// ========================================

const ComputerPlayer = (() => {


    // Easy difficulty - choose a random empty cell

    function randomMove(board) {

        const emptyCells = Gameboard.getEmptyCells(board);

        const randomIndex = Math.floor(
            Math.random() * emptyCells.length
        );

        return emptyCells[randomIndex];

    }


    // Find a move that would win immediately

    function findWinningMove(board, marker) {

        const emptyCells = Gameboard.getEmptyCells(board);

        for (const index of emptyCells) {

            const testBoard = [...board];

            testBoard[index] = marker;

            if (Gameboard.getWinningLine(testBoard, marker)) {

                return index;

            }

        }

        return null;

    }


    // Medium difficulty - win, block or choose a good position

    function strategicMove(board) {

        const winningMove = findWinningMove(board, "O");

        if (winningMove !== null) {

            return winningMove;

        }

        const blockingMove = findWinningMove(board, "X");

        if (blockingMove !== null) {

            return blockingMove;

        }

        if (board[4] === "") {

            return 4;

        }

        const corners = [0, 2, 6, 8].filter(index => {

            return board[index] === "";

        });

        if (corners.length > 0) {

            return corners[
                Math.floor(Math.random() * corners.length)
            ];

        }

        return randomMove(board);

    }


    // Hard difficulty - Minimax algorithm

    function minimax(board, isMaximising, depth) {

        if (Gameboard.getWinningLine(board, "O")) {

            return 10 - depth;

        }

        if (Gameboard.getWinningLine(board, "X")) {

            return depth - 10;

        }

        if (Gameboard.isFull(board)) {

            return 0;

        }

        const emptyCells = Gameboard.getEmptyCells(board);


        if (isMaximising) {

            let bestScore = -Infinity;

            for (const index of emptyCells) {

                board[index] = "O";

                const score = minimax(
                    board,
                    false,
                    depth + 1
                );

                board[index] = "";

                bestScore = Math.max(bestScore, score);

            }

            return bestScore;

        } else {

            let bestScore = Infinity;

            for (const index of emptyCells) {

                board[index] = "X";

                const score = minimax(
                    board,
                    true,
                    depth + 1
                );

                board[index] = "";

                bestScore = Math.min(bestScore, score);

            }

            return bestScore;

        }

    }


    function bestMove(board) {

        let bestScore = -Infinity;
        let move = null;

        const emptyCells = Gameboard.getEmptyCells(board);

        for (const index of emptyCells) {

            board[index] = "O";

            const score = minimax(board, false, 0);

            board[index] = "";

            if (score > bestScore) {

                bestScore = score;
                move = index;

            }

        }

        return move;

    }


    function chooseMove(difficulty) {

        const board = Gameboard.getBoard();

        if (difficulty === "hard") {

            return bestMove(board);

        }

        if (difficulty === "medium") {

            return strategicMove(board);

        }

        return randomMove(board);

    }


    return {
        chooseMove
    };

})();


// ========================================
// SOUND EFFECTS
// ========================================

const SoundController = (() => {

    let enabled = false;
    let audioContext = null;


    try {

        enabled = localStorage.getItem("xoxo-sound") === "true";

    } catch (error) {

        console.error("Could not load sound preference.");

    }


    function playTone(frequency, duration, delay = 0) {

        if (!enabled) {

            return;

        }

        try {

            const AudioContext =
                window.AudioContext || window.webkitAudioContext;

            if (!AudioContext) {

                return;

            }

            if (!audioContext) {

                audioContext = new AudioContext();

            }

            if (audioContext.state === "suspended") {

                audioContext.resume().catch(() => {});

            }

            const oscillator = audioContext.createOscillator();
            const gain = audioContext.createGain();

            oscillator.type = "sine";
            oscillator.frequency.value = frequency;

            const startTime = audioContext.currentTime + delay;

            gain.gain.setValueAtTime(0.06, startTime);

            gain.gain.exponentialRampToValueAtTime(
                0.001,
                startTime + duration
            );

            oscillator.connect(gain);
            gain.connect(audioContext.destination);

            oscillator.start(startTime);
            oscillator.stop(startTime + duration);

        } catch (error) {

            console.error("Sound unavailable.");

        }

    }


    function playMove() {

        playTone(440, 0.12);

    }


    function playWin() {

        playTone(523, 0.2);
        playTone(659, 0.2, 0.15);
        playTone(784, 0.35, 0.3);

    }


    function playDraw() {

        playTone(392, 0.2);
        playTone(330, 0.25, 0.15);

    }


    function toggle() {

        enabled = !enabled;

        try {

            localStorage.setItem("xoxo-sound", enabled);

        } catch (error) {

            console.error("Could not save sound preference.");

        }

        if (enabled) {

            playMove();

        }

        return enabled;

    }


    function isEnabled() {

        return enabled;

    }


    return {
        playMove,
        playWin,
        playDraw,
        toggle,
        isEnabled
    };

})();


// ========================================
// DISPLAY CONTROLLER
// ========================================

const DisplayController = (() => {

    const cells = document.querySelectorAll(".cell");

    const settingsForm = document.getElementById("settings-form");

    const gameMode = document.getElementById("game-mode");
    const difficulty = document.getElementById("difficulty");

    const playerOne = document.getElementById("player-one");
    const playerTwo = document.getElementById("player-two");

    const statusMessage = document.getElementById("status-message");
    const statusDescription = document.getElementById("status-description");
    const turnIndicator = document.getElementById("turn-indicator");

    const historyList = document.getElementById("history-list");

    const themeToggle = document.getElementById("theme-toggle");
    const soundToggle = document.getElementById("sound-toggle");

    const nextRoundButton = document.getElementById("next-round");

    let computerThinking = false;
    let computerTimer = null;

    let currentDifficulty = "easy";
    let theme = "light";


    function refreshIcons() {

        if (window.lucide) {

            lucide.createIcons();

        }

    }


    function escapeHTML(text) {

        return String(text)
            .replaceAll("&", "&amp;")
            .replaceAll("<", "&lt;")
            .replaceAll(">", "&gt;")
            .replaceAll('"', "&quot;")
            .replaceAll("'", "&#39;");

    }


    // Display the current gameboard

    function renderBoard() {

        const board = Gameboard.getBoard();
        const result = GameController.getResult();

        cells.forEach((cell, index) => {

            const marker = board[index];

            cell.textContent = marker;

            cell.classList.remove(
                "x",
                "o",
                "winning",
                "draw"
            );

            if (marker) {

                cell.classList.add(marker.toLowerCase());

            }

            cell.disabled =
                marker !== "" ||
                GameController.isGameOver() ||
                computerThinking ||
                GameController.getCurrentPlayer().isComputer;

            const row = Math.floor(index / 3) + 1;
            const column = index % 3 + 1;

            cell.setAttribute(
                "aria-label",
                `Row ${row}, column ${column}: ${marker || "empty"}`
            );


            if (result && result.type === "win") {

                if (result.winningLine.includes(index)) {

                    cell.classList.add("winning");

                }

            } else if (result && result.type === "draw") {

                cell.classList.add("draw");

            }

        });

    }


    // Update the current player or game result

    function renderStatus() {

        const player = GameController.getCurrentPlayer();
        const result = GameController.getResult();

        turnIndicator.className = "turn-indicator";

        if (result && result.type === "win") {

            const winner = result.winner;

            turnIndicator.textContent = "♡";

            turnIndicator.classList.add(
                winner.marker === "X" ? "marker-x" : "marker-o"
            );

            statusMessage.textContent = `${winner.name} wins!`;

            statusDescription.textContent =
                "Three in a row. Nicely played!";

        } else if (result && result.type === "draw") {

            turnIndicator.textContent = "=";

            statusMessage.textContent = "It's a draw!";

            statusDescription.textContent =
                "Great minds think alike.";

        } else {

            turnIndicator.textContent = player.marker;

            turnIndicator.classList.add(
                player.marker === "X" ? "marker-x" : "marker-o"
            );

            if (computerThinking) {

                statusMessage.textContent = "Computer is thinking...";

                statusDescription.textContent =
                    "Let's see what happens next.";

            } else {

                statusMessage.textContent = `${player.name}'s turn`;

                statusDescription.textContent =
                    "Pick an empty square to make your move.";

            }

        }

        nextRoundButton.disabled = !GameController.isGameOver();

        document.getElementById("round-number").textContent =
            GameController.getRound();

    }


    // Update scores

    function renderScores() {

        const players = GameController.getPlayers();
        const scores = GameController.getScores();

        document.getElementById("score-name-x").textContent =
            players[0].name;

        document.getElementById("score-name-o").textContent =
            players[1].name;

        document.getElementById("score-x").textContent =
            scores.X;

        document.getElementById("score-o").textContent =
            scores.O;

        document.getElementById("score-draw").textContent =
            scores.draw;

    }


    // Display previous matches

    function renderHistory() {

        const history = GameController.getHistory();

        historyList.innerHTML = "";

        if (history.length === 0) {

            historyList.innerHTML = `
                <div class="empty-history">

                    <i data-lucide="history"></i>

                    <p>No matches yet.</p>

                    <p>Your little victories will appear here.</p>

                </div>
            `;

            refreshIcons();

            return;

        }

        history.forEach(match => {

            const item = document.createElement("article");

            item.classList.add("history-item");

            const markerClass =
                match.marker === "X" ? "marker-x" : "marker-o";

            const date = new Date(match.date).toLocaleDateString(
                "en-GB",
                {
                    day: "numeric",
                    month: "short"
                }
            );

            item.innerHTML = `

                <div class="history-icon ${match.type === "win" ? markerClass : ""}">
                    ${match.type === "draw" ? "=" : match.marker}
                </div>

                <div>

                    <strong>
                        ${match.type === "draw"
                            ? "It's a draw"
                            : `${escapeHTML(match.name)} won`}
                    </strong>

                    <p>Round ${match.round} · ${date}</p>

                </div>

            `;

            historyList.appendChild(item);

        });

    }


    function renderGame() {

        renderBoard();
        renderStatus();
        renderScores();
        renderHistory();

        refreshIcons();

    }


    // Play the appropriate sound after a move

    function playResultSound() {

        const result = GameController.getResult();

        if (!result) {

            SoundController.playMove();

        } else if (result.type === "win") {

            SoundController.playWin();

        } else {

            SoundController.playDraw();

        }

    }


    // Cancel a pending computer move

    function cancelComputerMove() {

        clearTimeout(computerTimer);

        computerTimer = null;
        computerThinking = false;

    }


    // Let the computer play

    function playComputerTurn() {

        if (GameController.isGameOver() ||
            !GameController.getCurrentPlayer().isComputer) {

            return;

        }

        computerThinking = true;

        renderGame();

        computerTimer = setTimeout(() => {

            computerTimer = null;

            const move = ComputerPlayer.chooseMove(
                currentDifficulty
            );

            if (Number.isInteger(move)) {

                GameController.playRound(move);

                playResultSound();

            }

            computerThinking = false;

            renderGame();

        }, 500);

    }


    // Handle a player's move

    function handleCellClick(event) {

        if (computerThinking ||
            GameController.isGameOver() ||
            GameController.getCurrentPlayer().isComputer) {

            return;

        }

        const index = Number(event.currentTarget.dataset.index);

        const validMove = GameController.playRound(index);

        if (!validMove) {

            return;

        }

        playResultSound();

        renderGame();

        playComputerTurn();

    }


    // Show settings for the selected game mode

    function updateGameMode() {

        const computerMode = gameMode.value === "computer";

        document.getElementById("player-two-group").hidden =
            computerMode;

        document.getElementById("difficulty-group").hidden =
            !computerMode;

    }


    // Start a new match

    function startNewGame(event) {

        event.preventDefault();

        const scores = GameController.getScores();

        const hasProgress =
            scores.X > 0 ||
            scores.O > 0 ||
            scores.draw > 0 ||
            Gameboard.getBoard().some(cell => cell !== "");

        if (hasProgress) {

            const confirmed = confirm(
                "Start a new match? Your current scores and history will be cleared."
            );

            if (!confirmed) {

                return;

            }

        }

        cancelComputerMove();

        const nameOne = playerOne.value.trim() || "Player 1";
        const nameTwo = playerTwo.value.trim() || "Player 2";

        currentDifficulty = difficulty.value;

        GameController.startGame(
            nameOne,
            nameTwo,
            gameMode.value
        );

        try {

            localStorage.setItem(
                "xoxo-difficulty",
                currentDifficulty
            );

        } catch (error) {

            console.error("Could not save difficulty.");

        }

        renderGame();

    }


    // Light and dark mode

    function applyTheme() {

        document.documentElement.dataset.theme = theme;

        themeToggle.innerHTML = `
            <i data-lucide="${theme === "dark" ? "sun" : "moon"}"></i>
        `;

        themeToggle.title =
            theme === "dark"
                ? "Switch to light mode"
                : "Switch to dark mode";

        themeToggle.setAttribute("aria-label", themeToggle.title);

        try {

            localStorage.setItem("xoxo-theme", theme);

        } catch (error) {

            console.error("Could not save theme.");

        }

        refreshIcons();

    }


    function updateSoundButton() {

        const enabled = SoundController.isEnabled();

        soundToggle.innerHTML = `
            <i data-lucide="${enabled ? "volume-2" : "volume-x"}"></i>
        `;

        soundToggle.title =
            enabled ? "Mute sound" : "Enable sound";

        soundToggle.setAttribute(
            "aria-label",
            soundToggle.title
        );

        soundToggle.setAttribute("aria-pressed", enabled);

        refreshIcons();

    }


    // Load saved settings

    function loadSettings() {

        try {

            theme = localStorage.getItem("xoxo-theme") || "light";

            currentDifficulty =
                localStorage.getItem("xoxo-difficulty") || "easy";

        } catch (error) {

            console.error("Could not load settings.");

        }

        const players = GameController.getPlayers();

        playerOne.value = players[0].name;

        playerTwo.value = players[1].isComputer
            ? ""
            : players[1].name;

        gameMode.value = players[1].isComputer
            ? "computer"
            : "two-player";

        difficulty.value = currentDifficulty;

        updateGameMode();

    }


    // Event listeners

    function addEventListeners() {

        cells.forEach(cell => {

            cell.addEventListener("click", handleCellClick);

        });

        gameMode.addEventListener("change", updateGameMode);

        settingsForm.addEventListener("submit", startNewGame);


        document.getElementById("restart-round")
            .addEventListener("click", () => {

                cancelComputerMove();

                GameController.restartRound();

                renderGame();

            });


        nextRoundButton.addEventListener("click", () => {

            cancelComputerMove();

            GameController.nextRound();

            renderGame();

        });


        document.getElementById("reset-scores")
            .addEventListener("click", () => {

                const confirmed = confirm(
                    "Reset all scores and match history?"
                );

                if (!confirmed) {

                    return;

                }

                cancelComputerMove();

                GameController.resetScores();

                renderGame();

            });


        themeToggle.addEventListener("click", () => {

            theme = theme === "dark" ? "light" : "dark";

            applyTheme();

        });


        soundToggle.addEventListener("click", () => {

            SoundController.toggle();

            updateSoundButton();

        });

    }


    // Initialise the application

    function init() {

        GameController.loadProgress();

        loadSettings();

        addEventListeners();

        applyTheme();

        updateSoundButton();

        renderGame();

    }


    return {
        init
    };

})();


// ========================================
// START APPLICATION
// ========================================

DisplayController.init();