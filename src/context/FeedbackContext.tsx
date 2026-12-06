"use client";

import { createContext, ReactNode, useCallback, useEffect, useRef, useState } from "react";
import ConfirmDialog, { DialogRequest } from "@/components/ui/ConfirmDialog";
import Toast, { ToastVariant } from "@/components/ui/Toast";

export interface ConfirmOptions {
    title?: string;
    message: string;
    confirmLabel?: string;
    cancelLabel?: string;
    destructive?: boolean;
}

export interface PromptOptions extends ConfirmOptions {
    defaultValue?: string;
    placeholder?: string;
    maxLength?: number;
}

export interface FeedbackContextType {
    /** Remplace `Alert.alert` avec deux boutons : résout `true` si l'utilisateur confirme. */
    confirm: (options: ConfirmOptions) => Promise<boolean>;
    /** Message d'information avec un seul bouton « OK ». */
    alert: (message: string, title?: string) => Promise<void>;
    /** Saisie d'un texte (renommage) : résout la valeur ou `null` si annulé. */
    prompt: (options: PromptOptions) => Promise<string | null>;
    toast: (message: string, variant?: ToastVariant) => void;
}

export const FeedbackContext = createContext<FeedbackContextType | null>(null);

interface ToastState {
    id: number;
    message: string;
    variant: ToastVariant;
}

export const FeedbackProvider = ({ children }: { children: ReactNode }) => {
    const [dialog, setDialog] = useState<DialogRequest | null>(null);
    const [toastState, setToastState] = useState<ToastState | null>(null);
    const toastTimer = useRef<number | null>(null);

    const confirm = useCallback(
        (options: ConfirmOptions) =>
            new Promise<boolean>((resolve) => {
                setDialog({
                    kind: "confirm",
                    ...options,
                    onClose: (result) => {
                        setDialog(null);
                        resolve(result !== null);
                    },
                });
            }),
        []
    );

    const alert = useCallback(
        (message: string, title?: string) =>
            new Promise<void>((resolve) => {
                setDialog({
                    kind: "alert",
                    title,
                    message,
                    onClose: () => {
                        setDialog(null);
                        resolve();
                    },
                });
            }),
        []
    );

    const prompt = useCallback(
        (options: PromptOptions) =>
            new Promise<string | null>((resolve) => {
                setDialog({
                    kind: "prompt",
                    ...options,
                    onClose: (result) => {
                        setDialog(null);
                        resolve(result);
                    },
                });
            }),
        []
    );

    const toast = useCallback((message: string, variant: ToastVariant = "success") => {
        if (toastTimer.current) window.clearTimeout(toastTimer.current);
        setToastState({ id: Date.now(), message, variant });
        toastTimer.current = window.setTimeout(() => setToastState(null), 2800);
    }, []);

    useEffect(
        () => () => {
            if (toastTimer.current) window.clearTimeout(toastTimer.current);
        },
        []
    );

    return (
        <FeedbackContext.Provider value={{ confirm, alert, prompt, toast }}>
            {children}
            {dialog && <ConfirmDialog request={dialog} />}
            {toastState && <Toast key={toastState.id} message={toastState.message} variant={toastState.variant} />}
        </FeedbackContext.Provider>
    );
};
