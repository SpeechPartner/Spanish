"""Browsertest: reisbestemming (Oefenen > Vandaag > Op reis) en de pagina Nood.
Zonder bestemming staan de nummers van het land van de app; met een andere bestemming die van dat land,
met een korte uitleg onder de keuze en een regel op de noodkaart.
Gebruik: python3 tests/test-reis-nood.py <basisadres>, bijvoorbeeld http://127.0.0.1:8870"""
import sys
from playwright.sync_api import sync_playwright

BASIS = sys.argv[1].rstrip("/") if len(sys.argv) > 1 else "http://127.0.0.1:8870"
APPS = [("Spanish", "es", "gg_", "nl", "mx", "911", "112"), ("German", "de", "spde_", "nl", "at", "144", "110"),
        ("French", "fr", "spfr_", "nl", "ca", "911", "15"), ("English", "en", "spen_", "nl", "au", "000", "999"),
        ("Dutch", "nl", "spnl_", "en", "be", "101", "0900-8844")]
fouten = []
def check(ok, wat):
    print(("  ok  " if ok else "  FOUT ") + wat)
    if not ok: fouten.append(wat)

def nood_nummers(pg):
    pg.evaluate("document.querySelector('.dock-nood').click()"); pg.wait_for_timeout(400)
    return pg.evaluate("[...document.querySelectorAll('.nood-kaart .nood-nr')].map(b => b.textContent.trim())")

with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome", headless=True)
    for repo, doel, pfx, eigen, reis, reisnr, thuisnr in APPS:
        ctx = b.new_context(viewport={"width": 390, "height": 844}, locale="nl-NL")
        pg = ctx.new_page(); pe = []
        pg.on("pageerror", lambda e: pe.append(str(e)))
        pg.add_init_script(f"window.SP_TEST_UUR = 12; window.SP_SPLASH_VOL = true; try {{ localStorage.setItem('{pfx}introKlaar', 'true'); localStorage.setItem('{pfx}lang', JSON.stringify('{eigen}')) }} catch (e) {{}}")
        pg.goto(f"{BASIS}/{repo}/index.html"); pg.wait_for_selector("#nav .deel-btn", timeout=30000); pg.wait_for_timeout(800)
        app = repo
        # 1. Zonder bestemming: de nummers van het land van de app
        nrs = nood_nummers(pg)
        check(thuisnr in nrs and reisnr not in nrs, f"{app}: zonder reis de eigen nummers ({thuisnr})")
        check(pg.locator(".nood-reisnoot").count() == 0, f"{app}: zonder reis geen reisregel op de noodkaart")
        pg.evaluate("document.querySelector('.dock-nood').click()"); pg.wait_for_timeout(300)
        # 2. Op reis: keuze met het land van de app voorop en een uitleg eronder
        pg.evaluate("document.querySelector('#nav [data-deel=oefenen]').click()"); pg.wait_for_timeout(250); pg.evaluate("document.querySelector('.deel-tabs [data-tab=vandaag]').click()"); pg.wait_for_timeout(250); pg.wait_for_timeout(300)
        opties = pg.evaluate("[...document.querySelectorAll('#reisLand option')].map(o => o.value)")
        check(len(opties) >= 2 and opties[0] == doel and reis in opties, f"{app}: bestemmingen {opties}")
        uitleg = pg.locator(".reis .reis-uitleg").inner_text() if pg.locator(".reis .reis-uitleg").count() else ""
        check(len(uitleg) > 40 and pg.evaluate("(() => { const s = document.querySelector('#reisLand').getBoundingClientRect(), u = document.querySelector('.reis-uitleg').getBoundingClientRect(); return u.top >= s.bottom - 1; })()"), f"{app}: uitleg onder de keuze: {uitleg[:60]}…")
        # 3. Bestemming kiezen: Nood toont de nummers van dat land, met de reisregel
        pg.select_option("#reisLand", reis); pg.wait_for_timeout(200)
        check(pg.evaluate(f"localStorage.getItem('{pfx}reisBestemming')") == f'"{reis}"', f"{app}: bestemming {reis} bewaard")
        nrs = nood_nummers(pg)
        check(reisnr in nrs and thuisnr not in nrs, f"{app}: met reis naar {reis} de nummers van dat land: {nrs}")
        check(pg.locator(".nood-reisnoot").count() == 1, f"{app}: reisregel op de noodkaart")
        # Bel-pagina van het spoednummer: algemene stappen, 5 stuks
        pg.evaluate(f"[...document.querySelectorAll('.nood-kaart .nood-nr')].find(b => b.textContent.trim() === '{reisnr}').click()"); pg.wait_for_timeout(200)
        pg.click(".nood-ja"); pg.wait_for_timeout(100); pg.click(".nood-ja"); pg.wait_for_timeout(300)
        stappen = pg.locator(".nood-script li").count()
        check(pg.locator(".nood-bel-nr").inner_text().strip() == reisnr and stappen == 5, f"{app}: bel-pagina {reisnr} met 5 stappen ({stappen})")
        pg.evaluate("document.querySelector('.nood-bel .small').click()"); pg.wait_for_timeout(200)
        # 4. Terug naar het eigen land
        pg.evaluate("document.querySelector('.dock-nood').click()"); pg.wait_for_timeout(300)
        pg.evaluate("document.querySelector('#nav [data-deel=oefenen]').click()"); pg.wait_for_timeout(250); pg.evaluate("document.querySelector('.deel-tabs [data-tab=vandaag]').click()"); pg.wait_for_timeout(250); pg.wait_for_timeout(300)
        pg.select_option("#reisLand", doel); pg.wait_for_timeout(200)
        nrs = nood_nummers(pg)
        check(thuisnr in nrs and pg.locator(".nood-reisnoot").count() == 0, f"{app}: terug naar {doel}: weer de eigen nummers")
        check(not pe, f"{app}: geen JavaScript-fouten {pe[:2]}")
        ctx.close()
    b.close()
print("Alles geslaagd." if not fouten else f"{len(fouten)} fout(en).")
sys.exit(1 if fouten else 0)
