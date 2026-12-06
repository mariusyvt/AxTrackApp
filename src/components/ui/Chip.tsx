"use client";

interface ChipProps {
    label: string;
    selected: boolean;
    onClick: () => void;
}

export default function Chip({ label, selected, onClick }: ChipProps) {
    return (
        <button
            type="button"
            className={`chip ${selected ? "chip--selected" : ""}`}
            aria-pressed={selected}
            onClick={onClick}
        >
            {label}
        </button>
    );
}
