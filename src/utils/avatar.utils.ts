/** Contraintes de `PUT /users/me/avatar`. */
export const AVATAR_MAX_BYTES = 15 * 1024 * 1024;
export const AVATAR_ACCEPT = "image/jpeg,image/png,image/webp,image/gif,image/heic,image/heif,.heic,.heif";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/heic", "image/heif"];
// Certains navigateurs laissent `type` vide pour les HEIC : on vérifie aussi l'extension.
const ALLOWED_EXTENSIONS = /\.(jpe?g|png|webp|gif|heic|heif)$/i;

/** Message d'erreur, ou `null` si le fichier est accepté. */
export const validateAvatarFile = (file: Pick<File, "name" | "type" | "size">): string | null => {
    const typeOk = ALLOWED_TYPES.includes(file.type.toLowerCase());
    if (!typeOk && !ALLOWED_EXTENSIONS.test(file.name)) return "Format non supporté (jpg, png, webp, gif ou heic)";
    if (file.size > AVATAR_MAX_BYTES) return "L'image ne doit pas dépasser 15 Mo";
    return null;
};

/** Initiales « Prénom Nom » → « PN ». */
export const getInitials = (firstName?: string | null, lastName?: string | null): string =>
    `${firstName?.trim().charAt(0) ?? ""}${lastName?.trim().charAt(0) ?? ""}`.toUpperCase() || "?";
