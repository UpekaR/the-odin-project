import { caesarCipher } from "../src/caesarCipher.js";

describe("caesarCipher", () => {
    test("shifts letters forward", () => {
        expect(caesarCipher("abc", 3)).toBe("def");
    });

    test("wraps lowercase letters", () => {
        expect(caesarCipher("xyz", 3)).toBe("abc");
    });

    test("wraps uppercase letters", () => {
        expect(caesarCipher("XYZ", 3)).toBe("ABC");
    });

    test("preserves letter case", () => {
        expect(caesarCipher("HeLLo", 3)).toBe("KhOOr");
    });

    test("preserves punctuation and spaces", () => {
        expect(caesarCipher("Hello, World!", 3))
            .toBe("Khoor, Zruog!");
    });

    test("preserves numbers and symbols", () => {
        expect(caesarCipher("abc123!", 3)).toBe("def123!");
    });

    test("supports negative shifts", () => {
        expect(caesarCipher("abc", -3)).toBe("xyz");
    });

    test("supports shifts larger than 26", () => {
        expect(caesarCipher("abc", 29)).toBe("def");
    });

    test("handles a zero shift", () => {
        expect(caesarCipher("Hello", 0)).toBe("Hello");
    });

    test("handles an empty string", () => {
        expect(caesarCipher("", 3)).toBe("");
    });

    test("decrypts an encrypted message", () => {
        const encrypted = caesarCipher("Secret", 7);
        expect(caesarCipher(encrypted, -7)).toBe("Secret");
    });
});