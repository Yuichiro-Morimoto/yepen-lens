/* ハングルを解読するカメラ — Service Worker
   - App shell: stale-while-revalidate (fast repeat visits, updates in background)
   - Page navigation: network-first so a new release is picked up immediately
   - OCR engine / Korean language data / fonts (CDN): cache-first, so the
     first download is reused and OCR keeps working offline afterwards.
   Photos and typed text are never cached or sent anywhere by this worker. */
var CACHE = 'yepen-lens-v1';
var SHELL = ['./', 'index.html', 'app.js', 'privacy.html', 'assets/icon.png', 'assets/book-hangul.jpg'];
var RUNTIME_HOSTS = [
  'cdn.jsdelivr.net',
  'tessdata.projectnaptha.com',
  'fonts.googleapis.com',
  'fonts.gstatic.com'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE)
      .then(function (cache) { return cache.addAll(SHELL); })
      .then(function () { return self.skipWaiting(); })
      .catch(function () { /* precache failure must not block activation */ })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        return key === CACHE ? null : caches.delete(key);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch (e) { return; }

  if (req.mode === 'navigate') {
    var isAppPage = url.pathname.endsWith('/') || url.pathname.endsWith('/index.html');
    event.respondWith(
      fetch(req).then(function (res) {
        if (isAppPage) {
          var copy = res.clone();
          caches.open(CACHE).then(function (cache) { cache.put('index.html', copy); });
        }
        return res;
      }).catch(function () {
        return caches.match(isAppPage ? 'index.html' : req);
      })
    );
    return;
  }

  var sameOrigin = url.origin === self.location.origin;
  var runtime = RUNTIME_HOSTS.indexOf(url.hostname) !== -1;
  if (!sameOrigin && !runtime) return;

  event.respondWith(
    caches.match(req).then(function (cached) {
      var network = fetch(req).then(function (res) {
        if (res && (res.ok || res.type === 'opaque')) {
          var copy = res.clone();
          caches.open(CACHE).then(function (cache) { cache.put(req, copy); });
        }
        return res;
      }).catch(function () { return cached; });
      /* Same-origin: serve cache fast, refresh in background.
         CDN OCR data: cache-first (large, version-pinned). */
      return cached || network;
    })
  );
});
