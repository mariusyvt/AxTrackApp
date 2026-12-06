"use client";

import { useParams } from "next/navigation";
import { useWorkout } from "@/hooks/useWorkout";
import WorkoutForm from "@/components/workouts/WorkoutForm";
import ErrorState from "@/components/ui/ErrorState";
import Loader from "@/components/Loader";

export default function EditWorkoutPage() {
    const { workoutId } = useParams<{ workoutId: string }>();
    const { workout, loading, error, refresh } = useWorkout(Number(workoutId));

    if (loading) return <Loader />;
    if (error || !workout) {
        return (
            <main className="page-shell">
                <ErrorState message={error ?? "Séance introuvable."} onRetry={() => refresh(false)} />
            </main>
        );
    }
    return <WorkoutForm workout={workout} />;
}
