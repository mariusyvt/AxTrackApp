"use client";

import { useEffect, useState } from "react";
import { QR_CODE_OPTIONS } from "@/utils/qr-code.utils";

/** Repli quand NEXT_PUBLIC_APP_URL n'est pas défini au build : QR code de l'origine courante. */
export default function OriginQrCode() {
    const [qr, setQr] = useState<{ svg: string; host: string } | null>(null);

    useEffect(() => {
        let active = true;
        import("qrcode")
            .then(({ toString }) => toString(window.location.origin, QR_CODE_OPTIONS))
            .then((svg) => {
                if (active) setQr({ svg, host: window.location.host });
            })
            .catch(() => {});
        return () => {
            active = false;
        };
    }, []);

    return (
        <>
            <div className="landing-qr__code" aria-hidden="true" dangerouslySetInnerHTML={qr ? { __html: qr.svg } : undefined} />
            {qr && <span className="landing-qr__url">{qr.host}</span>}
        </>
    );
}
