const CACHE = 'genius-v2';
const ASSETS = ['./'];

// Install — cache shell
self.addEventListener('install', e => {
    e.waitUntil(
        caches.open(CACHE).then(cache => cache.addAll(ASSETS))
        .then(() => self.skipWaiting())
    );
});

// Activate — clean old caches
self.addEventListener('activate', e => {
    e.waitUntil(
        caches.keys().then(keys =>
            Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
        ).then(() => self.clients.claim())
    );
});

// Fetch — cache first, fallback to network
self.addEventListener('fetch', e => {
    if (e.request.method !== 'GET') return;
    e.respondWith(
        caches.match(e.request).then(cached => {
            if (cached) return cached;
            return fetch(e.request).then(res => {
                if (!res || res.status !== 200) return res;
                const clone = res.clone();
                caches.open(CACHE).then(cache => cache.put(e.request, clone));
                return res;
            }).catch(() => caches.match('./'));
        })
    );
});

// ── Push Notifications (background) ──
self.addEventListener('push', e => {
    const data = e.data ? e.data.json() : { title: 'Genius 💡', body: 'تذكير من Genius' };
    e.waitUntil(
        self.registration.showNotification(data.title || 'Genius 💡', {
            body:    data.body   || 'وقت المذاكرة!',
            icon:    data.icon   || '',
            badge:   data.badge  || '',
            tag:     data.tag    || 'genius-notif',
            renotify: true,
            vibrate: [200, 100, 200],
            data:    data,
            actions: [
                { action: 'open',    title: '📚 افتح التطبيق' },
                { action: 'dismiss', title: '✕ تجاهل' }
            ]
        })
    );
});

// Handle notification click
self.addEventListener('notificationclick', e => {
    e.notification.close();
    if (e.action === 'dismiss') return;
    e.waitUntil(
        clients.matchAll({ type:'window', includeUncontrolled:true }).then(list => {
            if (list.length > 0) return list[0].focus();
            return clients.openWindow('./');
        })
    );
});

// ── Background Sync for reminders ──
self.addEventListener('message', e => {
    if (e.data && e.data.type === 'SCHEDULE_REMINDER') {
        const { text, delay } = e.data;
        setTimeout(() => {
            self.registration.showNotification('تذكير 🔔 — Genius', {
                body: text,
                icon: '',
                tag: 'genius-reminder-' + Date.now(),
                vibrate: [300, 100, 300],
                requireInteraction: false
            });
        }, delay);
    }
});
