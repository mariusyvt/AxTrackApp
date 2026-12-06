// Service worker AxTrack — stratégie network-first avec repli hors ligne.
// Incrémenter CACHE_NAME à chaque changement de stratégie / d'assets précachés :
// l'activation supprime alors les anciens caches.
const CACHE_NAME = "axtrack-v1";
const OFFLINE_URL = "/offline";
const STATIC_ASSETS = ["/offline", "/manifest.json", "/icons/axtrack-192x192.png", "/images/DumbellCross.webp"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
  );
  self.clients.claim();
});

// Seules les requêtes GET de la même origine sont mises en cache :
// jamais l'API (autre origine, données privées), jamais les mutations.
const isCacheableRequest = (request) => {
  if (request.method !== "GET") return false;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return false;
  if (url.pathname.startsWith("/api")) return false;
  return true;
};

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (!isCacheableRequest(request)) return;

  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok && response.type === "basic") {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
        }
        return response;
      })
      .catch(async () => {
        const cached = await caches.match(request);
        if (cached) return cached;
        if (request.mode === "navigate") {
          const offline = await caches.match(OFFLINE_URL);
          if (offline) return offline;
        }
        return Response.error();
      })
  );
});
