"use client";

interface NumberRowProps {
    id: string;
    label: string;
    value: string;
    onChange?: (value: string) => void;
    /** `decimal` : poids (virgule acceptée), `numeric` : entier. */
    mode?: "decimal" | "numeric";
    readOnly?: boolean;
}

/** Ligne « libellé … valeur » des cartes de création (valeur orange, centrée). */
export default function NumberRow({ id, label, value, onChange, mode = "numeric", readOnly }: NumberRowProps) {
    return (
        <div className="number-row">
            <label htmlFor={id} className="number-row__label">
                {label}
            </label>
            <input
                id={id}
                className="number-row__input"
                inputMode={mode}
                placeholder="0"
                value={value}
                readOnly={readOnly}
                aria-readonly={readOnly}
                autoComplete="off"
                onChange={(e) => onChange?.(e.target.value)}
            />
        </div>
    );
}
