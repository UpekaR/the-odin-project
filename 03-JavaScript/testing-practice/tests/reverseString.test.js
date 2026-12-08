import { reverseString } from "../src/reverseString.js";

describe("reverseString", () => {
    test("reverses a word", () => {
        expect(reverseString("hello")).toBe("olleh");
    });

    test("reverses a sentence", () => {
        expect(reverseString("Hello World")).toBe("dlroW olleH");
    });

    test("preserves punctuation", () => {
        expect(reverseString("Hello!")).toBe("!olleH");
    });

    test("handles a single character", () => {
        expect(reverseString("a")).toBe("a");
    });

    test("handles an empty string", () => {
        expect(reverseString("")).toBe("");
    });
});