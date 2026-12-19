// Taalgids in het situatieboek (js/situaties-taalgids.js), alle vijf apps: elke zin wordt precies vertaald in elke
// talencombinatie, en na elke vraag van de ander stelt de app de antwoorden uit de taalgids voor.
// Gebruik: node tests/test-taalgids.js [map met spanish, german, french, english, dutch]
const fs = require("fs"), path = require("path");
const BASIS = process.argv[2] || path.join(__dirname, "..", "..");
let fout = 0, n = 0;
const check = (ok, wat) => { n++; if (!ok) { fout++; if (fout < 30) console.log("FOUT " + wat); } };
const T5 = ["de", "nl", "en", "fr", "es"];
for (const app of ["spanish", "german", "french", "english", "dutch"]) {
  const g = { window: {} }; g.window = g;
  const lees = f => fs.readFileSync(path.join(BASIS, app, "js", f), "utf8");
  const run = new Function("g", "with (g) { " + lees("situaties.js") + "\n" + lees("situaties-taalgids.js") + "\n" + lees("sit.js") + "\n; g.SITUATIES = SITUATIES; g.SIT = SIT; }");
  run(g);
  const tg = g.SITUATIES.filter(s => s.taalgids);
  check(tg.length === 60, app + ": 60 taalgids-situaties (" + tg.length + ")");
  const html = fs.readFileSync(path.join(BASIS, app, "index.html"), "utf8");
  check(html.indexOf("situaties.js") < html.indexOf("situaties-taalgids.js") && html.indexOf("situaties-taalgids.js") < html.indexOf("js/sit.js"), app + ": laadvolgorde situaties, taalgids, sit");
  check(fs.readFileSync(path.join(BASIS, app, "sw.js"), "utf8").includes("./js/situaties-taalgids.js"), app + ": taalgids in de offline-cache");
  if (app !== "spanish") continue;   // de data is in elke app gelijk; de rest één keer controleren
  // Alle vertalingen die het boek voor een zin kent (een zin kan in meer situaties of registers staan)
  const KENT = {};
  g.SITUATIES.forEach(s => s.r.forEach((r, i) => [r.slice(1)].concat((s.v || {})[i] || []).forEach(c => T5.forEach((a, ai) => {
    const k = a + ":" + g.SIT.sleutel(c[ai]); (KENT[k] = KENT[k] || []).push(c);
  }))));
  tg.forEach(s => {
    const rijen = [];
    s.r.forEach((r, i) => { rijen.push(r.slice(1)); ((s.v || {})[i] || []).forEach(v => rijen.push(v)); });
    rijen.forEach(r => T5.forEach((a, ai) => T5.forEach((b, bi) => {
      if (a === b) return;
      const v = g.SIT.vertaal(r[ai], a, b);
      check((KENT[a + ":" + g.SIT.sleutel(r[ai])] || []).some(c => c[bi] === v), "vertaling " + a + ">" + b + ": " + r[ai] + " => " + v);
    })));
    // (zinnen van minder dan 3 woorden geven buiten een gesprek bewust geen voorstellen, zie sit.js)
    if (s.r.length > 1 && s.r[0][0] === "a") T5.filter((l, li) => s.r[0][li + 1].split(/\s+/).length >= 3).forEach(l => { const li = T5.indexOf(l);
      const ant = g.SIT.antwoorden(s.r[0][li + 1], l).map(x => x.doel);
      check(ant.indexOf(s.r[1][li + 1]) >= 0, "antwoorden " + l + " na: " + s.r[0][li + 1] + " => " + JSON.stringify(ant));
    });
  });
}
console.log("test-taalgids: " + n + " controles, " + fout + " fout");
console.log(fout ? "Niet geslaagd." : "Alles geslaagd.");
process.exit(fout ? 1 : 0);
