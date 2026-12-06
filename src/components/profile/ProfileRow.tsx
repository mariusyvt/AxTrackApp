import Link from "next/link";
import { ChevronRight, LucideIcon } from "lucide-react";

interface ProfileRowProps {
    label: string;
    icon: LucideIcon;
    href?: string;
    external?: boolean;
    onClick?: () => void;
    danger?: boolean;
}

/** Ligne de menu du profil (354×54, fond #242424, icône verte, chevron). */
export default function ProfileRow({ label, icon: Icon, href, external, onClick, danger }: ProfileRowProps) {
    const className = `profile-row ${danger ? "profile-row--danger" : ""}`;
    const content = (
        <>
            <Icon className="profile-row__icon" size={24} aria-hidden="true" />
            <span className="profile-row__label">{label}</span>
            <ChevronRight className="profile-row__chevron" size={30} aria-hidden="true" />
        </>
    );

    if (href && external) {
        return (
            <a href={href} className={className} target="_blank" rel="noopener noreferrer">
                {content}
            </a>
        );
    }
    if (href) {
        return (
            <Link href={href} className={className}>
                {content}
            </Link>
        );
    }
    return (
        <button type="button" className={className} onClick={onClick}>
            {content}
        </button>
    );
}
