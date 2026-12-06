"use client";

import { FormEvent, useState } from "react";
import { Mail, Pencil, UserRound, Calendar } from "lucide-react";
import { updateMe } from "@/api/services/user.service";
import { getErrorMessage } from "@/api/config/api.config";
import { useAuth } from "@/hooks/useAuth";
import { useFeedback } from "@/hooks/useFeedback";
import { UpdateUserPayload } from "@/types/user.types";
import { formatBirthDate } from "@/utils/format.utils";
import StackHeader from "@/components/ui/StackHeader";

type EditableField = "last_name" | "first_name" | "birth_date";

const FIELDS: { key: EditableField; label: string; icon: typeof UserRound }[] = [
    { key: "last_name", label: "Nom", icon: UserRound },
    { key: "first_name", label: "Prénom", icon: UserRound },
    { key: "birth_date", label: "Date de naissance", icon: Calendar },
];

const today = () => new Date().toISOString().slice(0, 10);

export default function InformationsPage() {
    const { user, setUser } = useAuth();
    const { alert, toast } = useFeedback();
    const [editing, setEditing] = useState<EditableField | null>(null);
    const [value, setValue] = useState("");
    const [saving, setSaving] = useState(false);

    if (!user) return null;

    const startEdit = (field: EditableField) => {
        setEditing(field);
        setValue(user[field] ?? "");
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (!editing) return;
        const trimmed = value.trim();
        if (editing !== "birth_date" && !trimmed) {
            await alert(`Le champ « ${FIELDS.find((f) => f.key === editing)?.label} » ne peut pas être vide`, "Erreur");
            return;
        }
        if (editing === "birth_date" && trimmed && trimmed > today()) {
            await alert("La date de naissance ne peut pas être dans le futur", "Erreur");
            return;
        }
        const payload: UpdateUserPayload =
            editing === "birth_date" ? { birth_date: trimmed || null } : { [editing]: trimmed };

        setSaving(true);
        try {
            const res = await updateMe(payload);
            setUser(res.data);
            setEditing(null);
            toast("Informations enregistrées");
        } catch (err) {
            await alert(getErrorMessage(err, "Impossible d'enregistrer les modifications"), "Erreur");
        } finally {
            setSaving(false);
        }
    };

    return (
        <main className="page-shell informations-page">
            <StackHeader title="Données personnelles" backHref="/profile" />

            <form className="informations-page__form" onSubmit={handleSubmit} noValidate>
                {FIELDS.map(({ key, label, icon: Icon }) =>
                    editing === key ? (
                        <div key={key} className="info-row info-row--editing">
                            <Icon className="info-row__icon" size={24} aria-hidden="true" />
                            <input
                                className="info-row__input"
                                type={key === "birth_date" ? "date" : "text"}
                                aria-label={label}
                                placeholder={label}
                                value={value}
                                max={key === "birth_date" ? today() : undefined}
                                maxLength={key === "birth_date" ? undefined : 100}
                                autoFocus
                                onChange={(e) => setValue(e.target.value)}
                            />
                        </div>
                    ) : (
                        <button key={key} type="button" className="info-row" onClick={() => startEdit(key)}>
                            <Icon className="info-row__icon" size={24} aria-hidden="true" />
                            <span className="info-row__text">
                                <span className="info-row__label">{label}</span>
                                <span className="info-row__value">
                                    {key === "birth_date" ? formatBirthDate(user.birth_date) : user[key] || "-"}
                                </span>
                            </span>
                            <Pencil className="info-row__edit" size={22} aria-label={`Modifier ${label}`} />
                        </button>
                    )
                )}

                <div className="info-row info-row--readonly">
                    <Mail className="info-row__icon" size={24} aria-hidden="true" />
                    <span className="info-row__text">
                        <span className="info-row__label">Email</span>
                        <span className="info-row__value">{user.email}</span>
                    </span>
                </div>
                <p className="hint">L&apos;adresse email ne peut pas être modifiée.</p>

                {editing && (
                    <div className="informations-page__actions">
                        <button type="submit" className="button button--primary" disabled={saving}>
                            Enregistrer
                        </button>
                        <button type="button" className="button button--ghost" onClick={() => setEditing(null)}>
                            Annuler
                        </button>
                    </div>
                )}
            </form>
        </main>
    );
}
