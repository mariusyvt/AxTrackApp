"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createWorkout, updateWorkout } from "@/api/services/workout.service";
import { getErrorMessage } from "@/api/config/api.config";
import { invalidateWorkoutsCache } from "@/hooks/useWorkouts";
import { useCategories } from "@/hooks/useCategories";
import { useFeedback } from "@/hooks/useFeedback";
import { DayOfWeek, Workout } from "@/types/workout.types";
import { dayToLabel } from "@/utils/days.utils";
import PageHeader from "@/components/ui/PageHeader";
import Section from "@/components/ui/Section";
import Field from "@/components/ui/Field";
import Chip from "@/components/ui/Chip";
import StickyFooter from "@/components/ui/StickyFooter";
import Loader from "@/components/Loader";
import DayPicker from "@/components/workouts/DayPicker";

interface WorkoutFormProps {
    /** Séance à modifier ; absente = création. */
    workout?: Workout;
}

export default function WorkoutForm({ workout }: WorkoutFormProps) {
    const router = useRouter();
    const { alert, toast } = useFeedback();
    const { categories, loading: categoriesLoading, error: categoriesError } = useCategories();
    const isEditing = Boolean(workout);

    const [name, setName] = useState(workout?.name ?? "");
    const [categoryId, setCategoryId] = useState<number | null>(workout?.category_id ?? null);
    const [day, setDay] = useState<DayOfWeek | null>(workout?.day_of_week ?? null);
    const [submitting, setSubmitting] = useState(false);

    const backHref = workout ? `/workouts/${workout.id}` : "/workouts";

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        const trimmed = name.trim();
        if (!trimmed) return alert("Veuillez entrer un nom de séance", "Erreur");
        if (!day) return alert("Veuillez sélectionner un jour", "Erreur");
        if (!categoryId) return alert("Veuillez sélectionner une catégorie", "Erreur");

        setSubmitting(true);
        try {
            const payload = { name: trimmed, category_id: categoryId, day_of_week: day };
            if (workout) {
                await updateWorkout(workout.id, payload);
                toast("Séance modifiée avec succès");
            } else {
                await createWorkout(payload);
                toast("Séance créée avec succès");
            }
            invalidateWorkoutsCache();
            router.replace(backHref);
        } catch (err) {
            setSubmitting(false);
            alert(
                getErrorMessage(
                    err,
                    isEditing ? "Erreur lors de la modification de la séance" : "Erreur lors de la création de la séance"
                ),
                "Erreur"
            );
        }
    };

    return (
        <main className="page-shell page-shell--form">
            <PageHeader
                title={isEditing ? "Modifier la séance" : "Nouvelle séance"}
                subtitle={isEditing ? workout?.name : "Donne-lui un nom, une catégorie et un jour."}
                backHref={backHref}
                dismiss
            />
            <form className="workout-form" onSubmit={handleSubmit} noValidate>
                <Section title="Séance">
                    <div className="card card--padded">
                        <Field label="Nom de la séance" htmlFor="workout-name">
                            <input
                                id="workout-name"
                                className="text-input"
                                placeholder="Ex. Push, Jambes…"
                                value={name}
                                maxLength={100}
                                autoComplete="off"
                                onChange={(e) => setName(e.target.value)}
                            />
                        </Field>
                    </div>
                </Section>

                <Section title="Catégorie">
                    <div className="chip-group" role="group" aria-label="Catégorie">
                        {categoriesLoading && <Loader inline />}
                        {categoriesError && <p className="form-error">{categoriesError}</p>}
                        {categories.map((c) => (
                            <Chip key={c.id} label={c.name} selected={categoryId === c.id} onClick={() => setCategoryId(c.id)} />
                        ))}
                    </div>
                </Section>

                <Section title="Jour" hint={day ? `Chaque ${dayToLabel(day).toLowerCase()}` : "Le jour où tu fais cette séance."}>
                    <DayPicker value={day} onChange={setDay} />
                </Section>

                <StickyFooter>
                    <button type="submit" className="btn btn--primary" disabled={!name.trim() || submitting}>
                        {submitting ? "Enregistrement…" : isEditing ? "Enregistrer les modifications" : "Créer la séance"}
                    </button>
                </StickyFooter>
            </form>
        </main>
    );
}
