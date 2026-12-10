import { ExerciseEditOp } from "@/utils/exercise-edit.utils";
import { addSet, createSetting, deleteSetRow, updateExercise, updateSetRow, updateSetting } from "@/api/services/exercise.service";

/** Échec en cours de plan : les `applied` premières opérations ont déjà été enregistrées (pas de rollback côté API). */
export class ExerciseEditPlanError extends Error {
    readonly applied: number;

    constructor(applied: number, cause: unknown) {
        super(cause instanceof Error ? cause.message : "");
        this.name = "ExerciseEditPlanError";
        this.applied = applied;
    }
}

const runOp = async (exerciseId: number, op: ExerciseEditOp) => {
    switch (op.type) {
        case "patch-exercise":
            return updateExercise(exerciseId, op.payload);
        case "add-row":
            return addSet(exerciseId, op.kind, op.payload);
        case "patch-row":
            return updateSetRow(exerciseId, op.kind, op.rowId, op.payload);
        case "delete-row":
            return deleteSetRow(exerciseId, op.kind, op.rowId);
        case "create-setting":
            return createSetting(exerciseId, op.payload);
        case "patch-setting":
            return updateSetting(exerciseId, op.settingId, op.payload);
    }
};

/** Exécute le plan dans l'ordre (les suppressions précèdent les renommages et ajouts). */
export const runExerciseEditPlan = async (exerciseId: number, ops: ExerciseEditOp[]) => {
    for (const [index, op] of ops.entries()) {
        try {
            await runOp(exerciseId, op);
        } catch (err) {
            throw new ExerciseEditPlanError(index, err);
        }
    }
};
