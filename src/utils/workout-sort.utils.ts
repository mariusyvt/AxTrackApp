import { WorkoutSummary } from "@/types/workout.types";
import { DAYS } from "@/utils/days.utils";

export type WorkoutSort = "day" | "updated" | "created" | "name" | "category";

export const WORKOUT_SORTS: { value: WorkoutSort; label: string }[] = [
    { value: "day", label: "Jour de la séance" },
    { value: "updated", label: "Dernière modification" },
    { value: "created", label: "Date de création" },
    { value: "name", label: "Nom (A → Z)" },
    { value: "category", label: "Catégorie" },
];

export const DEFAULT_WORKOUT_SORT: WorkoutSort = "day";

export const isWorkoutSort = (value: unknown): value is WorkoutSort =>
    WORKOUT_SORTS.some((s) => s.value === value);

const byName = (a: WorkoutSummary, b: WorkoutSummary) => a.name.localeCompare(b.name, "fr", { sensitivity: "base" });

/** Lundi → dimanche, séances sans jour à la fin. */
const dayIndex = (w: WorkoutSummary) => {
    const i = DAYS.findIndex((d) => d.value === w.day_of_week);
    return i === -1 ? DAYS.length : i;
};

const time = (iso: string) => new Date(iso).getTime();

const COMPARATORS: Record<WorkoutSort, (a: WorkoutSummary, b: WorkoutSummary) => number> = {
    day: (a, b) => dayIndex(a) - dayIndex(b) || byName(a, b),
    updated: (a, b) => time(b.updated_at) - time(a.updated_at),
    created: (a, b) => time(b.created_at) - time(a.created_at),
    name: byName,
    category: (a, b) => a.category.name.localeCompare(b.category.name, "fr", { sensitivity: "base" }) || byName(a, b),
};

/** Copie triée (ne modifie pas la liste d'origine, partagée par le cache). */
export const sortWorkouts = (workouts: WorkoutSummary[], sort: WorkoutSort): WorkoutSummary[] =>
    [...workouts].sort(COMPARATORS[sort]);
