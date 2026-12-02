// Maakt js/zin-lex-groot.js: extra woordenschat voor de zinsbouw, uit Wiktionary (kaikki.org, CC BY-SA 4.0).
// Een woord komt er alleen in als Wiktionary én de woordenlijst van de app het eens zijn over de vertaling
// (driehoek via de Engelse betekenis), in Spaans, Engels, Duits en Frans. Vervoegingen en meervouden worden
// vergeleken met de regels van de app zelf (zin-core.js); alleen afwijkingen worden opgeslagen.
// Gebruik (vanuit de bronmap): node tests/maak_lex_groot.js <map met kaikki-uittreksels> <app.json>
// app.json: { DICTS, REVS } uit de app (zie tests/maak_lex_groot_export.py).
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const KAIKKI = process.argv[2] || "/tmp/kaikki/uit";
const APP = JSON.parse(fs.readFileSync(process.argv[3] || "/home/claude/data/app.json", "utf8"));
const JS = path.join(__dirname, "..", "js") + "/";
global.window = global;
for (const f of ["dict.js", "dict-extra.js", "dict-pdf.js", "dict-wiki.js", "zin-gender.js", "zin-lex.js", "zin-core.js"])
  vm.runInThisContext(fs.readFileSync(JS + f, "utf8").replace(/^var (\w+)/mg, "global.$1"), { filename: f });
const C = global.ZINC, L = global.ZIN_LEX;

// ---------- Wiktionary inlezen ----------
function lees(naam) {
  const p = path.join(KAIKKI, naam + ".jsonl"), uit = new Map();
  if (!fs.existsSync(p)) return uit;
  for (const regel of fs.readFileSync(p, "utf8").split("\n")) {
    if (!regel) continue;
    const d = JSON.parse(regel), k = d.w;
    if (!uit.has(k)) uit.set(k, { w: k, forms: [], head: [], gl: [] });
    const e = uit.get(k);
    if (d.forms.length > e.forms.length) e.forms = d.forms;
    e.head = e.head.concat(d.head || []); e.gl = e.gl.concat(d.gl || []);
  }
  return uit;
}
const W = {};
for (const t of ["es", "en", "de", "fr", "nl"]) for (const s of ["verb", "noun", "adj"]) W[t + s] = lees(t + "-" + s);
const WES = JSON.parse(fs.readFileSync(path.join(__dirname, "wikt-es-ww.json"), "utf8"));
function vind(map, w) { return map.get(w) || map.get(w.charAt(0).toUpperCase() + w.slice(1)) || map.get(w.toLowerCase()) || null; }

// ---------- betekenissen ----------
function schoon(g) { return g.replace(/\([^)]*\)/g, " ").replace(/\[[^\]]*\]/g, " ").toLowerCase(); }
function wwBetekenis(e, n) {            // "to rent, hire; to let" -> rent, hire, let (alleen het eerste woord na "to")
  const uit = [];
  for (const g of e.gl.slice(0, n || 2)) for (const deel of schoon(g).split(/[,;]/)) {
    const m = /^\s*(?:to\s+)?([a-z]+)\s*$/.exec(deel.trim().startsWith("to ") ? deel : "");
    if (m && !uit.includes(m[1])) uit.push(m[1]);
  }
  return uit;
}
function znwBetekenis(e, n) {           // "car, automobile" -> car, automobile
  const uit = [];
  for (const g of e.gl.slice(0, n || 2)) for (const deel of schoon(g).split(/[,;]/)) {
    const w = deel.trim().replace(/^(a|an|the)\s+/, "");
    if (/^[a-z]+( [a-z]+)?$/.test(w) && !uit.includes(w)) uit.push(w);
  }
  return uit;
}
function bnwBetekenis(e) { return znwBetekenis(e, 1); }
// Woorden die de zinsbouw al apart regelt of die te veel betekenissen hebben
const STOP_ADJ = new Set("solo medio primero segundo tercero último mismo otro propio cierto todo mucho poco tanto bastante demasiado varios cada alguno ninguno cualquiera junto único doble triple claro seguro libre lleno vacío nuevo viejo cuarto quinto sexto séptimo octavo noveno décimo".split(" "));

