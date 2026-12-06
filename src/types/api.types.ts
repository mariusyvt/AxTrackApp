export interface FieldError {
    field: string;
    message: string;
}

export interface ApiError extends Error {
    status?: number;
    errors?: FieldError[];
    requestId?: string;
}

/** Enveloppe de succès de l'API : `{ status: "success", message, data }`. */
export interface ApiResponse<T> {
    status: "success";
    message: string;
    data: T;
}
