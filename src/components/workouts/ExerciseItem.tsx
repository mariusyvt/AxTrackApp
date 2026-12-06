import Link from "next/link";
import { Check, ChevronRight } from "lucide-react";
import { Exercise } from "@/types/exercise.types";
import { getSupersetNames } from "@/utils/workout.utils";
import { formatWeight } from "@/utils/format.utils";

/** Ligne d'exercice dans le détail d'une séance. */
export default function ExerciseItem({ exercise, index }: { exercise: Exercise; index: number }) {
    const count = exercise.sets.length;
    const first = exercise.sets[0];
    const supersets = getSupersetNames(exercise);
    const meta = `${count} série${count > 1 ? "s" : ""}${first ? ` · ${formatWeight(first.weight)} kg × ${first.reps}` : ""}`;

    return (
        <Link href={`/exercises/${exercise.id}`} className={`exercise-item ${exercise.completed ? "exercise-item--done" : ""}`}>
            <span className="exercise-item__index" aria-hidden="true">
                {exercise.completed ? <Check size={16} strokeWidth={3} /> : index + 1}
            </span>
            <span className="exercise-item__text">
                <span className="exercise-item__name">{exercise.name}</span>
                <span className="exercise-item__meta">{meta}</span>
                {(exercise.drop_set_enabled || supersets.length > 0) && (
                    <span className="exercise-item__tags">
                        {exercise.drop_set_enabled && <span className="tag tag--orange">Dégressif</span>}
                        {supersets.length > 0 && <span className="tag tag--green">Superset · {supersets.join(", ")}</span>}
                    </span>
                )}
            </span>
            {exercise.completed && <span className="visually-hidden">Terminé</span>}
            <ChevronRight className="exercise-item__chevron" size={20} aria-hidden="true" />
        </Link>
    );
}
