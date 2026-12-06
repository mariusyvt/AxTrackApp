"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { Mail } from "lucide-react";
import { resendVerification } from "@/api/services/auth.service";
import { getErrorMessage } from "@/api/config/api.config";
import { useAuth } from "@/hooks/useAuth";
import { isValidEmail } from "@/utils/validation.utils";
import IconInput from "@/components/ui/IconInput";

export default function VerifyEmailPage() {
    const { user } = useAuth();
    const [email, setEmail] = useState(user?.email ?? "");
    const [error, setError] = useState("");
    const [sent, setSent] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError("");
        if (!isValidEmail(email.trim())) return setError("Format d'email invalide");
        setSubmitting(true);
        try {
            await resendVerification(email.trim());
            setSent(true);
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="auth-page__container">
            <h1 className="page-title page-title--center">Vérifier l&apos;email</h1>

            {sent ? (
                <p className="form-success" role="status">
                    Si un compte non vérifié existe pour cette adresse, un nouveau lien vient d&apos;être envoyé (valable 24 h).
                </p>
            ) : (
                <form className="auth-form" onSubmit={handleSubmit} noValidate>
                    <p className="auth-form__hint">Tu n&apos;as pas reçu le lien de vérification ? Saisis ton email pour en recevoir un nouveau.</p>
                    <IconInput
                        icon={Mail}
                        id="email"
                        type="email"
                        placeholder="Mail"
                        aria-label="Mail"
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
                    <button className="button button--primary auth-form__submit" type="submit" disabled={submitting}>
                        Renvoyer le lien
                    </button>
                </form>
            )}

            <p className="auth-page__footer">
                <Link href="/signin">Retour à la connexion</Link>
            </p>
        </div>
    );
}
