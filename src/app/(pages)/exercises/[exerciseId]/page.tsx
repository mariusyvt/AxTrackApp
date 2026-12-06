"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Ellipsis, Pencil, Timer, Trash } from "lucide-react";
import {
    addSet,
    addSupersetSet,
    deleteExercise,
    deleteSetRow,
    updateExercise,
    updateSetRow,
} from "@/api/services/exercise.service";
import { getErrorMessage } from "@/api/config/api.config";
import { Exercise, ExerciseSet, SetKind } from "@/types/exercise.types";
import { useExercise } from "@/hooks/useExercise";
import { useCheckedSets } from "@/hooks/useCheckedSets";
import { useFeedback } from "@/hooks/useFeedback";
import { useElapsed, useWorkoutSession } from "@/hooks/useWorkoutSession";
import { getActiveIndex, getSupersetNames, groupSetsByNumber } from "@/utils/workout.utils";
import {
    formatDateTime,
    formatDuration,
    formatWeight,
    MAX_REPS,
    parseIntStrict,
    parseWeight,
    sanitizeIntInput,
    sanitizeWeightInput,
} from "@/utils/format.utils";
import { writeCheckedSets } from "@/utils/storage.utils";
import { hapticTap } from "@/utils/haptics.utils";
import SetRow, { SetCell, SetField, SetStatus } from "@/components/exercises/SetRow";
import SettingTiles from "@/components/exercises/SettingTiles";
import PageHeader from "@/components/ui/PageHeader";
import Section from "@/components/ui/Section";
import OptionsSheet from "@/components/ui/OptionsSheet";
import AddButton from "@/components/ui/AddButton";
import ErrorState from "@/components/ui/ErrorState";
import Loader from "@/components/Loader";

const DEBOUNCE_MS = 300;

const LIST_KEY: Record<SetKind, "sets" | "drop_sets" | "supersets"> = {
    sets: "sets",
    "drop-sets": "drop_sets",
    supersets: "supersets",
};

const cellKey = (cell: SetCell, field: SetField) => `${cell.kind}-${cell.row.id}-${field}`;

/** Remplace la valeur `field` de la ligne `rowId` dans la liste `kind` de l'exercice. */
const patchRow = (exercise: Exercise, kind: SetKind, rowId: number, field: SetField, value: number): Exercise => {
    const listKey = LIST_KEY[kind];
    const list = exercise[listKey] as ExerciseSet[];
    return { ...exercise, [listKey]: list.map((r) => (r.id === rowId ? { ...r, [field]: value } : r)) };
};

function SessionTimer() {
    const elapsed = useElapsed();
    return (
        <div className="exercise-detail__timer">
            <Timer size={16} aria-hidden="true" />
            <span>Séance en cours</span>
            <span className="exercise-detail__timer-value" role="timer">
                {formatDuration(elapsed)}
            </span>
        </div>
    );
}

interface PendingEdit {
    timer: number;
    run: () => Promise<void>;
}

