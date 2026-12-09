import { describe, expect, it } from "vitest";
import { getRestProgress, getRestRemaining } from "@/utils/rest-timer.utils";

describe("rest-timer.utils", () => {
    it("getRestRemaining arrondit au supérieur et ne descend pas sous 0", () => {
        expect(getRestRemaining(10_000, 0)).toBe(10);
        expect(getRestRemaining(10_000, 500)).toBe(10);
        expect(getRestRemaining(10_000, 9_001)).toBe(1);
        expect(getRestRemaining(10_000, 12_000)).toBe(0);
    });

    it("getRestProgress va de 0 à 1", () => {
        expect(getRestProgress(180, 180)).toBe(0);
        expect(getRestProgress(90, 180)).toBe(0.5);
        expect(getRestProgress(0, 180)).toBe(1);
        expect(getRestProgress(0, 0)).toBe(0);
    });
});
