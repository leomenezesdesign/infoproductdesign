/* Minimal service worker: lets /leads install as an app and open offline with the last shell. Data is always fetched live. */
var CACHE = 'leads-shell-v1';
var SHELL = ['/leads', '/manifest.webmanifest', '/assets/leads/icon-192.png', '/assets/leads/icon-512.png', '/assets/logo.svg'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) { return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var url = new URL(e.request.url);
  if (url.origin !== location.origin) return; // never touch the Apps Script or Graph calls
  if (e.request.mode === 'navigate' || SHELL.indexOf(url.pathname) !== -1) {
    e.respondWith(fetch(e.request).then(function (r) { var copy = r.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copy); }); return r; }).catch(function () { return caches.match(e.request); }));
  }
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: 'window' }).then(function (cs) { if (cs.length) return cs[0].focus(); return clients.openWindow('/leads'); }));
});
