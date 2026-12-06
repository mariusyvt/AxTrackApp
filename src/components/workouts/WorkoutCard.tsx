import Link from "next/link";
import { ChevronRight, Dumbbell } from "lucide-react";
import { WorkoutSummary } from "@/types/workout.types";
import { dayToLabel } from "@/utils/days.utils";
import IconBox from "@/components/ui/IconBox";

export default function WorkoutCard({ workout }: { workout: WorkoutSummary }) {
    const count = workout.exercise_count ?? 0;
    const meta = [workout.category?.name, dayToLabel(workout.day_of_week), `${count} exercice${count > 1 ? "s" : ""}`]
        .filter(Boolean)
        .join(" · ");

    return (
        <Link href={`/workouts/${workout.id}`} className="workout-card">
            <IconBox tone="orange">
                <Dumbbell />
            </IconBox>
            <span className="workout-card__text">
                <span className="workout-card__name">{workout.name}</span>
                <span className="workout-card__meta">{meta}</span>
            </span>
            <ChevronRight className="workout-card__chevron" size={20} aria-hidden="true" />
        </Link>
    );
}
