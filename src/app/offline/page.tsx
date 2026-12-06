import { WifiOff } from "lucide-react";

export const metadata = {
    title: "Hors ligne — AxTrack",
};

export default function OfflinePage() {
    return (
        <main className="page-shell offline-page">
            <WifiOff className="offline-page__icon" size={56} aria-hidden="true" />
            <h1 className="page-title">Hors ligne</h1>
            <p className="offline-page__text">Vérifie ta connexion internet puis réessaie.</p>
            {/* Rechargement complet volontaire : on retente le réseau plutôt qu'une navigation client. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/" className="button button--primary">
                Réessayer
            </a>
        </main>
    );
}
