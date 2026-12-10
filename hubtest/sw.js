// Hoofdpagina (testversie): alles uit de eigen cache, zodat de pagina ook zonder internet opent
var CACHE = "sp-hubtest-v1";
var BESTANDEN = ["./", "index.html", "hub.css", "hub.js", "manifest.webmanifest", "img/ara.webp", "img/icon-192.png", "img/icon-512.png", "img/apple-touch-icon.png",
  "img/logo-es.png", "img/logo-de.png", "img/logo-fr.png", "img/logo-en.png", "img/logo-nl.png"];
self.addEventListener("install", function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(BESTANDEN); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf("sp-hubtest-") === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(function (r) { return r || fetch(e.request); }));
});
