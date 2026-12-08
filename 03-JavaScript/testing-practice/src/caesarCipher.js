function shiftCharacter(character, shift) {
    const code = character.charCodeAt(0);

    const isUppercase = code >= 65 && code <= 90;
    const isLowercase = code >= 97 && code <= 122;

    if (!isUppercase && !isLowercase) {
        return character;
    }

    const base = isUppercase ? 65 : 97;
    const shifted = ((code - base + shift) % 26 + 26) % 26;

    return String.fromCharCode(base + shifted);
}

export function caesarCipher(string, shift) {
    return Array.from(string)
        .map(character => shiftCharacter(character, shift))
        .join("");
}