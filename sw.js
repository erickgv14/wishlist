/* =======================================================================
   SERVICE WORKER: makes the app open and work with no internet.

   - The app page (index.html): when online, always ask GitHub for the newest
     version first (so updates show up right away). If offline or GitHub is slow,
     use the saved copy.
   - Everything else (icons, PDF maker): use the saved copy, and refresh it in
     the background.

   'no-cache' below means "check with GitHub before using a stored copy".
   Without it, phones can keep an old version for up to 10 minutes.
   ======================================================================= */

const CACHE_VERSION = 'wishlist-v5';

// Files the app needs. Paths are relative to this file.
const APP_FILES = [
  './',
  './index.html',
  './manifest.json',
  './jspdf.min.js',
  './icon-v2-180.png',
  './icon-v2-192.png',
  './icon-v2-512.png',
];

// Install: download fresh copies of the app files (skipping any stored copies)
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then(cache => cache.addAll(APP_FILES.map(u => new Request(u, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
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

// Downloads a fresh copy and saves it (without the ?query part, so one copy serves every URL)
async function fetchAndSave(req, cache) {
  const url = new URL(req.url);
  const res = await fetch(req, { cache: 'no-cache' });
  if (res && res.ok) await cache.put(new Request(url.origin + url.pathname), res.clone());
  return res;
}

self.addEventListener('fetch', event => {
  const req = event.request;
  const url = new URL(req.url);

  // Only handle our own files. Exchange rates, product images, etc. go straight to the network.
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;

  const isPage = req.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('/index.html');

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_VERSION);
    // ignoreSearch: "index.html?add=1&name=..." still matches the saved "index.html"
    const cached = await cache.match(req, { ignoreSearch: true })
      || (isPage ? await cache.match('./', { ignoreSearch: true }) : undefined);

    if (isPage) {
      // Newest first: wait up to 3 seconds for GitHub, otherwise use the saved copy
      const network = fetchAndSave(req, cache).catch(() => undefined);
      const timeout = new Promise(r => setTimeout(r, 3000));
      const res = await Promise.race([network, timeout]);
      if (res && res.ok) return res;
      if (cached) { event.waitUntil(network); return cached; }
      return (await network) || new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain' } });
    }

    // Other files: saved copy right away, refresh in the background
    const network = fetchAndSave(req, cache).catch(() => undefined);
    if (cached) { event.waitUntil(network); return cached; }
    return (await network) || new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain' } });
  })());
});
