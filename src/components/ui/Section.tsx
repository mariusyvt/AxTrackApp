import { ReactNode } from "react";

interface SectionProps {
    title?: string;
    /** Élément aligné à droite du libellé (compteur, lien). */
    aside?: ReactNode;
    hint?: ReactNode;
    className?: string;
    children: ReactNode;
}

/** Bloc de page : libellé de section en majuscules puis contenu. */
export default function Section({ title, aside, hint, className = "", children }: SectionProps) {
    return (
        <section className={`section ${className}`}>
            {(title || aside) && (
                <div className="section__head">
                    {title && <h2 className="section-label">{title}</h2>}
                    {aside && <span className="section__aside">{aside}</span>}
                </div>
            )}
            {hint && <p className="section__hint">{hint}</p>}
            {children}
        </section>
    );
}
