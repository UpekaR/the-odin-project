import { Player } from "../src/Player.js";
import { Gameboard } from "../src/Gameboard.js";

describe("Player", () => {
    test("creates a human player", () => {
        const player = new Player("Commander");

        expect(player.name).toBe("Commander");
        expect(player.type).toBe("human");
    });

    test("creates a computer player", () => {
        const player = new Player("Computer", "computer");

        expect(player.type).toBe("computer");
    });

    test("each player has a gameboard", () => {
        const player = new Player("Commander");

        expect(player.gameboard).toBeInstanceOf(Gameboard);
    });

    test("players have independent gameboards", () => {
        const first = new Player("Player 1");
        const second = new Player("Player 2");

        first.gameboard.placeShip(3, 0, 0);

        expect(second.gameboard.ships).toHaveLength(0);
    });

    test("can attack another player", () => {
        const first = new Player("Player 1");
        const second = new Player("Player 2");

        second.gameboard.placeShip(3, 0, 0);

        expect(first.attack(second, 0, 0).status).toBe("hit");
    });

    test("records successful attacks", () => {
        const first = new Player("Player 1");
        const second = new Player("Player 2");

        second.gameboard.placeShip(3, 0, 0);

        first.attack(second, 0, 0);

        expect(first.stats.shots).toBe(1);
        expect(first.stats.hits).toBe(1);
    });

    test("records missed attacks", () => {
        const first = new Player("Player 1");
        const second = new Player("Player 2");

        first.attack(second, 5, 5);

        expect(first.stats.shots).toBe(1);
        expect(first.stats.misses).toBe(1);
    });

    test("invalid attacks do not affect statistics", () => {
        const first = new Player("Player 1");
        const second = new Player("Player 2");

        first.attack(second, 0, 0);
        first.attack(second, 0, 0);

        expect(first.stats.shots).toBe(1);
    });

    test("records sunk ships", () => {
        const first = new Player("Player 1");
        const second = new Player("Player 2");

        second.gameboard.placeShip(2, 0, 0);

        first.attack(second, 0, 0);
        first.attack(second, 1, 0);

        expect(first.stats.sunk).toBe(1);
        expect(first.stats.hits).toBe(2);
    });

    test("calculates attack accuracy", () => {
        const first = new Player("Player 1");
        const second = new Player("Player 2");

        second.gameboard.placeShip(3, 0, 0);

        first.attack(second, 0, 0);
        first.attack(second, 9, 9);

        expect(first.getAccuracy()).toBe(50);
    });

    test("accuracy starts at zero", () => {
        const player = new Player("Commander");

        expect(player.getAccuracy()).toBe(0);
    });

    test("reset clears board and statistics", () => {
        const first = new Player("Player 1");
        const second = new Player("Player 2");

        first.gameboard.randomizeFleet();
        first.attack(second, 0, 0);

        first.reset();

        expect(first.stats.shots).toBe(0);
        expect(first.gameboard.ships).toHaveLength(0);
    });
});