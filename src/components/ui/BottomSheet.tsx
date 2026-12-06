"use client";

import { ReactNode, useEffect } from "react";

interface BottomSheetProps {
    open: boolean;
    onClose: () => void;
    title: string;
    subtitle?: string;
    children: ReactNode;
}

/** Panneau montant du bas de l'écran (options, édition d'un superset). */
export default function BottomSheet({ open, onClose, title, subtitle, children }: BottomSheetProps) {
    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [open, onClose]);

    if (!open) return null;

    return (
        <div className="sheet" role="presentation" onClick={onClose}>
            <div className="sheet__panel" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
                <span className="sheet__handle" aria-hidden="true" />
                <h2 className="sheet__title">{title}</h2>
                {subtitle && <p className="sheet__subtitle">{subtitle}</p>}
                {children}
            </div>
        </div>
    );
}
