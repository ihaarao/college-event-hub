// service-worker.js - minimal worker to support notifications and clicks
self.addEventListener('install', function(e) {
    self.skipWaiting();
});

self.addEventListener('activate', function(e) {
    // immediately take control
    e.waitUntil(self.clients.claim());
});

self.addEventListener('notificationclick', function(event) {
    event.notification.close();
    // focus or open the app
    event.waitUntil(
        clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function(clientList) {
            if (clientList.length > 0) {
                const client = clientList[0];
                return client.focus();
            }
            return clients.openWindow('/');
        })
    );
});

// optional: handle push events if you add server-side later
self.addEventListener('push', function(evt) {
    let data = {};
    try { data = evt.data.json(); } catch (e) {}
    const title = data.title || 'College Event Hub';
    const options = Object.assign({
        body: data.body || '',
        tag: data.tag || ('ceh_' + Date.now()),
        renotify: true,
    }, data.options || {});
    evt.waitUntil(self.registration.showNotification(title, options));
});