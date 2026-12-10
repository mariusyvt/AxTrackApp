"use client";

import { ReactNode, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Ellipsis, EllipsisVertical, Menu, Share, SquarePlus } from "lucide-react";
import BottomSheet from "@/components/ui/BottomSheet";
import { STORAGE_KEYS } from "@/utils/constants";
import { readJson, writeJson } from "@/utils/storage.utils";
import {
    getInstallPlatform,
    InstallPlatform,
    isInstallPromptHiddenRoute,
    isInstallPromptSnoozed,
    isStandalone,
} from "@/utils/install.utils";

interface BeforeInstallPromptEvent extends Event {
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

declare global {
    interface Window {
        // Renseigné par INSTALL_CAPTURE_SCRIPT (src/app/head-scripts.ts).
        __axtrackInstallPrompt?: BeforeInstallPromptEvent | null;
    }
}

const OPEN_EVENT = "axtrack:open-install-prompt";
const INSTALLABLE_EVENT = "axtrack:installable";
const AUTO_OPEN_DELAY_MS = 3000;

/** Ouvre la fiche d'installation à la demande (profil), même si elle a été repoussée. */
export const openInstallPrompt = () => window.dispatchEvent(new Event(OPEN_EVENT));

const icon = (Icon: typeof Share, label: string) => (
    <span className="install-prompt__icon" role="img" aria-label={label}>
        <Icon size={16} aria-hidden="true" />
    </span>
);

interface Instructions {
    title: string;
    text?: string;
    steps: ReactNode[];
    note?: string;
}

const getInstructions = (platform: InstallPlatform): Instructions => {
    const iosSteps = (shareStep: ReactNode): ReactNode[] => [
        shareStep,
        <>Choisis « Sur l'écran d'accueil » {icon(SquarePlus, "Ajouter")}</>,
        <>Touche « Ajouter »</>,
    ];
    switch (platform) {
        case "ios-safari":
            return {
                title: "Installe AxTrack sur ton iPhone",
                steps: iosSteps(
                    <>
                        Touche le bouton Partager {icon(Share, "Partager")} en bas de l'écran (ou en haut sur iPad et iOS 26 : dans le menu « … »)
                    </>
                ),
            };
        case "ios-other":
            return {
                title: "Installe AxTrack sur ton iPhone",
                steps: iosSteps(<>Touche le bouton Partager {icon(Share, "Partager")} dans la barre d'adresse</>),
                note: "Si l'option n'apparaît pas, ouvre AxTrack dans Safari.",
            };
        case "android-chrome":
            return {
                title: "Installe AxTrack sur ton téléphone",
                steps: [
                    <>Ouvre le menu {icon(EllipsisVertical, "Menu")} en haut à droite</>,
                    <>Choisis « Installer l'application » ou « Ajouter à l'écran d'accueil »</>,
                    <>Confirme avec « Installer »</>,
                ],
            };
        case "android-samsung":
            return {
                title: "Installe AxTrack sur ton téléphone",
                steps: [
                    <>Ouvre le menu {icon(Menu, "Menu")} en bas de l'écran</>,
                    <>Choisis « Ajouter la page à »</>,
                    <>Puis « Écran d'accueil »</>,
                ],
            };
        case "android-firefox":
            return {
                title: "Installe AxTrack sur ton téléphone",
                steps: [<>Ouvre le menu {icon(EllipsisVertical, "Menu")}</>, <>Choisis « Installer »</>, <>Confirme avec « Ajouter »</>],
            };
        case "in-app":
            return {
                title: "Ouvre AxTrack dans ton navigateur",
                text: "Le navigateur intégré à cette app ne permet pas d'installer AxTrack et peut mal l'afficher.",
                steps: [
                    <>
                        Touche le menu {icon(Ellipsis, "Plus")} ou {icon(EllipsisVertical, "Menu")} en haut à droite
                    </>,
                    <>Choisis « Ouvrir dans le navigateur » (Safari ou Chrome)</>,
                    <>Installe AxTrack depuis ton navigateur</>,
                ],
            };
        default:
            return {
                title: "Installe AxTrack",
                steps: [<>Ouvre le menu de ton navigateur</>, <>Choisis « Installer l'application » ou « Ajouter à l'écran d'accueil »</>],
            };
    }
};

const snooze = () => writeJson(STORAGE_KEYS.installPromptDismissedAt, Date.now());

/** Fiche « Ajouter à l'écran d'accueil », affichée dans l'app mobile (navigateur, pas en mode installé). */
export default function InstallPrompt() {
    const pathname = usePathname();
    const pathnameRef = useRef(pathname);
    // "auto" : ouverte après le chargement, « Plus tard » la repousse de 14 jours. "manual" : depuis le profil.
    const [mode, setMode] = useState<"auto" | "manual" | null>(null);
    const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);

    useEffect(() => {
        pathnameRef.current = pathname;
    }, [pathname]);

    useEffect(() => {
        setDeferredPrompt(window.__axtrackInstallPrompt ?? null);
        const onInstallable = () => setDeferredPrompt(window.__axtrackInstallPrompt ?? null);
        const onInstalled = () => {
            setDeferredPrompt(null);
            setMode(null);
            snooze();
        };
        const onOpen = () => setMode("manual");

        window.addEventListener(INSTALLABLE_EVENT, onInstallable);
        window.addEventListener("appinstalled", onInstalled);
        window.addEventListener(OPEN_EVENT, onOpen);

        const timer = window.setTimeout(() => {
            const platform = getInstallPlatform(navigator.userAgent, navigator.maxTouchPoints);
            if (isStandalone() || platform === "other") return;
            if (isInstallPromptHiddenRoute(pathnameRef.current)) return;
            if (isInstallPromptSnoozed(readJson<number>(STORAGE_KEYS.installPromptDismissedAt))) return;
            setMode((current) => current ?? "auto");
        }, AUTO_OPEN_DELAY_MS);

        return () => {
            window.clearTimeout(timer);
            window.removeEventListener(INSTALLABLE_EVENT, onInstallable);
            window.removeEventListener("appinstalled", onInstalled);
            window.removeEventListener(OPEN_EVENT, onOpen);
        };
    }, []);

    if (!mode) return null;

    const close = () => {
        if (mode === "auto") snooze();
        setMode(null);
    };

    const platform = getInstallPlatform(navigator.userAgent, navigator.maxTouchPoints);
    const canPromptNatively = Boolean(deferredPrompt) && platform !== "in-app";
    const { title, text, steps, note } = getInstructions(platform);

    const install = async () => {
        if (!deferredPrompt) return;
        await deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        // Un événement ne peut servir qu'une fois.
        window.__axtrackInstallPrompt = null;
        setDeferredPrompt(null);
        if (outcome === "dismissed") close();
        else setMode(null);
    };

    return (
        <BottomSheet open onClose={close} title={canPromptNatively ? "Installe AxTrack sur ton téléphone" : title}>
            <div className="install-prompt">
                {canPromptNatively ? (
                    <p className="install-prompt__text">Ajoute AxTrack à ton écran d'accueil pour l'ouvrir en plein écran, comme une app.</p>
                ) : (
                    <>
                        {text && <p className="install-prompt__text">{text}</p>}
                        <ol className="install-prompt__steps">
                            {steps.map((step, index) => (
                                <li key={index} className="install-prompt__step">
                                    <span className="install-prompt__step-number" aria-hidden="true">
                                        {index + 1}
                                    </span>
                                    <span className="install-prompt__step-text">{step}</span>
                                </li>
                            ))}
                        </ol>
                        {note && <p className="install-prompt__note">{note}</p>}
                    </>
                )}
            </div>
            <div className="sheet__actions">
                {canPromptNatively && (
                    <button type="button" className="btn btn--primary" onClick={install}>
                        Installer l'application
                    </button>
                )}
                <button type="button" className={canPromptNatively ? "btn btn--ghost" : "btn btn--secondary"} onClick={close}>
                    {mode === "auto" ? "Plus tard" : "Fermer"}
                </button>
            </div>
        </BottomSheet>
    );
}
