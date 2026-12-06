"use client";

import { useState } from "react";
import { Trash, Weight } from "lucide-react";
import { MAX_SUPERSETS, SupersetDraft, validateSupersets } from "@/utils/exercise-form.utils";
import { sanitizeIntInput, sanitizeWeightInput } from "@/utils/format.utils";
import { useFeedback } from "@/hooks/useFeedback";
import NumberRow from "@/components/exercises/NumberRow";

interface SupersetEditorProps {
    exerciseName: string;
    sets: string;
    weight: string;
    reps: string;
    initial: SupersetDraft[];
    onSave: (supersets: SupersetDraft[]) => void;
    onCancel: () => void;
}

/** Écran « Superset » (overlay plein écran dans la création d'exercice). */
export default function SupersetEditor({ exerciseName, sets, weight, reps, initial, onSave, onCancel }: SupersetEditorProps) {
    const { alert } = useFeedback();
    const [drafts, setDrafts] = useState<SupersetDraft[]>(initial);

    const update = (index: number, patch: Partial<SupersetDraft>) =>
        setDrafts((current) => current.map((d, i) => (i === index ? { ...d, ...patch } : d)));

    const handleSave = () => {
        const error = validateSupersets(drafts);
        if (error) return alert(error, "Erreur");
        onSave(drafts.map((d) => ({ ...d, name: d.name.trim() })));
    };

    return (
        <div className="superset-editor" role="dialog" aria-modal="true" aria-labelledby="superset-title">
            <div className="page-shell page-shell--form">
                <header className="form-header">
                    <button type="button" className="form-header__action" onClick={onCancel}>
                        Annuler
                    </button>
                    <h1 id="superset-title" className="form-header__title">
                        Superset
                    </h1>
                    <button type="button" className="form-header__action form-header__action--submit" onClick={handleSave}>
                        OK
                    </button>
                </header>

                <div className="exercise-card exercise-card--readonly">
                    <div className="exercise-card__name">
                        <Weight className="field__icon" size={24} aria-hidden="true" />
                        <span className="exercise-card__name-text">{exerciseName.trim() || "Exercice"}</span>
                    </div>
                    <NumberRow id="base-sets" label="Nombre de set" value={sets} readOnly />
                    <NumberRow id="base-weight" label="Poids (kg)" value={weight} readOnly />
                    <NumberRow id="base-reps" label="Nombre de reps" value={reps} readOnly />
                </div>

                {drafts.map((draft, i) => (
                    <div key={i} className="exercise-card">
                        <div className="exercise-card__name">
                            <Weight className="field__icon" size={24} aria-hidden="true" />
                            <input
                                className="exercise-card__name-input"
                                placeholder={`Superset ${i + 1}`}
                                aria-label={`Nom du superset ${i + 1}`}
                                value={draft.name}
                                maxLength={100}
                                onChange={(e) => update(i, { name: e.target.value })}
                            />
                            <button
                                type="button"
                                className="exercise-card__remove"
                                aria-label={`Supprimer le superset ${i + 1}`}
                                onClick={() => setDrafts((current) => current.filter((_, j) => j !== i))}
                            >
                                <Trash size={22} />
                            </button>
                        </div>
                        <NumberRow id={`superset-${i}-sets`} label="Nombre de set" value={sets} readOnly />
                        <NumberRow
                            id={`superset-${i}-weight`}
                            label="Poids (kg)"
                            mode="decimal"
                            value={draft.weight}
                            onChange={(v) => update(i, { weight: sanitizeWeightInput(v) })}
                        />
                        <NumberRow
                            id={`superset-${i}-reps`}
                            label="Nombre de reps"
                            value={draft.reps}
                            onChange={(v) => update(i, { reps: sanitizeIntInput(v) })}
                        />
                    </div>
                ))}

                {drafts.length < MAX_SUPERSETS ? (
                    <button
                        type="button"
                        className="button button--primary-green"
                        onClick={() => setDrafts((current) => [...current, { name: "", weight: "", reps: "" }])}
                    >
                        Ajouter un exercice
                    </button>
                ) : (
                    <p className="hint">{MAX_SUPERSETS} supersets maximum</p>
                )}
            </div>
        </div>
    );
}
