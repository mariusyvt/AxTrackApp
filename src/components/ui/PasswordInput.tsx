"use client";

import { useState } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";
import IconInput, { IconInputProps } from "@/components/ui/IconInput";

type PasswordInputProps = Omit<IconInputProps, "icon" | "type" | "trailing">;

export default function PasswordInput(props: PasswordInputProps) {
    const [visible, setVisible] = useState(false);

    return (
        <IconInput
            {...props}
            icon={Lock}
            type={visible ? "text" : "password"}
            trailing={
                <button
                    type="button"
                    className="field__toggle"
                    onClick={() => setVisible((v) => !v)}
                    aria-label={visible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                    aria-pressed={visible}
                >
                    {visible ? <Eye size={24} /> : <EyeOff size={24} />}
                </button>
            }
        />
    );
}
