// Automatische vertaling op het toestel.
// Valt alleen in als de eigen vertaler van de app geen vertaling heeft.
// Motor: bergamot-translator (Mozilla, MPL-2.0) met de lichte modellen van Firefox Translations (versie 1.0),
// telkens tussen een taal en het Engels. Twee talen zonder Engels gaan via het Engels (bijv. nl -> en -> es).
// Alles draait op de telefoon zelf: geen server, geen kosten, na één download ook offline.
// Motor en modellen staan op de eigen site (map vertaaltest/ van de Spanish-repo). De vijf apps delen één
// website en dus ook één cache: een model dat in de ene app is gedownload, gebruikt de andere ook.
(function (root) {
  "use strict";
  var CACHE = "sp-vertaaltest-v1", SET = "modellen";
  var MOTOR = ["translator.js", "worker/translator-worker.js", "worker/bergamot-translator-worker.js", "worker/bergamot-translator-worker.wasm"];
  var TALEN = { es: 1, nl: 1, de: 1, fr: 1, en: 1 };
  var MOTOR_MB = 5;

  function basis() {
    if (root.BERG_BASIS) return root.BERG_BASIS;
    return new URL("/Spanish/vertaaltest/", location.href).href;
  }
  function abs(p) { return new URL(p, basis()).href; }

  var reg = null, motor = null, vertaler = null;
  var paar = null;   // [gebruikerstaal, doeltaal]
  var st = { status: "onbekend", klaar: 0, totaal: 0, fout: "" };
  var luisteraars = [];
  function meld() { luisteraars.slice().forEach(function (f) { try { f(st); } catch (e) {} }); }

  // ---- geheugen van eerdere vertalingen, per app (eigen voorvoegsel, zodat Exporteer en Wis het meenemen)
  var GEH_MAX = 400, geh = {};
  function gehSleutel() { return (typeof PFX !== "undefined" ? PFX : "ti_") + "bergGeheugen"; }
  try { geh = JSON.parse(localStorage.getItem(gehSleutel()) || "{}") || {}; } catch (e) { geh = {}; }
  function sleutel(t, van, naar) { return van + ">" + naar + ":" + String(t).trim(); }
  function bewaar(k, v) {
    geh[k] = v;
    var ks = Object.keys(geh);
    if (ks.length > GEH_MAX) ks.slice(0, ks.length - GEH_MAX).forEach(function (x) { delete geh[x]; });
    try { localStorage.setItem(gehSleutel(), JSON.stringify(geh)); } catch (e) {}
  }

  function kan() { return typeof caches !== "undefined" && typeof WebAssembly !== "undefined" && typeof fetch !== "undefined"; }
  function aan(lang, doel) { return kan() && !!TALEN[lang] && !!TALEN[doel] && lang !== doel; }
  // Modellen die nodig zijn voor deze twee talen: elk naar en van het Engels
  function paren(a, b) {
    var r = [];
    [a, b].forEach(function (x) { if (x && x !== "en" && r.indexOf(x + "en") < 0) r.push(x + "en", "en" + x); });
    return r;
  }

  async function register() {
    if (!reg) reg = await (await fetch(abs(SET + "/registry.json"))).json();
    return reg;
  }
  async function bestanden() {
    var r = await register(), lijst = [];
    paren(paar[0], paar[1]).forEach(function (p) {
      if (!r[p]) throw new Error("geen model " + p);
      Object.keys(r[p]).forEach(function (d) { lijst.push({ url: abs(r[p][d].name), size: r[p][d].size }); });
    });
    MOTOR.forEach(function (m) { lijst.push({ url: abs(m), size: 0 }); });
    lijst.push({ url: abs(SET + "/registry.json"), size: 0 });
    return lijst;
  }
  function totaal(lijst) { return lijst.reduce(function (s, f) { return s + f.size; }, 0) + MOTOR_MB * 1048576; }
  var controle = 0;
  async function controleer() {
    if (!paar || !aan(paar[0], paar[1])) return st;
    var mijn = ++controle;
    try {
      var c = await caches.open(CACHE), lijst = await bestanden(), mis = false;
      for (var i = 0; i < lijst.length; i++) if (!(await c.match(lijst[i].url))) { mis = true; break; }
      if (mijn !== controle) return st;
      st.totaal = totaal(lijst);
      if (st.status !== "bezig") { st.status = mis ? "geen" : "klaar"; st.klaar = mis ? 0 : st.totaal; }
    } catch (e) { if (mijn === controle && st.status !== "bezig") { st.status = "geen"; st.totaal = st.totaal || 0; } }
    meld();
    return st;
  }
  // De app geeft door welke talen nu gelden (gebruikerstaal en de taal die je leert)
  function zet(lang, doel) {
    if (paar && paar[0] === lang && paar[1] === doel) return;
    paar = [lang, doel];
    if (st.status !== "bezig") st.status = "onbekend";
    if (aan(lang, doel)) controleer(); else meld();
  }
  var downloadBezig = null;
  function download() {
    if (downloadBezig) return downloadBezig;
    downloadBezig = (async function () {
      st.status = "bezig"; st.fout = ""; st.klaar = 0; meld();
      try {
        var c = await caches.open(CACHE), lijst = await bestanden();
        st.totaal = totaal(lijst);
        for (var i = 0; i < lijst.length; i++) {
          var f = lijst[i];
          if (await c.match(f.url)) { st.klaar += f.size || 0; meld(); continue; }
          var r = await fetch(f.url, { cache: "no-store" });
          if (!r.ok) throw new Error(f.url.split("/").slice(-2).join("/") + " (" + r.status + ")");
          var stukken = [];
          if (r.body && r.body.getReader) {
            var lezer = r.body.getReader();
            for (;;) {
              var x = await lezer.read();
              if (x.done) break;
              stukken.push(x.value);
              if (f.size) { st.klaar += x.value.length; meld(); }
            }
          } else { var ab = await r.arrayBuffer(); stukken.push(new Uint8Array(ab)); if (f.size) st.klaar += ab.byteLength; }
          var type = /\.wasm$/.test(f.url) ? "application/wasm" : (r.headers.get("Content-Type") || "application/octet-stream");
          await c.put(f.url, new Response(new Blob(stukken), { headers: { "Content-Type": type } }));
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
  function kaal(s) { return String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-zß0-9 ]/g, "").replace(/\s+/g, " ").trim(); }
  function herstel(uit, bron, naar) {
    var s = String(uit || "").replace(/\s+/g, " ").trim();
    s = s.replace(/(^|[.!?…]\s+)(?:[-–—]\s*)+/g, "$1").replace(/^[?!]\s+/, "");
    var zs = zinnen(s), bz = zinnen(bron).length || 1, uitz = [];
    zs.forEach(function (z) { if (!uitz.length || kaal(uitz[uitz.length - 1]) !== kaal(z)) uitz.push(z); });
    // meer zinnen dan in de bron: de rest is meestal een herhaling in andere woorden ("Está lloviendo. Llueve.")
    if (uitz.length > bz) uitz = uitz.slice(0, bz);
    uitz = uitz.map(function (z) {
      if (naar === "es") {
        if (/\?$/.test(z) && z.indexOf("¿") < 0) z = "¿" + z;
        if (/!$/.test(z) && z.indexOf("¡") < 0) z = "¡" + z;
      }
      return z.replace(/^([¿¡«"“„]*\s?)(\S)/, function (m, q, c) { return q + c.toUpperCase(); });
    });
    s = uitz.join(" ");
    if (s && !/[.!?…»"”)]$/.test(s) && /[.!?…]$/.test(String(bron).trim())) s += String(bron).trim().slice(-1);
    return s;
  }

  // ---- aanspreekvorm: de omweg via het Engels kent geen verschil tussen jij, u en jullie
  // Geeft { soort: "jij" | "u" | "jullie" | "u/jullie", woord } of null.
  function woorden(s) { return " " + String(s).replace(/[¿¡.,;:!?"“”„«»()]|-(?=\S)/g, " ").replace(/\s+/g, " ").trim() + " "; }
  function zoek(t, re) { var m = t.match(re); return m ? m[1] : null; }
  function vorm(s, taal) {
    var t = woorden(s), l = t.toLowerCase(), w;
    if (taal === "nl") {
      if ((w = zoek(l, / (jullie) /))) return { soort: "jullie", woord: w };
      if ((w = zoek(l, / (u|uw) /))) return { soort: "u", woord: w };
      if ((w = zoek(l, / (jij|je|jou|jouw) /))) return { soort: "jij", woord: w };
    } else if (taal === "es") {
      if ((w = zoek(l, / (vosotros|vosotras|os|vuestro|vuestra|vuestros|vuestras|sois) /)) || (w = zoek(l, / (\S+[áé]is) /))) return { soort: "jullie", woord: w };
      if ((w = zoek(l, / (ustedes) /))) return { soort: "jullie", woord: w };
      if ((w = zoek(l, / (usted) /))) return { soort: "u", woord: w };
      if ((w = zoek(l, / (tú|tu|te|ti|contigo|tus|eres|estás|tienes|puedes|quieres|sabes|haces) /))) return { soort: "jij", woord: w };
    } else if (taal === "de") {
      if ((w = zoek(l, / (ihr|euch|euer|eure) /))) return { soort: "jullie", woord: w };
      // "Sie" met hoofdletter midden in de zin is de beleefde vorm
      if ((w = zoek(t.replace(/^ \S+/, " "), / (Sie|Ihnen|Ihr|Ihre) /))) return { soort: "u", woord: w };
      if ((w = zoek(l, / (du|dich|dir|dein|deine) /))) return { soort: "jij", woord: w };
      // "Sie" vooraan kan zij of u zijn: telt alleen als u
      if ((w = zoek(t, /^ (Sie|Ihnen) /))) return { soort: "u?", woord: w };
    } else if (taal === "fr") {
      if ((w = zoek(l, / (vous|votre|vos) /))) return { soort: "u/jullie", woord: w };
      if ((w = zoek(l, / (tu|te|toi|ton|ta|tes|t'\S+) /))) return { soort: "jij", woord: w };
    }
    return null;
  }
  function past(a, b) {
    if (!b) return a === "jij" || a === "u?";
    if (b === "u?") return a === "u";
    if (a === "u?") return b !== "jij";
    if (a === b) return true;
    if (a === "u/jullie") return b === "u" || b === "jullie";
    if (b === "u/jullie") return a === "u" || a === "jullie";
    return false;
  }
  // Het woord uit de bron als de vertaling die vorm (waarschijnlijk) kwijt is, anders null.
  function aanspreek(bron, uit, van, naar) {
    var vb = vorm(bron, van);
    if (!vb) return null;
    var vu = vorm(uit, naar);
    return past(vb.soort, vu && vu.soort) ? null : vb.woord;
  }

  var bezig = {}, wegNa = null, losWens = false;
  function klaarMet(k) {
    delete bezig[k]; if (Object.keys(bezig).length) return;
    var g = root.SP_GEHEUGEN; if (g) g.na();
    clearTimeout(wegNa);
    if (losWens) loslaten(); else if (g && g.iphone()) wegNa = setTimeout(loslaten, root.SP_ZUINIG ? 500 : 5000);
  }
  // De vertaler uit het werkgeheugen halen; bij de volgende zin laadt hij opnieuw uit de opslag van het toestel
  function loslaten() {
    if (root.SP_GEHEUGEN && !root.SP_GEHEUGEN.iphone()) return;
    clearTimeout(wegNa);
    if (Object.keys(bezig).length) { losWens = true; return; }
    losWens = false; var oud = vertaler; vertaler = null;
    if (oud) try { var p = oud.delete(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
  }
  // Klaar zodra er geen vertaling meer loopt (hooguit 15 s wachten)
  function rustig() {
    var t0 = Date.now();
    return new Promise(function (ok) { (function kijk() { if (!Object.keys(bezig).length || Date.now() - t0 > 15000) ok(); else setTimeout(kijk, 80); })(); });
  }
  function vertaal(tekst, van, naar) {
    tekst = String(tekst || "").trim();
    var k = sleutel(tekst, van, naar);
    if (geh[k]) return Promise.resolve(geh[k]);
    if (bezig[k]) return bezig[k];
    if (root.SP_GEHEUGEN) root.SP_GEHEUGEN.voor();
    bezig[k] = (async function () {
      var en = van === "en" ? tekst : await stap(van, "en", tekst);
      var ruw = naar === "en" ? en : await stap("en", naar, en);
      var res = { text: herstel(ruw, tekst, naar), viaEn: van !== "en" && naar !== "en", vorm: null };
      var vb = vorm(tekst, van);
      if (naar === "es" && root.SAMEN) res.text = root.SAMEN.netjes(res.text);
      if (naar === "es" && vb && (vb.soort === "u" || vb.soort === "u/jullie") && root.SAMEN) res.text = root.SAMEN.beleefd(res.text);
      res.vorm = aanspreek(tekst, res.text, van, naar);
      if (res.text) bewaar(k, res);
      return res;
    })();
    bezig[k].then(function () { klaarMet(k); }, function () { klaarMet(k); });
    return bezig[k];
  }
  function bekend(tekst, van, naar) { return geh[sleutel(String(tekst || "").trim(), van, naar)] || null; }

  root.BERG = {
    aan: aan, zet: zet, staat: function () { return st; }, controleer: controleer, download: download,
    vertaal: vertaal, loslaten: loslaten, rustig: rustig, geladen: function () { return !!vertaler; }, bekend: bekend, herstel: herstel, aanspreek: aanspreek, paren: paren,
    opWijziging: function (f) { luisteraars.push(f); },
    mb: function (n) { return Math.round((n || 0) / 1048576); }
  };
})(typeof window !== "undefined" ? window : globalThis);
