import Link from "next/link";
import { ChevronRight, LucideIcon } from "lucide-react";
import IconBox, { Tone } from "@/components/ui/IconBox";

interface MenuItemProps {
    label: string;
    description?: string;
    icon: LucideIcon;
    tone?: Tone;
    href?: string;
    external?: boolean;
    onClick?: () => void;
    danger?: boolean;
}

/** Ligne de menu (icône teintée, libellé, chevron) — profil, options. */
export default function MenuItem({ label, description, icon: Icon, tone = "green", href, external, onClick, danger }: MenuItemProps) {
    const className = `menu-item ${danger ? "menu-item--danger" : ""}`;
    const content = (
        <>
            <span className="menu-item__left">
                <IconBox tone={danger ? "danger" : tone}>
                    <Icon />
                </IconBox>
                <span className="menu-item__text">
                    <span className="menu-item__label">{label}</span>
                    {description && <span className="menu-item__description">{description}</span>}
                </span>
            </span>
            <ChevronRight className="menu-item__chevron" size={20} aria-hidden="true" />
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
