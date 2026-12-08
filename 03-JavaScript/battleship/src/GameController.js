import { Player } from "./Player.js";
import { ComputerAI } from "./ComputerAI.js";
import { FLEET } from "./Gameboard.js";

export class GameController {
    constructor(
        mode = "single",
        difficulty = "medium",
        playerOneName = "Commander",
        playerTwoName = "Captain"
    ) {
        if (!["single", "multi"].includes(mode)) {
            throw new Error("Invalid game mode");
        }

        this.mode = mode;
        this.difficulty = difficulty;

        this.players = [
            new Player(playerOneName, "human"),

            new Player(
                mode === "single"
                    ? "Computer"
                    : playerTwoName,

                mode === "single"
                    ? "computer"
                    : "human"
            )
        ];

        this.ai = new ComputerAI(difficulty);

        this.reset();
    }

    // ------------------------------
    // Game state
    // ------------------------------

    reset() {
        this.players.forEach(player => {
            player.reset();
        });

        this.ai.reset();

        this.phase = "placement";
        this.currentPlayerIndex = 0;
        this.winner = null;
        this.history = [];
    }

    getCurrentPlayer() {
        return this.players[this.currentPlayerIndex];
    }

    getOpponent() {
        return this.players[1 - this.currentPlayerIndex];
    }

    switchTurn() {
        this.currentPlayerIndex =
            1 - this.currentPlayerIndex;
    }

    isComputerTurn() {
        return (
            this.phase === "battle" &&
            this.getCurrentPlayer().type === "computer"
        );
    }

    // ------------------------------
    // Fleet placement
    // ------------------------------

    getRemainingFleet(playerIndex) {
        const player = this.players[playerIndex];

        if (!player) {
            return [];
        }

        const remaining = FLEET.map(ship => ({
            ...ship
        }));

        for (const ship of player.gameboard.ships) {
            const index = remaining.findIndex(
                item => item.name === ship.name &&
                        item.length === ship.length
            );

            if (index !== -1) {
                remaining.splice(index, 1);
            } else {
                const lengthIndex = remaining.findIndex(
                    item => item.length === ship.length
                );

                if (lengthIndex !== -1) {
                    remaining.splice(lengthIndex, 1);
                }
            }
        }

        return remaining;
    }

    placeShip(
        playerIndex,
        length,
        x,
        y,
        orientation = "horizontal",
        name = null
    ) {
        if (
            this.phase !== "placement" ||
            !this.players[playerIndex]
        ) {
            return false;
        }

        const remaining =
            this.getRemainingFleet(playerIndex);

        const selected = remaining.find(ship => {
            return (
                ship.length === length &&
                (name === null || ship.name === name)
            );
        });

        if (!selected) {
            return false;
        }

        return this.players[playerIndex]
            .gameboard.placeShip(
                length,
                x,
                y,
                orientation,
                selected.name
            );
    }

    randomizeFleet(playerIndex) {
        if (
            this.phase !== "placement" ||
            !this.players[playerIndex]
        ) {
            return false;
        }

        this.players[playerIndex]
            .gameboard.randomizeFleet();

        return true;
    }

    clearFleet(playerIndex) {
        if (
            this.phase !== "placement" ||
            !this.players[playerIndex]
        ) {
            return false;
        }

        this.players[playerIndex].gameboard.reset();

        return true;
    }

    isFleetReady(playerIndex) {
        const player = this.players[playerIndex];

        if (!player) {
            return false;
        }

        const lengths = player.gameboard.ships
            .map(ship => ship.length)
            .sort((a, b) => a - b);

        const required = FLEET
            .map(ship => ship.length)
            .sort((a, b) => a - b);

        return (
            lengths.length === required.length &&
            lengths.every(
                (length, index) => length === required[index]
            )
        );
    }

    // ------------------------------
    // Start battle
    // ------------------------------

    startGame() {
        if (this.phase !== "placement") {
            return false;
        }

        if (!this.isFleetReady(0)) {
            return false;
        }

        if (this.mode === "single") {
            this.randomizeFleet(1);
        }

        if (!this.isFleetReady(1)) {
            return false;
        }

        this.phase = "battle";
        this.currentPlayerIndex = 0;

        return true;
    }

    // ------------------------------
    // Human attacks
    // ------------------------------

    attack(x, y) {
        if (
            this.phase !== "battle" ||
            this.isComputerTurn()
        ) {
            return {
                status: "invalid",
                coordinates: [x, y]
            };
        }

        return this.executeAttack(x, y);
    }

    // ------------------------------
    // Computer attacks
    // ------------------------------

    computerTurn() {
        if (!this.isComputerTurn()) {
            return null;
        }

        const opponent = this.getOpponent();

        const position = this.ai.chooseAttack(
            opponent.gameboard
        );

        if (!position) {
            return null;
        }

        const result = this.executeAttack(...position);

        this.ai.recordResult(result);

        return result;
    }

    // ------------------------------
    // Process attacks
    // ------------------------------

    executeAttack(x, y) {
        if (this.phase !== "battle") {
            return {
                status: "invalid",
                coordinates: [x, y]
            };
        }

        const attacker = this.getCurrentPlayer();
        const opponent = this.getOpponent();

        const result = attacker.attack(
            opponent,
            x,
            y
        );

        if (result.status === "invalid") {
            return result;
        }

        this.recordAttack(
            attacker,
            opponent,
            result
        );

        if (opponent.gameboard.allShipsSunk()) {
            this.winner = attacker;
            this.phase = "finished";
        } else {
            this.switchTurn();
        }

        return result;
    }

    // ------------------------------
    // Battle history
    // ------------------------------

    recordAttack(attacker, opponent, result) {
        this.history.push({
            turn: this.history.length + 1,
            attacker: attacker.name,
            defender: opponent.name,
            coordinates: [...result.coordinates],
            status: result.status,

            ship: result.status === "sunk"
                ? result.ship.name
                : null
        });
    }

    // ------------------------------
    // Game statistics
    // ------------------------------

    getStatistics(playerIndex) {
        const player = this.players[playerIndex];

        if (!player) {
            return null;
        }

        return {
            name: player.name,
            shots: player.stats.shots,
            hits: player.stats.hits,
            misses: player.stats.misses,
            sunk: player.stats.sunk,
            accuracy: player.getAccuracy(),

            remainingShips:
                player.gameboard.getRemainingShips()
        };
    }
}