"""Browsertest van de foutmeldingen: melden, verzamelen, herinnering om 18:50 (eigen tijdzone) en versturen.

Gebruik: python3 tests/test-meld.py [adres van de builds] [mappen]
  lokaal: python3 tests/test-meld.py http://127.0.0.1:8812 spaans,nederlands
  live:   python3 tests/test-meld.py https://speechpartner.github.io Spanish,Dutch
"""
import sys, urllib.parse
from datetime import datetime
from zoneinfo import ZoneInfo
from playwright.sync_api import sync_playwright

WORTEL = sys.argv[1].rstrip("/") if len(sys.argv) > 1 else "http://127.0.0.1:8812"
ES, NL = (sys.argv[2] if len(sys.argv) > 2 else "spaans,nederlands").split(",")
fouten = []


def check(ok, wat):
    print(("  ok  " if ok else "  FOUT ") + wat)
    if not ok:
        fouten.append(wat)


def tijd(zone, u, m, s=0):
    return datetime(2026, 12, 10, u, m, s, tzinfo=ZoneInfo(zone))


def open_app(pg, app, pfx, taal):
    pg.goto(f"{WORTEL}/{app}/index.html")
    pg.evaluate(f"localStorage.setItem('{pfx}lang', JSON.stringify('{taal}'))")
    pg.reload()
    pg.wait_for_function("window.SP_MELD", timeout=20000)


def vertaal(pg, zin):
    pg.fill("#vtxt", zin)
    pg.click("#vbtn")
    pg.wait_for_selector("#transOut:not([hidden])")


def kaart(pg):
    return pg.locator("#meldKaart").inner_text() if pg.locator("#meldKaart").count() else ""


