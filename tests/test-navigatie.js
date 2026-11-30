// Controle van het vegen tussen de pagina's (js/app.js, SWIPE_TABS): Vastlopen hoort tussen Zinnen en Onderwerpen,
// zodat je er ook met vegen komt. Nood, Info en de Webshop worden niet geveegd (die bereik je via hun eigen knop).
// Los: node tests/test-navigatie.js   ·   Wordt ook aangeroepen door tests/test-apps.js.
const fs = require("fs"), path = require("path");
function run() {
  const ROOT = path.join(__dirname, "..");
  const app = fs.readFileSync(path.join(ROOT, "js", "app.js"), "utf8");
  let fail = 0;
  const check = (naam, ok, info) => { console.log((ok ? "ok   " : "FOUT ") + "navigatie: " + naam + (ok || !info ? "" : "  (" + info + ")")); if (!ok) fail++; };
  const m = /var SWIPE_TABS = (\[[^\]]*\]);/.exec(app);
  const swipe = m ? JSON.parse(m[1].replace(/'/g, '"')) : [];
  check("SWIPE_TABS gevonden", !!m);
  check("Vastlopen zit in de veeg-volgorde", swipe.indexOf("vastlopen") >= 0, JSON.stringify(swipe));
  check("Vastlopen direct na Zinnen en vóór Onderwerpen", swipe.indexOf("vastlopen") === swipe.indexOf("zinnen") + 1 && swipe.indexOf("onderwerpen") === swipe.indexOf("vastlopen") + 1, JSON.stringify(swipe));
  check("Nood, Info en Webshop worden niet geveegd", ["nood", "info", "shop"].every((t) => swipe.indexOf(t) < 0), JSON.stringify(swipe));
  return fail;
}
module.exports = run;
if (require.main === module) { const f = run(); console.log(f ? f + " fout(en)." : "Alles geslaagd."); process.exit(f ? 1 : 0); }
