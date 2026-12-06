import { ReactNode } from "react";
import Image from "next/image";

interface EmptyStateProps {
    message: string;
    title?: string;
    action?: ReactNode;
}

export default function EmptyState({ message, title, action }: EmptyStateProps) {
    return (
        <div className="empty-state">
            <Image src="/images/DumbellCross.webp" alt="" width={72} height={72} className="empty-state__image" priority />
            {title && <p className="empty-state__title">{title}</p>}
            <p className="empty-state__text">{message}</p>
            {action && <div className="empty-state__action">{action}</div>}
        </div>
    );
}
