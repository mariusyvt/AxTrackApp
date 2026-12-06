import Link from "next/link";
import { Check, ChevronRight } from "lucide-react";
import { Exercise } from "@/types/exercise.types";

/** Ligne d'exercice dans le détail d'une séance. */
export default function ExerciseItem({ exercise, index }: { exercise: Exercise; index: number }) {
    const count = exercise.sets.length;
    const meta = `${count} série${count > 1 ? "s" : ""}`;

    return (
        <Link href={`/exercises/${exercise.id}`} className={`exercise-item ${exercise.completed ? "exercise-item--done" : ""}`}>
            <span className="exercise-item__index" aria-hidden="true">
                {exercise.completed ? <Check size={16} strokeWidth={3} /> : index + 1}
            </span>
            <span className="exercise-item__text">
                <span className="exercise-item__name">{exercise.name}</span>
                <span className="exercise-item__meta">{meta}</span>
            </span>
            {exercise.completed && <span className="visually-hidden">Terminé</span>}
            <ChevronRight className="exercise-item__chevron" size={20} aria-hidden="true" />
        </Link>
    );
}
