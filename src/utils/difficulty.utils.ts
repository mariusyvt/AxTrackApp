/**
 * Difficulté ressentie en fin de séance.
 * L'API attend un entier de 1 à 10 (`difficulty`) ; l'interface propose trois niveaux
 * qui sont convertis ainsi : Facile = 3, Moyen = 6, Difficile = 9.
 */
export const DIFFICULTIES = [
    { label: "Facile", value: 3 },
    { label: "Moyen", value: 6 },
    { label: "Difficile", value: 9 },
] as const;

export type DifficultyLabel = (typeof DIFFICULTIES)[number]["label"];

export const difficultyToScore = (label: DifficultyLabel): number =>
    DIFFICULTIES.find((d) => d.label === label)!.value;

/** Score API (1–10) → niveau le plus proche (1–4 Facile, 5–7 Moyen, 8–10 Difficile). */
export const scoreToDifficulty = (score: number | null | undefined): DifficultyLabel | null => {
    if (score === null || score === undefined) return null;
    if (score <= 4) return "Facile";
    if (score <= 7) return "Moyen";
    return "Difficile";
};
