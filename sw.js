// Fixed Network-First Service Worker for Bakery Store Tracker (loco-order-tracker)
// Bump CACHE_NAME on every future release so ALL phones & PCs auto-update immediately.
const CACHE_NAME = 'loco-tracker-v10.0';

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = event.request.url;
  // Never cache live Google Sheet or Apps Script calls
  if (url.includes('script.google.com') || url.includes('docs.google.com')) {
    event.respondWith(fetch(event.request));
    return;
  }
  // Network-First: always pull latest GitHub/Vercel build; fallback to cache offline only
  event.respondWith(
    fetch(event.request, { cache: 'no-store' })
      .then((response) => {
        const clone = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone)).catch(() => {});
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});