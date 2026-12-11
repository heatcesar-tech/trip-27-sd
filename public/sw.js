const CACHE_NAME = 'viaje-europa-2027-v1';

const APP_SHELL_URLS = [
  '/',
  '/styles.css',
  '/favicon.svg',
  '/manifest.webmanifest',
  '/js/main.js',
  '/js/data.js',
  '/js/store.js',
  '/js/ui.js',
  '/js/map.js',
  '/js/days.js',
  '/js/comments.js',
  '/js/palette.js',
  '/js/designer.js',
  '/js/designer/controls.js',
  '/js/designer/stopsView.js',
  '/js/designer/legsView.js',
  '/js/designer/scheduleView.js',
  '/js/designer/budgetView.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL_URLS))
      .catch(() => {})
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return;

  // Network-first for same-origin app shell & static assets; fall back to cache offline
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req).then((cached) => cached || caches.match('/')))
  );
});
