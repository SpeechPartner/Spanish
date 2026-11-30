// Controle van twee vertaalproblemen: (1) gebiedende zinnen met een voornaamwoord ("ayúdame" = help mij) en
// "Por favor" aan het begin; (2) de noodzinnen (nood.js) worden ook in het gesprek vertaald.
// Los: node tests/test-gebiedend.js   ·   Wordt ook aangeroepen door tests/test-apps.js.
const fs = require("fs"), path = require("path"), vm = require("vm");
function run() {
  const ROOT = path.join(__dirname, "..");
  const files = "js/dict-wiki.js js/dict-extra.js js/dict-pdf.js js/dict-pdf-nl.js js/dict-pdf-en.js js/dict-pdf-de.js js/dict-pdf-fr.js js/basis.js js/grammatica.js js/nl-direct-pairs.js js/extra-pairs.js js/dict.js js/nl-es.js js/es-nl.js js/zin-lex.js js/zin-gender.js js/woorden-alledaags.js js/namen.js js/zin-core.js js/zin-out.js js/zin-in.js js/situaties.js js/sit.js js/sit-ww.js js/nood.js".split(" ");
  const ctx = { console, navigator: { language: "nl" }, localStorage: { getItem: () => null, setItem: () => {} }, document: {} };
  ctx.window = ctx; vm.createContext(ctx);
  let fail = 0;
  const check = (naam, ok, info) => { console.log((ok ? "ok   " : "FOUT ") + "gebiedend: " + naam + (ok || !info ? "" : "  (" + info + ")")); if (!ok) fail++; };
  for (const f of files) { try { vm.runInContext(fs.readFileSync(path.join(ROOT, f), "utf8"), ctx, { filename: f }); } catch (e) { check("laden " + f, false, e.message); } }
  const vertaal = (t) => vm.runInContext("ES_NL.translate(" + JSON.stringify(t) + ", REVS.nl, function (w) { return (typeof GRAM !== 'undefined') ? GRAM.gen(w, 'nl') : null; })", ctx);
  const gevallen = [
    ["Por favor, ayúdame.", "Help mij, alsjeblieft."],
    ["¡Por favor, ayúdame!", "Help mij, alsjeblieft!"],
    ["Ayúdame, por favor.", "Help mij, alsjeblieft."],
    ["¡Por favor, ayúdeme!", "Help mij, alsjeblieft!"],
    ["Dime, por favor.", "Zeg mij, alsjeblieft."],
    ["Habla despacio, por favor.", "Spreek langzaam, alsjeblieft."],
    ["Ayuda, por favor.", "Help, alsjeblieft."],
    ["Necesito ayuda.", "Ik heb hulp nodig."],
  ];
  for (const [es, nl] of gevallen) { const r = vertaal(es); check(JSON.stringify(es) + " -> " + JSON.stringify(nl), r === nl, JSON.stringify(r)); }
  // Háblame blijft bewust onvertaald: "spreek mij" klinkt fout, het goede is "praat met mij" (later)
  check("Háblame blijft onvertaald (geen foute zin)", vertaal("Háblame, por favor.") === null, JSON.stringify(vertaal("Háblame, por favor.")));
  // De noodzinnen staan in de bank: elke zin heeft een Spaanse en een Nederlandse tekst
  const N = vm.runInContext("NOOD", ctx);
  check("alle noodzinnen hebben Spaans en Nederlands", N.zinnen.every((g) => g.z && g.z.es && g.z.nl));
  const app = fs.readFileSync(path.join(ROOT, "js", "app.js"), "utf8");
  check("app: noodzinnen in de vertaling van het gesprek (esToLangKern)", /NOOD\.zinnen\.forEach\(function \(g\) \{ if \(!hit && g\.z && g\.z\.es/.test(app));
  return fail;
}
module.exports = run;
if (require.main === module) { const f = run(); console.log(f ? f + " fout(en)." : "Alles geslaagd."); process.exit(f ? 1 : 0); }
