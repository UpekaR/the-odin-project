import { Gameboard } from "../src/Gameboard.js";
import { Ship } from "../src/Ship.js";

describe("Gameboard", () => {
    let board;

    beforeEach(() => {
        board = new Gameboard();
    });

    describe("Initialization", () => {
        test("creates a 10x10 board", () => {
            expect(board.grid.length).toBe(10);

            board.grid.forEach(row => {
                expect(row.length).toBe(10);
            });
        });

        test("starts with empty cells", () => {
            expect(
                board.grid.flat().every(cell => cell === null)
            ).toBe(true);
        });

        test("starts without ships", () => {
            expect(board.ships).toHaveLength(0);
        });

        test("starts without missed attacks", () => {
            expect(board.missedAttacks).toHaveLength(0);
        });
    });

    describe("Ship placement", () => {
        test("places a horizontal ship", () => {
            const ship = board.placeShip(3, 2, 2);

            expect(ship).toBeInstanceOf(Ship);
            expect(board.grid[2][2]).toBe(ship);
            expect(board.grid[2][3]).toBe(ship);
            expect(board.grid[2][4]).toBe(ship);
        });

        test("places a vertical ship", () => {
            const ship = board.placeShip(3, 2, 2, "vertical");

            expect(board.grid[2][2]).toBe(ship);
            expect(board.grid[3][2]).toBe(ship);
            expect(board.grid[4][2]).toBe(ship);
        });

        test("adds placed ships to the fleet", () => {
            board.placeShip(3, 0, 0);

            expect(board.ships).toHaveLength(1);
        });

        test("rejects horizontal placement outside the board", () => {
            expect(board.placeShip(5, 8, 0)).toBe(false);
        });

        test("rejects vertical placement outside the board", () => {
            expect(
                board.placeShip(5, 0, 8, "vertical")
            ).toBe(false);
        });

        test("prevents overlapping ships", () => {
            board.placeShip(4, 0, 0);

            expect(board.placeShip(3, 2, 0)).toBe(false);
        });

        test("allows ships next to each other", () => {
            board.placeShip(3, 0, 0);

            expect(board.placeShip(3, 0, 1)).toBeInstanceOf(Ship);
        });

        test("allows placement at the board boundary", () => {
            expect(board.placeShip(2, 8, 9)).toBeInstanceOf(Ship);
        });

        test("rejects negative coordinates", () => {
            expect(board.placeShip(3, -1, 0)).toBe(false);
        });

        test("rejects invalid orientation", () => {
            expect(
                board.placeShip(3, 0, 0, "diagonal")
            ).toBe(false);
        });

        test("rejects invalid ship length", () => {
            expect(board.placeShip(0, 0, 0)).toBe(false);
        });

        test("failed placement does not modify the fleet", () => {
            board.placeShip(5, 8, 8);

            expect(board.ships).toHaveLength(0);
            expect(
                board.grid.flat().every(cell => cell === null)
            ).toBe(true);
        });
    });

    describe("Attacks", () => {
        test("successfully hits a ship", () => {
            const ship = board.placeShip(3, 0, 0);

            const result = board.receiveAttack(0, 0);

            expect(result.status).toBe("hit");
            expect(ship.hits).toBe(1);
        });

        test("records a missed attack", () => {
            const result = board.receiveAttack(5, 5);

            expect(result.status).toBe("miss");
            expect(board.missedAttacks).toContainEqual([5, 5]);
        });

        test("prevents repeated attacks on a ship", () => {
            const ship = board.placeShip(3, 0, 0);

            board.receiveAttack(0, 0);

            expect(
                board.receiveAttack(0, 0).status
            ).toBe("invalid");

            expect(ship.hits).toBe(1);
        });

        test("prevents repeated missed attacks", () => {
            board.receiveAttack(5, 5);
            board.receiveAttack(5, 5);

            expect(board.missedAttacks).toHaveLength(1);
        });

        test("rejects attacks outside the board", () => {
            expect(
                board.receiveAttack(10, 10).status
            ).toBe("invalid");
        });

        test("rejects decimal coordinates", () => {
            expect(
                board.receiveAttack(2.5, 3).status
            ).toBe("invalid");
        });

        test("reports when a ship is sunk", () => {
            board.placeShip(2, 0, 0);

            board.receiveAttack(0, 0);

            expect(
                board.receiveAttack(1, 0).status
            ).toBe("sunk");
        });

        test("tracks previously attacked coordinates", () => {
            board.receiveAttack(3, 3);

            expect(board.hasBeenAttacked(3, 3)).toBe(true);
            expect(board.hasBeenAttacked(4, 4)).toBe(false);
        });

        test("returns available attack coordinates", () => {
            board.receiveAttack(0, 0);

            const moves = board.getAvailableAttacks();

            expect(moves).toHaveLength(99);
            expect(moves).not.toContainEqual([0, 0]);
        });
    });

    describe("Fleet status", () => {
        test("reports an active fleet", () => {
            board.placeShip(2, 0, 0);

            expect(board.allShipsSunk()).toBe(false);
        });

        test("reports when all ships are sunk", () => {
            board.placeShip(2, 0, 0);

            board.receiveAttack(0, 0);
            board.receiveAttack(1, 0);

            expect(board.allShipsSunk()).toBe(true);
        });

        test("does not end the game if another ship remains", () => {
            board.placeShip(2, 0, 0);
            board.placeShip(3, 0, 2);

            board.receiveAttack(0, 0);
            board.receiveAttack(1, 0);

            expect(board.allShipsSunk()).toBe(false);
        });

        test("counts remaining ships", () => {
            board.placeShip(2, 0, 0);
            board.placeShip(3, 0, 2);

            board.receiveAttack(0, 0);
            board.receiveAttack(1, 0);

            expect(board.getRemainingShips()).toBe(1);
        });

        test("an empty board is not considered defeated", () => {
            expect(board.allShipsSunk()).toBe(false);
        });
    });

    describe("Fleet management", () => {
        test("randomly places the complete fleet", () => {
            board.randomizeFleet();

            expect(board.ships).toHaveLength(5);

            expect(
                board.grid.flat().filter(cell => cell !== null)
            ).toHaveLength(17);
        });

        test("random fleet contains the correct ship lengths", () => {
            board.randomizeFleet();

            const lengths = board.ships
                .map(ship => ship.length)
                .sort((a, b) => a - b);

            expect(lengths).toEqual([2, 3, 3, 4, 5]);
        });

        test("randomizing replaces the previous fleet", () => {
            board.randomizeFleet();
            board.randomizeFleet();

            expect(board.ships).toHaveLength(5);
        });

        test("clears ships and attack history", () => {
            board.randomizeFleet();
            board.receiveAttack(0, 0);

            board.reset();

            expect(board.ships).toHaveLength(0);
            expect(board.missedAttacks).toHaveLength(0);
            expect(board.attacks.size).toBe(0);
        });

        test("returns the correct number of occupied cells", () => {
            board.placeShip(5, 0, 0);
            board.placeShip(3, 0, 2);

            expect(
                board.grid.flat().filter(cell => cell !== null)
            ).toHaveLength(8);
        });
    });
});