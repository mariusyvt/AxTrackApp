"use client";

import { useEffect, useState } from "react";
import { DayOfWeek } from "@/types/workout.types";
import { getCurrentWeek, WeekDay } from "@/utils/days.utils";

interface WeekDaysProps {
    /** Jours ayant au moins une séance planifiée (point orange). */
    plannedDays: Set<DayOfWeek>;
}

export default function WeekDays({ plannedDays }: WeekDaysProps) {
    // Calculée côté client pour utiliser le fuseau horaire de l'appareil.
    const [week, setWeek] = useState<WeekDay[] | null>(null);

    useEffect(() => {
        const update = () => setWeek(getCurrentWeek());
        update();
        const onVisible = () => {
            if (document.visibilityState === "visible") update();
        };
        document.addEventListener("visibilitychange", onVisible);
        return () => document.removeEventListener("visibilitychange", onVisible);
    }, []);

    return (
        <ul className="week-days" aria-label="Semaine en cours">
            {(week ?? []).map((d) => (
                <li
                    key={d.day}
                    className={`week-days__day ${d.isToday ? "week-days__day--today" : ""}`}
                    aria-current={d.isToday ? "date" : undefined}
                >
                    <span className="week-days__label">{d.short}</span>
                    <span className="week-days__date">{d.date}</span>
                    {plannedDays.has(d.day) && <span className="week-days__dot" aria-label="Séance prévue" />}
                </li>
            ))}
        </ul>
    );
}
