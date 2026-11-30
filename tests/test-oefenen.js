// Controle van Oefenen (js/oefenen.js): elke beurt heeft precies één goede, matige en foute reactie, elk gesprek
// heeft een oppervlakkige en een diepe versie, matige en foute reacties sluiten respectvol af, de moeilijkheid volgt het
// resultaat, de typetijd klopt, en er wordt niets naar buiten gestuurd (geen taalmodel, geen netwerk).
// Los: node tests/test-oefenen.js   ·   Wordt ook aangeroepen door tests/run-tests.js.
const fs = require("fs"), path = require("path");
function run() {
  const ROOT = path.join(__dirname, "..");
  const O = require(path.join(ROOT, "js", "oefenen.js"));
  let fail = 0;
  const check = (naam, ok, info) => { console.log((ok ? "ok   " : "FOUT ") + "oefenen: " + naam + (ok || !info ? "" : "  (" + info + ")")); if (!ok) fail++; };
  const SLUIT = /(cuídate|cuídese|hasta|que tengas?|que disfrut|buen provecho|que te vaya|nos vemos|que se mejore|chao|adiós)/i;
  const LANGEN = ["nl", "en", "de", "fr"];

  check("er zijn gesprekken", O.SCENES.length >= 2, String(O.SCENES.length));
  O.SCENES.forEach((sc) => {
    check(sc.id + ": naam in vier talen", LANGEN.every((l) => sc.naam[l]));
    check(sc.id + ": partner heeft naam en geslacht", !!sc.partner.naam && (sc.partner.geslacht === "v" || sc.partner.geslacht === "m"));
    check(sc.id + ": oppervlakkige en diepe versie", !!sc.versies[1] && !!sc.versies[2]);
    [1, 2].forEach((v) => {
      const beurten = sc.versies[v] || [];
      check(sc.id + " v" + v + ": minstens drie beurten", beurten.length >= 3, String(beurten.length));
      beurten.forEach((b, bi) => {
        const ks = b.opts.map((x) => x.k).sort().join(",");
        check(sc.id + " v" + v + " beurt " + (bi + 1) + ": één goed, één matig, één fout", ks === "fout,goed,matig", ks);
        check(sc.id + " v" + v + " beurt " + (bi + 1) + ": partnerzin is Spaans en niet leeg", !!b.p && b.p.length > 5);
        b.opts.forEach((x) => {
          check(sc.id + " v" + v + " beurt " + (bi + 1) + " '" + x.es + "': Nederlandse vertaling in vier talen", LANGEN.every((l) => x.gl && x.gl[l]));
          if (x.k === "fout") return;
          const eind = x.k === "goed" && bi === beurten.length - 1;
          const r = O.reactie(sc, v, bi, x);
          check(sc.id + " v" + v + " beurt " + (bi + 1) + " '" + x.es + "': reactie heeft tekst", r.lijnen.length >= 1 && r.lijnen.every((z) => z.length > 3));
          if (eind || x.k === "matig") {
            const laatste = r.lijnen[r.lijnen.length - 1] || "";
            check(sc.id + " v" + v + " beurt " + (bi + 1) + " '" + x.es + "': sluit respectvol af", SLUIT.test(laatste), laatste);
          }
          if (x.k === "goed" && bi < beurten.length - 1) check(sc.id + " v" + v + " beurt " + (bi + 1) + ": goed gaat door", r.verder === true);
          if (x.k === "matig") check(sc.id + " v" + v + " beurt " + (bi + 1) + ": matig eindigt het gesprek", r.verder === false);
        });
        const fout = b.opts.find((x) => x.k === "fout");
        const rf = O.reactie(sc, v, bi, fout);
        check(sc.id + " v" + v + " beurt " + (bi + 1) + ": fout vraagt wat je bedoelt, of het goed gaat, en sluit af", rf.lijnen.length === 3 && (sc.u ? /qué quiere decir/i : /qué quieres decir/i).test(rf.lijnen[0]) && (sc.u ? /se encuentra bien/i : /estás bien/i).test(rf.lijnen[1]) && SLUIT.test(rf.lijnen[2]) && rf.verder === false);
      });
    });
  });

  // Alle 16 situaties uit het situatieboek, in de goede volgorde, met unieke ids en afwisselende partners
  const VOLG = ["kennismaken", "station", "weg", "taxi", "cafe", "restaurant", "betalen", "hotel", "dokter", "afspraak", "openingstijden", "wonen", "uitnodiging", "toerist", "praatjes", "sollicitatie"];
  check("16 gesprekken in de volgorde van het situatieboek", O.SCENES.map((x) => x.id).join() === VOLG.join(), O.SCENES.map((x) => x.id).join());
  const namen = O.SCENES.map((x) => x.partner.naam);
  check("elke partner heeft een eigen naam", new Set(namen).size === namen.length);
  check("partners zijn zowel man als vrouw", O.SCENES.some((x) => x.partner.geslacht === "m") && O.SCENES.some((x) => x.partner.geslacht === "v"));
  // Formele gesprekken: de partner zegt nergens tú-vormen
  O.SCENES.filter((x) => x.u).forEach((x) => {
    const zinnen = [1, 2].flatMap((v) => x.versies[v].flatMap((b) => [b.p].concat(b.opts.flatMap((op) => op.r || []))));
    const tu = zinnen.filter((z) => /\b(tú|te vaya|que tengas|cuídate|quieres|puedes|tienes)\b/i.test(z));
    check(x.id + ": formeel gesprek gebruikt usted", tu.length === 0, tu.join(" | "));
  });
  // Elke reactie-optie is uniek binnen een beurt
  O.SCENES.forEach((x) => [1, 2].forEach((v) => x.versies[v].forEach((b, bi) => {
    check(x.id + " v" + v + " beurt " + (bi + 1) + ": drie verschillende reacties", new Set(b.opts.map((op) => op.es)).size === 3);
  })));

  // Moeilijkheid volgt het resultaat
  const leeg = {};
  check("zonder geschiedenis: oppervlakkig", O.versie(leeg, "kennismaken") === 1);
  const gehaald = O.bijwerken(leeg, "kennismaken", O.resultaat(3, 3, true), 1);
  check("gehaald: diep", O.versie(gehaald, "kennismaken") === 2);
  const niet = O.bijwerken(gehaald, "kennismaken", O.resultaat(1, 3, false), 2);
  check("niet gehaald na diep: weer oppervlakkig", O.versie(niet, "kennismaken") === 1);
  check("ander gesprek blijft onaangeraakt", O.versie(gehaald, "cafe") === 1);
  check("bijwerken verandert het oude opslagobject niet", leeg.kennismaken === undefined);
  check("niet gehaald: teller telt mee", niet.kennismaken.keer === 2 && niet.kennismaken.behaald === false);

  // Resultaat: gehaald vanaf 75% goed, en alleen als je tot het eind bent gekomen
  check("drie van de vier goed en tot het eind: gehaald", O.resultaat(3, 4, true).behaald === true);
  check("drie van de vier goed maar voortijdig gestopt: niet gehaald", O.resultaat(3, 4, false).behaald === false);
  check("twee van de drie goed: niet gehaald", O.resultaat(2, 3, true).behaald === false);
  check("nul beurten: niet gehaald", O.resultaat(0, 0, false).behaald === false);

  // Typetijd: goed langer dan matig, fout tussen de twee
  const kort = "Bueno, ya me voy. ¡Que tengas buen día!";
  const lang = "¡Qué bonito! Yo también cocino mucho. Tenemos que hablar más otro día. ¡Cuídate!";
  check("goed (lange reactie) typt langer dan matig (korte reactie)", O.vertraging(lang, "goed") > O.vertraging(kort, "matig"));
  check("matig is kort en snel", O.vertraging(kort, "matig") <= 1300);
  check("fout ligt tussen matig en goed", O.vertraging(kort, "fout") > O.vertraging(kort, "matig") && O.vertraging(kort, "fout") < O.vertraging(lang, "goed"));
  check("typetijd heeft een maximum", O.vertraging("x".repeat(500), "goed") <= 4200);

  // Schudden houdt alle drie reacties en verandert de volgorde
  const d = [1, 2, 3];
  const s = O.schud(d, () => 0);
  check("schudden houdt alle reacties", s.slice().sort().join() === "1,2,3");
  check("schudden verandert de volgorde", s.join() !== d.join());

  // Geen taalmodel en geen netwerk in het bestand
  const bron = fs.readFileSync(path.join(ROOT, "js", "oefenen.js"), "utf8");
  check("geen netwerkaanroepen of taalmodel", !/fetch\(|XMLHttpRequest|WebSocket|openai|anthropic|gpt/i.test(bron));

  // Volgend gesprek bestaat en is de volgende in de lijst
  check("volgend gesprek na de laatste is de eerste", O.volgendeScene(O.SCENES[O.SCENES.length - 1].id).id === O.SCENES[0].id);

  return fail;
}
module.exports = run;
if (require.main === module) { const f = run(); console.log(f ? f + " fout(en)." : "Alles geslaagd."); process.exit(f ? 1 : 0); }
