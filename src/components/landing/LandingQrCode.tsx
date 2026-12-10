import { toString } from "qrcode";
import { getPublicAppUrl, QR_CODE_OPTIONS } from "@/utils/qr-code.utils";
import OriginQrCode from "./OriginQrCode";

/** QR code vers l'app, généré en SVG au build. */
export default async function LandingQrCode() {
    const appUrl = getPublicAppUrl();

    return (
        <div className="landing-qr">
            {appUrl ? (
                <>
                    <div
                        className="landing-qr__code"
                        aria-hidden="true"
                        dangerouslySetInnerHTML={{ __html: await toString(appUrl, QR_CODE_OPTIONS) }}
                    />
                    <span className="landing-qr__url">{new URL(appUrl).host}</span>
                </>
            ) : (
                <OriginQrCode />
            )}
        </div>
    );
}
