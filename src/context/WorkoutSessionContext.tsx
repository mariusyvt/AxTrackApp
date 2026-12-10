"use client";

import { createContext, ReactNode, useCallback, useEffect, useMemo, useState } from "react";
import { ActiveSession } from "@/types/session.types";
import { readJson, removeKey, writeJson } from "@/utils/storage.utils";
import { STORAGE_KEYS } from "@/utils/constants";
import { useAuth } from "@/hooks/useAuth";

export interface WorkoutSessionContextType {
    /** Séance en cours (persistée en localStorage : survit au rechargement / à la fermeture de la PWA). */
    session: ActiveSession | null;
    start: (workoutId: number) => void;
    /** Fige le chrono (appui sur « Terminer ») avant le récapitulatif. */
    finish: () => void;
    /** Relance le chrono si l'utilisateur revient sur la séance sans valider. */
    resume: () => void;
    /** Supprime la séance en cours (après validation). */
    clear: () => void;
    isRunning: (workoutId: number) => boolean;
}

export const WorkoutSessionContext = createContext<WorkoutSessionContextType | null>(null);

/** Secondes écoulées (contexte séparé : seuls les composants qui affichent le chrono sont re-rendus chaque seconde). */
export const ElapsedContext = createContext<number>(0);

const persist = (session: ActiveSession | null) => {
    if (session) writeJson(STORAGE_KEYS.activeSession, session);
    else removeKey(STORAGE_KEYS.activeSession);
};

export const computeElapsed = (session: ActiveSession | null, now: number): number =>
    session ? Math.max(0, Math.floor(((session.endedAt ?? now) - session.startedAt) / 1000)) : 0;

export const WorkoutSessionProvider = ({ children }: { children: ReactNode }) => {
    const userId = useAuth().user?.id ?? null;
    const [session, setSession] = useState<ActiveSession | null>(null);
    const [now, setNow] = useState(() => Date.now());

    // Relu à chaque changement d'utilisateur : à la déconnexion (ou sur 401) la séance en mémoire est oubliée
    // sans être réécrite (le localStorage est vidé par l'AuthContext).
    useEffect(() => {
        setSession(userId ? readJson<ActiveSession>(STORAGE_KEYS.activeSession) : null);
    }, [userId]);

    // Un seul intervalle pour toute l'application, actif seulement pendant une séance non figée.
    useEffect(() => {
        if (!session || session.endedAt) return;
        setNow(Date.now());
        const id = window.setInterval(() => setNow(Date.now()), 1000);
        return () => window.clearInterval(id);
    }, [session]);

    const update = useCallback((next: ActiveSession | null) => {
        persist(next);
        setSession(next);
    }, []);

    const start = useCallback(
        (workoutId: number) => update({ workoutId, startedAt: Date.now(), endedAt: null }),
        [update]
    );

    const finish = useCallback(() => {
        setSession((current) => {
            if (!current || current.endedAt) return current;
            const next = { ...current, endedAt: Date.now() };
            persist(next);
            return next;
        });
    }, []);

    const resume = useCallback(() => {
        setSession((current) => {
            if (!current || !current.endedAt) return current;
            const next = { ...current, endedAt: null };
            persist(next);
            return next;
        });
    }, []);

    const clear = useCallback(() => update(null), [update]);

    const isRunning = useCallback((workoutId: number) => session?.workoutId === workoutId, [session]);

    const value = useMemo(
        () => ({ session, start, finish, resume, clear, isRunning }),
        [session, start, finish, resume, clear, isRunning]
    );

    return (
        <WorkoutSessionContext.Provider value={value}>
            <ElapsedContext.Provider value={computeElapsed(session, now)}>{children}</ElapsedContext.Provider>
        </WorkoutSessionContext.Provider>
    );
};
