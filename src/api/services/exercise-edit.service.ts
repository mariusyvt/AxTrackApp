import { ExerciseEditOp } from "@/utils/exercise-edit.utils";
import { addSet, createSetting, deleteSetRow, updateExercise, updateSetRow, updateSetting } from "@/api/services/exercise.service";

/** Exécute le plan dans l'ordre (les suppressions précèdent les renommages et ajouts). */
export const runExerciseEditPlan = async (exerciseId: number, ops: ExerciseEditOp[]) => {
    for (const op of ops) {
        switch (op.type) {
            case "patch-exercise":
                await updateExercise(exerciseId, op.payload);
                break;
            case "add-row":
                await addSet(exerciseId, op.kind, op.payload);
                break;
            case "patch-row":
                await updateSetRow(exerciseId, op.kind, op.rowId, op.payload);
                break;
            case "delete-row":
                await deleteSetRow(exerciseId, op.kind, op.rowId);
                break;
            case "create-setting":
                await createSetting(exerciseId, op.payload);
                break;
            case "patch-setting":
                await updateSetting(exerciseId, op.settingId, op.payload);
                break;
        }
    }
};
