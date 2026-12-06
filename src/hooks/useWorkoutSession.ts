import { useContext } from "react";
import { ElapsedContext, WorkoutSessionContext } from "@/context/WorkoutSessionContext";

export const useWorkoutSession = () => {
    const context = useContext(WorkoutSessionContext);

    if (!context) {
        throw new Error("useWorkoutSession must be used within a WorkoutSessionProvider");
    }
    return context;
};

/** Secondes écoulées depuis le début de la séance en cours (0 sans séance). */
export const useElapsed = () => useContext(ElapsedContext);
