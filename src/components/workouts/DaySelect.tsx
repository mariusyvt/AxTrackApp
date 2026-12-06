"use client";

import { useEffect, useRef, useState } from "react";
import { Calendar } from "lucide-react";
import { DayOfWeek } from "@/types/workout.types";
import { DAYS, dayToLabel } from "@/utils/days.utils";

interface DaySelectProps {
    value: DayOfWeek | null;
    onChange: (day: DayOfWeek | null) => void;
}

/** Sélecteur de jour : champ + liste en popover ancrée à droite. */
export default function DaySelect({ value, onChange }: DaySelectProps) {
    const [open, setOpen] = useState(false);
    const rootRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!open) return;
        const onPointer = (e: PointerEvent) => {
            if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
        };
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") setOpen(false);
        };
        document.addEventListener("pointerdown", onPointer);
        window.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("pointerdown", onPointer);
            window.removeEventListener("keydown", onKey);
        };
    }, [open]);

    const select = (day: DayOfWeek | null) => {
        onChange(day);
        setOpen(false);
    };

    return (
        <div className="day-select" ref={rootRef}>
            <button
                type="button"
                className={`field__control day-select__trigger ${open ? "field__control--focus" : ""}`}
                aria-haspopup="listbox"
                aria-expanded={open}
                onClick={() => setOpen((o) => !o)}
            >
                <Calendar className="field__icon" size={24} aria-hidden="true" />
                <span className={`day-select__value ${value ? "" : "day-select__value--placeholder"}`}>
                    {value ? dayToLabel(value) : "Sélectionner un jour"}
                </span>
            </button>
            {open && (
                <ul className="day-select__list" role="listbox" aria-label="Jour de la séance">
                    <li>
                        <button type="button" role="option" aria-selected={value === null} className="day-select__option day-select__option--placeholder" onClick={() => select(null)}>
                            Sélectionner un jour
                        </button>
                    </li>
                    {DAYS.map((d) => (
                        <li key={d.value}>
                            <button
                                type="button"
                                role="option"
                                aria-selected={value === d.value}
                                className={`day-select__option ${value === d.value ? "day-select__option--selected" : ""}`}
                                onClick={() => select(d.value)}
                            >
                                {d.label}
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
