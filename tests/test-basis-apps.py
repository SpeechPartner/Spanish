"""Browsertest versie 6.3 in alle vijf apps, alleen via de knoppen: Oefen dit gesprek (chat en tolkmodus) en stap 0
"Eerst de basis" (alleen de Spaanse app; in de andere apps geen stap 0 en geen hulptekst erover).
Ook: Spaanse gebruikerstaal in de Duitse app (Practicar esta conversación), geen fouten in de console.
Gebruik: python3 tests/test-basis-apps.py [basisadres] [apps]   (live: https://speechpartner.github.io/)"""
import os, sys, json
from playwright.sync_api import sync_playwright

BASIS = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8870/"
LIVE = "github.io" in BASIS
APPS = {  # map (live), opslag, gebruikerstaal, twee zinnen van de gesprekspartner
    "spanish": ("Spanish", "gg_", "nl", ["Hola, ¿qué te pongo?", "¿Lo quieres para llevar?"]),
    "german": ("German", "spde_", "nl", ["Hallo, was darf es sein?", "Zum Mitnehmen?"]),
    "french": ("French", "spfr_", "nl", ["Bonjour, qu'est-ce que je vous sers ?", "C'est à emporter ?"]),
    "english": ("English", "spen_", "nl", ["Hello, what can I get you?", "Is that to take away?"]),
    "dutch": ("Dutch", "spnl_", "en", ["Hallo, wat mag het zijn?", "Is het om mee te nemen?"]),
}
kies = sys.argv[2].split(",") if len(sys.argv) > 2 else list(APPS)
fouten = []
def check(ok, wat, info=""):
    print(("  ok  " if ok else "  FOUT ") + wat + ("" if ok else "  (" + str(info)[:300] + ")"))
    if not ok: fouten.append(wat)

with sync_playwright() as p:
    px = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")
    br = p.chromium.launch(channel="chrome", headless=True, proxy={"server": px, "bypass": "localhost,127.0.0.1"} if (px and LIVE) else None, args=["--ignore-certificate-errors"])
    for app in kies:
        mapnaam, pfx, gt, zinnen = APPS[app]
        print("==", app)
        ctx = br.new_context(viewport={"width": 390, "height": 844}); pg = ctx.new_page(); pe = []
        pg.on("pageerror", lambda e: pe.append(str(e)))
        pg.on("console", lambda m: pe.append(m.text) if m.type == "error" and "favicon" not in m.text and "Failed to load resource" not in m.text else None)
        pg.add_init_script("window.SP_TEST_UUR = 12; try { localStorage.setItem('%sintroKlaar', 'true'); localStorage.setItem('%slang', JSON.stringify('%s')); localStorage.setItem('%stoegevoegd', JSON.stringify('9.9')); localStorage.setItem('%sfirstVisit', 'false') } catch (e) {}" % (pfx, pfx, gt, pfx, pfx))
        pg.goto(BASIS + (mapnaam if LIVE else app) + "/index.html"); pg.wait_for_timeout(5000)
        klik = lambda sel: pg.evaluate("s => { const b = document.querySelector(s); if (!b) return false; b.click(); return true; }", sel)
        # Leren: stap 0 alleen in de Spaanse app
        klik("#nav [data-deel=leren]"); pg.wait_for_timeout(400)
        klik(".lp-onderwerp[data-lp=cafe]"); pg.wait_for_timeout(400)
        stappen = pg.evaluate("() => [...document.querySelectorAll('.lp-stap')].map(k => k.dataset.stap)")
        if app == "spanish":
            check(stappen[:1] == ["basis"] and len(stappen) == 6, "onderwerp toont stap 0 en de vijf stappen", stappen)
            klik(".lp-basis-start"); pg.wait_for_timeout(400)
            t = pg.evaluate("() => document.getElementById('view').innerText")
            check("Eerst de basis" in t and "Un café" in t and pg.evaluate("() => document.querySelectorAll('.basis-vraag').length") == 3, "stap 0 met zinnen, uitleg en check", t[:200])
        else:
            check(len(stappen) == 5 and "basis" not in stappen, "geen stap 0 (alleen in de Spaanse app)", stappen)
        # Gesprek: chat
        klik("#nav [data-deel=praten]"); pg.wait_for_timeout(400); klik(".deel-tabs [data-tab=gesprek]"); pg.wait_for_timeout(400)
        pg.evaluate("() => { const b = [...document.querySelectorAll('button')].find(x => /^\\s*(💬\\s*)?Chat\\s*$/.test(x.textContent)); b && b.click(); }"); pg.wait_for_timeout(400)
        ok = True
        try: pg.wait_for_selector("#gIn", timeout=8000)
        except Exception: ok = False
        check(ok, "chat geopend")
        if ok:
            check(not klik(".g-leer-knop"), "zonder gesprek geen knop Oefen dit gesprek")
            for z in zinnen:
                pg.evaluate("() => { const b = [...document.querySelectorAll('.who-opt')].find(x => /zei|said|sagte|a dit|dijo/.test(x.textContent)); b && b.click(); }")
                pg.fill("#gIn", z); pg.press("#gIn", "Enter"); pg.wait_for_timeout(700)
                klik(".chat-snel .snel"); pg.wait_for_timeout(500)
            check(klik(".g-leer-knop"), "na het gesprek staat de knop Oefen dit gesprek"); pg.wait_for_timeout(500)
            t = pg.evaluate("() => document.getElementById('view').innerText")
            check(zinnen[0].split(",")[0] in t and pg.evaluate("() => document.querySelectorAll('.ster').length") >= 2, "Oefen dit gesprek toont de zinnen met ☆", t[:300])
        # hulptekst
        h = pg.evaluate("() => JSON.stringify(HELP_GUIDE)")
        check("Oefen dit gesprek" in h and (("Eerst de basis" in h) == (app == "spanish")), "hulptekst: Oefen dit gesprek" + (" en stap 0" if app == "spanish" else ", geen stap 0"))
        if app == "german":
            pg.evaluate("() => { const s = document.getElementById('langSel'); s.value = 'es'; s.dispatchEvent(new Event('change')); }"); pg.wait_for_timeout(800)
            check(pg.evaluate("() => L(m('Oefen dit gesprek', 'x', 'x', 'x'))") == "Practicar esta conversación" if pg.evaluate("() => typeof L === 'function' && typeof m === 'function'") else "Practicar esta conversación" in pg.evaluate("() => document.getElementById('view').innerText + JSON.stringify(ES_UI)"), "Spaanse gebruikerstaal: Practicar esta conversación")
        check(not pe, "geen fouten in de console", pe[:3])
        ctx.close()
    br.close()
print("\nAlles geslaagd." if not fouten else "\n%d fout(en): %s" % (len(fouten), fouten))
sys.exit(1 if fouten else 0)
