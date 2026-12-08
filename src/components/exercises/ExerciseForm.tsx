"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDownWideNarrow, Armchair, Cable, MoveVertical, Pencil, RectangleHorizontal, Shield, X, Zap } from "lucide-react";
import { createExercise } from "@/api/services/exercise.service";
import { runExerciseEditPlan } from "@/api/services/exercise-edit.service";
import { Exercise, ExerciseType } from "@/types/exercise.types";
import { buildExerciseEditPlan, exerciseToForm } from "@/utils/exercise-edit.utils";
import { getErrorMessage } from "@/api/config/api.config";
import { useFeedback } from "@/hooks/useFeedback";
import {
    buildExercisePayload,
    canSubmitExerciseForm,
    createEmptyExerciseForm,
    ExerciseFormState,
    MACHINE_SETTINGS,
    MAX_SUPERSETS,
    SupersetDraft,
    validateSupersets,
} from "@/utils/exercise-form.utils";
import { sanitizeDurationInput, sanitizeIntInput, sanitizeWeightInput } from "@/utils/format.utils";
import PageHeader from "@/components/ui/PageHeader";
import Section from "@/components/ui/Section";
import MetricInput from "@/components/ui/MetricInput";
import OptionCard from "@/components/ui/OptionCard";
import Stepper from "@/components/ui/Stepper";
import Segmented, { SegmentedOption } from "@/components/ui/Segmented";
import AddButton from "@/components/ui/AddButton";
import IconBox from "@/components/ui/IconBox";
import StickyFooter from "@/components/ui/StickyFooter";
import HandIcon from "@/components/icons/HandIcon";
import SupersetSheet from "@/components/exercises/SupersetSheet";

const MACHINE_SETTING_UI: Record<(typeof MACHINE_SETTINGS)[number], { title: string; icon: typeof Cable }> = {
    "Réglage Poulie": { title: "Poulie", icon: Cable },
    "Réglage Banc": { title: "Banc", icon: RectangleHorizontal },
    "Réglage Dossier": { title: "Dossier", icon: Armchair },
    "Réglage Thoracique": { title: "Thoracique", icon: Shield },
    "Réglage Assise": { title: "Assise", icon: MoveVertical },
};

const TYPE_OPTIONS: SegmentedOption<ExerciseType>[] = [
    { value: "reps", label: "Répétitions" },
    { value: "duration", label: "Durée", hint: "planche, cardio" },
];

interface ExerciseFormProps {
    workoutId: number;
    /** Exercice existant : passe le formulaire en mode modification. */
    exercise?: Exercise;
}

