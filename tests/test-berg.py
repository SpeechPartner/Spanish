"""Browsertest van de automatische vertaling (js/berg.js) in de gebouwde apps.

Gebruik:
  lokaal:  sh tests/test-berg-server.sh /tmp/vt /home/claude/versies
           python3 tests/test-berg.py http://127.0.0.1:8840 spaans,nederlands,engels,duits
  live:    python3 tests/test-berg.py https://speechpartner.github.io Spanish,Dutch,English,German
De wortel moet Spanish/vertaaltest/ (motor en modellen) bevatten, naast de mappen van de apps.

Controleert:
- Spaanse app, gebruikerstaal nl: aanbod bij een zin zonder eigen vertaling, download met voortgang, daarna de
  vertaling met ¿ en label; het vinkje bij Instellingen staat dan aan; een zin die de app zelf kan: geen
  automatische vertaling; melding bij jullie; tolkmodus (typvak blijft staan); chat; modellen niet dubbel in de
  cache van de app; offline na herladen;
- Nederlandse app, gebruikerstaal es: gebruikt meteen hetzelfde model (één cache voor alle apps);
- Engelse app, gebruikerstaal nl: maar twee modellen, label zonder "via het Engels"; vinkje uit = geen aanbod;
- Duitse app, gebruikerstaal fr: Frans en Duits via het Engels.
"""
import sys
from playwright.sync_api import sync_playwright

WORTEL = sys.argv[1].rstrip("/") if len(sys.argv) > 1 else "http://127.0.0.1:8840"
MAPPEN = (sys.argv[2] if len(sys.argv) > 2 else "spaans,nederlands,engels,duits").split(",")
ES, NL, EN, DE = MAPPEN
PFX = {ES: "gg_", NL: "spnl_", EN: "spen_", DE: "spde_"}
fouten = []


def check(ok, wat):
    print(("  ok  " if ok else "  FOUT ") + wat)
    if not ok:
        fouten.append(wat)


def open_app(pg, app, taal):
    pg.goto(f"{WORTEL}/{app}/index.html")
    pg.evaluate(f"localStorage.setItem('{PFX[app]}lang', JSON.stringify('{taal}'))")
    pg.reload()
    pg.wait_for_function("typeof BERG !== 'undefined' && ['geen','klaar','bezig'].indexOf(BERG.staat().status) >= 0", timeout=20000)


def vertaal(pg, zin):
    pg.fill("#vtxt", zin)
    pg.click("#vbtn")
    pg.wait_for_selector("#transOut:not([hidden])")


def berg_tekst(pg, timeout=60000):
    pg.wait_for_function("(document.querySelector('#transOut .berg .es')||{}).textContent", timeout=timeout)
    return pg.locator("#transOut .berg .es").inner_text()


def ga(pg, tab, sub=None):
    # werkt met de oude balk en met de drie delen (5.0): zoekt de pagina zo nodig binnen elk deel
    pg.evaluate("(t) => { const n = (x) => x.textContent.replace(/[^\\p{L} ]/gu, '').trim(); const zoek = () => [...document.querySelectorAll('#nav button, #dock button, .deel-tabs button')].find(x => !x.classList.contains('deel-btn') && (n(x) === t || n(x).indexOf(t) === 0)); let b = zoek(); if (!b) { for (const d of document.querySelectorAll('#nav .deel-btn')) { d.click(); b = zoek(); if (b) break; } } b && b.click(); }", tab)
    pg.wait_for_timeout(300)
    if sub:
        pg.evaluate("(t) => { const b = [...document.querySelectorAll('.gsp-tab')].find(x => x.textContent.indexOf(t) >= 0); b && b.click(); }", sub)
        pg.wait_for_timeout(200)


