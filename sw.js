/* Momentum service worker.
   - Versioned cache: bump VERSION on every deploy that changes shell files so users never get stuck on old CSS/JS.
   - Navigations and shell assets use stale-while-revalidate (instant load, silently refreshed in the background).
   - Old caches are purged on activate and open tabs are claimed. */
const VERSION='v8';
const CACHE = 'momentum-shell-' + VERSION;
const CORE = [
  './', './index.html', './styles.css', './design-system.css', './page-refinements.css', './layout-fixes.css',
  './icons.js', './curriculum.js', './app.js', './productivity-ui.js', './section-enhancements.js', './bridge.js', './dsa-library.js', './dsa-study.js',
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
  event.respondWith(
    caches.open(CACHE).then(cache =>
      cache.match(request, { ignoreSearch: true }).then(hit => {
        const refresh = fetch(request).then(response => {
          if (response && response.ok) cache.put(request, response.clone());
          return response;
        }).catch(() => hit || cache.match('./index.html'));
        return hit || refresh;
      })
    )
  );
});
