export interface User {
    id: string;
    email: string;
    email_verified: boolean;
    first_name: string;
    last_name: string;
    phone: string | null;
    /** Format `YYYY-MM-DD`. */
    birth_date: string | null;
    image: string | null;
    created_at: string;
    updated_at: string;
}

export interface SignUpPayload {
    email: string;
    password: string;
    first_name: string;
    last_name: string;
}

export interface UpdateUserPayload {
    first_name?: string;
    last_name?: string;
    birth_date?: string | null;
}

export interface AuthSessionResult {
    token: string;
    user: User;
}

/** Sans appareil de confiance, l'API envoie un code par email et aucune session n'est encore créée. */
export type SignInResult =
    | { two_factor_required: true }
    | ({ two_factor_required: false } & AuthSessionResult);
