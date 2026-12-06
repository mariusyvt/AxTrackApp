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
import { CalendarDays, Dumbbell, Repeat, Timer } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import Section from "@/components/ui/Section";
import Segmented from "@/components/ui/Segmented";
import StatCard from "@/components/ui/StatCard";
import StickyFooter from "@/components/ui/StickyFooter";
import ErrorState from "@/components/ui/ErrorState";
import Loader from "@/components/Loader";

const MAX_DURATION = 86_400;

const DIFFICULTY_OPTIONS = DIFFICULTIES.map((d) => ({
    value: d.label,
    label: d.label,
    hint: { Facile: "Tranquille", Moyen: "Soutenu", Difficile: "À fond" }[d.label],
}));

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
                <PageHeader title="Récapitulatif" backHref={`/workouts/${workoutId}`} />
                <ErrorState message={error ?? "Séance introuvable."} onRetry={() => refresh(false)} />
            </main>
        );
    }

    return (
        <main className="page-shell page-shell--form finish-page">
            <PageHeader title="Récapitulatif de l'entraînement" eyebrow={workout.name} backHref={`/workouts/${workoutId}`} />

            <Section title="Résumé">
                <div className="stat-grid">
                    <StatCard icon={Timer} label="Durée" value={formatDuration(duration)} />
                    <StatCard icon={Dumbbell} tone="orange" label="Charge soulevée" value={formatWeight(totals.totalWeight)} unit="kg" />
                    <StatCard icon={Repeat} tone="orange" label="Volume" value={String(totals.volume)} unit="reps" />
                    <StatCard icon={CalendarDays} label="Date" value={formatDate()} />
                </div>
            </Section>

            <Section title="Difficulté" hint="Comment as-tu trouvé cette séance ?">
                <Segmented label="Difficulté" options={DIFFICULTY_OPTIONS} value={difficulty} onChange={setDifficulty} />
            </Section>

            <StickyFooter>
                <button type="button" className="btn btn--primary" onClick={handleValidate} disabled={submitting}>
                    {submitting ? "Enregistrement…" : "Valider la séance"}
                </button>
            </StickyFooter>
        </main>
    );
}
