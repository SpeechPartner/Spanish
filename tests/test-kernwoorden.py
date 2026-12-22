"""Kernwoorden (js/kernwoorden.js) en Bedoel je deze zin? (js/bedoel.js), in de testversie.
Gebruik: python3 tests/test-kernwoorden.py [adres testindeling/index.html]"""
import sys
from playwright.sync_api import sync_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8870/testindeling/index.html"
f = []
def c(ok, wat): print(("  ok  " if ok else "  FOUT ") + str(wat)); ok or f.append(wat)
KWIJT = [("mijn zoon heeft keelpijn", "nl", "Mi hijo tiene una garganta."), ("ik ben niet ziek", "nl", "Estoy enfermo."), ("I am not ill", "en", "Estoy enfermo."), ("wir brauchen drei Zimmer", "de", "Necesitamos habitaciones."), ("tournez à gauche", "fr", "Gire a la derecha."), ("ik ben allergisch voor noten", "nl", "No me gustan los frutos secos.")]
LIJKT = [("de douche is stuk bij ons", "nl", "La ducha no funciona."), ("mijn portemonnee is gejat", "nl", "Me han robado la cartera."), ("mijn zoon heeft erge keelpijn", "nl", "A mi hijo le duele la garganta."), ("where is the bathroom", "en", "baño"), ("die Heizung geht nicht", "de", "La calefacción no funciona."), ("j'ai perdu mon portable", "fr", "He perdido el teléfono.")]
NIET = ["er zitten mieren in de kamer", "ik voetbal elke zondag", "waar is de brug", "mijn tante bakt lekkere taarten", "de kleur van de muur is lelijk"]
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome", headless=True, args=["--ignore-certificate-errors"]); pg = b.new_page(); pe = []; pg.on("pageerror", lambda e: pe.append(str(e)))
    pg.add_init_script("localStorage.setItem('ti_introKlaar','true');localStorage.setItem('ti_lang','\"nl\"');localStorage.setItem('thuisMeldingGezien','1')")
    pg.goto(URL); pg.wait_for_function("!!window.BEDOEL && !!window.SP_TI", timeout=60000); pg.wait_for_timeout(5500)
    for z in KWIJT: c(pg.evaluate("z => KERNWOORD.mist(...z).length > 0", list(z)), "kernwoord kwijt: " + z[0] + " / " + z[2])
    for l in ("nl", "en", "de", "fr"):
        n = pg.evaluate("l => { let n = 0; SITUATIES.forEach(s => s.r.forEach(r => { if (KERNWOORD.mist(r[SIT.KOL[l]], l, r[SIT.KOL.es]).length) n++; })); return n; }", l); c(n <= 3, "goede zinnen uit het situatieboek, vals alarm " + l + ": %d van 670" % n)
    for z, l, w in LIJKT: r = pg.evaluate("a => BEDOEL.zoek(a[0], a[1], 2)", [z, l]); c(any(w in x["es"] for x in r), "bedoel je: " + z + " -> " + (r[0]["es"] if r else "-"))
    for z in NIET: r = pg.evaluate("z => BEDOEL.zoek(z, 'nl', 2)", z); c(not r, "geen onzinvoorstel: " + z + str(r))
    pg.evaluate("() => { SP_TI.S().tab = 'zinnen'; SP_TI.render(); }")
    pg.fill("#vtxt", "de douche is stuk bij ons"); pg.press("#vtxt", "Enter"); pg.wait_for_timeout(600); c(pg.locator("#transOut .bedoel .line-row").count() == 1 and "Bedoel je deze zin?" in pg.inner_text("#transOut"), "Vertalen: de vraag staat in beeld")
    pg.fill("#vtxt", "Waar is de bushalte?"); pg.press("#vtxt", "Enter"); pg.wait_for_timeout(600); c("¿Dónde está la parada de autobús?" in pg.inner_text("#transOut") and not pg.locator("#transOut .bedoel .line-row").count(), "precies een vaste zin: meteen de vertaling")
    c(not pe, "geen fouten " + str(pe)); b.close()
print("Alles geslaagd." if not f else "%d fout" % len(f)); sys.exit(1 if f else 0)
