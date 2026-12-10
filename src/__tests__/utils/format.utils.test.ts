import { describe, expect, it } from "vitest";
import {
    formatBirthDate,
    formatDate,
    formatDateTime,
    toLocalIsoDate,
    formatDuration,
    formatSetDuration,
    formatWeight,
    parseDurationInput,
    parseIntStrict,
    parseWeight,
    sanitizeDurationInput,
    sanitizeIntInput,
    sanitizeWeightInput,
} from "@/utils/format.utils";

describe("durée d'une série", () => {
    it("saisie façon minuteur : les chiffres remplissent depuis la droite", () => {
        expect(sanitizeDurationInput("1")).toBe("0:01");
        expect(sanitizeDurationInput("0:013")).toBe("0:13");
        expect(sanitizeDurationInput("0:130")).toBe("1:30");
        expect(sanitizeDurationInput("1:3")).toBe("0:13");
        expect(sanitizeDurationInput("0:0")).toBe("");
        expect(sanitizeDurationInput("abc")).toBe("");
        expect(sanitizeDurationInput("1234567")).toBe("123:45");
    });

    it("parse en secondes", () => {
        expect(parseDurationInput("1:30")).toBe(90);
        expect(parseDurationInput("0:90")).toBe(90);
        expect(parseDurationInput("")).toBeNull();
    });

    it("formate en m:ss sans plafond d'heure", () => {
        expect(formatSetDuration(90)).toBe("1:30");
        expect(formatSetDuration(4500)).toBe("75:00");
        expect(formatSetDuration(undefined)).toBe("0:00");
    });
});

describe("formatDuration", () => {
    it("formate en m:ss puis h:mm:ss au-delà d'une heure", () => {
        expect(formatDuration(0)).toBe("0:00");
        expect(formatDuration(5)).toBe("0:05");
        expect(formatDuration(65)).toBe("1:05");
        expect(formatDuration(59 * 60 + 59)).toBe("59:59");
        expect(formatDuration(3600)).toBe("1:00:00");
        expect(formatDuration(3600 + 2 * 60 + 3)).toBe("1:02:03");
    });

    it("ignore les valeurs négatives et décimales", () => {
        expect(formatDuration(-10)).toBe("0:00");
        expect(formatDuration(61.9)).toBe("1:01");
    });
});

describe("dates", () => {
    it("formatDateTime → dd/MM/yyyy à HH:mm", () => {
        expect(formatDateTime(new Date(2025, 2, 4, 9, 7).toISOString())).toBe("04/03/2025 à 09:07");
        expect(formatDateTime("pas une date")).toBe("-");
    });

    it("formatDate et formatBirthDate", () => {
        expect(formatDate(new Date(2025, 11, 31))).toBe("31/12/2025");
        expect(formatBirthDate("1998-04-23")).toBe("23/04/1998");
        expect(formatBirthDate(null)).toBe("-");
    });
});

describe("poids", () => {
    it("parseWeight accepte la virgule et le point", () => {
        expect(parseWeight("62,5")).toBe(62.5);
        expect(parseWeight("62.5")).toBe(62.5);
        expect(parseWeight("100")).toBe(100);
        expect(parseWeight("0")).toBe(0);
        expect(parseWeight("12,345")).toBe(12.35);
    });

    it("parseWeight rejette les saisies vides ou invalides", () => {
        expect(parseWeight("")).toBeNull();
        expect(parseWeight(",")).toBeNull();
        expect(parseWeight("abc")).toBeNull();
        expect(parseWeight("-5")).toBeNull();
    });

    it("sanitizeWeightInput garde 4 chiffres entiers, une virgule et 2 décimales", () => {
        expect(sanitizeWeightInput("62.5")).toBe("62,5");
        expect(sanitizeWeightInput("62,555")).toBe("62,55");
        expect(sanitizeWeightInput("12345")).toBe("1234");
        expect(sanitizeWeightInput("6a2,5kg")).toBe("62,5");
        expect(sanitizeWeightInput("1,2,3")).toBe("1,23");
        expect(sanitizeWeightInput("62,")).toBe("62,");
    });

    it("formatWeight affiche une virgule sans ,0 inutile", () => {
        expect(formatWeight(62.5)).toBe("62,5");
        expect(formatWeight(60)).toBe("60");
        expect(formatWeight(12.345)).toBe("12,35");
        expect(formatWeight(null)).toBe("");
    });
});

describe("entiers", () => {
    it("parseIntStrict n'accepte que des chiffres", () => {
        expect(parseIntStrict("8")).toBe(8);
        expect(parseIntStrict(" 12 ")).toBe(12);
        expect(parseIntStrict("")).toBeNull();
        expect(parseIntStrict("1.5")).toBeNull();
        expect(parseIntStrict("-1")).toBeNull();
    });

    it("sanitizeIntInput retire les non-chiffres et tronque", () => {
        expect(sanitizeIntInput("1a2b3")).toBe("123");
        expect(sanitizeIntInput("123456")).toBe("1234");
        expect(sanitizeIntInput("123", 2)).toBe("12");
    });
});

describe("toLocalIsoDate", () => {
    it("utilise la date locale, pas la date UTC", () => {
        expect(toLocalIsoDate(new Date(2025, 0, 5, 0, 30))).toBe("2025-01-05");
        expect(toLocalIsoDate(new Date(2025, 11, 31, 23, 59))).toBe("2025-12-31");
    });
});