with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome", headless=True)

    # ---- Spaanse app, Nederlands
    print("Spaanse app, gebruikerstaal nl")
    ctx = b.new_context(); pg = ctx.new_page()
    open_app(pg, ES, "nl")
    check(pg.evaluate("!document.getElementById('bergOk').closest('.setrow').hidden && !document.getElementById('bergOk').checked"), "Instellingen: vinkje zichtbaar, nog uit")
    vertaal(pg, "Werk ik graag morgen?")
    check(pg.locator("#transOut .berg .berg-dl").count() == 1, "zin zonder eigen vertaling: aanbod om te downloaden")
    pg.click("#transOut .berg .berg-dl")
    pg.wait_for_function("BERG.staat().status === 'bezig'", timeout=10000)
    pg.wait_for_timeout(300)
    vg = pg.locator("#transOut .berg-dl").inner_text() if pg.locator("#transOut .berg-dl").count() else ""
    check("MB" in vg, "voortgang op de knop: " + vg)
    pg.wait_for_function("BERG.staat().status === 'klaar'", timeout=240000)
    t = berg_tekst(pg)
    check(t.startswith("¿") and t.endswith("?"), "vertaling na download: " + t)
    check("via het Engels" in pg.locator("#transOut .berg-label").inner_text(), "label met 'via het Engels'")
    check(pg.locator("#transOut .berg .meld-knop").count() == 1, "knop Meld fout bij de automatische vertaling")
    check(pg.evaluate("document.getElementById('bergOk').checked && localStorage.getItem('gg_bergOk') === 'true'"), "vinkje bij Instellingen staat nu aan")
    check("offline" in pg.evaluate("document.getElementById('bergStatus').textContent"), "status bij Instellingen: werkt ook offline")
    vertaal(pg, "Ik heb honger.")
    pg.wait_for_timeout(300)
    check(pg.locator("#transOut .berg").count() == 0, "eigen vertaling gaat voor")
    vertaal(pg, "Werken jullie graag morgen?")
    berg_tekst(pg)
    check("jullie" in pg.locator("#transOut .berg").inner_text(), "melding bij jullie")
    dubbel = pg.evaluate("""async () => { let n = 0; for (const k of await caches.keys()) { if (k === 'sp-vertaaltest-v1') continue;
        const c = await caches.open(k); for (const r of await c.keys()) if (/modellen\\//.test(r.url)) n++; } return n; }""")
    check(dubbel == 0, "modellen niet in de cache van de app (%d)" % dubbel)
    ga(pg, "Gesprek", "Tolk")
    pg.fill("#tIn", "Yo siempre puedo nadar.")
    pg.evaluate("() => [...document.querySelectorAll('button')].find(x => x.textContent === 'Verstuur als gesprekspartner').click()")
    pg.fill("#tIn", "half getypt")
    pg.wait_for_function("""() => { const d = document.querySelector('[data-tolk-i="0"]'); return d && !/wordt gemaakt/.test(d.textContent); }""", timeout=30000)
    tt = pg.locator('[data-tolk-i="0"]').inner_text()
    check(len(tt) > 3 and "Geen vertaling" not in tt and pg.input_value("#tIn") == "half getypt", "tolkmodus: " + tt + ", typvak blijft staan")
    ga(pg, "Gesprek", "Chat")
    pg.evaluate("() => { const b = [...document.querySelectorAll('.who-opt')].find(x => /zei/.test(x.textContent)); b && b.click(); }")
    pg.fill("#gIn", "Ellos ya pueden venir mañana.")
    pg.press("#gIn", "Enter")
    pg.wait_for_function("() => [...document.querySelectorAll('.chat-b.partner .chat-tr')].some(x => /automatisch/.test(x.textContent))", timeout=30000)
    check(True, "chat: bericht krijgt 'automatisch'")
    ctx.set_offline(True)
    open_app(pg, ES, "nl")
    pg.wait_for_function("BERG.staat().status === 'klaar'", timeout=20000)
    vertaal(pg, "Spreek ik graag Engels?")
    check(len(berg_tekst(pg)) > 3, "offline na herladen: " + pg.locator("#transOut .berg .es").inner_text())
    ctx.set_offline(False)

    # ---- Nederlandse app, Spaans: zelfde model, zelfde cache
    print("Nederlandse app, gebruikerstaal es")
    open_app(pg, NL, "es")
    pg.wait_for_function("BERG.staat().status !== 'onbekend'", timeout=20000)
    check(pg.evaluate("BERG.staat().status") == "klaar", "model van de Spaanse app wordt meteen gebruikt")
    vertaal(pg, "¿A mí todavía me gusta el café?")
    t = berg_tekst(pg)
    check(len(t) > 3, "vertaling es -> nl: " + t)
    ctx.close()

    # ---- Engelse app, Nederlands: maar twee modellen
    print("Engelse app, gebruikerstaal nl")
    ctx = b.new_context(); pg = ctx.new_page()
    open_app(pg, EN, "nl")
    pg.wait_for_function("BERG.staat().status === 'geen'", timeout=20000)
    mb = pg.evaluate("BERG.mb(BERG.staat().totaal)")
    check(30 < mb < 60, "maar twee modellen nodig: %d MB" % mb)
    vertaal(pg, "Ik hou ook van koffie.")
    pg.click("#transOut .berg .berg-dl")
    pg.wait_for_function("BERG.staat().status === 'klaar'", timeout=240000)
    t = berg_tekst(pg)
    lab = pg.locator("#transOut .berg-label").inner_text()
    check(len(t) > 3 and "via het Engels" not in lab, "vertaling nl -> en zonder 'via het Engels': " + t)
    pg.evaluate("() => { const c = document.getElementById('bergOk'); c.checked = false; c.dispatchEvent(new Event('change')); }")
    vertaal(pg, "Werk jij graag morgen?")
    pg.wait_for_timeout(300)
    check(pg.locator("#transOut .berg").count() == 0, "vinkje uit: geen automatische vertaling of aanbod meer")
    ctx.close()

    # ---- Duitse app, Frans
    print("Duitse app, gebruikerstaal fr")
    ctx = b.new_context(); pg = ctx.new_page()
    open_app(pg, DE, "fr")
    pg.wait_for_function("BERG.staat().status === 'geen'", timeout=20000)
    vertaal(pg, "Le chat de ma voisine dort toujours sur le vieux toit rouge de la grange.")
    if pg.locator("#transOut .berg .berg-dl").count():
        pg.click("#transOut .berg .berg-dl")
        pg.wait_for_function("BERG.staat().status === 'klaar'", timeout=300000)
        t = berg_tekst(pg)
        check(len(t) > 10, "vertaling fr -> de: " + t)
    else:
        check(False, "geen aanbod bij een lange Franse zin")
    ctx.close()
    b.close()

print("Alles geslaagd." if not fouten else "%d fout(en)." % len(fouten))
sys.exit(1 if fouten else 0)
