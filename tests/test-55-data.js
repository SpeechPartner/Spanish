// 5.5: Oefenen gaat over spreektaal. Controleert in alle vijf apps:
// - geen enkele oefenfout komt uit een regel die je alleen ziet (SCHRIFT: leestekens, accenten, hoofdletters, d/t, ...);
// - geen foute keuze die alleen in schrijfwijze verschilt van het goede antwoord (behalve de-umlaut: ü hoor je);
// - de moeilijkheid loopt nog op: op het hoogste niveau gemiddeld minstens 3 (van 5), op niveau 1 lager;
// - elke regel heeft een uitleg in vijf talen.
// Gebruik: node tests/test-55-data.js <map met spanish, german, french, english, dutch>
const path = require("path");
const BASIS = process.argv[2] || path.join(__dirname, "..", "..");
const APPS = ["spanish", "german", "french", "english", "dutch"];
const HOORBAAR = { "de-umlaut": 1 };
const norm = (t) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[¿¡?!.,;:'’"«»-]/g, " ").toLowerCase().replace(/\s+/g, " ").trim();
let fout = 0, n = 0;
const ok = (b, wat) => { n++; if (!b) { fout++; console.log("FOUT", wat); } };
for (const a of APPS) {
  const O = require(path.join(BASIS, a, "js", "oefenen.js"));
  // elke regel-id één keer als uitleg (een dubbele sleutel overschrijft stil de uitleg van een andere regel)
  const src = require("fs").readFileSync(path.join(BASIS, a, "js", "oefenen.js"), "utf8"), sl = src.match(/^    "[a-z]{2}-[a-z0-9]+": RG\(/gm) || [];
  ok(new Set(sl).size === sl.length, `${a}: dubbele uitleg-sleutel in REGEL`);
  const ids = {}; for (const t of Object.keys(O.FOUT_REGELS)) for (const reg of O.FOUT_REGELS[t]) { ids[reg.id] = ids[reg.id] || new Set(); ids[reg.id].add(reg.s); }
  for (const id of Object.keys(ids)) ok(ids[id].size === 1, `${a}: regel-id ${id} gebruikt voor verschillende soorten fouten`);
  const r = [];
  for (const sc of O.SCENES) {
    const max = Object.keys(sc.versies).length;
    for (const v of Object.keys(sc.versies)) for (const b of sc.versies[v]) {
      const g = b.opts.find((o) => o.k === "goed");
      for (const o of b.opts) {
        if (o.k !== "fout") continue;
        if (o.echt) { ok(!O.SCHRIFT[o.echt.regel], `${a}: oefenfout uit een schrijfregel (${o.echt.regel}): ${o.es}`); if (o.echt.soort !== "mis") r.push({ v: +v, max, g: o.echt.graad }); }
        if (g) ok(norm(o.es) !== norm(g.es) || (o.echt && HOORBAAR[o.echt.regel]), `${a}: foute keuze verschilt alleen in schrijfwijze: ${o.es}`);
      }
    }
  }
  const gem = (l) => l.reduce((s, x) => s + x.g, 0) / Math.max(l.length, 1);
  const top = r.filter((x) => x.v === x.max), een = r.filter((x) => x.v === 1);
  ok(gem(top) >= 3, `${a}: moeilijkheid op het hoogste niveau ${gem(top).toFixed(2)} (minstens 3)`);
  ok(gem(een) < gem(top), `${a}: niveau 1 (${gem(een).toFixed(2)}) makkelijker dan het hoogste (${gem(top).toFixed(2)})`);
  console.log(`${a}: ${r.length} echte fouten, niveau 1 gemiddeld ${gem(een).toFixed(2)}, hoogste niveau ${gem(top).toFixed(2)}`);
  for (const t of Object.keys(O.FOUT_REGELS)) for (const reg of O.FOUT_REGELS[t]) {
    const u = O.foutRegel({ regel: reg.id, soort: reg.s });
    ok(u && ["nl", "en", "de", "fr", "es"].every((l) => u[l] && u[l].length > 10), `${a}: geen uitleg in vijf talen bij ${reg.id}`);
  }
}
console.log(`test-55-data: ${n} controles, ${fout} fout`);
console.log(fout ? `${fout} fout(en).` : "Alles geslaagd.");
process.exit(fout ? 1 : 0);
