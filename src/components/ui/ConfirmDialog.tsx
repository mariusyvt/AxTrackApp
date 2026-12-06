"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { CircleAlert, HelpCircle, Pencil, TriangleAlert } from "lucide-react";

export interface DialogRequest {
    kind: "confirm" | "alert" | "prompt";
    title?: string;
    message: string;
    confirmLabel?: string;
    cancelLabel?: string;
    destructive?: boolean;
    defaultValue?: string;
    placeholder?: string;
    maxLength?: number;
    /** `null` = annulé ; sinon la valeur saisie (`""` pour confirm/alert). */
    onClose: (result: string | null) => void;
}

/** Modale de confirmation / alerte / saisie au style AxTrack (remplace `Alert.alert`). */
export default function ConfirmDialog({ request }: { request: DialogRequest }) {
    const { kind, title, message, confirmLabel, cancelLabel, destructive, onClose } = request;
    const [value, setValue] = useState(request.defaultValue ?? "");
    const confirmRef = useRef<HTMLButtonElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (kind === "prompt") inputRef.current?.select();
        else confirmRef.current?.focus();
    }, [kind]);

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose(kind === "alert" ? "" : null);
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [kind, onClose]);

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (kind === "prompt") {
            if (!value.trim()) return;
            onClose(value.trim());
        } else {
            onClose("");
        }
    };

    return (
        <div className="dialog" role="presentation" onClick={() => onClose(kind === "alert" ? "" : null)}>
            <form
                className="dialog__panel"
                role="alertdialog"
                aria-modal="true"
                aria-labelledby={title ? "dialog-title" : undefined}
                aria-describedby="dialog-message"
                onClick={(e) => e.stopPropagation()}
                onSubmit={handleSubmit}
            >
                <span
                    className={`dialog__icon ${destructive ? "dialog__icon--danger" : kind === "alert" ? "dialog__icon--warning" : ""}`}
                    aria-hidden="true"
                >
                    {destructive ? (
                        <TriangleAlert size={26} />
                    ) : kind === "alert" ? (
                        <CircleAlert size={26} />
                    ) : kind === "prompt" ? (
                        <Pencil size={24} />
                    ) : (
                        <HelpCircle size={26} />
                    )}
                </span>
                {title && (
                    <h2 id="dialog-title" className="dialog__title">
                        {title}
                    </h2>
                )}
                <p id="dialog-message" className="dialog__message">
                    {message}
                </p>
                {kind === "prompt" && (
                    <input
                        ref={inputRef}
                        className="text-input dialog__input"
                        value={value}
                        placeholder={request.placeholder}
                        maxLength={request.maxLength}
                        onChange={(e) => setValue(e.target.value)}
                        aria-label={title ?? message}
                    />
                )}
                <div className="dialog__actions">
                    {kind !== "alert" && (
                        <button type="button" className="dialog__button" onClick={() => onClose(null)}>
                            {cancelLabel ?? "Annuler"}
                        </button>
                    )}
                    <button
                        ref={confirmRef}
                        type="submit"
                        className={`dialog__button dialog__button--primary ${destructive ? "dialog__button--danger" : ""}`}
                        disabled={kind === "prompt" && !value.trim()}
                    >
                        {confirmLabel ?? "OK"}
                    </button>
                </div>
            </form>
        </div>
    );
}
