import { STORAGE_KEYS } from "@/utils/constants";

const hasStorage = () => typeof window !== "undefined" && typeof window.localStorage !== "undefined";

export const readJson = <T>(key: string): T | null => {
    if (!hasStorage()) return null;
    try {
        const raw = window.localStorage.getItem(key);
        return raw ? (JSON.parse(raw) as T) : null;
    } catch {
        return null;
    }
};

export const writeJson = (key: string, value: unknown) => {
    if (!hasStorage()) return;
    try {
        window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
        // quota dépassé / navigation privée : la persistance est best effort
    }
};

export const removeKey = (key: string) => {
    if (hasStorage()) window.localStorage.removeItem(key);
};

const checkedKey = (exerciseId: number) => `${STORAGE_KEYS.checkedPrefix}${exerciseId}`;

/** Identifiants des séries cochées d'un exercice. */
export const readCheckedSets = (exerciseId: number): number[] => readJson<number[]>(checkedKey(exerciseId)) ?? [];

export const writeCheckedSets = (exerciseId: number, ids: number[]) => {
    if (ids.length === 0) removeKey(checkedKey(exerciseId));
    else writeJson(checkedKey(exerciseId), ids);
};

/** Remet à zéro toutes les cases cochées (fin de séance, déconnexion). */
export const clearAllCheckedSets = () => {
    if (!hasStorage()) return;
    Object.keys(window.localStorage)
        .filter((k) => k.startsWith(STORAGE_KEYS.checkedPrefix))
        .forEach((k) => window.localStorage.removeItem(k));
};
