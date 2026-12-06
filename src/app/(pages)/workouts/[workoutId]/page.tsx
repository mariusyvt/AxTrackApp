"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Check, Ellipsis, Pencil, Trash } from "lucide-react";
import { deleteWorkout } from "@/api/services/workout.service";
import { getErrorMessage } from "@/api/config/api.config";
import { useWorkout } from "@/hooks/useWorkout";
import { useElapsed, useWorkoutSession } from "@/hooks/useWorkoutSession";
import { useFeedback } from "@/hooks/useFeedback";
import { invalidateWorkoutsCache } from "@/hooks/useWorkouts";
import { clearAllCheckedSets } from "@/utils/storage.utils";
import { formatDuration } from "@/utils/format.utils";
import { hapticTap } from "@/utils/haptics.utils";
import StackHeader from "@/components/ui/StackHeader";
import OptionsSheet from "@/components/ui/OptionsSheet";
import PlusButton from "@/components/ui/PlusButton";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import Loader from "@/components/Loader";

function Chrono({ running }: { running: boolean }) {
    const elapsed = useElapsed();
    return (
        <p className="workout-detail__timer" aria-label="Durée de la séance" role="timer">
            {formatDuration(running ? elapsed : 0)}
        </p>
    );
}

export default function WorkoutDetailPage() {
    const router = useRouter();
    const workoutId = Number(useParams<{ workoutId: string }>().workoutId);
    const { workout, loading, error, refresh } = useWorkout(workoutId);
    const { session, start, finish, resume, clear, isRunning } = useWorkoutSession();
    const { confirm, alert, toast } = useFeedback();
    const [menuOpen, setMenuOpen] = useState(false);

    const running = isRunning(workoutId);

    // Retour depuis le récapitulatif sans valider : le chrono reprend.
    useEffect(() => {
        if (running && session?.endedAt) resume();
    }, [running, session?.endedAt, resume]);

    const handleStart = async () => {
        if (session && !running) {
            const ok = await confirm({
                title: "Séance en cours",
                message: "Une autre séance est déjà en cours. Voulez-vous la remplacer ?",
                confirmLabel: "Remplacer",
                destructive: true,
            });
            if (!ok) return;
            clearAllCheckedSets();
        }
        hapticTap();
        start(workoutId);
    };

    const handleFinish = async () => {
        const ok = await confirm({
            title: "Confirmation",
            message: "Voulez-vous vraiment terminer la séance ?",
            confirmLabel: "Terminer",
        });
        if (!ok) return;
        finish();
        router.push(`/workouts/${workoutId}/finish`);
    };

    const handleDelete = async () => {
        const ok = await confirm({
            title: "Confirmation",
            message: "Voulez-vous vraiment supprimer cette séance ?",
            confirmLabel: "Supprimer",
            destructive: true,
        });
        if (!ok) return;
        try {
            await deleteWorkout(workoutId);
            if (running) {
                clear();
                clearAllCheckedSets();
            }
            invalidateWorkoutsCache();
            toast("Séance supprimée");
            router.replace("/workouts");
        } catch (err) {
            alert(getErrorMessage(err, "Erreur lors de la suppression de la séance"), "Erreur");
        }
    };

    if (loading) return <Loader />;

    if (error || !workout) {
        return (
            <main className="page-shell">
                <StackHeader title="Exercice" backHref="/workouts" />
                <ErrorState message={error ?? "Séance introuvable."} onRetry={() => refresh(false)} />
            </main>
        );
    }

    return (
        <main className="page-shell workout-detail">
            <StackHeader
                title={workout.name}
                backHref="/workouts"
                right={
                    <button type="button" className="icon-button" aria-label="Options de la séance" onClick={() => setMenuOpen(true)}>
                        <Ellipsis size={24} />
                    </button>
                }
            />

            {workout.exercises.length === 0 ? (
                <EmptyState message="Aucun exercice enregistré pour le moment." />
            ) : (
                <>
                    <div className="workout-detail__bar">
                        <h2 className="workout-detail__heading">Exercice</h2>
                        <button
                            type="button"
                            className={`workout-detail__session ${running ? "workout-detail__session--running" : ""}`}
                            onClick={running ? handleFinish : handleStart}
                        >
                            {running ? "Terminer" : "Commencer"}
                        </button>
                    </div>
                    <Chrono running={running} />

                    <ul className="workout-detail__list">
                        {workout.exercises.map((exercise) => (
                            <li key={exercise.id}>
                                <Link href={`/exercises/${exercise.id}`} className="exercise-item">
                                    <span className="exercise-item__name">{exercise.name}</span>
                                    {exercise.completed && <Check className="exercise-item__done" size={28} aria-label="Terminé" />}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </>
            )}

            <PlusButton href={`/workouts/${workoutId}/exercises/new`} label="Nouvel exercice" />

            <OptionsSheet
                open={menuOpen}
                onClose={() => setMenuOpen(false)}
                title="Options de la séance"
                options={[
                    { label: "Modifier la séance", icon: Pencil, onSelect: () => router.push(`/workouts/${workoutId}/edit`) },
                    { label: "Supprimer la séance", icon: Trash, onSelect: handleDelete, destructive: true },
                ]}
            />
        </main>
    );
}
