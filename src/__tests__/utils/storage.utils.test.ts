import { describe, expect, it } from "vitest";
import { clearAllCheckedSets, readCheckedSets, writeCheckedSets } from "@/utils/storage.utils";
import { computeElapsed } from "@/context/WorkoutSessionContext";

describe("cases cochées (localStorage)", () => {
    it("persiste par exercice et se remet à zéro en fin de séance", () => {
        writeCheckedSets(1, [10, 11]);
        writeCheckedSets(2, [20]);
        window.localStorage.setItem("autre", "x");

        expect(readCheckedSets(1)).toEqual([10, 11]);
        expect(readCheckedSets(3)).toEqual([]);

        writeCheckedSets(2, []);
        expect(readCheckedSets(2)).toEqual([]);

        clearAllCheckedSets();
        expect(readCheckedSets(1)).toEqual([]);
        expect(window.localStorage.getItem("autre")).toBe("x");
    });
});

describe("computeElapsed", () => {
    it("calcule now - startedAt en secondes, figé si endedAt", () => {
        const startedAt = 1_000_000;
        expect(computeElapsed(null, startedAt + 5000)).toBe(0);
        expect(computeElapsed({ workoutId: 1, startedAt, endedAt: null }, startedAt + 65_400)).toBe(65);
        expect(computeElapsed({ workoutId: 1, startedAt, endedAt: startedAt + 30_000 }, startedAt + 99_000)).toBe(30);
        expect(computeElapsed({ workoutId: 1, startedAt, endedAt: null }, startedAt - 1000)).toBe(0);
    });
});
