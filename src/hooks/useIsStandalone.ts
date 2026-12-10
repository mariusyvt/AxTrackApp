"use client";

import { useSyncExternalStore } from "react";
import { isStandalone } from "@/utils/install.utils";

const subscribe = (onChange: () => void) => {
    const query = window.matchMedia?.("(display-mode: standalone)");
    query?.addEventListener?.("change", onChange);
    return () => query?.removeEventListener?.("change", onChange);
};

/** Vrai quand l'app est ouverte depuis l'écran d'accueil. Vrai au rendu serveur, pour ne rien afficher à tort. */
export const useIsStandalone = () => useSyncExternalStore(subscribe, () => isStandalone(), () => true);
