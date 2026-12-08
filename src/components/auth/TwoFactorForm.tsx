"use client";

import { FormEvent, useState } from "react";
import { KeyRound } from "lucide-react";
import { resendTwoFactorCode, verifyTwoFactor } from "@/api/services/auth.service";
import { getErrorMessage } from "@/api/config/api.config";
import { ApiError } from "@/types/api.types";
import { User } from "@/types/user.types";
import { useFeedback } from "@/hooks/useFeedback";
import IconInput from "@/components/ui/IconInput";
import Switch from "@/components/ui/Switch";

interface TwoFactorFormProps {
    email: string;
    onSuccess: (user: User) => Promise<void>;
    /** Retour à l'écran email / mot de passe (cookie `two_factor` expiré ou changement de compte). */
    onCancel: (error?: string) => void;
}

/** Deuxième étape de connexion : code à 6 chiffres reçu par email. */
export default function TwoFactorForm({ email, onSuccess, onCancel }: TwoFactorFormProps) {
    const { toast } = useFeedback();
    const [code, setCode] = useState("");
    const [trustDevice, setTrustDevice] = useState(true);
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [resending, setResending] = useState(false);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError("");
        if (!/^\d{6}$/.test(code)) {
            setError("Le code doit contenir 6 chiffres");
            return;
        }
        setSubmitting(true);
        try {
            const res = await verifyTwoFactor(code, trustDevice);
            await onSuccess(res.data.user);
        } catch (err) {
            if ((err as ApiError).status === 401) {
                onCancel("La connexion a expiré, reconnecte-toi");
                return;
            }
            setError(getErrorMessage(err, "Code incorrect"));
            setSubmitting(false);
        }
    };

    const handleResend = async () => {
        setResending(true);
        setError("");
        try {
            await resendTwoFactorCode();
            setCode("");
            toast("Un nouveau code a été envoyé");
        } catch (err) {
            if ((err as ApiError).status === 401) onCancel("La connexion a expiré, reconnecte-toi");
            else toast(getErrorMessage(err), "error");
        } finally {
            setResending(false);
        }
    };

    return (
        <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <p className="auth-form__hint">
                Un code à 6 chiffres a été envoyé à <strong>{email}</strong>. Il est valable 10 minutes.
            </p>

            <IconInput
                icon={KeyRound}
                id="code"
                label="Code de connexion"
                placeholder="123456"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                autoFocus
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
            />

            <div className="auth-form__trust">
                <label htmlFor="trust_device">Faire confiance à cet appareil pendant 30 jours</label>
                <Switch
                    id="trust_device"
                    label="Faire confiance à cet appareil pendant 30 jours"
                    checked={trustDevice}
                    onChange={setTrustDevice}
                />
            </div>

            {error && (
                <p className="form-error" role="alert">
                    {error}
                </p>
            )}

            <button type="button" className="auth-form__resend" onClick={handleResend} disabled={resending}>
                {resending ? "Envoi…" : "Renvoyer le code"}
            </button>

            <button className="btn btn--primary auth-form__submit" type="submit" disabled={submitting}>
                {submitting ? "Vérification…" : "Valider"}
            </button>

            <button type="button" className="auth-form__link auth-form__back" onClick={() => onCancel()}>
                Changer de compte
            </button>
        </form>
    );
}
