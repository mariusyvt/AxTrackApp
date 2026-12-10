import type { QRCodeToStringOptions } from "qrcode";

export const QR_CODE_OPTIONS: QRCodeToStringOptions = {
    type: "svg",
    margin: 0,
    errorCorrectionLevel: "M",
    color: { dark: "#1A1A1A", light: "#FFFFFF" },
};

/** URL publique de l'app, figée au build (`https://${APP_DOMAIN}` en production), sans slash final. */
export const getPublicAppUrl = (value = process.env.NEXT_PUBLIC_APP_URL): string | null => {
    const trimmed = value?.trim().replace(/\/+$/, "");
    if (!trimmed) return null;
    try {
        return new URL(trimmed).toString().replace(/\/+$/, "");
    } catch {
        return null;
    }
};
