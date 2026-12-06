"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDownWideNarrow, Armchair, Cable, Layers, MoveVertical, Pencil, RectangleHorizontal, Shield, X, Zap } from "lucide-react";
import { createExercise } from "@/api/services/exercise.service";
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
import { sanitizeIntInput, sanitizeWeightInput } from "@/utils/format.utils";
import PageHeader from "@/components/ui/PageHeader";
import Section from "@/components/ui/Section";
import Field from "@/components/ui/Field";
import MetricInput from "@/components/ui/MetricInput";
import OptionCard from "@/components/ui/OptionCard";
import Stepper from "@/components/ui/Stepper";
import AddButton from "@/components/ui/AddButton";
import IconBox from "@/components/ui/IconBox";
import StickyFooter from "@/components/ui/StickyFooter";
import HandIcon from "@/components/icons/HandIcon";
import SupersetSheet from "@/components/exercises/SupersetSheet";

/** Présentation des réglages machine : nom court, description et icône distincts. */
const MACHINE_SETTING_UI: Record<(typeof MACHINE_SETTINGS)[number], { title: string; description: string; icon: typeof Cable }> = {
    "Réglage Poulie": { title: "Poulie", description: "Hauteur de la poulie", icon: Cable },
    "Réglage Banc": { title: "Banc", description: "Inclinaison du banc", icon: RectangleHorizontal },
    "Réglage Dossier": { title: "Dossier", description: "Position du dossier", icon: Armchair },
    "Réglage Thoracique": { title: "Thoracique", description: "Appui thoracique", icon: Shield },
    "Réglage Assise": { title: "Assise", description: "Hauteur de l'assise", icon: MoveVertical },
};

const plural = (n: number, word: string) => `${n} ${word}${n > 1 ? "s" : ""}`;

