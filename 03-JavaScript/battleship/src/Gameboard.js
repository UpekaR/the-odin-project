import { Ship } from "./Ship.js";

export const FLEET = [
    { name: "Carrier", length: 5 },
    { name: "Battleship", length: 4 },
    { name: "Cruiser", length: 3 },
    { name: "Submarine", length: 3 },
    { name: "Destroyer", length: 2 }
];

export class Gameboard {
    constructor() {
        this.size = 10;
        this.reset();
    }

    reset() {
        this.grid = Array.from(
            { length: this.size },
            () => Array(this.size).fill(null)
        );

        this.ships = [];
        this.missedAttacks = [];
        this.attacks = new Set();
    }

    isValidCoordinate(x, y) {
        return (
            Number.isInteger(x) &&
            Number.isInteger(y) &&
            x >= 0 &&
            x < this.size &&
            y >= 0 &&
            y < this.size
        );
    }

    coordinateKey(x, y) {
        return `${x},${y}`;
    }

    getShipCoordinates(length, x, y, orientation) {
        const coordinates = [];

        for (let i = 0; i < length; i++) {
            const nextX =
                orientation === "horizontal" ? x + i : x;

            const nextY =
                orientation === "vertical" ? y + i : y;

            coordinates.push([nextX, nextY]);
        }

        return coordinates;
    }

    canPlaceShip(length, x, y, orientation = "horizontal") {
        if (
            !Number.isInteger(length) ||
            length <= 0 ||
            length > this.size
        ) {
            return false;
        }

        if (!this.isValidCoordinate(x, y)) {
            return false;
        }

        if (
            orientation !== "horizontal" &&
            orientation !== "vertical"
        ) {
            return false;
        }

        const coordinates = this.getShipCoordinates(
            length,
            x,
            y,
            orientation
        );

        return coordinates.every(([cx, cy]) => {
            return (
                this.isValidCoordinate(cx, cy) &&
                this.grid[cy][cx] === null
            );
        });
    }

    placeShip(
        length,
        x,
        y,
        orientation = "horizontal",
        name = "Ship"
    ) {
        if (!this.canPlaceShip(length, x, y, orientation)) {
            return false;
        }

        const ship = new Ship(length);

        ship.name = name;
        ship.orientation = orientation;

        ship.coordinates = this.getShipCoordinates(
            length,
            x,
            y,
            orientation
        );

        for (const [cx, cy] of ship.coordinates) {
            this.grid[cy][cx] = ship;
        }

        this.ships.push(ship);

        return ship;
    }

    hasBeenAttacked(x, y) {
        return this.attacks.has(
            this.coordinateKey(x, y)
        );
    }

    receiveAttack(x, y) {
        if (
            !this.isValidCoordinate(x, y) ||
            this.hasBeenAttacked(x, y)
        ) {
            return {
                status: "invalid",
                coordinates: [x, y]
            };
        }

        this.attacks.add(
            this.coordinateKey(x, y)
        );

        const ship = this.grid[y][x];

        if (ship === null) {
            this.missedAttacks.push([x, y]);

            return {
                status: "miss",
                coordinates: [x, y]
            };
        }

        ship.hit();

        return {
            status: ship.isSunk() ? "sunk" : "hit",
            coordinates: [x, y],
            ship
        };
    }

    getAvailableAttacks() {
        const available = [];

        for (let y = 0; y < this.size; y++) {
            for (let x = 0; x < this.size; x++) {
                if (!this.hasBeenAttacked(x, y)) {
                    available.push([x, y]);
                }
            }
        }

        return available;
    }

    allShipsSunk() {
        return (
            this.ships.length > 0 &&
            this.ships.every(ship => ship.isSunk())
        );
    }

    getRemainingShips() {
        return this.ships.filter(
            ship => !ship.isSunk()
        ).length;
    }

    getCellStatus(x, y, revealShips = false) {
        if (!this.isValidCoordinate(x, y)) {
            return "invalid";
        }

        const ship = this.grid[y][x];
        const attacked = this.hasBeenAttacked(x, y);

        if (attacked) {
            if (ship === null) {
                return "miss";
            }

            return ship.isSunk() ? "sunk" : "hit";
        }

        if (ship !== null && revealShips) {
            return "ship";
        }

        return "water";
    }

    getValidPlacements(length) {
        const placements = [];

        for (let y = 0; y < this.size; y++) {
            for (let x = 0; x < this.size; x++) {
                for (const orientation of [
                    "horizontal",
                    "vertical"
                ]) {
                    if (
                        this.canPlaceShip(
                            length,
                            x,
                            y,
                            orientation
                        )
                    ) {
                        placements.push({
                            x,
                            y,
                            orientation
                        });
                    }
                }
            }
        }

        return placements;
    }

    randomizeFleet() {
        this.reset();

        for (const { name, length } of FLEET) {
            const placements =
                this.getValidPlacements(length);

            if (placements.length === 0) {
                this.reset();

                throw new Error(
                    "Unable to place complete fleet"
                );
            }

            const index = Math.floor(
                Math.random() * placements.length
            );

            const { x, y, orientation } =
                placements[index];

            this.placeShip(
                length,
                x,
                y,
                orientation,
                name
            );
        }

        return this.ships;
    }
}