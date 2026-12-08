// Fibonacci using iteration
export function fibs(n) {
    const sequence = [];

    for (let i = 0; i < n; i++) {
        if (i < 2) {
            sequence.push(i);
        } else {
            sequence.push(
                sequence[i - 1] + sequence[i - 2]
            );
        }
    }

    return sequence;
}

// Fibonacci using recursion
export function fibsRec(n) {
    console.log("This was printed recursively");

    // Base cases
    if (n <= 0) return [];
    if (n === 1) return [0];
    if (n === 2) return [0, 1];

    // Recursive call
    const sequence = fibsRec(n - 1);

    const nextNumber =
        sequence[sequence.length - 1] +
        sequence[sequence.length - 2];

    sequence.push(nextNumber);

    return sequence;
}