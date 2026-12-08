"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import AuthHeader from "@/components/auth/AuthHeader";

/** Atterrissage des liens de changement d'email (redirection depuis l'API). */
function EmailChangeStatus() {
    const step = useSearchParams().get("step");

    if (step === "confirmed") {
        return (
            <div className="auth-page__container">
                <AuthHeader title="Demande confirmée" />
                <p className="form-success" role="status">
                    Un lien vient d&apos;être envoyé à ta nouvelle adresse. Clique dessus pour terminer le changement.
                </p>
            </div>
        );
    }

    if (step === "done") {
        return (
            <div className="auth-page__container">
                <AuthHeader title="Email modifié" />
                <p className="form-success" role="status">
                    Ta nouvelle adresse est enregistrée. Utilise-la pour tes prochaines connexions.
                </p>
                <Link href="/" className="btn btn--primary auth-form__submit">
                    Continuer
                </Link>
            </div>
        );
    }

    return (
        <div className="auth-page__container">
            <AuthHeader title="Lien invalide" />
            <p className="form-error" role="alert">
                Ce lien est invalide, a expiré ou a déjà été utilisé.
            </p>
            <Link href="/profile/email" className="btn btn--primary auth-form__submit">
                Refaire une demande
            </Link>
        </div>
    );
}

export default function EmailChangePage() {
    return (
        <Suspense fallback={null}>
            <EmailChangeStatus />
        </Suspense>
    );
}