with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome", headless=True)

    # ---- Spaanse app, Amsterdam: melden vóór 18:50, herinnering om 18:50
    print("Spaanse app, tijdzone Europe/Amsterdam")
    ctx = b.new_context(timezone_id="Europe/Amsterdam", viewport={"width": 390, "height": 844})
    pg = ctx.new_page()
    pg.clock.install(time=tijd("Europe/Amsterdam", 18, 40))
    open_app(pg, ES, "gg_", "nl")
    vertaal(pg, "Ik heb honger.")
    check(pg.locator("#transOut .meld-knop").count() == 1, "Vertalen: knop Meld fout onder de eigen vertaling")
    pg.click("#transOut .meld-knop")
    pg.click("#transOut [data-reden=aanspreek]")
    pg.fill("#transOut .meld-goed", "Tengo hambre.")
    pg.click("#transOut .meld-bewaar")
    check("18:50" in pg.locator("#transOut .meld").inner_text(), "melding bewaard, met uitleg over de herinnering")
    l = pg.evaluate("SP_MELD.lijst()")
    check(len(l) == 1 and l[0]["reden"] == "aanspreek" and l[0]["goed"] == "Tengo hambre." and l[0]["van"] == "nl" and l[0]["naar"] == "es", "opgeslagen: %s" % l)
    check(pg.evaluate("localStorage.getItem('gg_meldingen') !== null"), "opslag met het voorvoegsel van de app (Exporteer en Wis nemen het mee)")
    # dezelfde zin nog eens melden: geen dubbele melding
    vertaal(pg, "Ik heb honger.")
    pg.click("#transOut .meld-knop"); pg.click("#transOut [data-reden=aanspreek]"); pg.fill("#transOut .meld-goed", "Tengo hambre."); pg.click("#transOut .meld-bewaar")
    check(len(pg.evaluate("SP_MELD.lijst()")) == 1, "zelfde zin twee keer gemeld: één melding")
    check("1" in pg.evaluate("document.getElementById('meldStatus').textContent") and pg.evaluate("!document.getElementById('meldVerstuur').hidden"), "Instellingen: aantal en knop Verstuur")
    pg.clock.fast_forward(5000)
    check(kaart(pg) == "", "vóór 18:50: geen herinnering")
    pg.clock.fast_forward(10 * 60 * 1000 + 5000)
    pg.wait_for_function("document.getElementById('meldKaart')", timeout=6000)
    k = kaart(pg)
    check("1 foutmelding" in k, "om 18:50: herinnering in beeld: " + k.replace("\n", " | "))
    # Versturen
    pg.evaluate("() => [...document.querySelectorAll('#meldKaart button')].find(x => x.textContent === 'Verstuur').click()")
    href = pg.evaluate("window.SP_MELD_LAATSTE || ''")
    q = urllib.parse.urlparse(href)
    velden = urllib.parse.parse_qs(q.query)
    body = velden.get("body", [""])[0]
    check(q.scheme == "mailto" and q.path == "speechpartner404@gmail.com", "mail aan speechpartner404@gmail.com")
    check("Foutmeldingen" in velden.get("subject", [""])[0] and "(1)" in velden.get("subject", [""])[0], "onderwerp: " + velden.get("subject", [""])[0])
    check("[nl>es · app · aanspreek · 2026-12-10" in body and "Zin: Ik heb honger." in body and "Goede vertaling: Tengo hambre." in body, "inhoud van de mail klopt")
    check("verstuurd" in kaart(pg), "vraag of de mail verstuurd is")
    pg.evaluate("() => [...document.querySelectorAll('#meldKaart button')].find(x => x.textContent === 'Ja, verstuurd').click()")
    check(len(pg.evaluate("SP_MELD.lijst()")) == 0 and pg.evaluate("document.getElementById('meldVerstuur').hidden"), "na 'Ja, verstuurd': lijst leeg, knop weg")
    # Nieuwe melding dezelfde avond: geen tweede herinnering vandaag
    vertaal(pg, "Ik ben moe.")
    pg.click("#transOut .meld-knop"); pg.click("#transOut .meld-bewaar")
    pg.evaluate("SP_MELD.herinner()")
    check(kaart(pg) == "", "maar één herinnering per dag")
    # Volgende dag 18:50: weer een herinnering
    pg.clock.fast_forward(24 * 3600 * 1000)
    pg.wait_for_function("document.getElementById('meldKaart')", timeout=6000)
    check("1 foutmelding" in kaart(pg), "volgende dag om 18:50 opnieuw")
    pg.evaluate("() => [...document.querySelectorAll('#meldKaart button')].find(x => x.textContent === 'Later').click()")
    # Veel meldingen: verdeeld over meer mails
    pg.evaluate("""() => { const l = []; for (let i = 0; i < 80; i++) l.push({ zin: 'Dit is een vrij lange testzin nummer ' + i + ' met wat extra woorden erbij', vert: 'Esta es una frase de prueba bastante larga número ' + i, van: 'nl', naar: 'es', bron: 'app', reden: 'anders', goed: '', d: '2026-12-10', v: 'x' });
      localStorage.setItem('gg_meldingen', JSON.stringify(l)); }""")
    n = pg.evaluate("SP_MELD.mail().n")
    lengte = pg.evaluate("SP_MELD.mail().href.length")
    check(0 < n < 80 and lengte < 9000, "80 meldingen: eerste mail met %d, adres %d tekens" % (n, lengte))
    pg.evaluate("document.getElementById('settings').classList.add('open'); document.getElementById('meldVerstuur').click()")
    pg.evaluate("() => [...document.querySelectorAll('#meldKaart button')].find(x => x.textContent === 'Ja, verstuurd').click()")
    rest = len(pg.evaluate("SP_MELD.lijst()"))
    check(rest == 80 - n and ("%d" % rest) in kaart(pg), "rest blijft staan, met aanbod voor een volgende mail (%d)" % rest)
    pg.evaluate("() => [...document.querySelectorAll('#meldKaart button')].find(x => x.textContent === 'Later').click()")
    pg.evaluate("document.getElementById('settings').classList.remove('open')")
    pg.evaluate("() => { const b = document.getElementById('meldWis'); b.click(); b.click(); }")
    check(len(pg.evaluate("SP_MELD.lijst()")) == 0, "Wis foutmeldingen (twee keer tikken)")
    # Chat: bericht van de gesprekspartner
    # werkt met de oude balk en met de drie delen (5.0): zoekt de pagina zo nodig binnen elk deel
    pg.evaluate("(t) => { const n = (x) => x.textContent.replace(/[^\\p{L} ]/gu, '').trim(); const zoek = () => [...document.querySelectorAll('#nav button, #dock button, .deel-tabs button')].find(x => !x.classList.contains('deel-btn') && (n(x) === t || n(x).indexOf(t) === 0)); let b = zoek(); if (!b) { for (const d of document.querySelectorAll('#nav .deel-btn')) { d.click(); b = zoek(); if (b) break; } } b && b.click(); }", "Gesprek")
    pg.wait_for_timeout(300)
    pg.evaluate("() => { const b = [...document.querySelectorAll('.gsp-tab')].find(x => /Chat/.test(x.textContent)); b && b.click(); }")
    pg.wait_for_selector("#gIn")
    pg.evaluate("() => { const b = [...document.querySelectorAll('.who-opt')].find(x => /zei/.test(x.textContent)); b && b.click(); }")
    pg.fill("#gIn", "Tengo hambre.")
    pg.press("#gIn", "Enter")
    pg.wait_for_timeout(400)
    pg.locator(".chat-b.partner").last.click()
    pg.wait_for_timeout(300)
    check(pg.locator(".sheet .meld-knop").count() >= 1, "uitleg van een bericht: knop Meld fout")
    pg.locator(".sheet button", has_text="Verbeter vertaling").click()
    pg.fill(".sheet .teach-input", "Ik heb trek.")
    pg.locator(".sheet button", has_text="Opslaan").click()
    pg.wait_for_timeout(300)
    check("Jouw verbetering ook als fout melden?" in pg.locator(".sheet").inner_text(), "na Verbeter vertaling: aanbod om de verbetering te melden")
    pg.locator(".sheet .meld-knop").last.click()
    check(pg.locator(".sheet .meld-goed").input_value() == "Ik heb trek.", "goede vertaling staat al ingevuld")
    ctx.close()

    # ---- Nederlandse app, Spaanse gebruiker, tijdzone New York: herinnering om 18:50 daar
    print("Nederlandse app, gebruikerstaal es, tijdzone America/New_York")
    ctx = b.new_context(timezone_id="America/New_York")
    pg = ctx.new_page()
    pg.clock.install(time=tijd("America/New_York", 18, 49, 30))
    open_app(pg, NL, "spnl_", "es")
    vertaal(pg, "Tengo hambre.")
    knop = pg.locator("#transOut .meld-knop")
    check(knop.count() == 1 and knop.inner_text() == "⚑ Avisar de un error", "Spaanse interface: " + (knop.inner_text() if knop.count() else ""))
    knop.click(); pg.click("#transOut .meld-bewaar")
    pg.clock.fast_forward(60 * 1000)
    pg.wait_for_function("document.getElementById('meldKaart')", timeout=6000)
    check("1 aviso" in kaart(pg), "18:50 in New York: herinnering in het Spaans: " + kaart(pg).replace("\n", " | "))
    ctx.close()
    b.close()

print("Alles geslaagd." if not fouten else "%d fout(en)." % len(fouten))
sys.exit(1 if fouten else 0)
