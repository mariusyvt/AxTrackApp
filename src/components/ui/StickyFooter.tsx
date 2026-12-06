import { ReactNode } from "react";

/** Pied collant en bas de l'écran (action principale d'un formulaire). */
export default function StickyFooter({ children }: { children: ReactNode }) {
    return <div className="sticky-footer">{children}</div>;
}
