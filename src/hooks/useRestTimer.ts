"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getRestRemaining } from "@/utils/rest-timer.utils";

const TICK_MS = 250;

/**
 * Minuteur de repos : décompte depuis `durationSeconds` jusqu'à 0, puis appelle `onFinish`.
 * Basé sur une heure de fin (et non sur un compteur) pour rester juste si l'onglet est mis en veille.
 */
export const useRestTimer = (durationSeconds: number, onFinish?: () => void) => {
    const [endAt, setEndAt] = useState<number | null>(null);
    const [now, setNow] = useState(() => Date.now());
    const onFinishRef = useRef(onFinish);
    useEffect(() => {
        onFinishRef.current = onFinish;
    }, [onFinish]);

    useEffect(() => {
        if (endAt === null) return;
        const id = window.setInterval(() => setNow(Date.now()), TICK_MS);
        return () => window.clearInterval(id);
    }, [endAt]);

    const running = endAt !== null;
    const remaining = running ? getRestRemaining(endAt, now) : durationSeconds;

    useEffect(() => {
        if (endAt !== null && remaining === 0) {
            setEndAt(null);
            onFinishRef.current?.();
        }
    }, [endAt, remaining]);

    const start = useCallback(() => {
        const startedAt = Date.now();
        setNow(startedAt);
        setEndAt(startedAt + durationSeconds * 1000);
    }, [durationSeconds]);

    const stop = useCallback(() => setEndAt(null), []);

    return { running, remaining, start, stop };
};
