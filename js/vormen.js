// Onbekende woordvormen terugbrengen tot een woord uit de woordenlijst, zonder elke vorm op te slaan.
// - ES_LEMMA: Spaanse werkwoordsvorm -> infinitief, met de vormleer van de app achterstevoren (ZINC.esForm),
//   plus een kleine lijst onregelmatige vormen uit Wiktionary (ZIN_LEX_GROOT.ES_VORMEN).
// - SPLITS: Nederlandse of Duitse samenstelling -> bekende delen (het laatste deel is de kern).
// - LEMMA: vervoegd werkwoord of meervoud in de taal van de gebruiker -> grondvorm uit de woordenlijst.
// Elke functie geeft null als het niet zeker is; de app doet dan wat hij altijd deed.
var ES_LEMMA = (function () {
  var TIJDEN = ["pres", "pret", "imp"];
  function herken(vorm, bekend) {          // bekend(inf) -> true als de infinitief in de woordenlijst staat
    if (typeof ZINC === "undefined") return null;
    var C = ZINC, v = C.low(vorm), uit = [];
    var g = typeof ZIN_LEX_GROOT !== "undefined" && ZIN_LEX_GROOT.ES_VORMEN;
    if (g && Object.prototype.hasOwnProperty.call(g, v) && bekend(g[v])) return [{ v: g[v] }];
    for (var k = 1; k <= 6 && k < v.length - 1; k++) {
      var stam = v.slice(0, -k);
      ["ar", "er", "ir"].forEach(function (c) {
        var inf = C.stripAcc(stam) + c;
        if (!bekend(inf)) return;
        TIJDEN.forEach(function (t) {
          for (var p = 0; p < 6; p++) if (C.esForm(inf, t, p) === v) uit.push({ v: inf, tense: t, p: p });
        });
        if (C.esGer(inf) === v || C.esPP(inf) === v) uit.push({ v: inf });
      });
    }
    return uit.length ? uit : null;
  }
  return { herken: herken };
})();

var SPLITS = (function () {
  var VOEG = { nl: ["", "s", "en", "e"], de: ["", "s", "es", "n", "en", "e", "er"] };
  var MIN = 3;                                   // geen delen korter dan 3 letters
  var VOORV = { nl: { ver: 1, be: 1, ge: 1, ont: 1, her: 1, er: 1, mis: 1, on: 1 }, de: { ver: 1, be: 1, ge: 1, ent: 1, er: 1, zer: 1, emp: 1, miss: 1, un: 1 } };   // voorvoegsel, geen los woord
  function splits(woord, lang, bekend) {        // bekend(w) -> true als w in de woordenlijst staat
    if (!VOEG[lang]) return null;
    var w = String(woord).toLowerCase(), n = w.length, best = new Array(n + 1);
    best[0] = { delen: [] };
    for (var i = 0; i < n; i++) {
      if (!best[i]) continue;
      for (var j = i + MIN; j <= n; j++) {
        var stuk = w.slice(i, j), laatste = j === n;
        var opties = laatste ? [""] : VOEG[lang];
        for (var k = 0; k < opties.length; k++) {
          var v = opties[k];
          if (v && stuk.slice(-v.length) !== v) continue;
          var kern = v ? stuk.slice(0, -v.length) : stuk;
          if (kern.length < MIN || VOORV[lang][kern]) continue;
          if (!bekend(kern)) {                    // Duits laat soms een -e weg: Wochenend(e)ausflug
            if (lang === "de" && !laatste && !v && bekend(kern + "e")) kern += "e"; else continue;
          }
          var d = best[i].delen.concat([kern]);
          if (!best[j] || d.length < best[j].delen.length) best[j] = { delen: d };   // zo min mogelijk delen
        }
      }
    }
    var r = best[n];
    return r && r.delen.length > 1 ? r.delen : null;   // null: niet zeker te splitsen
  }
  return { splits: splits };
})();

var LEMMA = (function () {
  // Uitgangen per taal: [weg te halen, toe te voegen]. De eerste kandidaat die in de woordenlijst staat, wint.
  var REGELS = {
    nl: [["t", "en"], ["", "en"], ["dt", "den"], ["te", "en"], ["de", "en"], ["ten", "en"], ["den", "en"], ["s", ""], ["en", ""], ["'s", ""]],
    de: [["e", "en"], ["st", "en"], ["t", "en"], ["est", "en"], ["et", "en"], ["n", ""], ["en", ""], ["e", ""], ["er", ""], ["s", ""]],
    fr: [["e", "er"], ["es", "er"], ["ent", "er"], ["ons", "er"], ["ez", "er"], ["é", "er"], ["ée", "er"], ["és", "er"], ["ées", "er"], ["ais", "er"], ["ait", "er"], ["aient", "er"], ["s", ""], ["x", ""], ["is", "ir"], ["it", "ir"], ["issons", "ir"], ["issez", "ir"], ["issent", "ir"]],
    en: [["s", ""], ["es", ""], ["ies", "y"], ["ed", ""], ["d", ""], ["ied", "y"], ["ing", ""], ["ing", "e"]]
  };
  function dubbel(s) { return /([bdfgklmnprst])\1$/.test(s) ? s.slice(0, -1) : null; }   // (nl) zet -> zetten, (en) stopped -> stop
  function zoek(woord, lang, bekend) {
    var w = String(woord).toLowerCase(), r = REGELS[lang];
    if (!r) return null;
    // Nederlands en Duits voltooid deelwoord: ge...t / ge...d / ge...en
    if ((lang === "nl" || lang === "de") && /^ge.{3,}[tdn]$/.test(w)) {
      var kern = w.slice(2), c = [kern.replace(/[td]$/, "en"), kern.replace(/et$/, "en"), kern.replace(/t$/, "n"), kern];
      for (var i = 0; i < c.length; i++) if (c[i] !== w && bekend(c[i])) return c[i];
    }
    for (var k = 0; k < r.length; k++) {
      var weg = r[k][0], erbij = r[k][1];
      if (w.length - weg.length < 2 || (weg && w.slice(-weg.length) !== weg)) continue;
      var stam = weg ? w.slice(0, -weg.length) : w, kand = [stam + erbij];
      var d = dubbel(stam); if (d) kand.push(d + erbij);
      if (lang === "nl" && erbij === "en") {
        // klinker niet verdubbeld voor -en (loop -> lopen) en f/s -> v/z (leef -> leven, lees -> lezen)
        var basis = /([aeou])\1[^aeiou]$/.test(stam) ? stam.slice(0, -2) + stam.slice(-1) : stam;
        kand.push(basis + "en");
        if (/f$/.test(basis)) kand.push(basis.slice(0, -1) + "ven");
        if (/s$/.test(basis)) kand.push(basis.slice(0, -1) + "zen");
      }
      for (var j = 0; j < kand.length; j++) if (kand[j] !== w && bekend(kand[j])) return kand[j];
    }
    return null;
  }
  return { zoek: zoek };
})();
