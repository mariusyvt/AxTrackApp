"use client";

import Link from "next/link";
import { Plus } from "lucide-react";

interface AddButtonProps {
    label: string;
    href?: string;
    onClick?: () => void;
    disabled?: boolean;
}

/** Bouton d'ajout pleine largeur en pointillés (exercice, série, superset). */
export default function AddButton({ label, href, onClick, disabled }: AddButtonProps) {
    const content = (
        <>
            <span className="add-button__icon" aria-hidden="true">
                <Plus size={18} />
            </span>
            {label}
        </>
    );
    if (href) {
        return (
            <Link href={href} className="add-button">
                {content}
            </Link>
        );
    }
    return (
        <button type="button" className="add-button" onClick={onClick} disabled={disabled}>
            {content}
        </button>
    );
}
