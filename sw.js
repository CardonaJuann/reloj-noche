// Service worker mínimo: red primero y, si no hay conexión, la última copia guardada de la app.
var CACHE = 'reloj-noche-v1';
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(['./', 'index.html', 'manifest.json']); }));
  self.skipWaiting();
});
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return; // APIs externas: directo a la red
  e.respondWith(fetch(req).then(function (res) {
    if (res && res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); }
    return res;
  })['catch'](function () {
    return caches.match(req, { ignoreSearch: true }).then(function (m) { return m || caches.match('./'); });
  }));
});
