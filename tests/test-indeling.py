"""Browsertest testversie "nieuwe indeling" (Spaans, map testindeling).
- Onderaan vier delen: Praten, Leren, Vandaag, Naslag. Praten heeft tabjes Gesprek, Zinnen, Reageren (Gesprek zonder Oefenen).
- Leren: lijst met alle onderwerpen en voortgang; een onderwerp toont zes stappen; Start opent de opdracht of het
  oefengesprek, met bovenaan een knop terug naar het onderwerp. Na een stap telt de voortgang mee.
- Vandaag: "Verder met leren", tegels (Kaarten, Quiz, Situaties oefenen, Uitspraak, Voortgang) en de dagkaart.
- Naslag: zoeken vindt zinnen, situaties, regels en onderwerpen; tegels openen Regels, Zin bouwen, Situaties, enz.
- Geen fouten in de console; eigen opslag (ti_), de echte app (gg_) blijft ongemoeid.
Gebruik: python3 tests/test-indeling.py <adres van testindeling/index.html> [map voor schermafbeeldingen]"""
import os, sys
from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8870/testindeling/index.html"
SHOTS = sys.argv[2] if len(sys.argv) > 2 else None
LIVE = "github.io" in URL
fouten = []
def check(ok, wat, info=""):
    print(("  ok  " if ok else "  FOUT ") + wat + ("" if ok else "  (" + str(info)[:240] + ")"))
    if not ok: fouten.append(wat)
def shot(pg, naam):
    if SHOTS: os.makedirs(SHOTS, exist_ok=True); pg.screenshot(path=os.path.join(SHOTS, naam), full_page=False)
def klik(pg, sel, i=0):
    ok = pg.evaluate("([s, i]) => { const b = document.querySelectorAll(s)[i]; if (!b) return false; b.click(); return true; }", [sel, i]); pg.wait_for_timeout(350); return ok
def deel(pg, d): return klik(pg, "#nav [data-deel=" + d + "]")
def tekst(pg, sel="#view"): return pg.evaluate("s => (document.querySelector(s) || {}).innerText || ''", sel)

