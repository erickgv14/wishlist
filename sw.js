/* =======================================================================
   SERVICE WORKER: makes the app open and work with no internet.

   Strategy ("stale-while-revalidate"):
     - Answer instantly from the saved copy (cache) so the app opens offline.
     - At the same time, download a fresh copy in the background when online,
       so your next launch gets any changes you pushed to GitHub.

   If an update ever seems stuck, change CACHE_VERSION (e.g. v2 -> v3),
   push it, then open the app twice.
   ======================================================================= */

const CACHE_VERSION = 'wishlist-v3';

// Files the app needs to start. Paths are relative to this file.
const APP_FILES = [
  './',
  './index.html',
  './manifest.json',
  './icon-v2-180.png',
  './icon-v2-192.png',
  './icon-v2-512.png',
];

// Install: save the app files
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then(cache => cache.addAll(APP_FILES)).then(() => self.skipWaiting())
  );
});

// Activate: delete caches from older versions
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE_VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  const url = new URL(req.url);

  // Only handle our own files. Exchange rates, product images, etc. go straight to the network.
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_VERSION);
    // ignoreSearch: "index.html?add=1&name=..." still matches the saved "index.html"
    const cached = await cache.match(req, { ignoreSearch: true })
      || (req.mode === 'navigate' ? await cache.match('./', { ignoreSearch: true }) : undefined);

    const network = fetch(req).then(res => {
      if (res && res.ok) {
        // Save without the ?query part so one copy serves every URL
        const key = new Request(url.origin + url.pathname);
        cache.put(key, res.clone());
      }
      return res;
    }).catch(() => undefined);

    if (cached) {
      event.waitUntil(network);   // refresh in the background
      return cached;
    }
    const res = await network;
    return res || new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain' } });
  })());
});
