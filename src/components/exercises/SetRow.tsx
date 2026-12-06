"use client";

import { PointerEvent as ReactPointerEvent, useRef, useState } from "react";
import { Check } from "lucide-react";
import { ExerciseSet, SetKind } from "@/types/exercise.types";
import { SetGroup } from "@/utils/workout.utils";

export type SetField = "weight" | "reps";

export interface SetCell {
    kind: SetKind;
    row: ExerciseSet;
    /** Nom du superset (affiché en petit). */
    label?: string;
}

/** État visuel d'une série par rapport à la série active (première non cochée). */
export type SetStatus = "done" | "active" | "upcoming";

interface SetRowProps {
    group: SetGroup;
    status: SetStatus;
    /** Série cochée : non éditable. */
    checked: boolean;
    getValue: (cell: SetCell, field: SetField) => string;
    onChange: (cell: SetCell, field: SetField, value: string) => void;
    onBlur: (cell: SetCell, field: SetField) => void;
    onToggle: () => void;
    onDelete: () => void;
}

const DELETE_WIDTH = 100;
const DRAG_THRESHOLD = 10;

/** Ligne d'une série : n° / poids / reps / case à cocher, swipe à gauche pour « Supprimer ». */
export default function SetRow({ group, status, checked, getValue, onChange, onBlur, onToggle, onDelete }: SetRowProps) {
    const [offset, setOffset] = useState(0);
    const [dragging, setDragging] = useState(false);
    const start = useRef<{ x: number; y: number; base: number; active: boolean } | null>(null);

    const cells: SetCell[] = [
        { kind: "sets", row: group.set },
        ...(group.dropSet ? [{ kind: "drop-sets" as const, row: group.dropSet }] : []),
        ...group.supersets.map((s) => ({ kind: "supersets" as const, row: s, label: s.name })),
    ];

    const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        start.current = { x: e.clientX, y: e.clientY, base: offset, active: false };
    };

    const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
        const s = start.current;
        if (!s) return;
        const dx = e.clientX - s.x;
        const dy = e.clientY - s.y;
        if (!s.active) {
            if (Math.abs(dx) < DRAG_THRESHOLD || Math.abs(dx) < Math.abs(dy)) {
                if (Math.abs(dy) > DRAG_THRESHOLD) start.current = null;
                return;
            }
            s.active = true;
            setDragging(true);
            e.currentTarget.setPointerCapture(e.pointerId);
        }
        setOffset(Math.min(0, Math.max(-DELETE_WIDTH * 1.3, s.base + dx)));
    };

    const onPointerEnd = () => {
        const s = start.current;
        start.current = null;
        if (!s?.active) return;
        setDragging(false);
        setOffset((o) => (o < -DELETE_WIDTH / 2 ? -DELETE_WIDTH : 0));
    };

    const open = offset !== 0;

    return (
        <li className={`set-row set-row--${status} ${checked ? "set-row--checked" : ""}`}>
            <button
                type="button"
                className="set-row__delete"
                onClick={() => {
                    setOffset(0);
                    onDelete();
                }}
                tabIndex={open ? 0 : -1}
                aria-hidden={!open}
            >
                Supprimer
            </button>
            <div
                className={`set-row__content ${dragging ? "set-row__content--dragging" : ""}`}
                style={{ transform: `translateX(${offset}px)` }}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerEnd}
                onPointerCancel={onPointerEnd}
            >
                <button
                    type="button"
                    className="set-box set-box--number"
                    aria-label={`Série ${group.setNumber} : afficher l'action Supprimer`}
                    aria-expanded={open}
                    onClick={() => setOffset((o) => (o === 0 ? -DELETE_WIDTH : 0))}
                >
                    <span className="set-box__value">{group.setNumber}</span>
                    <span className="set-box__unit">set</span>
                </button>

                {(["weight", "reps"] as const).map((field) => (
                    <div key={field} className="set-row__column">
                        {cells.map((cell) => {
                            const inputId = `${cell.kind}-${cell.row.id}-${field}`;
                            const name = cell.label ?? (cell.kind === "drop-sets" ? "Dégressif" : "Série");
                            return (
                                <div key={inputId} className="set-row__cell">
                                    {cell.label && field === "weight" && <span className="set-row__label">{cell.label}</span>}
                                    {cell.label && field === "reps" && <span className="set-row__label set-row__label--spacer" aria-hidden="true">{cell.label}</span>}
                                    <label className="set-box" htmlFor={inputId}>
                                        <input
                                            id={inputId}
                                            className="set-box__input"
                                            inputMode={field === "weight" ? "decimal" : "numeric"}
                                            maxLength={7}
                                            autoComplete="off"
                                            value={getValue(cell, field)}
                                            readOnly={checked}
                                            aria-label={`${name} ${group.setNumber} – ${field === "weight" ? "poids (kg)" : "répétitions"}`}
                                            onChange={(e) => onChange(cell, field, e.target.value)}
                                            onBlur={() => onBlur(cell, field)}
                                        />
                                        <span className="set-box__unit">{field === "weight" ? "kg" : "reps"}</span>
                                    </label>
                                </div>
                            );
                        })}
                    </div>
                ))}

                <button
                    type="button"
                    role="checkbox"
                    aria-checked={checked}
                    aria-label={`Série ${group.setNumber} terminée`}
                    className={`set-row__check ${checked ? "set-row__check--checked" : ""}`}
                    onClick={onToggle}
                >
                    {checked && <Check size={20} />}
                </button>
            </div>
        </li>
    );
}
