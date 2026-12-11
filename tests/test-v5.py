"""Browsertest van de testversie 5: introductie, drie delen, Mijn zinnen, Herhalen, dagdoel en reeks, reisplan,
kort openingsbeeld, Info en Klaar voor offline. Gebruik: python3 tests/test-v5.py <adres van index.html>"""
import sys
from datetime import date, timedelta
from playwright.sync_api import sync_playwright

import re
URL = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8860/Spanish/testversie/index.html"
# Welke app: doeltaal en opslagprefix uit het adres; de test gebruikt Nederlands als eigen taal (in de Nederlandse app Engels)
DOEL = next((c for n, c in [("/German/", "de"), ("/French/", "fr"), ("/English/", "en"), ("/Dutch/", "nl")] if n in URL), "es")
P = "gt_" if "testversie" in URL else ("gg_" if DOEL == "es" else "sp" + DOEL + "_")
EIGEN = "en" if DOEL == "nl" else "nl"
ANDER = "de" if EIGEN == "en" else ("fr" if DOEL == "en" else "en")
VRAAG = {"en": "Which language", "de": "Welche Sprache", "fr": "Quelle langue"}
TX = {"nl": {"stat": "Waar is het station?", "antw": "Toon het antwoord", "wist": "Wist ik", "klaar": "Klaar voor vandaag", "reis": "Maak mijn reisplan", "intro": "Introductie opnieuw bekijken", "toon": "Toon ", "nog": "Nog oefenen"},
      "en": {"stat": "Where is the station?", "antw": "Show the answer", "wist": "Knew it", "klaar": "Done for today", "reis": "Make my travel plan", "intro": "Watch the introduction again", "toon": "Show ", "nog": "Practice again"}}[EIGEN]
fouten = []
def check(ok, wat):
    print(("  ok  " if ok else "  FOUT ") + wat)
    if not ok: fouten.append(wat)

