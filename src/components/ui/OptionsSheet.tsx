"use client";

import { useEffect } from "react";
import { LucideIcon } from "lucide-react";

export interface SheetOption {
    label: string;
    icon: LucideIcon;
    onSelect: () => void;
    destructive?: boolean;
}

interface OptionsSheetProps {
    open: boolean;
    onClose: () => void;
    options: SheetOption[];
    title?: string;
}

/** Bottom sheet d'options (équivalent de l'OptionsModal RN). */
export default function OptionsSheet({ open, onClose, options, title = "Options" }: OptionsSheetProps) {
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
                {options.map(({ label, icon: Icon, onSelect, destructive }) => (
                    <button
                        key={label}
                        type="button"
                        className={`sheet__option ${destructive ? "sheet__option--danger" : ""}`}
                        onClick={() => {
                            onClose();
                            onSelect();
                        }}
                    >
                        <Icon size={22} />
                        <span>{label}</span>
                    </button>
                ))}
            </div>
        </div>
    );
}
