"use client";

import { useParams } from "next/navigation";
import { useExercise } from "@/hooks/useExercise";
import ExerciseForm from "@/components/exercises/ExerciseForm";
import PageHeader from "@/components/ui/PageHeader";
import ErrorState from "@/components/ui/ErrorState";
import Loader from "@/components/Loader";

export default function EditExercisePage() {
    const { exerciseId } = useParams<{ exerciseId: string }>();
    const { exercise, loading, error, refresh } = useExercise(Number(exerciseId));

    if (loading) return <Loader />;

    if (error || !exercise) {
        return (
            <main className="page-shell">
                <PageHeader title="Exercice" backHref={`/exercises/${exerciseId}`} />
                <ErrorState message={error ?? "Exercice introuvable."} onRetry={() => refresh(false)} />
            </main>
        );
    }

    return <ExerciseForm key={exercise.id} workoutId={exercise.workout_id} exercise={exercise} />;
}
