"use client";

interface FormHeaderProps {
    title: string;
    submitLabel: string;
    canSubmit: boolean;
    submitting?: boolean;
    onCancel: () => void;
    /** Si absent, le bouton est de type submit (formulaire parent). */
    onSubmit?: () => void;
    form?: string;
}

/** En-tête des écrans de création : « Annuler » | titre | action (orange si actif). */
export default function FormHeader({ title, submitLabel, canSubmit, submitting, onCancel, onSubmit, form }: FormHeaderProps) {
    return (
        <header className="form-header">
            <button type="button" className="form-header__action" onClick={onCancel}>
                Annuler
            </button>
            <h1 className="form-header__title">{title}</h1>
            <button
                type={onSubmit ? "button" : "submit"}
                form={form}
                className="form-header__action form-header__action--submit"
                disabled={!canSubmit || submitting}
                onClick={onSubmit}
            >
                {submitLabel}
            </button>
        </header>
    );
}
