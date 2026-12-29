/* Zinnen ontleden en opnieuw opbouwen (ronde 17): scheidbare werkwoorden, voornaamwoorden, u/je, tijd, plaats en vaste uitdrukkingen.
   Werkt andersom dan een gewone vertaler: de app bouwt met een klein, nagekeken stelsel zelf zinnen in de brontaal en kijkt of er precies
   één betekenis is die de getypte zin oplevert. Dan bouwt hij diezelfde betekenis in de doeltaal. Past er iets niet, dan komt er niets uit. */
var ZINBOUW = (function () {
  "use strict";
  var DATA = @DATA@;
  var L5 = ["nl", "de", "en", "fr", "es"], V = {}, NW = [], TIJD = [], PLAATS = [], UUR = [], WAAR = [], VAST = [];
  function rij(t) { return t.split(";"); }
  function has(s, c) { return s.indexOf(c) >= 0; }
  // ---- woordenlijsten uitpakken ----
  DATA.ww.forEach(function (r) {
    var p = rij(r), v = { k: p[0], f: p[1] };
    L5.forEach(function (l, i) {
      var t = p[i + 2].split(" "), n = { nl: 5, de: 6, en: 3, fr: 3, es: 4 }[l], o = { a: t.slice(0, n) };
      t.slice(n).forEach(function (x) { var q = x.indexOf(":"); if (q > 0) o[x.slice(0, q)] = x.slice(q + 1).replace(/_/g, " "); else o["_" + x] = true; });
      v[l] = o;
    });
    V[v.k] = v;
  });
  DATA.naamw.forEach(function (r) {
    var p = rij(r), s = function (x) { var i = x.lastIndexOf(" "); return [x.slice(0, i).replace(/_/g, " "), x.slice(i + 1)]; };
    NW.push({ nl: s(p[0]), de: s(p[1]), en: [p[2].replace(/[+-]$/, ""), /[+]$/.test(p[2]) ? "p" : /-$/.test(p[2]) ? "u" : ""], fr: s(p[3]), es: s(p[4]), pers: p[5] === "P", mv: / m$/.test(p[0]) });
  });
  DATA.extra.forEach(function (r) { var p = rij(r), s = function (x) { var i = x.lastIndexOf(" "); return [x.slice(0, i).replace(/_/g, " "), x.slice(i + 1)]; }; NW.push({ nl: s(p[0]), de: s(p[1]), en: [p[2].replace(/[+-]$/, ""), /[+]$/.test(p[2]) ? "p" : /-$/.test(p[2]) ? "u" : ""], fr: s(p[3]), es: s(p[4]), pers: p[5] === "P", mv: / m$/.test(p[0]), x: true }); });
  DATA.tijd.forEach(function (r) { var p = rij(r); TIJD.push({ nl: p[0].split("|"), de: p[1].split("|"), en: p[2].split("|"), fr: p[3].split("|"), es: p[4].split("|"), s: p[5] }); });
  DATA.plaats.forEach(function (r) { var p = rij(r); PLAATS.push({ nl: p[0], de: p[1], en: p[2], fr: p[3], es: p[4] }); });
  DATA.waar.forEach(function (r) { var p = rij(r); WAAR.push({ nl: p[0], de: p[1], en: p[2], fr: p[3], es: p[4] }); });
  DATA.uur.forEach(function (r) { var p = rij(r); UUR.push(p); });
  DATA.vast.forEach(function (r) { var p = rij(r), o = {}; L5.forEach(function (l, i) { o[l] = p[i].split("|"); }); VAST.push(o); });
  UUR.forEach(function (p, i) {
    var n = String(i + 1);
    TIJD.push({ nl: ["om " + p[0] + " uur", "om " + n + " uur"], de: ["um " + (i ? p[1] : "ein") + " Uhr", "um " + n + " Uhr"], en: ["at " + p[2] + " o'clock", "at " + n + " o'clock", "at " + p[2], "at " + n], fr: i === 11 ? ["à midi", "à douze heures"] : ["à " + p[3] + " heure" + (i ? "s" : ""), "à " + n + " heure" + (i ? "s" : "")], es: ["a " + p[4], "a la" + (i ? "s " : " ") + n], s: "t", uur: true });
  });
  // ---- personen: 0 ik, 1 je, 2 u, 3 hij, 4 zij, 5 wij, 6 zij (meervoud) ----
  var P = {
    nl: { s: [["ik"], ["je", "jij"], ["u"], ["hij"], ["ze", "zij"], ["we", "wij"], ["ze", "zij"]], o: [["me", "mij"], ["je", "jou"], ["u"], ["hem"], ["haar"], ["ons"], ["ze", "hen", "hun"]] },
    de: { s: [["ich"], ["du"], ["Sie"], ["er"], ["sie"], ["wir"], ["sie"]], a: ["mich", "dich", "Sie", "ihn", "sie", "uns", "sie"], d: ["mir", "dir", "Ihnen", "ihm", "ihr", "uns", "ihnen"], r: ["mich", "dich", "sich", "sich", "sich", "uns", "sich"] },
    en: { s: [["I"], ["you"], ["you"], ["he"], ["she"], ["we"], ["they"]], o: ["me", "you", "you", "him", "her", "us", "them"] },
    fr: { s: [["je"], ["tu"], ["vous"], ["il"], ["elle"], ["nous", "on"], ["ils"]], a: ["me", "te", "vous", "le", "la", "nous", "les"], d: ["me", "te", "vous", "lui", "lui", "nous", "leur"], r: ["me", "te", "vous", "se", "se", "nous", "se"], t: ["moi", "toi", "vous", "lui", "elle", "nous", "eux"] },
    es: { a: ["me", "te", "le", "lo", "la", "nos", "los"], d: ["me", "te", "le", "le", "le", "nos", "les"], r: ["me", "te", "se", "se", "se", "nos", "se"], t: ["mí", "ti", "usted", "él", "ella", "nosotros", "ellos"] }
  };
  // voorwerp (lijdend): getal 0..6 = persoon, 7 = het/dat, 8 = ze (dingen), of { n: naamwoord, d: lidwoord }
  var LW = ["def", "een", "geen", "mijn", "je", "uw", "zijn", "haar", "ons", "deze", "-"];
  function klink(t) { return /^[aeiouyâàéèêîôûœh]/i.test(t) && !/^(huit|onze)/i.test(t); }
  function np(l, x, nv) {   // nv: naamval (Duits: n a d)
    var n = NW[x.n], w = n[l][0], g = n[l][1], d = x.d, mv = n.mv;
    if (l === "nl") {
      if (d === "-") return [w];
      if (d === "een") return [mv ? w : "een " + w];
      var de = g !== "h" || mv;
      return { def: [(de ? "de " : "het ") + w], geen: ["geen " + w], mijn: ["mijn " + w, "m'n " + w], je: ["je " + w, "jouw " + w], uw: ["uw " + w], zijn: ["zijn " + w], haar: ["haar " + w], ons: [(de ? "onze " : "ons ") + w], deze: [(de ? "deze " : "dit ") + w, (de ? "die " : "dat ") + w] }[d];
    }
    if (l === "de") {
      var i = "mfnp".indexOf(g), e = { n: ["", "e", "", "e"], a: ["en", "e", "", "e"], d: ["em", "er", "em", "en"] }[nv || "a"][i];
      if (nv === "d" && g === "p" && !/[ns]$/.test(w)) w += "n";
      if (d === "-" || (d === "een" && g === "p")) return [w];
      if (d === "def") return [{ n: ["der", "die", "das", "die"], a: ["den", "die", "das", "die"], d: ["dem", "der", "dem", "den"] }[nv || "a"][i] + " " + w];
      if (d === "deze") return [{ n: ["dieser", "diese", "dieses", "diese"], a: ["diesen", "diese", "dieses", "diese"], d: ["diesem", "dieser", "diesem", "diesen"] }[nv || "a"][i] + " " + w];
      var st = { een: "ein", geen: "kein", mijn: "mein", je: "dein", uw: "Ihr", zijn: "sein", haar: "ihr", ons: "unser" }[d];
      if (st === "unser" && e && e !== "em") return ["uns" + (e === "e" ? "ere" : e === "en" ? "eren" : "erer") + " " + w];
      return [st + e + " " + w];
    }
    if (l === "en") {
      if (d === "-" || (d === "een" && (mv || g))) return [w].concat(d === "een" ? ["some " + w] : []);
      if (d === "een") return [(/^[aeiou]/i.test(w) ? "an " : "a ") + w];
      if (d === "geen") return ["any " + w, "no " + w];
      if (d === "deze") return (mv || g === "p" ? ["these ", "those "] : ["this ", "that "]).map(function (q) { return q + w; });
      return [{ def: "the", mijn: "my", je: "your", uw: "your", zijn: "his", haar: "her", ons: "our" }[d] + " " + w];
    }
    if (l === "fr") {
      var p = g === "P" || g === "Q", f = g === "f", k = klink(w);
      if (d === "-" || (d === "een" && p)) return ["des " + w];
      if (d === "geen") return [(k ? "d'" : "de ") + w];
      if (d === "def") return [p ? "les " + w : k ? "l'" + w : (f ? "la " : "le ") + w];
      if (d === "een") return [(f ? "une " : "un ") + w];
      if (d === "deze") return [p ? "ces " + w : f ? "cette " + w : k ? "cet " + w : "ce " + w];
      if (d === "ons") return [(p ? "nos " : "notre ") + w];
      if (d === "uw") return [(p ? "vos " : "votre ") + w];
      var b = { mijn: "m", je: "t", zijn: "s", haar: "s" }[d];
      return [b + (p ? "es " : f && !k ? "a " : "on ") + w];
    }
    var q = "mfMF".indexOf(g);
    if (/^kind/.test(n.nl[0]) && /^(def|een|geen|deze|-)$/.test(d)) w = w.replace("hijo", "niño");   // "de kinderen" zijn niet per se je eigen kinderen
    if (d === "-" || (d === "een" && q > 1) || d === "geen") return [(d === "geen" && q < 2 && n.pers ? (q ? "ninguna " : "ningún ") : "") + w];
    if (d === "def") return [["el ", "la ", "los ", "las "][q] + w];
    if (d === "een") return [["un ", "una "][q] + w];
    if (d === "deze") return [["este ", "esta ", "estos ", "estas "][q] + w].concat([["ese ", "esa ", "esos ", "esas "][q] + w]);
    if (d === "ons") return [["nuestro ", "nuestra ", "nuestros ", "nuestras "][q] + w];
    return [{ mijn: "mi", je: "tu", uw: "su", zijn: "su", haar: "su" }[d] + (q > 1 ? "s " : " ") + w];
  }
  function isNp(x) { return x && typeof x === "object"; }
  function pers(M) { return isNp(M.s) ? (NW[M.s.n].mv ? 6 : 3) : M.s; }   // vorm van het werkwoord
  function mens(x) { return isNp(x) ? NW[x.n].pers : typeof x === "number" && x < 7; }
  function plak(a) { return a.filter(Boolean).join(" ").replace(/\s+/g, " "); }
  function maal(lijst, f) { var u = []; lijst.forEach(function (x) { u = u.concat(f(x)); }); return u; }
  var LEEG = [""];
  // hulpwerkwoorden: [ik, je, u, hij, wij] of voor es/fr de gewone rij
  var MOD = {
    nl: { kan: ["kan", "kan|kunt", "kunt|kan", "kan", "kunnen", "kun|kan"], mag: ["mag", "mag", "mag", "mag", "mogen", "mag"], moet: ["moet", "moet", "moet", "moet", "moeten", "moet"], wil: ["wil", "wilt|wil", "wilt|wil", "wil", "willen", "wil"], zou: ["zou|wil", "zou|wil|wilt", "zou|wil|wilt", "zou|wil", "zouden|willen", "zou|wil"], zal: ["zal", "zult|zal", "zult|zal", "zal", "zullen", "zul|zal"], ga: ["ga", "gaat", "gaat", "gaat", "gaan", "ga"] },
    de: { kan: ["kann", "kannst", "können", "kann", "können"], mag: ["darf", "darfst", "dürfen", "darf", "dürfen"], moet: ["muss", "musst", "müssen", "muss", "müssen"], wil: ["möchte|will", "möchtest|willst", "möchten|wollen", "möchte|will", "möchten|wollen"], zou: ["würde gern|möchte gern|würde", "würdest gern|möchtest gern", "würden gern|möchten gern", "würde gern|möchte gern", "würden gern|möchten gern"], zal: ["werde", "wirst", "werden", "wird", "werden"], ga: ["werde", "wirst", "werden", "wird", "werden"] },
    fr: { kan: ["peux", "peux", "pouvez", "peut", "pouvons", "peuvent"], mag: ["peux", "peux", "pouvez", "peut", "pouvons", "peuvent"], moet: ["dois", "dois", "devez", "doit", "devons", "doivent"], wil: ["voudrais|veux", "veux|voudrais", "voulez|voudriez", "veut|voudrait", "voulons|voudrions", "veulent"], zou: ["aimerais", "aimerais", "aimeriez", "aimerait", "aimerions", "aimeraient"], zal: ["vais", "vas", "allez", "va", "allons", "vont"], ga: ["vais", "vas", "allez", "va", "allons", "vont"] },
    es: { kan: ["puedo", "puedes", "puede", "podemos", "pueden"], mag: ["puedo", "puedes", "puede", "podemos", "pueden"], moet: ["tengo que", "tienes que", "tiene que", "tenemos que", "tienen que"], wil: ["quiero", "quieres", "quiere", "queremos", "quieren"], zou: ["quisiera|me gustaría", "te gustaría", "le gustaría", "nos gustaría", "les gustaría"], zal: ["voy a", "vas a", "va a", "vamos a", "van a"], ga: ["voy a", "vas a", "va a", "vamos a", "van a"] }
  };
  var WH = {
    nl: { waar: ["waar"], wanneer: ["wanneer"], laat: ["hoe laat"], waarom: ["waarom"] }, de: { waar: ["wo"], wanneer: ["wann"], laat: ["um wie viel Uhr", "wann genau"], waarom: ["warum"] },
    en: { waar: ["where"], wanneer: ["when"], laat: ["what time", "at what time"], waarom: ["why"] }, fr: { waar: ["où"], wanneer: ["quand"], laat: ["à quelle heure"], waarom: ["pourquoi"] }, es: { waar: ["dónde"], wanneer: ["cuándo"], laat: ["a qué hora"], waarom: ["por qué"] }
  };
  function alt(t) { return t.split("|"); }
  // elke functie geeft alle schrijfwijzen terug; de eerste is de nette
  var T = {};
  T.nl = function (M) {
    if (V[M.v].nl._b && M.t === "perf" && !M.uit && !M.ben) { var B = {}; Object.keys(M).forEach(function (k) { B[k] = M[k]; }); B.ben = true; var een = T.nl(B); B.ben = false; B.uit = true; return een.concat(T.nl(B)); }
    var v = V[M.v].nl, a = v.a, p = pers(M), W = V[M.v], S = isNp(M.s) ? np("nl", M.s) : P.nl.s[M.s], zien = v.v || "";
    if (a[0] === "-") return [];
    var fin = function (inv) {
      if (M.t === "perf") { if (a[3] === "-") return []; return v._z || (v._b && !M.uit && M.ben) ? [["ben"], ["bent"], ["bent"], ["is"], ["is"], ["zijn"], ["zijn"]][p].map(function (x) { return inv && p === 1 ? "ben" : x; }) : inv && p === 1 ? ["heb"] : [["heb"], ["hebt"], ["heeft", "hebt"], ["heeft"], ["heeft"], ["hebben"], ["hebben"]][p]; }
      if (M.t !== "pres") { var m = MOD.nl[M.t]; return alt(p === 1 && inv ? m[5] : m[[0, 1, 2, 3, 3, 4, 4][p]]); }
      if (p === 0 || (p === 1 && inv)) return [a[0]];
      if (p > 4) return [a[2]];
      if (p === 1) return [a[1]];
      return p === 2 && v.d ? [v.d, a[1]] : [v.d || a[1]];
    };
    var pre = a[4] === "-" ? "" : a[4], tail = v.t || "", inf = pre + a[2], eind = M.t === "pres" ? [plak([tail, pre, zien])] : M.t === "perf" ? [plak([tail, a[3]])] : [plak([tail, inf, zien])].concat(M.t === "zou" ? [plak([tail, "willen", inf, zien]), plak([tail, inf, zien, "willen"])] : []);
    if (M.t === "zou") eind = [eind[1], eind[0]].concat(eind.slice(2));
    if (M.t === "perf" && zien) eind = ["laten zien"];
    var prep = v.p, io = M.io == null ? LEEG : P.nl.o[M.io], doP = M.d == null ? LEEG : isNp(M.d) ? np("nl", M.d) : M.d === 7 ? ["het", "'t"] : M.d === 9 ? ["dit"] : M.d === 10 ? ["dat"] : M.d === 8 ? ["ze", "die", "deze"] : P.nl.o[M.d];
    if (prep && M.d != null) { if (M.d > 6) return []; doP = doP.map(function (x) { return prep + " " + x; }); }
    var ti = M.ti ? M.ti.nl : LEEG, ti2 = M.ti2 ? M.ti2.nl : LEEG, pl = M.pl ? M.pl.nl : "", neg = M.neg ? "niet" : "", al = M.al ? "al" : M.nog ? "nog niet" : "", gr = M.t === "zou" ? ["graag"] : LEEG, uit = [];
    var mid = [];
    gr.forEach(function (g) { io.forEach(function (i) { doP.forEach(function (d) { ti.forEach(function (t0) { ti2.forEach(function (t1) {
      var t = plak([t0, t1]), zw = M.d != null && !isNp(M.d) && !prep;
      if (zw) mid.push([d, i, g, t, al, pl, neg], [i, d, g, t, al, pl, neg], [d, i, t, g, al, pl, neg], [d, i, t, al, neg, pl, g], [d, i, g, pl, t, al, neg]);
      else if (prep) mid.push([i, g, t, al, neg, d, pl], [g, t, d, al, neg, pl], [d, t, al, neg, pl], [t, al, pl, neg, d], [d, neg, t, pl]);
      else mid.push([i, g, t, d, al, pl, neg], [i, d, g, t, al, pl, neg], [i, t, g, d, al, pl, neg], [i, g, t, al, d, pl, neg], [i, d, t, al, neg, pl, g], [i, g, d, pl, t, neg], [i, g, t, pl, d, neg], [i, t, pl, neg, d]);
    }); }); }); }); });
    mid = mid.map(plak).filter(function (x, i, l) { return l.indexOf(x) === i; });
    if (M.imp) { if (M.neg || M.t !== "pres") return []; return maal(mid, function (m) { return [plak([a[0], m, eind[0]])]; }); }
    S.forEach(function (s) { mid.forEach(function (m) { eind.forEach(function (e) {
      if (M.wh) WH.nl[M.wh].forEach(function (w) { fin(true).forEach(function (f) { uit.push(plak([w, f, s, m, e])); }); });
      else if (M.q) fin(true).forEach(function (f) { uit.push(plak([f, s, m, e])); });
      else fin(false).forEach(function (f) { uit.push(plak([s, f, m, e])); });
    }); }); });
    if (!M.q && !M.wh && M.ti) {   // "Morgen bel ik je op"
      var N = {}; Object.keys(M).forEach(function (k) { N[k] = M[k]; }); N.ti = M.ti2 || null; N.ti2 = null; N.q = true;
      if (!M.voor) { N.voor = true; T.nl(N).forEach(function (z) { M.ti.nl.forEach(function (t) { uit.push(t + " " + z); }); }); }
    }
    if (M.d > 8 && !M.q && !M.wh && !prep && !M.voor) { var Q = {}; Object.keys(M).forEach(function (k) { Q[k] = M[k]; }); Q.d = null; Q.q = true; Q.voor = true; T.nl(Q).forEach(function (z) { uit.push(doP[0] + " " + z); }); }
    // tijd of plaats helemaal achteraan: "Kunt u me ophalen bij het station", "Ik kom langs om drie uur"
    if ((M.ti || M.pl) && !M.uit && !M.voor && !M.na) {
      var tj = M.ti ? maal(M.ti.nl, function (x) { return M.ti2 ? maal(M.ti2.nl, function (y) { return [x + " " + y]; }) : [x]; }) : LEEG, kop = function (weg, staart) { var N2 = {}; Object.keys(M).forEach(function (k) { N2[k] = M[k]; }); N2.na = true; weg.forEach(function (k) { N2[k] = null; }); T.nl(N2).forEach(function (z) { staart.forEach(function (s) { uit.push(plak([z, s])); }); }); };
      if (M.ti) kop(["ti", "ti2"], tj); if (M.pl) kop(["pl"], [M.pl.nl]); if (M.ti && M.pl) { kop(["ti", "ti2", "pl"], tj.map(function (x) { return M.pl.nl + " " + x; })); kop(["ti", "ti2", "pl"], tj.map(function (x) { return x + " " + M.pl.nl; })); }
    }
    if (v._k && M.t === "perf" && M.d != null) uit = uit.concat((M.q ? ["ben", "ben", "bent", "is", "is", "zijn", "zijn"] : ["ben", "bent", "bent", "is", "is", "zijn", "zijn"]).slice(p, p + 1).reduce(function (u, f) { S.forEach(function (s) { mid.forEach(function (m) { u.push(M.q ? plak([f, s, m, "kwijt"]) : plak([s, f, m, "kwijt"])); }); }); return u; }, []));
    return uit;
  };
  function zonderHet(M, l) { if (!V[M.v][l]._o || !(M.d > 6)) return M; var N = {}; Object.keys(M).forEach(function (k) { N[k] = M[k]; }); N.d = null; return N; }
  T.de = function (M) {
    M = zonderHet(M, "de");
    var v = V[M.v].de, a = v.a, p = pers(M), S = isNp(M.s) ? np("de", M.s, "n") : P.de.s[M.s];
    if (a[0] === "-") return [];
    var ix = [0, 1, 3, 2, 2, 3, 3][p], aux = v._s ? ["bin", "bist", "sind", "ist", "ist", "sind", "sind"] : ["habe", "hast", "haben", "hat", "hat", "haben", "haben"];
    if (M.t === "perf" && a[4] === "-") return [];
    var fin = M.t === "pres" ? [a[ix]] : M.t === "perf" ? [aux[p]] : alt(MOD.de[M.t][[0, 1, 2, 3, 3, 4, 4][p]]);
    var pre = a[5] === "-" ? "" : a[5], tail = v.t || "", eind = plak([M.t === "pres" ? tail : tail, M.t === "pres" ? pre : M.t === "perf" ? a[4] : pre + a[3]]);
    var io = M.io == null ? "" : v._A ? P.de.a[M.io] : P.de.d[M.io], d = M.d == null ? LEEG : isNp(M.d) ? np("de", M.d, v._D ? "d" : "a") : M.d === 7 ? ["es"] : M.d > 8 ? ["das"] : M.d === 8 ? ["sie"] : [(v._D ? P.de.d : P.de.a)[M.d]];
    if (v.p && M.d != null) { if (M.d > 6) return []; d = d.map(function (x) { return v.p + " " + x; }); }
    if (v._A && M.d > 6 && M.io != null) d = LEEG;
    var refl = v._r ? P.de.r[p] : "", b = v.b || "", al = M.al ? "schon" : M.nog ? "noch nicht" : "", neg = M.neg ? "nicht" : "", pl = M.pl ? M.pl.de.split("|")[has(V[M.v].f, "V") ? 0 : M.pl.de.split("|").length - 1] : "", uit = [], mid = [];
    var ti = M.ti ? M.ti.de : LEEG, ti2 = M.ti2 ? M.ti2.de : LEEG;
    d.forEach(function (x) { ti.forEach(function (t0) { ti2.forEach(function (t1) {
      var t = plak([t0, t1]);
      if (v.p) mid.push([refl, b, t, al, neg, x, pl], [x, t, al, neg, pl]);
      else if (M.d != null && !isNp(M.d)) mid.push([refl, x, io, b, t, al, neg, pl], [refl, x, io, t, pl, al, neg], [io, x, t, al, neg, pl]);
      else mid.push([refl, io, b, t, x, al, neg, pl], [refl, io, x, t, al, neg, pl], [refl, io, t, al, x, neg, pl], [refl, io, t, pl, x, neg]);
    }); }); });
    mid = mid.map(plak).filter(function (x, i, l) { return l.indexOf(x) === i; });
    if (M.imp) {
      if (M.neg || M.t !== "pres") return [];
      var st = a[0].replace(/e$/, ""), du = /^(nimm|gib|hilf|sieh|empfiehl|vergiss|sprich)/.exec(a[1]); du = du ? du[0] : /(d|t|chn|ffn|gn)$/.test(st) ? a[0] : st;
      return mid.map(function (m) { return M.imp === 2 ? plak([a[3], "Sie", m, tail, pre]) : plak([du, m, tail, pre]); });
    }
    S.forEach(function (s) { mid.forEach(function (m) { fin.forEach(function (f0) {
      var g = / gern$/.test(f0), f = f0.replace(/ gern$/, ""), mm = function (z) { return g ? plak([z, "gern"]) : z; }, mg = m;
      if (g) { var w = plak([refl, M.d != null && !isNp(M.d) && !v.p ? d[0] : "", io]); mg = w && m.indexOf(w) === 0 ? plak([w, "gern", m.slice(w.length)]) : plak(["gern", m]); }
      if (M.wh) WH.de[M.wh].forEach(function (w) { uit.push(plak([w, f, s, mg, eind])); });
      else if (M.q) uit.push(plak([f, s, mg, eind]));
      else uit.push(plak([s, f, mg, eind]));
    }); }); });
    if (M.d > 8 && !M.q && !M.wh && !v.p && !M.voor) { var Q = {}; Object.keys(M).forEach(function (k) { Q[k] = M[k]; }); Q.d = null; Q.q = true; Q.voor = true; T.de(Q).forEach(function (z) { uit.push("das " + z); }); }
    if (!M.q && !M.wh && M.ti && !M.voor) { var N = {}; Object.keys(M).forEach(function (k) { N[k] = M[k]; }); N.ti = M.ti2 || null; N.ti2 = null; N.q = true; N.voor = true; T.de(N).forEach(function (z) { M.ti.de.forEach(function (t) { uit.push(t + " " + z); }); }); }
    return uit;
  };
  var DUB = ["let", "send", "give", "show", "bring", "lend", "tell", "ask"];
  function ing(b) { return b === "be" ? "being" : /ie$/.test(b) ? b.slice(0, -2) + "ying" : /e$/.test(b) && !/ee$/.test(b) ? b.slice(0, -1) + "ing" : /^(get|put|forget)$/.test(b) ? b + "ting" : b + "ing"; }
  function esS(b) { return /(s|sh|ch|x|o)$/.test(b) ? b + "es" : /[^aeiou]y$/.test(b) ? b.slice(0, -1) + "ies" : b + "s"; }
  T.en = function (M) {
    var W = V[M.v], v = (M.v === "zeggen" && M.io == null ? V.zeggen_zonder : W).en, b = v.a[0], p = pers(M), S = isNp(M.s) ? np("en", M.s) : P.en.s[M.s], der = p === 3 || p === 4, staat = has(W.f, "S"), be = b === "be";
    var o = M.d == null ? LEEG : isNp(M.d) ? np("en", M.d) : M.d === 7 ? ["it"] : M.d === 9 ? ["this"] : M.d === 10 ? ["that"] : M.d === 8 ? ["them"] : [P.en.o[M.d]], io = M.io == null ? "" : P.en.o[M.io], x = v.x || "", dub = has(DUB, b) && !x, voor = isNp(M.d) || M.d == null;
    if (isNp(M.d) && M.d.d === "geen") return [];
    var tail = (v.t || "").replace("{mij}", isNp(M.s) ? "him" : P.en.o[M.s]), obj = [];
    if (M.v === "meenemen" && M.d === 0) return [];
    o.forEach(function (q) {
      if (v._o && (M.d === 7 || M.d > 8) && io) { obj.push(io); if (q) obj.push(io + " " + q); return; }
      if (v.p) { obj.push(q ? v.p + " " + q : ""); return; }
      if (io && dub && (isNp(M.d) || M.d == null)) obj.push(plak([io, q]), plak([q, q ? "to" : "", io]));
      else if (io) obj.push(plak([q, x, v.vr || "to", io]), plak([x, q, v.vr || "to", io]), plak([io, x, q]), plak([io, q, x]));
      else if (x && isNp(M.d)) obj.push(plak([q, x]), plak([x, q])); else obj.push(plak([q, x]));
    });
    if (M.v === "meenemen") obj = obj.concat(obj);
    var ti = M.ti ? M.ti.en : LEEG, ti2 = M.ti2 ? M.ti2.en : LEEG, pl = M.pl ? M.pl.en : "", rest = [];
    obj.forEach(function (ob, oi) { ti.forEach(function (t0) { ti2.forEach(function (t1) { var tl = M.v === "meenemen" && oi >= obj.length / 2 ? "" : tail; rest.push([ob, tl, pl, t1, t0], [ob, tl, pl, t0, t1], [ob, tl, t0, t1, pl]); }); }); });
    rest = rest.map(plak).filter(function (z, i, l) { return l.indexOf(z) === i; });
    if (M.imp) return M.neg || M.t !== "pres" ? [] : rest.map(function (r) { return plak([b, r]); });
    var fut = M.ti && M.ti.s === "t" || M.ti2 && M.ti2.s === "t", ver = M.ti && M.ti.s === "v", gew = M.ti && M.ti.s === "g", kort = [["am", "'m"], ["are", "'re"], ["are", "'re"], ["is", "'s"], ["is", "'s"], ["are", "'re"], ["are", "'re"]][p], n = M.neg || M.nog, doe = der ? "does" : "do", vorm = [];
    // vorm: [hulpwerkwoord, rest van het gezegde] ; hulp "" = gewoon werkwoord
    var al = M.al ? "already " : "", yet = M.nog ? " yet" : "";
    if (M.t === "pres") {
      if (be) vorm = [[kort[0], ""]].concat(fut ? [["will", "be"]] : []); else if (isNp(M.s) || staat && !v._g || gew)  vorm = [["", b]].concat(fut ? [["will", b]] : []);
      else if (v._g) vorm = [[kort[0], ing(b)], ["", b], ["will", b]];
      else if (M.q && p === 0) vorm = [["do", b], ["will", b]];
      else vorm = [["will", b], [kort[0], ing(b)], [kort[0], "going to " + b], ["", b]];
      if (M.uit && !be && M.v === "vinden" && (n || M.wh)) vorm = [["can", b]].concat(vorm);
      else if (!be && !isNp(M.s) && M.wh === "waarom") vorm = [[n ? "" : kort[0], n ? b : ing(b)]].concat(vorm);
      else if (!be && M.wh && has(W.f, "N")) vorm = [["", b], [kort[0], ing(b)]].concat(vorm);
      else if (v._g && (fut || M.even)) vorm = [["will", b]].concat(vorm);
    } else if (M.t === "perf") vorm = M.al || M.nog || !ver && (M.neg && M.v !== "zeggen" || M.v === "verliezen" || isNp(M.s)) ? [[der ? "has" : "have", v.a[2]], ["did", b]] : [["did", b], [der ? "has" : "have", v.a[2]]];
    else vorm = { kan: [["can", b], ["could", b]], mag: [["can", b], ["may", b]], moet: [["", "have to " + b], ["", "need to " + b], ["must", b]], wil: [["", "want to " + b]], zou: [["would", "like to " + b]], zal: [["will", b], [kort[0], "going to " + b]], ga: [[kort[0], "going to " + b], ["will", b]] }[M.t];
    if (M.t === "moet" && n) vorm = [["", "have to " + b]];
    if (M.t === "perf" && be) return [];
    var NT = { will: "won't", can: "can't", could: "couldn't", would: "wouldn't", have: "haven't", has: "hasn't", did: "didn't", do: "don't", does: "doesn't", is: "isn't", are: "aren't", am: "'m not", must: "mustn't", may: "may not" }, KT = { will: "'ll", would: "'d", have: "'ve", has: "'s", am: "'m", are: "'re", is: "'s" }, uit = [];
    S.forEach(function (s) { rest.forEach(function (r) { vorm.forEach(function (f) {
      var h = f[0], g = f[1], w = M.wh ? WH.en[M.wh] : null;
      if (h === "did" && !n && !M.q && !w) { uit.push(plak([s, al, v.a[1], r])); return; }
      if (w || M.q) { h = h || doe; (w || LEEG).forEach(function (q) { uit.push(plak([q, n && h !== "am" ? NT[h] : h, s, al, g, r]) + yet); if (n) uit.push(plak([q, h, s, "not", g, r]) + yet); }); return; }
      if (n) { h = h || doe; uit.push(h === "am" ? plak([s + "'m not", g, r]) + yet : plak([s, NT[h], g, r]) + yet, plak([s, h, "not", g, r]) + yet); if (h === "are" || h === "is") uit.push(s + KT[h] + " not " + plak([g, r]) + yet); return; }
      if (!h) { uit.push(plak([s, der ? g.replace(/^\S+/, function (q) { return q === "have" ? "has" : esS(q); }) : g, r])); return; }
      if (KT[h] && !isNp(M.s)) uit.push(plak([s + KT[h], al, g, r])); uit.push(plak([s, h, al, g, r]));
    }); }); });
    if (M.ti && !M.q && !M.wh && !M.voor) { var N = {}; Object.keys(M).forEach(function (k) { N[k] = M[k]; }); N.ti = M.ti2 || null; N.ti2 = null; N.voor = true; T.en(N).forEach(function (z) { M.ti.en.forEach(function (t) { uit.push(t + " " + z); }); }); }
    return uit;
  };
  function frVorm(v, i) { var inf = v.a[0]; if (v.a[2] !== "=") return v.a[2].split(",")[i]; var s = inf.slice(0, -2); return s + ["e", "es", "e", "ons", "ez", "ent"][i]; }
  function frPlak(t) { return t.replace(/\b(je|me|te|le|la|se|ne|de|que) (?=[aeiouyâàéèêîôûœh])(?!(huit|onze)\b)/gi, function (m, w) { return w.slice(0, -1) + "'"; }); }
  T.fr = function (M) {
    M = zonderHet(M, "fr");
    var W = V[M.v], v = W.fr, p = pers(M);
    if (v.P && mens(M.d)) v = V[v.P.replace(/ /g, "_")].fr;
    if (v._M) {   // missen: "Tu me manques"
      if (M.d == null || M.d === 7 || M.t !== "pres" || M.q || M.wh || isNp(M.s) || M.imp || M.ti) return [];
      var ds = M.d === 8 ? 6 : M.d, ms = isNp(M.d) ? np("fr", M.d)[0] : P.fr.s[ds][0], mi = isNp(M.d) ? (NW[M.d.n].mv ? 5 : 2) : [0, 1, 4, 2, 2, 3, 5][ds];
      return [frPlak(plak([ms, M.neg ? "ne" : "", P.fr.d[M.s], frVorm(v, mi), M.neg ? "pas" : ""]))];
    }
    var ix = [0, 1, 4, 2, 2, 3, 5][p], S = isNp(M.s) ? np("fr", M.s) : P.fr.s[M.s], mi2 = [0, 1, 2, 3, 3, 4, 5][p];
    var clA = "", clD = "", d = LEEG, vr = isNp(M.s) ? NW[M.s.n].fr[1] : "";
    var refl = v._r ? P.fr.r[p] : "";
    if (M.io != null) { if (v._A) clA = P.fr.a[M.io]; else clD = P.fr.d[M.io]; }
    if (M.d != null) {
      if (v.b) { if (!isNp(M.d) || M.d.d === "geen") return []; d = np("fr", M.d.d === "-" ? { n: M.d.n, d: "geen" } : M.d).map(function (x) { return /^d[e']/.test(x) ? x : /^le /.test(x) ? x.replace(/^le /, "du ") : /^les /.test(x) ? x.replace(/^les /, "des ") : "de " + x; }); }
      else if (isNp(M.d)) { d = np("fr", M.d); if (v._I) d = d.map(function (x) { return v.t + " " + ("à " + x).replace(/^à le /, "au ").replace(/^à les /, "aux "); }); }
      else if (v._I) { if (M.d > 6) return []; clD = P.fr.d[M.d]; }
      else if (M.d > 8) d = ["ça", "cela", "ceci"];
      else clA = M.d === 7 ? "le" : M.d === 8 ? "les" : P.fr.a[M.d];
    }
    var cl = clD === "lui" || clD === "leur" ? plak([clA, clD]) : plak([clD, clA]); cl = plak([refl, cl]);
    if (isNp(M.d) && M.d.d === "een" && (M.neg || M.nog) && !v.b) d = np("fr", { n: M.d.n, d: "geen" });
    var geen = isNp(M.d) && M.d.d === "geen", neg = M.neg || M.nog || geen, pas = M.nog ? "pas encore" : M.neg || geen ? "pas" : "", ne = neg ? "ne" : "", inf = v.a[0], tail = v._I && isNp(M.d) ? "" : (v.t || ""), ster = /\*$/.test(tail);
    if (ster) tail = tail.slice(0, -1) + (p === 4 ? "e" : "") + (p === 5 || p === 6 ? "s" : "");
    var mv = p === 5 || p === 6, kern = [], b = v.b || "", al = M.al ? "déjà" : "";
    if (M.t === "pres") kern = v._h ? [plak([ne, ["viens", "viens", "venez", "vient", "vient", "venons", "viennent"][p], pas, cl, inf])] : [plak([ne, cl, frVorm(v, ix), pas, b])];
    else if (M.t === "perf") {
      if (v.a[1] === "-") return [];
      var et = v._e || v._r || v._h, aux = et ? ["suis", "es", "êtes", "est", "est", "sommes", "sont"][p] : ["ai", "as", "avez", "a", "a", "avons", "ont"][p], pp = v._h ? "venu" : v.a[1];
      if (et && !(v._r && v.a[0] === "enregistrer" && 0)) pp += (p === 4 || (isNp(M.s) && /^(f|Q)$/.test(vr)) ? "e" : "") + (mv ? "s" : "");
      if (!et && clA && M.d === 8) pp += /s$/.test(pp) ? "" : "s"; if (!et && clA === "la") pp += "e"; if (!et && clA === "les" && M.d === 6) pp += /s$/.test(pp) ? "" : "s"; if (!et && clA === "nous") pp += /s$/.test(pp) ? "" : "s";
      kern = [v._h ? plak([ne, aux, pas, al, pp, cl, inf]) : plak([ne, cl, aux, pas, al, pp])];
    } else kern = alt(MOD.fr[M.t][mi2]).map(function (h) { return plak([ne, h, pas, v._h ? "venir" : "", cl, inf, b]); });
    var ti = M.ti ? M.ti.fr : LEEG, ti2 = M.ti2 ? M.ti2.fr : LEEG, pl = M.pl ? M.pl.fr : "", uit = [], rest = [];
    d.forEach(function (x) { ti.forEach(function (t0) { ti2.forEach(function (t1) { rest.push(plak([x, tail, pl, t0, t1]), plak([x, tail, t0, t1, pl]), plak([x, tail, pl, t1, t0])); }); }); });
    if (M.imp) {
      if (neg || M.t !== "pres" || v._h && 0) return [];
      var i2 = M.imp === 2 ? 4 : 1, f0 = v._h ? (i2 === 4 ? "venez" : "viens") : frVorm(v, i2); if (i2 === 1 && /(er|frir|vrir)$/.test(inf) && !v._h) f0 = f0.replace(/s$/, "");
      if (v._h) return rest.map(function (r) { return frPlak(plak([f0, cl, inf, r])); });
      var pr = v._r ? (i2 === 4 ? "vous" : "toi") : "", tn = function (w) { return w === "me" ? "moi" : w === "te" ? "toi" : w; }, c2 = [pr, clA ? tn(clA) : "", clD ? tn(clD) : ""].filter(Boolean).join("-");
      return rest.map(function (r) { return frPlak(plak([f0 + (c2 ? "-" + c2 : ""), r])); });
    }
    S.forEach(function (s) { kern.forEach(function (k) { rest.forEach(function (r) {
      var z = plak([s, k, r]);
      if (M.wh) WH.fr[M.wh].forEach(function (w) { if (isNp(M.s) && M.t === "pres" && !neg && !r) uit.unshift(plak([w, k, s])); uit.push(plak([w, /^il|^elle/.test(s) ? "est-ce qu'" + z : "est-ce que " + z]), plak([w, z]), plak([z, w])); });
      else if (M.q) { uit.push(/^(il|elle)/.test(s) ? "est-ce qu'" + z : "est-ce que " + z, z); if (!isNp(M.s) && !neg && M.t !== "pres" && M.t !== "perf" && p > 0) uit.push(z.replace(new RegExp("^" + s + " (\\S+)"), "$1-" + s)); }
      else uit.push(z);
    }); }); });
    if (M.ti && !M.q && !M.wh && !M.voor) { var N = {}; Object.keys(M).forEach(function (k) { N[k] = M[k]; }); N.ti = M.ti2 || null; N.ti2 = null; N.voor = true; T.fr(N).forEach(function (z) { M.ti.fr.forEach(function (t) { uit.push(t + " " + z); }); }); }
    return uit.map(frPlak);
  };
  function esPres(v) { if (v.a[2] !== "=") return v.a[2].split(","); var s = v.a[0].slice(0, -2), e = v.a[0].slice(-2); return (e === "ar" ? ["o", "as", "a", "amos", "an"] : e === "er" ? ["o", "es", "e", "emos", "en"] : ["o", "es", "e", "imos", "en"]).map(function (x) { return s + x; }); }
  function esPret(v) { if (v.a[3] !== "=") return v.a[3].split(","); var s = v.a[0].slice(0, -2), e = v.a[0].slice(-2); return (e === "ar" ? ["é", "aste", "ó", "amos", "aron"] : ["í", "iste", "ió", "imos", "ieron"]).map(function (x) { return s + x; }); }
  var ACC = { a: "á", e: "é", i: "í", o: "ó", u: "ú" };
  function esAcc(w, n) {   // klemtoon van het werkwoord bewaren als er voornaamwoorden aan vast komen (n stuks)
    if (/[áéíóú]/.test(w)) return w;
    var g = [], re = /[aeiou]+/g, m, x = w.replace(/qu(?=[ei])/g, "q_").replace(/gu(?=[ei])/g, "g_"); while ((m = re.exec(x))) g.push([m.index, m[0]]);
    var i = g.length === 1 || /[rdlz]$/.test(w) ? g.length - 1 : g.length - 2;
    if (g.length - 1 - i + n < 2) return w;
    var q = g[i], j = q[1].search(/[aeo]/); if (j < 0) j = q[1].length - 1; j += q[0];
    return w.slice(0, j) + ACC[w[j]] + w.slice(j + 1);
  }
  T.es = function (M) {
    M = zonderHet(M, "es");
    var W = V[M.v], v = (M.v === "meenemen" && M.t === "perf" ? V.meebrengen : W).es, p = pers(M), ix = [0, 1, 2, 2, 2, 3, 4][p], inf = v.a[0], cA = "", cD = "", d = LEEG, r = v._r ? P.es.r[p] : "";
    if (M.io != null) cD = P.es.d[M.io];
    if (M.d != null) {
      if (isNp(M.d) && has(W.f, "K") && /^(mijn|je|uw|zijn|haar|ons)$/.test(M.d.d) && ["mijn", "je", "uw", "zijn", "haar", "ons"][M.s] !== M.d.d && !(M.imp && /^(je|uw)$/.test(M.d.d))) return [];
      if (isNp(M.d) && v._I) { cD = NW[M.d.n].mv ? "les" : "le"; }
      if (isNp(M.d)) { var x = has(W.f, "K") && /^(mijn|je|uw|zijn|haar|ons)$/.test(M.d.d) ? { n: M.d.n, d: "def" } : M.d; d = np("es", x).map(function (z) { return v.p ? v.p + " " + z : mens(M.d) && M.d.d !== "een" && M.d.d !== "-" && !(M.d.d === "geen") ? ("a " + z).replace(/^a el /, "al ") : z; }); }
      else if (v.p) { if (M.d > 6) return []; d = [v.p + " " + P.es.t[M.d]]; }
      else if (v._I) cD = M.d > 6 ? "le" : P.es.d[M.d];
      else if (M.d > 8) d = M.d === 9 ? ["esto"] : ["eso"];
      else cA = M.d === 7 ? "lo" : M.d === 8 ? "los" : P.es.a[M.d];
    }
    if (cA && /^les?$/.test(cD)) cD = "se";
    if (r && (cD || /^(me|te|nos|le)$/.test(cA)) && M.v !== "meenemen") return [];
    if (r && M.v === "meenemen" && /^(me|te|nos|le)$/.test(cA)) r = "";
    var cl = [r, cD, cA].filter(Boolean), los = cl.join(" "), vast = function (w) { return cl.length ? esAcc(w, cl.length) + cl.join("") : w; };
    var geen = isNp(M.d) && M.d.d === "geen", no = M.neg || geen ? "no" : M.nog ? "todavía no" : M.al ? "ya" : "", tail = v.t || "", kern = [];
    var ver = M.ti && M.ti.s === "v" && !/^esta /.test(M.ti.es[0]);
    if (M.t === "pres") kern = [plak([no, los, esPres(v)[ix]])];
    else if (M.t === "perf") { var a = ["he", "has", "ha", "hemos", "han"][ix], c = plak([no, los, a, v.a[1]]), e = plak([no, los, esPret(v)[ix]]); kern = ver ? [e, c] : [c, e]; }
    else kern = maal(alt(MOD.es[M.t][ix]), function (h) { return [plak([no, h, vast(inf)])].concat(cl.length && !/gustaría/.test(h) ? [plak([no, los, h, inf])] : []); });
    var ti = M.ti ? M.ti.es : LEEG, ti2 = M.ti2 ? M.ti2.es : LEEG, pl = M.pl ? M.pl.es : "", rest = [], uit = [];
    d.forEach(function (q) { ti.forEach(function (t0) { ti2.forEach(function (t1) { rest.push(plak([tail && /^(missen|terugbellen)$/.test(M.v) ? tail : q, tail && /^(missen|terugbellen)$/.test(M.v) ? q : tail, pl, t0, t1]), plak([q, tail, t0, t1, pl]), plak([q, tail, pl, t1, t0])); }); }); });
    if (M.imp) {
      if (no || M.t !== "pres" || M.d === 1 || M.d === 2) return [];
      var pr = esPres(v), IR = { decir: "di", hacer: "haz", poner: "pon", salir: "sal", tener: "ten", venir: "ven", ir: "ve" }, ar = /ar$/.test(inf), w = M.imp === 2 ? (inf === "ir" ? "vaya" : inf === "dar" ? "dé" : pr[0].replace(/o$/, ar ? "é" : "a").replace(/cé$/, "qué").replace(/gé$/, "gué").replace(/zé$/, "cé").replace(/é$/, "e")) : IR[inf] || pr[2];
      if (inf === "dar" && M.imp === 2) w = cl.length ? "de" : "dé";
      if (r) cl[0] = M.imp === 2 ? "se" : "te";
      return rest.map(function (q) { return plak([vast(w), q]); });
    }
    var S = isNp(M.s) ? np("es", M.s)[0] : "", SV = S ? [S] : [""].concat([["yo"], ["tú"], ["usted"], ["él"], ["ella"], ["nosotros", "nosotras"], ["ellos", "ellas"]][p]);
    SV.forEach(function (s) { kern.forEach(function (k) { rest.forEach(function (q) {
      if (M.wh) WH.es[M.wh].forEach(function (w) { uit.push(plak([w, k, s, q])); }); else if (M.q) uit.push(plak([k, s, q])); else uit.push(plak([s, k, q]));
    }); }); });
    if (M.ti && !M.q && !M.wh && !M.voor) { var N = {}; Object.keys(M).forEach(function (h) { N[h] = M[h]; }); N.ti = M.ti2 || null; N.ti2 = null; N.voor = true; if (ver && M.t === "perf") N.ti = M.ti2; T.es(N).forEach(function (z) { M.ti.es.forEach(function (t) { uit.push(t + " " + z); }); }); }
    return uit;
  };
  // ---- vergelijken ----
  function kaal(t) { return String(t).toLowerCase().replace(/[’`´]/g, "'").replace(/[¿¡?!.,;:"“”«»…]/g, " ").replace(/\s+/g, " ").trim(); }
  var WEG = { nl: /\b(even|eventjes|nog even|maar even|eens|een keer|hoor)\b/g, de: /\b(mal|kurz|bitte)\b/g, en: /\b(please|just(?! (arrived|called|sent|left|come|been)))\b/g, fr: /\b(juste)\b/g, es: /\b(solo)\b/g };
  var PLS = { nl: [/,?\s*\b(alsjeblieft|alstublieft|aub|a\.u\.b\.|svp)\b/i, ", alsjeblieft", ", alstublieft"], de: [/,?\s*\bbitte\b/i, ", bitte", ", bitte"], en: [/,?\s*\bplease\b/i, ", please", ", please"], fr: [/,?\s*\b(s'il (te|vous) pla[iî]t|svp)\b/i, ", s'il te plaît", ", s'il vous plaît"], es: [/,?\s*\bpor favor\b/i, ", por favor", ", por favor"] };
  var BEGIN = [["ja", "ja", "yes", "oui", "sí"], ["nee", "nein", "no", "non", "no"], ["sorry", "Entschuldigung", "sorry", "désolé", "perdón"], ["oké", "okay", "okay", "d'accord", "vale"], ["ok", "okay", "ok", "d'accord", "vale"], ["hallo", "hallo", "hello", "bonjour", "hola"], ["goed", "gut", "good", "bien", "bien"], ["en", "und", "and", "et", "y"], ["maar", "aber", "but", "mais", "pero"], ["bedankt", "danke", "thank you", "merci", "gracias"]];
  function heeft(z, w) { return (" " + z + " ").indexOf(" " + w + " ") >= 0; }
  function net(t, l, q, pls) {
    t = t.replace(/^\s+|\s+$/g, "") + (pls || "");
    if (l === "es") { t = t.replace(/\ba el\b/g, "al").replace(/\bde el\b/g, "del"); return q ? "¿" + t.charAt(0).toUpperCase() + t.slice(1) + "?" : t.charAt(0).toUpperCase() + t.slice(1) + "."; }
    return t.charAt(0).toUpperCase() + t.slice(1) + (q ? (l === "fr" ? " ?" : "?") : ".");
  }
  var vastIx = {};
  function vast(z, van, naar) {
    if (!vastIx[van]) { var o = vastIx[van] = Object.create(null); VAST.forEach(function (r) { r[van].forEach(function (t) { var k = kaal(t); if (!o[k]) o[k] = r; }); }); }
    var r = vastIx[van][z]; return r ? r[naar][0] : null;
  }
  // "Weet u waar het station is?"
  var VR = [
    { nl: ["weet u waar {} is", "kunt u me zeggen waar {} is", "kunt u mij zeggen waar {} is", "kunt u me vertellen waar {} is", "kunt u mij vertellen waar {} is"], de: ["wissen Sie, wo {} ist", "können Sie mir sagen, wo {} ist"], en: ["do you know where {} is", "can you tell me where {} is"], fr: ["vous savez où est {}", "savez-vous où est {}", "pouvez-vous me dire où est {}", "est-ce que vous savez où est {}"], es: ["sabe dónde está {}", "me puede decir dónde está {}", "puede decirme dónde está {}"], q: 1 },
    { nl: ["weet je waar {} is", "weet jij waar {} is", "kun je me zeggen waar {} is", "kun je me vertellen waar {} is"], de: ["weißt du, wo {} ist", "kannst du mir sagen, wo {} ist"], en: ["do you know where {} is"], fr: ["tu sais où est {}", "est-ce que tu sais où est {}"], es: ["sabes dónde está {}", "me puedes decir dónde está {}"], q: 1 },
    { nl: ["ik weet niet waar {} is"], de: ["ich weiß nicht, wo {} ist"], en: ["i don't know where {} is"], fr: ["je ne sais pas où est {}"], es: ["no sé dónde está {}"], q: 0 }
  ];
  function waarVraag(z, van, naar) {
    for (var i = 0; i < VR.length; i++) for (var j = 0; j < VR[i][van].length; j++) for (var k = 0; k < WAAR.length; k++)
      if (kaal(VR[i][van][j].replace("{}", WAAR[k][van])) === z) { var w = WAAR[k][naar], t = VR[i][naar][0].replace("{}", w); if (naar === "fr" && /^les /.test(w)) t = t.replace("où est", "où sont"); if (naar === "en") t = t.replace(/^i /, "I "); return net(t, naar, VR[i].q); }
    return null;
  }
  // Welke dingen bij een werkwoord passen: je doet een lamp aan (encender), maar een jas ook (ponerse)
  var KLEED = "jas trui broek schoenen jurk kleren", TOESTEL = "licht tv verwarming airco telefoon wifi muziek", DICHT = "deur raam koffer koffers tas brief pakje pakket boek fles auto winkel verwarming", ZAAK = "winkel apotheek supermarkt museum bank deur raam";
  var PAST = { aandoen: TOESTEL, aanzetten: TOESTEL, uitdoen: TOESTEL, uitzetten: TOESTEL, aandoen_k: KLEED, uitdoen_k: KLEED, aantrekken: KLEED, uittrekken: KLEED, passen: KLEED, opendoen: DICHT, openmaken: DICHT, openzetten: "deur raam", dichtdoen: DICHT, dichtmaken: DICHT, opengaan: ZAAK, dichtgaan: ZAAK,
    opladen: "telefoon auto fiets", afzeggen: "afspraak vlucht", invullen: "formulier formulieren adres nummer wachtwoord woord document documenten", huren: "auto fiets kamer tv", wassen: KLEED + " auto handen", innemen: "medicijn medicijnen", verzetten: "afspraak vlucht", inpakken: "koffer koffers tas kleren boek boeken pakje", uitprinten: "foto foto's brief kaartje document documenten formulier formulieren rekening contract", oppassen: "kinderen kind hond kat dochter zoon", missen_trein: "trein bus vlucht",
    aansluiten: "wifi telefoon tv verwarming airco", reserveren: "kamer tafel auto fiets kaartje vlucht", opruimen: "kamer auto tas kleren", schoonmaken: "kamer auto raam schoenen tas fiets tafel", vertellen: "vraag bericht", zeggen: "woord zin adres nummer", vragen: "adres nummer rekening", doorgeven: "adres nummer bericht vraag foto foto's", uitleggen: "formulier contract brief zin woord vraag document documenten rekening bericht", begrijpen: "zin woord vraag contract brief formulier document bericht rekening adres", voorstellen: "moeder vader zus broer dochter zoon vriend vriendin familie kinderen", missen: "moeder vader zus broer dochter zoon vriend vriendin familie kinderen kind hond kat",
    bellen: "@", opbellen: "@", terugbellen: "@", wekken: "@", lezen: "formulier formulieren brief boek boeken bericht document documenten contract", betalen: "rekening kaartje kamer", uitnodigen: "@", helpen: "@", vertrouwen: "@" };
  function past(ww, x) { var p = PAST[ww], w = NW[x.n].nl[0]; if (!p) return true; return p === "@" ? NW[x.n].pers && !/^(hond|kat)$/.test(w) : p.split(" ").indexOf(w) >= 0; }
  var MENSWW = /^(bellen|opbellen|terugbellen|helpen|kennen|vertrouwen|uitnodigen|wachten_op|oppassen|missen|begrijpen|wekken)$/;
@PLEK@
  // alle betekenissen die kunnen passen, beperkt tot wat er aan woorden in de zin staat
  function zoek(z, van, vraag, imp) {
    var i, tij = [], W = z.split(" "), rest = z;
    var tk = TIJD.map(function (t) { var b = ""; t[van].forEach(function (x) { var k = kaal(x); if (k.length > b.length && heeft(z, k)) b = k; }); return [b, t]; }).filter(function (x) { return x[0]; }).sort(function (a, b) { return b[0].length - a[0].length; });
    tk.forEach(function (x) { if (heeft(rest, x[0])) { rest = (" " + rest + " ").replace(" " + x[0] + " ", " ").trim(); tij.push(x[1]); } });
    if (tij.length > 2) return null;
    var pl = [null], best = ""; PLAATS.forEach(function (x) { x[van].split("|").forEach(function (y) { var k = kaal(y); if (heeft(rest, k) && k.length > best.length) { best = k; pl = [x]; } }); }); if (best) rest = (" " + rest + " ").replace(" " + best + " ", " ").trim();
    var nn = []; NW.forEach(function (n, j) { if (n.x) return; var k = kaal(n[van][0]); if (heeft(rest, k)) nn.push([j, k.length]); });
    if (nn.length) { var mx = Math.max.apply(null, nn.map(function (x) { return x[1]; })); nn = nn.filter(function (x) { return x[1] === mx || nn.length > 1 && !nn.some(function (y) { return y[1] > x[1] && kaal(NW[y[0]][van][0]).indexOf(kaal(NW[x[0]][van][0])) >= 0; }); }).map(function (x) { return x[0]; }); }
    var nps = []; nn.forEach(function (n) { LW.forEach(function (d) { if (np(van, { n: n, d: d }, "a").concat(van === "de" ? np(van, { n: n, d: d }, "n").concat(np(van, { n: n, d: d }, "d")) : []).some(function (t) { return heeft(rest, kaal(van === "fr" ? t.replace(/^(l'|d')/, "") : t)) || (van === "es" && heeft(rest, kaal(t).replace(/^el /, "al "))); })) nps.push({ n: n, d: d }); }); });
    if (nps.length > 24) nps = nps.slice(0, 24);
    // werkwoorden waarvan een vorm in de zin staat
    var ww = Object.keys(V).filter(function (k) {
      var a = V[k][van].a, l = V[k][van]; if (a[0] === "-" || V[k].f === "-") return false; if (van === "nl" && l._k && heeft(rest, "kwijt")) return true;
      var vm = van === "nl" ? [a[0], a[1], a[2], a[3], a[4] + a[2], l.d || "x!"] : van === "de" ? [a[0], a[1], a[2], a[3], a[4], a[5] + a[3], a[0].replace(/e$/, ""), a[1].replace(/s?t$/, "")] : van === "en" ? [a[0], a[1], a[2], esS(a[0]), ing(a[0])] : null;
      if (van === "en" && a[0] === "be") vm = ["am", "are", "is", "i'm", "you're", "we're", "he's", "she's", "they're"];
      if (vm) { if (!vm.some(function (x) { return heeft(rest, x.toLowerCase()); })) return false; if (van === "nl" && a[4] !== "-" && rest.indexOf(a[4]) < 0) return false; return l.t && l.t !== "with {mij}" ? rest.indexOf(kaal(l.t).split(" ")[0]) >= 0 : true; }
      var st = [a[0], a[1]].concat(a[2] === "=" ? [] : a[2].split(","), van === "es" ? (a[3] === "=" ? esPret(l) : a[3].split(",")).concat(esPres(l)) : [0, 1, 2, 3, 4, 5].map(function (q) { return frVorm(l, q); }));
      return st.some(function (x) { return x !== "-" && rest.indexOf(x) >= 0 && x.length > 1 || x === rest; }) || (van === "es" && esPres(l).some(function (x) { return rest.indexOf(x.replace(/o$/, "").slice(0, 4)) >= 0; }));
    });
    if (!ww.length || ww.length > 14) ww = ww.slice(0, 14);
    var ps = function (p) { return van === "es" ? true : (van === "fr" ? P.fr.s[p].concat(p === 0 ? ["j"] : []) : P[van].s[p]).some(function (w) { w = w.toLowerCase(); return heeft(rest, w) || new RegExp("(^|[ '-])" + w + "($|[ '-])").test(rest); }); };
    var po = function (p) { var l = van === "nl" ? P.nl.o[p] : van === "en" ? [P.en.o[p]] : van === "de" ? [P.de.a[p], P.de.d[p]] : van === "fr" ? [P.fr.a[p], P.fr.d[p], P.fr.t[p], P.fr.a[p][0] + "'"] : [P.es.a[p], P.es.d[p], P.es.t[p], "se"]; return l.some(function (w) { w = w.toLowerCase(); return van === "es" || /'$/.test(w) ? rest.indexOf(w) >= 0 : heeft(rest.replace(/-/g, " "), w); }); };
    var Ss = [], Os = []; for (i = 0; i < 7; i++) { if (ps(i)) Ss.push(i); if (po(i)) Os.push(i); }
    var her = { nl: ["het", "'t"], de: ["es"], en: ["it"], fr: ["le", "l'"], es: ["lo"] }[van], zij = { nl: ["ze", "die", "deze"], de: ["sie"], en: ["them"], fr: ["les"], es: ["los"] }[van], in1 = function (l) { return l.some(function (w) { return van === "es" || van === "fr" ? rest.indexOf(w) >= 0 : heeft(rest, w); }); };
    var Ds = Os.concat(in1(her) ? [7] : [], in1(zij) ? [8] : [], in1({ nl: ["dit"], de: ["das"], en: ["this"], fr: ["ça", "ceci"], es: ["esto"] }[van]) ? [9] : [], in1({ nl: ["dat"], de: ["x!"], en: ["that"], fr: ["cela"], es: ["eso"] }[van]) ? [10] : [], nps);
    var neg = { nl: /\bniet\b/, de: /\bnicht\b/, en: /\bnot\b|n't\b/, fr: /\bpas\b/, es: /\bno\b/ }[van].test(rest), al = { nl: /\bal\b/, de: /\bschon\b/, en: /\balready\b/, fr: /déjà/, es: /\bya\b/ }[van].test(rest), nog = { nl: /nog niet/, de: /noch nicht/, en: /\byet\b/, fr: /pas encore/, es: /todavía no|aún no/ }[van].test(rest);
    var tt = ["pres", "perf"].concat(Object.keys(MOD.nl).filter(function (k) { if (van === "en") return { kan: /\bcan|could\b/, mag: /\bcan|may\b/, moet: /have to|has to|need to|needs to|must/, wil: /want|like to/, zou: /like to/, zal: /'ll|will|won't|going to/, ga: /going to/ }[k].test(rest); return MOD[van][k].some(function (x) { return alt(x).some(function (y) { return heeft(rest.replace(/-/g, " "), y.split(" ")[0]) || y.split(" ")[0] === "me" && /gustar/.test(rest); }); }); }));
    var wh = [null]; if (vraag) Object.keys(WH[van]).forEach(function (k) { if (WH[van][k].some(function (w) { return rest.indexOf(w.toLowerCase()) >= 0; })) wh.push(k); });
    if (wh.length > 1) wh.shift();
    var uit = [], teller = 0, tvar = tij.length === 2 ? [[tij[0], tij[1]], [tij[1], tij[0]]] : [[tij[0] || null, null]];
    if (tij.length === 2 && tij[0].uur !== tij[1].uur) tvar = tij[0].uur ? [[tij[1], tij[0]]] : [[tij[0], tij[1]]];
    var subj = imp ? [1] : Ss.concat(nps.filter(function (x) { return x.d !== "een" && x.d !== "-" && x.d !== "geen"; }));
    for (var a = 0; a < ww.length; a++) {
      var W1 = V[ww[a]], f = W1.f, ds = has(f, "N") ? [null] : Ds.concat(has(f, "D") || has(f, "P") && 0 ? [null] : []), ios = has(f, "I") ? [null].concat(Os) : [null];
      if (has(f, "I")) ds = ds.concat(Os.length ? [null] : []);
      if (pl[0] && !has(f, "L") && !has(f, "V")) continue;
      for (var s = 0; s < subj.length; s++) {
        var sj = subj[s]; if (isNp(sj) && !has(f, "N")) continue; if (has(f, "Z") && !isNp(sj)) continue; if (has(f, "2") && sj !== 1 && sj !== 2) continue;
        for (var d = 0; d < ds.length; d++) for (var o = 0; o < ios.length; o++) {
          var dd = ds[d], io = ios[o]; if (dd == null && io == null && !has(f, "N") && !has(f, "D")) continue;
          if (dd == null && io != null && !/^(sturen|laten_zien|vertellen|zeggen|vragen|uitleggen|laten_weten)$/.test(ww[a])) continue;
          if (typeof dd === "number" && dd < 7 && dd === sj || io != null && io === sj) continue;
          if (sj === 1 && (dd === 2 || io === 2) || sj === 2 && (dd === 1 || io === 1)) continue;   // je en u horen niet samen
          if (has(f, "H") && !mens(dd) || has(f, "T") && !(isNp(dd) && /^(trein|bus|vlucht)$/.test(NW[dd.n].nl[0]))) continue;
          if (typeof dd === "number" && dd > 6 && has(f, "P")) continue;
          if (/^(verzetten|innemen)$/.test(ww[a]) && !isNp(dd) && van !== "nl" && van !== "de") continue;
          if (isNp(dd) && !past(ww[a], dd) || isNp(sj) && has(f, "Z") && !past(ww[a], sj)) continue;
          if (has(f, "V") && !pl[0]) continue;
          // "la", "le", "ihn", "hem": bij dingen is dat "het"; kan het allebei, dan niet gokken
          var ding = 0;
          if ((dd === 3 || dd === 4 && van !== "nl") && van !== "en" && !MENSWW.test(ww[a])) { if (/^(zien|vinden|zoeken|meenemen|vergeten|ophalen|halen|afhalen|voorstellen)$/.test(ww[a])) { if (van !== "nl") continue; } else ding = 1; }
          if (typeof dd === "number" && dd < 7 && !ding && !MENSWW.test(ww[a]) && !/^(zien|vinden|zoeken|meenemen|vergeten|ophalen|halen|afhalen|naar_huis|vertrouwen)$/.test(ww[a])) continue;
          if (isNp(dd) && ww[a] === "naar_huis" && !NW[dd.n].pers) continue;
          if (dd === 6 && !/^(wekken|opbellen|bellen|terugbellen|ophalen|afhalen|zien|kennen|uitnodigen|helpen|missen|vertrouwen|begrijpen|vinden|wachten_op|oppassen)$/.test(ww[a])) continue;
          if (dd === 8 && /^(wekken|uitnodigen|helpen|vertrouwen|opbellen|bellen|terugbellen|oppassen)$/.test(ww[a])) continue;
          for (var t = 0; t < tt.length; t++) for (var w = 0; w < wh.length; w++) for (var tv = 0; tv < tvar.length; tv++) {
            if (imp && tt[t] !== "pres") continue;
            var M = { v: ww[a], s: sj, d: dd, io: io, t: tt[t], q: vraag && !wh[w], wh: wh[w], ti: tvar[tv][0], ti2: tvar[tv][1], pl: pl[0], neg: neg && !nog, al: al, nog: nog, imp: imp || 0 };
            if ((al || nog) && M.t !== "perf") continue;
            if (++teller > 6000) return null;
            var lijst = T[van](M);
            for (var x = 0; x < lijst.length; x++) if (kaal(lijst[x]) === z) { if (ding) M.d = 7; if (van === "en" && M.t === "zal" && has(f, "Z")) M.t = "pres"; uit.push(M); break; }
          }
        }
      }
    }
    return uit;
  }
  function vertaal1(z, van, naar, opt) {
    var ruw = String(z || "").trim().replace(/[’`´]/g, "'"), vraag = /\?\s*$/.test(ruw), pls = null;
    if (!ruw || ruw.length > 120) return null;
    var k0 = kaal(ruw), r = vast(k0, van, naar); if (r) return r;
    if (PLS[van][0].test(ruw)) { pls = /alstublieft|vous/i.test(ruw) || van === "nl" && /aub|a\.u\.b/i.test(ruw) ? 2 : 1; ruw = ruw.replace(PLS[van][0], " "); }
    var k = kaal(ruw), k2 = k.replace(WEG[van], " ").replace(/\s+/g, " ").trim();
    r = waarVraag(k, van, naar); if (r) return pls ? r.replace(/(\s?\?)$/, PLS[naar][/\bu\b|\bSie\b|vous/i.test(z) ? 2 : 1] + "$1") : r;
    r = plekVertaal(k, van, naar, vraag) || (k2 !== k ? plekVertaal(k2, van, naar, vraag) : null); if (r) return r;
    var ks = k2 === k ? [k] : [k, k2], M = null;
    for (var i = 0; i < ks.length && !M; i++) {
      var l = hoofdl(zoek(ks[i], van, vraag, 0), z, van); if (l && l.length) M = kies(l, van, naar, opt);
      if (!M && !vraag) { l = hoofdl(zoek(ks[i], van, false, pls === 2 ? 2 : 1), z, van); if (l && l.length) M = l[0]; }
    }
    if (!M) return null;
    if (i > 1 && M.q) M.even = true;
    if (M.v === "laten_weten" && naar === "nl" && M.d == null) M.d = 7;
    M.uit = true; if (M.d === 9 && (van === "de" || van === "fr")) M.d = 10;
    var u = T[naar](M); if (!u.length) return null;
    var form = M.s === 2 || M.io === 2 || M.d === 2 || M.imp === 2;
    return net(u[0], naar, vraag, pls ? PLS[naar][form ? 2 : 1] : "");
  }
  // Duits: "Sie" en "Ihnen" met een hoofdletter is u, met een kleine letter zij
  function hoofdl(l, ruw, van) {
    if (!l || van !== "de") return l;
    var S = /\bSie\b/.test(ruw), s = /\bsie\b/.test(ruw), I = /\bIhnen\b/.test(ruw), i = /\bihnen\b/.test(ruw), z = function (x) { return x === 4 || x === 6 || x === 8; };
    return l.filter(function (M) {
      if (I && !i && M.io === 6 || i && !I && M.io === 2) return false;
      if (S && !s) return !z(M.s) && !(M.d === 4 || M.d === 6 || M.d === 8); if (s && !S) return M.s !== 2 && M.d !== 2; return true;
    });
  }
  // Meer dan één mogelijkheid: alleen doorgaan als de uitkomst gelijk is, of als alleen u/je verschilt (Engels "you")
  function kies(l, van, naar, opt) {
    var uit = {}, keus = []; l.forEach(function (M) { var u = T[naar](M)[0]; if (u && !uit[u]) { uit[u] = 1; keus.push(M); } });
    if (!keus.length) return null; if (keus.length === 1) return keus[0];
    var f = function (M) { return [M.s, M.d, M.io].map(function (x) { return x === 2 ? 1 : x && x.d === "uw" ? x.n + "je" : JSON.stringify(x); }).join("|") + (van === "nl" ? M.v.replace(/^(opbellen|bellen)$/, "b") : V[M.v][van].a[0] + (V[M.v][van].t || "")) + M.t.replace("mag", "kan").replace("zou", "wil").replace("ga", "zal").replace(van === "en" ? "zal" : "x!", "pres") + (M.d === 9 || M.d === 10 ? "dit" : ""); };
    var a = keus.filter(function (M) { return f(M) !== f(keus[0]); });
    if (a.length && van !== "nl") return null;
    if (a.length) {   // zelfde zin met een ander onderwerp of voorwerp: ze = zij of dingen
      var b = keus.filter(function (M) { return M.v === keus[0].v; }); if (b.length !== keus.length) { var lang = Math.max.apply(null, keus.map(function (M) { return V[M.v].nl.a[4].length; })); keus = keus.filter(function (M) { return V[M.v].nl.a[4].length === lang; }); }
      return keus[0];
    }
    var u2 = keus.filter(function (M) { return M.s === 2 || M.d === 2 || M.io === 2; }), form = opt && opt.formeel != null ? opt.formeel : true, r2 = form ? u2 : keus.filter(function (M) { return M.s !== 2 && M.d !== 2 && M.io !== 2; });
    return (r2[0] || keus[0]);
  }
  var geheugen = {};
  function vertaal(z, van, naar, opt) {
    if (van === naar || !P[van] || !P[naar]) return null;
    var kl = van + naar + (opt && opt.formeel === false ? "i" : "") + "|" + z; if (kl in geheugen) return geheugen[kl];
    var r = null;
    try {
      r = vertaal1(z, van, naar, opt);
      if (!r) {   // "Ja, ik bel je morgen op."
        var m = /^\s*([^\s,]+)\s*,\s*(.+)$/.exec(String(z)), i = L5.indexOf(van), b = m && BEGIN.filter(function (x) { return x[i].toLowerCase() === m[1].toLowerCase(); })[0];
        if (b) { var q = vertaal1(m[2].charAt(0).toUpperCase() + m[2].slice(1), van, naar, opt), bg = b[L5.indexOf(naar)]; if (q) { var eerst = q.replace(/^([¿¡]?)(\S+)/, function (h, c, w) { return c + (/^(I|I'\w+)$/.test(w) || naar === "de" && /^(Sie|Ihr\w*)$/.test(w) ? w : w.charAt(0).toLowerCase() + w.slice(1)); }); r = bg.charAt(0).toUpperCase() + bg.slice(1) + ", " + eerst; } }
      }
    } catch (e) { r = null; }
    var ks = Object.keys(geheugen); if (ks.length > 300) geheugen = {};
    return (geheugen[kl] = r);
  }
  return { vertaal: vertaal, _T: T, _V: V, _NW: NW, _TIJD: TIJD, _PLAATS: PLAATS, _VAST: VAST, _kaal: kaal };
})();
if (typeof module !== "undefined") module.exports = ZINBOUW;
