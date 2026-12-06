"use client";

import Link from "next/link";
import { Lock, LogOut, Mail, MessageSquareMore, Trash, UserRound } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useFeedback } from "@/hooks/useFeedback";
import { CGU_URL } from "@/utils/constants";
import PageHeader from "@/components/ui/PageHeader";
import Section from "@/components/ui/Section";
import MenuItem from "@/components/ui/MenuItem";

export default function ProfilePage() {
    const { user, logout } = useAuth();
    const { confirm } = useFeedback();

    const handleLogout = async () => {
        const ok = await confirm({
            title: "Déconnexion",
            message: "Êtes-vous sûr de vouloir vous déconnecter ?",
            confirmLabel: "Se déconnecter",
            destructive: true,
        });
        if (ok) await logout();
    };

    const initials = user ? `${user.first_name.charAt(0)}${user.last_name.charAt(0)}`.toUpperCase() : "";

    return (
        <main className="page-shell profile-page">
            <PageHeader root title="Profil" />

            {user && (
                <div className="profile-card">
                    <span className="profile-card__avatar" aria-hidden="true">
                        {initials}
                    </span>
                    <span className="profile-card__text">
                        <span className="profile-card__name">
                            {user.first_name} {user.last_name}
                        </span>
                        <span className="profile-card__email">{user.email}</span>
                    </span>
                </div>
            )}

            <Section title="Compte">
                <div className="menu-group">
                    <MenuItem label="Données personnelles" description="Nom, prénom, date de naissance" icon={UserRound} href="/profile/informations" />
                    <MenuItem label="Modifier votre mot de passe" description="Sécurité du compte" icon={Lock} href="/profile/password" />
                </div>
            </Section>

            <Section title="Aide">
                <div className="menu-group">
                    <MenuItem label="CGU, Politique de Confidentialité" icon={MessageSquareMore} href={CGU_URL} external />
                    <MenuItem label="Nous contacter" icon={Mail} href="/profile/contact" />
                </div>
            </Section>

            <div className="stack">
                <MenuItem label="Se déconnecter" icon={LogOut} onClick={handleLogout} danger />
                <Link href="/profile/delete" className="btn btn--danger-ghost">
                    <Trash size={18} aria-hidden="true" />
                    Supprimer le compte
                </Link>
            </div>
        </main>
    );
}
