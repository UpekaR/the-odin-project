import { GameController } from "./GameController.js";
import { DOMController } from "./DOMController.js";
import { SoundController } from "./SoundController.js";

const ui = new DOMController();
const sound = new SoundController();

let game = new GameController();

let placementPlayer = 0;
let selectedShip = null;
let orientation = "horizontal";

let busy = false;
let computerTimer = null;

const get = id => document.getElementById(id);

// ------------------------------
// Game configuration
// ------------------------------

function updateSettings() {
    const multiplayer = get("game-mode").value === "multi";

    get("difficulty-field").hidden = multiplayer;
    get("player-two-field").hidden = !multiplayer;
}

function prepareGame() {
    clearTimeout(computerTimer);

    game = new GameController(
        get("game-mode").value,
        get("difficulty").value,
        get("player-one").value.trim() || "Commander",
        get("player-two").value.trim() || "Captain"
    );

    placementPlayer = 0;
    selectedShip = null;
    orientation = "horizontal";
    busy = false;

    get("privacy-screen").hidden = true;
    get("result-screen").hidden = true;
    get("settings").hidden = true;

    ui.showPlacement();

    renderPlacement();

    sound.play("click");
}

function newGame() {
    clearTimeout(computerTimer);

    game.reset();

    placementPlayer = 0;
    selectedShip = null;
    orientation = "horizontal";
    busy = false;

    get("settings").hidden = false;
    get("privacy-screen").hidden = true;
    get("result-screen").hidden = true;

    ui.showPlacement();
    renderPlacement();
}

// ------------------------------
// Fleet placement
// ------------------------------

function renderPlacement() {
    const player = game.players[placementPlayer];

    const remaining = game.getRemainingFleet(
        placementPlayer
    );

    if (
        !selectedShip ||
        !remaining.some(ship => ship.name === selectedShip.name)
    ) {
        selectedShip = remaining[0] || null;
    }

    get("placement-title").textContent =
        `${player.name}'s Fleet`;

    get("placement-count").textContent =
        `${player.gameboard.ships.length} / 5 deployed`;

    get("rotate").textContent =
        orientation === "horizontal"
            ? "↻ Horizontal"
            : "↻ Vertical";

    get("start-battle").disabled =
        !game.isFleetReady(placementPlayer);

    get("start-battle").textContent =
        game.mode === "multi" && placementPlayer === 0
            ? "Confirm Fleet"
            : "Start Battle";

    ui.renderFleetSelection(
        remaining,
        selectedShip,
        selectShip
    );

    ui.renderBoard(
        get("placement-board"),
        player.gameboard,
        true,
        {
            placement: true,
            onClick: placeSelectedShip,
            onDrop: placeSelectedShip,
            onPreview: previewShip
        }
    );

    ui.setStatus(
        `${player.name}, prepare your fleet`,
        selectedShip
            ? `Place your ${selectedShip.name} ` +
              `(${selectedShip.length} squares).`
            : "Fleet ready. Awaiting battle orders.",
        "FLEET PLACEMENT"
    );
}

function selectShip(ship, rerender = true) {
    selectedShip = ship;

    sound.play("click");

    if (rerender) {
        renderPlacement();
    }
}

function previewShip(x, y) {
    ui.previewPlacement(
        game.players[placementPlayer].gameboard,
        selectedShip,
        x,
        y,
        orientation
    );
}

function placeSelectedShip(x, y) {
    if (game.phase !== "placement" || !selectedShip) {
        return;
    }

    const result = game.placeShip(
        placementPlayer,
        selectedShip.length,
        x,
        y,
        orientation,
        selectedShip.name
    );

    if (!result) {
        sound.play("error");

        ui.setStatus(
            "Invalid placement",
            "Ships cannot overlap or extend beyond the board.",
            "FLEET PLACEMENT"
        );

        return;
    }

    sound.play("placement");

    selectedShip = null;

    renderPlacement();
}

function rotateShip() {
    if (game.phase !== "placement") return;

    orientation = orientation === "horizontal"
        ? "vertical"
        : "horizontal";

    sound.play("rotate");

    renderPlacement();
}

function randomizeFleet() {
    if (game.randomizeFleet(placementPlayer)) {
        selectedShip = null;

        sound.play("placement");

        renderPlacement();
    }
}

function clearFleet() {
    if (game.clearFleet(placementPlayer)) {
        selectedShip = null;

        sound.play("click");

        renderPlacement();
    }
}

// ------------------------------
// Start battle
// ------------------------------

function startBattle() {
    if (!game.isFleetReady(placementPlayer)) {
        return;
    }

    if (game.mode === "multi" && placementPlayer === 0) {
        placementPlayer = 1;
        selectedShip = null;
        orientation = "horizontal";

        get("placement-section").hidden = true;

        ui.showPrivacy(
            game.players[1].name,
            "Pass the device to Player Two. " +
            "Player One's fleet is classified.",
            () => {
                ui.showPlacement();
                renderPlacement();
            }
        );

        return;
    }

    if (!game.startGame()) {
        sound.play("error");
        return;
    }

    sound.play("start");

    if (game.mode === "multi") {
        get("placement-section").hidden = true;

        ui.showPrivacy(
            game.players[0].name,
            "Both fleets are deployed. Prepare your first strike.",
            () => {
                ui.showBattle();
                renderBattle();
            }
        );
    } else {
        ui.showBattle();
        renderBattle();
    }
}

// ------------------------------
// Render battlefield
// ------------------------------

