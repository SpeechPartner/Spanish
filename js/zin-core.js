// Zinsmodules Engels, Duits, Frans: gedeelde vormleer en woordenschat-indexen.
// Persoon: 0 yo, 1 tú, 2 él/ella/usted, 3 nosotros, 4 vosotros, 5 ellos/ustedes. formal = usted/ustedes.
var ZINC = (function () {
  var L = ZIN_LEX;
  function fold(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }
  function low(s) { return String(s || "").toLowerCase(); }
  function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function split6(s) { if (!s) return null; return s.indexOf("|") >= 0 ? s.split("|") : s.split(" "); }

  // ---------------- Zelfstandige naamwoorden ----------------
  var NOUN = {};                         // es -> entry
  var NIDX = { en: {}, de: {}, fr: {} }; // woord in taal -> [{ es, pl }]
  function addIdx(lang, w, es, pl) {
    var k = low(w);
    (NIDX[lang][k] = NIDX[lang][k] || []).push({ es: es, pl: pl });
  }
  L.NOUNS.forEach(function (line) {
    var f = line.split("|");
    var es = f[0], esPlOnly = /\*$/.test(es); es = es.replace(/\*$/, "");
    var e = { es: es, esPlOnly: esPlOnly };
    // Engels
    var en = f[1];
    e.enMass = /~$/.test(en); e.enPlOnly = /\^$/.test(en); en = en.replace(/[~^]$/, "");
    var ep = en.split("/"); e.en = ep[0]; e.enPl = ep[1] || null;
    // Duits
    var dp = f[2].split(" "); e.de = dp[0]; e.dg = dp[1]; e.dePl = dp[2] === "=" ? dp[0] : (dp[2] === "-" ? null : dp[2]);
    if (e.dg === "pl") e.dePl = e.de;
    // Frans
    var fp = f[3].split(" "); e.fr = fp[0].replace(/_/g, " "); e.fg = fp[1]; e.frPlOnly = fp[2] === "pl";
    e.frPl = e.frPlOnly ? e.fr : (fp[2] ? fp[2].replace(/_/g, " ") : null);
    NOUN[es] = e;
    addIdx("en", e.en, es, e.enPlOnly); if (!e.enMass && !e.enPlOnly) addIdx("en", enPlural(e), es, true);
    addIdx("de", e.de, es, e.dg === "pl"); if (e.dePl && e.dg !== "pl") { addIdx("de", e.dePl, es, true); if (!/[ns]$/.test(e.dePl)) addIdx("de", e.dePl + "n", es, true); }
    addIdx("fr", e.fr, es, e.frPlOnly); if (!e.frPlOnly) addIdx("fr", frPlural(e), es, true);
  });
  (L.NOUN_ALIAS || []).forEach(function (x) {
    var m = /^(en|de|fr):([^=]+)=([^:]+)(?::(.+))?$/.exec(x); if (!m || !NOUN[m[3]]) return;
    if (!has(NIDX[m[1]], low(m[2]))) addIdx(m[1], m[2], m[3], false);
    if (m[4] && !has(NIDX[m[1]], low(m[4]))) addIdx(m[1], m[4], m[3], true);
  });
  var PERSON = {}; L.PERSON.split(" ").forEach(function (w) { PERSON[w] = 1; });
  var PROF = {}; L.PROFESSION.split(" ").forEach(function (w) { PROF[w] = 1; });

  function enPlural(e) {
    if (e.enPl) return e.enPl;
    var w = e.en;
    if (/(s|sh|ch|x|z)$/.test(w)) return w + "es";
    if (/[^aeiou]y$/.test(w)) return w.slice(0, -1) + "ies";
    return w + "s";
  }
  function frPlural(e) {
    if (e.frPl) return e.frPl;
    var w = e.fr;
    if (/[sxz]$/.test(w)) return w;
    if (/al$/.test(w)) return w.slice(0, -2) + "aux";
    if (/(eau|eu)$/.test(w)) return w + "x";
    return w + "s";
  }
  function dePlural(e) { return e.dePl; }

  // Spaans geslacht (vuistregels met uitzonderingen)
  var ES_FEM = { salud: 1, mujer: 1, mano: 1, foto: 1, moto: 1, radio: 1, bici: 1, tele: 1, calle: 1, clase: 1, leche: 1, carne: 1, noche: 1,
    llave: 1, flor: 1, tarde: 1, madre: 1, gente: 1, parte: 1, suerte: 1, nieve: 1, fuente: 1, base: 1, frase: 1, sangre: 1, muerte: 1,
    torre: 1, fiebre: 1, sal: 1, miel: 1, piel: 1, "cárcel": 1, "señal": 1, postal: 1, catedral: 1, vez: 1, voz: 1, luz: 1, paz: 1,
    nariz: 1, cruz: 1, "raíz": 1, imagen: 1, crisis: 1, tesis: 1, serie: 1, especie: 1, mente: 1, red: 1, pared: 1, sed: 1, ley: 1, tos: 1,
    "razón": 1, "canción": 1, hambre: 1, nube: 1, "mañana": 1 };
  var ES_MASC = { "día": 1, mapa: 1, problema: 1, idioma: 1, tema: 1, programa: 1, sistema: 1, clima: 1, planeta: 1, "sofá": 1, pijama: 1,
    "avión": 1, "camión": 1, "autobús": 1, "país": 1, mes: 1, "lápiz": 1, arroz: 1, pez: 1, "examen": 1, "cumpleaños": 1,
    lunes: 1, martes: 1, "miércoles": 1, jueves: 1, viernes: 1, "sábado": 1, domingo: 1, "corazón": 1, "jamón": 1, "salón": 1, "ratón": 1, "limón": 1, "melón": 1 };
  // el/la uit de PDF-lijst (Collins Spanish); eigen tabellen hierboven winnen
  var ESG = null;
  function esGenData(w) {
    if (!ESG) { ESG = {}; if (typeof ZIN_GENDER !== "undefined" && ZIN_GENDER.es) ZIN_GENDER.es.split("|").forEach(function (p) { var i = p.indexOf("="); if (i > 0) ESG[p.slice(0, i)] = p.slice(i + 1); }); }
    return ESG[w] || null;
  }
  var GG = null;   // geslacht uit Wiktionary voor geïmporteerde woorden waar de vuistregel niet klopt (zin-lex-groot.js)
  function esGenGroot(w) {
    if (!GG) { GG = {}; if (typeof ZIN_LEX_GROOT !== "undefined" && ZIN_LEX_GROOT.GEN_ES) ZIN_LEX_GROOT.GEN_ES.split("|").forEach(function (p) { var i = p.indexOf("="); if (i > 0) GG[p.slice(0, i)] = p.slice(i + 1); }); }
    return GG[w] || null;
  }
  function esFem(w) {
    if (has(ES_FEM, w)) return true;
    if (has(ES_MASC, w)) return false;
    var pg = esGenData(w);
    if (pg) return pg === "f";
    var gg = esGenGroot(w);
    if (gg) return gg === "f";
    if (/(ción|sión|dad|tad|tud|umbre|ie)$/.test(w)) return true;
    if (/a$/.test(w)) return true;
    return false;
  }
  var STRESSED_A = { agua: 1, hambre: 1, "área": 1, alma: 1, arma: 1, aula: 1, "águila": 1, hacha: 1 };
  function stripAcc(s) { return s.normalize("NFD").replace(/[̀-ͯ]/g, "").normalize("NFC"); }
  function esPlural(w) {
    var zk = /^(.*)(_zz[a-h])$/.exec(w);   // tweede betekenis "baño_zzb": meervoud van "baño", sleutel blijft
    if (zk) return esPlural(zk[1]) + zk[2];
    if (/(s|x)$/.test(w) && !/(és|ás|ís|ós|ús)$/.test(w) && w.length > 3) return w;     // lunes, crisis, cumpleaños
    if (/[aeiouáéó]$/.test(w)) return w + "s";
    if (/z$/.test(w)) return w.slice(0, -1) + "ces";
    if (/(ión|ón|án|én|ín|és|ás|ís|ós|ús)$/.test(w)) return stripAcc(w.slice(0, -2)) + w.slice(-2).replace(/[áéíóú]/, function (c) { return stripAcc(c); }) + "es";
    if (w === "examen") return "exámenes"; if (w === "joven") return "jóvenes"; if (w === "imagen") return "imágenes";
    return w + "es";
  }
  function esArt(w, pl, def) {
    var f = esFem(w);
    if (def) return pl ? (f ? "las" : "los") : (f && !has(STRESSED_A, w) ? "la" : "el");
    return pl ? (f ? "unas" : "unos") : (f && !has(STRESSED_A, w) ? "una" : "un");
  }
  function esAdj(m, fem, pl) {
    var a = m;
    if (fem) {
      if (/o$/.test(a)) a = a.slice(0, -1) + "a";
      else if (/(or|és|án|ón)$/.test(a) && !/(mejor|peor|mayor|menor|exterior|interior)$/.test(a)) a = stripAcc(a) + "a";
    }
    if (pl) {
      if (/[aeiouáéíóú]$/.test(a)) a = a + "s";
      else if (/z$/.test(a)) a = a.slice(0, -1) + "ces";
      else if (/(és|án|ón)$/.test(a)) a = stripAcc(a) + "es";
      else if (a === "joven") a = "jóvenes";
      else a = a + "es";
    }
    return a;
  }

  // ---------------- Bijvoeglijke naamwoorden ----------------
  var ADJ = {};                         // es (m) -> { en, de, frm, frf, estar, before }
  var AIDX = { en: {}, de: {}, fr: {} }; // vorm -> es
  function addA(lang, w, es) { var k = low(w); if (!has(AIDX[lang], k)) AIDX[lang][k] = es; }
  L.ADJS.forEach(function (line) {
    var f = line.split("|"), fl = f[5] || "";
    var a = { es: f[0], en: f[1], de: f[2], frm: f[3].replace(/_/g, " "), frf: f[4].replace(/_/g, " "), estar: fl.indexOf("e") >= 0, before: fl.indexOf("b") >= 0 };
    ADJ[f[0]] = a;
    addA("en", a.en, f[0]); addA("de", a.de, f[0]); addA("fr", a.frm, f[0]); addA("fr", a.frf, f[0]);
    addA("fr", frAdjPl(a.frm), f[0]); addA("fr", frAdjPl(a.frf), f[0]);
    ["e", "en", "er", "es", "em"].forEach(function (s) { addA("de", deAdjStem(a.de) + s, f[0]); });
  });
  // Engelse/Duitse/Franse woorden die op een "tener"-uitdrukking uitkomen, horen niet bij de gewone bijvoeglijke naamwoorden
  function frAdjPl(w) { if (/[sx]$/.test(w)) return w; if (/al$/.test(w)) return w.slice(0, -2) + "aux"; if (/eau$/.test(w)) return w + "x"; return w + "s"; }
  function deAdjStem(w) {
    if (w === "hoch") return "hoh";
    if (/el$/.test(w) && w !== "viel") return w.slice(0, -2) + "l";          // dunkel -> dunkl
    if (/e$/.test(w)) return w.slice(0, -1);                                 // müde -> müd(e)
    return w;
  }
  // Bijvoeglijk naamwoord + vast voorzetsel (zie ZIN_LEX.AP); sleutel "bijv|voorz" in het Spaans
  function leesAP(lijst) {
    var uit = {};
    (lijst || []).forEach(function (r) {
      var f = r.split("|"), d = f[3].split(":");
      var en = f[2].split(","), fr = f[4].split(",");
      uit[f[0] + "|" + f[1]] = { es: f[1], en: en[0], enIn: en, de: [d[0], d[1]], deAdj: d[2] || null, fr: fr[0], frIn: fr };
    });
    return uit;
  }
  var AP = leesAP(L.AP), APT = leesAP(L.APT);
  // Extra invoervormen voor bijvoeglijke naamwoorden
  [["de", "sauer", "enfadado"], ["de", "böse", "enfadado"], ["en", "mad", "enfadado"], ["de", "stolze", "orgulloso"]].forEach(function (x) { addA(x[0], x[1], x[2]); });
  var SER_ESTAR = L.ADJ_SER_ESTAR;
  Object.keys(SER_ESTAR).forEach(function (k) {
    [0, 1].forEach(function (i) {
      var t = SER_ESTAR[k][i];
      AIDX.en[t[0]] = AIDX.en[t[0]] || (k + "#" + i);
      AIDX.de[low(t[1])] = AIDX.de[low(t[1])] || (k + "#" + i);
      AIDX.fr[t[2]] = AIDX.fr[t[2]] || (k + "#" + i); AIDX.fr[t[3]] = AIDX.fr[t[3]] || (k + "#" + i);
    });
  });

  var NAT = {}, NATIDX = { es: {}, en: {}, de: {}, fr: {} };
  L.NATS.forEach(function (line) {
    var f = line.split("|");
    var n = { m: f[0], f: f[1], en: f[2], dem: f[3], def: f[4], frm: f[5], frf: f[6] };
    NAT[f[0]] = n; NATIDX.es[f[0]] = { k: f[0], g: "m" }; NATIDX.es[f[1]] = { k: f[0], g: "f" };
    NATIDX.en[low(f[2])] = { k: f[0] }; NATIDX.de[low(f[3])] = { k: f[0], g: "m" }; NATIDX.de[low(f[4])] = { k: f[0], g: "f" };
    NATIDX.fr[f[5]] = { k: f[0], g: "m" }; NATIDX.fr[f[6]] = { k: f[0], g: "f" };
    NATIDX.fr[f[5] + "s"] = { k: f[0], g: "m", pl: true }; NATIDX.fr[f[6] + "s"] = { k: f[0], g: "f", pl: true };
  });
  var LANG = L.LANGS, LANGIDX = { en: {}, de: {}, fr: {} };
  Object.keys(LANG).forEach(function (k) {
    LANGIDX.en[low(LANG[k][0])] = LANGIDX.en[low(LANG[k][0])] || k;
    LANGIDX.de[low(LANG[k][1])] = LANGIDX.de[low(LANG[k][1])] || k;
    LANGIDX.fr[LANG[k][2]] = LANGIDX.fr[LANG[k][2]] || k;
  });

  var PLACE = {}, PIDX = { en: {}, de: {}, fr: {} };
  L.PLACES.forEach(function (line) {
    var f = line.split("|");
    PLACE[f[0]] = { es: f[0], en: f[1], de: f[2], fr: f[3], ft: f[4] };
    PIDX.en[low(f[1]).replace(/^the /, "")] = f[0]; PIDX.de[low(f[2]).replace(/^die /, "")] = f[0]; PIDX.fr[low(f[3])] = f[0];
  });

  // Franse elisievormen voor een klinker of stomme h: bel, nouvel, vieil
  [["bel", "beau"], ["nouvel", "nouveau"], ["vieil", "vieux"]].forEach(function (p) { if (AIDX.fr[p[1]] && !AIDX.fr[p[0]]) AIDX.fr[p[0]] = AIDX.fr[p[1]]; });
  // ---------------- Bijwoorden, tener-uitdrukkingen, weer, vaste zinnen ----------------
  var ADV = {}, ADVIDX = { es: {}, en: {}, de: {}, fr: {} };
  L.ADVS.forEach(function (line) {
    var f = line.split("|");
    ADV[f[0]] = { es: f[0], en: f[1], de: f[2], fr: f[3], k: f[4] };
    ADVIDX.es[fold(f[0])] = f[0]; ADVIDX.en[low(f[1])] = ADVIDX.en[low(f[1])] || f[0];
    ADVIDX.de[low(f[2])] = ADVIDX.de[low(f[2])] || f[0]; ADVIDX.fr[low(f[3])] = ADVIDX.fr[low(f[3])] || f[0];
    // de Franse tokenizer splitst "d'ici" in "d' ici": ook die vorm opnemen ("près d'ici")
    var frTok = low(f[3]).replace(/\b([dl])'/g, "$1' "); if (frTok !== low(f[3])) ADVIDX.fr[frTok] = ADVIDX.fr[frTok] || f[0];
  });
  // Pijn: "me duele la garganta" = I have a sore throat = Ich habe Halsschmerzen = J'ai mal à la gorge = Ik heb keelpijn.
  // en/de/nl: [lichaamsdeel, vaste uitdrukking of null, meervoud]; de: [deel, geslacht, samenstelling]; zonder samenstelling: "Mein Bein tut weh".
  var PIJN = {
    garganta: { es: "la garganta", en: ["throat", "a sore throat"], de: ["Hals", "m", "Halsschmerzen"], fr: "à la gorge", nl: ["keel", "keelpijn"] },
    cabeza: { es: "la cabeza", en: ["head", "a headache"], de: ["Kopf", "m", "Kopfschmerzen"], fr: "à la tête", nl: ["hoofd", "hoofdpijn"] },
    "estómago": { es: "el estómago", en: ["stomach", "a stomachache"], de: ["Bauch", "m", "Bauchschmerzen"], fr: "au ventre", nl: ["buik", "buikpijn"] },
    espalda: { es: "la espalda", en: ["back", "backache"], de: ["Rücken", "m", "Rückenschmerzen"], fr: "au dos", nl: ["rug", "rugpijn"] },
    muelas: { es: "las muelas", pl: true, en: ["teeth", "a toothache"], de: ["Zähne", "pl", "Zahnschmerzen"], fr: "aux dents", nl: ["kiezen", "kiespijn"] },
    "oído": { es: "el oído", en: ["ear", "an earache"], de: ["Ohr", "n", "Ohrenschmerzen"], fr: "à l'oreille", nl: ["oor", "oorpijn"] },
    pierna: { es: "la pierna", en: ["leg", null], de: ["Bein", "n", null], fr: "à la jambe", nl: ["been", null] },
    brazo: { es: "el brazo", en: ["arm", null], de: ["Arm", "m", null], fr: "au bras", nl: ["arm", null] },
    pie: { es: "el pie", en: ["foot", null], de: ["Fuß", "m", null], fr: "au pied", nl: ["voet", null] },
    pies: { es: "los pies", pl: true, en: ["feet", null], de: ["Füße", "pl", null], fr: "aux pieds", nl: ["voeten", null] },
    rodilla: { es: "la rodilla", en: ["knee", null], de: ["Knie", "n", null], fr: "au genou", nl: ["knie", null] },
    mano: { es: "la mano", en: ["hand", null], de: ["Hand", "f", null], fr: "à la main", nl: ["hand", null] }
  };
  // bij iemand (vak of winkel): "beim Zahnarzt" = chez le dentiste = bij de tandarts = at the dentist; winkel = de zaak van die persoon
  var BIJ = { dentista: {}, "médico": {}, "médica": {}, veterinario: {}, abogado: {}, panadero: { winkel: "panadería" }, carnicero: { winkel: "carnicería" }, peluquero: { winkel: "peluquería" } };
  // lichaamsdeel breken/snijden: "Se ha roto el brazo" = He has broken his arm = Er hat sich den Arm gebrochen = Il s'est cassé le bras = Hij heeft zijn arm gebroken
  var LIJF = {
    brazo: { es: ["brazo", "m"], en: "arm", de: ["Arm", "m"], fr: ["bras", "m"], nl: "arm" },
    pierna: { es: ["pierna", "f"], en: "leg", de: ["Bein", "n"], fr: ["jambe", "f"], nl: "been" },
    pie: { es: ["pie", "m"], en: "foot", de: ["Fuß", "m"], fr: ["pied", "m"], nl: "voet" },
    mano: { es: ["mano", "f"], en: "hand", de: ["Hand", "f"], fr: ["main", "f"], nl: "hand" },
    dedo: { es: ["dedo", "m"], en: "finger", de: ["Finger", "m"], fr: ["doigt", "m"], nl: "vinger" },
    "muñeca": { es: ["muñeca", "f"], en: "wrist", de: ["Handgelenk", "n"], fr: ["poignet", "m"], nl: "pols" },
    tobillo: { es: ["tobillo", "m"], en: "ankle", de: ["Knöchel", "m"], fr: ["cheville", "f"], nl: "enkel" },
    nariz: { es: ["nariz", "f"], en: "nose", de: ["Nase", "f"], fr: ["nez", "m"], nl: "neus" },
    rodilla: { es: ["rodilla", "f"], en: "knee", de: ["Knie", "n"], fr: ["genou", "m"], nl: "knie" }
  };
  var LIJF_V = {
    romper: { es: ["roto", "romp"], en: ["broken", "broke"], de: "gebrochen", fr: "cassé", nl: "gebroken" },
    cortar: { es: ["cortado", "cort"], en: ["cut", "cut"], de: "geschnitten", fr: "coupé", nl: "gesneden", inDe: true }
  };
  // maat of verpakking + inhoud: "un vaso de agua" = a glass of water = ein Glas Wasser = un verre d'eau = een glas water
  var HOUDER = { vaso: 1, taza: 1, botella: 1, kilo: 1, litro: 1, trozo: 1, lata: 1, caja: 1, copa: 1, plato: 1 };
  var PIJN_ES = { garganta: "garganta", cabeza: "cabeza", estomago: "estómago", barriga: "estómago", tripa: "estómago", vientre: "estómago", espalda: "espalda",
    muelas: "muelas", muela: "muelas", dientes: "muelas", oido: "oído", oidos: "oído", oreja: "oído", pierna: "pierna", brazo: "brazo", pie: "pie", pies: "pies", rodilla: "rodilla", mano: "mano" };
  // Duur "sinds/al": desde hace un año = for a year (have been ...ing) = seit einem Jahr = depuis un an = al een jaar
  var DUR = {
    "año": { es: ["año", "años", "m"], en: ["year", "years"], de: ["Jahr", "Jahren", "n"], fr: ["an", "ans", "m"], nl: ["jaar", "jaar"] },
    mes: { es: ["mes", "meses", "m"], en: ["month", "months"], de: ["Monat", "Monaten", "m"], fr: ["mois", "mois", "m"], nl: ["maand", "maanden"] },
    semana: { es: ["semana", "semanas", "f"], en: ["week", "weeks"], de: ["Woche", "Wochen", "f"], fr: ["semaine", "semaines", "f"], nl: ["week", "weken"] },
    "día": { es: ["día", "días", "m"], en: ["day", "days"], de: ["Tag", "Tagen", "m"], fr: ["jour", "jours", "m"], nl: ["dag", "dagen"] },
    hora: { es: ["hora", "horas", "f"], en: ["hour", "hours"], de: ["Stunde", "Stunden", "f"], fr: ["heure", "heures", "f"], nl: ["uur", "uur"] },
    minuto: { es: ["minuto", "minutos", "m"], en: ["minute", "minutes"], de: ["Minute", "Minuten", "f"], fr: ["minute", "minutes", "f"], nl: ["minuut", "minuten"] }
  };
  var NUMW = {
    es: ["cero", "un", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez", "once", "doce"],
    en: ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"],
    de: ["null", "ein", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf"],
    fr: ["zéro", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix", "onze", "douze"],
    nl: ["nul", "een", "twee", "drie", "vier", "vijf", "zes", "zeven", "acht", "negen", "tien", "elf", "twaalf"]
  };
  var DUR_VZ = { es: "desde hace", en: "for", de: "seit", fr: "depuis", nl: "al" };
  var DUR_EEN = { es: ["un", "una"], en: ["a", "a"], de: ["einem", "einer"], fr: ["un", "une"], nl: ["een", "een"] };
  // zoek "desde hace un año" (enz.) in de tekst; geeft { dur: {n, u}, text: tekst zonder die woorden } of null
  // soort "per": een periode (durante un año, for a year, ein Jahr lang, pendant un an, een jaar lang)
  var PER_VZ = { es: "durante", en: "for", fr: "pendant" };
  var DE_PER = { "año": ["Jahr", "Jahre", "ein"], mes: ["Monat", "Monate", "einen"], semana: ["Woche", "Wochen", "eine"], "día": ["Tag", "Tage", "einen"], hora: ["Stunde", "Stunden", "eine"], minuto: ["Minute", "Minuten", "eine"] };
  function durIn(text, lang, soort) {
    var units = {}, nums = {};
    Object.keys(DUR).forEach(function (u) { units[fold(DUR[u][lang][0])] = u; units[fold(DUR[u][lang][1])] = u; });
    if (lang === "de") { units.jahre = "año"; units.monate = "mes"; units.tage = "día"; }
    if (lang === "fr") { units["annee"] = "año"; units["annees"] = "año"; }
    NUMW[lang].forEach(function (w, i) { if (i) nums[fold(w)] = i; });
    ({ es: ["una", "uno"], en: ["a", "an"], de: ["einem", "einer", "einen", "eine"], fr: ["une"], nl: [] })[lang].forEach(function (w) { nums[w] = 1; });
    if (soort === "per") { units.jahre = "año"; units.monate = "mes"; units.tage = "día"; units.wochen = "semana"; units.stunden = "hora"; units.minuten = "minuto"; units.uren = "hora"; nums.einen = 1; nums.ein = 1; nums.eine = 1; nums.een = 1; }
    var vz = soort === "per" ? PER_VZ[lang] : { es: "desde hace", en: "for", de: "seit", fr: "depuis", nl: "al" }[lang];
    var achter = soort === "per" && (lang === "de" || lang === "nl");
    if (!vz && !achter) return null;
    var re = achter ? /(^|\s)(\S+)\s+(\S+?)\s+lang(?=[\s.,!?]|$)/i : new RegExp("(^|\\s)" + vz + "\\s+(\\S+)\\s+(\\S+?)(?=[\\s.,!?]|$)", "i");
    var m = re.exec(String(text || ""));
    if (!m) return null;
    var nw = fold(m[2]), uw = fold(m[3]);
    var n = /^\d+$/.test(nw) ? +nw : nums[nw];
    if (!n || !has(units, uw)) return null;
    return { dur: { n: n, u: units[uw] }, text: (text.slice(0, m.index) + text.slice(m.index + m[0].length)).replace(/\s+([.,!?])/g, "$1").replace(/\s+/g, " ").trim() };
  }
  function durUit(d, lang, soort) {
    var e = DUR[d.u] && DUR[d.u][lang]; if (!e) return null;
    if (soort === "per") {
      var nr = function (l) { return d.n <= 12 ? NUMW[l][d.n] : String(d.n); };
      if (lang === "de") { var dp = DE_PER[d.u]; return (d.n === 1 ? dp[2] + " " + dp[0] : nr("de") + " " + dp[1]) + " lang"; }
      if (lang === "nl") return (d.n === 1 ? "een " + e[0] : nr("nl") + " " + e[1]) + " lang";
      var g1 = e[2];
      var num1 = d.n === 1 ? (lang === "en" && d.u === "hora" ? "an" : DUR_EEN[lang][g1 === "f" ? 1 : 0]) : nr(lang);
      return PER_VZ[lang] + " " + num1 + " " + (d.n === 1 ? e[0] : e[1]);
    }
    var g = lang === "es" || lang === "de" || lang === "fr" ? e[2] : null;
    var num = d.n === 1 ? (lang === "en" && d.u === "hora" ? "an" : DUR_EEN[lang][g === "f" ? 1 : 0]) : (d.n <= 12 ? NUMW[lang][d.n] : String(d.n));
    return DUR_VZ[lang] + " " + num + " " + (d.n === 1 ? e[0] : e[1]);
  }
  var TENER = {}, TIDX = { en: {}, de: {}, fr: {} };
  L.TENER.forEach(function (line) {
    var f = line.split("|");
    TENER[f[0]] = { en: f[1], de: f[2], fr: f[3] };
    TIDX.en[f[1]] = f[0]; TIDX.de[low(f[2].slice(2))] = f[0]; TIDX.fr[f[3]] = f[0];
  });
  TIDX.en.scared = "miedo"; TIDX.en.frightened = "miedo";    // I'm scared of = I'm afraid of
  var WEATHER = {}, WIDX = { en: {}, de: {}, fr: {} };
  L.WEATHER.forEach(function (line) {
    var f = line.split("|"), k = fold(f[0]);
    if (!has(WEATHER, k)) WEATHER[k] = { es: f[0], en: f[1], de: f[2], fr: f[3], nl: (L.FIXED_NL || {})[f[0]] };
    [["en", 1], ["de", 2], ["fr", 3]].forEach(function (p) { var kk = p[0] === "en" ? enKey(f[p[1]]) : normKey(f[p[1]]); if (!has(WIDX[p[0]], kk)) WIDX[p[0]][kk] = f[0]; });
  });
  var FIXED = {}, FIDX = { en: {}, de: {}, fr: {} };
  L.FIXED.forEach(function (line) {
    var f = line.split("|"), k = fold(f[0]);
    if (!has(FIXED, k)) FIXED[k] = { es: f[0], en: f[1], de: f[2], fr: f[3], nl: (L.FIXED_NL || {})[f[0]] };
    [["en", 1], ["de", 2], ["fr", 3]].forEach(function (p) { var kk = p[0] === "en" ? enKey(f[p[1]]) : normKey(f[p[1]]); if (!has(FIDX[p[0]], kk)) FIDX[p[0]][kk] = f[0]; });
  });
  function enKey(s) {
    var k = normKey(s);
    [[/\bi'm\b/g, "i am"], [/\b(you|we|they)'re\b/g, "$1 are"], [/\b(he|she|it|that|what|where|how|who|there)'s\b/g, "$1 is"],
     [/\bcan't\b/g, "can not"], [/\bwon't\b/g, "will not"], [/\b(\w+)n't\b/g, "$1 not"], [/\b(\w+)'ll\b/g, "$1 will"], [/\b(\w+)'d\b/g, "$1 would"]].forEach(function (r) { k = k.replace(r[0], r[1]); });
    return k;
  }
  var NLIDX = {};
  Object.keys(L.FIXED_NL || {}).forEach(function (k) { var kk = fold(L.FIXED_NL[k]).replace(/[?!.,;:]/g, " ").replace(/\s+/g, " ").trim(); if (!has(NLIDX, kk)) NLIDX[kk] = k; });
  function normKey(s) { return fold(s).replace(/[’']/g, "'").replace(/[¿¡?!.,;:]/g, " ").replace(/\s+/g, " ").trim(); }
  // Andere formuleringen van dezelfde vaste zin (L.FIXED_ALT): naar dezelfde Spaanse sleutel
  (L.FIXED_ALT || []).forEach(function (al) {
    al.nl.forEach(function (x) { var kk = normKey(x); if (!has(NLIDX, kk)) NLIDX[kk] = al.es; });
    al.en.forEach(function (x) { var kk = enKey(x); if (!has(FIDX.en, kk)) FIDX.en[kk] = al.es; });
    al.de.forEach(function (x) { var kk = normKey(x); if (!has(FIDX.de, kk)) FIDX.de[kk] = al.es; });
    al.fr.forEach(function (x) { var kk = normKey(x); if (!has(FIDX.fr, kk)) FIDX.fr[kk] = al.es; });
  });

  // ---------------- Werkwoorden ----------------
  var VERB = L.VERBS;
  var ES_END = {
    ar: { pres: ["o", "as", "a", "amos", "áis", "an"], pret: ["é", "aste", "ó", "amos", "asteis", "aron"], imp: ["aba", "abas", "aba", "ábamos", "abais", "aban"] },
    er: { pres: ["o", "es", "e", "emos", "éis", "en"], pret: ["í", "iste", "ió", "imos", "isteis", "ieron"], imp: ["ía", "ías", "ía", "íamos", "íais", "ían"] },
    ir: { pres: ["o", "es", "e", "imos", "ís", "en"], pret: ["í", "iste", "ió", "imos", "isteis", "ieron"], imp: ["ía", "ías", "ía", "íamos", "íais", "ían"] }
  };
  var REFL_ES = ["me", "te", "se", "nos", "os", "se"];
  function esBase(lemma) { return lemma.replace(/se$/, ""); }
  function esIsRefl(lemma) { return /se$/.test(lemma) && !/ /.test(lemma); }
  // Spaanse vervoeging. tense: pres, pret, imp. Geeft de vorm zonder wederkerend voornaamwoord.
  function esForm(lemma, tense, p) {
    var v = VERB[lemma] || {}, o = v.es || {};
    if (o[tense]) { var arr = split6(o[tense]); var f = arr[p]; return f.replace(/^(me|te|se|nos|os) /, ""); }
    var inf = esBase(lemma);
    if (/ /.test(lemma)) return null;
    var cls = stripAcc(inf.slice(-2)), stem = inf.slice(0, -2), e = ES_END[cls];
    if (!e) return null;
    if (tense === "pret" && p === 0 && cls === "ar") {
      if (/c$/.test(stem)) return stem.slice(0, -1) + "qué";
      if (/g$/.test(stem)) return stem + "ué";
      if (/z$/.test(stem)) return stem.slice(0, -1) + "cé";
    }
    // Spellingregels en klankregels zonder opgegeven vormen (getoetst aan Wiktionary, tests/audit_vormen_es.py)
    if (/eír$/.test(inf)) {                    // reír, sonreír, freír
      var b = inf.slice(0, -4), mono = !/[aeiouáéíóú]/.test(b);
      if (tense === "pres") return b + ["río", "ríes", "ríe", "reímos", "reís", "ríen"][p];
      if (tense === "pret") return b + ["reí", "reíste", mono ? "rio" : "rió", "reímos", "reísteis", "rieron"][p];
    }
    var klinkerStam = cls !== "ar" && /[aeiou]$/.test(stem) && !/[gq]u$/.test(stem);
    if (tense === "pres") {
      if (cls === "ir" && klinkerStam && /u$/.test(stem)) return stem + ["yo", "yes", "ye", "imos", "ís", "yen"][p];   // construyo
      if (p === 0 && cls !== "ar") {
        if (/[gq]u$/.test(stem)) return stem.slice(0, -1) + "o";            // distingo
        if (/g$/.test(stem)) return stem.slice(0, -1) + "jo";               // cojo, recojo
        if (/[aeiouáéó]c$/.test(stem)) return stem.slice(0, -1) + "zco";    // nazco, conozco
        if (/c$/.test(stem)) return stem.slice(0, -1) + "zo";               // venzo, convenzo
      }
    }
    if (tense === "pret" && cls !== "ar") {
      if (klinkerStam && /u$/.test(stem)) return stem + ["í", "iste", "yó", "imos", "isteis", "yeron"][p];     // construyó
      if (klinkerStam) return stem + ["í", "íste", "yó", "ímos", "ísteis", "yeron"][p];                       // leyó, cayó
      if (cls === "ir" && (p === 2 || p === 5)) stem = esStamwissel(lemma, stem);                            // sintió, durmieron
    }
    // stamklinkerwissel in de tegenwoordige tijd voor wederkerende werkwoorden met een opgegeven vorm
    if (tense === "pres" && o.pres) return null;
    return stem + e[tense][p];
  }
  // Gerundium. Regels (getoetst aan Wiktionary, zie tests/audit_vormen_es.py):
  // - -ar: -ando; na ñ/ll: -endo (tiñendo, bullendo); stam op een klinker: -yendo (leyendo, huyendo, oyendo);
  // - -ir met een stamwissel in de tegenwoordige tijd (pide, siente, duerme): e->i, o->u (pidiendo, durmiendo).
  var ES_GER_IRR = { ir: "yendo", poder: "pudiendo", reír: "riendo", sonreír: "sonriendo", freír: "friendo" };
  // -ir-werkwoorden met een stamwissel in de tegenwoordige tijd (pide, siente, duerme) wisselen in het gerundium
  // en in de 3e persoon van de verleden tijd e->i en o->u (pidiendo, sintió, durmieron).
  function esStamwissel(lemma, stem) {
    var p3 = null; try { p3 = esForm(lemma, "pres", 2); } catch (e) {}
    if (!p3 || p3.indexOf(stem) === 0) return stem;
    return stem.replace(/([eo])([^aeiouáéíóú]*(?:[gq]u)?)$/, function (m, k, r) { return (k === "e" ? "i" : "u") + r; });
  }
  function esGer(lemma) {
    var v = VERB[lemma] || {}, o = v.es || {};
    if (o.ger) return o.ger;
    var inf = esBase(lemma);
    if (has(ES_GER_IRR, inf)) return ES_GER_IRR[inf];
    var cls = stripAcc(inf.slice(-2)), stem = inf.slice(0, -2);
    if (cls === "ar") return stem + "ando";
    if (/[aeiou]$/.test(stem) && !/[gq]u$/.test(stem)) return stem + "yendo";
    if (cls === "ir") stem = esStamwissel(lemma, stem);
    if (/(ñ|ll)$/.test(stem)) return stem + "endo";
    return stem + "iendo";
  }
  // Voltooid deelwoord: vaste uitzonderingen, ook in samenstellingen (componer -> compuesto, devolver -> devuelto).
  var ES_PP_IRR = { hacer: "hecho", decir: "dicho", ver: "visto", escribir: "escrito", volver: "vuelto", poner: "puesto", abrir: "abierto",
    romper: "roto", ir: "ido", ser: "sido", estar: "estado", morir: "muerto", resolver: "resuelto", cubrir: "cubierto", freír: "frito",
    imprimir: "impreso", proveer: "provisto", prever: "previsto", satisfacer: "satisfecho", predecir: "predicho", contradecir: "contradicho" };
  var ES_PP_STAART = [["poner", "puesto"], ["volver", "vuelto"], ["solver", "suelto"], ["hacer", "hecho"], ["scribir", "scrito"],
    ["cubrir", "cubierto"], ["abrir", "abierto"], ["romper", "roto"]];
  function esPP(lemma) {
    var v = VERB[lemma] || {}, o = v.es || {};
    if (o.pp) return o.pp;
    var inf = esBase(lemma);
    if (has(ES_PP_IRR, inf)) return ES_PP_IRR[inf];
    for (var i = 0; i < ES_PP_STAART.length; i++) {
      var st = ES_PP_STAART[i];
      if (inf.length > st[0].length && inf.slice(-st[0].length) === st[0]) return inf.slice(0, -st[0].length) + st[1];
    }
    var cls = stripAcc(inf.slice(-2)), stem = inf.slice(0, -2);
    if (cls === "ar") return stem + "ado";
    if (/[aeo]$/.test(stem)) return stem + "ído";     // leído, creído, oído
    return stem + "ido";
  }
  var HABER = ["he", "has", "ha", "hemos", "habéis", "han"];

  // Index Spaanse vormen -> [{ v, tense, p }]
  var ESF = {}, ESFF = {};
  function addEs(form, v, tense, p) {
    if (!form) return;
    var k = low(form), kf = fold(form);
    (ESF[k] = ESF[k] || []).push({ v: v, tense: tense, p: p });
    if (kf !== "se") (ESFF[kf] = ESFF[kf] || []).push({ v: v, tense: tense, p: p });
  }
  Object.keys(VERB).forEach(function (lemma) {
    if (lemma === "tener que" || lemma === "tener permiso") return;
    ["pres", "pret", "imp"].forEach(function (t) {
      for (var p = 0; p < 6; p++) {
        var f = esForm(lemma, t, p);
        if (f && !(t === "imp" && !((VERB[lemma].es || {}).imp))) addEs(f, lemma, t, p);
        else if (f && t === "imp") addEs(f, lemma, t, p);
      }
    });
  });
  var GERIDX = {}, PPIDX = {}, INFIDX = {};
  Object.keys(VERB).forEach(function (lemma) {
    if (/ /.test(lemma)) return;
    GERIDX[fold(esGer(lemma))] = GERIDX[fold(esGer(lemma))] || lemma;
    PPIDX[fold(esPP(lemma))] = PPIDX[fold(esPP(lemma))] || lemma;
    INFIDX[fold(esBase(lemma))] = INFIDX[fold(esBase(lemma))] || lemma;
  });
  // wederkerende infinitieven hebben voorrang voor llamar(se) e.d. alleen als het voornaamwoord erbij staat
  INFIDX.llamar = "llamar"; INFIDX.sentir = "sentirse"; INFIDX.levantar = "levantarse"; INFIDX.duchar = "ducharse";
  INFIDX.acostar = "acostarse"; INFIDX.quedar = "quedarse";

  // ---- Engels
  var EN_PP = { be: "been", have: "had", go: "gone", do: "done", say: "said", see: "seen", come: "come", eat: "eaten", drink: "drunk",
    sleep: "slept", buy: "bought", read: "read", write: "written", speak: "spoken", know: "known", think: "thought", want: "wanted",
    understand: "understood", find: "found", lose: "lost", forget: "forgotten", take: "taken", give: "given", sing: "sung", swim: "swum",
    run: "run", drive: "driven", pay: "paid", get: "got", feel: "felt", send: "sent", cost: "cost", believe: "believed" };
  function enS3(e) { if (e.s3) return e.s3; var b = e.b; if (/(s|sh|ch|x|z|o)$/.test(b)) return b + "es"; if (/[^aeiou]y$/.test(b)) return b.slice(0, -1) + "ies"; return b + "s"; }
  function enPast(e) { if (e.past) return e.past; var b = e.b; if (/e$/.test(b)) return b + "d"; if (/[^aeiou]y$/.test(b)) return b.slice(0, -1) + "ied"; return b + "ed"; }
  function enPPf(e) { if (e.pp) return e.pp; return has(EN_PP, e.b) ? EN_PP[e.b] : enPast(e); }
  function enIng(e) { if (e.ing) return e.ing; var b = e.b; if (/ie$/.test(b)) return b.slice(0, -2) + "ying"; if (/[^e]e$/.test(b)) return b.slice(0, -1) + "ing"; return b + "ing"; }

  // ---- Duits
  function deStem(inf) { return /[^e]n$/.test(inf) && /(el|er)n$/.test(inf) ? inf.slice(0, -1) : inf.replace(/en$/, ""); }
  function dePres(d, p) {
    if (d.pres) return split6(d.pres)[p];
    var st = deStem(d.inf);
    var e = /(d|t|chn|ffn|gn|dm|tm)$/.test(st);
    var sib = /(s|ß|z|x)$/.test(st);
    var end = ["e", (sib ? "t" : (e ? "est" : "st")), (e ? "et" : "t"), "en", (e ? "et" : "t"), "en"][p];
    return st + end;
  }
  function dePP(d) {
    if (d.pp) return d.pp;
    var inf = d.inf, st = deStem(inf);
    var t = /(d|t|chn|ffn|gn)$/.test(st) ? "et" : "t";
    if (/ieren$/.test(inf) || /^(be|ver|er|ent|zer|ge|emp|miss)/.test(inf)) return st + t;
    return (d.sep || "") + "ge" + st + t;
  }
  function deInf(d) { return (d.sep || "") + d.inf; }
  function dePrt(d, p) { return d.prt ? split6(d.prt)[p] : null; }

  // ---- Frans
  function frPres(f, p) {
    if (f.pres) return split6(f.pres)[p];
    var inf = f.inf;
    if (!/er$/.test(inf)) return null;
    var st = inf.slice(0, -2);
    var e = ["e", "es", "e", "ons", "ez", "ent"][p];
    if (p === 3 && /g$/.test(st)) return st + "eons";
    if (p === 3 && /c$/.test(st)) return st.slice(0, -1) + "çons";
    return st + e;
  }
  function frPP(f) { if (f.pp) return f.pp; return /er$/.test(f.inf) ? f.inf.slice(0, -2) + "é" : null; }
  var FR_AVOIR = ["ai", "as", "a", "avons", "avez", "ont"], FR_ETRE = ["suis", "es", "est", "sommes", "êtes", "sont"];
  var FR_ALLER = ["vais", "vas", "va", "allons", "allez", "vont"];
  var DE_HABEN = ["habe", "hast", "hat", "haben", "habt", "haben"], DE_SEIN = ["bin", "bist", "ist", "sind", "seid", "sind"];
  var DE_WERDEN = ["werde", "wirst", "wird", "werden", "werdet", "werden"];

  // Persoon in de doeltaal (u/ustedes -> Sie/vous)
  function persFor(lang, s) {
    if (!s.formal) return s.p;
    if (lang === "de") return 5;
    if (lang === "fr") return 4;
    return s.p;
  }

  // Werkwoorden met vast voorzetsel: Spaans lemma -> voorzetsel per taal (de: [voorzetsel, naamval])
  // Voorzetsels met de tweede naamval in het Duits (wegen, trotz, während, statt, innerhalb, außerhalb)
  var GENP = {
    "a causa de": { en: "because of", de: "wegen", fr: "à cause de" },
    "a pesar de": { en: "despite", de: "trotz", fr: "malgré" },
    "durante": { en: "during", de: "während", fr: "pendant" },
    "en lugar de": { en: "instead of", de: "statt", fr: "au lieu de" },
    "dentro de": { en: "inside", de: "innerhalb", fr: "à l'intérieur de" },
    "fuera de": { en: "outside", de: "außerhalb", fr: "en dehors de" },
    // plaats (Duits met de derde naamval): debajo de la mesa = under the table = unter dem Tisch = sous la table
    "debajo de": { en: "under", de: "unter", deCase: "dat", fr: "sous" },
    "detrás de": { en: "behind", de: "hinter", deCase: "dat", fr: "derrière" },
    "delante de": { en: "in front of", de: "vor", deCase: "dat", deIn: false, fr: "devant" },
    "al lado de": { en: "next to", de: "neben", deCase: "dat", fr: "à côté de" },
    "entre": { en: "between", de: "zwischen", deCase: "dat", fr: "entre" }
  };
  var PV = {
    soñar: { es: "con", en: "about", de: ["von", "dat"], fr: "de" },
    depender: { es: "de", en: "on", de: ["von", "dat"], fr: "de" },
    participar: { es: "en", en: "in", de: ["an", "dat"], fr: "à" },
    preguntar: { es: "por", en: "about", de: ["nach", "dat"], fr: "sur" },
    invitar: { es: "a", en: "to", de: ["zu", "dat"], fr: "à" },
    pertenecer: { es: "a", en: "to", de: ["zu", "dat"], fr: "à" },
    dudar: { es: "de", en: "", de: ["an", "dat"], fr: "de" },
    consistir: { es: "en", en: "of", de: ["aus", "dat"], fr: "en" },
    contribuir: { es: "a", en: "to", de: ["zu", "dat"], fr: "à" },
    advertir: { es: "de", en: "about", de: ["vor", "dat"], fr: "de" },
    felicitar: { es: "por", en: "on", de: ["zu", "dat"], fr: "pour" },
    comparar: { es: "con", en: "with", de: ["mit", "dat"], fr: "avec" },
    reflexionar: { es: "sobre", en: "about", de: ["über", "acc"], fr: "sur" },
    creer: { es: "en", en: "in", de: ["an", "acc"], fr: "en" },
    empezar: { es: "con", en: "with", de: ["mit", "dat"], fr: "avec" },
    interesarse: { es: "por", en: "in", de: ["für", "acc"], fr: "à" },
    alegrarse: { es: "de", en: "about", de: ["über", "acc"], fr: "de" },
    adaptar: { es: "a", en: "to", de: ["an", "acc"], fr: "à" },
    acordarse: { es: "de", en: "", de: ["an", "acc"], fr: "de" },
    acostumbrarse: { es: "a", en: "", de: ["an", "acc"], fr: "à" },
    referirse: { es: "a", en: "to", de: ["auf", "acc"], fr: "à" },
    concentrarse: { es: "en", en: "on", de: ["auf", "acc"], fr: "sur" },
    reaccionar: { es: "a", en: "to", de: ["auf", "acc"], fr: "à" },
    especializarse: { es: "en", en: "in", de: ["auf", "acc"], fr: "dans" },
    confiar: { es: "en", en: "", de: ["auf", "acc"], fr: "à" },
    renunciar: { es: "a", en: "", de: ["auf", "acc"], fr: "à" },
    prepararse: { es: "para", en: "for", de: ["auf", "acc"], fr: "à" },
    preparar: { es: "para", en: "for", de: ["auf", "acc"], fr: "à" },
    decidirse: { es: "por", en: "on", de: ["für", "acc"], fr: "pour" },
    disculparse: { es: "por", en: "for", de: ["für", "acc"], fr: "de" },
    luchar: { es: "por", en: "for", de: ["für", "acc"], fr: "pour" },
    protestar: { es: "contra", en: "against", de: ["gegen", "acc"], fr: "contre" },
    invertir: { es: "en", en: "in", de: ["in", "acc"], fr: "dans" },
    disfrutar: { es: "de", en: "", de: ["", "gen"], fr: "de" },
    enamorarse: { es: "de", en: "with", de: ["in", "acc"], fr: "de" },
    enfadarse: { es: "por", en: "about", de: ["über", "acc"], fr: "de" },
    informar: { es: "sobre", en: "on", de: ["über", "acc"], fr: "sur" },
    quejarse: { es: "de", en: "about", de: ["über", "acc"], fr: "de" },
    discutir: { es: "sobre", en: "", de: ["über", "acc"], fr: "de" },
    reírse: { es: "de", en: "at", de: ["über", "acc"], fr: "de" },
    sorprenderse: { es: "de", en: "at", de: ["über", "acc"], fr: "de" },
    informarse: { es: "sobre", en: "about", de: ["über", "acc"], fr: "sur" },
    ocuparse: { es: "de", en: "of", de: ["um", "acc"], fr: "de" },
    preocuparse: { es: "por", en: "about", de: ["um", "acc"], fr: "pour" },
    quedar: { es: "con", en: "", de: ["mit", "dat"], fr: "" },
    unir: { es: "con", en: "with", de: ["mit", "dat"], fr: "à" },
    recuperarse: { es: "de", en: "from", de: ["von", "dat"], fr: "de" },
    contar: { es: "de", en: "about", de: ["von", "dat"], fr: "de" },
    tratar: { es: "de", en: "with", de: ["von", "dat"], fr: "de" },
    separarse: { es: "de", en: "from", de: ["von", "dat"], fr: "de" },
    convencer: { es: "de", en: "of", de: ["von", "dat"], fr: "de" },
    diferir: { es: "de", en: "from", de: ["von", "dat"], fr: "de" },
    despedirse: { es: "de", en: "to", de: ["von", "dat"], fr: "de" },
    tender: { es: "a", en: "to", de: ["zu", "dat"], fr: "à" },
    sufrir: { es: "de", en: "from", de: ["an", "dat"], fr: "de" },
    ayudar: { es: "con", en: "with", de: ["bei", "dat"], fr: "à" },
    pensar: { es: "en", en: "about", de: ["an", "acc"], fr: "à" }
  };
  // Andere woorden voor een bestaand bijvoeglijk naamwoord (sick -> enfermo), alleen voor het herkennen
  (L.ADJ_ALIAS || []).forEach(function (x) {
    var m = /^(en|de|fr):(.+)=(.+)$/.exec(x); if (!m || !has(ADJ, m[3])) return;
    addA(m[1], m[2], m[3]); if (m[1] === "fr") addA("fr", frAdjPl(m[2]), m[3]);
  });
  // Voltooid deelwoord als bijvoeglijk naamwoord (The shop is closed, Le magasin est fermé, Das Geschäft ist geschlossen):
  // voor elk werkwoord met een lijdend voorwerp dat nog geen eigen bijvoeglijk naamwoord heeft; als toestand (estar).
  var PP_NIET = {};
  ("ser estar haber tener ir venir poder deber querer saber gustar encantar parecer quedar llegar salir volver entrar pasar ocurrir " +
   "vivir morir nacer dormir caminar correr andar viajar trabajar llover nevar soler necesitar hacer decir dar " +
   "llamar esperar costar depender pertenecer actuar sufrir girar mirar escuchar soñar preguntar sentir jugar bailar cantar descansar").split(" ").forEach(function (v) { PP_NIET[v] = 1; });
  Object.keys(VERB).forEach(function (v) {
    if (/ /.test(v) || /se$/.test(v) || PP_NIET[v]) return;
    var o = VERB[v]; if (!o.en || !o.de || !o.fr) return;
    if (o.en.prt || o.de.aux === "s" || o.fr.aux === "e") return;                        // aussteigen, get off, descendre: geen toestand
    if (o.en.past && !o.en.pp && !has(EN_PP, o.en.b)) return;                             // onregelmatig zonder bekend deelwoord
    var es; try { es = esPP(v); } catch (e) { return; }
    if (!es || !/o$/.test(es) || has(ADJ, es)) return;
    var en = enPPf(o.en), de = dePP(o.de), fr = frPP(o.fr);
    if (!en || !de || !fr || / /.test(de)) return;
    if (has(AIDX.en, low(en)) || has(AIDX.de, low(de)) || has(AIDX.fr, low(fr))) return;
    var a = { es: es, en: en, de: de, frm: fr, frf: /e$/.test(fr) ? fr : fr + "e", estar: true, before: false, pp: v };
    ADJ[es] = a;
    addA("en", en, es); addA("de", de, es); addA("fr", a.frm, es); addA("fr", a.frf, es); addA("fr", frAdjPl(a.frm), es); addA("fr", frAdjPl(a.frf), es);
    ["e", "en", "er", "es", "em"].forEach(function (s) { addA("de", deAdjStem(de) + s, es); });
  });

  return {
    PV: PV,
    GENP: GENP,
    L: L, fold: fold, low: low, cap: cap, has: has, split6: split6, normKey: normKey, enKey: enKey, stripAcc: stripAcc,
    NOUN: NOUN, NIDX: NIDX, PERSON: PERSON, PROF: PROF, enPlural: enPlural, frPlural: frPlural, dePlural: dePlural,
    esFem: esFem, esPlural: esPlural, esArt: esArt, esAdj: esAdj, STRESSED_A: STRESSED_A,
    ADJ: ADJ, AIDX: AIDX, AP: AP, APT: APT, SER_ESTAR: SER_ESTAR, frAdjPl: frAdjPl, deAdjStem: deAdjStem,
    NAT: NAT, NATIDX: NATIDX, LANG: LANG, LANGIDX: LANGIDX, PLACE: PLACE, PIDX: PIDX,
    HOUDER: HOUDER, BIJ: BIJ, LIJF: LIJF, LIJF_V: LIJF_V, PIJN: PIJN, PIJN_ES: PIJN_ES, DUR: DUR, durIn: durIn, durUit: durUit, NLIDX: NLIDX, ADV: ADV, ADVIDX: ADVIDX, TENER: TENER, TIDX: TIDX, WEATHER: WEATHER, WIDX: WIDX, FIXED: FIXED, FIDX: FIDX,
    VERB: VERB, esForm: esForm, esGer: esGer, esPP: esPP, HABER: HABER, REFL_ES: REFL_ES, esIsRefl: esIsRefl, esBase: esBase,
    ESF: ESF, ESFF: ESFF, GERIDX: GERIDX, PPIDX: PPIDX, INFIDX: INFIDX,
    enS3: enS3, enPast: enPast, enPPf: enPPf, enIng: enIng,
    dePres: dePres, dePP: dePP, deInf: deInf, dePrt: dePrt, DE_HABEN: DE_HABEN, DE_SEIN: DE_SEIN, DE_WERDEN: DE_WERDEN,
    frPres: frPres, frPP: frPP, FR_AVOIR: FR_AVOIR, FR_ETRE: FR_ETRE, FR_ALLER: FR_ALLER, persFor: persFor
  };
})();
