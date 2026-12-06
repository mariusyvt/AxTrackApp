"use client";

import { useCallback, useEffect, useState } from "react";
import { getSessions } from "@/api/services/session.service";
import { getErrorMessage } from "@/api/config/api.config";
import { useAuth } from "@/hooks/useAuth";
import { computeWeekStats, getWeekStart, WeekStats } from "@/utils/stats.utils";

/** Totaux des séances réalisées depuis lundi (`GET /sessions?from=`). */
export const useWeekStats = () => {
    const { isAuthenticated } = useAuth();
    const [stats, setStats] = useState<WeekStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(async () => {
        if (!isAuthenticated) return;
        setError(null);
        try {
            const res = await getSessions({ from: getWeekStart().toISOString(), limit: 100 });
            setStats(computeWeekStats(res.data.items ?? []));
        } catch (err) {
            setError(getErrorMessage(err, "Impossible de charger les statistiques."));
        } finally {
            setLoading(false);
        }
    }, [isAuthenticated]);

    useEffect(() => {
        load();
    }, [load]);

    return { stats, loading, error, refresh: load };
};
