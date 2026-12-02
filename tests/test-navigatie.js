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
  check("Vastlopen zit niet meer in de veeg-volgorde (het is een knop op Zinnen)", swipe.indexOf("vastlopen") < 0, JSON.stringify(swipe));
  check("Onderwerpen direct na Zinnen", swipe.indexOf("onderwerpen") === swipe.indexOf("zinnen") + 1, JSON.stringify(swipe));
  check("Nood, Info en Webshop worden niet geveegd", ["nood", "info", "shop"].every((t) => swipe.indexOf(t) < 0), JSON.stringify(swipe));
  // Leren heeft een tab Notities (eigen woorden en vertalingen), in deze bron en in de Spaanse app
  const spaans = path.join(ROOT, "..", "..", "speels", "js", "app.js");
  [["bron", app]].concat(fs.existsSync(spaans) ? [["spaans", fs.readFileSync(spaans, "utf8")]] : []).forEach(([n, src]) => {
    check(n + ": Leren heeft de tab Notities", /\["notities", "Notities"\]/.test(src) && /S\.lMode === "notities"\) w\.appendChild\(viewNotities\(\)\)/.test(src) && /function viewNotities\(/.test(src));
    check(n + ": notities worden op het toestel bewaard en verwijderen vraagt een tweede tik", /store\.set\("notities"/.test(src) && /Zeker\? Tik om te verwijderen/.test(src));
  });
  return fail;
}
module.exports = run;
if (require.main === module) { const f = run(); console.log(f ? f + " fout(en)." : "Alles geslaagd."); process.exit(f ? 1 : 0); }
