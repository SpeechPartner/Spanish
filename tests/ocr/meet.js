// Meting tekstherkenning op de testset: welk deel van de sleutelwoorden per foto wordt gelezen?
// Gebruik: node meet.js [ruw|voor|beide]
const fs = require("fs"), path = require("path"), sharp = require("sharp");
const { createWorker } = require("tesseract.js");
const V = require("./voorbewerk.js");
const SW = JSON.parse(fs.readFileSync(path.join(__dirname, "sleutelwoorden.json"), "utf8"));
const MODUS = process.argv[2] || "beide";
const PSM = process.argv[3] || "3";
function norm(t) { return String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9ñ]+/g, " "); }

async function beeld(bestand, soort, kader, lang) {
  let img = sharp(await sharp(bestand).rotate().toBuffer());
  const meta = await img.metadata();
  let W = meta.width, H = meta.height;
  if (kader) {
    const l = Math.round(kader[0] * W), t = Math.round(kader[1] * H);
    const w = Math.round((kader[2] - kader[0]) * W), h = Math.round((kader[3] - kader[1]) * H);
    img = sharp(await img.extract({ left: l, top: t, width: w, height: h }).toBuffer()); W = w; H = h;
  }
  const f = lang ? lang / Math.max(W, H) : 0;
  const m = lang ? { w: Math.round(W * f), h: Math.round(H * f) } : V.doelMaat(W, H);
  const { data, info } = await img.resize(m.w, m.h).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  if (soort === "voor") V.voorbewerk(data, info.width, info.height);
  if (soort === "inv") { const r = V.voorbewerk(new Uint8Array(data), info.width, info.height); V.voorbewerk(data, info.width, info.height, { omkeren: !r.omgekeerd }); }
  return sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer();
}

(async () => {
  const workers = {};
  async function worker(taal) {
    if (!workers[taal]) workers[taal] = await createWorker(taal, 1, { langPath: path.join(__dirname, "lang"), gzip: true, cachePath: path.join(__dirname, ".tcache") });
    return workers[taal];
  }
  const modi = MODUS.split(",");   // bv. "voor:11+ruw:3,voor:3"  (elke modus = een of meer passen samen)
  const KADER = process.env.KADER === "1";
  const tot = {};
  const rijen = [];
  for (const [f, s] of Object.entries(SW)) {
    const p = path.join(__dirname, "testset", f);
    if (!fs.existsSync(p)) { console.log("ontbreekt", f); continue; }
    const rij = { f };
    for (const mo of modi) {
      const t0 = Date.now();
      let alle = "";
      for (const pas of mo.split("+")) {
        const [soort, psm, maat] = pas.split(":");
        const w = await worker(s.taal);
        await w.setParameters({ tessedit_pageseg_mode: psm || "3" });
        const { data } = await w.recognize(await beeld(p, soort, KADER ? s.kader : null, maat ? +maat : 0));
        alle += "\n" + data.text;
      }
      const data = { text: alle };
      const tekst = " " + norm(data.text) + " ";
      const gevonden = s.woorden.filter((x) => tekst.indexOf(" " + norm(x).trim() + " ") >= 0 || tekst.indexOf(norm(x).trim()) >= 0);
      rij[mo] = Math.round(100 * gevonden.length / s.woorden.length);
      rij[mo + "_s"] = ((Date.now() - t0) / 1000).toFixed(1);
      tot[mo] = (tot[mo] || 0) + rij[mo];
      if (process.env.TOON) console.log("---", f, mo, "\n" + data.text.slice(0, 600));
    }
    rijen.push(rij);
    console.log(f.padEnd(34), modi.map((mo) => mo.slice(0,14) + " " + String(rij[mo]).padStart(3) + "% (" + rij[mo + "_s"] + " s)").join("   "));
  }
  console.log("\nGemiddeld:", modi.map((mo) => mo + " " + Math.round(tot[mo] / rijen.length) + "%").join("   "));
  fs.writeFileSync(path.join(__dirname, "meting-" + MODUS.replace(/[^a-z0-9]+/g, "_") + (process.env.KADER === "1" ? "-kader" : "") + ".json"), JSON.stringify(rijen, null, 1));
  for (const w of Object.values(workers)) await w.terminate();
})();
