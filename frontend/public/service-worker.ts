const worker = self as unknown as ServiceWorkerGlobalScope;
const cacheName = 'handball-ideas-cache-v2';
const assets = ['/', '/index.html', '/manifest.json', '/icons/android/android-launchericon-192-192.png'];

worker.addEventListener('install', event => {
    event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(assets)));
});

worker.addEventListener('activate', event => {
    event.waitUntil(caches.delete('handball-ideas-cache-v1'));
});

worker.addEventListener('fetch', event => {
    const url = new URL(event.request.url);
    if (event.request.method !== 'GET' || url.origin !== worker.location.origin ||
        !assets.includes(url.pathname)) return;
    event.respondWith(fetch(event.request).catch(async () => {
        const cache = await caches.open(cacheName);
        return (await cache.match(url.pathname)) || Response.error();
    }));
});

worker.addEventListener('push', event => {
    event.waitUntil(worker.registration.showNotification('Handball', {
        body: 'Une nouvelle idée est disponible.'
    }));
});

worker.addEventListener('notificationclick', event => {
    event.notification.close();
    event.waitUntil(worker.clients.openWindow('/'));
});
