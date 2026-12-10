// Automatische vertaling op het toestel (testversie).
// Valt alleen in als de eigen vertaler van de app geen vertaling heeft.
// Motor: bergamot-translator (Mozilla, MPL-2.0) met de modellen van Firefox Translations (licht, versie 1.0),
// Spaans <-> Engels en Nederlands <-> Engels. Spaans <-> Nederlands gaat dus via het Engels.
// Alles draait op de telefoon zelf: geen server, geen kosten, na één download ook offline.
// De motor en de modellen staan in de map vertaaltest/ van de Spaanse repository en worden gedeeld met die testpagina.
(function (root) {
  "use strict";
  var TEST = false;
  try { TEST = /\/testversie\//.test(location.pathname) || localStorage.getItem("sp-berg-test") === "1"; } catch (e) {}
  var CACHE = "sp-vertaaltest-v1", SET = "modellen";
  var MOTOR = ["translator.js", "worker/translator-worker.js", "worker/bergamot-translator-worker.js", "worker/bergamot-translator-worker.wasm"];
  // Gebruikerstalen waarvoor modellen klaarstaan (altijd via het Engels)
  var TALEN = { nl: true };
  var EXTRA_MB = 5;   // motor (wasm en scripts)

  function basis() { return root.BERG_BASIS || new URL("../vertaaltest/", location.href).href; }
  function abs(p) { return new URL(p, basis()).href; }

  var reg = null, motor = null, vertaler = null;
  var st = { status: "onbekend", klaar: 0, totaal: 0, fout: "" };
  var luisteraars = [];
  function meld() { luisteraars.slice().forEach(function (f) { try { f(st); } catch (e) {} }); }

  // ---- geheugen van eerdere vertalingen (ook voor de weergave zonder wachten)
  var GEH_SLEUTEL = "sp-berg-geheugen", GEH_MAX = 400;
  var geh = {};
  try { geh = JSON.parse(localStorage.getItem(GEH_SLEUTEL) || "{}") || {}; } catch (e) { geh = {}; }
  function sleutel(t, van, naar) { return van + ">" + naar + ":" + String(t).trim(); }
  function bewaar(k, v) {
    geh[k] = v;
    var ks = Object.keys(geh);
    if (ks.length > GEH_MAX) ks.slice(0, ks.length - GEH_MAX).forEach(function (x) { delete geh[x]; });
    try { localStorage.setItem(GEH_SLEUTEL, JSON.stringify(geh)); } catch (e) {}
  }

  function aan(lang) { return TEST && !!TALEN[lang] && typeof caches !== "undefined" && typeof WebAssembly !== "undefined"; }

  async function register() {
    if (!reg) reg = await (await fetch(abs(SET + "/registry.json"))).json();
    return reg;
  }
  async function bestanden() {
    var r = await register(), lijst = [];
    Object.keys(r).forEach(function (paar) { Object.keys(r[paar]).forEach(function (d) { lijst.push({ url: abs(r[paar][d].name), size: r[paar][d].size }); }); });
    MOTOR.forEach(function (m) { lijst.push({ url: abs(m), size: 0 }); });
    lijst.push({ url: abs(SET + "/registry.json"), size: 0 });
    return lijst;
  }
  async function controleer() {
    if (!TEST || typeof caches === "undefined") return st;
    try {
      var c = await caches.open(CACHE), lijst = await bestanden(), mis = false;
      st.totaal = lijst.reduce(function (s, f) { return s + f.size; }, 0) + EXTRA_MB * 1048576;
      for (var i = 0; i < lijst.length; i++) if (!(await c.match(lijst[i].url))) { mis = true; break; }
      if (st.status !== "bezig") st.status = mis ? "geen" : "klaar";
      if (!mis) st.klaar = st.totaal;
    } catch (e) { if (st.status !== "bezig") st.status = "geen"; }
    meld();
    return st;
  }
  // Wacht tot de eigen service worker de pagina beheert, zodat de modellen niet ook in de cache van de app belanden.
  async function eigenSW() {
    if (!("serviceWorker" in navigator)) return;
    for (var i = 0; i < 30; i++) {
      var c = navigator.serviceWorker.controller;
      if (!c || /\/testversie\/sw\.js$/.test(c.scriptURL) || !/\/sw\.js$/.test(c.scriptURL)) return;
      await new Promise(function (r) { setTimeout(r, 100); });
    }
  }
  var downloadBezig = null;
  function download() {
    if (downloadBezig) return downloadBezig;
    downloadBezig = (async function () {
      st.status = "bezig"; st.fout = ""; meld();
      try {
        await eigenSW();
        var c = await caches.open(CACHE), lijst = await bestanden();
        st.totaal = lijst.reduce(function (s, f) { return s + f.size; }, 0) + EXTRA_MB * 1048576;
        st.klaar = 0;
        for (var i = 0; i < lijst.length; i++) {
          var f = lijst[i];
          if (await c.match(f.url)) { st.klaar += f.size || 0; continue; }
          var r = await fetch(f.url, { cache: "no-store" });
          if (!r.ok) throw new Error(f.url.split("/").slice(-2).join("/") + " (" + r.status + ")");
          var stukken = [], n = 0;
          if (r.body && r.body.getReader) {
            var lezer = r.body.getReader();
            for (;;) {
              var x = await lezer.read();
              if (x.done) break;
              stukken.push(x.value); n += x.value.length;
              if (f.size) { st.klaar += x.value.length; meld(); }
            }
          } else { var ab = await r.arrayBuffer(); stukken.push(new Uint8Array(ab)); n = ab.byteLength; if (f.size) st.klaar += n; }
          var type = r.headers.get("Content-Type") || "application/octet-stream";
          if (/\.wasm$/.test(f.url)) type = "application/wasm";
          await c.put(f.url, new Response(new Blob(stukken), { headers: { "Content-Type": type } }));
          if (!f.size) { st.klaar += 0; meld(); }
        }
        st.klaar = st.totaal; st.status = "klaar"; meld();
      } catch (e) {
        st.status = "fout"; st.fout = String(e && e.message || e); meld();
        throw e;
      } finally { downloadBezig = null; }
    })();
    return downloadBezig;
  }

  async function laadVertaler() {
    if (vertaler) return vertaler;
    if (!motor) motor = await import(abs("translator.js"));
    await register();
    var R = reg;
    class CacheBacking extends motor.TranslatorBacking {
      async loadModelRegistery() {
        return Object.keys(R).map(function (k) { return { from: k.slice(0, 2), to: k.slice(2, 4), files: R[k] }; });
      }
      async fetch(url) {
        var c = await caches.open(CACHE), u = abs(url), hit = await c.match(u);
        return await (hit || await fetch(u)).arrayBuffer();
      }
    }
    vertaler = new motor.BatchTranslator({ pivotLanguage: null }, new CacheBacking({ pivotLanguage: null }));
    return vertaler;
  }
  async function stap(van, naar, tekst) {
    var v = await laadVertaler();
    var r = await v.translate({ from: van, to: naar, text: tekst, html: false });
    return r.target.text;
  }

  // ---- herstel van de opmaak: losse streepjes, dubbele zinnen, ¿ en ¡ in het Spaans, hoofdletter
  function zinnen(s) { return String(s).replace(/([.!?…]+)\s+/g, "$1\u0001").split("\u0001").map(function (x) { return x.trim(); }).filter(Boolean); }
  function kaal(s) { return String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-zñ0-9 ]/g, "").replace(/\s+/g, " ").trim(); }
  function herstel(uit, bron, naar) {
    var s = String(uit || "").replace(/\s+/g, " ").trim();
    // losse streepjes en vraagtekens aan het begin van een zin ("- Estoy bien.", "? kunnen jullie")
    s = s.replace(/(^|[.!?…]\s+)(?:[-–—]\s*)+/g, "$1").replace(/^[?!]\s+/, "");
    var zs = zinnen(s), bz = zinnen(bron).length || 1, uitz = [];
    zs.forEach(function (z) { if (!uitz.length || kaal(uitz[uitz.length - 1]) !== kaal(z)) uitz.push(z); });
    // meer zinnen dan in de bron: de rest is meestal een herhaling in andere woorden ("Está lloviendo. Llueve.")
    if (uitz.length > bz) uitz = uitz.slice(0, bz);
    uitz = uitz.map(function (z) {
      if (naar === "es") {
        if (/\?$/.test(z) && !/^[«"“]?¿/.test(z) && z.indexOf("¿") < 0) z = "¿" + z;
        if (/!$/.test(z) && !/^[«"“]?¡/.test(z) && z.indexOf("¡") < 0) z = "¡" + z;
      }
      return z.replace(/^([¿¡«"“]*)(\S)/, function (m, q, c) { return q + c.toUpperCase(); });
    });
    s = uitz.join(" ");
    if (s && !/[.!?…»"”)]$/.test(s) && /[.!?…]$/.test(String(bron).trim())) s += String(bron).trim().slice(-1);
    return s;
  }

  // ---- aanspreekvorm: de omweg via het Engels kent geen verschil tussen jij, u en jullie
  function vormNl(s) {
    var t = " " + kaal(s) + " ";
    if (/ jullie /.test(t)) return "jullie";
    if (/ (u|uw) /.test(t)) return "u";
    if (/ (jij|je|jou|jouw|jezelf) /.test(t)) return "jij";
    return null;
  }
  function vormEs(s) {
    // met accenten, zodat "té" (thee) niet als "te" (jou) telt
    var t = " " + String(s).toLowerCase().replace(/[¿¡.,;:!?"“”«»()]/g, " ").replace(/\s+/g, " ").trim() + " ";
    if (/ (vosotros|vosotras|os|vuestro|vuestra|vuestros|vuestras|sois) /.test(t) || /[áé]is /.test(t)) return "jullie";
    if (/ ustedes /.test(t)) return "ustedes";
    if (/ usted /.test(t)) return "u";
    if (/ (tú|tu|te|ti|contigo|tus) /.test(t) || / (eres|estás|tienes|puedes|quieres|vas|sabes|haces) /.test(t)) return "jij";
    return null;
  }
  // Geeft de vorm uit de bron terug als de vertaling die (waarschijnlijk) niet heeft, anders null.
  function aanspreek(bron, uit, van, naar) {
    var vb = van === "nl" ? vormNl(bron) : van === "es" ? vormEs(bron) : null;
    if (!vb) return null;
    var vu = naar === "nl" ? vormNl(uit) : naar === "es" ? vormEs(uit) : null;
    if (vb === "jullie") return (vu === "jullie" || vu === "ustedes") ? null : "jullie";
    if (vb === "ustedes") return vu === "jullie" ? null : "jullie";
    if (vb === "u") return vu === "u" ? null : "u";
    if (vb === "jij") return (vu === "u" || vu === "ustedes" || vu === "jullie") ? "jij" : null;
    return null;
  }

  var bezig = {};
  function vertaal(tekst, van, naar) {
    tekst = String(tekst || "").trim();
    var k = sleutel(tekst, van, naar);
    if (geh[k]) return Promise.resolve(geh[k]);
    if (bezig[k]) return bezig[k];
    bezig[k] = (async function () {
      var en = van === "en" ? tekst : await stap(van, "en", tekst);
      var ruw = naar === "en" ? en : await stap("en", naar, en);
      var res = { text: herstel(ruw, tekst, naar), en: en, ruw: ruw, vorm: null };
      res.vorm = aanspreek(tekst, res.text, van, naar);
      if (res.text) bewaar(k, res);
      return res;
    })();
    bezig[k].then(function () { delete bezig[k]; }, function () { delete bezig[k]; });
    return bezig[k];
  }
  function bekend(tekst, van, naar) { return geh[sleutel(String(tekst || "").trim(), van, naar)] || null; }

  root.BERG = {
    test: TEST, aan: aan, staat: function () { return st; }, controleer: controleer, download: download,
    vertaal: vertaal, bekend: bekend, herstel: herstel, aanspreek: aanspreek,
    opWijziging: function (f) { luisteraars.push(f); },
    mb: function (n) { return Math.round((n || 0) / 1048576); }
  };
  if (TEST) controleer();
})(typeof window !== "undefined" ? window : globalThis);
