"""Meting Foto vertalen op nagemaakte telefoonfoto's (tests/ocr/maak_nagemaakt.py): 4 Spaanse pagina's met
bekende tekst x 6 omstandigheden (recht, schuin, donker, veraf, bewogen, schaduw), via de knoppen van de app.
Meet per foto: deel van de woorden en getallen gelezen, en bij regels met een prijs of bedrag of de tekst en het
bedrag in dezelfde regel (kaart) staan.
Gebruik: python3 tests/test-camera-nagemaakt.py [adres app] [map met foto's] [nagemaakt.json]"""
import os, sys, json, re, unicodedata, time
from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8870/spanish/index.html"
SET = sys.argv[2] if len(sys.argv) > 2 else "/home/claude/werk/ocr/testset_nagemaakt"
WAAR = json.load(open(sys.argv[3] if len(sys.argv) > 3 else "/home/claude/werk/ocr/nagemaakt.json", encoding="utf8"))
OCR = "https://speechpartner.github.io/Spanish/ocr/paddle/" if "github.io" in URL else "http://127.0.0.1:8870/spanish/ocr/paddle/"
def norm(t):
    t = unicodedata.normalize("NFD", t); t = "".join(c for c in t if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9,:/]+", " ", t.lower()).strip()
def woorden(regels):
    w = []
    for r in regels:
        for x in norm(r).split():
            x = x.strip(",:")
            if len(x) >= 3 or re.search(r"\d", x): w.append(x)
    return w

uit = {}
with sync_playwright() as p:
    br = p.chromium.launch(channel="chrome", headless=True)
    ctx = br.new_context(viewport={"width": 390, "height": 844}); pg = ctx.new_page()
    pg.add_init_script("window.SP_TEST_UUR = 12; window.OCR_BASIS = %s; for (const p of ['gg_', 'ti_']) { localStorage.setItem(p + 'introKlaar', 'true'); localStorage.setItem(p + 'lang', JSON.stringify('nl')); localStorage.setItem(p + 'toegevoegd', JSON.stringify('9.9')); }" % json.dumps(OCR))
    pg.goto(URL); pg.wait_for_timeout(4000)
    pg.evaluate("() => document.getElementById('cbtn').click()"); pg.wait_for_timeout(800)
    if pg.evaluate("() => !!document.querySelector('.cam-dl')"):
        pg.evaluate("() => document.querySelector('.cam-dl').click()")
    pg.wait_for_selector(".cam-kies-knop, .cam-foto", timeout=240000)
    for f in sorted(os.listdir(SET)):
        if not f.endswith(".jpg"): continue
        pag, soort = f[:-4].split("_", 1)
        pg.set_input_files("#camIn", os.path.join(SET, f)); pg.wait_for_timeout(800)
        t0 = time.time()
        pg.evaluate("() => document.querySelector('.cam-lees').click()")
        pg.wait_for_function("() => !document.querySelector('.cam-lees') || !document.querySelector('.cam-lees').disabled", timeout=180000)
        pg.wait_for_timeout(300)
        regels = pg.evaluate("() => { const r = [...document.querySelectorAll('.cam-regel .es')].map(d => d.textContent); if (r.length) return r; return [...document.querySelectorAll('.cam-rij, .cam-kop')].map(d => { const es = d.querySelector('.cam-es, .cam-kop-es'), pr = d.querySelector('.cam-prijs'); return (es ? es.textContent : '') + (pr ? ' ' + pr.textContent : ''); }); }")
        sec = time.time() - t0
        doel = woorden(WAAR[pag]); gelezen = " " + " ".join(woorden(regels)) + " "
        gev = [w for w in doel if (" " + w + " ") in gelezen]
        # tekst en bedrag samen: regels uit de bron met een bedrag aan het eind
        paren = [r for r in WAAR[pag] if re.search(r"\d+,\d\d( €)?$", r)]
        samen = 0
        for r in paren:
            bedrag = re.search(r"(\d+,\d\d)", r).group(1); eerste = woorden([r])[0]
            if any(bedrag in norm(x) and eerste in norm(x) for x in regels): samen += 1
        uit[f] = {"woorden": round(100 * len(gev) / len(doel)), "samen": "%d/%d" % (samen, len(paren)) if paren else "-", "kaarten": len(regels), "s": round(sec, 1), "regels": regels}
        print("%-22s woorden %3d%%  tekst+bedrag samen %5s  %2d kaarten  %4.1f s" % (f, uit[f]["woorden"], uit[f]["samen"], len(regels), sec))
    br.close()
per = {}
for f, u in uit.items():
    s = f[:-4].split("_", 1)[1]; per.setdefault(s, []).append(u["woorden"])
print("\nPer omstandigheid:", ", ".join("%s %d%%" % (s, round(sum(v) / len(v))) for s, v in per.items()))
print("Gemiddeld: %d%%" % round(sum(u["woorden"] for u in uit.values()) / len(uit)))
json.dump(uit, open("/tmp/nagemaakt-meting.json", "w"), ensure_ascii=False, indent=1)
