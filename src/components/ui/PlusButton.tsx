"use client";

import Link from "next/link";
import { Plus } from "lucide-react";

interface PlusButtonProps {
    label: string;
    href?: string;
    onClick?: () => void;
    disabled?: boolean;
}

/** Bouton « + » vert 52×52 (ajout de séance, d'exercice, de série). */
export default function PlusButton({ label, href, onClick, disabled }: PlusButtonProps) {
    if (href) {
        return (
            <Link href={href} className="plus-button" aria-label={label}>
                <Plus size={30} />
            </Link>
        );
    }
    return (
        <button type="button" className="plus-button" aria-label={label} onClick={onClick} disabled={disabled}>
            <Plus size={30} />
        </button>
    );
}
