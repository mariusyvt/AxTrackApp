import { apiFetch, apiFetchJson } from "@/api/config/api.config";
import { ApiResponse } from "@/types/api.types";
import { AuthSessionResult, SignInResult, SignUpPayload, User } from "@/types/user.types";

export const signIn = async (email: string, password: string) =>
    apiFetchJson<ApiResponse<SignInResult>>("/auth/signin", { method: "POST", json: { email, password } });

/** Valide le code reçu par email (cookie `two_factor` posé par `signIn`). */
export const verifyTwoFactor = async (code: string, trustDevice: boolean) =>
    apiFetchJson<ApiResponse<AuthSessionResult>>("/auth/two-factor/verify", {
        method: "POST",
        json: { code, trust_device: trustDevice },
    });

export const resendTwoFactorCode = async () =>
    apiFetchJson<ApiResponse<unknown>>("/auth/two-factor/resend", { method: "POST" });

export const signUp = async (payload: SignUpPayload) =>
    apiFetchJson<ApiResponse<{ user: User }>>("/auth/signup", { method: "POST", json: payload });

export const signOut = async (): Promise<void> => {
    await apiFetch("/auth/signout", { method: "POST" });
};

export const forgotPassword = async (email: string) =>
    apiFetchJson<ApiResponse<unknown>>("/auth/forgot-password", { method: "POST", json: { email } });

export const resetPassword = async (token: string, newPassword: string) =>
    apiFetchJson<ApiResponse<unknown>>("/auth/reset-password", {
        method: "POST",
        json: { token, new_password: newPassword },
    });

export const resendVerification = async (email: string) =>
    apiFetchJson<ApiResponse<unknown>>("/auth/resend-verification", { method: "POST", json: { email } });
