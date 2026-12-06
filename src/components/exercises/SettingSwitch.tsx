"use client";

import { ReactNode } from "react";
import Switch from "@/components/ui/Switch";

interface SettingSwitchProps {
    id: string;
    label: string;
    icon: ReactNode;
    checked: boolean;
    onChange: (checked: boolean) => void;
    /** Contenu du panneau dépliant (animé) affiché quand l'interrupteur est actif. */
    children?: ReactNode;
}

/** Ligne avec interrupteur et panneau dépliant (Dégressif, Prise, réglages machine). */
export default function SettingSwitch({ id, label, icon, checked, onChange, children }: SettingSwitchProps) {
    return (
        <div className={`setting-switch ${checked ? "setting-switch--open" : ""}`}>
            <div className="setting-switch__row">
                <span className="setting-switch__icon" aria-hidden="true">
                    {icon}
                </span>
                <label htmlFor={id} className="setting-switch__label">
                    {label}
                </label>
                <Switch id={id} label={label} checked={checked} onChange={onChange} />
            </div>
            {children && (
                <div className="setting-switch__panel" aria-hidden={!checked} inert={!checked}>
                    <div className="setting-switch__panel-inner">{children}</div>
                </div>
            )}
        </div>
    );
}
