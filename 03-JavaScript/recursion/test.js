import assert from "node:assert/strict";
import { fibs, fibsRec } from "./fibonacci.js";
import { mergeSort } from "./mergeSort.js";

let passed = 0;

function test(name, actual, expected) {
    assert.deepStrictEqual(actual, expected);
    passed++;

    console.log(`PASS: ${name}`);
}

// Fibonacci - Iteration

console.log("\n--- Fibonacci: Iteration ---\n");

test("Empty sequence", fibs(0), []);

test("One number", fibs(1), [0]);

test("Two numbers", fibs(2), [0, 1]);

test("Five numbers", fibs(5), [0, 1, 1, 2, 3]);

test(
    "Eight numbers",
    fibs(8),
    [0, 1, 1, 2, 3, 5, 8, 13]
);

// Fibonacci - Recursion

console.log("\n--- Fibonacci: Recursion ---\n");

test("Empty sequence", fibsRec(0), []);

test("One number", fibsRec(1), [0]);

test("Two numbers", fibsRec(2), [0, 1]);

test("Five numbers", fibsRec(5), [0, 1, 1, 2, 3]);

test(
    "Eight numbers",
    fibsRec(8),
    [0, 1, 1, 2, 3, 5, 8, 13]
);

// Compare both approaches

console.log("\n--- Comparing Both Approaches ---\n");

test(
    "Iteration and recursion produce the same result",
    fibsRec(10),
    fibs(10)
);

// Merge Sort

console.log("\n--- Merge Sort ---\n");

test("Empty array", mergeSort([]), []);

test("Single number", mergeSort([73]), [73]);

test(
    "Already sorted array",
    mergeSort([1, 2, 3, 4, 5]),
    [1, 2, 3, 4, 5]
);

test(
    "Unsorted array",
    mergeSort([3, 2, 1, 13, 8, 5, 0, 1]),
    [0, 1, 1, 2, 3, 5, 8, 13]
);

test(
    "Larger numbers",
    mergeSort([105, 79, 100, 110]),
    [79, 100, 105, 110]
);

test(
    "Negative numbers",
    mergeSort([-3, 5, -8, 0]),
    [-8, -3, 0, 5]
);

test(
    "Duplicate numbers",
    mergeSort([4, 2, 4, 2]),
    [2, 2, 4, 4]
);

test(
    "Reverse sorted array",
    mergeSort([5, 4, 3, 2, 1]),
    [1, 2, 3, 4, 5]
);

// Check that the original array remains unchanged

const original = [8, 3, 1];

mergeSort(original);

test(
    "Original array remains unchanged",
    original,
    [8, 3, 1]
);

console.log(`\nAll ${passed} tests passed!`);