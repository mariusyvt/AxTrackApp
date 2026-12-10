"use client";

import { useParams } from "next/navigation";
import ExerciseForm from "@/components/exercises/ExerciseForm";

export default function NewExercisePage() {
    const { workoutId } = useParams<{ workoutId: string }>();
    return <ExerciseForm workoutId={Number(workoutId)} />;
}
