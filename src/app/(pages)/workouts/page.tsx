"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { useWorkouts } from "@/hooks/useWorkouts";
import WorkoutCard from "@/components/workouts/WorkoutCard";
import PageHeader from "@/components/ui/PageHeader";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import Loader from "@/components/Loader";

export default function WorkoutsPage() {
    const { workouts, loading, error, refresh } = useWorkouts();
    const count = workouts.length;

    return (
        <main className="page-shell">
            <PageHeader
                root
                title="Séances"
                subtitle={!loading && !error ? (count > 0 ? `${count} séance${count > 1 ? "s" : ""}` : undefined) : undefined}
            />

            {loading ? (
                <Loader inline />
            ) : error ? (
                <ErrorState message={error} onRetry={refresh} />
            ) : count === 0 ? (
                <EmptyState
                    title="Aucune séance"
                    message="Aucune séance enregistrée pour le moment."
                    action={
                        <Link href="/workouts/new" className="btn btn--primary btn--auto">
                            <Plus size={18} aria-hidden="true" />
                            Créer une séance
                        </Link>
                    }
                />
            ) : (
                <ul className="list">
                    {workouts.map((w) => (
                        <li key={w.id}>
                            <WorkoutCard workout={w} />
                        </li>
                    ))}
                </ul>
            )}
        </main>
    );
}
