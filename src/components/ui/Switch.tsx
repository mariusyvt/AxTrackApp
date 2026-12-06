"use client";

interface SwitchProps {
    checked: boolean;
    onChange: (checked: boolean) => void;
    label: string;
    id?: string;
}

/** Interrupteur AxTrack : piste verte (off) / orange (on), pastille #DDDDDD. */
export default function Switch({ checked, onChange, label, id }: SwitchProps) {
    return (
        <button
            id={id}
            type="button"
            role="switch"
            aria-checked={checked}
            aria-label={label}
            className={`switch ${checked ? "switch--on" : ""}`}
            onClick={() => onChange(!checked)}
        >
            <span className="switch__thumb" />
        </button>
    );
}
