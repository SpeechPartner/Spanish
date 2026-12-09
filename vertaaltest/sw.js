// Service worker voor de vertaaltest: alles in deze map (pagina, motor en modellen) wordt na de eerste keer
// uit de cache geladen, zodat de test daarna ook zonder internet werkt.
const CACHE = "sp-vertaaltest-v1";
const VAST = ["./", "./index.html", "./translator.js", "./worker/translator-worker.js", "./worker/bergamot-translator-worker.js",
  "./worker/bergamot-translator-worker.wasm", "./modellen/registry.json", "./modellen2/registry.json"];
self.addEventListener("install", (e) => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then((c) => c.addAll(VAST))); });
self.addEventListener("activate", (e) => { e.waitUntil(self.clients.claim()); });
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hit = await c.match(e.request, { ignoreSearch: true });
    if (hit) return hit;
    const r = await fetch(e.request);
    if (r.ok && !/\/modellen2?\//.test(url.pathname)) c.put(e.request, r.clone());   // modellen zet de pagina zelf in de cache
    return r;
  })());
});
