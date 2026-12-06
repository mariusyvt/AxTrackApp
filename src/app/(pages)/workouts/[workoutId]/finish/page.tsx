"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { createWorkoutSession } from "@/api/services/workout.service";
import { updateExercise } from "@/api/services/exercise.service";
import { getErrorMessage } from "@/api/config/api.config";
import { useWorkout } from "@/hooks/useWorkout";
import { useElapsed, useWorkoutSession } from "@/hooks/useWorkoutSession";
import { useFeedback } from "@/hooks/useFeedback";
import { computeWorkoutTotals } from "@/utils/workout.utils";
import { DIFFICULTIES, DifficultyLabel, difficultyToScore } from "@/utils/difficulty.utils";
import { formatDate, formatDuration, formatWeight } from "@/utils/format.utils";
import { clearAllCheckedSets } from "@/utils/storage.utils";
import StackHeader from "@/components/ui/StackHeader";
import Chip from "@/components/ui/Chip";
import ErrorState from "@/components/ui/ErrorState";
import Loader from "@/components/Loader";

const MAX_DURATION = 86_400;

export default function FinishWorkoutPage() {
    const router = useRouter();
    const workoutId = Number(useParams<{ workoutId: string }>().workoutId);
    const { workout, loading, error, refresh } = useWorkout(workoutId);
    const { session, finish, clear, isRunning } = useWorkoutSession();
    const elapsed = useElapsed();
    const { alert, toast } = useFeedback();
    const [difficulty, setDifficulty] = useState<DifficultyLabel | null>(null);
    const [submitting, setSubmitting] = useState(false);

    const running = isRunning(workoutId);
    const duration = running ? elapsed : 0;

    // Ouverture directe de l'URL : le chrono est figé comme après « Terminer ».
    useEffect(() => {
        if (running && !session?.endedAt) finish();
    }, [running, session?.endedAt, finish]);

    const totals = useMemo(() => computeWorkoutTotals(workout?.exercises ?? []), [workout]);

    const handleValidate = async () => {
        if (!workout || submitting) return;
        if (!difficulty) {
            await alert("Veuillez sélectionner un niveau de difficulté avant de valider", "Attention");
            return;
        }
        setSubmitting(true);
        try {
            await createWorkoutSession(workoutId, {
                duration_seconds: Math.min(MAX_DURATION, Math.max(1, duration)),
                total_weight: totals.totalWeight,
                volume: totals.volume,
                difficulty: difficultyToScore(difficulty),
                performed_at: new Date().toISOString(),
            });
        } catch (err) {
            setSubmitting(false);
            await alert(getErrorMessage(err, "Une erreur est survenue lors de la sauvegarde de la séance"), "Erreur");
            return;
        }

        await Promise.allSettled(
            workout.exercises.filter((e) => e.completed).map((e) => updateExercise(e.id, { completed: false }))
        );
        clearAllCheckedSets();
        if (running) clear();
        toast("Séance enregistrée");
        router.replace("/");
    };

    if (loading) return <Loader />;

    if (error || !workout) {
        return (
            <main className="page-shell">
                <StackHeader backHref={`/workouts/${workoutId}`} />
                <ErrorState message={error ?? "Séance introuvable."} onRetry={() => refresh(false)} />
            </main>
        );
    }

    return (
        <main className="page-shell finish-page">
            <StackHeader
                title={workout.name}
                backHref={`/workouts/${workoutId}`}
                right={
                    <button type="button" className="header-link" onClick={handleValidate} disabled={submitting}>
                        Valider
                    </button>
                }
            />

            <h2 className="finish-page__title">Récapitulatif de l&apos;entraînement</h2>

            <dl className="finish-page__stats">
                <div>
                    <dt>Durée</dt>
                    <dd>{formatDuration(duration)}</dd>
                </div>
                <div>
                    <dt>Charge soulevée</dt>
                    <dd>{formatWeight(totals.totalWeight)}kg</dd>
                </div>
                <div>
                    <dt>Volume</dt>
                    <dd>{totals.volume}</dd>
                </div>
            </dl>

            <hr className="separator" />

            <dl className="finish-page__row">
                <dt>Date</dt>
                <dd>{formatDate()}</dd>
            </dl>

            <hr className="separator" />

            <section className="finish-page__difficulty" aria-labelledby="difficulty-title">
                <h3 id="difficulty-title" className="finish-page__label">
                    Difficulté
                </h3>
                <div className="finish-page__chips" role="radiogroup" aria-labelledby="difficulty-title">
                    {DIFFICULTIES.map((d) => (
                        <Chip key={d.label} label={d.label} selected={difficulty === d.label} onClick={() => setDifficulty(d.label)} />
                    ))}
                </div>
            </section>

            <button type="button" className="button button--primary finish-page__submit" onClick={handleValidate} disabled={submitting}>
                {submitting ? "Enregistrement…" : "Valider"}
            </button>
        </main>
    );
}
