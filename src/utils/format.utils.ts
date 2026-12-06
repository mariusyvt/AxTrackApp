const pad = (n: number) => String(n).padStart(2, "0");

/** Durée en secondes → `m:ss`, ou `h:mm:ss` au-delà d'une heure. */
export const formatDuration = (totalSeconds: number): string => {
    const s = Math.max(0, Math.floor(totalSeconds));
    const hours = Math.floor(s / 3600);
    const minutes = Math.floor((s % 3600) / 60);
    const seconds = s % 60;
    return hours > 0 ? `${hours}:${pad(minutes)}:${pad(seconds)}` : `${minutes}:${pad(seconds)}`;
};

/** ISO → `dd/MM/yyyy à HH:mm` (heure locale). */
export const formatDateTime = (iso: string): string => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "-";
    return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} à ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

/** Date du jour → `dd/MM/yyyy`. */
export const formatDate = (date: Date = new Date()): string =>
    `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;

/** `YYYY-MM-DD` → `dd/MM/yyyy` (sans décalage de fuseau). */
export const formatBirthDate = (value: string | null | undefined): string => {
    if (!value) return "-";
    const [y, m, d] = value.split("-");
    return y && m && d ? `${d}/${m}/${y}` : value;
};

export const MAX_WEIGHT = 9999.99;
export const MAX_REPS = 1000;

/** Saisie de poids : garde chiffres et un séparateur décimal (affiché « , »), 2 décimales max. */
export const sanitizeWeightInput = (raw: string): string => {
    const cleaned = raw.replace(/[^\d.,]/g, "").replace(/\./g, ",");
    const [intPart, ...rest] = cleaned.split(",");
    const integer = intPart.slice(0, 4);
    if (rest.length === 0) return integer;
    return `${integer},${rest.join("").slice(0, 2)}`;
};

/** « 62,5 » ou « 62.5 » → 62.5 ; `null` si vide ou invalide. Arrondi à 2 décimales. */
export const parseWeight = (raw: string): number | null => {
    const normalized = raw.trim().replace(",", ".");
    if (normalized === "" || normalized === ".") return null;
    const value = Number(normalized);
    if (!Number.isFinite(value) || value < 0) return null;
    return Math.round(value * 100) / 100;
};

/** Poids → texte affiché avec virgule, sans « ,0 » inutile (62.5 → « 62,5 », 60 → « 60 »). */
export const formatWeight = (value: number | null | undefined): string => {
    if (value === null || value === undefined || Number.isNaN(value)) return "";
    return String(Math.round(value * 100) / 100).replace(".", ",");
};

/** Entier positif (reps, nombre de séries) ; `null` si vide ou invalide. */
export const parseIntStrict = (raw: string): number | null => {
    const trimmed = raw.trim();
    if (!/^\d+$/.test(trimmed)) return null;
    return Number(trimmed);
};

export const sanitizeIntInput = (raw: string, maxLength = 4): string => raw.replace(/\D/g, "").slice(0, maxLength);
