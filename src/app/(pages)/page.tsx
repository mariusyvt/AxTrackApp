"use client";

import { useMemo } from "react";
import { useWorkouts } from "@/hooks/useWorkouts";
import { useAuth } from "@/hooks/useAuth";
import { DayOfWeek } from "@/types/workout.types";
import WeekDays from "@/components/home/WeekDays";

export default function HomePage() {
    const { user } = useAuth();
    const { workouts } = useWorkouts();

    const plannedDays = useMemo(
        () => new Set(workouts.map((w) => w.day_of_week).filter((d): d is DayOfWeek => d !== null)),
        [workouts]
    );

    return (
        <main className="page-shell home-page">
            <h1 className="page-title">Accueil</h1>
            {user && <p className="home-page__greeting">Salut {user.first_name} !</p>}
            <WeekDays plannedDays={plannedDays} />
        </main>
    );
}
