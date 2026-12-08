export class ComputerAI {
    constructor(difficulty = "medium") {
        if (!["easy", "medium", "hard"].includes(difficulty)) {
            throw new Error("Invalid difficulty");
        }

        this.difficulty = difficulty;

        this.reset();
    }

    reset() {
        this.hits = [];
    }

    randomChoice(array) {
        if (array.length === 0) {
            return null;
        }

        const index = Math.floor(
            Math.random() * array.length
        );

        return array[index];
    }

    samePosition(first, second) {
        return (
            first[0] === second[0] &&
            first[1] === second[1]
        );
    }

    isAvailable(board, position) {
        const [x, y] = position;

        return (
            board.isValidCoordinate(x, y) &&
            !board.hasBeenAttacked(x, y)
        );
    }

    uniquePositions(positions) {
        const seen = new Set();

        return positions.filter(position => {
            const key = position.join(",");

            if (seen.has(key)) {
                return false;
            }

            seen.add(key);

            return true;
        });
    }

    getAdjacentTargets(board) {
        const targets = [];

        for (const [x, y] of this.hits) {
            const neighbors = [
                [x + 1, y],
                [x - 1, y],
                [x, y + 1],
                [x, y - 1]
            ];

            for (const position of neighbors) {
                if (this.isAvailable(board, position)) {
                    targets.push(position);
                }
            }
        }

        return this.uniquePositions(targets);
    }

    getDirectionalTargets(board) {
        const targets = [];

        for (let i = 0; i < this.hits.length; i++) {
            for (let j = i + 1; j < this.hits.length; j++) {
                const [x1, y1] = this.hits[i];
                const [x2, y2] = this.hits[j];

                if (y1 === y2 && Math.abs(x1 - x2) === 1) {
                    targets.push(
                        [Math.min(x1, x2) - 1, y1],
                        [Math.max(x1, x2) + 1, y1]
                    );
                }

                if (x1 === x2 && Math.abs(y1 - y2) === 1) {
                    targets.push(
                        [x1, Math.min(y1, y2) - 1],
                        [x1, Math.max(y1, y2) + 1]
                    );
                }
            }
        }

        return this.uniquePositions(targets).filter(
            position => this.isAvailable(board, position)
        );
    }

    chooseAttack(board) {
        const available = board.getAvailableAttacks();

        if (available.length === 0) {
            return null;
        }

        if (this.difficulty === "easy") {
            return this.randomChoice(available);
        }

        if (this.difficulty === "hard") {
            const directional =
                this.getDirectionalTargets(board);

            if (directional.length > 0) {
                return this.randomChoice(directional);
            }
        }

        const adjacent = this.getAdjacentTargets(board);

        if (adjacent.length > 0) {
            return this.randomChoice(adjacent);
        }

        if (this.difficulty === "hard") {
            const checkerboard = available.filter(
                ([x, y]) => (x + y) % 2 === 0
            );

            if (checkerboard.length > 0) {
                return this.randomChoice(checkerboard);
            }
        }

        return this.randomChoice(available);
    }

    recordResult(result) {
        if (result.status === "hit") {
            this.hits.push([...result.coordinates]);
        }

        if (result.status === "sunk") {
            const sunkCoordinates = result.ship.coordinates;

            this.hits = this.hits.filter(hit => {
                return !sunkCoordinates.some(position => {
                    return this.samePosition(hit, position);
                });
            });
        }
    }
}