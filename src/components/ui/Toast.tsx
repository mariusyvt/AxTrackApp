"use client";

import { CircleAlert, CircleCheck } from "lucide-react";

export type ToastVariant = "success" | "error";

interface ToastProps {
    message: string;
    variant?: ToastVariant;
}

export default function Toast({ message, variant = "success" }: ToastProps) {
    return (
        <div className={`toast toast--${variant}`} role={variant === "error" ? "alert" : "status"} aria-live="polite">
            {variant === "error" ? <CircleAlert size={18} /> : <CircleCheck size={18} />}
            <span>{message}</span>
        </div>
    );
}
