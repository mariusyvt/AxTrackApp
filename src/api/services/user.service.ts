import { apiFetchJson } from "@/api/config/api.config";
import { ApiResponse } from "@/types/api.types";
import { UpdateUserPayload, User } from "@/types/user.types";

/** `null` si aucune session valide (pas de déconnexion globale déclenchée). */
export const getMe = async (): Promise<User | null> => {
    try {
        const res = await apiFetchJson<ApiResponse<User>>("/users/me", {
            method: "GET",
            skipUnauthorizedHandler: true,
        });
        return res.data;
    } catch {
        return null;
    }
};

export const updateMe = async (payload: UpdateUserPayload) =>
    apiFetchJson<ApiResponse<User>>("/users/me", { method: "PATCH", json: payload });

/** Envoie un lien de modification du mot de passe à l'email du compte connecté. */
export const requestPasswordChange = async () =>
    apiFetchJson<ApiResponse<unknown>>("/users/me/password", { method: "POST" });

/** Changement d'email en 2 étapes : lien vers l'adresse actuelle, puis vers la nouvelle. */
export const requestEmailChange = async (email: string) =>
    apiFetchJson<ApiResponse<unknown>>("/users/me/email", { method: "POST", json: { email } });

export const deleteMe = async () => apiFetchJson<ApiResponse<unknown>>("/users/me", { method: "DELETE" });

/** Envoie la photo de profil (champ `image`) ; l'API la recadre en webp 192×192 et renvoie l'utilisateur. */
export const uploadAvatar = async (file: File) => {
    const body = new FormData();
    body.append("image", file);
    return apiFetchJson<ApiResponse<User>>("/users/me/avatar", { method: "PUT", body });
};

export const deleteAvatar = async () => apiFetchJson<ApiResponse<User>>("/users/me/avatar", { method: "DELETE" });
