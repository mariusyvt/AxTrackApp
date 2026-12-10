export type InstallPlatform =
    | "ios-safari"
    | "ios-other"
    | "in-app"
    | "android-samsung"
    | "android-firefox"
    | "android-chrome"
    | "other";

// Navigateurs intégrés aux réseaux sociaux et WebViews Android : pas d'installation possible.
const IN_APP_RE = /Instagram|FBAN|FBAV|FB_IAB|Snapchat|TikTok|musical_ly|BytedanceWebview|LinkedInApp|\bLine\/|Twitter/i;
const ANDROID_WEBVIEW_RE = /Android.*; wv\)/;
const IOS_RE = /iPhone|iPad|iPod/;
const IOS_OTHER_BROWSER_RE = /CriOS|FxiOS|EdgiOS/;

/**
 * Plateforme d'installation de la PWA, d'après le user agent.
 * `maxTouchPoints` distingue iPadOS (UA de Mac) d'un vrai Mac.
 */
export const getInstallPlatform = (ua: string, maxTouchPoints = 0): InstallPlatform => {
    if (IN_APP_RE.test(ua) || ANDROID_WEBVIEW_RE.test(ua)) return "in-app";

    const isIos = IOS_RE.test(ua) || (/Macintosh/.test(ua) && maxTouchPoints > 1);
    if (isIos) return IOS_OTHER_BROWSER_RE.test(ua) ? "ios-other" : "ios-safari";

    if (/Android/.test(ua)) {
        if (/SamsungBrowser/.test(ua)) return "android-samsung";
        if (/Firefox/.test(ua)) return "android-firefox";
        if (/Chrome\//.test(ua)) return "android-chrome";
    }
    return "other";
};

type StandaloneWindow = Pick<Window, "matchMedia"> & { navigator: Navigator & { standalone?: boolean } };

/** Vrai quand l'app tourne déjà installée (écran d'accueil). */
export const isStandalone = (win: StandaloneWindow | undefined = typeof window === "undefined" ? undefined : window) => {
    if (!win) return false;
    return Boolean(win.matchMedia?.("(display-mode: standalone)").matches || win.navigator.standalone);
};

export const INSTALL_PROMPT_SNOOZE_MS = 14 * 24 * 60 * 60 * 1000;

/** Le rappel n'est pas réaffiché pendant 14 jours après « Plus tard ». */
export const isInstallPromptSnoozed = (dismissedAt: number | null, now = Date.now()) =>
    dismissedAt !== null && now - dismissedAt < INSTALL_PROMPT_SNOOZE_MS;

// Liens d'email et page hors ligne : pas de rappel d'installation.
const INSTALL_PROMPT_HIDDEN_ROUTES = ["/verify-email", "/reset-password", "/email-change", "/offline"];

export const isInstallPromptHiddenRoute = (pathname: string) =>
    INSTALL_PROMPT_HIDDEN_ROUTES.some((route) => pathname === route || pathname.startsWith(`${route}/`));
