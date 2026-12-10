const pad = (n: number) => String(n).padStart(2, "0");

/** Durée en secondes → `m:ss`, ou `h:mm:ss` au-delà d'une heure. */
export const formatDuration = (totalSeconds: number): string => {
    const s = Math.max(0, Math.floor(totalSeconds));
    const hours = Math.floor(s / 3600);
    const minutes = Math.floor((s % 3600) / 60);
    const seconds = s % 60;
    return hours > 0 ? `${hours}:${pad(minutes)}:${pad(seconds)}` : `${minutes}:${pad(seconds)}`;
};

/** Durée d'une série : 999 min 59 s maximum à la saisie. */
export const MAX_SET_DURATION_DIGITS = 5;

/** Durée d'une série en secondes → `m:ss` (minutes non plafonnées : 75:00). */
export const formatSetDuration = (totalSeconds: number | null | undefined): string => {
    const s = Math.max(0, Math.floor(Number(totalSeconds) || 0));
    return `${Math.floor(s / 60)}:${pad(s % 60)}`;
};

/**
 * Saisie façon minuteur sur clavier numérique : les chiffres remplissent depuis la droite
 * (« 1 » → 0:01, « 130 » → 1:30). Vide s'il ne reste que des zéros (effacement au retour arrière).
 */
export const sanitizeDurationInput = (raw: string): string => {
    const digits = raw.replace(/\D/g, "").replace(/^0+/, "").slice(0, MAX_SET_DURATION_DIGITS);
    if (!digits) return "";
    const padded = digits.padStart(3, "0");
    return `${Number(padded.slice(0, -2))}:${padded.slice(-2)}`;
};

/** `m:ss` (ou chiffres seuls, lus comme un minuteur) → secondes ; `null` si vide ou invalide. */
export const parseDurationInput = (raw: string): number | null => {
    const match = /^(\d+):(\d{2})$/.exec(sanitizeDurationInput(raw));
    return match ? Number(match[1]) * 60 + Number(match[2]) : null;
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

/** Date → `YYYY-MM-DD` en heure locale (`toISOString` donnerait la date UTC). */
export const toLocalIsoDate = (date: Date = new Date()): string =>
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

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
