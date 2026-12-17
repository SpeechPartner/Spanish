"""Browsertest testversie 6 (map testindeling): stap 0 Eerst de basis en Oefen dit gesprek.
- Elk onderwerp bij Leren heeft boven de vijf stappen een stap 0 met zinnen, uitleg per woord, taalregels en een check.
- Elke zin in stap 0 heeft voor elk stukje een uitleg (geen lege of ontbrekende betekenis) in alle vier de gebruikerstalen.
- Naar stap 1 markeert stap 0 als klaar en opent de opdracht Woorden; de vijf stappen tellen niet anders mee.
- Gesprek: na twee berichten staat bovenaan Oefen dit gesprek; opgezochte zinnen staan bij Mijn woorden en zinnen;
  Alles naar Herhalen bewaart de rest; het passende onderwerp wordt gevonden en de knop opent dat onderwerp.
- Ook in de tolkmodus; geen fouten in de console.
Gebruik: python3 tests/test-basis.py [adres van testindeling/index.html]"""
import os, sys, json
from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8870/testindeling/index.html"
LIVE = "github.io" in URL
fouten = []
def check(ok, wat, info=""):
    print(("  ok  " if ok else "  FOUT ") + wat + ("" if ok else "  (" + str(info)[:300] + ")"))
    if not ok: fouten.append(wat)
def klik(pg, sel, i=0):
    ok = pg.evaluate("([s, i]) => { const b = document.querySelectorAll(s)[i]; if (!b) return false; b.click(); return true; }", [sel, i]); pg.wait_for_timeout(350); return ok
def deel(pg, d): return klik(pg, "#nav [data-deel=" + d + "]")
def tekst(pg, sel="#view"): return pg.evaluate("s => (document.querySelector(s) || {}).innerText || ''", sel)
def mz(pg): return pg.evaluate("() => JSON.parse(localStorage.getItem('ti_mijnZinnen') || '[]')")