// ---------- woordenlijst van de app ----------
const D = APP.DICTS, R = APP.REVS;
function low(s) { return String(s || "").toLowerCase().trim(); }
function zonderLidwoord(s) { return low(s).replace(/^(der|die|das|le|la|les|l'|el|un|une|a|an|the|to)\s*/, ""); }
// alle woorden in taal l die de app aan het Spaanse woord es koppelt
function koppel(l, es) {
  const uit = new Set();
  const r = R[l] && R[l][es]; if (r) uit.add(zonderLidwoord(r));
  for (const k in D[l]) if (low(D[l][k]) === es) uit.add(zonderLidwoord(k));
  return [...uit];
}

// ---------- vormen uit Wiktionary ----------
function vorm(e, nodig, verboden) {
  if (!e) return null;
  for (const f of e.forms) {
    const t = new Set(f.t);
    if (nodig.every(x => t.has(x)) && !(verboden || []).some(x => t.has(x))) return f.f;
  }
  return null;
}
const ZES = [["first-person", "singular"], ["second-person", "singular"], ["third-person", "singular"],
  ["first-person", "plural"], ["second-person", "plural"], ["third-person", "plural"]];
function tabel(e, tijd, weg) {
  const rij = ZES.map(pn => vorm(e, ["indicative", tijd, ...pn], weg));
  return rij.every(Boolean) ? rij : null;
}
const NIET = ["subjunctive", "subjunctive-i", "subjunctive-ii", "imperative", "archaic", "dialectal", "rare", "formal", "vos-form", "Flanders", "colloquial"];

// ---------- werkwoorden ----------
const VERB = C.VERB, uitVerb = {}, nlExtra = [], esNl = {};
let telV = { kandidaat: 0, opgenomen: 0 };
function enEntry(E) {
  const e = vind(W.enverb, E); if (!e) return null;
  const o = { b: E };
  const s3 = vorm(e, ["present", "singular", "third-person"], NIET), past = vorm(e, ["past"], ["participle", ...NIET]);
  const pp = vorm(e, ["participle", "past"], NIET), ing = vorm(e, ["participle", "present"], NIET);
  if (!s3 || !past || !ing) return null;
  if (s3 !== C.enS3({ b: E })) o.s3 = s3;
  if (past !== C.enPast({ b: E })) o.past = past;
  if (ing !== C.enIng({ b: E })) o.ing = ing;
  if (pp && pp !== C.enPPf(o)) o.pp = pp;
  return o;
}
function deEntry(Dw) {
  const e = vind(W.deverb, Dw); if (!e) return null;
  const pres = tabel(e, "present", NIET); if (!pres) return null;
  const pp = vorm(e, ["participle", "past"], NIET); if (!pp) return null;
  const aux = vorm(e, ["auxiliary"]) === "sein" ? "s" : "haben";
  let inf = Dw.toLowerCase(), sep = null;
  const sp = pres[2].split(" ");
  if (sp.length === 2) { sep = sp[1]; if (!inf.startsWith(sep)) return null; inf = inf.slice(sep.length); }
  else if (pres.some(f => / /.test(f))) return null;
  const o = { inf: inf };
  if (sep) o.sep = sep;
  const p6 = pres.map(f => f.split(" ")[0]);
  if (p6.some((f, i) => f !== C.dePres(o, i))) o.pres = p6.join(" ");
  if (pp !== C.dePP(o)) o.pp = pp;
  o.aux = aux;
  return o;
}
function frEntry(F) {
  const e = vind(W.frverb, F); if (!e) return null;
  const pres = tabel(e, "present", NIET); if (!pres) return null;
  const pp = vorm(e, ["participle", "past"], NIET); if (!pp) return null;
  const etre = e.forms.some(f => f.f === "être + past participle");
  const o = { inf: F };
  if (pres.some((f, i) => f !== C.frPres(o, i))) o.pres = pres.join(" ");
  if (pp !== C.frPP(o)) o.pp = pp;
  o.aux = etre ? "e" : "a";
  return o;
}
function esEntry(V) {
  const w = WES[V]; if (!w || !w.pret || !w.imp) return null;
  VERB[V] = { es: {} };                       // tijdelijk, zodat de regels van de app de vormen maken
  const o = VERB[V].es;
  for (const t of ["pres", "pret", "imp"]) {
    if (w[t].some(f => f === "-")) { delete VERB[V]; return null; }
    if (w[t].some((f, p) => C.esForm(V, t, p) !== f)) o[t] = w[t].join(" ");
  }
  if (w.ger && C.esGer(V) !== w.ger) o.ger = w.ger;
  if (w.pp && C.esPP(V) !== w.pp) o.pp = w.pp;
  delete VERB[V];
  return o;
}
const bestaandNl = new Set(); {
  const nles = fs.readFileSync(JS + "nl-es.js", "utf8");
  for (const m of nles.matchAll(/^\s{4}([a-zë]+):\s*\{ es:/mg)) bestaandNl.add(m[1]);
  for (const m of nles.matchAll(/\["([a-zë]+)", "[^"]*", "[^"]*", "/g)) bestaandNl.add(m[1]);
}
const bestaandEsNl = new Set(); {
  const esnl = fs.readFileSync(JS + "es-nl.js", "utf8");
  for (const m of esnl.matchAll(/^\s{4}"?([a-záéíóúñ ]+)"?:\s*\{ es: \[/mg)) bestaandEsNl.add(m[1]);
}
// Werkwoorden die de zinsbouw anders moet opbouwen (onderwerp "het", duur, "gustar"-type): niet automatisch opnemen
const ES_APART = new Set("durar tardar costar valer ocurrir suceder bastar faltar sobrar doler importar parecer quedar interesar molestar encantar gustar apetecer convenir tocar caber".split(" "));
// Woorden die een met de hand ingevoerd werkwoord al gebruikt, mogen niet naar een tweede Spaans werkwoord wijzen
const HAND = { en: new Set(), de: new Set(), fr: new Set() };
for (const k in VERB) { const v = VERB[k]; if (v.en) HAND.en.add(v.en.b); if (v.de) HAND.de.add((v.de.sep || "") + v.de.inf); if (v.fr) HAND.fr.add(v.fr.inf); }
for (const V of Object.keys(WES).sort()) {
  if (VERB[V] || / /.test(V) || /se$/.test(V) || ES_APART.has(V)) continue;
  const ev = vind(W.esverb, V); if (!ev) continue;
  telV.kandidaat++;
  const enLinks = koppel("en", V), betek = wwBetekenis(ev);
  const E = betek.find(x => enLinks.includes(x)); if (!E) continue;
  const en = enEntry(E); if (!en) continue;
  const kies = (l, map, maak) => {
    for (const k of koppel(l, V)) {
      const e = vind(map, k); if (!e || !wwBetekenis(e).includes(E)) continue;
      const o = maak(e.w); if (o) return o;
    }
    return null;
  };
  const de = kies("de", W.deverb, deEntry), fr = kies("fr", W.frverb, frEntry); if (!de || !fr) continue;
  if (HAND.en.has(en.b) || HAND.de.has((de.sep || "") + de.inf) || HAND.fr.has(fr.inf)) continue;
  const es = esEntry(V); if (!es) continue;
  HAND.en.add(en.b); HAND.de.add((de.sep || "") + de.inf); HAND.fr.add(fr.inf);   // ook geen twee nieuwe op hetzelfde woord
  const ent = { en: en, de: de, fr: fr }; if (Object.keys(es).length) ent.es = es;
  uitVerb[V] = ent; telV.opgenomen++;
}
// Nederlands bij alle werkwoorden met een Engelse betekenis (bestaande en nieuwe)
VERB.__tijdelijk = null; delete VERB.__tijdelijk;
for (const V of Object.keys(uitVerb)) VERB[V] = uitVerb[V];
let telNl = 0;
for (const V of Object.keys(VERB).sort()) {
  if (/ /.test(V) || /se$/.test(V) || !VERB[V].en) continue;
  const E = VERB[V].en.b;
  for (const k of koppel("nl", V)) {
    if (bestaandNl.has(k) || / /.test(k)) continue;
    const e = vind(W.nlverb, k); if (!e || !wwBetekenis(e).includes(E)) continue;
    const ik = vorm(e, ["first-person", "present", "singular"], NIET), hij = vorm(e, ["present", "singular", "third-person"], NIET);
    if (!ik || !hij || / /.test(ik) || / /.test(hij)) continue;
    const es6 = [0, 1, 2, 3, 5, 5].map(p => C.esForm(V, "pres", p));
    if (es6.some(f => !f)) continue;
    nlExtra.push([k, ik, hij, V, es6]); bestaandNl.add(k);
    if (!bestaandEsNl.has(V)) { esNl[V] = { es: [0, 1, 2, 3, 5].map(p => C.esForm(V, "pres", p)), d: [ik, hij, hij, k], inf: k }; bestaandEsNl.add(V); }
    telNl++; break;
  }
}
for (const V of Object.keys(uitVerb)) delete VERB[V];

// ---------- zelfstandige naamwoorden ----------
const bestaandN = new Set(Object.keys(C.NOUN)), uitNoun = [], genEs = [], NBEZET = new Set();
let telN = { kandidaat: 0, opgenomen: 0 };
function geslacht(e, talen) {
  for (const h of e.head) { const m = new RegExp("^\\S+(?: \\S+)? (" + talen + ")\\b").exec(h); if (m) return m[1]; }
  return null;
}
function meervoud(e) { return vorm(e, ["plural"], ["archaic", "dialectal", "rare", "nonstandard", "definite", "genitive", "dative", "accusative"]) || vorm(e, ["nominative", "plural"], ["archaic"]); }
for (const [N, en0] of W.esnoun) {
  if (bestaandN.has(N) || / /.test(N) || N !== N.toLowerCase()) continue;
  const g = geslacht(en0, "m|f"); if (!g || en0.head.some(h => /\bm or f\b|\bf or m\b|\bby sense\b|\bm pl\b|\bf pl\b/.test(h))) continue;
  telN.kandidaat++;
  const enLinks = koppel("en", N), betek = znwBetekenis(en0);
  const E = betek.find(x => enLinks.includes(x) && !/ /.test(x)); if (!E) continue;
  const ee = vind(W.ennoun, E); if (!ee) continue;
  const eunc = ee.head.some(h => /uncountable/.test(h) && !/countable and uncountable|usually uncountable/.test(h));
  const epl = meervoud(ee);
  let enV;
  if (eunc && !epl) enV = E + "~"; else if (!epl) continue; else enV = epl === C.enPlural({ en: E }) ? E : E + "/" + epl;
  let de = null, fr = null;
  for (const k of koppel("de", N)) {
    const e = vind(W.denoun, k); if (!e || !znwBetekenis(e).includes(E)) continue;
    const dg = geslacht(e, "m|f|n"); if (!dg) continue;
    const pl = meervoud(e); const geen = e.head.some(h => /no plural|uncountable/.test(h));
    if (!pl && !geen) continue;
    de = e.w + " " + dg + " " + (pl ? (pl === e.w ? "=" : pl) : "-"); break;
  }
  for (const k of koppel("fr", N)) {
    const e = vind(W.frnoun, k); if (!e || !znwBetekenis(e).includes(E) || / /.test(e.w)) continue;
    const fg = geslacht(e, "m|f"); if (!fg) continue;
    const pl = meervoud(e); if (!pl) continue;
    fr = e.w + " " + fg + (pl === C.frPlural({ fr: e.w }) ? "" : " " + pl); break;
  }
  if (!de || !fr) continue;
  const dk = de.split(" ")[0].toLowerCase(), fk = fr.split(" ")[0].toLowerCase();
  if (C.NIDX.en[E.toLowerCase()] || C.NIDX.de[dk] || C.NIDX.fr[fk] || NBEZET.has("en:" + E) || NBEZET.has("de:" + dk) || NBEZET.has("fr:" + fk)) continue;
  NBEZET.add("en:" + E); NBEZET.add("de:" + dk); NBEZET.add("fr:" + fk);
  uitNoun.push(N + "|" + enV + "|" + de + "|" + fr); bestaandN.add(N); telN.opgenomen++;
  if ((g === "f") !== C.esFem(N)) genEs.push(N + "=" + g);
}

// ---------- bijvoeglijke naamwoorden ----------
const bestaandA = new Set(Object.keys(C.ADJ)), uitAdj = [], ABEZET = new Set();
let telA = { kandidaat: 0, opgenomen: 0 };
for (const [A, ea] of W.esadj) {
  if (bestaandA.has(A) || / /.test(A) || !/o$/.test(A) || STOP_ADJ.has(A)) continue;     // alleen -o/-a, die de regels van de app al buigen
  if (ea.gl.slice(0, 1).some(g => /^[A-Z]/.test(g.trim()) && /\b(Spain|Italy|France|Germany|language|people|nationality)\b/.test(g))) continue;
  telA.kandidaat++;
  const enLinks = koppel("en", A), betek = bnwBetekenis(ea);
  const E = betek.find(x => enLinks.includes(x) && !/ /.test(x)); if (!E || /^[A-Z]/.test(E)) continue;
  if (ea.gl.length && /^[A-Z]/.test(ea.gl[0]) && new RegExp("\\b" + E + "\\b", "i").test(ea.gl[0]) && !new RegExp("\\b" + E + "\\b").test(ea.gl[0])) continue;
  let de = null, frm = null, frf = null;
  for (const k of koppel("de", A)) { const e = vind(W.deadj, k); if (e && bnwBetekenis(e).includes(E) && !/ /.test(k)) { de = e.w; break; } }
  for (const k of koppel("fr", A)) {
    const e = vind(W.fradj, k); if (!e || !bnwBetekenis(e).includes(E) || / /.test(k)) continue;
    const f = vorm(e, ["feminine", "singular"], ["archaic"]) || vorm(e, ["feminine"], ["plural", "archaic"]);
    if (f) { frm = e.w; frf = f; break; }
  }
  if (!de || !frm) continue;
  // Voltooide deelwoorden als bijvoeglijk naamwoord gaan meestal met estar (está nublado, estoy confundido),
  // behalve een paar die een eigenschap noemen (es complicado, es privado).
  const SER_ADO = new Set("complicado privado adecuado delicado moderado educado sagrado limitado".split(" "));
  const toestand = /(ado|ido)$/.test(A) && !SER_ADO.has(A) ? "e" : "";
  if (C.AIDX.en[E.toLowerCase()] || C.AIDX.de[de.toLowerCase()] || C.AIDX.fr[frm.toLowerCase()] || ABEZET.has("en:" + E) || ABEZET.has("de:" + de) || ABEZET.has("fr:" + frm)) continue;
  ABEZET.add("en:" + E); ABEZET.add("de:" + de); ABEZET.add("fr:" + frm);
  uitAdj.push([A, E, de, frm, frf, toestand].join("|")); bestaandA.add(A); telA.opgenomen++;
}

// ---------- schrijven ----------
const kop = "// Gegenereerd door tests/maak_lex_groot.js uit Wiktionary (kaikki.org, CC BY-SA 4.0) en de woordenlijst van de app.\n" +
  "// Niet met de hand bewerken: pas de generator aan en maak het bestand opnieuw. zin-lex.js wint bij elk woord dat in beide staat.\n";
const inhoud = kop + "var ZIN_LEX_GROOT = {\n" +
  "  VERBS: " + JSON.stringify(uitVerb) + ",\n" +
  "  NOUNS: " + JSON.stringify(uitNoun) + ",\n" +
  "  ADJS: " + JSON.stringify(uitAdj) + ",\n" +
  "  GEN_ES: " + JSON.stringify(genEs.join("|")) + ",\n" +
  "  NL_EXTRA: " + JSON.stringify(nlExtra) + ",\n" +
  "  ES_NL: " + JSON.stringify(esNl) + "\n};\n";
fs.writeFileSync(JS + "zin-lex-groot.js", inhoud);
console.log("werkwoorden", telV, "nederlands", telNl, "zelfst.nw.", telN, "bijv.nw.", telA, "bytes", Buffer.byteLength(inhoud));
