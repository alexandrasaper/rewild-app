// REWILD companion — simple, resilient offline cache.
// Paths are RELATIVE so this works whether served at "/" or at a sub-path
// like "/rewild-app/" (GitHub Pages). They resolve against the SW's scope.
// Strategy: network-first for page navigations (so updates land when there IS
// signal), cache-first for static assets (so the app opens instantly offline).
const CACHE = 'rewild-v2';
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-192.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const home = new URL('./', self.registration.scope).toString();

  // Page navigations: try the network first, fall back to the last cached page.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(home, copy)).catch(() => {});
          return res;
        })
        .catch(() => caches.match(home).then((r) => r || caches.match('./index.html')))
    );
    return;
  }

  // Same-origin assets: serve from cache, update in the background.
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(req).then(
        (cached) =>
          cached ||
          fetch(req).then((res) => {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
            return res;
          })
      )
    );
  }
});
