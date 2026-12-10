import { describe, expect, it } from "vitest";
import {
    getInstallPlatform,
    INSTALL_PROMPT_SNOOZE_MS,
    isInstallPromptHiddenRoute,
    isInstallPromptSnoozed,
    isStandalone,
} from "@/utils/install.utils";

const UA = {
    iphoneSafari:
        "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1",
    ipadOsSafari:
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Safari/605.1.15",
    iphoneChrome:
        "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/138.0.7204.156 Mobile/15E148 Safari/604.1",
    iphoneFirefox:
        "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) FxiOS/140.0 Mobile/15E148 Safari/605.1.15",
    iphoneEdge:
        "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 EdgiOS/138.3351.83 Mobile/15E148 Safari/605.1.15",
    iphoneInstagram:
        "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 389.0.0.49.87 (iPhone15,3; iOS 18_5; fr_FR; fr; scale=3.00; 1290x2796; 761495720)",
    iphoneFacebook:
        "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [FBAN/FBIOS;FBAV/519.0.0.38.107;FBBV/739190838;FBDV/iPhone15,3;FBMD/iPhone;FBSN/iOS;FBSV/18.5;FBSS/3;FBCR/;FBID/phone;FBLC/fr_FR;FBOP/80]",
    androidChrome:
        "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Mobile Safari/537.36",
    androidEdge:
        "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Mobile Safari/537.36 EdgA/138.0.0.0",
    androidSamsung:
        "Mozilla/5.0 (Linux; Android 14; SAMSUNG SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/28.0 Chrome/130.0.0.0 Mobile Safari/537.36",
    androidFirefox: "Mozilla/5.0 (Android 14; Mobile; rv:140.0) Gecko/140.0 Firefox/140.0",
    androidWebView:
        "Mozilla/5.0 (Linux; Android 14; Pixel 8 Build/AP2A.240805.005; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/138.0.7204.63 Mobile Safari/537.36",
    androidTikTok:
        "Mozilla/5.0 (Linux; Android 14; SM-A546B Build/UP1A.231005.007; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0.6778.135 Mobile Safari/537.36 musical_ly_2023800030 JsSdk/1.0 NetType/WIFI Channel/googleplay AppName/musical_ly app_version/38.0.3 ByteLocale/fr ByteFullLocale/fr Region/FR BytedanceWebview/d8a21c6",
    androidSnapchat:
        "Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Mobile Safari/537.36 Snapchat/13.48.0.45 (Pixel 7; Android 14; gzip)",
    desktopChrome:
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36",
};

describe("getInstallPlatform", () => {
    it("reconnaît Safari sur iPhone et iPadOS", () => {
        expect(getInstallPlatform(UA.iphoneSafari)).toBe("ios-safari");
        expect(getInstallPlatform(UA.ipadOsSafari, 5)).toBe("ios-safari");
    });

    it("distingue un Mac d'un iPad grâce à maxTouchPoints", () => {
        expect(getInstallPlatform(UA.ipadOsSafari, 0)).toBe("other");
    });

    it("reconnaît les autres navigateurs iOS", () => {
        expect(getInstallPlatform(UA.iphoneChrome)).toBe("ios-other");
        expect(getInstallPlatform(UA.iphoneFirefox)).toBe("ios-other");
        expect(getInstallPlatform(UA.iphoneEdge)).toBe("ios-other");
    });

    it("reconnaît les navigateurs intégrés et WebViews", () => {
        expect(getInstallPlatform(UA.iphoneInstagram)).toBe("in-app");
        expect(getInstallPlatform(UA.iphoneFacebook)).toBe("in-app");
        expect(getInstallPlatform(UA.androidWebView)).toBe("in-app");
        expect(getInstallPlatform(UA.androidTikTok)).toBe("in-app");
        expect(getInstallPlatform(UA.androidSnapchat)).toBe("in-app");
    });

    it("reconnaît les navigateurs Android", () => {
        expect(getInstallPlatform(UA.androidChrome)).toBe("android-chrome");
        expect(getInstallPlatform(UA.androidEdge)).toBe("android-chrome");
        expect(getInstallPlatform(UA.androidSamsung)).toBe("android-samsung");
        expect(getInstallPlatform(UA.androidFirefox)).toBe("android-firefox");
    });

    it("renvoie other pour un ordinateur", () => {
        expect(getInstallPlatform(UA.desktopChrome)).toBe("other");
        expect(getInstallPlatform("")).toBe("other");
    });
});

describe("isStandalone", () => {
    const fakeWindow = (displayModeStandalone: boolean, iosStandalone?: boolean) => ({
        matchMedia: () => ({ matches: displayModeStandalone }) as MediaQueryList,
        navigator: { standalone: iosStandalone } as Navigator & { standalone?: boolean },
    });

    it("détecte display-mode standalone et navigator.standalone (iOS)", () => {
        expect(isStandalone(fakeWindow(true))).toBe(true);
        expect(isStandalone(fakeWindow(false, true))).toBe(true);
        expect(isStandalone(fakeWindow(false, false))).toBe(false);
        expect(isStandalone(undefined)).toBe(false);
    });
});

describe("isInstallPromptSnoozed", () => {
    const now = 1_700_000_000_000;

    it("repousse le rappel pendant 14 jours", () => {
        expect(isInstallPromptSnoozed(null, now)).toBe(false);
        expect(isInstallPromptSnoozed(now - 1000, now)).toBe(true);
        expect(isInstallPromptSnoozed(now - INSTALL_PROMPT_SNOOZE_MS + 1, now)).toBe(true);
        expect(isInstallPromptSnoozed(now - INSTALL_PROMPT_SNOOZE_MS, now)).toBe(false);
    });
});

describe("isInstallPromptHiddenRoute", () => {
    it("masque le rappel sur les liens d'email et hors ligne", () => {
        expect(isInstallPromptHiddenRoute("/verify-email")).toBe(true);
        expect(isInstallPromptHiddenRoute("/reset-password")).toBe(true);
        expect(isInstallPromptHiddenRoute("/email-change")).toBe(true);
        expect(isInstallPromptHiddenRoute("/offline")).toBe(true);
        expect(isInstallPromptHiddenRoute("/")).toBe(false);
        expect(isInstallPromptHiddenRoute("/signin")).toBe(false);
    });
});
