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
  const SLUIT = /(cuídate|cuídese|cuídense|hasta|que tengas?|que pases?|que disfrut|buen provecho|que te vaya|nos vemos|que se mejore|chao|adiós|que lo pases bien|que descanses|buen viaje|buenas noches|que aproveche)/i;
  const LANGEN = ["nl", "en", "de", "fr"];

  check("er zijn gesprekken", O.SCENES.length >= 2, String(O.SCENES.length));
  O.SCENES.forEach((sc) => {
    check(sc.id + ": naam in vier talen", LANGEN.every((l) => sc.naam[l]));
    check(sc.id + ": partner heeft naam en geslacht", !!sc.partner.naam && (sc.partner.geslacht === "v" || sc.partner.geslacht === "m"));
    // 3 niveaus voor korte gesprekken bij een loket of in een winkel, 4 voor gesprekken over jezelf
    const KORT = ["station", "weg", "betalen", "hotel", "openingstijden", "afspraak"];
    const nv = Object.keys(sc.versies).map(Number).sort();
    check(sc.id + ": " + (KORT.includes(sc.id) ? 3 : 4) + " niveaus, doorlopend genummerd", nv.join() === (KORT.includes(sc.id) ? "1,2,3" : "1,2,3,4") && O.aantal(sc.id) === nv.length, nv.join());
    nv.forEach((v) => {
      const beurten = sc.versies[v] || [];
      check(sc.id + " v" + v + ": minstens drie beurten", beurten.length >= 3, String(beurten.length));
      beurten.forEach((b, bi) => {
        const ks = b.opts.map((x) => x.k).sort().join(",");
        check(sc.id + " v" + v + " beurt " + (bi + 1) + ": één goed, één matig, één fout", ks === "fout,goed,matig", ks);
        check(sc.id + " v" + v + " beurt " + (bi + 1) + ": partnerzin is Spaans en niet leeg", !!b.p && b.p.length > 5);
        b.opts.forEach((x) => {
          check(sc.id + " v" + v + " beurt " + (bi + 1) + " '" + x.es + "': Nederlandse vertaling in vier talen", LANGEN.every((l) => x.gl && x.gl[l]));
          if (x.k === "fout") return;
          const goedK = x.k === "goed" || x.ok === true;   // 23-12-2026: een kort antwoord met ok is op die vraag gewoon goed
          const eind = goedK && bi === beurten.length - 1;
          // matig: het 2e korte antwoord in dezelfde beurt rondt af (het 1e geeft een herstelvraag)
          const r = O.reactie(sc, v, bi, x, 0, x.k === "matig" ? 2 : 0);
          check(sc.id + " v" + v + " beurt " + (bi + 1) + " '" + x.es + "': reactie heeft tekst", r.lijnen.length >= 1 && r.lijnen.every((z) => z.length > 3));
          if (eind || !goedK) {
            const laatste = r.lijnen[r.lijnen.length - 1] || "";
            check(sc.id + " v" + v + " beurt " + (bi + 1) + " '" + x.es + "': sluit respectvol af", SLUIT.test(laatste), laatste);
          }
          if (goedK && bi < beurten.length - 1) check(sc.id + " v" + v + " beurt " + (bi + 1) + ": goed gaat door", r.verder === true);
          if (!goedK) {
            const em = sc.u ? O.EMOTIE_U : O.EMOTIE;
            check(sc.id + " v" + v + " beurt " + (bi + 1) + ": 2e kort antwoord in dezelfde beurt: emotie en dan afronden", r.verder === false && r.opnieuw === false && em.includes(r.lijnen[0]) && r.lijnen.length >= 2);
            const h = O.reactie(sc, v, bi, x, 0, 1);
            check(sc.id + " v" + v + " beurt " + (bi + 1) + ": 1e kort antwoord: passende herstelvraag en nieuwe kans", h.opnieuw === true && h.verder === false && h.lijnen.length === 1 && h.lijnen[0] === b.h && /\?/.test(b.h), String(b.h));
            if (sc.u) check(sc.id + " v" + v + " beurt " + (bi + 1) + ": herstelvraag in de beleefdheidsvorm", !/\b(tú|te vaya|que tengas|cuídate|quieres|puedes|tienes|te|tu)\b/i.test(b.h), b.h);
          }
        });
        const fout = b.opts.find((x) => x.k === "fout");
        const r1 = O.reactie(sc, v, bi, fout, 1), r2 = O.reactie(sc, v, bi, fout, 2), r3 = O.reactie(sc, v, bi, fout, 3);
        const g0 = b.opts.find((x) => x.k === "goed"), tag = sc.id + " v" + v + " beurt " + (bi + 1);
        if (fout.echt && fout.echt.soort === "mis") {
          check(tag + ": antwoord op een andere vraag: een echt goed antwoord uit dit gesprek, de partner vraagt wat je bedoelt", fout.es !== g0.es && beurten.some((b2) => b2.opts.some((x) => x.k === "goed" && x.es === fout.es)) && (sc.u ? /qué quiere decir/i : /qué quieres decir/i).test(r1.lijnen[0]) && r1.opnieuw && r1.uitleg && r1.uitleg.nl, fout.es);
        } else if (fout.echt) {
          // echte fout: zelfde betekenis als het goede antwoord, maar één fout; de partner herhaalt de goede zin en de app legt uit
          check(tag + ": echte fout lijkt op het goede antwoord maar is anders", fout.es !== g0.es && fout.echt.goed === g0.es && JSON.stringify(fout.gl) === JSON.stringify(g0.gl), fout.es);
          const herh = (sc.u ? "¿Quiere decir: «" : "¿Quieres decir: «") + g0.es + "»?";
          check(tag + ": 1e en 2e echte fout: de partner herhaalt de goede zin, nieuwe kans", r1.lijnen[0] === herh && r2.lijnen[0] === herh && r1.opnieuw === true && r2.opnieuw === true && r1.verder === false, r1.lijnen[0]);
          check(tag + ": uitleg in vijf talen met het goede en het foute stuk", r1.uitleg && ["nl", "en", "de", "fr", "es"].every((l) => r1.uitleg[l] && r1.uitleg[l].indexOf("«" + fout.echt.juist + "»") >= 0 && r1.uitleg[l].indexOf("«" + fout.echt.fout + "»") >= 0) && fout.echt.juist !== fout.echt.fout, JSON.stringify(fout.echt));
        } else {
          check(tag + ": 1e fout vraagt wat je bedoelt en geeft een nieuwe kans", r1.lijnen.length === 1 && (sc.u ? /qué quiere decir/i : /qué quieres decir/i).test(r1.lijnen[0]) && r1.opnieuw === true && r1.verder === false);
          check(tag + ": 2e fout vraagt of het goed gaat en geeft een nieuwe kans", r2.lijnen.length === 1 && (sc.u ? /se encuentra bien/i : /estás bien/i).test(r2.lijnen[0]) && r2.opnieuw === true);
        }
        check(sc.id + " v" + v + " beurt " + (bi + 1) + ": 3e fout sluit respectvol af", r3.lijnen.length === 1 && SLUIT.test(r3.lijnen[0]) && r3.opnieuw === false && r3.verder === false);
      });
    });
  });

  // Echte fouten: de meeste foute antwoorden zijn een echte fout (lidwoord, werkwoordsvorm, je/u, ...)
  { let tot = 0, echt = 0; O.SCENES.forEach((sc) => Object.keys(sc.versies).forEach((v) => sc.versies[v].forEach((b) => b.opts.forEach((x) => { if (x.k === "fout") { tot++; if (x.echt) echt++; } }))));
    check("echte fouten: alle foute antwoorden zijn een echte fout of een antwoord op een andere vraag (" + echt + " van " + tot + ")", echt === tot); }
  [["Me llamo Anna.", "werkwoord", "Me llama Anna."], ["Un billete para Toledo, por favor.", "lidwoord", "Una billete para Toledo, por favor."], ["Vale, hasta mañana.", null, null], ["Te la traigo ahora.", "volgorde", "La te traigo ahora."]].forEach(([z, soort, uit]) => {
    const f = O.maakFout(z, "es", false, 0);
    check("echte fout: " + z + " → " + (uit || "geen"), soort ? f && f.soort === soort && f.es === uit : f === null, JSON.stringify(f));
  });
  const fu = O.maakFout("¿Puede ayudarme?", "es", true, 0);
  check("echte fout: in een formeel gesprek je/u door elkaar", fu && fu.soort === "aanspreek" && fu.es === "¿Puedes ayudarme?", JSON.stringify(fu));
  // Een goed antwoord vraagt niet terug wat de partner net zelf heeft verteld (bijv. "Soy Lucía. ¿Y tú cómo te llamas?" -> niet "¿Y tú?")
  O.SCENES.forEach((sc) => Object.keys(sc.versies).forEach((v) => sc.versies[v].forEach((b, bi) => {
    const g = b.opts.find((x) => x.k === "goed");
    const naamGezegd = /\b(Soy|Me llamo) [A-ZÁÉÍÓÚ][a-záéíóú]+/.test(b.p);
    check(sc.id + " v" + v + " beurt " + (bi + 1) + ": goed antwoord vraagt niet naar wat de partner net vertelde", !(naamGezegd && /me llamo|soy/i.test(g.es) && /¿Y (tú|usted)\?|¿Cómo te llamas|¿Cómo se llama/.test(g.es)), g.es);
  })));

  // Alle 16 situaties uit het situatieboek, in de goede volgorde, met unieke ids en afwisselende partners
  const VOLG = ["kennismaken", "station", "weg", "taxi", "cafe", "restaurant", "betalen", "hotel", "dokter", "afspraak", "openingstijden", "wonen", "uitnodiging", "toerist", "praatjes", "sollicitatie"];
  check("16 gesprekken in de volgorde van het situatieboek", O.SCENES.map((x) => x.id).join() === VOLG.join(), O.SCENES.map((x) => x.id).join());
  const namen = O.SCENES.map((x) => x.partner.naam);
  check("elke partner heeft een eigen naam", new Set(namen).size === namen.length);
  check("partners zijn zowel man als vrouw", O.SCENES.some((x) => x.partner.geslacht === "m") && O.SCENES.some((x) => x.partner.geslacht === "v"));
  // Formele gesprekken: de partner zegt nergens tú-vormen
  O.SCENES.filter((x) => x.u).forEach((x) => {
    const zinnen = Object.keys(x.versies).flatMap((v) => x.versies[v].flatMap((b) => [b.p, b.h || ""].concat(b.opts.flatMap((op) => op.r || []))));
    const tu = zinnen.filter((z) => /\b(tú|te vaya|que tengas|cuídate|quieres|puedes|tienes)\b/i.test(z));
    check(x.id + ": formeel gesprek gebruikt usted", tu.length === 0, tu.join(" | "));
  });
  // Elke reactie-optie is uniek binnen een beurt
  O.SCENES.forEach((x) => Object.keys(x.versies).forEach((v) => x.versies[v].forEach((b, bi) => {
    check(x.id + " v" + v + " beurt " + (bi + 1) + ": drie verschillende reacties", new Set(b.opts.map((op) => op.es)).size === 3);
  })));

  // Moeilijkheid volgt het resultaat
  const leeg = {};
  check("zonder geschiedenis: oppervlakkig", O.versie(leeg, "kennismaken") === 1);
  const gehaald = O.bijwerken(leeg, "kennismaken", O.resultaat(3, 3, true), 1);
  check("gehaald: diep", O.versie(gehaald, "kennismaken") === 2);
  const niet = O.bijwerken(gehaald, "kennismaken", O.resultaat(1, 3, false), 2);
  check("niet gehaald op Verdieping: terug naar Basis", O.versie(niet, "kennismaken") === 1);
  check("ander gesprek blijft onaangeraakt", O.versie(gehaald, "cafe") === 1);
  check("bijwerken verandert het oude opslagobject niet", leeg.kennismaken === undefined);
  check("niet gehaald: teller telt mee", niet.kennismaken.keer === 2 && niet.kennismaken.behaald === false);

  // Niveaus en voortgang
  check("vier niveaunamen (Basis, Verdieping, Gevorderd, Vloeiend), in vier talen", O.NIVEAUS.length === 4 && O.NIVEAUS.every((n) => LANGEN.every((l) => n.naam[l])));
  const s0 = O.stand({}, "kennismaken");
  check("nieuw gesprek: niveau 1, niet voltooid, nog niet geoefend", s0.niveau === 1 && !s0.voltooid && s0.keer === 0);
  let op = {};
  op = O.bijwerken(op, "cafe", O.resultaat(1, 3, false), 1);
  op = O.bijwerken(op, "cafe", O.resultaat(2, 3, true), 1);
  let sc1 = O.stand(op, "cafe");
  check("beste score per niveau wordt bewaard", sc1.n1.beste === 67 && sc1.n1.keer === 2 && !sc1.n1.gehaald && sc1.niveau === 1, JSON.stringify(sc1));
  // cafe heeft 4 niveaus: Basis gehaald -> 2; 2 gehaald -> 3; 3 niet gehaald -> terug naar 2; 3 en 4 gehaald -> voltooid
  op = O.bijwerken(op, "cafe", O.resultaat(3, 3, true), 1);
  check("Basis gehaald: volgende keer niveau 2", O.stand(op, "cafe").niveau === 2);
  op = O.bijwerken(op, "cafe", O.resultaat(4, 4, true), 2);
  check("niveau 2 gehaald: volgende keer niveau 3", O.stand(op, "cafe").niveau === 3);
  op = O.bijwerken(op, "cafe", O.resultaat(0, 1, false), 3);
  sc1 = O.stand(op, "cafe");
  check("niveau 3 niet gehaald: één niveau terug (2)", sc1.niveau === 2 && sc1.n3.keer === 1 && !sc1.voltooid, JSON.stringify(sc1));
  op = O.bijwerken(op, "cafe", O.resultaat(4, 4, true), 2);
  op = O.bijwerken(op, "cafe", O.resultaat(4, 4, true), 3);
  check("niveau 3 gehaald: volgende keer 4", O.stand(op, "cafe").niveau === 4);
  op = O.bijwerken(op, "cafe", O.resultaat(5, 5, true), 4);
  sc1 = O.stand(op, "cafe");
  check("hoogste niveau gehaald: gesprek voltooid en blijft op 4", sc1.voltooid && sc1.niveau === 4 && sc1.keer === 8, JSON.stringify(sc1));
  op = O.bijwerken(op, "cafe", O.resultaat(1, 3, false), 4);
  check("na voltooien niet gehaald op 4: terug naar 3, maar blijft voltooid", O.stand(op, "cafe").niveau === 3 && O.stand(op, "cafe").voltooid);
  op = O.bijwerken(op, "station", O.resultaat(3, 3, true), 1);
  op = O.bijwerken(op, "station", O.resultaat(3, 3, true), 2);
  op = O.bijwerken(op, "station", O.resultaat(4, 4, true), 3);
  check("gesprek met 3 niveaus: voltooid na niveau 3", O.stand(op, "station").voltooid && O.stand(op, "station").max === 3);
  const vg = O.voortgang(op);
  const totaal = O.SCENES.reduce((n, x) => n + Object.keys(x.versies).length, 0);
  check("voortgang telt alle niveaus van alle gesprekken (" + totaal + ")", vg.totaal === totaal && vg.stappen === 7 && vg.voltooid === 2 && vg.gestart === 2, JSON.stringify(vg));
  check("oude opslag (vóór de niveaus): gehaald op Basis = nu niveau 2", O.stand({ kennismaken: { versie: 1, behaald: true, score: 100, keer: 1 } }, "kennismaken").niveau === 2);
  check("oude opslag: niet gehaald op Verdieping = terug naar niveau 1", O.stand({ kennismaken: { versie: 2, behaald: false, score: 50, keer: 3 } }, "kennismaken").niveau === 1);
  // Resetten van één gesprek
  const na = O.reset(op, "cafe");
  check("reset wist alleen dat gesprek", !na.cafe && O.stand(na, "cafe").niveau === 1 && O.stand(na, "cafe").keer === 0 && op.cafe);
  const meer = O.bijwerken(op, "taxi", O.resultaat(3, 3, true), 1);
  check("reset laat andere gesprekken staan", O.reset(meer, "cafe").taxi && O.stand(O.reset(meer, "cafe"), "taxi").niveau === 2);

  // Elke zin van de partner heeft een vertaling in vier talen (ook de afsluitingen)
  const partnerZinnen = new Set(O.SLUIT_FOUT.concat(O.SLUIT_FOUT_U));
  O.EMOTIE.concat(O.EMOTIE_U).forEach((z) => partnerZinnen.add(z));
  if (O.vraagNog) [false, true].forEach((u) => partnerZinnen.add(O.vraagNog(u)));   // 5.4: hint op hogere niveaus
  O.SCENES.forEach((x) => Object.keys(x.versies).forEach((v) => x.versies[v].forEach((b) => { partnerZinnen.add(b.p); if (b.h) partnerZinnen.add(b.h); (b.stuk || []).forEach((z) => partnerZinnen.add(z)); b.opts.forEach((op2) => (op2.r || []).forEach((z) => partnerZinnen.add(z))); })));
  const zonder = [...partnerZinnen].filter((z) => { const v = O.vertaling(z); return !v || !LANGEN.every((l) => v[l] && v[l].length > 1); });
  check("elke partnerzin heeft een vertaling in vier talen", zonder.length === 0, zonder.slice(0, 5).join(" | "));
  const overbodig = Object.keys(O.VERTALING).filter((z) => !partnerZinnen.has(z));
  check("geen vertalingen van zinnen die niet meer bestaan", overbodig.length === 0, overbodig.slice(0, 5).join(" | "));
  // Basisniveau is voor beginners: de vraag van de partner is kort (hoogstens tien woorden)
  O.SCENES.forEach((x) => x.versies[1].forEach((b, bi) => {
    const n = b.p.split(/\s+/).length;
    check(x.id + " basis beurt " + (bi + 1) + ": korte partnerzin (" + n + " woorden)", n <= 10, b.p);
  }));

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
