// Taalcontrole (16-12-2026): elke foutsoort uit de taalcontrole krijgt hier een controle,
// zodat dezelfde fout niet terugkomt. Draait over alle vijf apps.
// Gebruik: node tests/test-taal.js /home/claude   (map met spanish, german, french, english, dutch)
const fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = process.argv[2] || path.join(__dirname, "..", "..");
const APPS = ["spanish", "german", "french", "english", "dutch"];
let fout = 0, ok = 0;
function check(naam, goed, info) { if (goed) ok++; else { fout++; console.log("FOUT", naam, info || ""); } }
function lees(app, f) { const p = path.join(ROOT, app, "js", f); return fs.existsSync(p) ? fs.readFileSync(p, "utf8") : ""; }
function literals(src) { return [...src.matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((m) => m[1]); }

// 1. Verboden zinnen: vertaald klinkende of foute vormen die in de taalcontrole zijn vervangen.
const VERBODEN = [
  ["NL ouderwets", /^(Insgelijks\.|Dank je, insgelijks\.)$/],
  ["NL vertaald", /^(Het ga je goed|Ja, het is mijn eerste keer\.|Is dit je eerste keer hier\?|Over wat gaat het tentamen\?|Vergeet me niet op het strand\.)/],
  ["NL je/u door elkaar", /^Help! Help me alstublieft!$/],
  ["DE vertaald", /^(Ja, es ist mein erstes Mal\.|Erzähl mir\.|Erzähl mehr\.|Wirklich danke für deine Hilfe\.|Vergiss mich am Strand nicht\.|Schön dich zu sehen!)$/],
  ["DE grammatica", /Ich habe viel ausgeruht|Das ähnelt keiner Antwort genug/],
  ["DE alleen vrouwelijk", /^Du Arme!/],
  ["FR groet", /^Bon après-midi !( Ça va \?)?$/],
  ["FR mannelijk tegen de gebruiker", /Tu es mis en relation|tu es mis en relation|^Tu es sûr \?|^Tu es sûr de vouloir|^Oui, j'en suis sûr$|Tu n'es pas obligé/],
  ["FR mannelijk in gebruikerszin", /^(Ravi de vous voir\.|Ravi de t'avoir vu\.|Ravi de te voir[.!]?|Content de te voir\.|Je suis perdu\. |Non, je suis déjà venu ici\.|Je suis arrivé hier\.)/],
  ["FR vertaald", /^(Raconte-moi plus\.|Laisse-moi y réfléchir, je te dis\.|Comment est ton travail ou tes études \?)$/],
  ["ES mannelijk tegen de gebruiker", /^(¿Estás seguro\? |Sí, estoy seguro$)/],
  ["EN vertaald", /^(Thank you truly for your help\.|Don't forget me on the beach\.|Tell me\.|Since when has it been like that\?)$/],
];
for (const app of APPS) {
  const bestanden = ["content.js", "nood.js", "situaties.js", "oefenen.js", "app.js", "i18n.js", "i18n-es.js"];
  for (const f of bestanden) {
    const lits = literals(lees(app, f));
    for (const [naam, rx] of VERBODEN) {
      const hit = lits.filter((s) => rx.test(s));
      check(app + "/" + f + ": " + naam, hit.length === 0, hit.slice(0, 3).join(" | "));
    }
  }
}

// 2. Plaatsnamen en personen horen bij het land van de app (geen Spaanse namen of metro in Londen/Parijs).
for (const app of ["german", "french", "english", "dutch"]) check(app + "/oefenen.js: geen Spaanse praktijknaam Sonrisa, ook niet in de vertaling", !/Sonrisa/.test(lees(app, "oefenen.js")));
check("french/oefenen.js: geen Gare d'Austerlitz meer", !/Austerlitz/.test(lees("french", "oefenen.js")));
check("english/oefenen.js: Londen heeft de Tube, geen metro", !/\bthe metro\b(?! is made of chocolate)/i.test(lees("english", "oefenen.js")));

// 3. Hulptekst: het aantal situaties klopt met het situatieboek.
for (const app of APPS) {
  const ctx = {}; vm.createContext(ctx);
  vm.runInContext(lees(app, "situaties.js").replace(/^var SITUATIES/m, "SITUATIES"), ctx);
  const n = ctx.SITUATIES.length;
  for (const f of ["app.js", "content.js", "i18n-es.js"]) {
    const src = lees(app, f);
    const getallen = [...src.matchAll(/(\d+) (situaties|situations|Situationen|situaciones)\b/g)].map((m) => +m[1]);
    check(app + "/" + f + ": hulptekst noemt " + n + " situaties", getallen.every((g) => g === n), getallen.join(","));
  }
  // 4. Situatieboek: per cel hoogstens twee zinnen van hoogstens twaalf woorden; Spaans met ¿ en ¡.
  let lang = [], tekens = [];
  ctx.SITUATIES.forEach((s, si) => (s.r || []).forEach((r, ri) => {
    const cellen = r.slice(1).concat(Object.values(s.v || {}).filter((v, i) => String(i) === String(ri)).flat(2));
    for (const c of r.slice(1)) {
      if (typeof c !== "string") continue;
      const zinnen = c.split(/(?<=[.?!])\s+/).filter(Boolean);
      if (zinnen.length > 2 || zinnen.some((z) => z.split(/\s+/).filter((w) => /\w/.test(w)).length > 12)) lang.push((si + 1) + "/" + ri + " " + c);
    }
    const es = r[5];
    if (typeof es === "string" && ((/\?/.test(es) && !/¿/.test(es)) || (/!/.test(es) && !/¡/.test(es)))) tekens.push((si + 1) + "/" + ri + " " + es);
  }));
  check(app + "/situaties.js: zinnen hoogstens 2 per cel, 12 woorden per zin", lang.length === 0, lang.slice(0, 3).join(" | "));
  check(app + "/situaties.js: Spaans met ¿ en ¡", tekens.length === 0, tekens.slice(0, 3).join(" | "));
}

// 4a. Formele gesprekken (u: true) in het Frans en Duits: geen tu/du-vormen bij de partner of in de goede antwoorden.
const INFORMEEL = { french: /(?<!\p{L})(tu|te|toi|ton|ta|tes)(?!\p{L})|(?<!\p{L})t'/iu, german: /(?<!\p{L})(du|dich|dir|dein|deine|deinen|deinem|deiner|deines)(?!\p{L})/iu };
for (const app of Object.keys(INFORMEEL)) {
  const S = JSON.parse(lees(app, "oefenen.js").match(/var SCENES = (\[.*?\]);\n/s)[1]);
  const hits = [];
  for (const sc of S) if (sc.u) for (const turns of Object.values(sc.versies)) for (const t of turns) {
    const xs = [t.p, t.h]; for (const o of t.opts) if (o.k !== "fout") { xs.push(o.es); (o.r || []).forEach((r) => xs.push(r)); }
    for (const x of xs) if (x && INFORMEEL[app].test(x)) hits.push(sc.id + ": " + x);
  }
  check(app + ": formele gesprekken zonder tu/du", hits.length === 0, hits.slice(0, 3).join(" | "));
  for (const id of ["taxi", "betalen"]) check(app + ": " + id + " is formeel", !!(S.find((x) => x.id === id) || {}).u);
}

// 4c. Zinnen over jezelf (zelf.js): elke mannelijke zin bestaat echt, en elke app laadt en bewaart zelf.js.
{
  const ctx = {}; vm.createContext(ctx);
  vm.runInContext(lees("spanish", "zelf.js").replace(/^var ZELF/m, "ZELF").replace("window[n]", "undefined").replace(/window\.(REACT|SITUATIES)/g, "undefined"), ctx);
  const alle = APPS.map((a) => lees(a, "content.js") + lees(a, "situaties.js")).join("\n");
  const weg = Object.keys(ctx.ZELF.M2V).filter((k) => alle.indexOf(JSON.stringify(k)) < 0);
  check("zelf.js: elke zin bestaat in de inhoud", weg.length === 0, weg.slice(0, 3).join(" | "));
  for (const app of APPS) {
    check(app + ": zelf.js gelijk aan spanish", lees(app, "zelf.js") === lees("spanish", "zelf.js"));
    const idx = fs.readFileSync(path.join(ROOT, app, "index.html"), "utf8"), sw = fs.readFileSync(path.join(ROOT, app, "sw.js"), "utf8");
    check(app + ": zelf.js in index.html vóór app.js en in sw.js", idx.indexOf("js/zelf.js") > 0 && idx.indexOf("js/zelf.js") < idx.indexOf("js/app.js") && sw.indexOf("./js/zelf.js") > 0);
  }
}

// 4d. Woorden vooraf: elk woord dat vóór een oefengesprek geleerd wordt, komt in dat gesprek ook echt voor
//     (anders heeft de opdracht Woorden geen voorbeeldzin). Foutsoort: een woord in het gesprek vervangen, de woordenlijst niet.
for (const app of APPS) {
  const T = { spanish: "es", german: "de", french: "fr", english: "en", dutch: "nl" }[app];
  const ctx = { window: {}, console: console }; ctx.self = ctx.window; vm.createContext(ctx);
  vm.runInContext(lees(app, "oefenen.js") + "\n;this.__S = (typeof OEFEN !== 'undefined' ? OEFEN : window.OEFEN).SCENES;", ctx);
  const S = ctx.__S;
  vm.runInContext(lees(app, "woorden-vooraf.js").replace(/^(var|const|let) WOORDEN_VOORAF/m, "WOORDEN_VOORAF"), ctx);
  const W = ctx.WOORDEN_VOORAF, mis = [];
  for (const sc of S) for (const [v, turns] of Object.entries(sc.versies)) {
    const lijst = (W[sc.id] || {})[v] || [];
    const tekst = turns.map((t) => [t.p, t.h].concat(t.opts.filter((o) => o.k !== "fout").map((o) => [o.es].concat(o.r || []).join(" "))).join(" ")).join(" ").toLowerCase();
    for (const w of lijst) {
      const vormen = [String(w[T] || "").replace(/^(el|la|los|las|der|die|das|le|la|les|l'|the|de|het|een|un|une)\s+/i, "")].concat(w[T + "~"] || []).map((x) => x.toLowerCase());
      // werkwoorden en bijvoeglijke naamwoorden verbuigen: elk woord van de vorm mag op de stam (zonder laatste letters) gevonden worden
      const stam = (x) => x.replace(/^(to|se|s'|sich)\s+/, "").split(/\s+/).filter((y) => y.length > 2).every((y) => tekst.indexOf(y.length > 5 ? y.slice(0, y.length - 2) : y.slice(0, Math.max(3, y.length - 1))) >= 0);
      if (!vormen.some((x) => x && (tekst.indexOf(x) >= 0 || stam(x)))) mis.push(sc.id + "/" + v + ": " + w[T]);
    }
  }
  check(app + ": woorden vooraf komen in het gesprek voor", mis.length === 0, mis.slice(0, 4).join(" | "));
}

// 4b. Privacy: geen persoonlijke naam van de maker in de openbare apps.
for (const app of APPS) {
  const dir = path.join(ROOT, app, "js");
  const hits = fs.readdirSync(dir).filter((f) => f.endsWith(".js") && /\bAbel\b/.test(fs.readFileSync(path.join(dir, f), "utf8")));
  for (const f of ["index.html", "privacy.html", "webshop.html", "README.md"]) { const p = path.join(ROOT, app, f); if (fs.existsSync(p) && /\bAbel\b/.test(fs.readFileSync(p, "utf8"))) hits.push(f); }
  check(app + ": geen persoonlijke naam van de maker", hits.length === 0, hits.join(", "));
}

// 5. Gedeelde bestanden zijn in alle vijf apps gelijk gebleven.
for (const f of ["situaties.js", "nood.js"]) {
  const a = lees("spanish", f);
  for (const app of APPS.slice(1)) check(app + "/" + f + " gelijk aan spanish", lees(app, f) === a);
}
const deel = lees("german", "content.js");
for (const app of ["french", "english", "dutch"]) check(app + "/content.js gelijk aan german", lees(app, "content.js") === deel);

console.log("test-taal:", ok + fout, "controles,", fout, "fout");
console.log(fout ? fout + " fouten." : "Alles geslaagd.");
process.exit(fout ? 1 : 0);
