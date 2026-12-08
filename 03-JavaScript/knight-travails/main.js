import {
    knightMoves,
    getValidMoves,
    printPath
} from "./knightMoves.js";

function demonstrate(start, end) {
    console.log(
        `\nFrom [${start}] to [${end}]`
    );

    const path = knightMoves(start, end);

    printPath(path);
}

console.log("\n=== KNIGHTS TRAVAILS ===");

console.log("\nValid moves from [3,3]:");

console.table(getValidMoves([3, 3]));

// Odin Project examples
demonstrate([0, 0], [1, 2]);

demonstrate([0, 0], [3, 3]);

demonstrate([3, 3], [0, 0]);

demonstrate([0, 0], [7, 7]);

demonstrate([3, 3], [4, 3]);

// Additional examples
demonstrate([4, 4], [4, 4]);

demonstrate([7, 0], [0, 7]);

demonstrate([0, 0], [1, 1]);

// Random positions
function randomPosition() {
    return [
        Math.floor(Math.random() * 8),
        Math.floor(Math.random() * 8)
    ];
}

console.log("\n=== RANDOM CHALLENGE ===");

demonstrate(
    randomPosition(),
    randomPosition()
);

console.log("\n=== END ===");