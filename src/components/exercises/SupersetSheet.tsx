"use client";

import { FormEvent, useState } from "react";
import BottomSheet from "@/components/ui/BottomSheet";
import Field from "@/components/ui/Field";
import MetricInput from "@/components/ui/MetricInput";
import { SupersetDraft } from "@/utils/exercise-form.utils";
import { sanitizeIntInput, sanitizeWeightInput } from "@/utils/format.utils";

interface SupersetSheetProps {
    /** Superset édité, ou `null` pour en ajouter un. */
    initial: SupersetDraft | null;
    setCount: string;
    onSave: (draft: SupersetDraft) => void;
    onClose: () => void;
}

/** Ajout / édition d'un superset dans un bottom sheet. */
export default function SupersetSheet({ initial, setCount, onSave, onClose }: SupersetSheetProps) {
    const [draft, setDraft] = useState<SupersetDraft>(initial ?? { name: "", weight: "", reps: "" });
    const canSave = draft.name.trim() !== "" && draft.weight.trim() !== "" && draft.reps.trim() !== "";
    const count = Number(setCount) || 0;

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (canSave) onSave({ ...draft, name: draft.name.trim() });
    };

    return (
        <BottomSheet
            open
            onClose={onClose}
            title={initial ? "Modifier le superset" : "Ajouter un superset"}
            subtitle={
                count > 0
                    ? `Enchaîné après chaque série : ${count} série${count > 1 ? "s" : ""} créée${count > 1 ? "s" : ""}.`
                    : "Enchaîné après chaque série de l'exercice."
            }
        >
            <form className="form-stack" onSubmit={handleSubmit} noValidate>
                <Field label="Nom de l'exercice" htmlFor="superset-name">
                    <input
                        id="superset-name"
                        className="text-input"
                        placeholder="Ex. Fentes"
                        value={draft.name}
                        maxLength={100}
                        autoComplete="off"
                        autoFocus
                        onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
                    />
                </Field>
                <div className="metric-grid metric-grid--2">
                    <MetricInput
                        id="superset-weight"
                        label="Poids"
                        unit="kg"
                        mode="decimal"
                        value={draft.weight}
                        onChange={(v) => setDraft((d) => ({ ...d, weight: sanitizeWeightInput(v) }))}
                    />
                    <MetricInput
                        id="superset-reps"
                        label="Reps"
                        value={draft.reps}
                        onChange={(v) => setDraft((d) => ({ ...d, reps: sanitizeIntInput(v) }))}
                    />
                </div>
                <div className="sheet__actions">
                    <button type="button" className="btn btn--secondary" onClick={onClose}>
                        Annuler
                    </button>
                    <button type="submit" className="btn btn--primary" disabled={!canSave}>
                        {initial ? "Enregistrer" : "Ajouter"}
                    </button>
                </div>
            </form>
        </BottomSheet>
    );
}
