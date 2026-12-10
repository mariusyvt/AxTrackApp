"use client";

import { useCallback, useEffect, useState } from "react";
import { getCategories } from "@/api/services/category.service";
import { Category } from "@/types/workout.types";
import { getErrorMessage } from "@/api/config/api.config";

// Données de référence : chargées une fois par session.
let cache: Category[] | null = null;

/** Vide le cache (déconnexion). */
export const invalidateCategoriesCache = () => {
    cache = null;
};

export const useCategories = () => {
    const [categories, setCategories] = useState<Category[]>(cache ?? []);
    const [loading, setLoading] = useState(!cache);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(async (force = false) => {
        if (cache && !force) return;
        setLoading(true);
        setError(null);
        try {
            const res = await getCategories();
            cache = res.data ?? [];
            setCategories(cache);
        } catch (err) {
            setError(getErrorMessage(err, "Impossible de charger les catégories."));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        load();
    }, [load]);

    return { categories, loading, error, refresh: () => load(true) };
};
