// Service worker: maakt de app offline bruikbaar.
// BELANGRIJK: verhoog CACHE_VERSION bij elke nieuwe versie, anders blijft de oude versie op het toestel.
const CACHE_VERSION = "sp-testindeling-v62";
const ASSETS = [
  "./",
  "./index.html",
  "./css/app.css",
  "./css/speels.css",
  "./js/speels.js",
  "./js/ara3d.js",
  "./js/i18n.js",
  "./js/content.js",
  "./js/dict-wiki.js",
  "./js/dict-extra.js",
  "./js/dict-pdf.js",
  "./js/dict-pdf-nl.js",
  "./js/dict-pdf-en.js",
  "./js/dict-pdf-de.js",
  "./js/dict-pdf-fr.js",
  "./privacy.html",
  "./js/basis.js",
  "./js/grammatica.js",
  "./js/nl-direct-pairs.js",
  "./js/extra-pairs.js",
  "./js/dict.js",
  "./js/nl-es.js",
  "./js/es-nl.js",
  "./js/zin-lex-groot.js",
  "./js/zin-lex.js",
  "./js/zin-lex-nl.js",
  "./js/zin-gender.js", "./js/woorden-alledaags.js", "./js/namen.js",
  "./js/zin-core.js",
  "./js/vormen.js",
  "./js/zin-out.js",
  "./js/zin-in.js",
  "./js/situaties.js",
  "./js/situaties-taalgids.js",
  "./js/reiszinnen.js",
  "./js/openplek.js",
  "./js/kernwoorden.js",
  "./js/bedoel-zinnen.js",
  "./js/spaans-woorden.js",
  "./js/bedoel.js",
  "./js/samen.js",
  "./js/sit.js", "./js/zinsoort.js", "./js/sit-ww.js",
  "./js/uitspraak.js",
  "./js/klank.js",
  "./js/betekenis.js",
  "./js/nood.js",
  "./js/oefenen.js",
  "./js/gesprek-onderwerpen.js",
  "./js/lp-basis.js",
  "./js/startblok.js",
  "./js/regels-extra.js",
  "./js/kern.js",
  "./js/doelen.js",
  "./js/extra.js",
  "./js/ronde4.js",
  "./js/werkwoorden.js",
  "./js/hulp.js",
  "./js/zinbouw.js",
  "./js/vast.js",
  "./js/nieuw.js",
  "./js/badges.js",
  "./js/reacties.js",
  "./js/woorden-vooraf.js",
  "./js/woordscore.js",
  "./js/zin-herstel.js",
  "./js/zinnen-es.js",
  "./js/woorduitleg.js",
  "./js/achtergrond.js",
  "./js/quizbank.js",
  "./img/achtergrond-kaart.png",
  "./js/piper-tts.js",
  "./js/spraak-schoon.js",
  "./js/koffie.js",
  "./img/koffiekopje.png",
  "./webshop.html",
  "./js/vendor/piper/piper-bundle.js",
  "./js/valse-vrienden.js",
  "./js/dubbelzinnig.js",
  "./js/berg.js",
  "./js/zelf.js",
  "./js/woorden-foto.js",
  "./js/ocr.js",
  "./js/app.js",
  "./js/whisper-worker.js",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/apple-touch-icon.png",
  "./icons/logo.png",
  "./icons/ara.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    // cache: "reload": altijd de nieuwe bestanden van de server halen, niet een oude kopie uit de browsercache
    // (GitHub Pages laat bestanden 10 minuten bewaren; anders kan een nieuwe versie een oud bestand vasthouden)
    caches.open(CACHE_VERSION).then((cache) => cache.addAll(ASSETS.map((u) => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      // Alleen oude versies van de app zelf wissen. Andere caches (zoals het gedownloade spraakmodel
      // "transformers-cache") blijven staan, zodat de gebruiker dat niet bij elke update opnieuw downloadt.
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_VERSION && k.indexOf(CACHE_VERSION.replace(/v[\d.]+$/, "")) === 0).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  // Verzoeken naar andere sites (zoals het spraakmodel) gaan rechtstreeks, buiten deze cache om.
  if (new URL(event.request.url).origin !== self.location.origin) return;
  // Motor en modellen van de automatische vertaling (map vertaaltest/ van de Spanish-repo) staan in hun eigen cache
  // (sp-vertaaltest-v1), die alle apps delen: niet nog eens in de cache van deze app
  // De hoofdpagina (hub/) en de testmappen hebben een eigen service worker of geen: niet via deze app laten lopen
  if (/\/(hub|hubtest|testversie)\//.test(new URL(event.request.url).pathname)) return;
  if (new URL(event.request.url).pathname.indexOf("/Spanish/ocr/") >= 0) { event.respondWith(caches.match(event.request).then((c) => c || fetch(event.request))); return; }
  if (new URL(event.request.url).pathname.indexOf("/vertaaltest/") >= 0) { event.respondWith(caches.match(event.request).then((c) => c || fetch(event.request))); return; }
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((response) => {
        if (response && response.ok && new URL(event.request.url).origin === self.location.origin) {
          const copy = response.clone();
          caches.open(CACHE_VERSION).then((cache) => cache.put(event.request, copy));
        }
        return response;
      }).catch(() => caches.match("./index.html"));
    })
  );
});
