"use client";

import { ReactNode, useRef, useState } from "react";
import { ExerciseSetting } from "@/types/exercise.types";
import { formatDateTime, formatDuration } from "@/utils/format.utils";
import { useElapsed } from "@/hooks/useWorkoutSession";

interface ExerciseCarouselProps {
    name: string;
    updatedAt: string;
    settings: ExerciseSetting[];
    /** Barre d'actions (retour, menu) superposée en haut du bloc orange. */
    toolbar: ReactNode;
    /** Le chrono n'est affiché que si la séance de cet exercice est en cours. */
    showTimer: boolean;
}

const settingValue = (s: ExerciseSetting) => (s.type === "int" ? s.int_value : s.string_value);

function Timer() {
    const elapsed = useElapsed();
    return <>{formatDuration(elapsed)}</>;
}

/** En-tête orange à 2 pages : infos de l'exercice puis réglages machine. */
export default function ExerciseCarousel({ name, updatedAt, settings, toolbar, showTimer }: ExerciseCarouselProps) {
    const trackRef = useRef<HTMLDivElement>(null);
    const [page, setPage] = useState(0);

    const visibleSettings = settings.filter((s) => s.enabled && settingValue(s) !== null && settingValue(s) !== "");
    const half = Math.ceil(visibleSettings.length / 2);
    const columns = [visibleSettings.slice(0, half), visibleSettings.slice(half)];

    const onScroll = () => {
        const el = trackRef.current;
        if (!el) return;
        setPage(Math.round(el.scrollLeft / el.clientWidth));
    };

    const goTo = (index: number) => {
        const el = trackRef.current;
        el?.scrollTo({ left: index * el.clientWidth, behavior: "smooth" });
    };

    return (
        <section className="exercise-carousel" aria-roledescription="carrousel" aria-label="Informations de l'exercice">
            <div className="exercise-carousel__toolbar">{toolbar}</div>
            <div className="exercise-carousel__track no-scrollbar" ref={trackRef} onScroll={onScroll}>
                <div className="exercise-carousel__page" aria-hidden={page !== 0}>
                    <h1 className="exercise-carousel__title">{name}</h1>
                    <dl className="exercise-carousel__meta">
                        <div>
                            <dt>Dernière modification</dt>
                            <dd>{formatDateTime(updatedAt)}</dd>
                        </div>
                        <div>
                            <dt>Durée</dt>
                            <dd>{showTimer ? <Timer /> : "0:00"}</dd>
                        </div>
                    </dl>
                </div>
                <div className="exercise-carousel__page" aria-hidden={page !== 1}>
                    {visibleSettings.length === 0 ? (
                        <p className="exercise-carousel__empty">Aucun réglage</p>
                    ) : (
                        <div className="exercise-carousel__settings">
                            {columns.map((col, i) => (
                                <dl key={i} className="exercise-carousel__column">
                                    {col.map((s) => (
                                        <div key={s.id} className="exercise-carousel__setting">
                                            <dt>{s.name}</dt>
                                            <dd>{settingValue(s)}</dd>
                                        </div>
                                    ))}
                                </dl>
                            ))}
                        </div>
                    )}
                </div>
            </div>
            <div className="exercise-carousel__dots">
                {[0, 1].map((i) => (
                    <button
                        key={i}
                        type="button"
                        className={`exercise-carousel__dot ${page === i ? "exercise-carousel__dot--active" : ""}`}
                        aria-label={i === 0 ? "Informations" : "Réglages"}
                        aria-current={page === i}
                        onClick={() => goTo(i)}
                    />
                ))}
            </div>
        </section>
    );
}
