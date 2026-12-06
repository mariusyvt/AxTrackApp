"use client";

import { Lock, LogOut, MessageSquareMore, Trash, UserRound } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useFeedback } from "@/hooks/useFeedback";
import { CGU_URL } from "@/utils/constants";
import ProfileRow from "@/components/profile/ProfileRow";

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

    return (
        <main className="page-shell profile-page">
            <h1 className="page-title">Profil</h1>
            {user && (
                <p className="profile-page__name">
                    {user.first_name} {user.last_name}
                </p>
            )}

            <div className="profile-group">
                <ProfileRow label="Données personnelles" icon={UserRound} href="/profile/informations" />
            </div>
            <div className="profile-group">
                <ProfileRow label="Modifier votre mot de passe" icon={Lock} href="/profile/password" />
            </div>
            <div className="profile-group">
                <ProfileRow label="CGU, Politique de Confidentialité" icon={MessageSquareMore} href={CGU_URL} external />
                <ProfileRow label="Nous contacter" icon={UserRound} href="/profile/contact" />
            </div>
            <div className="profile-group">
                <ProfileRow label="Se déconnecter" icon={LogOut} onClick={handleLogout} danger />
                <ProfileRow label="Supprimer le compte" icon={Trash} href="/profile/delete" danger />
            </div>
        </main>
    );
}
