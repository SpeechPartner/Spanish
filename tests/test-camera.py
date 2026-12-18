"""Browsertest testversie 8 (map testindeling): Foto vertalen.
- 📷 naast de microfoon opent de pagina Foto vertalen; eerst de eenmalige download (met grootte), daarna een foto kiezen.
- Na de download staan motor en taalbestand in de cache sp-ocr-v1.
- Kader slepen op de foto, Lees tekst: regels met vertaling, 🔊, ☆ en ✏️; verbeteren werkt.
- Meting: per foto uit de testset het deel van de sleutelwoorden dat de app leest, met kader zoals een gebruiker
  dat zou slepen en ook zonder kader (hele foto); het gemiddelde moet minstens MIN_SCORE zijn en het formulier,
  de menukaart en de waarschuwing moeten goed gaan. Ook de andere talen (Duits, Frans, Nederlands, Engels).
- Offline: na de download werkt lezen ook zonder internet.
- Hulpteksten noemen Foto vertalen; geen fouten in de console.
Gebruik: python3 tests/test-camera.py [adres testindeling/index.html] [map testset] [sleutelwoorden.json]"""
import os, sys, json, time
from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8870/testindeling/index.html"
SET = sys.argv[2] if len(sys.argv) > 2 else "/home/claude/werk/ocr/testset"
SW = json.load(open(sys.argv[3] if len(sys.argv) > 3 else "/home/claude/werk/ocr/sleutelwoorden.json", encoding="utf8"))
LIVE = "github.io" in URL
BASIS = "https://speechpartner.github.io/Spanish/ocr/paddle/" if LIVE else "http://127.0.0.1:8870/spanish/ocr/paddle/"
MIN_SCORE = 50   # PaddleOCR 17-12-2026: 58% met kader, Tesseract was 32%; bewaakt dat het niet slechter wordt
fouten = []
def check(ok, wat, info=""):
    print(("  ok  " if ok else "  FOUT ") + wat + ("" if ok else "  (" + str(info)[:300] + ")"))
    if not ok: fouten.append(wat)
def klik(pg, sel, i=0):
    ok = pg.evaluate("([s, i]) => { const b = document.querySelectorAll(s)[i]; if (!b) return false; b.click(); return true; }", [sel, i]); pg.wait_for_timeout(300); return ok
def tekst(pg, sel="#view"): return pg.evaluate("s => (document.querySelector(s) || {}).innerText || ''", sel)
def norm(t):
    import unicodedata, re
    t = unicodedata.normalize("NFD", t); t = "".join(c for c in t if unicodedata.category(c) != "Mn")
    return " " + re.sub(r"[^a-z0-9ñ]+", " ", t.lower()) + " "

