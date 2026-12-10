import { describe, expect, it, vi } from "vitest";
import { ExerciseEditPlanError, runExerciseEditPlan } from "@/api/services/exercise-edit.service";
import { addSet, updateExercise } from "@/api/services/exercise.service";

vi.mock("@/api/services/exercise.service", () => ({
    addSet: vi.fn(),
    createSetting: vi.fn(),
    deleteSetRow: vi.fn(),
    updateExercise: vi.fn(),
    updateSetRow: vi.fn(),
    updateSetting: vi.fn(),
}));

describe("runExerciseEditPlan", () => {
    it("indique combien d'opérations ont été appliquées avant l'échec", async () => {
        vi.mocked(updateExercise).mockResolvedValue({} as never);
        vi.mocked(addSet).mockResolvedValueOnce({} as never).mockRejectedValueOnce(new Error("Conflit"));

        const error = await runExerciseEditPlan(1, [
            { type: "patch-exercise", payload: { name: "Squat" } },
            { type: "add-row", kind: "drop-sets", payload: { weight: 50, reps: 10 } },
            { type: "add-row", kind: "drop-sets", payload: { weight: 50, reps: 10 } },
            { type: "add-row", kind: "drop-sets", payload: { weight: 50, reps: 10 } },
        ]).catch((err) => err);

        expect(error).toBeInstanceOf(ExerciseEditPlanError);
        expect(error.applied).toBe(2);
        expect(error.message).toBe("Conflit");
        expect(addSet).toHaveBeenCalledTimes(2);
    });
});
