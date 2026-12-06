import { afterEach, describe, expect, it, vi } from "vitest";
import { apiFetch, buildApiError, getErrorMessage, getFieldError, setUnauthorizedHandler } from "@/api/config/api.config";
import { ApiError } from "@/types/api.types";

const jsonResponse = (status: number, body: unknown) =>
    new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

const catchError = async (promise: Promise<unknown>) => {
    try {
        await promise;
    } catch (e) {
        return e as ApiError;
    }
    throw new Error("La promesse aurait dû être rejetée");
};

describe("buildApiError", () => {
    it("utilise le message de l'API et le statut HTTP", async () => {
        const error = await catchError(
            buildApiError(jsonResponse(404, { status: "error", message: "Séance introuvable", requestId: "abc" }))
        );
        expect(error).toBeInstanceOf(Error);
        expect(error.message).toBe("Séance introuvable");
        expect(error.status).toBe(404);
        expect(error.requestId).toBe("abc");
        expect(error.errors).toBeUndefined();
    });

    it("concatène les messages de validation errors[] et les expose par champ", async () => {
        const error = await catchError(
            buildApiError(
                jsonResponse(400, {
                    status: "error",
                    message: "Validation échouée",
                    errors: [
                        { field: "email", message: "Email invalide" },
                        { field: "password", message: "Mot de passe trop court" },
                    ],
                })
            )
        );
        expect(error.status).toBe(400);
        expect(error.message).toBe("Email invalide\nMot de passe trop court");
        expect(error.errors).toHaveLength(2);
        expect(getFieldError(error, "password")).toBe("Mot de passe trop court");
        expect(getFieldError(error, "first_name")).toBeUndefined();
    });

    it("retombe sur « Erreur <status> » si le corps n'est pas du JSON", async () => {
        const error = await catchError(buildApiError(new Response("<html>", { status: 502 })));
        expect(error.message).toBe("Erreur 502");
        expect(error.status).toBe(502);
    });
});

describe("getErrorMessage", () => {
    it("renvoie le message de l'erreur ou le texte par défaut", () => {
        expect(getErrorMessage(new Error("Boom"))).toBe("Boom");
        expect(getErrorMessage(null, "Défaut")).toBe("Défaut");
    });
});

describe("apiFetch", () => {
    afterEach(() => {
        vi.unstubAllGlobals();
        setUnauthorizedHandler(null);
    });

    it("envoie les cookies (credentials: include) et sérialise le JSON", async () => {
        const fetchMock = vi.fn().mockResolvedValue(jsonResponse(200, { status: "success", data: {} }));
        vi.stubGlobal("fetch", fetchMock);

        await apiFetch("/workouts", { method: "POST", json: { name: "Push" } });

        const [, init] = fetchMock.mock.calls[0];
        expect(init.credentials).toBe("include");
        expect(init.headers["Content-Type"]).toBe("application/json");
        expect(init.body).toBe(JSON.stringify({ name: "Push" }));
    });

    it("déclenche le handler de déconnexion sur 401, sauf pour /auth/*", async () => {
        const handler = vi.fn();
        setUnauthorizedHandler(handler);
        vi.stubGlobal("fetch", vi.fn().mockImplementation(async () => jsonResponse(401, { message: "Non authentifié" })));

        await expect(apiFetch("/workouts")).rejects.toMatchObject({ status: 401 });
        expect(handler).toHaveBeenCalledTimes(1);

        await expect(apiFetch("/auth/signin", { method: "POST" })).rejects.toMatchObject({ status: 401 });
        await expect(apiFetch("/users/me", { skipUnauthorizedHandler: true })).rejects.toMatchObject({ status: 401 });
        expect(handler).toHaveBeenCalledTimes(1);
    });
});