export default function ExerciseDetailPage() {
    const router = useRouter();
    const exerciseId = Number(useParams<{ exerciseId: string }>().exerciseId);
    const { exercise, setExercise, loading, error, refresh } = useExercise(exerciseId);
    const { checked, toggle } = useCheckedSets(exerciseId);
    const { isRunning } = useWorkoutSession();
    const { alert, confirm, prompt, toast } = useFeedback();

    const [drafts, setDrafts] = useState<Record<string, string>>({});
    const [menuOpen, setMenuOpen] = useState(false);
    const [busy, setBusy] = useState(false);
    const pending = useRef(new Map<string, PendingEdit>());
    // Valeur confirmée par le serveur avant la première modification en attente (rollback).
    const snapshots = useRef(new Map<string, number>());

    const groups = useMemo(() => (exercise ? groupSetsByNumber(exercise) : []), [exercise]);
    // Ignore les identifiants de séries supprimées entre-temps.
    const checkedIds = useMemo(() => {
        const ids = new Set(groups.map((g) => g.set.id));
        return new Set(checked.filter((id) => ids.has(id)));
    }, [checked, groups]);
    const activeIndex = getActiveIndex(groups, checkedIds);

    /** Exécute immédiatement les modifications en attente (avant ajout / suppression / départ). */
    const flushPending = useCallback(async () => {
        const edits = [...pending.current.values()];
        pending.current.clear();
        edits.forEach((e) => window.clearTimeout(e.timer));
        await Promise.allSettled(edits.map((e) => e.run()));
    }, []);

    useEffect(() => () => void flushPending(), [flushPending]);

    /** `completed` = toutes les séries cochées ; synchronisé avec l'API si besoin. */
    const syncCompleted = useCallback(
        async (current: Exercise, ids: Set<number>) => {
            const allChecked = current.sets.length > 0 && current.sets.every((s) => ids.has(s.id));
            if (allChecked === current.completed) return;
            setExercise((e) => (e ? { ...e, completed: allChecked } : e));
            try {
                await updateExercise(current.id, { completed: allChecked });
            } catch {
                setExercise((e) => (e ? { ...e, completed: current.completed } : e));
            }
        },
        [setExercise]
    );

    const getValue = (cell: SetCell, field: SetField) =>
        drafts[cellKey(cell, field)] ?? (field === "weight" ? formatWeight(Number(cell.row.weight)) : String(cell.row.reps));

    const handleChange = (cell: SetCell, field: SetField, raw: string) => {
        if (!exercise) return;
        const key = cellKey(cell, field);
        let text = field === "weight" ? sanitizeWeightInput(raw) : sanitizeIntInput(raw, 4);
        let value = field === "weight" ? parseWeight(text) : parseIntStrict(text);
        if (field === "reps" && value !== null && value > MAX_REPS) {
            value = MAX_REPS;
            text = String(MAX_REPS);
        }
        setDrafts((d) => ({ ...d, [key]: text }));
        if (value === null) return;
        const newValue = value;

        if (!snapshots.current.has(key)) snapshots.current.set(key, Number(cell.row[field]));
        setExercise((e) => (e ? patchRow(e, cell.kind, cell.row.id, field, newValue) : e));

        const existing = pending.current.get(key);
        if (existing) window.clearTimeout(existing.timer);

        const run = async () => {
            pending.current.delete(key);
            try {
                await updateSetRow(exercise.id, cell.kind, cell.row.id, { [field]: newValue });
                if (!pending.current.has(key)) snapshots.current.delete(key);
            } catch (err) {
                const original = snapshots.current.get(key);
                snapshots.current.delete(key);
                if (original !== undefined) {
                    setExercise((e) => (e ? patchRow(e, cell.kind, cell.row.id, field, original) : e));
                }
                setDrafts((d) => {
                    const next = { ...d };
                    delete next[key];
                    return next;
                });
                toast(getErrorMessage(err, "La modification n'a pas pu être enregistrée."), "error");
            }
        };
        pending.current.set(key, { timer: window.setTimeout(run, DEBOUNCE_MS), run });
    };

    const handleBlur = (cell: SetCell, field: SetField) => {
        const key = cellKey(cell, field);
        setDrafts((d) => {
            if (!(key in d)) return d;
            const next = { ...d };
            delete next[key];
            return next;
        });
    };

    const handleToggle = (setId: number) => {
        if (!exercise) return;
        hapticTap();
        const next = new Set(checkedIds);
        if (next.has(setId)) next.delete(setId);
        else next.add(setId);
        toggle(setId);
        void syncCompleted(exercise, next);
    };

    const handleAddSet = async () => {
        if (!exercise || busy) return;
        hapticTap();
        setBusy(true);
        try {
            await flushPending();
            await addSet(exercise.id, "sets");
            if (exercise.drop_set_enabled) await addSet(exercise.id, "drop-sets");
            for (const name of getSupersetNames(exercise)) await addSupersetSet(exercise.id, name);
        } catch (err) {
            toast(getErrorMessage(err, "Impossible d'ajouter une nouvelle série"), "error");
        }
        const fresh = await refresh(true);
        if (fresh) await syncCompleted(fresh, checkedIds);
        setBusy(false);
    };

    const handleDeleteGroup = async (index: number) => {
        if (!exercise || busy) return;
        if (groups.length <= 1) {
            await alert("Vous devez garder au moins une série dans l'exercice", "Action impossible");
            return;
        }
        const group = groups[index];
        setBusy(true);
        try {
            await flushPending();
            for (const s of group.supersets) await deleteSetRow(exercise.id, "supersets", s.id);
            if (group.dropSet) await deleteSetRow(exercise.id, "drop-sets", group.dropSet.id);
            await deleteSetRow(exercise.id, "sets", group.set.id);
            if (checked.includes(group.set.id)) toggle(group.set.id);
        } catch (err) {
            toast(getErrorMessage(err, "Impossible de supprimer la série"), "error");
        }
        const fresh = await refresh(true);
        if (fresh) await syncCompleted(fresh, new Set([...checkedIds].filter((id) => id !== group.set.id)));
        setBusy(false);
    };

    const handleRename = async () => {
        if (!exercise) return;
        const name = await prompt({
            title: "Renommer l'exercice",
            message: "Nouveau nom de l'exercice",
            defaultValue: exercise.name,
            maxLength: 100,
            confirmLabel: "Renommer",
        });
        if (!name || name === exercise.name) return;
        try {
            await updateExercise(exercise.id, { name });
            await refresh(true);
            toast("Exercice renommé");
        } catch (err) {
            alert(getErrorMessage(err, "Impossible de renommer l'exercice"), "Erreur");
        }
    };

    const handleDelete = async () => {
        if (!exercise) return;
        const ok = await confirm({
            title: "Confirmation",
            message: "Voulez-vous vraiment supprimer cet exercice ?",
            confirmLabel: "Supprimer",
            destructive: true,
        });
        if (!ok) return;
        try {
            pending.current.forEach((e) => window.clearTimeout(e.timer));
            pending.current.clear();
            await deleteExercise(exercise.id);
            writeCheckedSets(exercise.id, []);
            toast("Exercice supprimé");
            router.replace(`/workouts/${exercise.workout_id}`);
        } catch (err) {
            alert(getErrorMessage(err, "Impossible de supprimer l'exercice"), "Erreur");
        }
    };

    if (loading) return <Loader />;

    if (error || !exercise) {
        return (
            <main className="page-shell">
                <PageHeader title="Exercice" backHref="/workouts" />
                <ErrorState message={error ?? "Exercice introuvable."} onRetry={() => refresh(false)} />
            </main>
        );
    }

    const statusOf = (index: number): SetStatus =>
        activeIndex === -1 || index < activeIndex ? "done" : index === activeIndex ? "active" : "upcoming";

    const doneCount = groups.filter((g) => checkedIds.has(g.set.id)).length;
    const hasSettings = exercise.settings.some((st) => st.enabled);

    return (
        <main className="page-shell exercise-detail">
            <PageHeader
                title={exercise.name}
                eyebrow="Exercice"
                subtitle={`Dernière modification : ${formatDateTime(exercise.updated_at)}`}
                backHref={`/workouts/${exercise.workout_id}`}
                actions={
                    <button type="button" className="circle-btn" aria-label="Options de l'exercice" onClick={() => setMenuOpen(true)}>
                        <Ellipsis size={20} />
                    </button>
                }
            />

            {isRunning(exercise.workout_id) && <SessionTimer />}

            {hasSettings && (
                <Section title="Réglages">
                    <SettingTiles settings={exercise.settings} />
                </Section>
            )}

            <Section title="Séries" aside={`${doneCount}/${groups.length}`}>
                <div className="set-table" aria-busy={busy}>
                    <div className="set-table__head" aria-hidden="true">
                        <span>Série</span>
                        <span>Poids</span>
                        <span>Reps</span>
                        <span>Fait</span>
                    </div>
                    <ul className="set-table__body">
                        {groups.map((group, index) => (
                            <SetRow
                                key={group.set.id}
                                group={group}
                                status={statusOf(index)}
                                checked={checkedIds.has(group.set.id)}
                                getValue={getValue}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                onToggle={() => handleToggle(group.set.id)}
                                onDelete={() => handleDeleteGroup(index)}
                            />
                        ))}
                    </ul>
                </div>
                <p className="hint">Glisse une série vers la gauche (ou touche son numéro) pour la supprimer.</p>
                <AddButton label="Ajouter une série" onClick={handleAddSet} disabled={busy} />
            </Section>

            <OptionsSheet
                open={menuOpen}
                onClose={() => setMenuOpen(false)}
                title="Options de l'exercice"
                options={[
                    { label: "Renommer l'exercice", icon: Pencil, onSelect: handleRename },
                    { label: "Supprimer l'exercice", icon: Trash, onSelect: handleDelete, destructive: true },
                ]}
            />
        </main>
    );
}
