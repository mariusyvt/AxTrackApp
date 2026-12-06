import { apiFetchJson } from "@/api/config/api.config";
import { ApiResponse } from "@/types/api.types";
import { SessionList, SessionQuery } from "@/types/session.types";

/** Historique des séances réalisées, plus récentes en premier. */
export const getSessions = async (query: SessionQuery = {}) => {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(query)) if (value !== undefined) params.set(key, String(value));
    const qs = params.toString();
    return apiFetchJson<ApiResponse<SessionList>>(`/sessions${qs ? `?${qs}` : ""}`, { method: "GET" });
};
