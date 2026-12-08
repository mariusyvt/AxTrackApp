"use client";

import { FormEvent, useState } from "react";
import { ChevronDown, Mail, Send } from "lucide-react";
import { ContactSubject, sendContactMessage } from "@/api/services/contact.service";
import { getErrorMessage } from "@/api/config/api.config";
import PageHeader from "@/components/ui/PageHeader";
import Field from "@/components/ui/Field";
import IconBox from "@/components/ui/IconBox";

const SUBJECT_OPTIONS: { value: ContactSubject; label: string }[] = [
    { value: "bug", label: "Bug / Problème technique" },
    { value: "question", label: "Question" },
    { value: "suggestion", label: "Suggestion / Amélioration" },
];

export default function ContactPage() {
    const [subject, setSubject] = useState<ContactSubject | "">("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [sending, setSending] = useState(false);
    const [sent, setSent] = useState(false);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (!subject) return setError("Choisis un sujet.");
        if (!message.trim()) return setError("Le message est requis.");

        setError("");
        setSending(true);
        try {
            await sendContactMessage({ subject, message: message.trim() });
            setSubject("");
            setMessage("");
            setSent(true);
        } catch (err) {
            setError(getErrorMessage(err, "Impossible d'envoyer le message"));
        } finally {
            setSending(false);
        }
    };

    return (
        <main className="page-shell contact-page">
            <PageHeader title="Nous contacter" backHref="/profile" />

            <div className="contact-page__intro">
                <h2 className="contact-page__title">Contacte-nous</h2>
                <p className="contact-page__text">
                    Une question, un bug ou une suggestion ? On te répond sous 48h.
                </p>
            </div>

            {sent ? (
                <div className="card card--padded contact-page__success">
                    <IconBox tone="green" large>
                        <Mail />
                    </IconBox>
                    <p className="contact-page__title">Message envoyé !</p>
                    <p className="contact-page__text">On te répondra dans les plus brefs délais.</p>
                    <button type="button" className="btn btn--primary" onClick={() => setSent(false)}>
                        Envoyer un autre message
                    </button>
                </div>
            ) : (
                <form className="form-stack" onSubmit={handleSubmit} noValidate>
                    <Field label="Sujet" htmlFor="contact-subject">
                        <div className="contact-page__select">
                            <select
                                id="contact-subject"
                                className="text-input"
                                value={subject}
                                onChange={(e) => setSubject(e.target.value as ContactSubject)}
                            >
                                <option value="" disabled>
                                    Choisir un sujet…
                                </option>
                                {SUBJECT_OPTIONS.map((o) => (
                                    <option key={o.value} value={o.value}>
                                        {o.label}
                                    </option>
                                ))}
                            </select>
                            <ChevronDown size={18} aria-hidden="true" />
                        </div>
                    </Field>

                    <Field label="Message" htmlFor="contact-message">
                        <textarea
                            id="contact-message"
                            className="text-input"
                            rows={6}
                            maxLength={2000}
                            placeholder="Décris ta demande en détail…"
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                        />
                    </Field>

                    {error && (
                        <p className="form-error" role="alert">
                            {error}
                        </p>
                    )}

                    <button type="submit" className="btn btn--primary" disabled={sending}>
                        <Send size={18} aria-hidden="true" />
                        {sending ? "Envoi…" : "Envoyer"}
                    </button>
                </form>
            )}
        </main>
    );
}
