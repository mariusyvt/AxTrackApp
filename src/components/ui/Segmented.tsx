"use client";

export interface SegmentedOption<T extends string> {
    value: T;
    label: string;
    hint?: string;
    /** Libellé lu par les lecteurs d'écran si `label` est abrégé. */
    ariaLabel?: string;
}

interface SegmentedProps<T extends string> {
    label: string;
    options: readonly SegmentedOption<T>[];
    value: T | null;
    onChange: (value: T) => void;
    compact?: boolean;
}

/** Choix exclusif en cases côte à côte (jour, difficulté). */
export default function Segmented<T extends string>({ label, options, value, onChange, compact }: SegmentedProps<T>) {
    return (
        <div className={`segmented ${compact ? "segmented--compact" : ""}`} role="radiogroup" aria-label={label}>
            {options.map((o) => {
                const selected = o.value === value;
                return (
                    <button
                        key={o.value}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        aria-label={o.ariaLabel}
                        className={`segmented__option ${selected ? "segmented__option--selected" : ""}`}
                        onClick={() => onChange(o.value)}
                    >
                        <span>{o.label}</span>
                        {o.hint && <span className="segmented__hint">{o.hint}</span>}
                    </button>
                );
            })}
        </div>
    );
}
