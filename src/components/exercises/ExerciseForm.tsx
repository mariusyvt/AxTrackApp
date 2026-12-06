"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDownWideNarrow, ChevronRight, SlidersHorizontal, Weight, Zap } from "lucide-react";
import { createExercise } from "@/api/services/exercise.service";
import { getErrorMessage } from "@/api/config/api.config";
import { useFeedback } from "@/hooks/useFeedback";
import {
    buildExercisePayload,
    canSubmitExerciseForm,
    createEmptyExerciseForm,
    ExerciseFormState,
    MACHINE_SETTINGS,
    SupersetDraft,
} from "@/utils/exercise-form.utils";
import { sanitizeIntInput, sanitizeWeightInput } from "@/utils/format.utils";
import FormHeader from "@/components/ui/FormHeader";
import NumberPicker from "@/components/ui/NumberPicker";
import HandIcon from "@/components/icons/HandIcon";
import NumberRow from "@/components/exercises/NumberRow";
import SettingSwitch from "@/components/exercises/SettingSwitch";
import SupersetEditor from "@/components/exercises/SupersetEditor";

const FORM_ID = "exercise-form";

export default function ExerciseForm({ workoutId }: { workoutId: number }) {
    const router = useRouter();
    const { alert, toast } = useFeedback();
    const [form, setForm] = useState<ExerciseFormState>(createEmptyExerciseForm);
    const [supersetOpen, setSupersetOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const backHref = `/workouts/${workoutId}`;
    const set = (patch: Partial<ExerciseFormState>) => setForm((f) => ({ ...f, ...patch }));
    const setMachine = (name: string, patch: Partial<{ enabled: boolean; value: number }>) =>
        setForm((f) => ({ ...f, settings: { ...f.settings, [name]: { ...f.settings[name], ...patch } } }));

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        const result = buildExercisePayload(form);
        if (result.error !== undefined) return alert(result.error, "Erreur");

        setSubmitting(true);
        try {
            await createExercise(workoutId, result.payload);
            toast("Exercice créé");
            router.replace(backHref);
        } catch (err) {
            setSubmitting(false);
            alert(getErrorMessage(err, "Une erreur est survenue lors de la création de l'exercice."), "Erreur");
        }
    };

    const saveSupersets = (supersets: SupersetDraft[]) => {
        set({ supersets });
        setSupersetOpen(false);
    };

    return (
        <main className="page-shell page-shell--form">
            <FormHeader
                title="Nouvel Exercice"
                submitLabel="Créer"
                canSubmit={canSubmitExerciseForm(form)}
                submitting={submitting}
                onCancel={() => router.replace(backHref)}
                form={FORM_ID}
            />

            <form id={FORM_ID} className="exercise-form" onSubmit={handleSubmit} noValidate>
                <div className="exercise-card">
                    <div className="exercise-card__name">
                        <Weight className="field__icon" size={24} aria-hidden="true" />
                        <input
                            className="exercise-card__name-input"
                            placeholder="Nom de l'exercice"
                            aria-label="Nom de l'exercice"
                            value={form.name}
                            maxLength={100}
                            autoComplete="off"
                            onChange={(e) => set({ name: e.target.value })}
                        />
                    </div>
                    <NumberRow id="sets" label="Nombre de set" value={form.sets} onChange={(v) => set({ sets: sanitizeIntInput(v, 2) })} />
                    <NumberRow
                        id="weight"
                        label="Poids (kg)"
                        mode="decimal"
                        value={form.weight}
                        onChange={(v) => set({ weight: sanitizeWeightInput(v) })}
                    />
                    <NumberRow id="reps" label="Nombre de reps" value={form.reps} onChange={(v) => set({ reps: sanitizeIntInput(v) })} />
                </div>

                <SettingSwitch
                    id="drop"
                    label="Dégressif"
                    icon={<ArrowDownWideNarrow size={24} />}
                    checked={form.dropEnabled}
                    onChange={(dropEnabled) => set({ dropEnabled })}
                >
                    <NumberRow id="drop-sets" label="Nombre de set" value={form.sets} readOnly />
                    <NumberRow
                        id="drop-weight"
                        label="Poids (kg)"
                        mode="decimal"
                        value={form.dropWeight}
                        onChange={(v) => set({ dropWeight: sanitizeWeightInput(v) })}
                    />
                    <NumberRow id="drop-reps" label="Nombre de reps" value={form.dropReps} onChange={(v) => set({ dropReps: sanitizeIntInput(v) })} />
                </SettingSwitch>

                <button type="button" className="setting-link" onClick={() => setSupersetOpen(true)}>
                    <Zap className="setting-link__icon" size={24} aria-hidden="true" />
                    <span className="setting-link__label">Superset</span>
                    {form.supersets.length > 0 && <span className="setting-link__count">{form.supersets.length}</span>}
                    <ChevronRight className="setting-link__chevron" size={30} aria-hidden="true" />
                </button>

                <SettingSwitch
                    id="grip"
                    label="Prise"
                    icon={<HandIcon size={24} />}
                    checked={form.gripEnabled}
                    onChange={(gripEnabled) => set({ gripEnabled })}
                >
                    <input
                        className="setting-switch__text"
                        placeholder="Type de prise"
                        aria-label="Type de prise"
                        value={form.grip}
                        maxLength={255}
                        onChange={(e) => set({ grip: e.target.value })}
                    />
                </SettingSwitch>

                {MACHINE_SETTINGS.map((name, i) => (
                    <SettingSwitch
                        key={name}
                        id={`setting-${i}`}
                        label={name}
                        icon={<SlidersHorizontal size={24} />}
                        checked={form.settings[name].enabled}
                        onChange={(enabled) => setMachine(name, { enabled })}
                    >
                        <NumberPicker label={name} value={form.settings[name].value} onChange={(value) => setMachine(name, { value })} />
                    </SettingSwitch>
                ))}
            </form>

            {supersetOpen && (
                <SupersetEditor
                    exerciseName={form.name}
                    sets={form.sets}
                    weight={form.weight}
                    reps={form.reps}
                    initial={form.supersets}
                    onSave={saveSupersets}
                    onCancel={() => setSupersetOpen(false)}
                />
            )}
        </main>
    );
}
