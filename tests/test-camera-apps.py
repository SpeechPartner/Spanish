"""Browsertest Foto vertalen in alle vijf apps (versie 6.2: lijst met kopjes, prijs naast de tekst, op de foto), alleen via de knoppen (geen testhaak nodig).
Per app: 📷 naast de microfoon, eenmalige download, foto kiezen, Lees tekst, regels in de taal van de app met
vertaling of uitleg per woord. Ook: knoplabel in de gebruikerstaal, Spaanse gebruikerstaal in de Duitse app,
geen fouten in de console.
Gebruik: python3 tests/test-camera-apps.py [basisadres] [apps]
  basisadres: standaard http://127.0.0.1:8870/  (live: https://speechpartner.github.io/)"""
import os, sys, json, unicodedata, re
from playwright.sync_api import sync_playwright

BASIS = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8870/"
LIVE = "github.io" in BASIS
SET = "/home/claude/werk/ocr/testset"
OCR = "https://speechpartner.github.io/Spanish/ocr/paddle/" if LIVE else "http://127.0.0.1:8870/spanish/ocr/paddle/"
APPS = {  # map (live), opslag, gebruikerstaal, foto, woorden die gelezen moeten worden
    "spanish": ("Spanish", "gg_", "nl", "10_sp_waarschuwingsbord.jpg", ["prohibido", "acceso"]),
    "german": ("German", "spde_", "nl", "21_de_krijtbord_dagmenu.jpg", ["augustiner", "obatzda"]),
    "french": ("French", "spfr_", "nl", "22_fr_kassabon.jpg", ["rappel", "pizzas"]),
    "english": ("English", "spen_", "nl", "/tmp/en_bord.jpg", ["opening", "monday"]),
    "dutch": ("Dutch", "spnl_", "en", "23_nl_vertrekbord_ns.jpg", ["vertrek", "treinen"]),
}
kies = sys.argv[2].split(",") if len(sys.argv) > 2 else list(APPS)
fouten = []
def check(ok, wat, info=""):
    print(("  ok  " if ok else "  FOUT ") + wat + ("" if ok else "  (" + str(info)[:300] + ")"))
    if not ok: fouten.append(wat)
def norm(t):
    t = unicodedata.normalize("NFD", t); t = "".join(c for c in t if unicodedata.category(c) != "Mn")
    return " " + re.sub(r"[^a-z0-9]+", " ", t.lower()) + " "

# Engels testbord (gedrukte tekst), omdat de testset geen goed Engels bord heeft
if not os.path.exists("/tmp/en_bord.jpg"):
    from PIL import Image, ImageDraw, ImageFont
    im = Image.new("RGB", (1200, 800), (245, 245, 240)); d = ImageDraw.Draw(im)
    f1 = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 80); f2 = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 56)
    d.text((120, 120), "OPENING HOURS", font=f1, fill=(20, 20, 20))
    for i, r in enumerate(["Monday to Friday 9 am - 6 pm", "Saturday 10 am - 4 pm", "Sunday closed"]): d.text((120, 300 + i * 110), r, font=f2, fill=(20, 20, 20))
    im.save("/tmp/en_bord.jpg", quality=90)