export default function ExerciseForm({ workoutId, exercise }: ExerciseFormProps) {
    const router = useRouter();
    const { alert, toast } = useFeedback();
    const [form, setForm] = useState<ExerciseFormState>(() => (exercise ? exerciseToForm(exercise) : createEmptyExerciseForm()));
    /** `null` = fermé, `-1` = ajout, sinon index du superset édité. */
    const [supersetIndex, setSupersetIndex] = useState<number | null>(null);
    const [submitting, setSubmitting] = useState(false);

    const isEdit = exercise !== undefined;
    const isDuration = form.type === "duration";
    const backHref = isEdit ? `/exercises/${exercise.id}` : `/workouts/${workoutId}`;
    const set = (patch: Partial<ExerciseFormState>) => setForm((f) => ({ ...f, ...patch }));
    const setMachine = (name: string, patch: Partial<{ enabled: boolean; value: number }>) =>
        setForm((f) => ({ ...f, settings: { ...f.settings, [name]: { ...f.settings[name], ...patch } } }));

    const canSubmit = (isEdit ? form.name.trim().length > 0 : canSubmitExerciseForm(form)) && !submitting;

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (!canSubmit) return;
        if (isEdit) return submitEdit(exercise);
        const result = buildExercisePayload(form);
        if (result.error !== undefined) return alert(result.error, "Erreur");

        setSubmitting(true);
        try {
            await createExercise(workoutId, result.payload);
            toast("Exercice créé");
            router.replace(backHref);
        } catch (err) {
            setSubmitting(false);
            alert(getErrorMessage(err, "Impossible de créer l'exercice"), "Erreur");
        }
    };

    const submitEdit = async (current: Exercise) => {
        const plan = buildExerciseEditPlan(current, form);
        if (plan.error !== undefined) return alert(plan.error, "Erreur");
        if (plan.ops.length === 0) return router.replace(backHref);

        setSubmitting(true);
        try {
            await runExerciseEditPlan(current.id, plan.ops);
            toast("Exercice modifié");
            router.replace(backHref);
        } catch (err) {
            setSubmitting(false);
            alert(getErrorMessage(err, "Impossible de modifier l'exercice"), "Erreur");
        }
    };

    const saveSuperset = (draft: SupersetDraft) => {
        const next =
            supersetIndex === -1 || supersetIndex === null
                ? [...form.supersets, draft]
                : form.supersets.map((s, i) => (i === supersetIndex ? { ...s, ...draft } : s));
        const error = validateSupersets(next);
        if (error) return alert(error, "Erreur");
        set({ supersets: next });
        setSupersetIndex(null);
    };

    return (
        <main className="page-shell page-shell--form">
            <PageHeader title={isEdit ? "Modifier l'exercice" : "Nouvel exercice"} backHref={backHref} dismiss />

            <form className="exercise-form" onSubmit={handleSubmit} noValidate>
                <Section title="Nom">
                    <div className="card card--padded">
                        <input
                            id="exercise-name"
                            aria-label="Nom de l'exercice"
                            className="text-input"
                            placeholder="Squat"
                            value={form.name}
                            maxLength={100}
                            autoComplete="off"
                            onChange={(e) => set({ name: e.target.value })}
                        />
                    </div>
                </Section>

                {!isEdit && (
                    <Section title="Type">
                        <Segmented label="Type d'exercice" options={TYPE_OPTIONS} value={form.type} onChange={(type) => set({ type })} />
                    </Section>
                )}

                {!isEdit && (
                    <Section title="Séries">
                        <div className="metric-grid">
                            <MetricInput id="sets" label="Séries" value={form.sets} onChange={(v) => set({ sets: sanitizeIntInput(v, 2) })} />
                            <MetricInput
                                id="weight"
                                label={isDuration ? "Lest" : "Poids"}
                                unit="kg"
                                mode="decimal"
                                value={form.weight}
                                onChange={(v) => set({ weight: sanitizeWeightInput(v) })}
                            />
                            {isDuration ? (
                                <MetricInput
                                    id="duration"
                                    label="Durée"
                                    unit="min"
                                    placeholder="0:00"
                                    value={form.duration}
                                    onChange={(v) => set({ duration: sanitizeDurationInput(v) })}
                                />
                            ) : (
                                <MetricInput id="reps" label="Reps" value={form.reps} onChange={(v) => set({ reps: sanitizeIntInput(v) })} />
                            )}
                        </div>
                    </Section>
                )}

                {!isDuration && (
                    <Section title="Techniques">
                        <div className="stack">
                            <OptionCard
                                id="drop"
                                icon={<ArrowDownWideNarrow />}
                                title="Dégressif"
                                checked={form.dropEnabled}
                                onChange={(dropEnabled) => set({ dropEnabled })}
                            >
                                <div className="metric-grid metric-grid--2">
                                    <MetricInput
                                        id="drop-weight"
                                        label="Poids"
                                        unit="kg"
                                        mode="decimal"
                                        flat
                                        value={form.dropWeight}
                                        onChange={(v) => set({ dropWeight: sanitizeWeightInput(v) })}
                                    />
                                    <MetricInput
                                        id="drop-reps"
                                        label="Reps"
                                        flat
                                        value={form.dropReps}
                                        onChange={(v) => set({ dropReps: sanitizeIntInput(v) })}
                                    />
                                </div>
                            </OptionCard>

                            <div className={`option-card ${form.supersets.length > 0 ? "option-card--on" : ""}`}>
                                <div className="option-card__head">
                                    <IconBox tone={form.supersets.length > 0 ? "orange" : "neutral"}>
                                        <Zap />
                                    </IconBox>
                                    <span className="option-card__text">
                                        <span className="option-card__title">Supersets</span>
                                    </span>
                                </div>
                                <div className="option-card__body">
                                    {form.supersets.length > 0 && (
                                        <ul className="superset-list">
                                            {form.supersets.map((s, i) => (
                                                <li key={`${s.name}-${i}`} className="superset-list__item">
                                                    <button
                                                        type="button"
                                                        className="superset-list__main"
                                                        onClick={() => setSupersetIndex(i)}
                                                        aria-label={`Modifier ${s.name}`}
                                                    >
                                                        <span className="superset-list__name">{s.name}</span>
                                                        <span className="superset-list__meta">
                                                            {s.weight} kg × {s.reps}
                                                        </span>
                                                        <Pencil size={14} aria-hidden="true" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="superset-list__remove"
                                                        aria-label={`Retirer ${s.name}`}
                                                        onClick={() => set({ supersets: form.supersets.filter((_, j) => j !== i) })}
                                                    >
                                                        <X size={16} />
                                                    </button>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                    <AddButton
                                        label="Ajouter un superset"
                                        onClick={() => setSupersetIndex(-1)}
                                        disabled={form.supersets.length >= MAX_SUPERSETS}
                                    />
                                </div>
                            </div>
                        </div>
                    </Section>
                )}

                <Section title="Réglages">
                    <div className="stack stack--sm">
                        <OptionCard
                            id="grip"
                            icon={<HandIcon size={20} />}
                            title="Prise"
                            checked={form.gripEnabled}
                            onChange={(gripEnabled) => set({ gripEnabled })}
                        >
                            <input
                                className="text-input"
                                placeholder="Large, serrée…"
                                aria-label="Type de prise"
                                value={form.grip}
                                maxLength={255}
                                onChange={(e) => set({ grip: e.target.value })}
                            />
                        </OptionCard>

                        {MACHINE_SETTINGS.map((name) => {
                            const { title, icon: Icon } = MACHINE_SETTING_UI[name];
                            return (
                                <OptionCard
                                    key={name}
                                    id={`setting-${title.toLowerCase()}`}
                                    icon={<Icon />}
                                    title={title}
                                    checked={form.settings[name].enabled}
                                    onChange={(enabled) => setMachine(name, { enabled })}
                                >
                                    <Stepper label={title} value={form.settings[name].value} onChange={(value) => setMachine(name, { value })} />
                                </OptionCard>
                            );
                        })}
                    </div>
                </Section>

                <StickyFooter>
                    <button type="submit" className="btn btn--primary" disabled={!canSubmit}>
                        {isEdit ? (submitting ? "Enregistrement…" : "Enregistrer") : submitting ? "Création…" : "Créer l'exercice"}
                    </button>
                </StickyFooter>
            </form>

            {supersetIndex !== null && (
                <SupersetSheet
                    initial={supersetIndex >= 0 ? form.supersets[supersetIndex] : null}
                    onSave={saveSuperset}
                    onClose={() => setSupersetIndex(null)}
                />
            )}
        </main>
    );
}
