const CACHE_NAME = 'capoeira-offline-v2';
const CACHE_PREFIX = 'capoeira-offline-';
const OFFLINE_URL = new URL('offline.html', self.registration.scope).href;
const LOGO_URL = new URL('berimbao-logo.png', self.registration.scope).href;

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      await cache.addAll([OFFLINE_URL, LOGO_URL]);
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const cacheNames = await caches.keys();
      await Promise.all(
        cacheNames
          .filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME)
          .map((name) => caches.delete(name)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      (async () => {
        try {
          const response = await fetch(request);
          if (response.ok) {
            const cache = await caches.open(CACHE_NAME);
            await cache.put(request, response.clone());
          }
          return response;
        } catch {
          const cachedPage = await caches.match(request);
          const offlinePage = cachedPage ?? (await caches.match(OFFLINE_URL));
          if (offlinePage) {
            return offlinePage;
          }

          console.error('Offline fallback page is not cached.');
          return new Response('Offline fallback page is not cached.', { status: 503 });
        }
      })(),
    );
    return;
  }

  if (request.url === LOGO_URL) {
    event.respondWith(
      (async () => {
        const logo = await caches.match(LOGO_URL);
        return logo ?? fetch(request);
      })(),
    );
  }
});
