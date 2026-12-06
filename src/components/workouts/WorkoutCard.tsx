import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { WorkoutSummary } from "@/types/workout.types";

/** Carte orange d'une séance : nom en gros (MangoGrotesque Black). */
export default function WorkoutCard({ workout }: { workout: WorkoutSummary }) {
    return (
        <Link href={`/workouts/${workout.id}`} className="workout-card">
            <span className="workout-card__name">{workout.name}</span>
            <ChevronRight className="workout-card__chevron" size={28} strokeWidth={2.5} aria-hidden="true" />
        </Link>
    );
}