function renderBattle() {
    const viewerIndex = game.mode === "single"
        ? 0
        : game.currentPlayerIndex;

    const viewer = game.players[viewerIndex];
    const enemy = game.players[1 - viewerIndex];

    const canAttack =
        game.phase === "battle" &&
        !game.isComputerTurn() &&
        !busy;

    get("own-board-title").textContent =
        `${viewer.name}'s Fleet`;

    get("enemy-board-title").textContent =
        `${enemy.name}'s Fleet`;

    ui.renderBoard(
        get("own-board"),
        viewer.gameboard,
        true
    );

    ui.renderBoard(
        get("enemy-board"),
        enemy.gameboard,
        game.phase === "finished",
        {
            onClick: canAttack ? humanAttack : null
        }
    );

    ui.renderFleetStatus(
        get("own-fleet"),
        viewer.gameboard
    );

    ui.renderFleetStatus(
        get("enemy-fleet"),
        enemy.gameboard
    );

    ui.renderStatistics(
        game.getStatistics(viewerIndex)
    );

    ui.renderHistory(game.history);

    if (game.phase === "finished") {
        ui.setStatus(
            "Mission complete",
            `${game.winner.name} wins the battle.`,
            "BATTLE COMPLETE"
        );

    } else if (game.isComputerTurn()) {
        ui.setStatus(
            "Enemy targeting...",
            "The computer is preparing its next attack."
        );

    } else {
        ui.setStatus(
            `${viewer.name}, your turn`,
            "Select a coordinate in enemy waters."
        );
    }
}

// ------------------------------
// Attack processing
// ------------------------------

function attackMessage(result) {
    const coordinate = ui.coordinateName(
        ...result.coordinates
    );

    if (result.status === "sunk") {
        return `${coordinate}: ${result.ship.name} destroyed!`;
    }

    if (result.status === "hit") {
        return `${coordinate}: Direct hit!`;
    }

    return `${coordinate}: Missed shot.`;
}

function humanAttack(x, y) {
    if (
        busy ||
        game.phase !== "battle" ||
        game.isComputerTurn()
    ) {
        return;
    }

    const result = game.attack(x, y);

    if (result.status === "invalid") {
        sound.play("error");
        return;
    }

    sound.play(result.status);

    if (game.phase === "finished") {
        renderBattle();
        finishGame();
        return;
    }

    if (game.mode === "multi") {
        passDevice(result);
        return;
    }

    busy = true;

    renderBattle();

    ui.setStatus(
        attackMessage(result),
        "Enemy is preparing a counterattack."
    );

    computerTimer = setTimeout(computerAttack, 900);
}

function computerAttack() {
    if (!game.isComputerTurn()) {
        busy = false;
        return;
    }

    const result = game.computerTurn();

    busy = false;

    if (!result) {
        renderBattle();
        return;
    }

    sound.play(result.status);

    renderBattle();

    if (game.phase === "finished") {
        finishGame();
        return;
    }

    ui.setStatus(
        "Your turn, Commander",
        `Enemy attack — ${attackMessage(result)}`
    );
}

// ------------------------------
// Multiplayer privacy
// ------------------------------

function passDevice(result) {
    busy = true;

    const nextPlayer = game.getCurrentPlayer();

    // Hide the battlefield before changing perspectives.
    get("battle-section").hidden = true;

    get("own-board").replaceChildren();
    get("enemy-board").replaceChildren();

    ui.showPrivacy(
        nextPlayer.name,
        `${attackMessage(result)} ` +
        "Pass the device to the next commander.",
        () => {
            busy = false;

            ui.showBattle();
            renderBattle();
        }
    );
}

// ------------------------------
// Victory and defeat
// ------------------------------

function finishGame() {
    busy = false;

    clearTimeout(computerTimer);

    const winnerIndex = game.players.indexOf(
        game.winner
    );

    const victory = winnerIndex === 0;
    const multiplayer = game.mode === "multi";

    sound.play(
        victory || multiplayer
            ? "victory"
            : "defeat"
    );

    ui.showResult(
        game.winner,
        game.getStatistics(winnerIndex),
        victory,
        multiplayer
    );
}

// ------------------------------
// Event listeners
// ------------------------------

get("game-mode").addEventListener(
    "change", updateSettings
);

get("configure-game").addEventListener(
    "click", prepareGame
);

get("new-game").addEventListener(
    "click", newGame
);

get("rotate").addEventListener(
    "click", rotateShip
);

get("randomize").addEventListener(
    "click", randomizeFleet
);

get("clear-fleet").addEventListener(
    "click", clearFleet
);

get("start-battle").addEventListener(
    "click", startBattle
);

get("play-again").addEventListener(
    "click", newGame
);

get("view-results").addEventListener("click", () => {
    get("result-screen").hidden = true;
});

get("sound-toggle").addEventListener("click", () => {
    const enabled = sound.toggle();

    get("sound-toggle").textContent = enabled
        ? "🔊 Sound"
        : "🔇 Muted";

    if (enabled) {
        sound.play("click");
    }
});

get("volume").addEventListener("input", event => {
    sound.setVolume(Number(event.target.value));
});

document.addEventListener("keydown", event => {
    const editing = ["INPUT", "SELECT", "TEXTAREA"].includes(
        event.target.tagName
    );

    if (
        !editing &&
        event.key.toLowerCase() === "r" &&
        game.phase === "placement" &&
        get("privacy-screen").hidden
    ) {
        rotateShip();
    }
});

// ------------------------------
// Initialize application
// ------------------------------

updateSettings();
renderPlacement();