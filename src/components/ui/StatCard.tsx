import { LucideIcon } from "lucide-react";
import IconBox, { Tone } from "@/components/ui/IconBox";

interface StatCardProps {
    icon: LucideIcon;
    label: string;
    value: string;
    unit?: string;
    tone?: Tone;
}

/** Carte de statistique : icône teintée, libellé, grande valeur. */
export default function StatCard({ icon: Icon, label, value, unit, tone = "green" }: StatCardProps) {
    return (
        <div className="stat-card">
            <IconBox tone={tone}>
                <Icon />
            </IconBox>
            <dl>
                <dt className="stat-card__label">{label}</dt>
                <dd className="stat-card__value">
                    {value}
                    {unit && <span className="stat-card__unit">{unit}</span>}
                </dd>
            </dl>
        </div>
    );
}
