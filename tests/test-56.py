"""Browsertest 5.6 (alle vijf apps): het vlaggetje op elke vertaalkaart.
- Vlaggetjes op: Situaties (ook met "Of:"-zinnen), Zinnen, Reageren (en de antwoordstijlen), Gesprek > Chat en Oefenen.
- Tik op een vlaggetje: venster "Foute vertaling melden". Bij meer zinnen kies je eerst welke; daarna zie je de zin en
  de vertaling, en kies je: 1. wat er niet klopt, 2. waar de fout zit (zin / vertaling / weet ik niet), 3. hoe het wel moet.
- Bewaren: de melding heeft zin, vertaling, reden, kant en opmerking; het vlaggetje wordt rood; Klaar sluit het venster.
- De mail en het overzicht bij Instellingen zeggen waar de fout zit. Een tik naast het venster sluit het zonder melding.
Gebruik: python3 tests/test-56.py <basisadres>, bijvoorbeeld http://127.0.0.1:8870 of https://speechpartner.github.io"""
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
# 6.0: Zinnen heeft drie filters: 0 Per onderwerp, 1 Per situatie, 2 Wat zeg ik terug?
def filter_(pg, i):
    naar(pg, "praten", "zinnen")
    pg.evaluate("i => document.querySelectorAll('.z-filter .sub-tab')[i].click()", i); pg.wait_for_timeout(400)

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
        # --- vlaggetjes op de kaarten ---
        filter_(pg, 0)
        nz = pg.evaluate("[...document.querySelectorAll('#view .card')].filter(c => c.querySelector('.es') && c.querySelector('.nl')).length")
        nv = pg.locator("#view .card .vlag").count()
        check(nv > 0 and nv >= nz - 2, f"{app}: Zinnen: een vlaggetje op de vertaalkaarten ({nv} van {nz})", (nv, nz))
        # 5.6.1: het vlaggetje is dezelfde knop als "⚑ Meld een fout" onderaan de pagina (geen eigen blauwe stijl)
        stijl = pg.evaluate("""(() => { const v = document.querySelector('#view .card .vlag'), k = document.querySelector('#view .meld-pagina .meld-knop'); if (!v || !k) return null;
            const a = getComputedStyle(v), b = getComputedStyle(k), w = ['backgroundColor', 'borderTopColor', 'color', 'fontSize', 'borderTopWidth', 'borderRadius'];
            return { zelfde: w.every(x => a[x] === b[x]), v: w.map(x => a[x]), k: w.map(x => b[x]), tekst: v.textContent }; })()""")
        check(stijl and stijl["zelfde"] and stijl["tekst"] == "⚑", f"{app}: het vlaggetje ziet eruit als de knop onderaan de pagina", stijl)
        filter_(pg, 2)
        check(pg.locator("#view .card .vlag").count() > 0, f"{app}: Wat zeg ik terug?: vlaggetjes")
        filter_(pg, 1)
        kaarten = pg.locator("#view .sit-b").count(); vl = pg.locator("#view .sit-b .vlag").count()
        check(kaarten > 0 and vl == kaarten, f"{app}: Situaties: elk bericht een vlaggetje ({vl}/{kaarten})", (vl, kaarten))
        check(pg.evaluate("[...document.querySelectorAll('#view .sit-b')].every(c => c.querySelector('.sit-wie.met-vlag .vlag'))"), f"{app}: het vlaggetje staat rechts naast Jij / De ander")
        # een kaart met een Of:-zin
        idx = pg.evaluate("[...document.querySelectorAll('#view .sit-b')].findIndex(c => c.querySelector('.sit-of'))")
        if idx < 0: idx = 0
        n_of = pg.evaluate("i => document.querySelectorAll('#view .sit-b')[i].querySelectorAll('.sit-of').length", idx)
        pg.evaluate("i => document.querySelectorAll('#view .sit-b')[i].querySelector('.vlag').click()", idx); pg.wait_for_timeout(300)
        check(pg.locator(".vlag-sheet").count() == 1, f"{app}: tik op het vlaggetje opent Foute vertaling melden")
        keus = pg.locator(".vlag-sheet .vlag-keus").count()
        check(keus == (n_of + 1 if n_of else 0), f"{app}: bij meer zinnen kies je eerst welke ({keus} keuzes, {n_of} Of:-zinnen)", keus)
        if keus:
            check(pg.locator(".vlag-sheet .meld-form").count() == 0, f"{app}: nog geen formulier vóór je een zin kiest")
            pg.evaluate("document.querySelectorAll('.vlag-sheet .vlag-keus')[1].click()"); pg.wait_for_timeout(250)
            gekozen = pg.evaluate("document.querySelectorAll('.vlag-sheet .vlag-keus')[1].querySelector('.es').textContent.replace(/^[^:]+: /, '')")
        else:
            gekozen = pg.evaluate("i => document.querySelectorAll('#view .sit-b')[i].querySelector('.es').textContent", idx)
        f = pg.evaluate("(() => { const s = document.querySelector('.vlag-sheet'); return { wat: (s.querySelector('.meld-wat .es') || {}).textContent, redenen: [...s.querySelectorAll('[data-reden]')].map(b => b.dataset.reden), kant: [...s.querySelectorAll('[data-kant]')].map(b => b.dataset.kant), vragen: [...s.querySelectorAll('.meld-vraag')].length, invoer: !!s.querySelector('.meld-goed') }; })()")
        gekozen_zichtbaar = pg.evaluate("t => [...document.querySelectorAll('.vlag-sheet .vlag-keus.gekozen .es, .vlag-sheet .meld-wat .es')].some(e => e.textContent.replace(/^[^:]+: /, '') === t)", gekozen)
        check(gekozen_zichtbaar, f"{app}: het venster laat de gekozen zin zien: {gekozen}", f)
        check(f["redenen"] == ["betekenis", "aanspreek", "onnatuurlijk", "grammatica", "anders"] and f["kant"] == ["zin", "vertaling", "weet"] and f["invoer"], f"{app}: drie vragen: wat, waar en hoe het wel moet", f)
        pg.evaluate("document.querySelector('.vlag-sheet [data-reden=onnatuurlijk]').click()")
        pg.evaluate("document.querySelector('.vlag-sheet [data-kant=vertaling]').click()")
        pg.fill(".vlag-sheet .meld-goed", "betere vertaling 5.6")
        pg.evaluate("document.querySelector('.vlag-sheet .meld-bewaar').click()"); pg.wait_for_timeout(200)
        last = (pg.evaluate("SP_MELD.lijst()") or [{}])[-1]
        check(last.get("zin") == gekozen and last.get("reden") == "onnatuurlijk" and last.get("kant") == "vertaling" and last.get("goed") == "betere vertaling 5.6" and last.get("bron") == "situatie", f"{app}: de melding is bewaard met zin, reden, kant en opmerking", last)
        check(pg.locator(".vlag-sheet .vlag-klaar").count() == 1, f"{app}: na bewaren: knop Klaar")
        pg.evaluate("document.querySelector('.vlag-sheet .vlag-klaar').click()"); pg.wait_for_timeout(300)
        check(pg.locator(".vlag-sheet").count() == 0, f"{app}: Klaar sluit het venster")
        check(pg.evaluate("i => document.querySelectorAll('#view .sit-b')[i].querySelector('.vlag').classList.contains('gemeld')", idx), f"{app}: het vlaggetje van die kaart is nu rood")
        # naast het venster tikken sluit zonder melding
        pg.evaluate("document.querySelectorAll('#view .sit-b')[0].querySelector('.vlag').click()"); pg.wait_for_timeout(250)
        n = len(pg.evaluate("SP_MELD.lijst()"))
        pg.evaluate("document.querySelector('.vlag-bg').dispatchEvent(new MouseEvent('click', {bubbles: true}))"); pg.wait_for_timeout(250)
        check(pg.locator(".vlag-sheet").count() == 0 and len(pg.evaluate("SP_MELD.lijst()")) == n, f"{app}: naast het venster tikken sluit zonder melding")
        mail = pg.evaluate("decodeURIComponent(SP_MELD.mail().href)")
        check("Fout in: de vertaling" in mail and "betere vertaling 5.6" in mail, f"{app}: de mail zegt waar de fout zit", mail[-200:])
        pg.evaluate("document.getElementById('setBtn').click()"); pg.wait_for_timeout(300)
        pg.evaluate("document.querySelector('#meldLijst .meld-toon').click()"); pg.wait_for_timeout(200)
        check(pg.locator("#meldLijst .meld-item-kant").count() >= 1, f"{app}: het overzicht bij Instellingen zegt waar de fout zit")
        pg.evaluate("document.getElementById('setBtn').click()"); pg.wait_for_timeout(300)
        # --- Oefenen: vlaggetje op de berichten, klik opent niet ook iets anders ---
        # 6.0: het oefengesprek is de vijfde stap van een onderwerp bij Leren
        pg.evaluate("document.querySelector('#nav [data-deel=leren]').click()"); pg.wait_for_timeout(300)
        pg.evaluate("(document.querySelector('.terug-hub') || {click(){}}).click()"); pg.wait_for_timeout(200)
        pg.evaluate("document.querySelector('.lp-onderwerp').click()"); pg.wait_for_timeout(300)
        pg.evaluate("document.querySelector('.lp-stap[data-stap=gesprek] .lp-start').click()"); pg.wait_for_timeout(400)
        pg.evaluate("document.querySelector('.wv-over') && document.querySelector('.wv-over').click()"); pg.wait_for_function("OEF_NAAM.st().opts", timeout=20000)
        check(pg.locator(".chat-b.partner .vlag").count() >= 1, f"{app}: Oefenen: vlaggetje op het bericht van de ander")
        pg.evaluate("document.querySelector('.chat-b.partner .vlag').click()"); pg.wait_for_timeout(250)
        check(pg.locator(".vlag-sheet .meld-form").count() == 1, f"{app}: Oefenen: het venster opent met het formulier")
        pg.evaluate("document.querySelector('.vlag-sheet .sheet-dicht').click()"); pg.wait_for_timeout(250)
        check(pg.locator(".vlag-sheet").count() == 0, f"{app}: ✕ sluit het venster")
        # --- Gesprek > Chat: na een zin van jou ---
        # een gesprek beginnen via de wisselkaart bij Zinnen (die gaat naar Gesprek > Chat)
        filter_(pg, 0)
        pg.evaluate("document.querySelector('#view .carousel .es').click()"); pg.wait_for_timeout(900)
        nb = pg.locator("#view .chat-b").count(); nvb = pg.locator("#view .chat-b .vlag").count()
        check(nb >= 1, f"{app}: Chat: gesprek begonnen ({nb} berichten)")
        if nb:
            check(nvb >= 1, f"{app}: Chat: vlaggetjes op berichten met een vertaling ({nvb}/{nb})")
            if nvb:
                pg.evaluate("document.querySelector('#view .chat-b .vlag').click()"); pg.wait_for_timeout(250)
                check(pg.locator(".vlag-sheet").count() == 1 and pg.locator(".sheet:not(.vlag-sheet)").count() == 0, f"{app}: Chat: het vlaggetje opent alleen het meldvenster, niet de uitleg")
                pg.evaluate("document.querySelector('.vlag-sheet .sheet-dicht').click()"); pg.wait_for_timeout(200)
        check(not pe, f"{app}: geen JavaScript-fouten", pe[:2])
        pg.close()
    br.close()
print("Alles geslaagd." if not fouten else f"{len(fouten)} fout(en).")
sys.exit(1 if fouten else 0)
