"use client";

import { ChangeEvent, useRef, useState } from "react";
import { Camera, ImagePlus, Loader2, Trash } from "lucide-react";
import { deleteAvatar, uploadAvatar } from "@/api/services/user.service";
import { getErrorMessage } from "@/api/config/api.config";
import { useAuth } from "@/hooks/useAuth";
import { useFeedback } from "@/hooks/useFeedback";
import { User } from "@/types/user.types";
import { AVATAR_ACCEPT, getInitials, validateAvatarFile } from "@/utils/avatar.utils";
import OptionsSheet from "@/components/ui/OptionsSheet";

/** Photo de profil centrée (comme Fylt) : appui sur la photo ou l'appareil photo pour la changer. */
export default function ProfileHeader({ user }: { user: User }) {
    const { setUser } = useAuth();
    const { alert, confirm, toast } = useFeedback();
    const inputRef = useRef<HTMLInputElement>(null);
    const [busy, setBusy] = useState(false);
    const [sheetOpen, setSheetOpen] = useState(false);

    const fullName = `${user.first_name} ${user.last_name}`.trim();
    const pickFile = () => inputRef.current?.click();
    // Sans photo, on ouvre directement le sélecteur ; sinon on propose aussi la suppression.
    const handleEdit = () => (user.image ? setSheetOpen(true) : pickFile());

    const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        e.target.value = "";
        if (!file) return;
        const error = validateAvatarFile(file);
        if (error) return alert(error, "Erreur");

        setBusy(true);
        try {
            const res = await uploadAvatar(file);
            setUser(res.data);
            toast("Photo mise à jour");
        } catch (err) {
            alert(getErrorMessage(err, "Impossible d'envoyer la photo."), "Erreur");
        } finally {
            setBusy(false);
        }
    };

    const handleRemove = async () => {
        const ok = await confirm({
            title: "Supprimer la photo",
            message: "Voulez-vous vraiment supprimer votre photo de profil ?",
            confirmLabel: "Supprimer",
            destructive: true,
        });
        if (!ok) return;
        setBusy(true);
        try {
            const res = await deleteAvatar();
            setUser(res.data);
        } catch (err) {
            alert(getErrorMessage(err, "Impossible de supprimer la photo."), "Erreur");
        } finally {
            setBusy(false);
        }
    };

    return (
        <header className="profile-header">
            <div className="profile-header__avatar-wrapper">
                <button
                    type="button"
                    className="profile-header__avatar"
                    onClick={handleEdit}
                    disabled={busy}
                    aria-label="Modifier la photo de profil"
                >
                    {user.image ? (
                        // eslint-disable-next-line @next/next/no-img-element -- image servie par l'API (autre domaine)
                        <img src={user.image} alt="" width={96} height={96} />
                    ) : (
                        <span aria-hidden="true">{getInitials(user.first_name, user.last_name)}</span>
                    )}
                </button>
                <button
                    type="button"
                    className="profile-header__edit"
                    onClick={handleEdit}
                    disabled={busy}
                    aria-busy={busy}
                    aria-label="Modifier la photo de profil"
                >
                    {busy ? <Loader2 className="spin" /> : <Camera />}
                </button>
                <input ref={inputRef} type="file" accept={AVATAR_ACCEPT} hidden onChange={handleFile} />
            </div>
            <h1 className="profile-header__name">{fullName}</h1>
            <p className="profile-header__email">{user.email}</p>

            <OptionsSheet
                open={sheetOpen}
                onClose={() => setSheetOpen(false)}
                title="Photo de profil"
                options={[
                    { label: "Changer la photo", icon: ImagePlus, onSelect: pickFile },
                    { label: "Supprimer la photo", icon: Trash, onSelect: handleRemove, destructive: true },
                ]}
            />
        </header>
    );
}
