"use client";

import { ReactNode } from "react";
import Switch from "@/components/ui/Switch";
import IconBox, { Tone } from "@/components/ui/IconBox";

interface OptionCardProps {
    id: string;
    icon: ReactNode;
    tone?: Tone;
    title: string;
    description?: string;
    checked: boolean;
    onChange: (checked: boolean) => void;
    /** Contenu révélé quand l'option est activée. */
    children?: ReactNode;
}

/**
 * Carte d'option activable : chaque option (dégressif, prise, réglage machine) a sa
 * propre boîte, son icône et sa description ; le contenu se déplie sous l'en-tête.
 */
export default function OptionCard({ id, icon, tone = "green", title, description, checked, onChange, children }: OptionCardProps) {
    const panelId = `${id}-panel`;
    return (
        <div className={`option-card ${checked ? "option-card--on" : ""}`}>
            <div className="option-card__head">
                <IconBox tone={checked ? tone : "neutral"}>{icon}</IconBox>
                <label className="option-card__text" htmlFor={id}>
                    <span className="option-card__title">{title}</span>
                    {description && <span className="option-card__description">{description}</span>}
                </label>
                <Switch id={id} label={title} checked={checked} onChange={onChange} />
            </div>
            {children && (
                <div className="option-card__panel" id={panelId} aria-hidden={!checked}>
                    <div className="option-card__panel-inner">{checked && <div className="option-card__body">{children}</div>}</div>
                </div>
            )}
        </div>
    );
}
