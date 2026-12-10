"use client";

import { useSearchParams } from "next/navigation";
import { CircleAlert, CircleCheck } from "lucide-react";

/**
 * Retours des liens d'email ouverts sur ordinateur : l'API redirige vers `/?verified=true`
 * ou `/signin?error=…`, que le middleware remplace par la landing.
 */
export default function LandingStatus() {
    const searchParams = useSearchParams();

    if (searchParams.get("verified") === "true") {
        return (
            <p className="banner banner--success landing__status" role="status">
                <CircleCheck size={18} aria-hidden="true" />
                Ton adresse email est vérifiée ✅ Ouvre AxTrack sur ton téléphone pour te connecter.
            </p>
        );
    }
    if (searchParams.has("error")) {
        return (
            <p className="banner banner--error landing__status" role="alert">
                <CircleAlert size={18} aria-hidden="true" />
                Ce lien est invalide ou a expiré.
            </p>
        );
    }
    return null;
}
