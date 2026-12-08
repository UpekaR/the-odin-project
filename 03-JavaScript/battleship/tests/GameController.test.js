import { GameController } from "../src/GameController.js";
import { Player } from "../src/Player.js";

describe("GameController", () => {
    let game;

    beforeEach(() => {
        game = new GameController();
    });

    describe("Initialization", () => {
        test("defaults to single-player mode", () => {
            expect(game.mode).toBe("single");
        });

        test("creates two players", () => {
            expect(game.players).toHaveLength(2);

            expect(game.players[0]).toBeInstanceOf(Player);
            expect(game.players[1]).toBeInstanceOf(Player);
        });

        test("creates a human and computer player", () => {
            expect(game.players[0].type).toBe("human");
            expect(game.players[1].type).toBe("computer");
        });

        test("supports local multiplayer", () => {
            const multiplayer = new GameController("multi");

            expect(multiplayer.players[0].type).toBe("human");
            expect(multiplayer.players[1].type).toBe("human");
        });

        test("rejects invalid game mode", () => {
            expect(() => new GameController("invalid"))
                .toThrow("Invalid game mode");
        });

        test("starts in placement phase", () => {
            expect(game.phase).toBe("placement");
        });

        test("starts without a winner", () => {
            expect(game.winner).toBeNull();
        });

        test("starts with empty battle history", () => {
            expect(game.history).toHaveLength(0);
        });

        test("supports custom player names", () => {
            const custom = new GameController(
                "multi",
                "medium",
                "Upeka",
                "Captain"
            );

            expect(custom.players[0].name).toBe("Upeka");
            expect(custom.players[1].name).toBe("Captain");
        });
    });

    describe("Fleet preparation", () => {
        test("randomizes a player's fleet", () => {
            game.randomizeFleet(0);

            expect(
                game.players[0].gameboard.ships
            ).toHaveLength(5);
        });

        test("places ships manually", () => {
            const ship = game.placeShip(
                0, 5, 0, 0, "horizontal"
            );

            expect(ship.length).toBe(5);
        });

        test("rejects invalid ship placement", () => {
            expect(
                game.placeShip(0, 5, 9, 9)
            ).toBe(false);
        });

        test("rejects overlapping ships", () => {
            game.placeShip(0, 5, 0, 0);

            expect(
                game.placeShip(0, 4, 0, 0)
            ).toBe(false);
        });

        test("prevents placing more ships than required", () => {
            game.placeShip(0, 5, 0, 0);

            expect(
                game.placeShip(0, 5, 0, 2)
            ).toBe(false);
        });

        test("recognizes an incomplete fleet", () => {
            game.placeShip(0, 5, 0, 0);

            expect(game.isFleetReady(0)).toBe(false);
        });

        test("recognizes a complete fleet", () => {
            game.randomizeFleet(0);

            expect(game.isFleetReady(0)).toBe(true);
        });

        test("clears a player's fleet", () => {
            game.randomizeFleet(0);
            game.clearFleet(0);

            expect(
                game.players[0].gameboard.ships
            ).toHaveLength(0);
        });

        test("cannot start without a complete human fleet", () => {
            expect(game.startGame()).toBe(false);
            expect(game.phase).toBe("placement");
        });

        test("automatically prepares the computer fleet", () => {
            game.randomizeFleet(0);
            game.startGame();

            expect(
                game.players[1].gameboard.ships
            ).toHaveLength(5);
        });

        test("multiplayer requires both fleets", () => {
            const multiplayer = new GameController("multi");

            multiplayer.randomizeFleet(0);

            expect(multiplayer.startGame()).toBe(false);
        });

        test("starts multiplayer with two complete fleets", () => {
            const multiplayer = new GameController("multi");

            multiplayer.randomizeFleet(0);
            multiplayer.randomizeFleet(1);

            expect(multiplayer.startGame()).toBe(true);
        });
    });

    describe("Gameplay", () => {
        beforeEach(() => {
            game.randomizeFleet(0);
            game.startGame();
        });

        test("enters battle phase", () => {
            expect(game.phase).toBe("battle");
        });

        test("human player takes the first turn", () => {
            expect(game.currentPlayerIndex).toBe(0);
        });

        test("returns the current player", () => {
            expect(game.getCurrentPlayer()).toBe(
                game.players[0]
            );
        });

        test("returns the opposing player", () => {
            expect(game.getOpponent()).toBe(
                game.players[1]
            );
        });

        test("processes a valid attack", () => {
            const result = game.attack(0, 0);

            expect(["hit", "miss", "sunk"]).toContain(
                result.status
            );
        });

        test("switches turns after a valid attack", () => {
            game.attack(0, 0);

            expect(game.currentPlayerIndex).toBe(1);
        });

        test("invalid attacks do not switch turns", () => {
            game.attack(-1, 0);

            expect(game.currentPlayerIndex).toBe(0);
        });

        test("records attacks in battle history", () => {
            game.attack(0, 0);

            expect(game.history).toHaveLength(1);
            expect(game.history[0].coordinates).toEqual([0, 0]);
        });

        test("invalid attacks are not recorded", () => {
            game.attack(20, 20);

            expect(game.history).toHaveLength(0);
        });

        test("prevents manual attacks during computer turns", () => {
            game.attack(0, 0);

            expect(game.attack(1, 1).status).toBe("invalid");
        });

        test("computer can perform its turn", () => {
            game.attack(0, 0);

            const result = game.computerTurn();

            expect(["hit", "miss", "sunk"]).toContain(
                result.status
            );
        });

        test("computer returns control to the human", () => {
            game.attack(0, 0);
            game.computerTurn();

            expect(game.currentPlayerIndex).toBe(0);
        });

        test("computer cannot attack during the human turn", () => {
            expect(game.computerTurn()).toBeNull();
        });

        test("rejects repeated attacks", () => {
            game.attack(0, 0);
            game.computerTurn();

            expect(game.attack(0, 0).status).toBe("invalid");
        });

        test("prevents fleet changes during battle", () => {
            expect(game.randomizeFleet(0)).toBe(false);
            expect(game.clearFleet(0)).toBe(false);

            expect(
                game.placeShip(0, 2, 0, 0)
            ).toBe(false);
        });
    });

    describe("Multiplayer", () => {
        test("alternates between two human players", () => {
            const multiplayer = new GameController("multi");

            multiplayer.randomizeFleet(0);
            multiplayer.randomizeFleet(1);
            multiplayer.startGame();

            multiplayer.attack(0, 0);

            expect(multiplayer.currentPlayerIndex).toBe(1);

            multiplayer.attack(0, 0);

            expect(multiplayer.currentPlayerIndex).toBe(0);
        });

        test("does not allow computer turns in multiplayer", () => {
            const multiplayer = new GameController("multi");

            multiplayer.randomizeFleet(0);
            multiplayer.randomizeFleet(1);
            multiplayer.startGame();

            expect(multiplayer.computerTurn()).toBeNull();
        });
    });

    describe("Victory and reset", () => {
        test("detects victory when the enemy fleet is destroyed", () => {
            game.randomizeFleet(0);
            game.startGame();

            const enemy = game.players[1].gameboard;

            enemy.reset();
            enemy.placeShip(1, 0, 0);

            game.attack(0, 0);

            expect(game.winner).toBe(game.players[0]);
            expect(game.phase).toBe("finished");
        });

        test("prevents attacks after the game ends", () => {
            game.randomizeFleet(0);
            game.startGame();

            const enemy = game.players[1].gameboard;

            enemy.reset();
            enemy.placeShip(1, 0, 0);

            game.attack(0, 0);

            expect(game.attack(1, 1).status).toBe("invalid");
        });

        test("prevents attacks before battle starts", () => {
            expect(game.attack(0, 0).status).toBe("invalid");
        });

        test("reset returns to placement phase", () => {
            game.randomizeFleet(0);
            game.startGame();

            game.reset();

            expect(game.phase).toBe("placement");
        });

        test("reset clears battle history", () => {
            game.randomizeFleet(0);
            game.startGame();
            game.attack(0, 0);

            game.reset();

            expect(game.history).toHaveLength(0);
        });

        test("reset clears both fleets", () => {
            game.randomizeFleet(0);
            game.startGame();

            game.reset();

            expect(game.players[0].gameboard.ships)
                .toHaveLength(0);

            expect(game.players[1].gameboard.ships)
                .toHaveLength(0);
        });

        test("reset clears player statistics", () => {
            game.randomizeFleet(0);
            game.startGame();
            game.attack(0, 0);

            game.reset();

            expect(game.players[0].stats.shots).toBe(0);
        });

        test("reset preserves game settings", () => {
            const custom = new GameController(
                "multi",
                "hard",
                "Upeka",
                "Captain"
            );

            custom.reset();

            expect(custom.mode).toBe("multi");
            expect(custom.difficulty).toBe("hard");
            expect(custom.players[0].name).toBe("Upeka");
        });
    });
});