with sync_playwright() as p:
    px = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")
    br = p.chromium.launch(channel="chrome", headless=True, proxy={"server": px, "bypass": "localhost,127.0.0.1"} if (px and LIVE) else None, args=["--ignore-certificate-errors"])
    for app in kies:
        mapnaam, pfx, gt, foto, woorden = APPS[app]
        print("==", app)
        ctx = br.new_context(viewport={"width": 390, "height": 844}); pg = ctx.new_page(); pe = []
        pg.on("pageerror", lambda e: pe.append(str(e)))
        pg.on("console", lambda m: pe.append(m.text) if m.type == "error" and "favicon" not in m.text and "Failed to load resource" not in m.text else None)
        pg.add_init_script("window.SP_TEST_UUR = 12; window.OCR_BASIS = %s; try { localStorage.setItem('%sintroKlaar', 'true'); localStorage.setItem('%slang', JSON.stringify('%s')); localStorage.setItem('%stoegevoegd', JSON.stringify('9.9')); localStorage.setItem('%sfirstVisit', 'false') } catch (e) {}" % (json.dumps(OCR), pfx, pfx, gt, pfx, pfx))
        pg.goto(BASIS + (mapnaam if LIVE else app) + "/index.html"); pg.wait_for_timeout(5000)
        aria = pg.evaluate("() => (document.getElementById('cbtn') || {}).getAttribute ? document.getElementById('cbtn').getAttribute('aria-label') : null")
        check(aria == ("Translate a photo" if gt == "en" else "Foto vertalen"), "📷-knop met label in de gebruikerstaal", aria)
        pg.evaluate("() => document.getElementById('cbtn').click()"); pg.wait_for_timeout(800)
        check(pg.evaluate("() => !!document.querySelector('.camera .cam-dl')"), "pagina Foto vertalen met download")
        pg.evaluate("() => document.querySelector('.cam-dl').click()")
        try:
            pg.wait_for_selector(".cam-kies-knop", timeout=240000); ok = True
        except Exception:
            ok = False
        check(ok, "download klaar, knop Maak of kies een foto", pg.evaluate("() => document.getElementById('view').innerText.slice(0, 200)"))
        if not ok: ctx.close(); continue
        pg.set_input_files("#camIn", foto if foto.startswith("/") else os.path.join(SET, foto)); pg.wait_for_timeout(1500)
        pg.evaluate("() => document.querySelector('.cam-lees').click()")
        try:
            pg.wait_for_selector(".cam-rij, .cam-leeg", timeout=120000)
        except Exception:
            pass
        regels = pg.evaluate("() => [...document.querySelectorAll('.cam-rij .cam-es, .cam-kop .cam-kop-es')].map(d => d.textContent)")
        alles = norm(" ".join(regels))
        check(all(" " + w + " " in alles or w in alles for w in woorden), "tekst gelezen: " + ", ".join(woorden), regels[:8])
        tr = pg.evaluate("() => [...document.querySelectorAll('.cam-rij .cam-tr')].map(d => d.innerText.trim())")
        check(sum(1 for x in tr if x and x != "…") >= 1, "vertaling of uitleg per woord", tr[:5])
        pg.evaluate("() => document.querySelector('.cam-rij .cam-es').click()"); pg.wait_for_timeout(400)
        check(pg.evaluate("() => { const k = document.querySelector('.cam-rij.open'); return !!(k && k.querySelector('.speak') && k.querySelector('.ster') && k.querySelector('.cam-bewerk')); }"), "tik op een regel: 🔊, ☆ en ✏️")
        pg.evaluate("() => document.querySelector('.cam-w-foto').click()"); pg.wait_for_timeout(800)
        check(pg.evaluate("() => !!document.querySelector('.cam-opfoto canvas')"), "weergave Op de foto")
        pg.evaluate("() => document.querySelector('.cam-w-lijst').click()"); pg.wait_for_timeout(400)
        if app == "german":
            # Spaanse gebruikerstaal: teksten uit ES_UI
            pg.evaluate("() => { const s = document.getElementById('langSel'); s.value = 'es'; s.dispatchEvent(new Event('change')); }"); pg.wait_for_timeout(800)
            pg.evaluate("() => document.getElementById('cbtn').click()"); pg.wait_for_timeout(800)
            t = pg.evaluate("() => document.getElementById('view').innerText")
            check("Traducir una foto" in t, "Spaanse gebruikerstaal: Traducir una foto", t[:150])
        check(not pe, "geen fouten in de console", pe[:3])
        ctx.close()
    br.close()
print("Alles geslaagd." if not fouten else "MISLUKT: " + ", ".join(fouten))
sys.exit(1 if fouten else 0)
