import { Ship } from "../src/Ship.js";

describe("Ship", () => {
    test("creates a ship with the correct length", () => {
        const ship = new Ship(4);

        expect(ship.length).toBe(4);
    });

    test("starts with zero hits", () => {
        const ship = new Ship(3);

        expect(ship.hits).toBe(0);
    });

    test("a new ship is not sunk", () => {
        const ship = new Ship(5);

        expect(ship.isSunk()).toBe(false);
    });

    test("hit increases the number of hits", () => {
        const ship = new Ship(3);

        ship.hit();

        expect(ship.hits).toBe(1);
    });

    test("records multiple hits", () => {
        const ship = new Ship(4);

        ship.hit();
        ship.hit();

        expect(ship.hits).toBe(2);
    });

    test("a partially damaged ship is not sunk", () => {
        const ship = new Ship(3);

        ship.hit();
        ship.hit();

        expect(ship.isSunk()).toBe(false);
    });

    test("ship sinks when hits equal its length", () => {
        const ship = new Ship(2);

        ship.hit();
        ship.hit();

        expect(ship.isSunk()).toBe(true);
    });

    test("a sunk ship cannot receive additional damage", () => {
        const ship = new Ship(2);

        ship.hit();
        ship.hit();
        ship.hit();

        expect(ship.hits).toBe(2);
        expect(ship.isSunk()).toBe(true);
    });

    test.each([0, -1, 2.5, "3", null])(
        "rejects invalid ship length %p",
        length => {
            expect(() => new Ship(length)).toThrow(
                "Invalid ship length"
            );
        }
    );

    test("different ships maintain independent hits", () => {
        const first = new Ship(3);
        const second = new Ship(3);

        first.hit();

        expect(first.hits).toBe(1);
        expect(second.hits).toBe(0);
    });
});