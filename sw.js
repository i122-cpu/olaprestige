/* OlaPrestige PWA — cache prudent, sans mise en cache des données client/API. */
const CACHE_PREFIX = "olaprestige-";
const CACHE_NAME = "olaprestige-pwa-v1";
const CORE_FILES = ["/", "/menu.html", "/style.css", "/main.js", "/olabot.js", "/manifest.json"];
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
    '<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#173D32"><title>Hors connexion — OlaPrestige</title><body style="margin:0;padding:40px 22px;background:#F7F4ED;color:#173D32;font:16px/1.6 system-ui,sans-serif;text-align:center"><h1>OlaPrestige</h1><p>Vous êtes actuellement hors connexion.</p><p>Reconnectez-vous pour consulter les dernières informations et envoyer une commande.</p><a href="/menu.html" style="color:#173D32;font-weight:700">Réessayer le menu</a></body></html>',
    { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } }
  );
}

async function networkFirst(request, cacheKey) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const response = await fetch(request);
    if (response && response.ok && response.type !== "opaque") {
      await cache.put(cacheKey, response.clone());
    }
    return response;
  } catch {
    return (await cache.match(cacheKey)) || (await cache.match("/")) || offlinePage();
  }
}

async function staleWhileRevalidate(event, request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request);
  const refresh = fetch(request).then(response => {
    if (response && response.ok && response.type === "basic") return cache.put(request, response.clone()).then(() => response);
    return response;
  }).catch(() => null);
  event.waitUntil(refresh.then(() => undefined));
  return cached || (await refresh) || Response.error();
}

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin || isPrivatePath(url.pathname)) return;

  if (request.mode === "navigate") {
    if (!CACHEABLE_PAGES.has(url.pathname)) return;
    event.respondWith(networkFirst(request, url.pathname));
    return;
  }

  if (request.destination === "image") {
    event.respondWith(staleWhileRevalidate(event, request));
    return;
  }

  if (request.destination === "style" || request.destination === "script") {
    event.respondWith(networkFirst(request, request));
  }
});
