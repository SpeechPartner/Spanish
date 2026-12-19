"""Browsertest versie 6.9 in alle vijf apps:
- Info: bovenaan drie tegels naast elkaar (Webshop, Instellingen, Alle talen); webshop en Alle talen staan elk maar één keer.
- Instellingen: na "Klaar voor offline" staat de natuurlijke stem maar één keer (het eigen vinkje).
- Geen fouten.
Gebruik: python3 tests/test-info-stem.py [basisadres]   (live: https://speechpartner.github.io/)"""
import os, sys
from playwright.sync_api import sync_playwright
BASIS = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8870/"
LIVE = "github.io" in BASIS
APPS = {"spanish": ("Spanish", "gg_", "nl"), "german": ("German", "spde_", "nl"), "french": ("French", "spfr_", "nl"),
        "english": ("English", "spen_", "nl"), "dutch": ("Dutch", "spnl_", "en")}
STEM = "/natuurlijke stem|natural voice|natürliche stimme|voix naturelle|voz natural/i"
fouten = []
def check(ok, wat, info=""):
    print(("  ok  " if ok else "  FOUT ") + wat + ("" if ok else "  (" + str(info)[:300] + ")"))
    if not ok: fouten.append(wat)
with sync_playwright() as p:
    px = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")
    br = p.chromium.launch(channel="chrome", headless=True, proxy={"server": px, "bypass": "localhost,127.0.0.1"} if (px and LIVE) else None, args=["--ignore-certificate-errors"])
    for app, (mapnaam, pfx, gt) in APPS.items():
        print("==", app)
        pg = br.new_page(viewport={"width": 390, "height": 844}); pe = []
        pg.on("pageerror", lambda e: pe.append(str(e)))
        pg.add_init_script("window.SP_TEST_UUR=12; try { localStorage.setItem('%sintroKlaar','true'); localStorage.setItem('%slang', JSON.stringify('%s')); localStorage.setItem('%stoegevoegd', JSON.stringify('9.9')); localStorage.setItem('thuisMeldingGezien','1'); } catch (e) {}" % (pfx, pfx, gt, pfx))
        pg.goto(BASIS + (mapnaam if LIVE else app) + "/index.html?x=" + str(os.getpid())); pg.wait_for_timeout(4500)
        pg.evaluate("document.getElementById('infoBtn').click()"); pg.wait_for_timeout(800)
        t = pg.evaluate("""() => { const v = document.getElementById('view');
          const tg = [...v.querySelectorAll('.info-tegels button')].map(b => [b.innerText.slice(0, 2), Math.round(b.getBoundingClientRect().top)]);
          const tel = r => [...v.querySelectorAll('button, a')].filter(b => r.test(b.innerText)).length;
          return { tg: tg, shop: tel(/🛍/), hub: tel(/🌍/) }; }""")
        check([next((e for e in ("🛍", "⚙", "🌍") if e in x[0]), "") for x in t["tg"]] == ["🛍", "⚙", "🌍"] and len({x[1] for x in t["tg"]}) == 1, "Info: Webshop, Instellingen en Alle talen bovenaan naast elkaar", t["tg"])
        check(t["shop"] == 1 and t["hub"] == 1, "Info: webshop en Alle talen elk één keer", t)
        pg.evaluate("document.getElementById('setBtn').click()"); pg.wait_for_timeout(500)
        pg.evaluate("document.getElementById('offlineAlles').click()"); pg.wait_for_timeout(500)
        n = pg.evaluate("() => [...document.querySelectorAll('input[type=checkbox]')].filter(i => i.offsetParent && %s.test((i.closest('label') || i.parentNode).innerText)).length" % STEM)
        check(n == 1, "Instellingen: één vakje voor de natuurlijke stem", n)
        check(not pe, "geen fouten", pe[:2])
        pg.close()
print("\nAlles geslaagd." if not fouten else "\n%d fout(en): %s" % (len(fouten), fouten))
sys.exit(1 if fouten else 0)
