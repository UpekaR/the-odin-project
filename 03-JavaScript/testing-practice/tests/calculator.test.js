import { calculator } from "../src/calculator.js";

describe("calculator", () => {
    test("adds two numbers", () => {
        expect(calculator.add(5, 3)).toBe(8);
    });

    test("subtracts two numbers", () => {
        expect(calculator.subtract(10, 4)).toBe(6);
    });

    test("multiplies two numbers", () => {
        expect(calculator.multiply(4, 5)).toBe(20);
    });

    test("divides two numbers", () => {
        expect(calculator.divide(20, 4)).toBe(5);
    });

    test("handles negative numbers", () => {
        expect(calculator.add(-5, 3)).toBe(-2);
    });

    test("handles decimal numbers", () => {
        expect(calculator.add(0.1, 0.2)).toBeCloseTo(0.3);
    });

    test("multiplies by zero", () => {
        expect(calculator.multiply(10, 0)).toBe(0);
    });

    test("rejects division by zero", () => {
        expect(() => calculator.divide(10, 0))
            .toThrow("Cannot divide by zero");
    });
});