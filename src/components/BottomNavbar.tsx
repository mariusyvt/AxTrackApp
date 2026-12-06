"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CircleUser, Dumbbell, Home, Plus } from "lucide-react";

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
    /^\/exercises\/[^/]+\/edit$/,
];

export const isBottomNavHidden = (pathname: string) => HIDDEN_PATTERNS.some((re) => re.test(pathname));

export default function BottomNavbar() {
    const pathname = usePathname();

    if (isBottomNavHidden(pathname)) return null;

    return (
        <nav className="bottom-nav" aria-label="Navigation principale">
            <div className="bottom-nav__inner">
                <div className="bottom-nav__main">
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
                <Link href="/workouts/new" className="bottom-nav__add-btn" aria-label="Nouvelle séance">
                    <Plus size={24} strokeWidth={2.5} aria-hidden="true" />
                </Link>
            </div>
        </nav>
    );
}
