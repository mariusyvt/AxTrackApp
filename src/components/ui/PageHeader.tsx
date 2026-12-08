"use client";

import { ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft, X } from "lucide-react";
import HeaderAvatar from "@/components/profile/HeaderAvatar";

interface PageHeaderProps {
    title: string;
    eyebrow?: ReactNode;
    subtitle?: ReactNode;
    /** Affiche le bouton retour vers la page parente (retour hiérarchique, pas l'historique). */
    backHref?: string;
    /** Formulaires : « fermer » (croix) et retour direct vers `backHref` (annulation). */
    dismiss?: boolean;
    /** Boutons ronds à droite (options, ajout). */
    actions?: ReactNode;
    /** Bouton aligné à droite du titre (ex. tri). */
    titleAction?: ReactNode;
    /** Pages racines (onglets) : titre plus grand, en vert. */
    root?: boolean;
    /** Photo de profil en haut à droite (par défaut : partout sauf formulaires et pages du profil). */
    avatar?: boolean;
}

/** En-tête de page façon Fylt : barre (retour + actions) puis titres. */
export default function PageHeader({ title, eyebrow, subtitle, backHref, dismiss, actions, titleAction, root, avatar }: PageHeaderProps) {
    const router = useRouter();
    const pathname = usePathname();
    const showAvatar = avatar ?? (!dismiss && !pathname.startsWith("/profile"));

    const goBack = () => {
        if (!backHref) return;
        // Pas de router.back() : l'historique peut ramener sur la page fille (exercice ↔ séance en boucle).
        if (dismiss) router.replace(backHref);
        else router.push(backHref);
    };

    return (
        <header className={`page-header ${root ? "page-header--root" : ""}`}>
            {(backHref || actions || showAvatar) && (
                <div className="page-header__bar">
                    {backHref && (
                        <button type="button" className="circle-btn" onClick={goBack} aria-label={dismiss ? "Annuler" : "Retour"}>
                            {dismiss ? <X size={20} /> : <ArrowLeft size={20} />}
                        </button>
                    )}
                    {(actions || showAvatar) && (
                        <div className="page-header__actions">
                            {actions}
                            {showAvatar && <HeaderAvatar />}
                        </div>
                    )}
                </div>
            )}
            <div className="page-header__titles">
                {eyebrow && <p className="page-header__eyebrow">{eyebrow}</p>}
                {titleAction ? (
                    <div className="page-header__title-row">
                        <h1 className="page-header__title">{title}</h1>
                        {titleAction}
                    </div>
                ) : (
                    <h1 className="page-header__title">{title}</h1>
                )}
                {subtitle && <p className="page-header__subtitle">{subtitle}</p>}
            </div>
        </header>
    );
}
