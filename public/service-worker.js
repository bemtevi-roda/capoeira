const CACHE_NAME = 'capoeira-offline-v1';
const CACHE_PREFIX = 'capoeira-offline-';
const OFFLINE_URL = new URL('offline.html', self.registration.scope).href;
const LOGO_URL = new URL('logo-blue-bg.svg', self.registration.scope).href;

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
          return await fetch(request);
        } catch {
          const offlinePage = await caches.match(OFFLINE_URL);
          if (offlinePage) {
            const html = (await offlinePage.text()).replace('src="logo-blue-bg.svg"', `src="${LOGO_URL}"`);
            return new Response(html, {
              status: offlinePage.status,
              statusText: offlinePage.statusText,
              headers: { 'Content-Type': 'text/html; charset=utf-8' },
            });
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
