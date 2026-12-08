import { ComputerAI } from "../src/ComputerAI.js";
import { Gameboard } from "../src/Gameboard.js";

describe("ComputerAI", () => {
    let board;

    beforeEach(() => {
        board = new Gameboard();
    });

    test("defaults to medium difficulty", () => {
        const ai = new ComputerAI();

        expect(ai.difficulty).toBe("medium");
    });

    test("supports easy difficulty", () => {
        const ai = new ComputerAI("easy");

        expect(ai.difficulty).toBe("easy");
    });

    test("supports hard difficulty", () => {
        const ai = new ComputerAI("hard");

        expect(ai.difficulty).toBe("hard");
    });

    test("rejects invalid difficulty", () => {
        expect(() => new ComputerAI("impossible"))
            .toThrow("Invalid difficulty");
    });

    test("returns a valid board coordinate", () => {
        const ai = new ComputerAI();

        const [x, y] = ai.chooseAttack(board);

        expect(board.isValidCoordinate(x, y)).toBe(true);
    });

    test("never repeats a previous attack", () => {
        const ai = new ComputerAI("easy");

        for (let i = 0; i < 100; i++) {
            const [x, y] = ai.chooseAttack(board);

            expect(board.hasBeenAttacked(x, y)).toBe(false);

            board.receiveAttack(x, y);
        }
    });

    test("returns null when no attacks remain", () => {
        const ai = new ComputerAI();

        for (let y = 0; y < 10; y++) {
            for (let x = 0; x < 10; x++) {
                board.receiveAttack(x, y);
            }
        }

        expect(ai.chooseAttack(board)).toBeNull();
    });

    test("medium AI targets adjacent squares after a hit", () => {
        const ai = new ComputerAI("medium");

        board.placeShip(3, 4, 4);

        ai.recordResult(board.receiveAttack(4, 4));

        const [x, y] = ai.chooseAttack(board);

        const distance =
            Math.abs(x - 4) + Math.abs(y - 4);

        expect(distance).toBe(1);
    });

    test("AI ignores previously attacked adjacent squares", () => {
        const ai = new ComputerAI("medium");

        board.placeShip(3, 4, 4);

        ai.recordResult(board.receiveAttack(4, 4));

        board.receiveAttack(3, 4);
        board.receiveAttack(4, 3);
        board.receiveAttack(4, 5);

        expect(ai.chooseAttack(board)).toEqual([5, 4]);
    });

    test("AI handles hits at board boundaries", () => {
        const ai = new ComputerAI("medium");

        board.placeShip(3, 0, 0);

        ai.recordResult(board.receiveAttack(0, 0));

        const [x, y] = ai.chooseAttack(board);

        expect(board.isValidCoordinate(x, y)).toBe(true);
        expect(x + y).toBe(1);
    });

    test("hard AI uses checkerboard search", () => {
        const ai = new ComputerAI("hard");

        for (let i = 0; i < 20; i++) {
            const [x, y] = ai.chooseAttack(board);

            expect((x + y) % 2).toBe(0);

            board.receiveAttack(x, y);
        }
    });

    test("hard AI follows horizontal hits", () => {
        const ai = new ComputerAI("hard");

        board.placeShip(4, 3, 4);

        ai.recordResult(board.receiveAttack(4, 4));
        ai.recordResult(board.receiveAttack(5, 4));

        const [x, y] = ai.chooseAttack(board);

        expect(y).toBe(4);
        expect([3, 6]).toContain(x);
    });

    test("hard AI follows vertical hits", () => {
        const ai = new ComputerAI("hard");

        board.placeShip(4, 4, 3, "vertical");

        ai.recordResult(board.receiveAttack(4, 4));
        ai.recordResult(board.receiveAttack(4, 5));

        const [x, y] = ai.chooseAttack(board);

        expect(x).toBe(4);
        expect([3, 6]).toContain(y);
    });

    test("hard AI falls back when checkerboard squares are exhausted", () => {
        const ai = new ComputerAI("hard");

        for (let y = 0; y < 10; y++) {
            for (let x = 0; x < 10; x++) {
                if ((x + y) % 2 === 0) {
                    board.receiveAttack(x, y);
                }
            }
        }

        const [x, y] = ai.chooseAttack(board);

        expect((x + y) % 2).toBe(1);
    });

    test("misses do not create targeting candidates", () => {
        const ai = new ComputerAI("medium");

        ai.recordResult(board.receiveAttack(4, 4));

        expect(ai.hits).toHaveLength(0);
    });

    test("removes targeting information for sunk ships", () => {
        const ai = new ComputerAI("medium");

        board.placeShip(2, 0, 0);

        ai.recordResult(board.receiveAttack(0, 0));
        ai.recordResult(board.receiveAttack(1, 0));

        expect(ai.hits).toHaveLength(0);
    });

    test("preserves unresolved hits on other ships", () => {
        const ai = new ComputerAI("hard");

        board.placeShip(2, 0, 0);
        board.placeShip(3, 4, 4);

        ai.recordResult(board.receiveAttack(4, 4));
        ai.recordResult(board.receiveAttack(0, 0));
        ai.recordResult(board.receiveAttack(1, 0));

        expect(ai.hits).toEqual([[4, 4]]);
    });

    test("reset clears targeting information", () => {
        const ai = new ComputerAI();

        board.placeShip(3, 0, 0);

        ai.recordResult(board.receiveAttack(0, 0));

        ai.reset();

        expect(ai.hits).toHaveLength(0);
    });

    test.each(["easy", "medium", "hard"])(
        "%s AI can defeat a complete fleet",
        difficulty => {
            const ai = new ComputerAI(difficulty);

            board.randomizeFleet();

            let shots = 0;

            while (!board.allShipsSunk() && shots < 100) {
                const move = ai.chooseAttack(board);

                expect(move).not.toBeNull();

                const result = board.receiveAttack(...move);

                expect(result.status).not.toBe("invalid");

                ai.recordResult(result);

                shots++;
            }

            expect(board.allShipsSunk()).toBe(true);
            expect(shots).toBeLessThanOrEqual(100);
        }
    );
});