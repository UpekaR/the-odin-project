import { analyzeArray } from "../src/analyzeArray.js";

describe("analyzeArray", () => {
    test("returns the correct statistics", () => {
        expect(analyzeArray([1, 8, 3, 4, 2, 6]))
            .toEqual({
                average: 4,
                min: 1,
                max: 8,
                length: 6
            });
    });

    test("handles negative numbers", () => {
        expect(analyzeArray([-5, -2, -8]))
            .toEqual({
                average: -5,
                min: -8,
                max: -2,
                length: 3
            });
    });

    test("handles a single number", () => {
        expect(analyzeArray([7]))
            .toEqual({
                average: 7,
                min: 7,
                max: 7,
                length: 1
            });
    });

    test("handles duplicate numbers", () => {
        expect(analyzeArray([4, 4, 4]))
            .toEqual({
                average: 4,
                min: 4,
                max: 4,
                length: 3
            });
    });

    test("handles decimal averages", () => {
        expect(analyzeArray([1, 2]).average).toBeCloseTo(1.5);
    });

    test("rejects an empty array", () => {
        expect(() => analyzeArray([]))
            .toThrow("Array cannot be empty");
    });

    test("does not modify the original array", () => {
        const numbers = [8, 1, 4];
        analyzeArray(numbers);
        expect(numbers).toEqual([8, 1, 4]);
    });
});