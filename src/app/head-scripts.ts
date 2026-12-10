// Scripts inline exécutés dans <head>, avant le premier rendu et avant l'hydratation.

/**
 * `viewport-fit=cover` sur iOS / iPadOS uniquement (barre de statut de la PWA, voir docs/PWA.md).
 * Sur Android, il active le mode edge-to-edge : certains navigateurs dessinent alors sous les barres
 * système tout en renvoyant `env(safe-area-inset-*) = 0`, ce qui coupe le haut et le bas de la page.
 */
export const VIEWPORT_FIT_SCRIPT = `(function(){try{var n=navigator;if(!(/iPhone|iPad|iPod/.test(n.userAgent)||(/Macintosh/.test(n.userAgent)&&n.maxTouchPoints>1)))return;var m=document.querySelector('meta[name="viewport"]');if(m&&m.content.indexOf("viewport-fit")<0)m.content+=", viewport-fit=cover";}catch(e){}})();`;

/**
 * `beforeinstallprompt` peut partir avant l'hydratation : l'événement est gardé dans
 * `window.__axtrackInstallPrompt` puis signalé à `InstallPrompt` par `axtrack:installable`.
 */
export const INSTALL_CAPTURE_SCRIPT = `(function(){window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();window.__axtrackInstallPrompt=e;window.dispatchEvent(new Event("axtrack:installable"));});window.addEventListener("appinstalled",function(){window.__axtrackInstallPrompt=null;});})();`;
