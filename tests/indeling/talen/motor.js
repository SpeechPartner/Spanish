// Vaste zinnen en zinnen met een open plek naar het Nederlands, Engels, Duits en Frans (voor de apps die een van die talen leren).
// Route: jouw zin -> vaste Spaanse vorm (reiszinnen.js, openplek.js, bedoel-zinnen.js) -> dezelfde vorm in de doeltaal.
// De tussenstap is geen vertaling maar een sleutel: elke vorm heeft per taal een eigen zin, met lidwoord, naamval en
// werkwoordsvorm. Past iets niet, dan komt er null uit en gaat de gewone vertaler verder. Tests: tests/test-openplek-talen.js.
(function (root) {
  "use strict";
  /*DATA*/
  var KOL = { nl: 1, en: 2, de: 3, fr: 4 }, RIJ = { es: 0, nl: 1, en: 2, de: 3, fr: 4 };
  function kaal(s) { return String(s || "").replace(/[’`]/g, "'").replace(/[áàâä]/g, "a").replace(/[ÁÀÂÄ]/g, "A").replace(/[éèêë]/g, "e").replace(/[ÉÈÊË]/g, "E").replace(/[íìîï]/g, "i").replace(/[ÍÌÎÏ]/g, "I").replace(/[óòôö]/g, "o").replace(/[ÓÒÔÖ]/g, "O").replace(/[úùûü]/g, "u").replace(/[ÚÙÛÜ]/g, "U"); }   // even lang als de bron
  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
  function zonderLw(s) { return s.replace(/^(el|la|los|las|un|una) /, ""); }
  // ---- Lijsten: { es, es2 (meervoud, bij D), t: [nl, en, de, fr] }
  var L = {};
  LIJSTEN.split("\n").forEach(function (r) {
    if (r[0] === "#") { L.nu = L[r.slice(1)] = []; return; }
    var c = r.split("|"), e = c[0].split(";"); L.nu.push({ es: e[0], es2: e[1] || null, t: c.slice(1), k: kaal(zonderLw(e[0])).toLowerCase(), v: /^(la|las|una|mi (hija|mujer|madre|hermana|amiga))( |$)/.test(e[0]) });
  });
  delete L.nu; L.O = L.D; L.F = L.fam;
  function deel(x, t) {               // "les pieds~m+" -> { s, g, pl }
    var s = x.t[KOL[t] - 1], pl = /\+$/.test(s); s = s.replace(/\+$/, ""); var g = (/~(\w)$/.exec(s) || [])[1] || ""; s = s.replace(/~\w$/, "");
    if (!g && t === "de") g = /^(der|einen) /.test(s) ? "m" : /^(die|eine|einer|meine) /.test(s) ? "f" : /^(das|ein) /.test(s) ? "n" : /^mein /.test(s) ? "m" : "";
    if (!g && t === "fr") g = /^(la|une|ma) /.test(s) ? "f" : "m";
    if (!g && t === "nl") g = /^het /.test(s) ? "n" : "m";
    return { s: s, g: g, pl: pl };
  }
  var TEL = { es: "un dos tres cuatro cinco seis siete ocho nueve diez once doce", nl: "een twee drie vier vijf zes zeven acht negen tien elf twaalf", en: "one two three four five six seven eight nine ten eleven twelve", de: "ein zwei drei vier fünf sechs sieben acht neun zehn elf zwölf", fr: "un deux trois quatre cinq six sept huit neuf dix onze douze" };
  Object.keys(TEL).forEach(function (l) { TEL[l] = TEL[l].split(" "); });
  function getal(w) { w = kaal(w).toLowerCase(); if (/^\d+$/.test(w)) return +w; if (w === "una" || w === "uno") return 1; return TEL.es.indexOf(w) + 1; }
  function telUit(n, t) { return n >= 1 && n <= 12 ? TEL[t][n - 1] : String(n); }
  // ---- Tijd
  var EENH = { dia: { nl: ["een dag", "dagen"], en: ["a day", "days"], de: ["einen Tag", "Tage", "einem Tag", "Tagen"], fr: ["un jour", "jours"] }, noche: { nl: ["een nacht", "nachten"], en: ["one night", "nights"], de: ["eine Nacht", "Nächte", "einer Nacht", "Nächten"], fr: ["une nuit", "nuits"] },
    semana: { nl: ["een week", "weken"], en: ["a week", "weeks"], de: ["eine Woche", "Wochen", "einer Woche", "Wochen"], fr: ["une semaine", "semaines"] }, mes: { nl: ["een maand", "maanden"], en: ["a month", "months"], de: ["einen Monat", "Monate", "einem Monat", "Monaten"], fr: ["un mois", "mois"] },
    hora: { nl: ["een uur", "uur"], en: ["an hour", "hours"], de: ["eine Stunde", "Stunden", "einer Stunde", "Stunden"], fr: ["une heure", "heures"] }, ano: { nl: ["een jaar", "jaar"], en: ["a year", "years"], de: ["ein Jahr", "Jahre", "einem Jahr", "Jahren"], fr: ["un an", "ans"] } };
  function duur(s, t, datief) {
    var m = /^(\S+) (dia|noche|semana|mes|hora|ano|año)(?:e?s)?$/.exec(kaal(s).toLowerCase()); if (!m) return null;
    var n = getal(m[1]), e = EENH[m[2] === "año" ? "ano" : m[2]][t], d = datief && t === "de" ? 2 : 0; if (!n) return null;
    return n === 1 ? e[d] : telUit(n, t) + " " + e[d + 1];
  }
  var DAGEN = { hoy: ["vandaag", "today", "heute", "aujourd'hui"], "pasado mañana": ["overmorgen", "the day after tomorrow", "übermorgen", "après-demain"], "mañana": ["morgen", "tomorrow", "morgen", "demain"], "esta noche": ["vanavond", "tonight", "heute Abend", "ce soir"], "esta tarde": ["vanmiddag", "this afternoon", "heute Nachmittag", "cet après-midi"], "esta mañana": ["vanochtend", "this morning", "heute Morgen", "ce matin"],
    "la semana que viene": ["volgende week", "next week", "nächste Woche", "la semaine prochaine"], "este fin de semana": ["dit weekend", "this weekend", "dieses Wochenende", "ce week-end"], ayer: ["gisteren", "yesterday", "gestern", "hier"], anoche: ["gisteravond", "last night", "gestern Abend", "hier soir"], "la semana pasada": ["vorige week", "last week", "letzter Woche", "la semaine dernière"],
    lunes: ["maandag", "Monday", "Montag", "lundi"], martes: ["dinsdag", "Tuesday", "Dienstag", "mardi"], miercoles: ["woensdag", "Wednesday", "Mittwoch", "mercredi"], jueves: ["donderdag", "Thursday", "Donnerstag", "jeudi"], viernes: ["vrijdag", "Friday", "Freitag", "vendredi"], sabado: ["zaterdag", "Saturday", "Samstag", "samedi"], domingo: ["zondag", "Sunday", "Sonntag", "dimanche"] };
  var DAGRE = Object.keys(DAGEN).map(function (d) { return /^(lunes|martes|mier|juev|vier|saba|domi)/.test(d) ? "el " + d : d; }).sort(function (a, b) { return b.length - a.length; }).join("|");
  function dag(s, t, soort) {
    var k = kaal(s).toLowerCase(), w = /^el /.test(k), d = DAGEN[k.replace(/^el /, "")]; if (!d) return null; d = d[KOL[t] - 1];
    if (soort === "voor") return { nl: "voor ", en: "for ", de: "für ", fr: "pour " }[t] + d;
    if (soort === "sinds") return { nl: "sinds ", en: "since ", de: "seit ", fr: "depuis " }[t] + d;
    return w ? { nl: "op ", en: "on ", de: "am ", fr: "" }[t] + d : d;
  }
  function uur(s, t) {
    var m = /^a las? (.+)$/.exec(s), h; if (!m) return null; if (/:/.test(m[1])) return { nl: "om " + m[1] + " uur", en: "at " + m[1], de: "um " + m[1] + " Uhr", fr: "à " + m[1].replace(":", " h ") }[t];
    h = getal(m[1]); if (!h) return null; var w = telUit(h, t);
    return { nl: "om " + (h === 1 ? "één" : w) + " uur", en: "at " + w + (h > 12 ? ":00" : ""), de: "um " + w + " Uhr", fr: "à " + (h === 1 ? "une heure" : w + " heures") }[t];
  }
  // ---- Plaatsnamen: Spaans -> doeltaal (wat er niet staat, blijft zoals het is)
  var STAD = { Sevilla: ["Sevilla", "Seville", "Sevilla", "Séville"], Granada: ["Granada", "Granada", "Granada", "Grenade"], "Córdoba": ["Córdoba", "Cordoba", "Córdoba", "Cordoue"], Zaragoza: ["Zaragoza", "Zaragoza", "Saragossa", "Saragosse"], Barcelona: ["Barcelona", "Barcelona", "Barcelona", "Barcelone"], "Málaga": ["Málaga", "Malaga", "Málaga", "Malaga"], Londres: ["Londen", "London", "London", "Londres"], "París": ["Parijs", "Paris", "Paris", "Paris"], Bruselas: ["Brussel", "Brussels", "Brüssel", "Bruxelles"], Amberes: ["Antwerpen", "Antwerp", "Antwerpen", "Anvers"], "Ámsterdam": ["Amsterdam", "Amsterdam", "Amsterdam", "Amsterdam"], "La Haya": ["Den Haag", "The Hague", "Den Haag", "La Haye"], "Berlín": ["Berlijn", "Berlin", "Berlin", "Berlin"], Roma: ["Rome", "Rome", "Rom", "Rome"], Lisboa: ["Lissabon", "Lisbon", "Lissabon", "Lisbonne"], Colonia: ["Keulen", "Cologne", "Köln", "Cologne"], "Múnich": ["München", "Munich", "München", "Munich"], Hamburgo: ["Hamburg", "Hamburg", "Hamburg", "Hambourg"], Fráncfort: ["Frankfurt", "Frankfurt", "Frankfurt", "Francfort"], Viena: ["Wenen", "Vienna", "Wien", "Vienne"], "Múnich ": ["München", "Munich", "München", "Munich"] };
  function stad(p, t) { return (STAD[p] || [])[KOL[t] - 1] || p; }
  function naar(s, t) {               // "a Sevilla", "al centro"
    var k = kaal(s).toLowerCase(), r = L.P.filter(function (x) { return kaal(x.es).toLowerCase() === k; })[0]; if (r) return r.t[KOL[t] - 1];
    var m = /^a (.+)$/.exec(s); return m ? { nl: "naar ", en: "to ", de: "nach ", fr: "pour " }[t] + stad(m[1], t) : null;
  }
  function uit(s, t) {
    var k = kaal(s).toLowerCase(), r = L.L.filter(function (x) { return kaal(x.es).toLowerCase() === k; })[0]; if (r) return r.t[KOL[t] - 1];
    var m = /^de (.+)$/.exec(s); if (!m) return null; var c = stad(m[1], t);
    return { nl: "uit ", en: "from ", de: "aus ", fr: /^[aeiouhéè]/i.test(c) ? "d'" : "de " }[t] + c;
  }
  // ---- Vormen per taal
  var AKK = { der: "den", die: "die", das: "das", mein: "meinen", ein: "einen" };
  var KLINKER = /^(?:[aeiouyœéèêàâ]|h(?!aut|éro))/i;
  var VORM = {
    kaal: function (d) { return d.s.replace(/^(de|het|der|die|das|le|la|les) |^l'/, ""); },
    // Nederlands
    deze: function (d) { return d.s.replace(/^het /, "dit ").replace(/^de /, "deze "); },
    // Engels
    gen: function (d) { return d.s + "'s"; },
    nog: function (d) { return d.s.replace(/^an? /, "another "); },
    // Duits
    nom: function (d) { return d.s; },
    akk: function (d) { return d.g === "m" && !d.pl ? d.s.replace(/^(der|mein|ein) /, function (_, w) { return AKK[w] + " "; }) : d.s; },
    dat: function (d) { return d.s.replace(/^mein /, "meinem ").replace(/^meine /, "meiner ").replace(/^d(er|as) /, "dem ").replace(/^die /, "der "); },
    zu: function (d) { return d.s.replace(/^d(er|as) /, "zum ").replace(/^die /, "zur "); },
    // naar binnen: ins Krankenhaus, in den Park, in die Kirche
    "in": function (d) { var k = d.s.replace(/^d\w+ /, ""); return /^(Krankenhaus|Museum|Zentrum|Schwimmbad|Restaurant|Café|Hotel)$/.test(k) ? "ins " + k : k === "Park" ? "in den Park" : /^(Kirche|Bibliothek|Schule)$/.test(k) ? "in die " + k : k === "Strand" ? "an den Strand" : VORM.zu(d); },
    Mein: function (d) { return d.s.replace(/^d(er|as) /, "mein ").replace(/^die /, "meine "); },
    einakk: function (d) { return d.s.replace(/^der /, "einen ").replace(/^das /, "ein ").replace(/^die /, "eine "); },
    dieser: function (d) { return d.s.replace(/^der /, "dieser ").replace(/^das /, "dieses ").replace(/^die /, "diese "); },
    kein: function (d) { return { m: "keinen ", f: "keine ", p: "keine " }[d.g] ? { m: "keinen ", f: "keine ", p: "keine " }[d.g] + d.s : "kein " + d.s; },
    // Frans
    un: function (d) { return d.pl ? d.s.replace(/^les /, "des ") : (d.g === "f" ? "une " : "un ") + d.s.replace(/^(le|la) |^l'/, ""); },
    ce: function (d) { var k = d.s.replace(/^(le|la) |^l'/, ""); return (d.g === "f" ? "cette " : KLINKER.test(k) ? "cet " : "ce ") + k; },
    du: function (d) { return { viande: "de la viande", mayonnaise: "de la mayonnaise", chantilly: "de la chantilly", sauce: "de la sauce", concombre: "du concombre", tomate: "de la tomate", "oignons": "des oignons", "glaçons": "des glaçons", noix: "des noix", "œuf": "un œuf", ail: "de l'ail", alcool: "de l'alcool" }[d.s] || "du " + d.s; },
    de: function (d) { return (KLINKER.test(d.s) ? "d'" : "de ") + d.s; },
    e: function (d) { return (d.g === "f" ? "e" : "") + (d.pl ? "s" : ""); },
    art: function (d) { return d.pl ? "les" : d.g === "f" ? "la" : "le"; }
  };
  function vormA(d, t) { return t === "en" ? (/^[aeiou]/i.test(d.s) && !/^u[n]?i/.test(d.s) ? "an " : "a ") + d.s : d.s.replace(/^le /, "au ").replace(/^les /, "aux ").replace(/^la /, "à la ").replace(/^l'/, "à l'"); }
  var NLPIJN = { hoofd: "hoofdpijn", keel: "keelpijn", rug: "rugpijn", buik: "buikpijn", maag: "maagpijn", kies: "kiespijn", oor: "oorpijn", oren: "oorpijn" };
  // ---- Spaanse vorm lezen
  var SOORT = { sinds: "( desde .+?)?", dag: "( (?:" + DAGRE + "))?", pdag: "( para (?:" + DAGRE + "))?", tijd: "( a las? (?:\\d\\d?:\\d\\d|\\d\\d?|[a-z]+))?", duur: "( (?:durante|por|para) \\S+ (?:dias?|noches?|semanas?|mes(?:es)?|horas?|anos?|años?))?", pduur: "( para \\S+ (?:dias?|noches?|semanas?|mes(?:es)?|horas?))?",
    n: "([a-z]+|\\d+)", N: "(.+?)", PP: " ([a-z][a-z' .-]+)", PIN: "(?: en ([a-z][a-z' .-]+))?", H: "(a las? \\S+)", T: "(\\S+ \\S+)", G: "([a-z]+|\\d+)", Z: "(\\d\\d)", L: "(de .+)" };
  function patroon(es, vast) {
    var namen = [], s = kaal(es).replace(/[¿?.]/g, "");
    s = s.replace(/([()|+*])/g, function (c) { return c === "|" ? c : "\\" + c; });
    s = s.replace(/\[\[(?:(\w):)?([^|\]]*)\|([^\]]*)\]\]/g, function (_, f, a, b) { if (!f) return "(?:" + b + "|" + a + ")"; namen.push("?" + f); return "(?:" + a + "|(" + b + "))"; });
    s = s.replace(/@\w*@?/g, function (x) { return "[oa]" + (/^@$/.test(x) || /@$/.test(x) ? "" : x.replace(/^@/, "")); });
    s = s.replace(/\{(?:(al|een|kaal):)?(\w+)\}/g, function (_, h, n) {
      if (n === "P") { namen.push("P"); return vast ? "(a[l]? .+?)" : "( a[l]? .+?)?"; }
      if (SOORT[n]) { namen.push(n); return SOORT[n]; }
      namen.push(n); var w = L[n].map(function (x) { return n === "D" || n === "O" ? kaal(x.es).toLowerCase().replace(/^un(a?) /, n === "O" ? "(?:un|otr)[oa]? " : "un$1 ") : n === "F" || n === "fam" ? x.k : /^(nodig|huur|woon|W|graad|vaak|drank|weer|wacht)$/.test(n) ? kaal(x.es).toLowerCase() : x.k; }).sort(function (a, b) { return b.length - a.length; }).join("|");
      return h === "al" ? "(?:al |a la |a los |a las |a |para )(" + w + ")" : h === "een" ? "una? (" + w + ")" : h === "kaal" ? "(" + w + ")" : "(?:el |la |los |las )?(" + w + ")";
    });
    return { re: new RegExp("^" + s + "$", "i"), namen: namen };
  }
  function vind(n, w) {
    w = w.toLowerCase(); if (n === "O") w = w.replace(/^otr([oa]) /, function (_, g) { return g === "a" ? "una " : "un "; });
    return L[n].filter(function (x) { return x.k === w || kaal(x.es).toLowerCase() === w || (x.es2 && kaal(x.es2).toLowerCase() === w); })[0] || null;
  }
  var REG = null, RIJEN = null;
  function regels() { return REG || (REG = ZINNEN.split("\n").map(function (r) { var c = r.split("|"), i = 0, uitk = [], buf = ""; for (; i < c.length; i++) { buf = buf ? buf + "|" + c[i] : c[i]; if ((buf.match(/\[\[/g) || []).length === (buf.match(/\]\]/g) || []).length) { uitk.push(buf); buf = ""; } } return { p: patroon(uitk[0], /\{[A-Z]\}/.test(uitk[0]) && !/\{(voertuig|kaal:voertuig)\}/.test(uitk[0])), t: uitk }; })); }
  function sl(s) { return kaal(s).toLowerCase().replace(/[¿¡?!.,;:]+/g, " ").replace(/\s+/g, " ").trim(); }
  function rijen() {
    if (RIJEN) return RIJEN; RIJEN = { es: {}, nl: {}, en: {}, de: {}, fr: {} };
    (typeof BEDOEL_ZINNEN !== "undefined" ? BEDOEL_ZINNEN : []).concat(VASTE).forEach(function (r) { Object.keys(RIJ).forEach(function (l) { var k = sl(r[RIJ[l]]); if (!RIJEN[l][k]) RIJEN[l][k] = r; }); });
    return RIJEN;
  }
  function vul(sj, w, t, bron) {
    var alt2 = sj.split("##"); sj = alt2.length > 1 ? alt2[w.sinds ? 1 : 0] : sj;
    var mis = false, pl = false;
    Object.keys(w).forEach(function (n) { if (w[n] && w[n].t && !w[n].es2 && deel(w[n], t).pl) pl = true; });
    sj = sj.replace(/\[\[(?:(\w):)?([^|\]]*)\|([^\]]*)\]\]/g, function (_, f, a, b) { return (f ? w["?" + f] : pl) ? b : a; });
    var fam = w.fam || w.F;
    sj = sj.replace(/\{(?:(\w+):)?(\w+)(?::(\S+?))?\}/g, function (_, f, n, x) {
      var v = w[n], u = null;
      if (n === "sinds") { if (!v) return ""; var h = /^desde hace (.+)$/i.exec(v); u = h ? duur(h[1], t, true) : null; return h ? (u ? " " + { nl: "al ", en: "for ", de: "seit ", fr: "depuis " }[t] + u : (mis = true, "")) : (u = dag(v.replace(/^desde /i, ""), t, "sinds")) ? " " + u : (mis = true, ""); }
      if (n === "dag") return v ? ((u = dag(v, t)) ? " " + u : (mis = true, "")) : "";
      if (n === "pdag") return v ? ((u = dag(v.replace(/^para /i, ""), t, "voor")) ? " " + u : (mis = true, "")) : "";
      if (n === "tijd" || n === "H") return v ? ((u = uur(kaal(v).toLowerCase(), t)) ? " " + u : (mis = true, "")) : "";
      if (n === "pduur" || n === "duur") { v = w.duur || w.pduur; return v ? ((u = duur(v.replace(/^(durante|por|para) /i, ""), t)) ? " " + { nl: "voor ", en: "for ", de: "für ", fr: "pour " }[t] + u : (mis = true, "")) : ""; }
      if (n === "T") { u = duur(v, t, true); if (!u) mis = true; return u || ""; }
      if (n === "P") return v ? ((u = naar(v, t)) ? " " + u : (mis = true, "")) : "";
      if (n === "L") { u = uit(v, t); if (!u) mis = true; return u || ""; }
      if (n === "PP") return " " + stad(v, t);
      if (n === "PIN") return v ? " " + { nl: "in ", en: "in ", de: "in ", fr: "à " }[t] + stad(v, t) : "";
      if (n === "n" || n === "G") { u = getal(v); if (!u) mis = true; return telUit(u, t); }
      if (n === "N" || n === "Z") return v;
      if (n === "zijnhaar") return fam.v ? "haar" : "zijn";
      if (n === "hisher") return fam.v ? "her" : "his";
      if (n === "pijnik" || n === "pijnfam") { var k = VORM.kaal(deel(w.lichaam, "nl")), p = NLPIJN[k]; if (n === "pijnfam") return p || "pijn aan " + (fam.v ? "haar " : "zijn ") + k; u = w.sinds ? " " + vul("x {sinds}", { sinds: w.sinds }, t).slice(2) : ""; return p ? "ik heb" + u + " " + p : "mijn " + k + (deel(w.lichaam, "nl").pl ? " doen" : " doet") + u + " pijn"; }
      if (n === "plekadj") { u = deel(w.plek, "nl").s; return u.replace(/^(de|het) /, "$1 dichtstbijzijnde "); }
      if (n === "letaal") { u = w.taal.t[3]; return u === "langue" ? "la langue" : (KLINKER.test(u) ? "l'" : "le ") + u; }
      if (n === "D" && !v) v = w.O;
      if (!v || !v.t) { mis = true; return ""; }
      var d = deel(v, t); if (v.es2) d = { s: d.s.split(";")[0], g: d.g, pl: false };
      if (f === "adj") return d.s.replace(/^(der|die|das|de|het) /, "$1 " + x + " ");
      if (f === "a") return vormA(d, t);
      return f ? VORM[f](d, t) : d.s;
    });
    if (mis) return null;
    if (t === "de") sj = sj.replace(/\b(einen|zum|den|dem|diesen) Geldautomat\b/g, "$1 Geldautomaten").replace(/fährt(.*\bFlug(?:zeug)?\b.*) ab\?$/, "geht$1?");
    if (t === "fr") sj = sj.replace(/\bau (dentiste|médecin)\b/g, "chez le $1");
    sj = sj.replace(/\s+/g, " ").trim();
    return sj.charAt(0).toUpperCase() + sj.slice(1);
  }
  // Bestelling: "Quiero dos cafés y un té, por favor."
  function bestel(s, t) {
    var k = kaal(s).toLowerCase(), m = /^(quiero |queremos )?(.+)$/.exec(k), ofs = m[1] ? m[1].length : 0, rest = s.slice(ofs), p = "", q = / (al?(?: la| los)? \S.*)$/.exec(rest);
    if (q && /billete/.test(k)) { p = naar(q[1], t); if (!p) return null; rest = rest.slice(0, q.index); }
    var st = kaal(rest).toLowerCase().replace(/ida y vuelta/g, "ida_y_vuelta").split(" y ").map(function (z) {
      z = z.replace("ida_y_vuelta", "ida y vuelta");
      var a = /^(\S+) (.+)$/.exec(z), n = a && getal(a[1]); if (!n) return null;
      var x = L.D.filter(function (d) { return kaal(n === 1 ? d.es : d.es2).toLowerCase() === (n === 1 ? z : a[2]); })[0]; if (!x) return null;
      var v = x.t[KOL[t] - 1].split(";"); return n === 1 ? v[0] : telUit(n, t) + " " + v[1];
    });
    if (!st.length || st.some(function (x) { return !x; })) return null;
    var w = st.join({ nl: " en ", en: " and ", de: " und ", fr: " et " }[t]) + (p ? " " + p : "");
    if (!m[1]) return w.charAt(0).toUpperCase() + w.slice(1) + { nl: ", alstublieft.", en: ", please.", de: ", bitte.", fr: ", s'il vous plaît." }[t];
    var wij = m[1] === "queremos ";
    return { nl: (wij ? "Wij willen graag " : "Ik wil graag ") + w + ", alstublieft.", en: (wij ? "We'd like " : "I'd like ") + w + ", please.", de: (wij ? "Wir möchten " : "Ich möchte ") + w + ", bitte.", fr: (wij ? "Nous voudrions " : "Je voudrais ") + w + ", s'il vous plaît." }[t];
  }
  // Andere manieren om in het Spaans hetzelfde te zeggen, naar de vaste vorm
  var ANDERS = [[/^(mi nombre|mi apellido) esta mal$/i, "$1 está mal escrito"], [/^llevamos (.+?) esperando$/i, "Llevamos esperando $1"], [/^llevo (.+?) esperando$/i, "Llevo esperando $1"], [/^(?:estamos esperando|esperamos) desde hace /i, "Llevamos esperando "], [/^hace (.+?) aqui$/i, "Aquí hace $1"], [/^(?:puede hacernos|nos hace) una foto$/i, "Nos puede hacer una foto"], [/^tengo que cambiar en /i, "Tengo que hacer transbordo en "], [/ ?(?:cambiar de tren|transbordar|hacer trasbordo)/i, " hacer transbordo"], [/^hace (.+?) que aprendo (.+)$/i, "Estoy aprendiendo $2 desde hace $1"], [/^(?:llevo) (.+?) aprendiendo (.+)$/i, "Estoy aprendiendo $2 desde hace $1"], [/^aprendo /i, "Estoy aprendiendo "], [/^(?:debo) tomar /i, "Tengo que tomar "], [/^(?:puede|podria) llevar(me|nos) a esta/i, "$1 puede llevar a esta"], [/^es ((?:demasiado|muy|un poco|bastante) )?(car|barat|pequen|peligros|rar|aburrid|bonit)a( para mi)?$/i, "Es $1$2o$3"],
    [/^(?:quisiera|me gustaria|querria|quiero|deseo) /i, "Quiero "], [/^(?:quisieramos|nos gustaria|querriamos) /i, "Queremos "], [/^(?:me pone|me da|ponme|pongame|deme|dame) (?=(?:un|una|dos|tres|cuatro|cinco) )/i, "Quiero "], [/^tengo dolor de (?=cabeza|garganta|espalda|barriga|estomago)/i, "Me duele la "], [/^tengo dolor de muelas$/i, "Me duele la muela"], [/^tengo dolor de oidos?$/i, "Me duele el oído"], [/^me duele la estomago/i, "Me duele el estómago"],
    [/^(?:soy|estoy) alergic[oa] /i, "Tengo alergia "], [/^estoy buscando /i, "Busco "], [/^estamos buscando /i, "Buscamos "], [/ (?:esta|estan) (?:estropead[oa]|rot[oa]|averiad[oa])s?$/i, " no funciona"], [/^cuando (sale|llega|abre|cierra|empieza) /i, "A qué hora $1 "], [/^como (?:puedo llegar|se llega|se va|voy) a/i, "Cómo llego a"], [/^(?:hay|donde hay) (una? .+?)(?: cerca| por aqui| cerca de aqui)$/i, "Hay $1 por aquí cerca"], [/^(?:me puede|puede|podria|me podria) llevar(?:me)? a/i, "Me puede llevar a"],
    [/^(?:se puede|puedo) (.+) aqui$/i, "Puedo $1 aquí"], [/^donde se puede /i, "Dónde puedo "], [/^mi (tren|vuelo|avion|autobus) (?:tiene|lleva) retraso$/i, "El $1 lleva retraso"], [/^mi (vuelo|tren) (?:esta|ha sido) cancelado$/i, "El $1 está cancelado"], [/^cuanto (?:vale|es) (?=un billete|un taxi)/i, "Cuánto cuesta "], [/^me han robado mi /i, "Me han robado la "], [/^necesito ir /i, "Tengo que ir "], [/^no como (la|el) /i, "No como "]];
  function lees(s, t) {
    var k = sl(s), r = rijen().es[k]; if (r) return r[RIJ[t]];
    var z = s.trim().replace(/^[¿¡]+|[.!?]+$/g, "").trim(), kz = kaal(z), R = regels();
    for (var i = 0; i < R.length; i++) {
      if (/\?\s*$/.test(s) && !/\?/.test(R[i].t[0])) continue;                   // een vraag blijft een vraag
      var m = R[i].p.re.exec(kz); if (!m) continue;
      var w = {}, mis = false, pos = 0;
      R[i].p.namen.forEach(function (n, q) {
        var v = m[q + 1]; if (v === undefined) return;
        if (n[0] === "?") { w[n] = true; return; }
        if (SOORT[n] || n === "P") { var j = kz.indexOf(v, pos); w[n] = (n === "P" || n === "N" || n === "PP" || n === "PIN" || n === "L" ? z.substr(j, v.length) : v).trim(); pos = j; return; }
        w[n] = vind(n, v); if (!w[n]) mis = true;
      });
      if (mis) continue; var u = vul(R[i].t[KOL[t]], w, t, s); if (u) return u;
    }
    return bestel(z.replace(/,? por favor$/i, ""), t);
  }
  function spaans(s, t) {
    var u = lees(s, t); if (u) return u;
    var b = /,? por favor(?=[.?!]*$)/i.test(s), z = b ? s.replace(/,? por favor(?=[.?!]*$)/i, "") : s, k;
    if (b) { u = lees(z, t); if (u) return u.replace(/ ?([.?])$/, function (x) { return { nl: ", alstublieft", en: ", please", de: ", bitte", fr: ", s'il vous plaît" }[t] + x; }); }
    k = z.trim().replace(/^[¿¡]+|[.!?]+$/g, "").trim();
    for (var i = 0; i < ANDERS.length; i++) if (ANDERS[i][0].test(kaal(k))) { var m = ANDERS[i][0].exec(kaal(k)), n = k.slice(0, m.index) + ANDERS[i][1].replace(/\$(\d)/g, function (_, g) { return m[g] ? k.substr(kaal(k).indexOf(m[g], m.index), m[g].length) : ""; }) + k.slice(m.index + m[0].length); u = lees(n, t); if (u) return u; }
    return null;
  }
  // van: taal van de zin; naar: nl, en, de of fr
  function vertaal(tekst, van, naarT) {
    if (!KOL[naarT] || van === naarT) return null;
    tekst = String(tekst || "").trim(); if (!tekst || tekst.length > 140) return null;
    var r = rijen()[van] && rijen()[van][sl(tekst)]; if (r) return r[RIJ[naarT]];
    var s = van === "es" ? tekst : root.REISZIN ? root.REISZIN.vertaal(tekst, van) : null;
    var u = s ? spaans(s, naarT) : null;
    if (u && /\?\s*$/.test(tekst) && !/\?/.test(u)) return null;                 // een vraag blijft een vraag
    // "een huis met drie kamers" zijn niet per se drie slaapkamers
    if (u && van !== "es" && !/slaapkamer|bedroom|schlafzimmer|chambre/i.test(tekst)) u = u.replace(/slaapkamers\b/, "kamers").replace(/bedrooms\b/, "rooms").replace(/Schlafzimmern\b/, "Zimmern").replace(/avec (\S+) chambres\b/, "avec $1 pièces");
    return u;
  }
  root.OPENTAAL = { vertaal: vertaal, _L: L, _zinnen: function () { return regels(); }, _vaste: VASTE };
})(typeof window !== "undefined" ? window : globalThis);
