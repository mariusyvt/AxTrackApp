import Image from "next/image";

/** En-tête des écrans d'authentification : logo, titre, sous-titre. */
export default function AuthHeader({ title, subtitle }: { title: string; subtitle?: string }) {
    return (
        <header className="auth-header">
            <Image src="/icons/axtrack-192x192.png" alt="AxTrack" width={64} height={64} className="auth-header__logo" priority />
            <h1 className="auth-header__title">{title}</h1>
            {subtitle && <p className="auth-header__subtitle">{subtitle}</p>}
        </header>
    );
}
