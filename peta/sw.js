// Penyimpanan offline. Naikkan nomor VERSI setiap kali file aplikasi diubah.
var VERSI = "peta-v7";
var TILE = "peta-tiles";
var MAKS_TILE = 600;
var INTI = [
  "./", "index.html", "style.css", "app.js", "manifest.webmanifest",
  "lib/leaflet.js", "lib/leaflet.css",
  "data/config.js", "data/jalan.geojson", "data/motor.geojson"
];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(VERSI).then(function (c) { return c.addAll(INTI); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== VERSI && k !== TILE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function batasiTile() {
  caches.open(TILE).then(function (c) {
    c.keys().then(function (ks) { for (var i = 0; i < ks.length - MAKS_TILE; i++) c.delete(ks[i]); });
  });
}

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);

  // Ubin peta (OSM / Esri): pakai simpanan dulu, simpan yang baru dilihat
  if (/tile\.openstreetmap\.org|arcgisonline\.com/.test(url.hostname)) {
    e.respondWith(caches.open(TILE).then(function (c) {
      return c.match(req).then(function (hit) {
        return hit || fetch(req).then(function (r) {
          if (r.ok || r.type === "opaque") { c.put(req, r.clone()); batasiTile(); }
          return r;
        }).catch(function () { return hit || Response.error(); });
      });
    }));
    return;
  }

  if (url.origin !== location.origin) return;

  // Data & halaman: coba internet dulu (supaya selalu terbaru), kalau gagal pakai simpanan
  e.respondWith(fetch(req).then(function (r) {
    if (r.ok) { var copy = r.clone(); caches.open(VERSI).then(function (c) { c.put(req, copy); }); }
    return r;
  }).catch(function () {
    return caches.match(req, { ignoreSearch: true }).then(function (hit) { return hit || caches.match("index.html"); });
  }));
});
