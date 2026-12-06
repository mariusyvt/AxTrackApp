"use client";

import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { getInitials } from "@/utils/avatar.utils";

/** Petite photo de profil en haut à droite des pages (lien vers le profil), comme Fylt. */
export default function HeaderAvatar({ onAccent = false }: { onAccent?: boolean }) {
    const { user } = useAuth();
    if (!user) return null;

    return (
        <Link href="/profile" className={`header-avatar ${onAccent ? "header-avatar--on-accent" : ""}`} aria-label="Profil">
            {user.image ? (
                // eslint-disable-next-line @next/next/no-img-element -- image servie par l'API (autre domaine)
                <img src={user.image} alt="" width={40} height={40} />
            ) : (
                <span aria-hidden="true">{getInitials(user.first_name, user.last_name)}</span>
            )}
        </Link>
    );
}
