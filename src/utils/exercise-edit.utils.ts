import {
    AddSetPayload,
    CreateSettingPayload,
    Exercise,
    PatchExercisePayload,
    PatchSetPayload,
    PatchSettingPayload,
    SetKind,
} from "@/types/exercise.types";
import { formatSetDuration, formatWeight, MAX_REPS, MAX_WEIGHT, parseIntStrict, parseWeight } from "@/utils/format.utils";
import {
    createEmptyExerciseForm,
    ExerciseFormState,
    GRIP_SETTING_NAME,
    MACHINE_SETTINGS,
    parseRestInput,
    SupersetDraft,
    validateSupersets,
} from "@/utils/exercise-form.utils";

/**
 * Modification d'un exercice : l'API n'a pas de mise à jour « complète » en un appel,
 * on traduit donc l'écart entre l'exercice et le formulaire en une suite d'appels.
 */
export type ExerciseEditOp =
    | { type: "patch-exercise"; payload: PatchExercisePayload }
    | { type: "add-row"; kind: SetKind; payload: AddSetPayload }
    | { type: "patch-row"; kind: SetKind; rowId: number; payload: PatchSetPayload }
    | { type: "delete-row"; kind: SetKind; rowId: number }
    | { type: "create-setting"; payload: CreateSettingPayload }
    | { type: "patch-setting"; settingId: number; payload: PatchSettingPayload };

export type BuildEditPlanResult = { ops: ExerciseEditOp[]; error?: undefined } | { ops?: undefined; error: string };

/** Lignes de superset groupées par nom, dans l'ordre d'apparition. */
const groupSupersets = (exercise: Exercise) => {
    const groups = new Map<string, Exercise["supersets"]>();
    for (const row of [...exercise.supersets].sort((a, b) => a.set_number - b.set_number)) {
        groups.set(row.name, [...(groups.get(row.name) ?? []), row]);
    }
    return groups;
};

/** Pré-remplit le formulaire à partir de l'exercice (valeurs de la première série de chaque bloc). */
export const exerciseToForm = (exercise: Exercise): ExerciseFormState => {
    const form = createEmptyExerciseForm();
    const firstSet = exercise.sets[0];
    const firstDrop = [...exercise.drop_sets].sort((a, b) => a.set_number - b.set_number)[0];

    form.name = exercise.name;
    form.type = exercise.type ?? "reps";
    form.duration = firstSet && form.type === "duration" ? formatSetDuration(firstSet.duration_seconds) : "";
    form.rest = exercise.rest_seconds ? formatSetDuration(exercise.rest_seconds) : "";
    form.sets = String(exercise.sets.length);
    form.weight = firstSet ? formatWeight(firstSet.weight) : "";
    form.reps = firstSet ? String(firstSet.reps) : "";
    form.dropEnabled = exercise.drop_sets.length > 0;
    form.dropWeight = firstDrop ? formatWeight(firstDrop.weight) : "";
    form.dropReps = firstDrop ? String(firstDrop.reps) : "";
    form.supersets = [...groupSupersets(exercise)].map(([name, rows]) => ({
        name,
        originalName: name,
        weight: formatWeight(rows[0].weight),
        reps: String(rows[0].reps),
    }));

    for (const name of MACHINE_SETTINGS) {
        const setting = exercise.settings.find((s) => s.name === name && s.type === "int");
        if (setting) form.settings[name] = { enabled: setting.enabled, value: setting.int_value ?? 0 };
    }
    const grip = exercise.settings.find((s) => s.name === GRIP_SETTING_NAME && s.type === "string");
    if (grip) {
        form.gripEnabled = grip.enabled;
        form.grip = grip.string_value ?? "";
    }
    return form;
};

const parseBlock = (weightRaw: string, repsRaw: string, label: string) => {
    const weight = parseWeight(weightRaw);
    if (weight === null || weight > MAX_WEIGHT) return { error: `${label} : poids invalide (0 à 9999,99 kg)` };
    const reps = parseIntStrict(repsRaw);
    if (reps === null || reps > MAX_REPS) return { error: `${label} : nombre de reps invalide (0 à 1000)` };
    return { weight, reps };
};

/** Champs `weight` / `reps` qui diffèrent de la ligne. */
const diffRow = (row: { weight: number; reps: number }, weight: number, reps: number): PatchSetPayload => ({
    ...(Number(row.weight) !== weight ? { weight } : {}),
    ...(row.reps !== reps ? { reps } : {}),
});

/**
 * Calcule les appels API pour passer de `exercise` à `form`.
 * Les séries de travail ne sont pas touchées (elles se modifient dans le détail).
 * Les valeurs du dégressif / d'un superset ne sont appliquées à toutes ses lignes que si elles ont changé.
 */
