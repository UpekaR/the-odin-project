import assert from "node:assert/strict";

import {
    knightMoves,
    getValidMoves,
    isValidPosition
} from "./knightMoves.js";

let passed = 0;

function test(name, callback) {
    callback();

    passed++;

    console.log(`PASS: ${name}`);
}

// Verify that every step is a legal knight move
function isLegalMove(start, end) {
    const dx = Math.abs(start[0] - end[0]);
    const dy = Math.abs(start[1] - end[1]);

    return (
        (dx === 2 && dy === 1) ||
        (dx === 1 && dy === 2)
    );
}

function validatePath(path, start, end) {
    assert.ok(Array.isArray(path));

    assert.deepEqual(path[0], start);

    assert.deepEqual(
        path[path.length - 1],
        end
    );

    for (const position of path) {
        assert.equal(
            isValidPosition(position),
            true
        );
    }

    for (let i = 1; i < path.length; i++) {
        assert.equal(
            isLegalMove(path[i - 1], path[i]),
            true
        );
    }

    const unique = new Set(
        path.map(position => position.join(","))
    );

    assert.equal(unique.size, path.length);
}

// Coordinate validation

test("Valid lower board boundary", () => {
    assert.equal(isValidPosition([0, 0]), true);
});

test("Valid upper board boundary", () => {
    assert.equal(isValidPosition([7, 7]), true);
});

test("Reject negative coordinates", () => {
    assert.equal(isValidPosition([-1, 0]), false);
});

test("Reject coordinates outside board", () => {
    assert.equal(isValidPosition([8, 8]), false);
});

test("Reject decimal coordinates", () => {
    assert.equal(isValidPosition([1.5, 2]), false);
});

test("Reject string coordinates", () => {
    assert.equal(isValidPosition(["1", "2"]), false);
});

test("Reject invalid array length", () => {
    assert.equal(isValidPosition([1]), false);
    assert.equal(isValidPosition([1, 2, 3]), false);
});

test("Reject non-array input", () => {
    assert.equal(isValidPosition(null), false);
    assert.equal(isValidPosition("1,2"), false);
});

// Valid moves

test("Center square has eight moves", () => {
    assert.equal(getValidMoves([3, 3]).length, 8);
});

test("Corner square has two moves", () => {
    assert.equal(getValidMoves([0, 0]).length, 2);
});

test("Edge square has four moves", () => {
    assert.equal(getValidMoves([0, 3]).length, 4);
});

test("Corner moves are correct", () => {
    assert.deepEqual(
        getValidMoves([0, 0]),
        [[2, 1], [1, 2]]
    );
});

test("Reject invalid move origin", () => {
    assert.throws(
        () => getValidMoves([-1, 0]),
        /Invalid board position/
    );
});

test("Generated moves stay inside board", () => {
    for (let x = 0; x < 8; x++) {
        for (let y = 0; y < 8; y++) {
            for (const move of getValidMoves([x, y])) {
                assert.equal(
                    isValidPosition(move),
                    true
                );

                assert.equal(
                    isLegalMove([x, y], move),
                    true
                );
            }
        }
    }
});

// Shortest paths

test("Same start and destination", () => {
    assert.deepEqual(
        knightMoves([4, 4], [4, 4]),
        [[4, 4]]
    );
});

test("Destination one move away", () => {
    assert.deepEqual(
        knightMoves([0, 0], [1, 2]),
        [[0, 0], [1, 2]]
    );
});

test("Destination two moves away", () => {
    const path = knightMoves([0, 0], [3, 3]);

    assert.equal(path.length - 1, 2);

    validatePath(path, [0, 0], [3, 3]);
});

test("Reverse shortest path", () => {
    const path = knightMoves([3, 3], [0, 0]);

    assert.equal(path.length - 1, 2);

    validatePath(path, [3, 3], [0, 0]);
});

test("Adjacent square requires three moves", () => {
    const path = knightMoves([3, 3], [4, 3]);

    assert.equal(path.length - 1, 3);

    validatePath(path, [3, 3], [4, 3]);
});

test("Diagonal corner neighbor requires four moves", () => {
    const path = knightMoves([0, 0], [1, 1]);

    assert.equal(path.length - 1, 4);

    validatePath(path, [0, 0], [1, 1]);
});

test("Opposite corners require six moves", () => {
    const path = knightMoves([0, 0], [7, 7]);

    assert.equal(path.length - 1, 6);

    validatePath(path, [0, 0], [7, 7]);
});

test("Other opposite corners require six moves", () => {
    const path = knightMoves([7, 0], [0, 7]);

    assert.equal(path.length - 1, 6);

    validatePath(path, [7, 0], [0, 7]);
});

// Error handling and input preservation

test("Reject invalid starting position", () => {
    assert.throws(
        () => knightMoves([-1, 0], [7, 7]),
        /valid board positions/
    );
});

test("Reject invalid destination", () => {
    assert.throws(
        () => knightMoves([0, 0], [8, 8]),
        /valid board positions/
    );
});

test("Original coordinates remain unchanged", () => {
    const start = [0, 0];
    const end = [7, 7];

    knightMoves(start, end);

    assert.deepEqual(start, [0, 0]);
    assert.deepEqual(end, [7, 7]);
});

test("Repeated calls produce consistent results", () => {
    assert.deepEqual(
        knightMoves([0, 0], [7, 7]),
        knightMoves([0, 0], [7, 7])
    );
});

// Independent shortest-distance verification

function createDistanceMatrix() {
    const positions = [];

    for (let x = 0; x < 8; x++) {
        for (let y = 0; y < 8; y++) {
            positions.push([x, y]);
        }
    }

    const distances = positions.map((start, i) =>
        positions.map((end, j) => {
            if (i === j) {
                return 0;
            }

            return isLegalMove(start, end)
                ? 1
                : Infinity;
        })
    );

    // Floyd-Warshall algorithm
    for (let k = 0; k < 64; k++) {
        for (let i = 0; i < 64; i++) {
            for (let j = 0; j < 64; j++) {
                distances[i][j] = Math.min(
                    distances[i][j],
                    distances[i][k] +
                    distances[k][j]
                );
            }
        }
    }

    return { positions, distances };
}

let checkedPaths = 0;
let maximumDistance = 0;

test("Verify all 4096 shortest paths", () => {
    const {
        positions,
        distances
    } = createDistanceMatrix();

    for (let i = 0; i < 64; i++) {
        for (let j = 0; j < 64; j++) {
            const start = positions[i];
            const end = positions[j];

            const path = knightMoves(start, end);

            validatePath(path, start, end);

            const moves = path.length - 1;

            assert.equal(
                moves,
                distances[i][j]
            );

            maximumDistance = Math.max(
                maximumDistance,
                moves
            );

            checkedPaths++;
        }
    }
});

test("Maximum shortest distance is six moves", () => {
    assert.equal(maximumDistance, 6);
});

console.log("\n=== TEST SUMMARY ===");

console.table({
    "Tests passed": passed,
    "Paths verified": checkedPaths,
    "Maximum shortest distance": maximumDistance
});

console.log(`\nAll ${passed} tests passed!`);