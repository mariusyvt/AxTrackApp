"use client";

import { forwardRef, InputHTMLAttributes, ReactNode } from "react";
import { LucideIcon } from "lucide-react";

export interface IconInputProps extends InputHTMLAttributes<HTMLInputElement> {
    icon: LucideIcon;
    /** Message d'erreur affiché sous le champ (bordure rouge). */
    error?: string;
    /** Élément à droite du champ (ex. bouton œil). */
    trailing?: ReactNode;
    wrapperClassName?: string;
}

/** Champ AxTrack : fond #242424, icône verte à gauche, bordure orange au focus. */
const IconInput = forwardRef<HTMLInputElement, IconInputProps>(function IconInput(
    { icon: Icon, error, trailing, wrapperClassName = "", className = "", id, ...props },
    ref
) {
    const errorId = error && id ? `${id}-error` : undefined;

    return (
        <div className={`field ${wrapperClassName}`}>
            <div className={`field__control ${error ? "field__control--error" : ""}`}>
                <Icon className="field__icon" size={24} aria-hidden="true" />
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
