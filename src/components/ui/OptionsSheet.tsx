"use client";

import { LucideIcon } from "lucide-react";
import BottomSheet from "@/components/ui/BottomSheet";
import IconBox from "@/components/ui/IconBox";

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
    return (
        <BottomSheet open={open} onClose={onClose} title={title}>
            <div className="sheet__options">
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
                        <IconBox tone={destructive ? "danger" : "green"}>
                            <Icon />
                        </IconBox>
                        <span>{label}</span>
                    </button>
                ))}
            </div>
            <button type="button" className="btn btn--secondary" onClick={onClose}>
                Annuler
            </button>
        </BottomSheet>
    );
}
