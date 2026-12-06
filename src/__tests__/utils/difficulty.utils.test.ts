import { describe, expect, it } from "vitest";
import { DIFFICULTIES, difficultyToScore, scoreToDifficulty } from "@/utils/difficulty.utils";

describe("difficulty.utils", () => {
    it("mappe Facile/Moyen/Difficile sur 3/6/9 (échelle API 1–10)", () => {
        expect(DIFFICULTIES.map((d) => d.label)).toEqual(["Facile", "Moyen", "Difficile"]);
        expect(difficultyToScore("Facile")).toBe(3);
        expect(difficultyToScore("Moyen")).toBe(6);
        expect(difficultyToScore("Difficile")).toBe(9);
    });

    it("convertit un score API vers le niveau le plus proche", () => {
        expect(scoreToDifficulty(1)).toBe("Facile");
        expect(scoreToDifficulty(4)).toBe("Facile");
        expect(scoreToDifficulty(5)).toBe("Moyen");
        expect(scoreToDifficulty(7)).toBe("Moyen");
        expect(scoreToDifficulty(8)).toBe("Difficile");
        expect(scoreToDifficulty(10)).toBe("Difficile");
        expect(scoreToDifficulty(null)).toBeNull();
    });

    it("est stable par aller-retour", () => {
        DIFFICULTIES.forEach((d) => expect(scoreToDifficulty(difficultyToScore(d.label))).toBe(d.label));
    });
});
