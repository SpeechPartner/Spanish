  // ---- Ronde 13: in Gesprek kiest Whisper (iPhone) uit zinnen die de app kent ----
  // Eerst zoekt de app op klank de zinnen die het meest lijken op wat er verstaan is; daarna rekent hetzelfde spraakmodel uit
  // welke het best bij het geluid past. Duidelijk: die zin. Twijfel: "Bedoelde de ander…?". Anders blijft staan wat er verstaan is.
  // Grenzen geijkt op 60 opnames in vijf talen (28-12-2026), g = gemiddelde logkans per teken.
  var GKIES = { zeker: -1.65, zekerLaat: -1.4, voor: 0.6, onder: 0.75, vraag: -2.35, eerste: 10, meer: 24, traag: 4500, lijst: null };
  var GK_NEE = { es: /\b(no|nunca|nada|nadie|tampoco|sin)\b/, de: /\b(nicht|kein\w*|nie|nichts)\b/, fr: /\b(ne|n|pas|jamais|rien|sans)\b/, en: /\b(not|no|never|nothing|don t|can t|doesn t|didn t|isn t|won t)\b/, nl: /\b(niet|geen|nooit|niets|niks|zonder)\b/ };
  function gkKaal(s) { return ZIN_HERSTEL.sleutel(String(s).replace(/['’]/g, " ")); }
  // Alles wat een gesprekspartner in de app zegt: situatieboek, Per werkwoord en de hulp in Gesprek
  function gkLijst() {
    if (GKIES.lijst) return GKIES.lijst;
    var d = opdDoel(), al = {}, uit = [], kol = { de: 1, nl: 2, en: 3, fr: 4, es: 5 }[d], hk = ["es", "nl", "en", "de", "fr"].indexOf(d);
    function erbij(z) { var k; if (!z || /…|\b(Anna|Tom)\b/.test(z) || z.length > 90 || al[k = gkKaal(z)]) return; al[k] = 1; uit.push({ z: z, k: ZIN_HERSTEL.klank(z, d) }); }
    if (typeof SITUATIES !== "undefined") SITUATIES.forEach(function (s) { (s.r || []).forEach(function (b, i) { if (b[0] !== "a") return; erbij(b[kol]); ((s.v || {})[i] || []).forEach(function (v) { erbij(v[kol - 1]); }); }); });
    if (typeof WERKWOORDEN !== "undefined") WERKWOORDEN.forEach(function (w) { w.z.forEach(function (r) { if (r[0] === "a") erbij(r[kol]); }); });
    if (typeof GESPREKHULP !== "undefined" && GESPREKHULP.data) GESPREKHULP.data.forEach(function (x) { x.z.forEach(function (r) { erbij(r[hk]); }); });
    return GKIES.lijst = uit;
  }
  // Een zin die de ander in de app precies zo zegt, niet 'herstellen' naar een andere bekende zin ("Hast du Kinder?" werd "Hast du Hunger?")
  function gkBekend(t) { var k = gkKaal(t); if (!GKIES.set) { GKIES.set = {}; gkLijst().forEach(function (x) { GKIES.set[gkKaal(x.z)] = 1; }); } return GKIES.set[k] === 1; }
  // l: [{ z, g }], raw: g van wat er verstaan is. Uitkomst: { s: "zeker" | "vraag" | "niets", z, l }
  function gkOordeel(l, raw, t, grens) {
    var o = l.slice().sort(function (a, b) { return b.g - a.g; }), a = o[0], b = o[1] || { g: -9 }; if (!a) return { s: "niets" };
    var re = GK_NEE[opdDoel()], nee = re.test(gkKaal(a.z)) !== re.test(gkKaal(t));
    if (a.g >= grens && a.g - b.g >= GKIES.voor && a.g >= raw - GKIES.onder && !(nee && raw > -1.2) && !(raw > -0.45 && a.g < raw - 0.3)) return { s: "zeker", z: a.z };
    if (raw < -0.75 && a.g >= GKIES.vraag && a.g >= raw - 1.3) return { s: "vraag", l: o.filter(function (x) { return x.g >= a.g - 0.9 && x.g >= -2.8; }).slice(0, 3).map(function (x) { return x.z; }) };
    return { s: "niets" };
  }
  // Voor de microfoon (alleen wat de ander zegt): geeft de zin terug, of null (dan blijft de verstane tekst staan)
  function gesprekKies(audio, t, duur) {
    S.bedoel = null;
    var k = gkKaal(t), d = opdDoel(); if (!ZIN_HERSTEL || k.length < 2 || audio.length > 12 * 16000 || k.split(" ").length > 14 && !/(\b\S+\b)( \1){2}/.test(k)) return Promise.resolve(null);
    var l = gkLijst(), q = ZIN_HERSTEL.klank(t, d).slice(0, 80);
    var al = l.filter(function (x) { return gkKaal(x.z) === k; })[0]; if (al) return Promise.resolve(al.z);   // al goed verstaan
    var top = l.map(function (x) { return { z: x.z, s: ZIN_HERSTEL.gelijkenis(q, x.k) }; }).sort(function (a, b) { return b.s - a.s; }), traag = duur > GKIES.traag;
    var n1 = traag ? 5 : GKIES.eerste, ruw = String(t).slice(0, 120);
    function past(u, van) { return u.map(function (x, i) { return { z: top[van + i].z, g: x.g }; }); }
    return whKies(audio.slice(), [ruw].concat(top.slice(0, n1).map(function (x) { return x.z; }))).then(function (u) {
      var raw = u[0].g, a = past(u.slice(1), 0), r = gkOordeel(a, raw, t, GKIES.zeker);
      if (r.s === "zeker" || raw >= -0.9 || traag) return r;
      return whKies(audio.slice(), top.slice(n1, GKIES.meer).map(function (x) { return x.z; })).then(function (v) { return gkOordeel(a.concat(past(v, n1)), raw, t, GKIES.zekerLaat); }, function () { return r; });
    }).then(function (r) {
      whLog("bekende zinnen: " + r.s);
      if (r.s === "vraag") S.bedoel = { l: r.l, t: String(t).trim(), doel: micDoel, toon: WH.toon };
      return r.s === "zeker" ? r.z : null;
    });
  }
  // Kaart boven de invoer: wat bedoelde de ander?
  function gkKaart() {
    var b = S.bedoel; if (!b || S.listening) return null;
    var c = el("div", "card bedoel-kaart"); c.setAttribute("role", "group");
    c.appendChild(el("div", "sec-title", L(m("Bedoelde de ander…?", "Did the other person mean…?", "Meinte die andere Person…?", "L'autre personne voulait dire… ?"))));
    function neem(z) { S.bedoel = null; S.note = ""; micDoel = b.doel; WH.toon = b.toon; micResult(z); naarMic(); }
    var rij = el("div", "bedoel-rij");
    b.l.forEach(function (z) {
      var k = el("button", "snel bedoel-zin"), tr = ""; k.type = "button"; try { tr = gVertAnder(z).text || ""; } catch (e) {}
      k.appendChild(el("span", "snel-es", z)); if (tr) k.appendChild(el("span", "snel-tr", tr)); k.onclick = function () { neem(z); }; rij.appendChild(k);
    });
    c.appendChild(rij);
    var kn = el("div", "chips");
    kn.appendChild(btn(L(m("Nee, dit is gezegd:", "No, this was said:", "Nein, das wurde gesagt:", "Non, on a dit :")) + " " + b.t.slice(0, 60), "small bedoel-ruw", function () { neem(b.t); }));
    kn.appendChild(btn(L(m("Opnieuw inspreken", "Record again", "Neu aufnehmen", "Réenregistrer")), "small bedoel-weg", function () { S.bedoel = null; S.note = ""; render(); }));
    c.appendChild(kn); return c;
  }
  // Keuze van het spraakmodel bij Klaar voor offline: niet meer ongevraagd het kleine
  var WH_KEUS = [["tiny", 40, m("Snel, ongeveer 40 MB", "Fast, about 40 MB", "Schnell, etwa 40 MB", "Rapide, environ 40 Mo")], ["base", 80, m("Nauwkeuriger, ongeveer 80 MB. Langzamer en vraagt meer geheugen.", "More accurate, about 80 MB. Slower and needs more memory.", "Genauer, etwa 80 MB. Langsamer und braucht mehr Speicher.", "Plus précis, environ 80 Mo. Plus lent et demande plus de mémoire.")]];
  function whKeuzeRij(d, na) {
    var w = el("div", "wh-keuze"); w.setAttribute("role", "radiogroup"); w.setAttribute("aria-label", L(m("Spraakmodel", "Speech model", "Sprachmodell", "Modèle vocal")));
    WH_KEUS.forEach(function (x) {
      var l = el("label", "chk"), r = document.createElement("input"); r.type = "radio"; r.name = "whKeuze"; r.value = x[0]; r.checked = (d.model || "tiny") === x[0];
      r.onchange = function () { d.model = x[0]; d.mb = x[1]; na(); };
      l.appendChild(r); l.appendChild(el("span", "", " " + L(x[2]))); w.appendChild(l);
    });
    return w;
  }
  window.SP_KIES = { herstel: herstelZin, oordeel: gkOordeel, lijst: gkLijst, kies: gesprekKies, tolk: function () { S.gMode = "tolk"; go("gesprek"); }, offline: function () { return offlineBlok(function () {}); }, rapport: whReport };   // alleen voor de tests