export default function ExerciseForm({ workoutId }: { workoutId: number }) {
    const router = useRouter();
    const { alert, toast } = useFeedback();
    const [form, setForm] = useState<ExerciseFormState>(createEmptyExerciseForm);
    /** `null` = fermé, `-1` = ajout, sinon index du superset édité. */
    const [supersetIndex, setSupersetIndex] = useState<number | null>(null);
    const [submitting, setSubmitting] = useState(false);

    const backHref = `/workouts/${workoutId}`;
    const set = (patch: Partial<ExerciseFormState>) => setForm((f) => ({ ...f, ...patch }));
    const setMachine = (name: string, patch: Partial<{ enabled: boolean; value: number }>) =>
        setForm((f) => ({ ...f, settings: { ...f.settings, [name]: { ...f.settings[name], ...patch } } }));

    const setCount = Number(form.sets) || 0;
    const canSubmit = canSubmitExerciseForm(form) && !submitting;

    const summary =
        setCount > 0 && form.weight && form.reps
            ? `${plural(setCount, "série")} de ${form.reps} reps à ${form.weight} kg`
            : "Indique le nombre de séries, la charge et les répétitions.";

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (!canSubmit) return;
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

    const saveSuperset = (draft: SupersetDraft) => {
        const next =
            supersetIndex === -1 || supersetIndex === null
                ? [...form.supersets, draft]
                : form.supersets.map((s, i) => (i === supersetIndex ? draft : s));
        const error = validateSupersets(next);
        if (error) return alert(error, "Erreur");
        set({ supersets: next });
        setSupersetIndex(null);
    };

    const enabledSettings = MACHINE_SETTINGS.filter((n) => form.settings[n].enabled).length + (form.gripEnabled ? 1 : 0);

    return (
        <main className="page-shell page-shell--form">
            <PageHeader
                title="Nouvel exercice"
                subtitle="Les séries sont créées automatiquement à partir de ces valeurs."
                backHref={backHref}
                dismiss
            />

            <form className="exercise-form" onSubmit={handleSubmit} noValidate>
                <Section title="Exercice">
                    <div className="card card--padded">
                        <Field label="Nom de l'exercice" htmlFor="exercise-name">
                            <input
                                id="exercise-name"
                                className="text-input"
                                placeholder="Ex. Squat"
                                value={form.name}
                                maxLength={100}
                                autoComplete="off"
                                onChange={(e) => set({ name: e.target.value })}
                            />
                        </Field>
                    </div>
                </Section>

                <Section title="Séries" hint={summary}>
                    <div className="metric-grid">
                        <MetricInput id="sets" label="Séries" value={form.sets} onChange={(v) => set({ sets: sanitizeIntInput(v, 2) })} />
                        <MetricInput
                            id="weight"
                            label="Poids"
                            unit="kg"
                            mode="decimal"
                            value={form.weight}
                            onChange={(v) => set({ weight: sanitizeWeightInput(v) })}
                        />
                        <MetricInput id="reps" label="Reps" value={form.reps} onChange={(v) => set({ reps: sanitizeIntInput(v) })} />
                    </div>
                </Section>

                <Section title="Techniques" hint="Optionnel : enchaînements ajoutés à chaque série.">
                    <div className="stack">
                        <OptionCard
                            id="drop"
                            icon={<ArrowDownWideNarrow />}
                            tone="orange"
                            title="Dégressif"
                            description="Une série allégée juste après chaque série"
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
                            <p className="hint">
                                <Layers size={14} aria-hidden="true" />
                                {setCount > 0 ? `${plural(setCount, "série")}, comme l'exercice` : "Même nombre de séries que l'exercice"}
                            </p>
                        </OptionCard>

                        <div className={`option-card ${form.supersets.length > 0 ? "option-card--on" : ""}`}>
                            <div className="option-card__head">
                                <IconBox tone={form.supersets.length > 0 ? "orange" : "neutral"}>
                                    <Zap />
                                </IconBox>
                                <span className="option-card__text">
                                    <span className="option-card__title">Supersets</span>
                                    <span className="option-card__description">
                                        Exercices enchaînés sans repos ({form.supersets.length}/{MAX_SUPERSETS})
                                    </span>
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

                <Section
                    title="Réglages machine"
                    aside={enabledSettings > 0 ? `${enabledSettings} actif${enabledSettings > 1 ? "s" : ""}` : undefined}
                    hint="Active ceux de ta machine pour les retrouver pendant la séance."
                >
                    <div className="stack stack--sm">
                        <OptionCard
                            id="grip"
                            icon={<HandIcon size={20} />}
                            title="Prise"
                            description="Type ou largeur de prise"
                            checked={form.gripEnabled}
                            onChange={(gripEnabled) => set({ gripEnabled })}
                        >
                            <input
                                className="text-input"
                                placeholder="Ex. Large, serrée, neutre…"
                                aria-label="Type de prise"
                                value={form.grip}
                                maxLength={255}
                                onChange={(e) => set({ grip: e.target.value })}
                            />
                        </OptionCard>

                        {MACHINE_SETTINGS.map((name) => {
                            const { title, description, icon: Icon } = MACHINE_SETTING_UI[name];
                            return (
                                <OptionCard
                                    key={name}
                                    id={`setting-${title.toLowerCase()}`}
                                    icon={<Icon />}
                                    title={title}
                                    description={description}
                                    checked={form.settings[name].enabled}
                                    onChange={(enabled) => setMachine(name, { enabled })}
                                >
                                    <div className="option-card__row">
                                        <span className="option-card__row-label">Cran</span>
                                        <Stepper label={title} value={form.settings[name].value} onChange={(value) => setMachine(name, { value })} />
                                    </div>
                                </OptionCard>
                            );
                        })}
                    </div>
                </Section>

                <StickyFooter>
                    <button type="submit" className="btn btn--primary" disabled={!canSubmit}>
                        {submitting ? "Création…" : "Créer l'exercice"}
                    </button>
                </StickyFooter>
            </form>

            {supersetIndex !== null && (
                <SupersetSheet
                    initial={supersetIndex >= 0 ? form.supersets[supersetIndex] : null}
                    setCount={form.sets}
                    onSave={saveSuperset}
                    onClose={() => setSupersetIndex(null)}
                />
            )}
        </main>
    );
}
