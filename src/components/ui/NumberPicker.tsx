"use client";

interface NumberPickerProps {
    value: number;
    onChange: (value: number) => void;
    min?: number;
    max?: number;
    label: string;
}

/** Sélecteur de valeur entière (remplace le Picker roue 0–10 du RN). */
export default function NumberPicker({ value, onChange, min = 0, max = 10, label }: NumberPickerProps) {
    const values = Array.from({ length: max - min + 1 }, (_, i) => min + i);

    return (
        <div className="number-picker" role="radiogroup" aria-label={label}>
            {values.map((v) => (
                <button
                    key={v}
                    type="button"
                    role="radio"
                    aria-checked={v === value}
                    className={`number-picker__value ${v === value ? "number-picker__value--selected" : ""}`}
                    onClick={() => onChange(v)}
                >
                    {v}
                </button>
            ))}
        </div>
    );
}
