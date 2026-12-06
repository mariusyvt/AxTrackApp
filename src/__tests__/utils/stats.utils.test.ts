import { describe, expect, it } from "vitest";
import { computeWeekStats, formatInteger, formatTotalDuration, getWeekStart } from "@/utils/stats.utils";
import { WorkoutSessionRecord } from "@/types/session.types";

const session = (duration_seconds: number, total_weight: number, volume: number) =>
    ({ duration_seconds, total_weight, volume }) as WorkoutSessionRecord;

describe("stats.utils", () => {
    it("getWeekStart renvoie le lundi à minuit", () => {
        const start = getWeekStart(new Date(2026, 11, 6, 18, 30)); // dimanche 6 décembre 2026
        expect(start.getDay()).toBe(1);
        expect(start.getDate()).toBe(30);
        expect(start.getHours()).toBe(0);
        expect(getWeekStart(new Date(2026, 11, 7, 9)).getDate()).toBe(7);
    });

    it("computeWeekStats additionne les séances", () => {
        expect(computeWeekStats([session(3600, 1000.5, 100), session(1800, 500, 50)])).toEqual({
            count: 2,
            durationSeconds: 5400,
            totalWeight: 1500.5,
            volume: 150,
        });
        expect(computeWeekStats([])).toEqual({ count: 0, durationSeconds: 0, totalWeight: 0, volume: 0 });
    });

    it("formate durée cumulée et entiers", () => {
        expect(formatTotalDuration(45 * 60)).toBe("45 min");
        expect(formatTotalDuration(125 * 60)).toBe("2 h 05");
        expect(formatInteger(12345.6)).toBe("12\u202f346");
        expect(formatInteger(999)).toBe("999");
    });
});
