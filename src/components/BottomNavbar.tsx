"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CircleUser, Dumbbell, Home } from "lucide-react";

const TABS = [
    { href: "/", label: "Accueil", icon: Home, match: (p: string) => p === "/" },
    { href: "/workouts", label: "Séances", icon: Dumbbell, match: (p: string) => p.startsWith("/workouts") },
    { href: "/profile", label: "Profil", icon: CircleUser, match: (p: string) => p.startsWith("/profile") },
];

// Écrans plein écran (création, détail d'exercice, fin de séance) : pas de barre d'onglets, comme en RN.
const HIDDEN_PATTERNS = [
    /^\/workouts\/new$/,
    /^\/workouts\/[^/]+\/edit$/,
    /^\/workouts\/[^/]+\/exercises\/new$/,
    /^\/workouts\/[^/]+\/finish$/,
    /^\/exercises\/[^/]+$/,
];

export const isBottomNavHidden = (pathname: string) => HIDDEN_PATTERNS.some((re) => re.test(pathname));

export default function BottomNavbar() {
    const pathname = usePathname();

    if (isBottomNavHidden(pathname)) return null;

    return (
        <nav className="bottom-nav" aria-label="Navigation principale">
            <div className="bottom-nav__inner">
                {TABS.map(({ href, label, icon: Icon, match }) => {
                    const active = match(pathname);
                    return (
                        <Link
                            key={href}
                            href={href}
                            aria-current={active ? "page" : undefined}
                            className={`bottom-nav__link ${active ? "bottom-nav__link--active" : ""}`}
                        >
                            <Icon size={20} aria-hidden="true" />
                            <span className="bottom-nav__label">{label}</span>
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}