with sync_playwright() as p:
    px = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")
    br = p.chromium.launch(channel="chrome", headless=True, proxy={"server": px, "bypass": "localhost,127.0.0.1"} if (px and LIVE) else None, args=["--ignore-certificate-errors"])
    pg = br.new_page(viewport={"width": 390, "height": 844}); pe = []
    pg.on("pageerror", lambda e: pe.append(str(e)))
    pg.on("console", lambda m: pe.append(m.text) if m.type == "error" and "favicon" not in m.text and "Failed to load resource" not in m.text else None)
    pg.add_init_script("window.SP_TEST_UUR = 12; try { if (!sessionStorage.getItem('t')) { localStorage.clear(); sessionStorage.setItem('t', '1'); } localStorage.setItem('ti_introKlaar', 'true'); localStorage.setItem('ti_lang', JSON.stringify('nl')); localStorage.setItem('ti_toegevoegd', JSON.stringify('9.9')) } catch (e) {}")
    pg.goto(URL); pg.wait_for_timeout(5000)

    # Data: elk onderwerp heeft een basis, elk stukje een uitleg in vier talen, regels bestaan
    d = pg.evaluate("""() => {
      const r = { zonder: [], gaten: [], regels: [], n: 0 };
      OEFEN.SCENES.forEach(sc => { if (!LP_BASIS[sc.id]) r.zonder.push(sc.id); });
      Object.keys(LP_BASIS).forEach(id => {
        LP_BASIS[id].r.forEach(i => { if (!RULES[i]) r.regels.push(id + ':' + i); });
        LP_BASIS[id].z.forEach(z => {
          ['nl','en','de','fr'].forEach(l => { if (!z[1][l]) r.gaten.push(id + ' ' + z[0] + ' ' + l); });
          z[2].split('|').forEach(s => { r.n++; const u = LP_BASIS_W[s];
            if (!u && !/^[A-Z][a-z]+\\.?$/.test(s)) r.gaten.push(id + ' ' + s);
            if (u) ['nl','en','de','fr'].forEach(l => { if (!u[l]) r.gaten.push(s + ' ' + l); });
            if (z[0].replace(/[¡!¿?]/g, '').indexOf(s.replace(/[¡!¿?,.]/g, '').trim()) < 0) r.gaten.push(id + ' stukje niet in zin: ' + s); });
        });
      });
      return r; }""")
    check(not d["zonder"], "elk onderwerp heeft een stap 0", d["zonder"])
    check(not d["gaten"], "elk stukje in stap 0 heeft uitleg in vier talen (" + str(d["n"]) + " stukjes)", d["gaten"])
    check(not d["regels"], "de taalregels van stap 0 bestaan", d["regels"])

    # Leren: stap 0 boven de vijf stappen
    deel(pg, "leren"); pg.wait_for_timeout(300)
    klik(pg, ".lp-onderwerp[data-lp=kennismaken]")
    stappen = pg.evaluate("() => [...document.querySelectorAll('.lp-stap')].map(k => k.dataset.stap)")
    check(stappen[:1] == ["basis"] and len(stappen) == 6, "onderwerp toont stap 0 en de vijf stappen", stappen)
    klik(pg, ".lp-basis-start"); pg.wait_for_timeout(300)
    t = tekst(pg)
    check("Eerst de basis" in t and "¡Hola!" in t and "Me llamo" in t, "stap 0 toont de basiszinnen", t[:200])
    check("soy = " in t and "ik heet" in t, "stap 0 legt de woorden uit", t[:400])
    regels = pg.evaluate("() => [...document.querySelectorAll('.basis-regel')].map(k => k.dataset.regel)")
    check(len(regels) >= 2, "stap 0 toont de taalregels voor dit gesprek", regels)
    speak = pg.evaluate("() => document.querySelectorAll('.basis-zin .speak').length")
    check(speak >= 8, "elke basiszin heeft voorlezen en ster", speak)
    # check: goed en fout antwoord
    nv = pg.evaluate("() => document.querySelectorAll('.basis-vraag').length")
    check(nv == 3, "korte check met drie vragen", nv)
    klik(pg, ".basis-vraag:nth-of-type(1) .basis-optie[data-goed='1']")
    klik(pg, ".basis-vraag:nth-of-type(2) .basis-optie[data-goed='0']")
    goedfout = pg.evaluate("() => [document.querySelectorAll('.basis-vraag')[0].querySelector('.ok') ? 1 : 0, document.querySelectorAll('.basis-vraag')[1].querySelector('.bad') ? 1 : 0]")
    check(goedfout == [1, 1], "check geeft goed en nog niet terug", goedfout)
    # terugknop
    klik(pg, ".terug-basis")
    check(pg.evaluate("() => !!document.querySelector('.lp-basis-start')"), "terug brengt je naar het onderwerp")
    klik(pg, ".lp-basis-start")
    klik(pg, ".basis-klaar"); pg.wait_for_timeout(400)
    klaar = pg.evaluate("() => JSON.parse(localStorage.getItem('ti_lpBasis') || '{}')")
    check(klaar.get("kennismaken") == 1, "Naar stap 1 markeert stap 0 als klaar", klaar)
    check(pg.evaluate("() => !!document.querySelector('.opd, .opdracht, [class*=opd]')"), "Naar stap 1 opent de opdracht Woorden", tekst(pg)[:150])
    deel(pg, "leren"); pg.wait_for_timeout(300)
    if not pg.evaluate("() => !!document.querySelector('.lp-stap')"): klik(pg, ".lp-onderwerp[data-lp=kennismaken]")
    b0 = pg.evaluate("() => { const k = document.querySelector('.lp-stap[data-stap=basis]'); return k ? [k.classList.contains('klaar'), k.querySelector('.lp-nr').textContent] : null }")
    check(b0 == [True, "✓"], "stap 0 staat daarna op klaar", b0)
    teller = pg.evaluate("() => { const b = [...document.querySelectorAll('.lp-onderwerp')]; return b.length }")
    klik(pg, ".terug-hub")
    n_txt = pg.evaluate("() => (document.querySelector('.lp-onderwerp[data-lp=kennismaken] .oef-niv') || {}).textContent || ''")
    check("van 5 stappen" in n_txt, "voortgang telt nog steeds vijf stappen", n_txt)
    # alle onderwerpen openen stap 0 zonder fouten
    ids = pg.evaluate("() => OEFEN.SCENES.map(s => s.id)")
    leeg = []
    for i in ids:
        pg.evaluate("id => { const S = SP_TI.S(); S.lpOpen = id; S.lpBasis = id; SP_TI.render(); }", i); pg.wait_for_timeout(120)
        if pg.evaluate("() => document.querySelectorAll('.basis-zin').length") < 3 or pg.evaluate("() => document.querySelectorAll('.basis-vraag').length") != 3: leeg.append(i)
    check(not leeg, "stap 0 werkt voor alle " + str(len(ids)) + " onderwerpen", leeg)
    pg.evaluate("() => { const S = SP_TI.S(); S.lpBasis = null; S.lpOpen = null; SP_TI.render(); }")

    # Gesprek -> Leren
    deel(pg, "praten"); pg.wait_for_timeout(300); klik(pg, ".deel-tabs [data-tab=gesprek]")
    pg.evaluate("() => { const S = SP_TI.S(); S.gMode = 'chat'; S.convo = []; SP_TI.render(); }")
    pg.wait_for_selector("#gIn")
    check(not pg.evaluate("() => !!document.querySelector('.g-leer-knop')"), "zonder gesprek geen knop Oefen dit gesprek")
    def zeg(wie, zin):
        pg.evaluate("w => { const b = [...document.querySelectorAll('.who-opt')].find(x => new RegExp(w).test(x.textContent)); b && b.click(); }", wie)
        pg.fill("#gIn", zin); pg.press("#gIn", "Enter"); pg.wait_for_timeout(600)
    zeg("zei", "Hola, ¿qué te pongo?")
    check(klik(pg, ".chat-snel .snel"), "snel antwoord kiezen"); pg.wait_for_timeout(400)
    zeg("zei", "¿Lo quieres para llevar?")
    n_convo = pg.evaluate("() => SP_TI.S().convo.length")
    check(n_convo >= 3, "gesprek heeft berichten", [n_convo, pg.evaluate("() => SP_TI.S().convo.map(t => [t.me, t.es])"), tekst(pg)[-300:]])
    check(pg.evaluate("() => !!document.querySelector('.g-leer-knop')"), "na het gesprek staat de knop Oefen dit gesprek")
    # opzoeken: tik op het bericht van de gesprekspartner
    klik(pg, ".chat-b.partner"); pg.wait_for_timeout(300)
    zocht = [z for z in mz(pg) if z.get("es") == "Hola, ¿qué te pongo?"]
    check(len(zocht) == 1 and zocht[0].get("notitie"), "opgezochte zin staat bij Mijn woorden en zinnen", mz(pg))
    check(pg.evaluate("() => { const s = document.querySelector('.sheet .ster'); return !!s && s.textContent === '★' }"), "uitleg toont de ster als bewaard")
    klik(pg, ".sheet-dicht")
    klik(pg, ".g-leer-knop"); pg.wait_for_timeout(400)
    t = tekst(pg)
    check("Oefen dit gesprek" in t and "opgezocht" in t, "Oefen dit gesprek toont de zinnen en wat je opzocht", t[:300])
    zinnen = pg.evaluate("() => document.querySelectorAll('.g-leer-zin').length")
    check(zinnen == n_convo, "alle zinnen van het gesprek staan erin", [zinnen, n_convo])
    voor = len(mz(pg))
    klik(pg, ".g-leer-alles"); pg.wait_for_timeout(300)
    na = mz(pg)
    check(len(na) == voor + zinnen - 1 and all(z.get("due") for z in na), "Alles naar Herhalen bewaart de rest (met herhaaldatum)", [voor, len(na)])
    check(pg.evaluate("() => document.querySelector('.g-leer-alles').disabled"), "daarna is er niets meer te bewaren")
    lp = pg.evaluate("() => (document.querySelector('.g-leer-onderwerp') || {}).dataset ? document.querySelector('.g-leer-onderwerp').dataset.lp : null")
    check(lp == "cafe", "passend onderwerp gevonden (Café)", lp)
    klik(pg, ".g-leer-lp"); pg.wait_for_timeout(400)
    stap0 = pg.evaluate("() => !!document.querySelector('.lp-stap[data-stap=basis]') && (document.querySelector('#view h2') || {}).textContent")
    check(stap0 and "Café" in stap0, "de knop opent het onderwerp bij Leren", stap0)
    # Herhalen bij Vandaag
    deel(pg, "vandaag"); pg.wait_for_timeout(300)
    check("Herhal" in tekst(pg), "bewaarde zinnen staan klaar bij Vandaag > Herhalen", tekst(pg)[:200])
    # terug naar gesprek: knop terug
    deel(pg, "praten"); pg.wait_for_timeout(300); klik(pg, ".deel-tabs [data-tab=gesprek]")
    pg.evaluate("() => { SP_TI.S().gLeer = true; SP_TI.render(); }")
    klik(pg, ".terug-gesprek")
    check(pg.evaluate("() => !!document.querySelector('#gIn')"), "Terug naar het gesprek werkt")
    # tolkmodus
    pg.evaluate("() => { const S = SP_TI.S(); S.gMode = 'tolk'; S.tolk = [{ who: 'partner', src: 'Buenos días. ¿Qué le pasa?', tr: 'Goedendag. Wat is er met u?' }, { who: 'ik', src: 'Ik heb hoofdpijn.', tr: 'Me duele la cabeza.' }]; SP_TI.render(); }")
    check(klik(pg, ".g-leer-knop"), "tolkmodus heeft de knop Oefen dit gesprek")
    t = tekst(pg)
    check("Me duele la cabeza." in t and "Buenos días" in t, "tolkmodus: zinnen in de doeltaal", t[:300])
    lp2 = pg.evaluate("() => document.querySelector('.g-leer-onderwerp').dataset.lp || null")
    check(lp2 == "dokter", "tolkmodus: passend onderwerp gevonden (Dokter)", lp2)
    # hulpteksten
    h = pg.evaluate("() => [SP_TI.L(SP_TI.gids().filter(x => x.n.nl === 'Leerpad')[0].k.slice(-1)[0]), HELP_GUIDE.map(g => g.s.map(s => s.nl).join(' ')).join(' ')]")
    check("Eerst de basis" in h[0] and "Eerst de basis" in h[1] and "Oefen dit gesprek" in h[1], "hulpteksten noemen stap 0 en Oefen dit gesprek", h[0][:120])
    check(not pe, "geen fouten in de console", pe[:3])
    check(pg.evaluate("() => Object.keys(localStorage).filter(k => k.startsWith('gg_')).length") == 0, "eigen opslag (geen gg_)")
    br.close()
print("Alles geslaagd." if not fouten else "MISLUKT: " + ", ".join(fouten))
sys.exit(1 if fouten else 0)
