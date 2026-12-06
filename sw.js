// Genius service worker — retired 2026-12-06.
// The previous version cached the app shell cache-first, which would keep
// serving the old index.html to anyone who had already visited. This version
// deletes every cache and unregisters itself so the next visit loads the
// current app straight from the network. It no longer intercepts fetches.
self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    try {
      const keys = await caches.keys();
      await Promise.all(keys.map(k => caches.delete(k)));
    } catch (e) {}
    try {
      await self.registration.unregister();
    } catch (e) {}
    try {
      const clients = await self.clients.matchAll({ type: 'window' });
      for (const client of clients) {
        try { client.navigate(client.url); } catch (e) {}
      }
    } catch (e) {}
  })());
});
