"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { changePassword } from "@/api/services/user.service";
import { getErrorMessage, getFieldError } from "@/api/config/api.config";
import { useFeedback } from "@/hooks/useFeedback";
import { validatePassword } from "@/utils/validation.utils";
import PageHeader from "@/components/ui/PageHeader";
import Section from "@/components/ui/Section";
import Switch from "@/components/ui/Switch";
import StickyFooter from "@/components/ui/StickyFooter";
import PasswordInput from "@/components/ui/PasswordInput";

type Field = "current" | "next" | "confirm";

export default function ChangePasswordPage() {
    const router = useRouter();
    const { toast } = useFeedback();
    const [current, setCurrent] = useState("");
    const [next, setNext] = useState("");
    const [confirm, setConfirm] = useState("");
    const [revokeOthers, setRevokeOthers] = useState(true);
    const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
    const [formError, setFormError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setFormError("");
        const nextErrors: Partial<Record<Field, string>> = {};
        if (!current) nextErrors.current = "Le mot de passe actuel est requis";
        const passwordError = validatePassword(next);
        if (passwordError) nextErrors.next = passwordError;
        else if (next === current) nextErrors.next = "Le nouveau mot de passe doit être différent de l'actuel";
        if (next !== confirm) nextErrors.confirm = "Les mots de passe ne correspondent pas";
        setErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0) return;

        setSubmitting(true);
        try {
            await changePassword({ current_password: current, new_password: next, revoke_other_sessions: revokeOthers });
            toast("Mot de passe modifié");
            router.replace("/profile");
        } catch (err) {
            const currentError = getFieldError(err, "current_password");
            const nextError = getFieldError(err, "new_password");
            setErrors({ current: currentError, next: nextError });
            if (!currentError && !nextError) setFormError(getErrorMessage(err, "Impossible de modifier le mot de passe"));
            setSubmitting(false);
        }
    };

    return (
        <main className="page-shell page-shell--form">
            <PageHeader title="Mot de passe" eyebrow="Profil" subtitle="Choisis un mot de passe robuste." backHref="/profile" />

            <form className="page-form" onSubmit={handleSubmit} noValidate>
                <Section title="Mot de passe actuel">
                    <div className="card card--padded">
                        <PasswordInput
                            id="current_password"
                            label="Mot de passe actuel"
                            placeholder="••••••••"
                            autoComplete="current-password"
                            value={current}
                            error={errors.current}
                            onChange={(e) => setCurrent(e.target.value)}
                        />
                    </div>
                </Section>

                <Section
                    title="Nouveau mot de passe"
                    hint="8 à 128 caractères, avec une majuscule, une minuscule, un chiffre et un caractère spécial."
                >
                    <div className="card card--padded form-stack">
                        <PasswordInput
                            id="new_password"
                            label="Nouveau mot de passe"
                            placeholder="••••••••"
                            autoComplete="new-password"
                            value={next}
                            error={errors.next}
                            onChange={(e) => setNext(e.target.value)}
                        />
                        <PasswordInput
                            id="confirm_password"
                            label="Confirmer le mot de passe"
                            placeholder="••••••••"
                            autoComplete="new-password"
                            value={confirm}
                            error={errors.confirm}
                            onChange={(e) => setConfirm(e.target.value)}
                        />
                    </div>
                </Section>

                <div className="option-card">
                    <div className="option-card__head">
                        <label className="option-card__text" htmlFor="revoke_others">
                            <span className="option-card__title">Déconnecter mes autres appareils</span>
                            <span className="option-card__description">Ferme les sessions ouvertes ailleurs</span>
                        </label>
                        <Switch id="revoke_others" label="Déconnecter mes autres appareils" checked={revokeOthers} onChange={setRevokeOthers} />
                    </div>
                </div>

                {formError && (
                    <p className="form-error" role="alert">
                        {formError}
                    </p>
                )}

                <StickyFooter>
                    <button type="submit" className="btn btn--primary" disabled={submitting}>
                        {submitting ? "Enregistrement…" : "Enregistrer"}
                    </button>
                </StickyFooter>
            </form>
        </main>
    );
}
