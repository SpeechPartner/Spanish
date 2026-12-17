// Meting PaddleOCR (ppu-paddle-ocr, ONNX) op dezelfde testset en sleutelwoorden als de Tesseract-meting.
// Gebruik: node meet-paddle.mjs <preset> [kader]   preset: v6-tiny | v6-small | v5-latin-mobile | ...
import fs from "fs";
import path from "path";
import sharp from "sharp";
import { PaddleOcrService, MODEL_PRESETS } from "ppu-paddle-ocr";

const DIR = "/home/claude/werk/ocr";
const SW = JSON.parse(fs.readFileSync(path.join(DIR, "sleutelwoorden.json"), "utf8"));
const PRESET = process.argv[2] || "v6-tiny";
const KADER = process.argv[3] === "kader";
const ALLEEN = process.env.TAAL || "spa";
const norm = (t) => " " + String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9ñ]+/g, " ") + " ";

async function beeld(f, kader) {
  let img = sharp(await sharp(f).rotate().toBuffer());
  const m = await img.metadata();
  if (kader) img = sharp(await img.extract({ left: Math.round(kader[0] * m.width), top: Math.round(kader[1] * m.height), width: Math.round((kader[2] - kader[0]) * m.width), height: Math.round((kader[3] - kader[1]) * m.height) }).toBuffer());
  return await img.png().toBuffer();
}

const service = new PaddleOcrService({ model: MODEL_PRESETS[PRESET] });
await service.initialize();
const rijen = [];
for (const [f, s] of Object.entries(SW)) {
  if (ALLEEN !== "alle" && s.taal !== ALLEEN) continue;
  const p = path.join(DIR, "testset", f);
  if (!fs.existsSync(p)) continue;
  const buf = await beeld(p, KADER ? s.kader : null);
  const t0 = Date.now();
  const r = await service.recognize(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
  const tekst = norm(r.text);
  const gev = s.woorden.filter((w) => tekst.includes(" " + norm(w).trim() + " ") || tekst.includes(norm(w).trim()));
  const score = Math.round((100 * gev.length) / s.woorden.length);
  rijen.push({ f, score, s: (Date.now() - t0) / 1000, tekst: r.text.slice(0, 400) });
  console.log(f.padEnd(34), String(score).padStart(3) + "%", ((Date.now() - t0) / 1000).toFixed(1) + " s");
  if (process.env.TOON) console.log("   ", r.text.replace(/\n/g, " | ").slice(0, 300));
}
console.log("Gemiddeld", PRESET, KADER ? "met kader" : "hele foto", Math.round(rijen.reduce((a, r) => a + r.score, 0) / rijen.length) + "%");
fs.writeFileSync(`/home/claude/werk/paddle/meting-${PRESET}${KADER ? "-kader" : ""}-${ALLEEN}.json`, JSON.stringify(rijen, null, 1));
await service.destroy();