with sync_playwright() as p:
    px = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")
    br = p.chromium.launch(channel="chrome", headless=True, proxy={"server": px, "bypass": "localhost,127.0.0.1"} if (px and LIVE) else None, args=["--ignore-certificate-errors"])
    ctx = br.new_context(viewport={"width": 390, "height": 844})
    pg = ctx.new_page(); pe = []
    pg.on("pageerror", lambda e: pe.append(str(e)))
    pg.on("console", lambda m: pe.append(m.text) if m.type == "error" and "favicon" not in m.text and "Failed to load resource" not in m.text else None)
    pg.add_init_script("window.SP_TEST_UUR = 12; window.OCR_BASIS = %s; try { if (!sessionStorage.getItem('t')) { localStorage.clear(); sessionStorage.setItem('t', '1'); } localStorage.setItem('ti_introKlaar', 'true'); localStorage.setItem('ti_lang', JSON.stringify('nl')); localStorage.setItem('ti_toegevoegd', JSON.stringify('9.9')) } catch (e) {}" % json.dumps(BASIS))
    pg.goto(URL); pg.wait_for_timeout(5000)
    pg.evaluate("() => caches.delete('sp-ocr-v2')")

    check(pg.evaluate("() => !!document.getElementById('cbtn')"), "📷-knop naast de microfoon")
    klik(pg, "#cbtn"); pg.wait_for_timeout(600)
    t = tekst(pg)
    check("Foto vertalen" in t and "MB" in t and pg.evaluate("() => !!document.querySelector('.cam-dl')"), "pagina Foto vertalen met eenmalige download", t[:200])
    klik(pg, ".cam-dl")
    for i in range(300):
        if pg.evaluate("() => SP_TI.S().camKlaar === true"): break
        pg.wait_for_timeout(500)
    check(pg.evaluate("() => SP_TI.S().camKlaar === true"), "download klaar", tekst(pg)[:200])
    n = pg.evaluate("() => caches.open('sp-ocr-v2').then(c => c.keys()).then(k => k.length)")
    check(n == 6, "leesmotor en modellen in de cache sp-ocr-v2", n)
    check(pg.evaluate("() => !!document.querySelector('.cam-kies-knop')"), "daarna: knop Maak of kies een foto")

    # Een foto met kader: de waarschuwing
    def foto(naam):
        pg.set_input_files("#camIn", os.path.join(SET, naam)); pg.wait_for_timeout(1500)
    def kader(k):
        pg.evaluate("k => { const S = SP_TI.S(), b = S.cam.beeld, w = b.naturalWidth || b.width, h = b.naturalHeight || b.height; S.cam.kader = k ? { x: k[0] * w, y: k[1] * h, w: (k[2] - k[0]) * w, h: (k[3] - k[1]) * h } : null; SP_TI.render(); }", k)
    def lees(max_s=90):
        klik(pg, ".cam-lees")
        for i in range(max_s * 2):
            if pg.evaluate("() => SP_TI.S().cam && SP_TI.S().cam.regels !== null && SP_TI.S().cam.regels !== undefined && !SP_TI.S().cam.bezig"): break
            pg.wait_for_timeout(500)
        return pg.evaluate("() => (SP_TI.S().cam.regels || []).map(r => r.tekst + (r.prijs ? ' ' + r.prijs : ''))")
    foto("10_sp_waarschuwingsbord.jpg")
    check(pg.evaluate("() => !!document.querySelector('.cam-foto canvas')"), "foto staat op de pagina")
    # kader slepen met de vinger (muis)
    bb = pg.evaluate("() => { const r = document.querySelector('.cam-foto canvas').getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }")
    k = SW["10_sp_waarschuwingsbord.jpg"]["kader"]
    pg.mouse.move(bb[0] + bb[2] * k[0], bb[1] + bb[3] * k[1]); pg.mouse.down()
    pg.mouse.move(bb[0] + bb[2] * (k[0] + k[2]) / 2, bb[1] + bb[3] * (k[1] + k[3]) / 2, steps=4)
    pg.mouse.move(bb[0] + bb[2] * k[2], bb[1] + bb[3] * k[3], steps=4); pg.mouse.up(); pg.wait_for_timeout(400)
    kd = pg.evaluate("() => SP_TI.S().cam.kader")
    check(kd and kd["w"] > 100 and kd["h"] > 100, "kader slepen op de foto", kd)
    check("in het kader" in tekst(pg, ".cam-lees"), "knop wordt Lees tekst in het kader")
    t0 = time.time(); r = lees()
    alles = norm(" ".join(r))
    check(all(norm(w).strip() in alles for w in ["prohibido", "acceso", "peligro", "caida"]), "waarschuwing gelezen (%.1f s)" % (time.time() - t0), r)
    regels = pg.evaluate("() => document.querySelectorAll('.cam-rij, .cam-kop').length")
    check(regels >= 3, "regels als kaarten", regels)
    tr = pg.evaluate("() => [...document.querySelectorAll('.cam-rij .cam-tr')].map(d => d.innerText)")
    check(sum(1 for x in tr if x and "Geen vertaling" not in x and x.strip() != "…") >= 3, "regels hebben een vertaling of uitleg per woord", tr)
    check(pg.evaluate("() => !document.querySelector('.cam-rij .speak')"), "knoppen pas na een tik op de regel (rustige lijst)")
    klik(pg, ".cam-rij .cam-es")
    check(pg.evaluate("() => { const k = document.querySelector('.cam-rij.open'); return !!(k && k.querySelector('.speak') && k.querySelector('.ster') && k.querySelector('.cam-bewerk')); }"), "tik op een regel: 🔊, ☆ en ✏️")
    # verbeteren
    klik(pg, ".cam-rij.open .cam-bewerk")
    pg.fill(".cam-edit", "Peligro"); klik(pg, ".cam-edit-ok")
    i = pg.evaluate("() => { const e = [...document.querySelectorAll('.cam-rij .cam-es')].find(d => d.textContent === 'Peligro'); return e ? e.closest('.cam-rij').dataset.i : null; }")
    check(i is not None and "gevaar" in tekst(pg, '.cam-rij[data-i="%s"]' % i).lower(), "✏️ verbeteren werkt en de vertaling past zich aan", tekst(pg, ".cam-lijst")[:200])
    # C: op de foto
    klik(pg, ".cam-w-foto"); pg.wait_for_timeout(400)
    check(pg.evaluate("() => !!document.querySelector('.cam-opfoto-vak canvas')"), "Op de foto: vertaling op de foto")
    klik(pg, ".cam-zoom button", 1); pg.wait_for_timeout(300)
    check(pg.evaluate("() => document.querySelector('.cam-opfoto-vak canvas').style.width") == "200%", "inzoomen 2×")
    pos = pg.evaluate("() => { const S = SP_TI.S(), r = S.cam.regels.find(x => x.soort !== 'kop'), cv = document.querySelector('.cam-opfoto-vak canvas'), b = cv.getBoundingClientRect(), mt = S.cam.beeld; const W = mt.naturalWidth || mt.width, H = mt.naturalHeight || mt.height; cv.scrollIntoView(); return [r.x + r.w / 2, r.y + r.h / 2, W, H]; }")
    pg.evaluate("([x, y, W, H]) => { const cv = document.querySelector('.cam-opfoto-vak canvas'), b = cv.getBoundingClientRect(); cv.dispatchEvent(new MouseEvent('click', { clientX: b.left + x * b.width / W, clientY: b.top + y * b.height / H, bubbles: true })); }", pos)
    pg.wait_for_timeout(400)
    check(pg.evaluate("() => !!document.querySelector('.cam-rij.open')"), "tik op een vertaling op de foto: regel open in de lijst")

    # Meting op de testset
    uitslag = {}; heel = {}
    for f, s in SW.items():
        if not os.path.exists(os.path.join(SET, f)): continue
        for met in (True, False):
            foto(f); kader(s.get("kader") if met else None)
            t0 = time.time(); r = lees()
            alles = norm(" ".join(r))
            gev = [w for w in s["woorden"] if norm(w).strip() in alles]
            u = {"score": round(100 * len(gev) / len(s["woorden"])), "s": round(time.time() - t0, 1), "regels": r[:30], "taal": s["taal"]}
            (uitslag if met else heel)[f] = u
        print("      %-34s kader %3d%% %4.1f s | hele foto %3d%% %4.1f s" % (f, uitslag[f]["score"], uitslag[f]["s"], heel[f]["score"], heel[f]["s"]))
    def gem(d, sp=True): x = [u["score"] for u in d.values() if (u["taal"] == "spa") == sp]; return round(sum(x) / max(1, len(x)))
    json.dump({"kader": uitslag, "heel": heel}, open("/tmp/camera-meting.json", "w"), ensure_ascii=False, indent=1)
    check(gem(uitslag) >= MIN_SCORE, "Spaans met kader: gemiddeld %d%% van de sleutelwoorden gelezen" % gem(uitslag), gem(uitslag))
    check(gem(heel) >= MIN_SCORE, "Spaans hele foto: gemiddeld %d%%" % gem(heel), gem(heel))
    check(gem(uitslag, False) >= MIN_SCORE, "andere talen met kader: gemiddeld %d%%" % gem(uitslag, False), gem(uitslag, False))
    for f in ["16_sp_formulier.jpg", "10_sp_waarschuwingsbord.jpg", "01_sp_menukaart_recht.jpg"]:
        if f in uitslag: check(uitslag[f]["score"] >= 80, "goed leesbaar: " + f, uitslag[f]["score"])

    # Offline
    ctx.set_offline(True)
    pg.reload(); pg.wait_for_timeout(4000)
    klik(pg, "#cbtn"); pg.wait_for_timeout(1500)
    if pg.evaluate("() => SP_TI.S().camKlaar === true"):
        foto("16_sp_formulier.jpg"); r = lees()
        check(len(r) >= 5 and "cartilla" in norm(" ".join(r)), "offline lezen werkt", r[:5])
    else:
        check(False, "offline: download blijft bewaard", tekst(pg)[:200])
    ctx.set_offline(False)

    h = pg.evaluate("() => [SP_TI.gids().some(x => x.n.nl === 'Foto vertalen'), HELP_GUIDE.some(g => g.t.nl === 'Foto vertalen')]")
    check(h == [True, True], "hulpteksten: ?-kaart en stappenplan voor Foto vertalen", h)
    ingeteld = [x for x in pe if "Failed to fetch" not in x]
    check(not ingeteld, "geen fouten in de console", ingeteld[:3])
    br.close()
print("Alles geslaagd." if not fouten else "MISLUKT: " + ", ".join(fouten))
sys.exit(1 if fouten else 0)