export const buildExerciseEditPlan = (exercise: Exercise, form: ExerciseFormState): BuildEditPlanResult => {
    const ops: ExerciseEditOp[] = [];
    const initial = exerciseToForm(exercise);
    const setCount = Math.max(exercise.sets.length, 1);

    // Nom et temps de repos (un seul PATCH de l'exercice)
    const name = form.name.trim();
    if (!name) return { error: "Veuillez entrer un nom d'exercice" };
    if (name.length > 100) return { error: "Le nom de l'exercice doit faire 100 caractères maximum" };
    const rest = parseRestInput(form.rest);
    if (rest.error !== undefined) return { error: rest.error };
    const exercisePatch: PatchExercisePayload = {
        ...(name !== exercise.name ? { name } : {}),
        ...(rest.value !== (exercise.rest_seconds ?? null) ? { rest_seconds: rest.value } : {}),
    };
    if (Object.keys(exercisePatch).length) ops.push({ type: "patch-exercise", payload: exercisePatch });

    // Dégressif
    if (form.dropEnabled) {
        if (!form.dropWeight.trim() || !form.dropReps.trim()) {
            return { error: "Veuillez renseigner le poids et les reps du dégressif" };
        }
        const drop = parseBlock(form.dropWeight, form.dropReps, "Dégressif");
        if ("error" in drop) return { error: drop.error! };
        if (exercise.drop_sets.length === 0) {
            for (let i = 0; i < setCount; i++) {
                ops.push({ type: "add-row", kind: "drop-sets", payload: { weight: drop.weight, reps: drop.reps } });
            }
        } else if (form.dropWeight !== initial.dropWeight || form.dropReps !== initial.dropReps) {
            for (const row of exercise.drop_sets) {
                const payload = diffRow(row, drop.weight, drop.reps);
                if (Object.keys(payload).length) ops.push({ type: "patch-row", kind: "drop-sets", rowId: row.id, payload });
            }
        }
    } else {
        for (const row of exercise.drop_sets) ops.push({ type: "delete-row", kind: "drop-sets", rowId: row.id });
    }

    // Supersets : suppressions, puis renommages / valeurs, puis ajouts (évite les conflits de noms).
    const supersetError = validateSupersets(form.supersets);
    if (supersetError) return { error: supersetError };
    const existing = groupSupersets(exercise);
    const kept = new Map<string, SupersetDraft>();
    for (const draft of form.supersets) if (draft.originalName && existing.has(draft.originalName)) kept.set(draft.originalName, draft);

    for (const [groupName, rows] of existing) {
        if (!kept.has(groupName)) for (const row of rows) ops.push({ type: "delete-row", kind: "supersets", rowId: row.id });
    }
    // Renommages : l'API refuse un nom déjà porté (sans tenir compte de la casse). Si la cible est le nom actuel
    // d'un autre superset (échange A ↔ B, chaîne A → B → C), on passe d'abord par un nom temporaire unique.
    const renames = [...kept]
        .map(([groupName, draft]) => ({ groupName, rowId: existing.get(groupName)![0].id, newName: draft.name.trim() }))
        .filter((r) => r.newName !== r.groupName);
    const viaTemp = renames.filter((r) =>
        [...kept.keys()].some((other) => other !== r.groupName && other.toLowerCase() === r.newName.toLowerCase())
    );
    for (const r of viaTemp) {
        ops.push({ type: "patch-row", kind: "supersets", rowId: r.rowId, payload: { name: `__axtrack_tmp_${r.rowId}` } });
    }
    for (const r of [...renames.filter((r) => !viaTemp.includes(r)), ...viaTemp]) {
        ops.push({ type: "patch-row", kind: "supersets", rowId: r.rowId, payload: { name: r.newName } });
    }

    for (const [groupName, draft] of kept) {
        const rows = existing.get(groupName)!;
        const before = initial.supersets.find((s) => s.originalName === groupName)!;
        if (draft.weight !== before.weight || draft.reps !== before.reps) {
            const weight = parseWeight(draft.weight)!;
            const reps = parseIntStrict(draft.reps)!;
            for (const row of rows) {
                const payload = diffRow(row, weight, reps);
                if (Object.keys(payload).length) ops.push({ type: "patch-row", kind: "supersets", rowId: row.id, payload });
            }
        }
    }
    for (const draft of form.supersets.filter((d) => !d.originalName || !existing.has(d.originalName))) {
        const payload = { name: draft.name.trim(), weight: parseWeight(draft.weight)!, reps: parseIntStrict(draft.reps)! };
        for (let i = 0; i < setCount; i++) ops.push({ type: "add-row", kind: "supersets", payload });
    }

    // Réglages : création, (dés)activation ou nouvelle valeur.
    for (const settingName of MACHINE_SETTINGS) {
        const wanted = form.settings[settingName];
        const current = exercise.settings.find((s) => s.name === settingName && s.type === "int");
        if (wanted.enabled) {
            if (!current) {
                ops.push({ type: "create-setting", payload: { name: settingName, type: "int", int_value: wanted.value } });
            } else if (!current.enabled || current.int_value !== wanted.value) {
                ops.push({ type: "patch-setting", settingId: current.id, payload: { enabled: true, int_value: wanted.value } });
            }
        } else if (current?.enabled) {
            ops.push({ type: "patch-setting", settingId: current.id, payload: { enabled: false } });
        }
    }

    const currentGrip = exercise.settings.find((s) => s.name === GRIP_SETTING_NAME && s.type === "string");
    if (form.gripEnabled) {
        const grip = form.grip.trim();
        if (!grip) return { error: "Veuillez renseigner le type de prise" };
        if (grip.length > 255) return { error: "Le type de prise doit faire 255 caractères maximum" };
        if (!currentGrip) {
            ops.push({ type: "create-setting", payload: { name: GRIP_SETTING_NAME, type: "string", string_value: grip } });
        } else if (!currentGrip.enabled || currentGrip.string_value !== grip) {
            ops.push({ type: "patch-setting", settingId: currentGrip.id, payload: { enabled: true, string_value: grip } });
        }
    } else if (currentGrip?.enabled) {
        ops.push({ type: "patch-setting", settingId: currentGrip.id, payload: { enabled: false } });
    }

    return { ops };
};
