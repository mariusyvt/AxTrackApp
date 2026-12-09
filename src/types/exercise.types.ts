interface Timestamps {
    created_at: string;
    updated_at: string;
}

/** Série de travail ou drop set. */
export interface ExerciseSet extends Timestamps {
    id: number;
    exercise_id: number;
    set_number: number;
    weight: number;
    reps: number;
    /** Séries de travail d'un exercice `duration` (secondes). */
    duration_seconds?: number;
}

export type DropSet = ExerciseSet;

export interface SupersetSet extends ExerciseSet {
    name: string;
}

export type SettingType = "int" | "string";

export interface ExerciseSetting extends Timestamps {
    id: number;
    exercise_id: number;
    name: string;
    type: SettingType;
    int_value: number | null;
    string_value: string | null;
    enabled: boolean;
}

/** `reps` : poids × répétitions ; `duration` : poids (optionnel) × durée (planche, cardio). */
export type ExerciseType = "reps" | "duration";

export interface Exercise extends Timestamps {
    id: number;
    workout_id: number;
    name: string;
    type: ExerciseType;
    position: number;
    drop_set_enabled: boolean;
    completed: boolean;
    /** Temps de repos entre les séries (secondes) ; `null` = pas de minuteur. */
    rest_seconds: number | null;
    sets: ExerciseSet[];
    drop_sets: DropSet[];
    supersets: SupersetSet[];
    settings: ExerciseSetting[];
}

export interface SetBlock {
    count: number;
    weight: number;
    reps: number;
}

/** Séries de travail à la création : `reps` ou `duration_seconds` selon le type. */
export interface WorkingSetBlock {
    count: number;
    weight: number;
    reps?: number;
    duration_seconds?: number;
}

export interface SupersetBlock {
    name: string;
    weight: number;
    reps: number;
}

export type CreateSettingPayload =
    | { name: string; type: "int"; int_value: number }
    | { name: string; type: "string"; string_value: string };

/** Corps de `POST /workouts/:id/exercises` (création complète en une transaction). */
export interface CreateExercisePayload {
    name: string;
    type: ExerciseType;
    rest_seconds?: number;
    sets: WorkingSetBlock;
    drop_sets?: SetBlock;
    supersets?: SupersetBlock[];
    settings?: CreateSettingPayload[];
}

export interface PatchExercisePayload {
    name?: string;
    position?: number;
    drop_set_enabled?: boolean;
    completed?: boolean;
    /** `null` retire le temps de repos. */
    rest_seconds?: number | null;
}

export interface PatchSetPayload {
    weight?: number;
    reps?: number;
    /** Séries de travail uniquement. */
    duration_seconds?: number;
    /** Supersets uniquement : renomme toutes les séries du superset. */
    name?: string;
}

/** Type de ligne éditable dans le détail d'un exercice. */
export type SetKind = "sets" | "drop-sets" | "supersets";

/** Corps de `POST /exercises/:id/{sets,drop-sets,supersets}` (champs absents = recopiés de la dernière série). */
export interface AddSetPayload {
    weight?: number;
    reps?: number;
    duration_seconds?: number;
    /** Supersets uniquement. */
    name?: string;
}

export interface PatchSettingPayload {
    enabled?: boolean;
    int_value?: number;
    string_value?: string;
}
