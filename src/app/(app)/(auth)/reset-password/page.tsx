"use client";

import { FormEvent, Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { resetPassword } from "@/api/services/auth.service";
import { getErrorMessage } from "@/api/config/api.config";
import { useAuth } from "@/hooks/useAuth";
import { validatePassword } from "@/utils/validation.utils";
import PasswordInput from "@/components/ui/PasswordInput";
import AuthHeader from "@/components/auth/AuthHeader";

function ResetPasswordForm() {
    const token = useSearchParams().get("token") ?? "";
    const { isAuthenticated, logout } = useAuth();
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
            // Le reset révoque toutes les sessions : on vide l'état local et on part sur /signin.
            if (isAuthenticated) return await logout();
            setDone(true);
        } catch (err) {
            setError(getErrorMessage(err, "Le lien est invalide ou a expiré"));
        } finally {
            setSubmitting(false);
        }
    };

    if (!token) {
        return (
            <div className="auth-page__container">
                <AuthHeader title="Lien invalide" />
                <p className="form-error">Ce lien de réinitialisation est incomplet ou a expiré</p>
                <p className="auth-page__footer">
                    <Link href="/forgot-password">Demander un nouveau lien</Link>
                </p>
            </div>
        );
    }

    return (
        <div className="auth-page__container">
            <AuthHeader title="Nouveau mot de passe" />

            {done ? (
                <>
                    <p className="form-success" role="status">
                        Ton mot de passe a été modifié. Tu peux te connecter.
                    </p>
                    <Link href="/signin" className="btn btn--primary auth-form__submit">
                        Se connecter
                    </Link>
                </>
            ) : (
                <form className="auth-form" onSubmit={handleSubmit} noValidate>
                    <PasswordInput
                        id="password"
                        placeholder="••••••••"
                        label="Nouveau mot de passe"
                        autoComplete="new-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                    <PasswordInput
                        id="confirm"
                        placeholder="••••••••"
                        label="Confirmer le mot de passe"
                        autoComplete="new-password"
                        value={confirm}
                        onChange={(e) => setConfirm(e.target.value)}
                    />
                    {error && (
                        <p className="form-error" role="alert">
                            {error}
                        </p>
                    )}
                    <button className="btn btn--primary auth-form__submit" type="submit" disabled={submitting}>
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
