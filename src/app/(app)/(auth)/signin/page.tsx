"use client";

import { FormEvent, Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CircleAlert, CircleCheck, Mail } from "lucide-react";
import { resendVerification, signIn } from "@/api/services/auth.service";
import { getErrorMessage } from "@/api/config/api.config";
import { ApiError } from "@/types/api.types";
import { useAuth } from "@/hooks/useAuth";
import { useFeedback } from "@/hooks/useFeedback";
import IconInput from "@/components/ui/IconInput";
import PasswordInput from "@/components/ui/PasswordInput";
import AuthHeader from "@/components/auth/AuthHeader";
import TwoFactorForm from "@/components/auth/TwoFactorForm";

// Codes `?error=` renvoyés par `GET /auth/verify-email` (lien de vérification d'email).
const VERIFICATION_ERRORS: Record<string, string> = {
    no_token: "Le lien de vérification est incomplet. Copie le lien complet reçu par email.",
    verification_failed: "Le lien de vérification est invalide ou a expiré.",
};

function SignInForm() {
    const { login } = useAuth();
    const { toast } = useFeedback();
    const router = useRouter();
    const searchParams = useSearchParams();
    // Lus une seule fois : les paramètres sont retirés de l'URL pour ne pas réafficher le message.
    const [verified] = useState(() => searchParams.get("verified") === "true");
    const [verificationError] = useState(() => {
        const code = searchParams.get("error");
        return code ? (VERIFICATION_ERRORS[code] ?? VERIFICATION_ERRORS.verification_failed) : null;
    });
    const hasStatusParams = searchParams.has("verified") || searchParams.has("error");

    useEffect(() => {
        if (hasStatusParams) router.replace("/signin");
    }, [hasStatusParams, router]);

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [needsVerification, setNeedsVerification] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [resending, setResending] = useState(false);
    const [twoFactorStep, setTwoFactorStep] = useState(false);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError("");
        setNeedsVerification(false);
        if (!email.trim() || !password) {
            setError("Veuillez remplir tous les champs");
            return;
        }
        setSubmitting(true);
        try {
            const res = await signIn(email.trim(), password);
            if (res.data.two_factor_required) {
                setPassword("");
                setTwoFactorStep(true);
                setSubmitting(false);
                return;
            }
            await login(res.data.user);
        } catch (err) {
            const status = (err as ApiError).status;
            if (status === 403) {
                setNeedsVerification(true);
                setError("Vérifie ton email avant de te connecter");
            } else if (status === 401) {
                setError("Email ou mot de passe incorrect");
            } else {
                setError(getErrorMessage(err));
            }
            setSubmitting(false);
        }
    };

    const handleResend = async () => {
        setResending(true);
        try {
            await resendVerification(email.trim());
            toast("Si un compte existe, un nouveau lien a été envoyé");
        } catch (err) {
            toast(getErrorMessage(err), "error");
        } finally {
            setResending(false);
        }
    };

    const handleTwoFactorCancel = (message?: string) => {
        setTwoFactorStep(false);
        setError(message ?? "");
    };

    if (twoFactorStep) {
        return (
            <div className="auth-page__container">
                <AuthHeader title="Vérification" subtitle="Saisis le code reçu par email" />
                <TwoFactorForm email={email.trim()} onSuccess={login} onCancel={handleTwoFactorCancel} />
            </div>
        );
    }

    return (
        <div className="auth-page__container">
            <AuthHeader title="Se connecter" />

            {verified && (
                <p className="banner banner--success" role="status">
                    <CircleCheck size={18} aria-hidden="true" />
                    Ton email a été vérifié, tu peux te connecter.
                </p>
            )}
            {verificationError && (
                <p className="banner banner--error" role="alert">
                    <CircleAlert size={18} aria-hidden="true" />
                    {verificationError}
                </p>
            )}

            <form className="auth-form" onSubmit={handleSubmit} noValidate>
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
                <PasswordInput
                    id="password"
                    placeholder="••••••••"
                    label="Mot de passe"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />

                <Link className="auth-form__link" href="/forgot-password">
                    Mot de passe oublié ?
                </Link>

                {error && (
                    <p className="form-error" role="alert">
                        {error}
                    </p>
                )}
                {needsVerification && (
                    <button type="button" className="auth-form__resend" onClick={handleResend} disabled={resending || !email.trim()}>
                        Renvoyer le lien de vérification
                    </button>
                )}

                <button className="btn btn--primary auth-form__submit" type="submit" disabled={submitting}>
                    {submitting ? "Connexion…" : "Se connecter"}
                </button>
            </form>

            <p className="auth-page__footer">
                Tu n&apos;as pas de compte ? <Link href="/signup">S&apos;inscrire</Link>
            </p>
        </div>
    );
}

export default function SignInPage() {
    return (
        <Suspense fallback={null}>
            <SignInForm />
        </Suspense>
    );
}
