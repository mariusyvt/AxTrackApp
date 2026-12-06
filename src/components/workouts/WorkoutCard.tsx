import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { WorkoutSummary } from "@/types/workout.types";

export default function WorkoutCard({ workout }: { workout: WorkoutSummary }) {
    return (
        <Link href={`/workouts/${workout.id}`} className="workout-card">
            <span className="workout-card__name">{workout.name}</span>
            <ChevronRight className="workout-card__chevron" size={44} aria-hidden="true" />
        </Link>
    );
}
