/* Genius service worker — offline app shell.
 *
 * Rules that matter here:
 *  - The app shell (index.html, manifest, icons) is cached under a versioned
 *    cache name. Bump VERSION on every deploy that changes any of them.
 *  - Page loads are network-first, so a new deploy is what a visitor sees the
 *    moment they are online. The cache is only the fallback when the network
 *    is gone. The newest HTML fetched is also written into the cache, so the
 *    offline copy follows the latest deploy even without a version bump.
 *  - Old caches are deleted on activate, so nothing stale can stick around.
 *  - Only same-origin requests and Google Fonts are touched. YouTube, Firebase,
 *    Google sign-in and the AI proxy go straight to the network untouched.
 *  - localStorage is never read or written here: the user's data is untouched.
 */
const VERSION = 'genius-v3-2026-12-14';
const SHELL_CACHE = 'genius-shell-' + VERSION;
const RUNTIME_CACHE = 'genius-runtime-' + VERSION;
const SHELL_FILES = [
  './',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-192.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png'
];
const NAV_TIMEOUT_MS = 10000;
const RUNTIME_MAX_ENTRIES = 40;

function abs(path) {
  return new URL(path, self.registration.scope).href;
}

function shellKey() {
  return abs('./');
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL_CACHE);
    await Promise.all(SHELL_FILES.map(async path => {
      const url = abs(path);
      try {
        // cache: 'reload' so a stale HTTP cache can never seed a new version
        const res = await fetch(url, { cache: 'reload' });
        if (res && res.ok) await cache.put(url, res);
      } catch (e) {
        // one missing asset must not fail the whole install
      }
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    let removed = false;
    const keep = [SHELL_CACHE, RUNTIME_CACHE];
    const keys = await caches.keys();
    await Promise.all(keys.map(async key => {
      if (keep.indexOf(key) === -1) {
        removed = true;
        await caches.delete(key);
      }
    }));
    await self.clients.claim();
    if (!removed) return; // first install: nothing to announce
    const clients = await self.clients.matchAll({ type: 'window' });
    for (const client of clients) {
      try { client.postMessage({ type: 'GENIUS_UPDATE', version: VERSION }); } catch (e) {}
    }
  })());
});

self.addEventListener('message', event => {
  const data = event.data || {};
  if (data.type === 'SKIP_WAITING') self.skipWaiting();
  if (data.type === 'GENIUS_VERSION' && event.source) {
    try { event.source.postMessage({ type: 'GENIUS_VERSION', version: VERSION }); } catch (e) {}
  }
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;

  let url;
  try { url = new URL(request.url); } catch (e) { return; }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  if (url.origin !== self.location.origin) {
    // Fonts are worth keeping for a clean offline first paint; everything else
    // (YouTube, Firebase, Google auth, the AI proxy) is left alone.
    if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
      event.respondWith(staleWhileRevalidate(request, RUNTIME_CACHE));
    }
    return;
  }

  const scopePath = new URL(self.registration.scope).pathname;
  if (url.pathname.indexOf(scopePath) !== 0) return; // outside the app, leave it

  if (request.mode === 'navigate') {
    event.respondWith(handleNavigation(request));
    return;
  }
  event.respondWith(staleWhileRevalidate(request, SHELL_CACHE));
});

async function handleNavigation(request) {
  const cache = await caches.open(SHELL_CACHE);
  const key = shellKey();
  try {
    const response = await fetchWithTimeout(
      new Request(request.url, { cache: 'no-store', credentials: 'same-origin' }),
      NAV_TIMEOUT_MS
    );
    if (!response || !response.ok) throw new Error('bad status ' + (response && response.status));
    try { await cache.put(key, response.clone()); } catch (e) {}
    return response;
  } catch (e) {
    const cached = (await cache.match(key)) || (await cache.match(abs('./index.html')));
    if (cached) return cached;
    return offlinePage();
  }
}

async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  const network = fetch(request).then(async response => {
    if (response && (response.ok || response.type === 'opaque')) {
      try {
        await cache.put(request, response.clone());
        if (cacheName === RUNTIME_CACHE) await trimCache(cache, RUNTIME_MAX_ENTRIES);
      } catch (e) {}
    }
    return response;
  });
  if (cached) {
    network.catch(() => {});
    return cached;
  }
  return network;
}

async function trimCache(cache, max) {
  const keys = await cache.keys();
  if (keys.length <= max) return;
  for (const key of keys.slice(0, keys.length - max)) {
    try { await cache.delete(key); } catch (e) {}
  }
}

function fetchWithTimeout(request, ms) {
  return new Promise((resolve, reject) => {
    let done = false;
    const timer = setTimeout(() => {
      if (done) return;
      done = true;
      reject(new Error('timeout'));
    }, ms);
    fetch(request).then(response => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      resolve(response);
    }).catch(error => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      reject(error);
    });
  });
}

function offlinePage() {
  const html = '<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8">'
    + '<meta name="viewport" content="width=device-width,initial-scale=1">'
    + '<title>Genius — من غير نت</title><style>'
    + 'body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;'
    + 'background:#0a0a0a;color:#e5e7eb;font-family:Cairo,Arial,sans-serif;text-align:center;padding:24px}'
    + 'h1{font-size:20px;margin:0 0 10px}p{color:#9ca3af;font-size:14px;line-height:1.9;margin:0 0 18px}'
    + 'button{font:inherit;font-weight:800;padding:11px 22px;border-radius:10px;border:0;'
    + 'background:#f7c948;color:#0a0a0a;cursor:pointer}'
    + '</style></head><body><div><div style="font-size:42px;margin-bottom:12px">💡</div>'
    + '<h1>محتاج نت مرة واحدة</h1><p>افتح Genius وانت متصل بالإنترنت مرة واحدة عشان يحفظ نفسه،<br>وبعد كده هيشتغل من غير نت.</p>'
    + '<button onclick="location.reload()">جرّب تاني</button></div></body></html>';
  return new Response(html, {
    status: 200,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' }
  });
}
