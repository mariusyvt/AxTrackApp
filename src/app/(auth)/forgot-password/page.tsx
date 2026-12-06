"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { Mail } from "lucide-react";
import { forgotPassword } from "@/api/services/auth.service";
import { getErrorMessage } from "@/api/config/api.config";
import { isValidEmail } from "@/utils/validation.utils";
import IconInput from "@/components/ui/IconInput";
import AuthHeader from "@/components/auth/AuthHeader";

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState("");
    const [error, setError] = useState("");
    const [sent, setSent] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError("");
        if (!isValidEmail(email.trim())) {
            setError("Format d'email invalide");
            return;
        }
        setSubmitting(true);
        try {
            await forgotPassword(email.trim());
            setSent(true);
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="auth-page__container">
            <AuthHeader title="Mot de passe oublié" />

            {sent ? (
                <p className="form-success" role="status">
                    Si un compte existe pour cette adresse, un email de réinitialisation vient d&apos;être envoyé (lien valable 1 h).
                </p>
            ) : (
                <form className="auth-form" onSubmit={handleSubmit} noValidate>
                    <p className="auth-form__hint">Saisis ton email pour recevoir un lien de réinitialisation.</p>
                    <IconInput
                        icon={Mail}
                        id="email"
                        type="email"
                        placeholder="ton@email.com"
                        label="Email"
                        autoComplete="email"
                        autoCapitalize="none"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                    {error && (
                        <p className="form-error" role="alert">
                            {error}
                        </p>
                    )}
                    <button className="btn btn--primary auth-form__submit" type="submit" disabled={submitting}>
                        Envoyer le lien
                    </button>
                </form>
            )}

            <p className="auth-page__footer">
                <Link href="/signin">Retour à la connexion</Link>
            </p>
        </div>
    );
}
