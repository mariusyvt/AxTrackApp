interface StatCardProps {
    label: string;
    value: string;
    unit?: string;
}

/** Carte de statistique : libellé discret puis grande valeur. */
export default function StatCard({ label, value, unit }: StatCardProps) {
    return (
        <dl className="stat-card">
            <dt className="stat-card__label">{label}</dt>
            <dd className="stat-card__value">
                {value}
                {unit && <span className="stat-card__unit">{unit}</span>}
            </dd>
        </dl>
    );
}