with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome", headless=True)
    ctx = b.new_context(viewport={"width": 390, "height": 844}, locale="nl-NL")
    pg = ctx.new_page(); pe = []
    pg.on("pageerror", lambda e: pe.append(str(e)))
    pg.goto(URL)
    # ---- introductie
    pg.wait_for_selector("#intro", timeout=30000)
    check(pg.evaluate("!document.getElementById('spSplash')"), "introductie pas na het openingsbeeld")
    check("1 / 5" in pg.locator("#intro").inner_text(), "stap 1 van 5")
    pg.click(f"#intro [data-taal={EIGEN}]"); pg.wait_for_timeout(300)
    pg.wait_for_timeout(800)
    check(pg.evaluate("(() => { const b = document.querySelector('#intro .intro-over').getBoundingClientRect(); const e = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return !!(e && e.closest('.intro-over')); })()"), "Overslaan is aan te tikken (de ara ligt er niet over)")
    check(pg.locator(f"#intro [data-taal={DOEL}]").count() == 0, "de doeltaal staat niet tussen de eigen talen")
    pg.click(f"#intro [data-taal={ANDER}]"); pg.wait_for_timeout(300)
    check(VRAAG[ANDER] in pg.locator("#intro").inner_text() and pg.evaluate(f"localStorage.getItem('{P}lang')") == f'"{ANDER}"', f"taal kiezen: de introductie en de app gaan over op {ANDER}")
    pg.click(f"#intro [data-taal={EIGEN}]"); pg.wait_for_timeout(300)
    pg.click("#intro .intro-verder")
    pg.click("#intro [data-doel=leren]")
    check(pg.evaluate(f"localStorage.getItem('{P}doel')") == '"leren"', "doel opgeslagen")
    pg.click("#intro .intro-vb >> nth=0"); pg.wait_for_timeout(300)
    uit = pg.locator("#intro .intro-uit").inner_text()
    check(pg.locator("#intro .intro-uit .es").count() == 1 and pg.locator("#intro .intro-uit .es").inner_text().strip() != "", "meteen proberen: voorbeeldzin vertaald: " + uit.split(chr(10))[0])
    pg.click("#intro .intro-verder")
    check(pg.locator("#intro .offline-rij").count() >= 1 and "Download" in pg.locator("#intro").inner_text(), "stap 4: klaar voor offline met grootte en downloadknop")
    # Terug: een stap terug en weer verder
    pg.click("#intro .intro-terug"); pg.wait_for_timeout(200)
    check("3 / 5" in pg.locator("#intro").inner_text() and pg.locator("#intro .intro-vb").count() == 3, "Terug: terug naar 'Probeer het meteen'")
    pg.click("#intro .intro-terug"); pg.click("#intro .intro-terug"); pg.wait_for_timeout(200)
    check("1 / 5" in pg.locator("#intro").inner_text() and pg.evaluate("getComputedStyle(document.querySelector('#intro .intro-terug')).visibility") == "hidden", "Terug tot de eerste stap; daar geen Terug-knop")
    pg.click("#intro .intro-verder"); pg.click("#intro [data-doel=leren]"); pg.click("#intro .intro-vb >> nth=0"); pg.click("#intro .intro-verder")
    # Downloads geaccepteerd (hier zonder te downloaden: alles uitgevinkt) → microfoontest in de eigen taal
    pg.evaluate("document.querySelectorAll('#intro .offline-rij input').forEach(c => { if (!c.disabled && c.checked) c.click(); })")
    pg.click("#intro .offline-blok button.primary"); pg.wait_for_timeout(300)
    check("5 / 5" in pg.locator("#intro").inner_text() and pg.locator("#intro .intro-mic").count() == 1, "na de downloads: stap 5, microfoon testen")
    # Nep-spraakherkenning: de test hoort "Waar is het station?" in het Nederlands
    pg.evaluate("""window.__srTaal = null; window.webkitSpeechRecognition = window.SpeechRecognition = function () { var r = this;
      r.start = function () { window.__srTaal = r.lang; setTimeout(function () { r.onresult && r.onresult({ resultIndex: 0, results: [Object.assign([{ transcript: '""" + TX["stat"] + """' }], { isFinal: true })] }); r.onend && r.onend(); }, 50); };
      r.stop = function () {}; };""")
    pg.click("#intro .intro-mic"); pg.wait_for_timeout(500)
    uit = pg.locator("#intro .intro-uit").inner_text()
    check(pg.evaluate("window.__srTaal") == {"nl": "nl-NL", "en": "en-GB"}[EIGEN] and TX["stat"] in uit and pg.locator("#intro .intro-uit .es").count() == 1, "microfoontest: herkend in de eigen taal en vertaald naar de doeltaal: " + uit.replace(chr(10), " | "))
    pg.click("#intro .intro-klaar"); pg.wait_for_timeout(500)
    check(pg.locator("#intro").count() == 0 and pg.evaluate(f"localStorage.getItem('{P}introKlaar')") == "true", "introductie gesloten en onthouden")
    check(pg.locator(".deel-tabs [data-tab=vandaag].active").count() == 1, "doel 'De taal leren': de app start bij Oefenen > Vandaag")
    # ---- drie delen
    check(pg.evaluate("[...document.querySelectorAll('#nav .deel-btn')].length") == 3 and pg.locator(".dock-nood").count() == 1, "onderaan drie delen, Nood vast bovenaan")
    check(pg.locator(".dock-l, .dock-r").count() == 0 and pg.evaluate("!/Webshop/.test(document.getElementById('nav').textContent)"), "geen zijknoppen en geen Webshop meer in de balk")
    pg.click("#nav [data-deel=zeggen]"); pg.wait_for_timeout(300)
    pg.click(".deel-tabs [data-tab=reageren]"); pg.wait_for_timeout(300)
    pg.click("#nav [data-deel=begrijpen]"); pg.wait_for_timeout(300)
    pg.click("#nav [data-deel=zeggen]"); pg.wait_for_timeout(300)
    check(pg.locator(".deel-tabs [data-tab=reageren].active").count() == 1, "een deel opent op de pagina waar je was")
    check(pg.evaluate("getComputedStyle(document.getElementById('nav')).visibility !== 'hidden' && !document.body.classList.contains('nav-away')"), "de balk met de delen blijft zichtbaar")
    # ---- sterretje en Mijn zinnen
    pg.click(".deel-tabs [data-tab=zinnen]"); pg.wait_for_timeout(300)
    pg.locator("#view .card .speak.ster").first.click()
    l = pg.evaluate(f"JSON.parse(localStorage.getItem('{P}mijnZinnen'))")
    check(len(l) == 1 and l[0]["es"] and l[0]["eigen"], "sterretje bewaart de zin met betekenis: %s" % l)
    pg.fill("#vtxt", "Ik heb honger." if EIGEN == "nl" else "I am hungry."); pg.click("#vbtn"); pg.wait_for_timeout(300)
    pg.locator("#transOut .speak.ster").first.click()
    check(len(pg.evaluate(f"JSON.parse(localStorage.getItem('{P}mijnZinnen'))")) == 2, "sterretje ook bij een vertaling")
    pg.locator("#transOut .speak.ster").first.click()
    check(len(pg.evaluate(f"JSON.parse(localStorage.getItem('{P}mijnZinnen'))")) == 1, "nog eens tikken haalt hem weg")
    pg.click(".deel-tabs [data-tab=mijnzinnen]"); pg.wait_for_timeout(300)
    check(pg.locator("#view .mz-kaart").count() == 1, "Mijn zinnen toont de bewaarde zin")
    # ---- herhalen en dagdoel
    pg.click("#nav [data-deel=oefenen]"); pg.click(".deel-tabs [data-tab=vandaag]"); pg.wait_for_timeout(300)
    pg.locator("#view .herhaal .btn", has_text=TX["antw"]).click()
    pg.locator("#view .herhaal .btn", has_text=TX["wist"]).click(); pg.wait_for_timeout(200)
    z = pg.evaluate(f"JSON.parse(localStorage.getItem('{P}mijnZinnen'))")[0]
    check(z["box"] == 1 and z["due"] == (date.today() + timedelta(days=1)).isoformat(), "Wist ik: morgen opnieuw (%s)" % z["due"])
    check(TX["klaar"] in pg.locator("#view .herhaal").inner_text(), "daarna klaar voor vandaag")
    pg.evaluate(f"localStorage.setItem('{P}dag', JSON.stringify({{dag: '{date.today().isoformat()}', punten: 9, gehaald: false, reeks: 2, laatst: '{(date.today()-timedelta(days=1)).isoformat()}'}}))")
    pg.click(".deel-tabs [data-tab=leren]"); pg.wait_for_timeout(300)
    k = pg.locator("#view .btn", has_text=re.compile("^" + TX["toon"]))
    if k.count():
        k.first.click(); pg.locator("#view .btn", has_text=TX["nog"]).first.click(); pg.wait_for_timeout(300)
    d = pg.evaluate(f"JSON.parse(localStorage.getItem('{P}dag'))")
    check(d["gehaald"] and d["reeks"] == 3 and pg.locator("#dagMelding").count() == 1, "10e oefening: doel gehaald, reeks 2 -> 3, melding")
    # ---- reisplan
    pg.click(".deel-tabs [data-tab=vandaag]"); pg.wait_for_timeout(300)
    vertrek = (date.today() + timedelta(days=5)).isoformat()
    pg.fill("#view .reis-datum", vertrek)
    pg.locator("#view .reis .btn", has_text=TX["reis"]).click(); pg.wait_for_timeout(300)
    rijen = pg.locator("#view .reis-rij").count()
    check(rijen == 4, "reisplan: 18 situaties over 5 dagen = 4 per dag (%d)" % rijen)
    eerste = pg.locator("#view .reis-rij .btn").first.inner_text()
    pg.locator("#view .reis-rij .btn").first.click(); pg.wait_for_timeout(400)
    check(pg.locator(".deel-tabs [data-tab=onderwerpen].active").count() == 1 and eerste.split(" ")[0] in pg.locator("#view").inner_text(), "tik op een situatie opent hem bij Onderwerpen: " + eerste)
    # ---- Info en Instellingen
    pg.click("#infoBtn"); pg.wait_for_timeout(400)
    vt = pg.locator("#view").inner_text()
    check(TX["intro"] in vt and "shop" in vt.lower() and pg.evaluate("!document.getElementById('noodDetails').open"), "Info: introductie opnieuw, webshop, noodgegevens ingeklapt")
    pg.evaluate("document.getElementById('settings').classList.add('open'); document.getElementById('offlineAlles').click()")
    check(pg.locator("#offlineKaart .offline-rij").count() >= 1, "Instellingen: Klaar voor offline")
    # ---- hulp per pagina
    pg.evaluate("document.getElementById('settings').classList.remove('open')")
    pg.click("#nav [data-deel=oefenen]"); pg.click(".deel-tabs [data-tab=vandaag]"); pg.wait_for_timeout(300)
    pg.click(".pagina-vraag, #view .paginaVraag, button[aria-label='Uitleg over deze pagina']") if pg.locator(".pagina-vraag, button[aria-label='Uitleg over deze pagina']").count() else None
    # ---- kort openingsbeeld bij de tweede opening op dezelfde dag
    pg.reload(); pg.wait_for_function("window.UIL && UIL.splash === 'klaar'", timeout=20000)
    check(pg.evaluate("UIL.splashKort === true") and pg.locator("#intro").count() == 0, "tweede keer vandaag: kort openingsbeeld, geen introductie")
    check(not pe, "geen fouten in de pagina: %s" % pe[:2])
    ctx.close()

    # ---- voorbeeldzinnen van de introductie in alle talen
    ctx = b.new_context(viewport={"width": 390, "height": 844}); pg = ctx.new_page()
    for taal in [t for t in ["en", "de", "fr", "nl", "es"] if t != DOEL and t != EIGEN]:
        pg.goto(URL); pg.evaluate(f"localStorage.setItem('{P}lang', JSON.stringify('{taal}'));localStorage.setItem('{P}introKlaar','false')"); pg.reload()
        pg.wait_for_function("window.SP_INTRO", timeout=20000)
        pg.evaluate("SP_INTRO.start()"); pg.wait_for_selector("#intro")
        pg.click("#intro .intro-verder"); pg.click("#intro [data-doel=reis]")
        goed = 0
        for i in range(3):
            pg.click(f"#intro .intro-vb >> nth={i}"); pg.wait_for_timeout(150)
            if pg.locator("#intro .intro-uit .es").count(): goed += 1
        check(goed == 3, f"voorbeeldzinnen in {taal}: {goed} van 3 vertaald")
    b.close()
print("Alles geslaagd." if not fouten else "%d fout(en)." % len(fouten))
sys.exit(1 if fouten else 0)
