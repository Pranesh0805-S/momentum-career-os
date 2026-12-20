/* Momentum service worker.
   - Versioned cache: bump VERSION on every deploy that changes shell files so users never get stuck on old CSS/JS.
   - Navigations and shell assets use stale-while-revalidate (instant load, silently refreshed in the background).
   - Old caches are purged on activate and open tabs are claimed. */
const VERSION='v10';
const CACHE = 'momentum-shell-' + VERSION;
const CORE = [
  './', './index.html', './site.css', './curriculum.js', './app.js', './bridge.js',
  './manifest.webmanifest', './favicon.svg',
  './fonts/inter-latin-wght-normal.woff2',
  './fonts/ibm-plex-mono-latin-400-normal.woff2',
  './fonts/ibm-plex-mono-latin-500-normal.woff2',
  './fonts/ibm-plex-mono-latin-600-normal.woff2'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  const isFont = new URL(request.url).pathname.startsWith('/fonts/');
  event.respondWith(
    caches.open(CACHE).then(cache => {
      if (isFont) {
        return cache.match(request).then(hit => hit || fetch(request).then(res => { if (res.ok) cache.put(request, res.clone()); return res; }));
      }
      // Network first so a deploy shows up on the next load; the cache only answers when offline.
      return fetch(request).then(res => { if (res && res.ok) cache.put(request, res.clone()); return res; })
        .catch(() => cache.match(request, { ignoreSearch: true }).then(hit => hit || cache.match('./index.html')));
    })
  );
});
