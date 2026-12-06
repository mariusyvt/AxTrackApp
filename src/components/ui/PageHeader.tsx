"use client";

import { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, X } from "lucide-react";

interface PageHeaderProps {
    title: string;
    eyebrow?: ReactNode;
    subtitle?: ReactNode;
    /** Affiche le bouton retour ; route de repli si l'historique est vide. */
    backHref?: string;
    /** Formulaires : « fermer » (croix) et retour direct vers `backHref` (annulation). */
    dismiss?: boolean;
    /** Boutons ronds à droite (options, ajout). */
    actions?: ReactNode;
    /** Pages racines (onglets) : titre plus grand, en vert. */
    root?: boolean;
}

/** En-tête de page façon Fylt : barre (retour + actions) puis titres. */
export default function PageHeader({ title, eyebrow, subtitle, backHref, dismiss, actions, root }: PageHeaderProps) {
    const router = useRouter();

    const goBack = () => {
        if (!backHref) return;
        if (!dismiss && typeof window !== "undefined" && window.history.length > 1) router.back();
        else router.replace(backHref);
    };

    return (
        <header className={`page-header ${root ? "page-header--root" : ""}`}>
            {(backHref || actions) && (
                <div className="page-header__bar">
                    {backHref && (
                        <button type="button" className="circle-btn" onClick={goBack} aria-label={dismiss ? "Annuler" : "Retour"}>
                            {dismiss ? <X size={20} /> : <ArrowLeft size={20} />}
                        </button>
                    )}
                    {actions && <div className="page-header__actions">{actions}</div>}
                </div>
            )}
            <div className="page-header__titles">
                {eyebrow && <p className="page-header__eyebrow">{eyebrow}</p>}
                <h1 className="page-header__title">{title}</h1>
                {subtitle && <p className="page-header__subtitle">{subtitle}</p>}
            </div>
        </header>
    );
}
