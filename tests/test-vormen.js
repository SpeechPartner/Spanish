// Toetst js/vormen.js: Spaanse werkwoordsvormen -> infinitief, samenstellingen splitsen, vervoegingen in de eigen taal.
// Draaien vanuit de bronmap: node tests/test-vormen.js
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
global.window = global;
const JS = path.join(__dirname, "..", "js") + "/";
for (const f of ["dict.js", "zin-gender.js", "zin-lex-groot.js", "zin-lex.js", "zin-core.js", "vormen.js"])
  vm.runInThisContext(fs.readFileSync(JS + f, "utf8").replace(/^var (\w+)/mg, "global.$1"), { filename: f });
let fout = 0;
function check(n, ok, x) { console.log((ok ? "ok   " : "FOUT ") + "vormen: " + n + (ok ? "" : " -> " + JSON.stringify(x))); if (!ok) fout++; }
const INF = new Set("alquilar cocinar aparcar compartir limpiar ahorrar reservar pedir dormir tener hacer saber venir leer construir seguir oír".split(" "));
const es = w => { const h = ES_LEMMA.herken(w, x => INF.has(x)); return h ? h[0].v : null; };
for (const [f, v] of [["reservamos", "reservar"], ["alquilé", "alquilar"], ["cocinaban", "cocinar"], ["aparcaste", "aparcar"], ["compartimos", "compartir"],
  ["limpió", "limpiar"], ["ahorran", "ahorrar"], ["pidió", "pedir"], ["durmieron", "dormir"], ["tuvimos", "tener"], ["hizo", "hacer"], ["supe", "saber"],
  ["vinieron", "venir"], ["leyó", "leer"], ["construyendo", "construir"], ["siguiendo", "seguir"], ["oyó", "oír"], ["pedido", "pedir"]])
  check("es " + f + " -> " + v, es(f) === v, es(f));
for (const f of ["zzzamos", "casa", "reparamos", "mesa"]) check("es " + f + " -> null", es(f) === null, es(f));
const NL = new Set("trein kaartje boodschappen lijstje huiswerk opdracht keel pijn tandarts afspraak vliegveld bus keer".split(" "));
const DE = new Set("bahnhof uhr zahnarzt termin fahrrad schloss kinder zimmer wochenende ausflug kehr".split(" "));
const sp = (w, l, S) => JSON.stringify(SPLITS.splits(w, l, x => S.has(x)));
for (const [w, d] of [["treinkaartje", ["trein", "kaartje"]], ["boodschappenlijstje", ["boodschappen", "lijstje"]], ["keelpijn", ["keel", "pijn"]],
  ["tandartsafspraak", ["tandarts", "afspraak"]], ["huiswerkopdracht", ["huiswerk", "opdracht"]]]) check("nl " + w, sp(w, "nl", NL) === JSON.stringify(d), sp(w, "nl", NL));
for (const [w, d] of [["Bahnhofsuhr", ["bahnhof", "uhr"]], ["Zahnarzttermin", ["zahnarzt", "termin"]], ["Fahrradschloss", ["fahrrad", "schloss"]],
  ["Wochenendausflug", ["wochenende", "ausflug"]]]) check("de " + w, sp(w, "de", DE) === JSON.stringify(d), sp(w, "de", DE));
check("nl verkeer wordt niet ver + keer", sp("verkeer", "nl", NL) === "null", sp("verkeer", "nl", NL));
check("de Verkehr wordt niet ver + kehr", sp("Verkehr", "de", DE) === "null", sp("Verkehr", "de", DE));
check("nl bus alleen wordt niet gesplitst", sp("bus", "nl", NL) === "null", sp("bus", "nl", NL));
const lem = (w, l, ws) => LEMMA.zoek(w, l, x => ws.includes(x));
for (const [w, l, ws, v] of [["huurde", "nl", ["huren"], "huren"], ["huurden", "nl", ["huren"], "huren"], ["loopt", "nl", ["lopen"], "lopen"], ["leest", "nl", ["lezen"], "lezen"],
  ["leeft", "nl", ["leven"], "leven"], ["gewerkt", "nl", ["werken"], "werken"], ["fietsen", "nl", ["fiets"], "fiets"],
  ["mietete", "de", ["mieten"], null], ["mietest", "de", ["mieten"], "mieten"], ["gemietet", "de", ["mieten"], "mieten"], ["Kinder", "de", ["kind"], "kind"],
  ["loue", "fr", ["louer"], "louer"], ["louons", "fr", ["louer"], "louer"], ["loué", "fr", ["louer"], "louer"], ["finissons", "fr", ["finir"], "finir"],
  ["rented", "en", ["rent"], "rent"], ["stopped", "en", ["stop"], "stop"], ["making", "en", ["make"], "make"], ["cities", "en", ["city"], "city"]])
  check(l + " " + w + " -> " + v, lem(w, l, ws) === v, lem(w, l, ws));
check("nl onbekend blijft null", lem("qwerty", "nl", ["huren"]) === null, lem("qwerty", "nl", ["huren"]));
console.log(fout ? fout + " controle(s) mislukt." : "Alles geslaagd.");
process.exit(fout ? 1 : 0);
