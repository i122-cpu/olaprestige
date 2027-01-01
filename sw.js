/* OlaPrestige PWA — cache prudent, sans mise en cache des données client/API. */
const CACHE_PREFIX = "olaprestige-";
const CACHE_NAME = "olaprestige-pwa-v9";
const CORE_FILES = ["/", "/menu.html", "/style.css", "/main.js", "/olabot.js", "/manifest.json", "/assets/icons/icon-192.png", "/assets/icons/icon-512.png"];
const CACHEABLE_PAGES = new Set([
  "/", "/index.html", "/menu.html", "/notre-chef.html",
  "/evenements.html", "/fidelite.html", "/galerie.html", "/legal.html"
]);
const PRIVATE_PATHS = [
  "/api/", "/compte.html", "/recap-commande.html",
  "/commandes-admin.html", "/avis-admin.html"
];

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await Promise.allSettled(CORE_FILES.map(path => cache.add(path)));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

function isPrivatePath(path) {
  return PRIVATE_PATHS.some(prefix => path === prefix || path.startsWith(prefix));
}

function offlinePage() {
  return new Response(
    '<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#173D32"><title>Hors connexion — OlaPrestige</title><body style="margin:0;padding:40px 22px;background:#F7F4ED;color:#24231f;font:16px/1.6 system-ui;text-align:center"><h1>OlaPrestige</h1><p>Vous êtes hors connexion. Vérifiez votre réseau puis réessayez.</p><a href="/">Revenir à l’accueil</a></body></html>',
    {status:503,headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store"}}
  );
}

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin || isPrivatePath(url.pathname)) return;

  const isPage = request.mode === "navigate" || CACHEABLE_PAGES.has(url.pathname);
  if (!isPage) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    try {
      const response = await fetch(request);
      if (response && response.ok && response.type !== "opaque") {
        await cache.put(request, response.clone());
      }
      return response;
    } catch (_) {
      return (await cache.match(request)) || (await cache.match("/")) || offlinePage();
    }
  })());
});
