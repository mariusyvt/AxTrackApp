import { ExerciseSetting } from "@/types/exercise.types";

const settingValue = (s: ExerciseSetting) => (s.type === "int" ? s.int_value : s.string_value);
/** « Réglage Banc » → « Banc ». */
const shortName = (name: string) => name.replace(/^Réglage\s+/i, "");

/** Réglages machine de l'exercice, une tuile par réglage. */
export default function SettingTiles({ settings }: { settings: ExerciseSetting[] }) {
    const visible = settings.filter((s) => s.enabled && settingValue(s) !== null && settingValue(s) !== "");
    if (visible.length === 0) return null;

    return (
        <dl className="setting-tiles">
            {visible.map((s) => (
                <div key={s.id} className={`setting-tile ${s.type === "string" ? "setting-tile--wide" : ""}`}>
                    <dt className="setting-tile__label">{shortName(s.name)}</dt>
                    <dd className="setting-tile__value">{settingValue(s)}</dd>
                </div>
            ))}
        </dl>
    );
}
