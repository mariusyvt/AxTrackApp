"use client";

import { FormEvent, Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { resetPassword } from "@/api/services/auth.service";
import { getErrorMessage } from "@/api/config/api.config";
import { validatePassword } from "@/utils/validation.utils";
import PasswordInput from "@/components/ui/PasswordInput";

function ResetPasswordForm() {
    const token = useSearchParams().get("token") ?? "";
    const [password, setPassword] = useState("");
    const [confirm, setConfirm] = useState("");
    const [error, setError] = useState("");
    const [done, setDone] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError("");
        const passwordError = validatePassword(password);
        if (passwordError) return setError(passwordError);
        if (password !== confirm) return setError("Les mots de passe ne correspondent pas");

        setSubmitting(true);
        try {
            await resetPassword(token, password);
            setDone(true);
        } catch (err) {
            setError(getErrorMessage(err, "Le lien est invalide ou a expiré."));
        } finally {
            setSubmitting(false);
        }
    };

    if (!token) {
        return (
            <div className="auth-page__container">
                <h1 className="page-title page-title--center">Lien invalide</h1>
                <p className="form-error">Ce lien de réinitialisation est incomplet ou a expiré.</p>
                <p className="auth-page__footer">
                    <Link href="/forgot-password">Demander un nouveau lien</Link>
                </p>
            </div>
        );
    }

    return (
        <div className="auth-page__container">
            <h1 className="page-title page-title--center">Nouveau mot de passe</h1>

            {done ? (
                <>
                    <p className="form-success" role="status">
                        Ton mot de passe a été modifié. Tu peux te connecter.
                    </p>
                    <Link href="/signin" className="button button--primary auth-form__submit">
                        Se connecter
                    </Link>
                </>
            ) : (
                <form className="auth-form" onSubmit={handleSubmit} noValidate>
                    <PasswordInput
                        id="password"
                        placeholder="Nouveau mot de passe"
                        aria-label="Nouveau mot de passe"
                        autoComplete="new-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                    <PasswordInput
                        id="confirm"
                        placeholder="Confirmer le mot de passe"
                        aria-label="Confirmer le mot de passe"
                        autoComplete="new-password"
                        value={confirm}
                        onChange={(e) => setConfirm(e.target.value)}
                    />
                    {error && (
                        <p className="form-error" role="alert">
                            {error}
                        </p>
                    )}
                    <button className="button button--primary auth-form__submit" type="submit" disabled={submitting}>
                        Valider
                    </button>
                </form>
            )}
        </div>
    );
}

export default function ResetPasswordPage() {
    return (
        <Suspense fallback={null}>
            <ResetPasswordForm />
        </Suspense>
    );
}
