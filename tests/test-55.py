"""Browsertest 5.5 (alle vijf apps).
- Woorden vooraf: de knop "📘 Leer deze woorden" gaat naar Leren > Opdrachten, stap "Nieuwe woorden in dit gesprek",
  op hetzelfde niveau als het gesprek; "← Terug naar het gesprek" brengt je terug bij de woorden.
- Fout melden kan onderaan elke les-, leer- en gesprekspagina (niet bij Info, Mijn zinnen en de chat) en op de foutkaart.
  Een melding bewaart waar je was (onderdeel, onderwerp, stap) en een zin van het scherm; de mail zegt "Waar:".
- Opdrachten: geen dubbel "Te kort: Te kort:" en geen los pijltje; je keuze heet "Jouw keuze".
- Regels: in de/fr/en/nl een negende regel "Schrijven: wat je niet hoort".
Gebruik: python3 tests/test-55.py <basisadres>, bijvoorbeeld http://127.0.0.1:8870 (mappen spanish, german, ...)
of https://speechpartner.github.io (dan met hoofdletter: Spanish, German, ...)."""
import os, sys
from playwright.sync_api import sync_playwright

BASIS = sys.argv[1].rstrip("/") if len(sys.argv) > 1 else "http://127.0.0.1:8870"
LIVE = "github.io" in BASIS
APPS = [("spanish", "gg_", "nl"), ("german", "spde_", "en"), ("french", "spfr_", "de"), ("english", "spen_", "fr"), ("dutch", "spnl_", "es")]
fouten = []
def check(ok, wat, info=""):
    print(("  ok  " if ok else "  FOUT ") + wat + ("" if ok else "  (" + str(info)[:240] + ")"))
    if not ok: fouten.append(wat)

def naar(pg, deel, tab):
    pg.evaluate("d => document.querySelector('#nav [data-deel=' + d + ']').click()", deel); pg.wait_for_timeout(250)
    pg.evaluate("t => (document.querySelector('.deel-tabs [data-tab=' + t + ']') || {click(){}}).click()", tab); pg.wait_for_timeout(350)

