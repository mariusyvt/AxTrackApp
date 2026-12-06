"use client";

interface MetricInputProps {
    id: string;
    label: string;
    value: string;
    onChange: (value: string) => void;
    unit?: string;
    /** `decimal` : poids (virgule acceptée), `numeric` : entier. */
    mode?: "decimal" | "numeric";
    placeholder?: string;
    /** Fond sombre, pour une case posée dans une carte. */
    flat?: boolean;
}

/** Case numérique avec libellé au-dessus (séries, poids, reps). */
export default function MetricInput({ id, label, value, onChange, unit, mode = "numeric", placeholder = "0", flat }: MetricInputProps) {
    return (
        <label className={`metric-input ${flat ? "metric-input--flat" : ""}`} htmlFor={id}>
            <span className="metric-input__label">{label}</span>
            <span className="metric-input__control">
                <input
                    id={id}
                    className="metric-input__field"
                    inputMode={mode}
                    placeholder={placeholder}
                    value={value}
                    autoComplete="off"
                    onChange={(e) => onChange(e.target.value)}
                />
                {unit && <span className="metric-input__unit">{unit}</span>}
            </span>
        </label>
    );
}
