"""Browsertest taalgids met "Mijn geslacht" = vrouw (versie 6.7): in de chat staan je antwoorden in de vrouwelijke vorm.
Gebruik: python3 tests/test-taalgids-vrouw.py [basisadres]   (live: https://speechpartner.github.io/)"""
import os, sys
from playwright.sync_api import sync_playwright
BASIS = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8870/"
LIVE = "github.io" in BASIS
APPS = {"spanish": ("Spanish", "gg_", "¿De dónde eres y por qué estás aquí?", "Soy bastante curiosa y me gusta conocer a gente nueva."),
        "french": ("French", "spfr_", "D'où viens-tu et pourquoi es-tu ici ?", "Je suis assez curieuse et j'aime rencontrer de nouvelles personnes."),
        "german": ("German", "spde_", "Was machst du beruflich?", "Ich arbeite als Selbstständige, daher kann ich meine Arbeitszeiten frei einteilen.")}
fouten = []
def check(ok, wat, info=""):
    print(("  ok  " if ok else "  FOUT ") + wat + ("" if ok else "  (" + str(info)[:300] + ")"))
    if not ok: fouten.append(wat)
with sync_playwright() as p:
    px = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")
    br = p.chromium.launch(channel="chrome", headless=True, proxy={"server": px, "bypass": "localhost,127.0.0.1"} if (px and LIVE) else None, args=["--ignore-certificate-errors"])
    for app, (mapnaam, pfx, vraag, antw) in APPS.items():
        print("==", app)
        ctx = br.new_context(viewport={"width": 390, "height": 844}); pg = ctx.new_page(); pe = []
        pg.on("pageerror", lambda e: pe.append(str(e)))
        pg.add_init_script("try { localStorage.setItem('%sintroKlaar', 'true'); localStorage.setItem('%slang', JSON.stringify('nl')); localStorage.setItem('%stoegevoegd', JSON.stringify('9.9')); localStorage.setItem('%sfirstVisit', 'false'); localStorage.setItem('%seigenGeslacht', JSON.stringify('f')) } catch (e) {}" % ((pfx,) * 5))
        pg.goto(BASIS + (mapnaam if LIVE else app) + "/index.html"); pg.wait_for_timeout(5000)
        klik = lambda sel: pg.evaluate("s => { const b = document.querySelector(s); if (!b) return false; b.click(); return true; }", sel)
        klik("#nav [data-deel=praten]"); pg.wait_for_timeout(400); klik(".deel-tabs [data-tab=gesprek]"); pg.wait_for_timeout(400)
        pg.evaluate("() => { const b = [...document.querySelectorAll('button')].find(x => /^\\s*(💬\\s*)?Chat\\s*$/.test(x.textContent)); b && b.click(); }"); pg.wait_for_timeout(400)
        pg.evaluate("() => { const b = [...document.querySelectorAll('.who-opt')].find(x => /zei/.test(x.textContent)); b && b.click(); }")
        pg.fill("#gIn", vraag); pg.press("#gIn", "Enter"); pg.wait_for_timeout(800)
        s = pg.evaluate("() => [...document.querySelectorAll('.chat-snel:not(.gond-paneel) .snel .snel-es')].map(x => x.textContent)")
        check(antw in s, "vrouwelijke vorm in de voorstellen: " + antw, s[:5])
        check(not pe, "geen fouten", pe[:2])
        ctx.close()
    br.close()
print("\nAlles geslaagd." if not fouten else "\n%d fout(en): %s" % (len(fouten), fouten))
sys.exit(1 if fouten else 0)
