import { describe, expect, it } from "vitest";
import { isValidEmail, validatePassword } from "@/utils/validation.utils";

describe("validatePassword (mêmes règles que l'API)", () => {
    it.each([
        ["Ab1!", "au moins 8 caractères"],
        ["abcdefg1!", "une majuscule"],
        ["ABCDEFG1!", "une minuscule"],
        ["Abcdefgh!", "un chiffre"],
        ["Abcdefgh1", "un caractère spécial"],
        [`A1!${"a".repeat(126)}`, "au plus 128 caractères"],
    ])("%s → %s", (password, expected) => {
        expect(validatePassword(password)).toContain(expected);
    });

    it("accepte un mot de passe conforme", () => {
        expect(validatePassword("Axtrack2025!")).toBeNull();
    });

    it("valide le format email", () => {
        expect(isValidEmail("marius@axtrack.fr")).toBe(true);
        expect(isValidEmail("marius@")).toBe(false);
    });
});
