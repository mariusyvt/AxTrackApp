import { apiFetchJson } from "@/api/config/api.config";
import { ApiResponse } from "@/types/api.types";
import { Category } from "@/types/workout.types";

export const getCategories = async () =>
    apiFetchJson<ApiResponse<Category[]>>("/exercise-categories", { method: "GET" });
