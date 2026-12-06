import { ReactNode } from "react";

interface FieldProps {
    label: string;
    htmlFor: string;
    error?: string;
    hint?: ReactNode;
    children: ReactNode;
}

/** Libellé en petites majuscules + champ + erreur éventuelle (style `.info-group` de Fylt). */
export default function Field({ label, htmlFor, error, hint, children }: FieldProps) {
    return (
        <div className="form-field">
            <label className="field-label" htmlFor={htmlFor}>
                {label}
            </label>
            {children}
            {error ? (
                <p className="field-error" id={`${htmlFor}-error`}>
                    {error}
                </p>
            ) : (
                hint && <p className="field-hint">{hint}</p>
            )}
        </div>
    );
}
