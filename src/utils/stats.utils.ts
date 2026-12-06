import { WorkoutSessionRecord } from "@/types/session.types";

export interface WeekStats {
    count: number;
    durationSeconds: number;
    totalWeight: number;
    volume: number;
}

/** Lundi 00:00 (heure locale) de la semaine de `now`. */
export const getWeekStart = (now: Date = new Date()): Date => {
    const monday = new Date(now);
    monday.setHours(0, 0, 0, 0);
    monday.setDate(now.getDate() - ((now.getDay() + 6) % 7));
    return monday;
};

/** Totaux des séances réalisées. */
export const computeWeekStats = (sessions: WorkoutSessionRecord[]): WeekStats =>
    sessions.reduce<WeekStats>(
        (acc, s) => ({
            count: acc.count + 1,
            durationSeconds: acc.durationSeconds + Number(s.duration_seconds || 0),
            totalWeight: acc.totalWeight + Number(s.total_weight || 0),
            volume: acc.volume + Number(s.volume || 0),
        }),
        { count: 0, durationSeconds: 0, totalWeight: 0, volume: 0 }
    );

/** Durée cumulée lisible : « 45 min », « 2 h 05 ». */
export const formatTotalDuration = (seconds: number): string => {
    const minutes = Math.round(seconds / 60);
    if (minutes < 60) return `${minutes} min`;
    return `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, "0")}`;
};

/** Entier avec séparateur de milliers : 12345.6 → « 12 346 ». */
export const formatInteger = (value: number): string =>
    Math.round(value)
        .toString()
        .replace(/\B(?=(\d{3})+(?!\d))/g, "\u202f");