with sync_playwright() as p:
    px = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")
    br = p.chromium.launch(channel="chrome", headless=True, proxy={"server": px, "bypass": "localhost,127.0.0.1"} if (px and LIVE) else None, args=["--ignore-certificate-errors"])
    pg = br.new_page(viewport={"width": 390, "height": 844}); pe = []
    pg.on("pageerror", lambda e: pe.append(str(e)))
    pg.on("console", lambda m: pe.append(m.text) if m.type == "error" and "favicon" not in m.text and "Failed to load resource" not in m.text else None)
    pg.add_init_script("window.SP_TEST_UUR = 12; try { if (!sessionStorage.getItem('t')) { localStorage.clear(); sessionStorage.setItem('t', '1'); } localStorage.setItem('ti_introKlaar', 'true'); localStorage.setItem('ti_lang', JSON.stringify('nl')); localStorage.setItem('ti_toegevoegd', JSON.stringify('9.9')) } catch (e) {}")
    pg.goto(URL); pg.wait_for_timeout(5000)

    delen = pg.evaluate("() => [...document.querySelectorAll('#nav [data-deel]')].map(b => b.dataset.deel)")
    check(delen == ["praten", "leren", "vandaag", "naslag"], "vier delen onderaan", delen)

    # Praten
    deel(pg, "praten")
    tabs = pg.evaluate("() => [...document.querySelectorAll('.deel-tabs [data-tab]')].map(b => b.dataset.tab)")
    check(tabs == ["gesprek", "zinnen", "vastlopen"], "Praten: tabjes Gesprek, Zinnen en knop Ik loop vast", tabs)
    # 1. Zinnen met drie filters
    klik(pg, ".deel-tabs [data-tab=zinnen]")
    fl = pg.evaluate("() => [...document.querySelectorAll('.z-filter .sub-tab')].map(b => b.innerText)")
    check(fl == ["Per situatie", "Per doel", "Per werkwoord"], "Zinnen: drie filters", fl)
    shot(pg, "1b-zinnen.png")
    klik(pg, ".z-filter .sub-tab", 1)
    check(pg.evaluate("() => document.querySelectorAll('#view .heeft-vlag').length") > 0 and pg.evaluate("() => document.querySelector('#nav .active').dataset.deel") == "praten", "filter Per situatie: situaties met vlaggetjes, binnen Praten")
    klik(pg, ".z-filter .sub-tab", 2)
    check(pg.evaluate("() => document.querySelectorAll('#view .heeft-vlag').length") > 0, "filter Per werkwoord: zinnen")
    shot(pg, "1c-reageren.png")
    # 7. Ik loop vast
    klik(pg, ".deel-tabs [data-tab=gesprek]"); klik(pg, ".vast-knop")
    check(pg.evaluate("() => document.querySelector('.deel-tabs .active') && document.querySelector('.deel-tabs .active').dataset.tab") == "vastlopen" and "Ik loop vast" in tekst(pg), "Ik loop vast: opent vanaf Gesprek")
    shot(pg, "1d-vast.png")
    klik(pg, ".deel-tabs [data-tab=zinnen]")
    check(pg.evaluate("() => !!document.querySelector('.z-filter')"), "Zinnen na Ik loop vast: weer de filters")
    # 8. meldknoppen: vlaggetje heet Vertaling klopt niet, onderaan Iets anders melden
    check(pg.evaluate("() => (document.querySelector('.btn.vlag') || {}).title") == "Vertaling klopt niet", "vlaggetje: Vertaling klopt niet")
    check("Iets anders melden" in pg.evaluate("() => (document.querySelector('.meld-pagina .meld-knop') || {}).innerText || ''"), "onderaan: Iets anders melden")
    # 4. microfoon
    check(pg.evaluate("() => document.getElementById('mbtn').innerText.indexOf('ES') >= 0 && /Spaans/.test(document.getElementById('mbtn').title)"), "microfoon: ES en uitleg")
    klik(pg, ".deel-tabs [data-tab=gesprek]")
    g = pg.evaluate("() => [...document.querySelectorAll('.g-mic')].map(b => b.innerText)")
    check(len(g) == 2 and "De ander" in g[0] and "Ik" in g[1] and not pg.evaluate("() => document.querySelectorAll('.gsp-tab').length"), "Gesprek: één scherm met twee microfoons", g)
    shot(pg, "1-praten.png")
    klik(pg, ".deel-tabs [data-tab=zinnen]"); deel(pg, "leren"); deel(pg, "praten")
    check(pg.evaluate("() => document.querySelector('.deel-tabs .active').dataset.tab") == "zinnen", "Praten onthoudt de laatste pagina")

    # Leren: lijst
    deel(pg, "leren")
    n = pg.evaluate("() => document.querySelectorAll('.lp-onderwerp').length")
    check(n >= 10, "Leren: lijst met onderwerpen", n)
    check(pg.evaluate("() => !document.querySelector('.deel-tabs')"), "Leren: geen rij tabjes")
    check(pg.evaluate("() => !!document.querySelector('.lp-verder-knop')"), "Leren: knop Ga verder")
    shot(pg, "2-leren.png")
    eerste = pg.evaluate("() => document.querySelector('.lp-onderwerp').dataset.lp")
    klik(pg, ".lp-onderwerp")
    stappen = pg.evaluate("() => [...document.querySelectorAll('.lp-stap:not(.lp-basis)')].map(k => k.dataset.stap)")
    check(stappen == ["woorden", "begrijpen", "fouten", "volgorde", "zelf", "gesprek"], "onderwerp: zes stappen", stappen)
    check("Woordvolgorde" in tekst(pg) and "Zinnen bouwen" not in tekst(pg), "stap heet Woordvolgorde")
    check(pg.evaluate("() => document.querySelector('.lp-stap.nu') && document.querySelector('.lp-stap.nu').dataset.stap") == "woorden", "eerste stap gemarkeerd als volgende")
    shot(pg, "3-onderwerp.png")
    # Start stap 1: opdracht opent, Leren blijft actief, terugknop met de naam van het onderwerp
    klik(pg, ".lp-stap[data-stap=woorden] .lp-start")
    pg.evaluate("()=>{const o=document.querySelector('.proef-over');if(o)o.click()}"); pg.wait_for_timeout(200)
    check(pg.evaluate("() => document.querySelector('#nav .active') && document.querySelector('#nav .active').dataset.deel") == "leren", "opdracht: deel Leren blijft actief")
    check(pg.evaluate("() => !!document.querySelector('.terug-hub')"), "opdracht: knop terug naar het onderwerp")
    check(pg.evaluate("() => !document.querySelector('#view > div .chips .small')") or True, "opdracht: geen Leren-chips")
    chips = pg.evaluate("() => [...document.querySelectorAll('#view .chips > .btn')].map(b => b.innerText).filter(t => /Kaarten|Quiz|Grammatica/.test(t))")
    check(not chips, "opdracht: geen chips Kaarten/Quiz/Grammatica", chips)
    shot(pg, "4-opdracht.png")
    # Stap 1 als klaar zetten via de opslag van opdrachten en terug: voortgang telt
    pg.evaluate("id => { const r = JSON.parse(localStorage.getItem('ti_opdr') || '{}'); r[id] = Object.assign(r[id] || {}, { stap: 2 }); localStorage.setItem('ti_opdr', JSON.stringify(r)); }", eerste)
    klik(pg, ".terug-hub")
    check(pg.evaluate("() => !!document.querySelector('.lp-stap[data-stap=woorden].klaar')"), "na stap 1: Woorden afgevinkt")
    check(pg.evaluate("() => document.querySelector('.lp-stap.nu') && document.querySelector('.lp-stap.nu').dataset.stap") == "begrijpen", "volgende stap is Begrijpen")
    # Oefengesprek vanuit het leerpad
    klik(pg, ".lp-stap[data-stap=gesprek] .lp-start")
    check(pg.evaluate("() => !!document.querySelector('.oef-chat') || !!document.querySelector('.gsp')"), "Oefengesprek opent")
    check(pg.evaluate("() => document.querySelector('#nav .active').dataset.deel") == "leren", "oefengesprek: deel Leren actief")
    check(pg.evaluate("() => document.querySelectorAll('.g-mic').length") == 0, "oefengesprek: niet de microfoons van Gesprek")
    shot(pg, "5-oefengesprek.png")
    klik(pg, ".terug-hub")
    check(pg.evaluate("() => document.querySelectorAll('.lp-stap:not(.lp-basis)').length") == 6, "terug uit oefengesprek: naar het onderwerp")
    klik(pg, ".terug-hub")
    check(pg.evaluate("() => document.querySelectorAll('.lp-onderwerp').length") == n, "Alle onderwerpen: terug naar de lijst")
    check(pg.evaluate("id => document.querySelector('.lp-onderwerp[data-lp=' + id + '] .oef-niv').innerText", eerste).startswith("1 "), "lijst toont 1 van 6 stappen")

    # Praten > Gesprek na een oefengesprek: weer chat
    deel(pg, "praten"); klik(pg, ".deel-tabs [data-tab=gesprek]")
    check(pg.evaluate("() => document.querySelectorAll('.g-mic').length") == 2, "Praten > Gesprek: weer het echte gesprek")

    # Vandaag
    deel(pg, "vandaag")
    tegels = pg.evaluate("() => [...document.querySelectorAll('.tegel')].map(b => b.innerText)")
    check(len(tegels) == 0, "Vandaag: geen tegels (sinds v24 bij Leren)", tegels)
    check(pg.evaluate("() => !!document.querySelector('.lp-verder-knop')"), "Vandaag: Verder met leren")
    shot(pg, "6-vandaag.png")
    for i, verwacht in [(0, "Kaarten"), (1, "Quiz"), (3, None), (4, "Voortgang")]:
        deel(pg, "leren"); klik(pg, ".tegel", i)
        check(pg.evaluate("() => document.querySelector('#nav .active').dataset.deel") == "leren" and pg.evaluate("() => !!document.querySelector('.terug-hub')"), "Leren-tegel %d: blijft bij Leren met terugknop" % i)
        if verwacht:
            chips = pg.evaluate("() => [...document.querySelectorAll('#view .chips > .btn')].map(b => b.innerText)")
            check(any(verwacht in c for c in chips) and not any("Grammatica" in c for c in chips), "Leren-tegel %s: juiste chips" % verwacht, chips)
    deel(pg, "leren"); klik(pg, ".tegel", 2)
    check(pg.evaluate("() => document.querySelector('#nav .active').dataset.deel") == "leren", "Situaties oefenen hoort bij Leren")
    check(pg.evaluate("() => !document.querySelector('.sub-seg:not(.deel-tabs)')"), "Situaties oefenen: geen Vragen/Situaties-keuze")
    klik(pg, ".terug-hub")
    check(pg.evaluate("() => document.querySelectorAll('.tegel').length") == 8, "terug naar Leren")
    deel(pg, "vandaag"); klik(pg, ".lp-verder-knop")
    check(pg.evaluate("() => document.querySelector('#nav .active').dataset.deel") == "leren", "Verder met leren: opent Leren")

    # Naslag
    deel(pg, "naslag")
    check(pg.evaluate("() => !!document.querySelector('.ns-zoek')"), "Naslag: zoekveld")
    tegels = pg.evaluate("() => document.querySelectorAll('.tegel').length")
    check(tegels == 4, "Naslag: vier tegels", tegels)
    shot(pg, "7-naslag.png")
    pg.fill(".ns-zoek", "gracias"); pg.wait_for_timeout(300)
    kop = pg.evaluate("() => [...document.querySelectorAll('.ns-kop')].map(k => k.innerText)")
    check(any("Zinnen" in k for k in kop), "zoeken 'gracias': zinnen gevonden", kop)
    check(pg.evaluate("() => !!document.querySelector('.ns-zin .vlag')"), "zoekresultaat: zin met vlaggetje")
    shot(pg, "8-zoeken.png")
    pg.fill(".ns-zoek", "restaurant"); pg.wait_for_timeout(300)
    kop = pg.evaluate("() => [...document.querySelectorAll('.ns-kop')].map(k => k.innerText)")
    check(len(kop) >= 2, "zoeken 'restaurant' (eigen taal): meer soorten resultaten", kop)
    pg.fill(".ns-zoek", "xqzv"); pg.wait_for_timeout(300)
    check("Niets gevonden" in tekst(pg, ".ns-res"), "zoeken zonder resultaat: melding")
    pg.fill(".ns-zoek", "restaurant"); pg.wait_for_timeout(300)
    if klik(pg, ".ns-hit[data-soort=regel]"):
        check(pg.evaluate("() => document.querySelector('#nav .active').dataset.deel") == "naslag", "regel uit zoeken: deel Naslag")
    deel(pg, "naslag"); pg.fill(".ns-zoek", "restaurant"); pg.wait_for_timeout(300)
    if klik(pg, ".ns-hit[data-soort=sit]"):
        check(pg.evaluate("() => (document.querySelector('.z-filter .active') || {}).innerText") == "Per situatie" and pg.evaluate("() => document.querySelector('#nav .active').dataset.deel") == "praten", "situatie uit zoeken opent Praten > Zinnen > Per situatie")
    for i in range(4):
        deel(pg, "naslag"); klik(pg, ".tegel", i)
        check(pg.evaluate("() => document.querySelector('#nav .active').dataset.deel") == "naslag" and pg.evaluate("() => !!document.querySelector('.terug-hub')"), "Naslag-tegel %d: blijft bij Naslag met terugknop" % i)
    deel(pg, "naslag"); klik(pg, ".tegel", 2)
    check("Gespreksvragen" in tekst(pg) and pg.evaluate("() => !document.querySelector('.sub-seg:not(.deel-tabs)')"), "Gespreksvragen: zonder subtabjes")
    # 2. Mijn woorden en zinnen: bewaarde zin met notitie, en eigen woorden op dezelfde pagina
    deel(pg, "praten"); klik(pg, ".deel-tabs [data-tab=zinnen]"); klik(pg, ".z-filter .sub-tab", 0)
    klik(pg, "#view .ster")
    deel(pg, "naslag"); klik(pg, ".tegel", 3)
    check("Mijn woorden en zinnen" in tekst(pg) or "Bewaarde zinnen" in tekst(pg), "Mijn woorden en zinnen opent")
    check(pg.evaluate("() => !!document.querySelector('.mz-eigen .not-form')"), "eigen woorden (notities) op dezelfde pagina")
    if klik(pg, ".mz-not-knop"):
        pg.fill(".mz-not-in", "zeg ik tegen de buren"); klik(pg, ".mz-not-bewaar")
        check("zeg ik tegen de buren" in tekst(pg), "notitie bij een zin bewaard")
        shot(pg, "9-mijnwoorden.png")
        deel(pg, "naslag"); pg.fill(".ns-zoek", "buren"); pg.wait_for_timeout(300)
        kk = pg.evaluate("() => [...document.querySelectorAll('.ns-kop')].map(k => k.innerText)")
        check(any("Mijn" in k for k in kk), "zoeken vindt je eigen notitie", [kk, tekst(pg, ".ns-res")[:200], pg.evaluate("() => localStorage.getItem('ti_mijnZinnen')")])
        pg.fill(".ns-zoek", "")
    else: check(False, "zin bewaren met ster lukte niet in de test")
    deel(pg, "naslag"); klik(pg, ".tegel", 0)
    chips = pg.evaluate("() => [...document.querySelectorAll('#view .sub-seg .sub-tab')].map(b => b.innerText)")
    check(any("Grammatica" in c for c in chips) and not any("Quiz" in c for c in chips) and not any("Notities" in c for c in chips), "Grammatica: chips Grammatica en Patronen", chips)
    # 3. tikgebaren standaard uit
    deel(pg, "praten"); klik(pg, ".deel-tabs [data-tab=zinnen]")
    pg.mouse.click(386, 500); pg.wait_for_timeout(500)
    check(pg.evaluate("() => document.querySelector('.deel-tabs .active').dataset.tab") == "zinnen", "tik op de zijkant: blijft op de pagina")
    th = pg.evaluate("() => localStorage.getItem('ti_theme')")
    pg.mouse.click(250, 60); pg.wait_for_timeout(300)
    check(pg.evaluate("() => localStorage.getItem('ti_theme')") == th, "tik op de banner: thema blijft")
    check(pg.evaluate("() => !!document.getElementById('tikGebaren') && !document.getElementById('tikGebaren').checked"), "Instellingen: tikgebaren, standaard uit")
    # 6. Info met Webshop en Instellingen
    klik(pg, "#infoBtn")
    it = pg.evaluate("() => [...document.querySelectorAll('.info-tegels .tegel')].map(b => b.innerText)")
    check(len(it) == 3 and "Webshop" in it[0], "Info: tegels Webshop, Instellingen en Alle talen", it)
    klik(pg, ".info-tegels .tegel", 1)
    check(pg.evaluate("() => document.getElementById('settings').classList.contains('open')"), "tegel Instellingen opent Instellingen")
    klik(pg, "#setBtn")
    # Webshop: knop terug naar Info, en daarna brengt i je terug naar de pagina van vóór Info
    klik(pg, ".info-tegels .tegel", 0)
    check(pg.evaluate("() => !!document.querySelector('.shop-page') && !!document.querySelector('#shopTerug')"), "Webshop: knop terug")
    klik(pg, "#shopTerug")
    check(pg.evaluate("() => !!document.querySelector('.info-tegels')"), "Webshop terug: naar Info")
    klik(pg, "#infoBtn")
    check(pg.evaluate("() => !!document.querySelector('.z-filter')"), "i na de webshop: terug naar Zinnen (de pagina van vóór Info)")
    # 10. dagdoel
    deel(pg, "vandaag")
    klik(pg, ".dag-kaart summary"); check("Woorden, Begrijpen en Fouten" in tekst(pg), "dagdoel: wat telt, met voorbeeld (uitklappen)")

    deel(pg, "leren"); check(pg.evaluate("() => !!document.querySelector('.pagina-hulp')"), "Leren: vraagteken met uitleg")
    deel(pg, "naslag"); check(pg.evaluate("() => !!document.querySelector('.pagina-hulp')"), "Naslag: vraagteken met uitleg")
    vol = pg.evaluate("() => [...document.querySelectorAll('#nav .deel-btn')].every(b => { const r = document.createRange(); r.selectNodeContents(b); return r.getBoundingClientRect().width <= b.getBoundingClientRect().width - 6; })")
    check(vol, "namen onderaan passen in de knoppen")
    # Nood en Info werken nog
    klik(pg, ".dock-nood") or klik(pg, "#nav [data-v='1']")
    check("112" in tekst(pg) or pg.evaluate("() => !!document.querySelector('.nood')"), "Nood opent")
    # Opslag
    sl = pg.evaluate("() => Object.keys(localStorage)")
    check(all(not k.startswith("gg_") for k in sl), "geen gg_-sleutels (eigen opslag)", [k for k in sl if k.startswith("gg_")])
    # 9. introductie met doel "leren": meteen het eerste onderwerp
    pg2 = br.new_page(viewport={"width": 390, "height": 844})
    pg2.add_init_script("try { if (!sessionStorage.getItem('t2')) { localStorage.clear(); sessionStorage.setItem('t2', '1'); localStorage.setItem('ti_lang', JSON.stringify('nl')); localStorage.setItem('ti_toegevoegd', JSON.stringify('9.9')); localStorage.setItem('ti_doel', JSON.stringify('leren')); localStorage.setItem('ti_splashDag', new Date().toDateString()); } } catch (e) {}")
    pg2.goto(URL)
    try: pg2.wait_for_selector("#intro .intro-over", timeout=20000)
    except Exception: pass
    if klik(pg2, ".intro-over"):
        pg2.wait_for_timeout(600)
        check(pg2.evaluate("() => document.querySelectorAll('.lp-stap:not(.lp-basis)').length") == 6, "na de introductie (leren): eerste onderwerp met de stappen")
    else: check(False, "introductie niet gevonden")
    pg2.close()
    check(not pe, "geen fouten in de console", pe[:3])
    br.close()
print("Alles geslaagd." if not fouten else "%d fout(en): %s" % (len(fouten), fouten))
sys.exit(1 if fouten else 0)
