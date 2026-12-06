export interface WorkoutSessionPayload {
    duration_seconds: number;
    total_weight: number;
    volume: number;
    difficulty: number | null;
    notes?: string | null;
    performed_at: string;
}

export interface WorkoutSessionRecord {
    id: number;
    workout_id: number;
    user_id: string;
    duration_seconds: number;
    total_weight: number;
    volume: number;
    difficulty: number | null;
    notes: string | null;
    performed_at: string;
    created_at: string;
    workout: { id: number; name: string };
}

/** Séance en cours côté client (persistée en localStorage). */
export interface ActiveSession {
    workoutId: number;
    /** Timestamp (ms) du démarrage. */
    startedAt: number;
    /** Timestamp (ms) de l'appui sur « Terminer » : fige le chrono pendant le récapitulatif. */
    endedAt: number | null;
}
