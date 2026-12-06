import { ReactNode } from "react";

export type Tone = "green" | "orange" | "danger" | "neutral";

/** Pastille d'icône teintée (vert, orange, rouge). */
export default function IconBox({ children, tone = "green", large }: { children: ReactNode; tone?: Tone; large?: boolean }) {
    return (
        <span className={`icon-box icon-box--${tone} ${large ? "icon-box--lg" : ""}`} aria-hidden="true">
            {children}
        </span>
    );
}
