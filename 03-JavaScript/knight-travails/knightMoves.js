const BOARD_SIZE = 8;

const MOVES = [
    [2, 1],
    [1, 2],
    [-1, 2],
    [-2, 1],
    [-2, -1],
    [-1, -2],
    [1, -2],
    [2, -1]
];

export function isValidPosition(position) {
    return (
        Array.isArray(position) &&
        position.length === 2 &&
        Number.isInteger(position[0]) &&
        Number.isInteger(position[1]) &&
        position[0] >= 0 &&
        position[0] < BOARD_SIZE &&
        position[1] >= 0 &&
        position[1] < BOARD_SIZE
    );
}

export function getValidMoves(position) {
    if (!isValidPosition(position)) {
        throw new Error("Invalid board position");
    }

    const [x, y] = position;

    return MOVES
        .map(([dx, dy]) => [x + dx, y + dy])
        .filter(isValidPosition);
}

function positionKey(position) {
    return position.join(",");
}

export function traceKnightMoves(start, end) {
    if (
        !isValidPosition(start) ||
        !isValidPosition(end)
    ) {
        throw new Error(
            "Start and end must be valid board positions"
        );
    }

    const queue = [[[...start]]];

    const visited = new Set([
        positionKey(start)
    ]);

    const explored = [];

    let index = 0;

    while (index < queue.length) {
        const path = queue[index];
        index++;

        const current = path[path.length - 1];

        explored.push({
            position: [...current],
            depth: path.length - 1
        });

        if (
            current[0] === end[0] &&
            current[1] === end[1]
        ) {
            return {
                path,
                explored,
                visitedCount: visited.size,
                exploredCount: explored.length
            };
        }

        for (const next of getValidMoves(current)) {
            const key = positionKey(next);

            if (!visited.has(key)) {
                visited.add(key);

                queue.push([...path, next]);
            }
        }
    }

    return {
        path: null,
        explored,
        visitedCount: visited.size,
        exploredCount: explored.length
    };
}

export function knightMoves(start, end) {
    return traceKnightMoves(start, end).path;
}

export function printPath(path) {
    if (!path) {
        console.log("No path found.");
        return;
    }

    const moves = path.length - 1;

    console.log(
        `You made it in ${moves} ${
            moves === 1 ? "move" : "moves"
        }! Here's your path:`
    );

    for (const position of path) {
        console.log(`  [${position.join(", ")}]`);
    }
}