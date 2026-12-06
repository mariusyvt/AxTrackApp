export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const SPECIAL_CHAR_REGEX = /[!@#$%^&*(),.?":{}|<>_\-+=[\]\\/`~';]/;

/** Mêmes règles et messages que l'API (`passwordSchema`). Renvoie `null` si valide. */
export const validatePassword = (password: string): string | null => {
    if (password.length < 8) return "Le mot de passe doit contenir au moins 8 caractères";
    if (password.length > 128) return "Le mot de passe doit contenir au plus 128 caractères";
    if (!/[A-Z]/.test(password)) return "Le mot de passe doit contenir au moins une majuscule";
    if (!/[a-z]/.test(password)) return "Le mot de passe doit contenir au moins une minuscule";
    if (!/[0-9]/.test(password)) return "Le mot de passe doit contenir au moins un chiffre";
    if (!SPECIAL_CHAR_REGEX.test(password)) return "Le mot de passe doit contenir au moins un caractère spécial";
    return null;
};

export const isValidEmail = (email: string) => EMAIL_REGEX.test(email.trim());