with sync_playwright() as p:
    px = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")
    br = p.chromium.launch(channel="chrome", headless=True, proxy={"server": px, "bypass": "localhost,127.0.0.1"} if (px and LIVE) else None, args=["--ignore-certificate-errors"])
    for app, pfx, eigen in APPS:
        map_ = app.capitalize() if LIVE else app
        pg = br.new_page(viewport={"width": 390, "height": 844}); pe = []
        pg.on("pageerror", lambda e: pe.append(str(e)))
        pg.add_init_script(f"window.SP_TEST_UUR = 12; try {{ if (!sessionStorage.getItem('t')) {{ localStorage.clear(); sessionStorage.setItem('t', '1'); }} localStorage.setItem('{pfx}introKlaar', 'true'); localStorage.setItem('{pfx}lang', JSON.stringify('{eigen}')) }} catch (e) {{}}")
        pg.goto(f"{BASIS}/{map_}/index.html"); pg.wait_for_selector("#nav .deel-btn", timeout=30000); pg.wait_for_timeout(800)
        pg.evaluate("document.querySelector('.reinstall-note button') && document.querySelector('.reinstall-note button').click()")
        # --- 1. woorden vooraf -> opdracht ---
        naar(pg, "zeggen", "gesprek")
        pg.evaluate("document.querySelectorAll('button.gsp-tab')[2].click()"); pg.wait_for_timeout(300)
        pg.evaluate("document.querySelectorAll('.oef-open')[0].click()"); pg.wait_for_timeout(300)
        # ook een ander niveau dan 1: zet het gesprek op niveau 2 (de knop leest het niveau bij het tikken)
        pg.evaluate("(() => { const s = OEF_NAAM.st(); if (WOORDEN_VOORAF[s.scene][2]) s.versie = 2; })()")
        st = pg.evaluate("(() => { const s = OEF_NAAM.st(); return { scene: s.scene, versie: s.versie, woorden: WOORDEN_VOORAF[s.scene][s.versie].length }; })()")
        check(pg.locator(".wv-spel .wv-leer-knop").count() == 1, f"{app}: bij de woorden vóór het gesprek staat 📘 Leer deze woorden")
        pg.evaluate("document.querySelector('.wv-leer-knop').click()"); pg.wait_for_timeout(500)
        o = pg.evaluate("""(() => { const k = document.querySelector('#view .wv-kaart'); return k ? { rijen: k.querySelectorAll('.wv-rij').length, niv: (k.querySelector('.oef-niv') || {}).textContent || '',
             terug: !![...document.querySelectorAll('#view button')].find(b => /^← /.test(b.textContent)) } : null; })()""")
        niv_tekst = pg.evaluate("([v, id]) => { const sc = OEFEN.scene(id); return document.querySelector('#view .wv-kaart .oef-niv') ? document.querySelector('#view .wv-kaart .oef-niv').textContent : ''; }", [st["versie"], st["scene"]])
        check(o is not None and o["rijen"] == st["woorden"], f"{app}: de knop opent de opdracht Nieuwe woorden in dit gesprek", o)
        eerste = pg.evaluate("([id, v]) => WOORDEN_VOORAF[id][v][0][OPD_TEST.st() ? (OEFEN.TAAL || 'es') : 'es']", [st["scene"], st["versie"]])
        check(pg.evaluate("t => [...document.querySelectorAll('#view .wv-woord')].some(e => e.textContent === t)", eerste), f"{app}: de woorden van dát niveau: {eerste}")
        check(o is not None and o["niv"].strip().split(" ")[1:2] == [str(st["versie"])], f"{app}: op hetzelfde niveau als het gesprek ({st['versie']}): {o and o['niv']}", o)
        check(o is not None and o["terug"], f"{app}: met een knop terug naar het gesprek")
        pg.evaluate("[...document.querySelectorAll('#view button')].find(b => /^← /.test(b.textContent)).click()"); pg.wait_for_timeout(500)
        check(pg.locator(".wv-spel").count() == 1, f"{app}: terug bij de woorden van hetzelfde gesprek")
        pg.evaluate("document.querySelector('.wv-over').click()"); pg.wait_for_function("OEF_NAAM.st().opts", timeout=20000)
        # --- 2. foutkaart: melden ---
        fout = pg.evaluate("(() => { const s = OEF_NAAM.st(); return s.opts.find(o => o.k === 'fout'); })()")
        if fout and fout.get("echt") and fout["echt"]["soort"] != "mis":
            pg.evaluate("t => { const x = [...document.querySelectorAll('.oef-keuze .oef-es')].find(e => e.textContent.trim() === OEF_NAAM.naam(t).trim()); (x.closest('button') || x).click(); }", fout["es"])
            pg.wait_for_function("OEF_NAAM.st().opts", timeout=20000)
            check(pg.locator(".oef-kaart .meld-les .meld-knop").count() == 1, f"{app}: op de foutkaart kun je een fout melden")
        check(pg.locator("#view .meld-pagina .meld-knop").count() == 1, f"{app}: onder een oefengesprek kun je een fout melden")
        # --- 3. melden op de pagina's ---
        for deel, tab, moet in [("zeggen", "zinnen", 1), ("zeggen", "onderwerpen", 1), ("zeggen", "reageren", 1), ("zeggen", "mijnzinnen", 0),
                                ("oefenen", "vandaag", 1), ("oefenen", "leren", 1), ("oefenen", "uitspraak", 1), ("begrijpen", "regels", 1), ("begrijpen", "bouwen", 1)]:
            naar(pg, deel, tab)
            n = pg.locator("#view .meld-pagina").count()
            check(n == moet, f"{app}: {tab}: {'een' if moet else 'geen'} knop om een fout te melden", n)
        naar(pg, "zeggen", "gesprek"); pg.evaluate("document.querySelectorAll('button.gsp-tab')[0].click()"); pg.wait_for_timeout(300)
        check(pg.locator("#view .meld-pagina").count() == 0, f"{app}: niet onder de chat (daar meld je per vertaling)")
        # melding bewaren bij een opdracht
        naar(pg, "oefenen", "leren")
        pg.evaluate("OPD_TEST.open ? OPD_TEST.open() : 0"); pg.wait_for_timeout(300)
        pg.evaluate("document.querySelector('#view .oef-lijst .oef-open').click()"); pg.wait_for_timeout(400)
        pg.evaluate("document.querySelector('#view .meld-pagina .meld-knop').click()"); pg.wait_for_timeout(200)
        r = pg.evaluate("[...document.querySelectorAll('#view .meld-pagina [data-reden]')].map(b => b.dataset.reden)")
        check(r == ["vertaling", "uitleg", "antwoord", "anders"], f"{app}: keuzes bij een les-melding", r)
        pg.evaluate("document.querySelector('#view .meld-pagina [data-reden=uitleg]').click()")
        pg.fill("#view .meld-pagina .meld-goed", "test 5.5")
        pg.evaluate("document.querySelector('#view .meld-pagina .meld-bewaar').click()"); pg.wait_for_timeout(200)
        mld = pg.evaluate("SP_MELD.lijst()")
        last = mld[-1] if mld else {}
        check(last.get("reden") == "uitleg" and last.get("goed") == "test 5.5" and last.get("les") == 1, f"{app}: de melding is bewaard", last)
        check("leren · opdrachten · " in last.get("vert", "") and "stap 1 uitleg0" in last.get("vert", ""), f"{app}: de melding zegt waar je was: {last.get('vert')}", last)
        check(len(last.get("zin", "")) > 2, f"{app}: met een zin van het scherm: {last.get('zin', '')[:50]}", last)
        mail = pg.evaluate("decodeURIComponent(SP_MELD.mail().href)")
        check("Waar: leren · opdrachten" in mail and "Opmerking: test 5.5" in mail, f"{app}: de mail zegt waar en wat", mail[-200:])
        # --- 4. opdrachten: geen dubbel label, jouw keuze ---
        pg.evaluate("OPD_TEST.ga ? OPD_TEST.ga('antwoord1') : 0"); pg.wait_for_timeout(300)
        if pg.evaluate("!!OPD_TEST.ga"):
            pg.evaluate("document.querySelector('#view .quiz-list button').click()"); pg.wait_for_timeout(300)
            t = pg.evaluate("document.getElementById('view').innerText")
            check("Te kort: Te kort" not in t and "←:" not in t and "  ←" not in t, f"{app}: geen dubbel label en geen los pijltje", t[:200])
            check(pg.evaluate("t => document.getElementById('view').innerText.indexOf(t) >= 0", pg.evaluate("OEF_NAAM.L({nl:'Jouw keuze',en:'Your choice',de:'Deine Wahl',fr:'Ton choix',es:'Tu elección'})")), f"{app}: je keuze is aangegeven")
        # --- 5. regels ---
        naar(pg, "begrijpen", "regels")
        titels = pg.evaluate("[...document.querySelectorAll('#view .card .sec-title')].map(e => e.textContent)")
        if app != "spanish":
            check(len([x for x in titels if x.startswith("9.")]) == 1, f"{app}: Regels heeft een negende regel over schrijven", titels[-2:])
        check(not pe, f"{app}: geen JavaScript-fouten", pe[:2])
        pg.close()
    br.close()
print("Alles geslaagd." if not fouten else f"{len(fouten)} fout(en).")
sys.exit(1 if fouten else 0)
