export class Ship {
    constructor(length) {
        if (
            !Number.isInteger(length) ||
            length <= 0
        ) {
            throw new Error("Invalid ship length");
        }

        this.length = length;
        this.hits = 0;
    }

    hit() {
        if (!this.isSunk()) {
            this.hits++;
        }
    }

    isSunk() {
        return this.hits >= this.length;
    }
}