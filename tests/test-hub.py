"""Browsertest van de hoofdpagina (testversie): introductie met eigen taal, taal kiezen via logo's, doel,
overdracht naar de Spaanse testversie (die verdergaat), Terug naar de hoofdpagina, de ara met vijf klikbare logo's.
Gebruik: python3 tests/test-hub.py <adres van de site>  (standaard de lokale testserver)"""
import sys
from playwright.sync_api import sync_playwright

BASIS = (sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8860").rstrip("/")
HUB = BASIS + "/Spanish/hub/"
fouten = []
def check(ok, wat):
    print(("  ok  " if ok else "  FOUT ") + wat)
    if not ok: fouten.append(wat)

with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome", headless=True)
    ctx = b.new_context(viewport={"width": 390, "height": 844}, locale="de-DE")
    pg = ctx.new_page(); pe = []
    pg.on("pageerror", lambda e: pe.append(str(e)))
    pg.goto(HUB); pg.wait_for_selector("#intro .intro-kaart")
    t = pg.locator("#intro").inner_text()
    check("1 / 6" in t and "Willkommen" in t and pg.locator("#intro [data-eigen]").count() == 5, "eerste opening: introductie in de taal van het toestel (Duits), 5 eigen talen")
    check(pg.evaluate("getComputedStyle(document.querySelector('#intro .intro-terug')).visibility") == "hidden", "eerste stap: geen Terug")
    pg.click("#intro [data-eigen=nl]"); pg.wait_for_timeout(150)
    check("Welkom bij SpeechPartner" in pg.locator("#intro").inner_text(), "eigen taal Nederlands: introductie gaat over op Nederlands")
    pg.click("#intro .intro-verder")
    logos = pg.evaluate("[...document.querySelectorAll('#intro .logo')].map(b => b.dataset.taal)")
    check(logos == ["es", "de", "fr", "en"], "stap 2: logo's van de talen, zonder de eigen taal: " + str(logos))
    try: pg.wait_for_function("[...document.querySelectorAll('#intro .logo img')].every(i => i.complete && i.naturalWidth > 0)", timeout=8000); geladen = True
    except Exception: geladen = False
    check(geladen, "logo's geladen")
    pg.click("#intro .intro-terug"); pg.wait_for_timeout(150)
    check("1 / 6" in pg.locator("#intro").inner_text(), "Terug werkt in de hoofdpagina")
    pg.click("#intro .intro-verder"); pg.click("#intro .logo[data-taal=es]")
    check("2 / 6" not in pg.locator("#intro").inner_text() and pg.locator("#intro [data-doel]").count() == 3, "stap 3: doel kiezen")
    pg.click("#intro [data-doel=reis]")
    pg.wait_for_url("**/Spanish/"); pg.wait_for_selector("#intro .intro-kaart", timeout=30000)
    t = pg.locator("#intro").inner_text()
    check("4 / 6" in t and pg.locator("#intro .intro-vb").count() == 3 and "Waar is het station?" in t, "Spaanse app gaat verder bij 'Probeer het meteen' (4 / 6), in het Nederlands")
    check(pg.evaluate("localStorage.getItem('gg_lang')") == '"nl"' and pg.evaluate("localStorage.getItem('gg_doel')") == '"reis"', "eigen taal en doel overgedragen aan de app")
    check("hub=1" not in pg.url, "adres opgeschoond (geen ?hub=1 na herladen)")
    # Terug op de eerste stap in de app → hoofdpagina, bij de doelkeuze
    pg.click("#intro .intro-terug"); pg.wait_for_url("**/hub/**"); pg.wait_for_selector("#intro [data-doel]")
    check("3 / 6" in pg.locator("#intro").inner_text(), "Terug vanuit de app: hoofdpagina bij stap 3 (doel)")
    pg.click("#intro [data-doel=reis]"); pg.wait_for_url("**/Spanish/"); pg.wait_for_selector("#intro .intro-kaart", timeout=30000)
    pg.click("#intro .intro-over"); pg.wait_for_timeout(400)
    check(pg.evaluate("localStorage.getItem('gg_introKlaar')") == "true", "introductie in de app afgerond")
    # ---- de hoofdpagina zelf
    pg.goto(HUB); pg.wait_for_selector("#logos .logo")
    check(pg.locator("#intro").is_hidden(), "tweede keer: meteen de hoofdpagina, geen introductie")
    check(pg.locator("h1.merk").inner_text().strip() == "SpeechPartner™" and "SpeechPartner™" in pg.title(), "™ bij de naam SpeechPartner")
    check(pg.evaluate("(() => { const s = document.querySelector('.stok').getBoundingClientRect(); return Math.round(s.left) <= 0 && Math.round(s.right) >= innerWidth - 1; })()"), "de stok is zo breed als het scherm")
    check(pg.evaluate("(() => { const s = document.querySelector('.stok').getBoundingClientRect(), a = document.querySelector('.hero-ara').getBoundingClientRect(); const y = (s.top + s.bottom) / 2 - a.top; return y > a.height * .55 && y < a.height * .66 && document.documentElement.scrollWidth <= innerWidth; })()"), "de ara zit met zijn poten op de stok, geen horizontaal scrollen")
    check(pg.evaluate("getComputedStyle(document.querySelector('.hero-voeten')).zIndex > getComputedStyle(document.querySelector('.stok')).zIndex"), "de tenen liggen over de stok")
    rij = pg.evaluate("[...document.querySelectorAll('#logos .logo')].map(b => b.dataset.taal)")
    check(rij == ["es", "de", "fr", "en", "nl"], "vijf logo's op een rij: " + str(rij))
    check(pg.evaluate("(() => { const r = [...document.querySelectorAll('#logos .logo')].map(b => b.getBoundingClientRect()); return r.every(x => Math.abs(x.top - r[0].top) < 2) && r[4].right <= innerWidth; })()"), "logo's op één rij, passen op het scherm (390 px)")
    check(pg.evaluate("(() => { const a = document.querySelector('.hero-ara').getBoundingClientRect(), l = document.querySelector('#logos').getBoundingClientRect(); return a.bottom > l.top && a.top < l.top; })()"), "de ara staat boven de logo's (staart achter de rij)")
    check(pg.locator("#logos .logo.eigen[data-taal=nl]").count() == 1 and "jouw taal" in pg.locator("#logos .logo.eigen").inner_text(), "eigen taal (Nederlands) grijs, 'jouw taal'")
    check(pg.locator("#logos .logo.laatst[data-taal=es]").count() == 1, "laatst gebruikte taal gemarkeerd")
    pg.click("#logos .logo.eigen", force=True); pg.wait_for_timeout(200)
    check("HUB" in pg.url.upper() and pg.locator("#hubMelding.zicht").count() == 1, "tik op eigen taal: melding, geen app")
    # Logo Duits → huidige Duitse app, in het Nederlands
    pg.click("#logos .logo[data-taal=de]"); pg.wait_for_url("**/German/**"); pg.wait_for_selector("#intro .intro-kaart", timeout=30000)
    check(pg.evaluate("localStorage.getItem('spde_lang')") == '"nl"' and "4 / 6" in pg.locator("#intro").inner_text() and pg.locator("#intro .intro-vb").count() == 3, "Duits logo: de Duitse app gaat verder met de introductie, in het Nederlands")
    pg.click("#intro .intro-over"); pg.wait_for_timeout(300)
    # Spaans logo: introductie al klaar → gewoon de app
    pg.goto(HUB); pg.wait_for_selector("#logos .logo")
    pg.click("#logos .logo[data-taal=es]"); pg.wait_for_url("**/Spanish/"); pg.wait_for_timeout(2500)
    check("hub=1" not in pg.url and pg.locator("#intro").count() == 0, "Spaans logo opent de app zonder introductie (al gedaan)")
    # Eigen taal wisselen op de hoofdpagina
    pg.goto(HUB); pg.wait_for_selector("#logos .logo")
    pg.select_option("#eigenTaal", "es"); pg.wait_for_timeout(150)
    check(pg.locator("#logos .logo.eigen[data-taal=es]").count() == 1 and "Alemán" in pg.locator("#logos").inner_text(), "eigen taal Spaans: namen in het Spaans, Spaans logo grijs")
    pg.click("#introOpnieuw"); pg.wait_for_selector("#intro .intro-kaart")
    check("Bienvenido" in pg.locator("#intro").inner_text(), "introductie opnieuw, in het Spaans")
    sw = pg.evaluate("navigator.serviceWorker.getRegistration().then(r => !!r)")
    check(sw, "service worker van de hoofdpagina geregistreerd (offline)")
    man = pg.evaluate("fetch('manifest.webmanifest').then(r => r.json())")
    check(man.get("scope") == "/" and man.get("display") == "standalone", "manifest: één app voor de hele site (scope /)")
    check(not pe, "geen fouten in de pagina: " + str(pe[:3]))
    b.close()

print("Alles geslaagd." if not fouten else "MISLUKT: " + "; ".join(fouten))
sys.exit(1 if fouten else 0)
