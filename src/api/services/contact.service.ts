import { apiFetchJson } from "@/api/config/api.config";
import { ApiResponse } from "@/types/api.types";

export type ContactSubject = "bug" | "question" | "suggestion";

export const sendContactMessage = async (payload: { subject: ContactSubject; message: string }) =>
    apiFetchJson<ApiResponse<unknown>>("/contact", { method: "POST", json: payload });
