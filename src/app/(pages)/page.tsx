"use client";

import { useMemo } from "react";
import Link from "next/link";
import { CalendarCheck, ChevronRight, Dumbbell, Repeat, Timer } from "lucide-react";
import { useWorkouts } from "@/hooks/useWorkouts";
import { useWeekStats } from "@/hooks/useWeekStats";
import { useElapsed, useWorkoutSession } from "@/hooks/useWorkoutSession";
import { DayOfWeek } from "@/types/workout.types";
import { dateToDay } from "@/utils/days.utils";
import { formatDuration } from "@/utils/format.utils";
import { formatInteger, formatTotalDuration } from "@/utils/stats.utils";
import PageHeader from "@/components/ui/PageHeader";
import Section from "@/components/ui/Section";
import IconBox from "@/components/ui/IconBox";
import StatCard from "@/components/ui/StatCard";
import WeekDays from "@/components/home/WeekDays";
import WorkoutCard from "@/components/workouts/WorkoutCard";
import Loader from "@/components/Loader";

function RunningSession({ workoutId, name }: { workoutId: number; name: string }) {
    const elapsed = useElapsed();
    return (
        <Link href={`/workouts/${workoutId}`} className="running-session">
            <IconBox tone="green">
                <Timer />
            </IconBox>
            <span className="running-session__text">
                <span className="running-session__name">{name}</span>
            </span>
            <span className="running-session__time" role="timer">
                {formatDuration(elapsed)}
            </span>
            <ChevronRight size={20} aria-hidden="true" />
        </Link>
    );
}

export default function HomePage() {
    const { workouts, loading } = useWorkouts();
    const { session } = useWorkoutSession();
    const { stats } = useWeekStats();

    const plannedDays = useMemo(
        () => new Set(workouts.map((w) => w.day_of_week).filter((d): d is DayOfWeek => d !== null)),
        [workouts]
    );
    // Rendu uniquement côté client (pages protégées) : pas de risque d'écart d'hydratation.
    const today = dateToDay(new Date());
    const todayWorkouts = workouts.filter((w) => w.day_of_week === today);
    const running = session && !session.endedAt ? workouts.find((w) => w.id === session.workoutId) : undefined;

    return (
        <main className="page-shell home-page">
            <PageHeader root title="Accueil" />

            <div className="card">
                <WeekDays plannedDays={plannedDays} />
            </div>

            {running && <RunningSession workoutId={running.id} name={running.name} />}

            <Section title="Aujourd'hui">
                {loading ? (
                    <Loader inline />
                ) : todayWorkouts.length > 0 ? (
                    <ul className="list">
                        {todayWorkouts.map((w) => (
                            <li key={w.id}>
                                <WorkoutCard workout={w} />
                            </li>
                        ))}
                    </ul>
                ) : (
                    <div className="card card--padded home-page__rest">
                        <p className="hint">Aucune séance prévue aujourd&apos;hui.</p>
                    </div>
                )}
            </Section>

            {stats && (
                <Section title="Cette semaine">
                    <div className="stat-grid">
                        <StatCard icon={CalendarCheck} label="Séances" value={String(stats.count)} />
                        <StatCard icon={Timer} label="Durée" value={formatTotalDuration(stats.durationSeconds)} />
                        <StatCard icon={Dumbbell} tone="orange" label="Charge" value={formatInteger(stats.totalWeight)} unit="kg" />
                        <StatCard icon={Repeat} tone="orange" label="Volume" value={formatInteger(stats.volume)} unit="reps" />
                    </div>
                </Section>
            )}
        </main>
    );
}
