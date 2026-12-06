"use client";

import { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";

interface StackHeaderProps {
    title?: string;
    /** Route de repli si l'historique est vide (ouverture directe d'une URL). */
    backHref: string;
    right?: ReactNode;
    variant?: "default" | "accent";
}

/** En-tête d'écran empilé : retour gris, titre vert SemiBold 30, action à droite. */
export default function StackHeader({ title, backHref, right, variant = "default" }: StackHeaderProps) {
    const router = useRouter();

    const goBack = () => {
        if (typeof window !== "undefined" && window.history.length > 1) router.back();
        else router.replace(backHref);
    };

    return (
        <header className={`stack-header stack-header--${variant}`}>
            <button type="button" className="stack-header__back" onClick={goBack} aria-label="Retour">
                <ChevronLeft size={32} />
            </button>
            {title ? <h1 className="stack-header__title">{title}</h1> : <span />}
            <div className="stack-header__right">{right}</div>
        </header>
    );
}
