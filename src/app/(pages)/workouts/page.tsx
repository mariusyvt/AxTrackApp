"use client";

import { useWorkouts } from "@/hooks/useWorkouts";
import WorkoutCard from "@/components/workouts/WorkoutCard";
import PlusButton from "@/components/ui/PlusButton";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import Loader from "@/components/Loader";

export default function WorkoutsPage() {
    const { workouts, loading, error, refresh } = useWorkouts();

    return (
        <main className="page-shell workouts-page">
            <h1 className="page-title">Séance</h1>

            {loading ? (
                <Loader inline />
            ) : error ? (
                <ErrorState message={error} onRetry={refresh} />
            ) : (
                <>
                    {workouts.length === 0 ? (
                        <EmptyState message="Aucune séance enregistrée pour le moment." />
                    ) : (
                        <ul className="workouts-page__list">
                            {workouts.map((w) => (
                                <li key={w.id}>
                                    <WorkoutCard workout={w} />
                                </li>
                            ))}
                        </ul>
                    )}
                    <PlusButton href="/workouts/new" label="Nouvelle séance" />
                </>
            )}
        </main>
    );
}
