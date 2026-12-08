import { capitalize } from "../src/capitalize.js";

describe("capitalize", () => {
    test("capitalizes the first character", () => {
        expect(capitalize("hello")).toBe("Hello");
    });

    test("handles already capitalized strings", () => {
        expect(capitalize("Hello")).toBe("Hello");
    });

    test("preserves remaining characters", () => {
        expect(capitalize("hELLO")).toBe("HELLO");
    });

    test("handles a single character", () => {
        expect(capitalize("a")).toBe("A");
    });

    test("handles an empty string", () => {
        expect(capitalize("")).toBe("");
    });
});