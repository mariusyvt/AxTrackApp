import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { WorkoutSummary } from "@/types/workout.types";
import { dayToLabel } from "@/utils/days.utils";

/** Carte orange d'une séance : nom en gros (MangoGrotesque Black), infos en dessous. */
export default function WorkoutCard({ workout }: { workout: WorkoutSummary }) {
    const count = workout.exercise_count ?? 0;
    const meta = [workout.category?.name, dayToLabel(workout.day_of_week), `${count} exercice${count > 1 ? "s" : ""}`]
        .filter(Boolean)
        .join(" · ");

    return (
        <Link href={`/workouts/${workout.id}`} className="workout-card">
            <span className="workout-card__text">
                <span className="workout-card__name">{workout.name}</span>
                <span className="workout-card__meta">{meta}</span>
            </span>
            <span className="workout-card__chevron" aria-hidden="true">
                <ChevronRight size={22} strokeWidth={2.5} />
            </span>
        </Link>
    );
}
