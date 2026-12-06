"use client";

import { forwardRef, InputHTMLAttributes, ReactNode } from "react";
import { LucideIcon } from "lucide-react";

export interface IconInputProps extends InputHTMLAttributes<HTMLInputElement> {
    icon: LucideIcon;
    /** Libellé affiché au-dessus du champ (petites majuscules). */
    label?: string;
    /** Message d'erreur affiché sous le champ (bordure rouge). */
    error?: string;
    /** Élément à droite du champ (ex. bouton œil). */
    trailing?: ReactNode;
    wrapperClassName?: string;
}

/** Champ avec icône à gauche : fond carte, bordure fine, bordure orange au focus. */
const IconInput = forwardRef<HTMLInputElement, IconInputProps>(function IconInput(
    { icon: Icon, label, error, trailing, wrapperClassName = "", className = "", id, ...props },
    ref
) {
    const errorId = error && id ? `${id}-error` : undefined;

    return (
        <div className={`field ${wrapperClassName}`}>
            {label && (
                <label className="field-label" htmlFor={id}>
                    {label}
                </label>
            )}
            <div className={`field__control ${error ? "field__control--error" : ""}`}>
                <Icon className="field__icon" size={18} aria-hidden="true" />
                <input
                    ref={ref}
                    id={id}
                    className={`field__input ${trailing ? "field__input--trailing" : ""} ${className}`}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={errorId}
                    {...props}
                />
                {trailing}
            </div>
            {error && (
                <p id={errorId} className="field__error">
                    {error}
                </p>
            )}
        </div>
    );
});

export default IconInput;
