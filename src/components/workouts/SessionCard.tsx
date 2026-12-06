"use client";

import { Play, Square, Timer } from "lucide-react";
import { useElapsed } from "@/hooks/useWorkoutSession";
import { formatDuration } from "@/utils/format.utils";

interface SessionCardProps {
    running: boolean;
    onStart: () => void;
    onFinish: () => void;
    disabled?: boolean;
}

/** Carte chrono de la séance : durée + Commencer / Terminer. */
export default function SessionCard({ running, onStart, onFinish, disabled }: SessionCardProps) {
    const elapsed = useElapsed();
    return (
        <div className={`session-card ${running ? "session-card--running" : ""}`}>
            <div className="session-card__info">
                <span className="session-card__label">
                    <Timer size={14} aria-hidden="true" />
                    {running ? "Séance en cours" : "Chrono"}
                </span>
                <span className="session-card__time" role="timer" aria-label="Durée de la séance">
                    {formatDuration(running ? elapsed : 0)}
                </span>
            </div>
            <button
                type="button"
                className={`btn btn--auto ${running ? "btn--secondary" : "btn--primary"}`}
                onClick={running ? onFinish : onStart}
                disabled={disabled}
            >
                {running ? <Square size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
                {running ? "Terminer" : "Commencer"}
            </button>
        </div>
    );
}
