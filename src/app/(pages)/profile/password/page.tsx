"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { changePassword } from "@/api/services/user.service";
import { getErrorMessage, getFieldError } from "@/api/config/api.config";
import { useFeedback } from "@/hooks/useFeedback";
import { validatePassword } from "@/utils/validation.utils";
import StackHeader from "@/components/ui/StackHeader";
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
        <main className="page-shell password-page">
            <StackHeader title="Modifier votre mot de passe" backHref="/profile" />

            <form className="auth-form" onSubmit={handleSubmit} noValidate>
                <PasswordInput
                    id="current_password"
                    placeholder="Mot de passe actuel"
                    aria-label="Mot de passe actuel"
                    autoComplete="current-password"
                    value={current}
                    error={errors.current}
                    onChange={(e) => setCurrent(e.target.value)}
                />
                <PasswordInput
                    id="new_password"
                    placeholder="Nouveau mot de passe"
                    aria-label="Nouveau mot de passe"
                    autoComplete="new-password"
                    value={next}
                    error={errors.next}
                    onChange={(e) => setNext(e.target.value)}
                />
                <PasswordInput
                    id="confirm_password"
                    placeholder="Confirmer le mot de passe"
                    aria-label="Confirmer le mot de passe"
                    autoComplete="new-password"
                    value={confirm}
                    error={errors.confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                />

                <label className="checkbox">
                    <input type="checkbox" checked={revokeOthers} onChange={(e) => setRevokeOthers(e.target.checked)} />
                    <span>Déconnecter mes autres appareils</span>
                </label>

                <p className="hint">8 à 128 caractères, avec une majuscule, une minuscule, un chiffre et un caractère spécial.</p>

                {formError && (
                    <p className="form-error" role="alert">
                        {formError}
                    </p>
                )}

                <button type="submit" className="button button--primary" disabled={submitting}>
                    Enregistrer
                </button>
            </form>
        </main>
    );
}
