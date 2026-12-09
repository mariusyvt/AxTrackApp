/** Secondes restantes avant `endAt` (arrondi au supérieur, 0 minimum). */
export const getRestRemaining = (endAt: number, now: number): number => Math.max(0, Math.ceil((endAt - now) / 1000));

/** Part écoulée du repos, de 0 à 1 (barre de progression). */
export const getRestProgress = (remaining: number, durationSeconds: number): number =>
    durationSeconds > 0 ? Math.min(1, Math.max(0, 1 - remaining / durationSeconds)) : 0;
