export function analyzeArray(numbers) {
    if (numbers.length === 0) {
        throw new Error("Array cannot be empty");
    }

    const sum = numbers.reduce(
        (total, number) => total + number,
        0
    );

    return {
        average: sum / numbers.length,
        min: Math.min(...numbers),
        max: Math.max(...numbers),
        length: numbers.length
    };
}
