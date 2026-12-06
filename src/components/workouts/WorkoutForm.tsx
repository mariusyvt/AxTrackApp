"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Tag } from "lucide-react";
import { createWorkout, updateWorkout } from "@/api/services/workout.service";
import { getErrorMessage } from "@/api/config/api.config";
import { invalidateWorkoutsCache } from "@/hooks/useWorkouts";
import { useCategories } from "@/hooks/useCategories";
import { useFeedback } from "@/hooks/useFeedback";
import { DayOfWeek, Workout } from "@/types/workout.types";
import FormHeader from "@/components/ui/FormHeader";
import IconInput from "@/components/ui/IconInput";
import Chip from "@/components/ui/Chip";
import Loader from "@/components/Loader";
import DaySelect from "@/components/workouts/DaySelect";

interface WorkoutFormProps {
    /** Séance à modifier ; absente = création. */
    workout?: Workout;
}

const FORM_ID = "workout-form";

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
    const cancel = () => router.replace(backHref);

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
            <FormHeader
                title={isEditing ? "Modifier la séance" : "Nouvelle séance"}
                submitLabel={isEditing ? "Modifier" : "Créer"}
                canSubmit={name.trim().length > 0}
                submitting={submitting}
                onCancel={cancel}
                form={FORM_ID}
            />
            <form id={FORM_ID} className="workout-form" onSubmit={handleSubmit} noValidate>
                <IconInput
                    icon={Tag}
                    id="workout-name"
                    placeholder="Nom de la séance"
                    aria-label="Nom de la séance"
                    value={name}
                    maxLength={100}
                    autoComplete="off"
                    onChange={(e) => setName(e.target.value)}
                />

                <div className="workout-form__categories no-scrollbar" role="group" aria-label="Catégorie">
                    {categoriesLoading && <Loader inline />}
                    {categoriesError && <p className="form-error">{categoriesError}</p>}
                    {categories.map((c) => (
                        <Chip key={c.id} label={c.name} selected={categoryId === c.id} onClick={() => setCategoryId(c.id)} />
                    ))}
                </div>

                <DaySelect value={day} onChange={setDay} />
            </form>
        </main>
    );
}
