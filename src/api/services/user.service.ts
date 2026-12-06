import { apiFetchJson } from "@/api/config/api.config";
import { ApiResponse } from "@/types/api.types";
import { ChangePasswordPayload, UpdateUserPayload, User } from "@/types/user.types";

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

export const changePassword = async (payload: ChangePasswordPayload) =>
    apiFetchJson<ApiResponse<unknown>>("/users/me/password", { method: "POST", json: payload });

export const deleteMe = async () => apiFetchJson<ApiResponse<unknown>>("/users/me", { method: "DELETE" });

/** Envoie la photo de profil (champ `image`) ; l'API la recadre en webp 192×192 et renvoie l'utilisateur. */
export const uploadAvatar = async (file: File) => {
    const body = new FormData();
    body.append("image", file);
    return apiFetchJson<ApiResponse<User>>("/users/me/avatar", { method: "PUT", body });
};

export const deleteAvatar = async () => apiFetchJson<ApiResponse<User>>("/users/me/avatar", { method: "DELETE" });
