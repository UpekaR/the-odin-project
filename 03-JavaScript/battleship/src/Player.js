import { Gameboard } from "./Gameboard.js";

export class Player {
    constructor(name = "Player", type = "human") {
        this.name = name;
        this.type = type;

        this.gameboard = new Gameboard();

        this.resetStats();
    }

    resetStats() {
        this.stats = {
            shots: 0,
            hits: 0,
            misses: 0,
            sunk: 0
        };
    }

    attack(opponent, x, y) {
        const result = opponent.gameboard.receiveAttack(x, y);

        if (result.status === "invalid") {
            return result;
        }

        this.stats.shots++;

        if (result.status === "miss") {
            this.stats.misses++;
        } else {
            this.stats.hits++;
        }

        if (result.status === "sunk") {
            this.stats.sunk++;
        }

        return result;
    }

    getAccuracy() {
        if (this.stats.shots === 0) {
            return 0;
        }

        return Math.round(
            this.stats.hits / this.stats.shots * 100
        );
    }

    reset() {
        this.gameboard.reset();
        this.resetStats();
    }
}