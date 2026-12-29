// Hoofdpagina: alles uit de eigen cache, zodat de pagina ook zonder internet opent.
// Verhoog CACHE bij elke release (zelfde nummer als de apps).
var CACHE = "sp-hubtest-v54-20";
var BESTANDEN = ["./", "index.html", "hub.css", "hub.js", "manifest.webmanifest", "img/ara.webp", "img/ara-voeten.webp", "img/icon-192.png", "img/icon-512.png", "img/apple-touch-icon.png",
  "img/logo-es.png", "img/logo-de.png", "img/logo-fr.png", "img/logo-en.png", "img/logo-nl.png"];
self.addEventListener("install", function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(BESTANDEN); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf("sp-hubtest-v") === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  // Alleen de eigen bestanden, en alleen uit de eigen cache (niet uit die van de taalapps)
  var u = new URL(e.request.url);
  if (u.origin !== self.location.origin || u.pathname.indexOf(self.registration.scope.replace(self.location.origin, "")) !== 0) return;
  e.respondWith(caches.open(CACHE).then(function (c) { return c.match(e.request, { ignoreSearch: true }); }).then(function (r) { return r || fetch(e.request); }));
});
