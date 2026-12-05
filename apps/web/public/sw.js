/*
 * Service worker de Mi Hogar en Línea.
 *
 * Estrategia deliberadamente conservadora:
 * - Las páginas se piden a la red; si falla, se muestra una página offline
 *   precacheada. No se guardan HTML de sesión para evitar mezclar datos entre
 *   cuentas en un equipo compartido.
 * - Los recursos versionados de Next.js y la marca se sirven desde caché.
 * - Las imágenes optimizadas usan stale-while-revalidate con un límite.
 * - Las rutas /api y las peticiones que no son GET nunca se interceptan.
 */
const VERSION = "mh-v2";
const PAGES = `${VERSION}-pages`;
const STATIC = `${VERSION}-static`;
const IMAGES = `${VERSION}-images`;
const OFFLINE_URL = "/offline";
const MAX_IMAGES = 60;

const BRAND_ASSETS = [
  "/brand/logo-full.webp",
  "/brand/logo-face-tile-192.png",
  "/brand/logo-face-tile-512.png",
  "/brand/logo-face-maskable-512.png",
];

async function cacheOfflinePage() {
  const pages = await caches.open(PAGES);
  // Sin cookies: la página cacheada debe ser idéntica para cualquier persona
  // que use el equipo, sin nombre ni foto de una sesión abierta.
  const response = await fetch(OFFLINE_URL, {
    cache: "reload",
    credentials: "omit",
  });
  if (!response.ok) throw new Error(`Offline page ${response.status}`);
  await pages.put(OFFLINE_URL, response.clone());

  const html = await response.text();
  const assets = new Set(BRAND_ASSETS);
  const assetPattern = /(?:href|src)="(\/(?:_next\/static|_next\/image|brand)\/[^"]+)"/g;
  for (const match of html.matchAll(assetPattern)) assets.add(match[1]);

  const cache = await caches.open(STATIC);
  await Promise.allSettled(
    [...assets].map(async (url) => {
      const asset = await fetch(url, { cache: "reload" });
      if (!asset.ok) return;
      await cache.put(url, asset.clone());
      if (!url.includes(".css")) return;
      const css = await asset.text();
      const nested = [
        ...css.matchAll(/url\(["']?(\/_next\/static\/[^"')]+)["']?\)/g),
      ].map((entry) => entry[1]);
      await Promise.allSettled(
        nested.map(async (nestedUrl) => {
          const nestedAsset = await fetch(nestedUrl, { cache: "reload" });
          if (nestedAsset.ok) await cache.put(nestedUrl, nestedAsset);
        }),
      );
    }),
  );
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    cacheOfflinePage()
      .catch(() => undefined)
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter(
              (key) =>
                key.startsWith("mh-") &&
                ![PAGES, STATIC, IMAGES].includes(key),
            )
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

async function trim(cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length <= maxEntries) return;
  await Promise.all(
    keys.slice(0, keys.length - maxEntries).map((key) => cache.delete(key)),
  );
}

async function offlinePage() {
  const cached = await caches.match(OFFLINE_URL);
  if (cached) return cached;
  return new Response("Sin conexión a internet.", {
    status: 503,
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

async function networkFirstNavigation(request) {
  try {
    return await fetch(request);
  } catch {
    return offlinePage();
  }
}

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) {
    const cache = await caches.open(STATIC);
    await cache.put(request, response.clone());
  }
  return response;
}

async function staleWhileRevalidateImage(request) {
  const cached = await caches.match(request);
  const cache = await caches.open(IMAGES);
  const network = fetch(request)
    .then(async (response) => {
      if (response.ok) {
        await cache.put(request, response.clone());
        await trim(IMAGES, MAX_IMAGES);
      }
      return response;
    })
    .catch(() => undefined);
  return cached || (await network) || Response.error();
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return;

  if (request.mode === "navigate") {
    event.respondWith(networkFirstNavigation(request));
    return;
  }

  if (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/brand/")
  ) {
    event.respondWith(cacheFirst(request));
    return;
  }

  if (url.pathname.startsWith("/_next/image")) {
    event.respondWith(staleWhileRevalidateImage(request));
  }
});
