import { WifiOff } from "lucide-react";
import IconBox from "@/components/ui/IconBox";

export const metadata = {
    title: "Hors ligne — AxTrack",
};

export default function OfflinePage() {
    return (
        <main className="page-shell offline-page">
            <IconBox tone="orange" large>
                <WifiOff />
            </IconBox>
            <h1 className="offline-page__title">Hors ligne</h1>
            <p className="offline-page__text">Vérifie ta connexion internet puis réessaie.</p>
            {/* Rechargement complet volontaire : on retente le réseau plutôt qu'une navigation client. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/" className="btn btn--primary">
                Réessayer
            </a>
        </main>
    );
}
