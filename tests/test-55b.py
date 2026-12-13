"""Browsertest 5.5, deel 2 (alle vijf apps): de vijf verbeterpunten.
1. Woorden onthouden: een fout gekoppeld woord komt in Mijn zinnen / Herhalen (vandaag aan de beurt); de woorden van het
   gesprek staan gemarkeerd in wat de ander zegt, een tik toont de vertaling.
2. Spreektaal: bij elk antwoord een 🔊; met "Zeg je antwoord hardop" kiest de app het antwoord dat lijkt op wat hij hoorde
   (hier nagebootst met OEF_NAAM.zeg), en laat zien wat hij hoorde; iets onduidelijks kiest niets.
3. Foutloos verbonden: de woordstappen bij Opdrachten tellen als gedaan (voortgang op stap 3).
4. Instellingen: meldingen bekijken (wat, waar, wanneer) en er één verwijderen met een tweede tik.
5. Opdrachten: vier delen apart te kiezen, met tijd per stap en per deel.
Gebruik: python3 tests/test-55b.py <basisadres>, bijvoorbeeld http://127.0.0.1:8870"""
import os, sys
from playwright.sync_api import sync_playwright

BASIS = sys.argv[1].rstrip("/") if len(sys.argv) > 1 else "http://127.0.0.1:8870"
LIVE = "github.io" in BASIS
APPS = [("spanish", "gg_", "nl", "es"), ("german", "spde_", "en", "de"), ("french", "spfr_", "de", "fr"), ("english", "spen_", "fr", "en"), ("dutch", "spnl_", "es", "nl")]
fouten = []
def check(ok, wat, info=""):
    print(("  ok  " if ok else "  FOUT ") + wat + ("" if ok else "  (" + str(info)[:240] + ")"))
    if not ok: fouten.append(wat)

def naar(pg, deel, tab):
    pg.evaluate("d => document.querySelector('#nav [data-deel=' + d + ']').click()", deel); pg.wait_for_timeout(250)
    pg.evaluate("t => (document.querySelector('.deel-tabs [data-tab=' + t + ']') || {click(){}}).click()", tab); pg.wait_for_timeout(350)

def gesprek(pg, i):
    naar(pg, "zeggen", "gesprek")
    pg.evaluate("document.querySelectorAll('button.gsp-tab')[2].click()"); pg.wait_for_timeout(300)
    pg.evaluate("i => document.querySelectorAll('.oef-open')[i].click()", i); pg.wait_for_timeout(300)

with sync_playwright() as p:
    px = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")
    br = p.chromium.launch(channel="chrome", headless=True, proxy={"server": px, "bypass": "localhost,127.0.0.1"} if (px and LIVE) else None, args=["--ignore-certificate-errors"])
    for app, pfx, eigen, doel in APPS:
        map_ = app.capitalize() if LIVE else app
        pg = br.new_page(viewport={"width": 390, "height": 844}); pe = []
        pg.on("pageerror", lambda e: pe.append(str(e)))
        pg.add_init_script(f"window.SP_TEST_UUR = 12; try {{ if (!sessionStorage.getItem('t')) {{ localStorage.clear(); sessionStorage.setItem('t', '1'); }} localStorage.setItem('{pfx}introKlaar', 'true'); localStorage.setItem('{pfx}lang', JSON.stringify('{eigen}')) }} catch (e) {{}}")
        pg.goto(f"{BASIS}/{map_}/index.html"); pg.wait_for_selector("#nav .deel-btn", timeout=30000); pg.wait_for_timeout(800)
        pg.evaluate("document.querySelector('.reinstall-note button') && document.querySelector('.reinstall-note button').click()")
        # --- 1 + 3: verbindspel met één fout (gesprek 0), daarna foutloos (gesprek 1) ---
        gesprek(pg, 0)
        lijst = pg.evaluate("(() => { const s = OEF_NAAM.st(); return WOORDEN_VOORAF[s.scene][s.versie]; })()")
        L0 = pg.evaluate("[...document.querySelectorAll('.wv-kol')[0].children].map(b => b.dataset.wv)")
        a, mis = L0[0], L0[1]
        pg.evaluate("i => document.querySelector('.wv-kol:first-child [data-wv=\"' + i + '\"]').click()", a)
        pg.evaluate("i => document.querySelectorAll('.wv-kol')[1].querySelector('[data-wv=\"' + i + '\"]').click()", mis)
        mz = pg.evaluate(f"JSON.parse(localStorage.getItem('{pfx}mijnZinnen') || '[]')")
        woord = lijst[int(a)][doel]
        check(any(z["es"] == woord and z.get("bron") == "woorden" for z in mz), f"{app}: fout gekoppeld woord ({woord}) staat in Mijn zinnen", mz)
        check(pg.locator(".wv-herhaal-noot").count() == 1 and woord in pg.inner_text(".wv-herhaal-noot"), f"{app}: het spel zegt dat het woord terugkomt bij Herhalen")
        for i in L0:
            pg.evaluate("i => document.querySelector('.wv-kol:first-child [data-wv=\"' + i + '\"]').click()", i)
            pg.evaluate("i => document.querySelectorAll('.wv-kol')[1].querySelector('[data-wv=\"' + i + '\"]').click()", i)
        check(pg.locator(".wv-foutloos").count() == 0, f"{app}: met een fout geen 'foutloos'")
        scene0 = pg.evaluate("OEF_NAAM.st().scene")
        opdr = pg.evaluate(f"JSON.parse(localStorage.getItem('{pfx}opdr') || '{{}}')")
        check(not opdr.get(scene0), f"{app}: met een fout tellen de woordstappen niet als gedaan", opdr)
        pg.evaluate("document.querySelector('.wv-start').click()"); pg.wait_for_function("OEF_NAAM.st().opts", timeout=20000)
        # gemarkeerde woorden in wat de ander zegt (over het hele gesprek: minstens in één partnerbericht als het woord voorkomt)
        mk = pg.evaluate("[...document.querySelectorAll('.chat-b.partner .wv-in')].map(e => e.textContent)")
        eerste_p = pg.evaluate("document.querySelector('.chat-b.partner .chat-es').textContent")
        if mk:
            pg.evaluate("document.querySelector('.chat-b.partner .wv-in').click()"); pg.wait_for_timeout(100)
            g = pg.evaluate("(() => { const s = document.querySelector('.chat-b.partner .wv-in'), n = s.nextElementSibling; return n && !n.hidden ? n.textContent : ''; })()")
            check(len(g) > 3, f"{app}: tik op een gemarkeerd woord toont de vertaling: {mk[0]} {g}", g)
        check(pg.evaluate("t => document.querySelector('.chat-b.partner .chat-es').textContent === t", eerste_p), f"{app}: de tekst van het bericht blijft gelijk met markering")
        # markeren alleen op de woordvormen zelf (een stam als "tard" van tardar mag "Buenas tardes" niet markeren)
        if app == "spanish":
            mk2 = pg.evaluate("OEF_NAAM.markeer('Buenas tardes. ¿A dónde vamos?', 'taxi', 1)")
            check(mk2 == [], f"{app}: 'Buenas tardes' wordt niet gemarkeerd als tardar", mk2)
            mk3 = pg.evaluate("OEF_NAAM.markeer('Hay mucho tráfico y vamos a tardar un poco.', 'taxi', 1)")
            check("tráfico" in mk3 and "tardar" in mk3, f"{app}: de echte woorden wel: {mk3}", mk3)
        # --- 2: 🔊 bij elk antwoord en antwoord hardop ---
        opts = pg.evaluate("OEF_NAAM.st().opts")
        check(pg.locator(".oef-keuze-rij .oef-keuze-luister").count() == len(opts), f"{app}: bij elk antwoord een 🔊 ({len(opts)})")
        check(pg.locator(".oef-zeg-knop").count() == 1, f"{app}: knop Zeg je antwoord hardop")
        pg.evaluate("OEF_NAAM.zeg('qwz xyv')"); pg.wait_for_timeout(200)
        check(pg.locator(".oef-spraak-noot").count() == 1 and pg.evaluate("!!OEF_NAAM.st().opts"), f"{app}: iets onduidelijks: geen keuze, wel uitleg wat de app hoorde")
        goed = [o for o in opts if o["k"] == "goed"][0]
        gezegd = pg.evaluate("t => OEF_NAAM.naam(t).replace(/[¿¡?!.,]/g, '').toLowerCase()", goed["es"])
        n = pg.locator(".chat-b.me").count()
        pg.evaluate("t => OEF_NAAM.zeg(t)", gezegd); pg.wait_for_timeout(300)
        laatste = pg.evaluate("(() => { const m = [...document.querySelectorAll('.chat-b.me')].pop(); return m ? m.innerText : ''; })()")
        check(pg.locator(".chat-b.me").count() == n + 1 and pg.evaluate("t => [...document.querySelectorAll('.chat-b.me .chat-es')].pop().textContent === OEF_NAAM.naam(t)", goed["es"]), f"{app}: hardop gezegd: het goede antwoord is gekozen")
        check("🎤" in laatste and gezegd[:10] in laatste.lower(), f"{app}: onder je bericht staat wat de app hoorde", laatste)
        # --- 3: foutloos ---
        pg.evaluate("document.querySelector('.chat-top button').click()"); pg.wait_for_timeout(300)
        pg.evaluate("document.querySelectorAll('.oef-open')[1].click()"); pg.wait_for_timeout(300)
        scene1 = pg.evaluate("OEF_NAAM.st().scene")
        for i in pg.evaluate("[...document.querySelectorAll('.wv-kol')[0].children].map(b => b.dataset.wv)"):
            pg.evaluate("i => document.querySelector('.wv-kol:first-child [data-wv=\"' + i + '\"]').click()", i)
            pg.evaluate("i => document.querySelectorAll('.wv-kol')[1].querySelector('[data-wv=\"' + i + '\"]').click()", i)
        check(pg.locator(".wv-foutloos").count() == 1, f"{app}: foutloos: melding dat de woordstappen gedaan zijn")
        opdr = pg.evaluate(f"JSON.parse(localStorage.getItem('{pfx}opdr') || '{{}}')")
        check(opdr.get(scene1, {}).get("stap") == 2, f"{app}: Opdrachten van dit gesprek gaan verder bij stap 3", opdr.get(scene1))
        # --- 5: opdrachten in delen, met tijd ---
        naar(pg, "oefenen", "leren")
        pg.evaluate("OPD_TEST.open()"); pg.wait_for_timeout(300)
        rij = pg.evaluate("document.querySelector('#view .oef-lijst .oef-niv').textContent")
        check("± 24" in rij, f"{app}: in de lijst de totale tijd per onderwerp: {rij}", rij)
        pg.evaluate("document.querySelector('#view .oef-lijst .oef-open').click()"); pg.wait_for_timeout(400)
        delen = pg.evaluate("[...document.querySelectorAll('#view .opd-deel')].map(b => [b.dataset.deel, b.textContent, b.classList.contains('primary')])")
        check([d[0] for d in delen] == ["woorden", "begrijpen", "fouten", "volgorde"], f"{app}: vier delen", delen)
        check(all("±" in d[1] for d in delen) and delen[0][2], f"{app}: elk deel met tijd, het eerste gemarkeerd", delen)
        kop = pg.evaluate("document.querySelector('#view .opd-stapkop').textContent")
        check("±" in kop and "📚" in kop, f"{app}: stapkop met tijd en deel: {kop}", kop)
        pg.evaluate("document.querySelector('#view .opd-deel[data-deel=fouten]').click()"); pg.wait_for_timeout(300)
        check(pg.evaluate("OPD_TEST.stappen[OPD_TEST.st().stap]") == "fouten", f"{app}: deel Fouten begint bij de foutuitleg")
        pg.evaluate("document.querySelector('#view .opd-deel[data-deel=volgorde]').click()"); pg.wait_for_timeout(300)
        check(pg.evaluate("OPD_TEST.stappen[OPD_TEST.st().stap]") == "volgorde", f"{app}: deel Zinnen bouwen")
        # --- 4: meldingen bekijken en er één verwijderen ---
        for t in ["een", "twee"]:
            pg.evaluate("document.querySelector('#view .meld-pagina .meld-knop').click()"); pg.wait_for_timeout(150)
            pg.fill("#view .meld-pagina .meld-goed", "melding " + t)
            # de pagina wordt opnieuw getekend (zoals bij een download op de achtergrond): het formulier blijft open, met je tekst
            pg.evaluate("OPD_TEST.ga('volgorde')"); pg.wait_for_timeout(150)
            if t == "een": check(pg.evaluate("(document.querySelector('#view .meld-pagina .meld-goed') || {}).value") == "melding een", f"{app}: open meldformulier blijft open na opnieuw tekenen, met je tekst")
            pg.evaluate("document.querySelector('#view .meld-pagina .meld-bewaar').click()"); pg.wait_for_timeout(150)
            pg.evaluate("OPD_TEST.ga('volgorde')"); pg.wait_for_timeout(150)
        pg.evaluate("document.getElementById('setBtn').click()"); pg.wait_for_timeout(400)
        check(pg.locator("#meldLijst .meld-toon").count() == 1, f"{app}: bij Instellingen: Bekijk je meldingen")
        pg.evaluate("document.querySelector('#meldLijst .meld-toon').click()"); pg.wait_for_timeout(200)
        items = pg.evaluate("[...document.querySelectorAll('#meldLijst .meld-item')].map(e => e.innerText)")
        check(len(items) == 2 and "melding een" in items[0] and "volgorde" in items[0], f"{app}: elke melding met wat, waar en wanneer", items)
        pg.evaluate("document.querySelector('#meldLijst .meld-weg').click()"); pg.wait_for_timeout(150)
        check(pg.evaluate("SP_MELD.lijst().length") == 2 and pg.locator("#meldLijst .meld-weg.zeker").count() == 1, f"{app}: eerste tik vraagt 'zeker?'")
        pg.evaluate("document.querySelector('#meldLijst .meld-weg.zeker').click()"); pg.wait_for_timeout(150)
        rest = pg.evaluate("SP_MELD.lijst().map(x => x.goed)")
        check(rest == ["melding twee"], f"{app}: na de tweede tik is precies die melding weg", rest)
        check(pg.evaluate("document.getElementById('meldStatus').textContent").strip().endswith("1"), f"{app}: de teller klopt weer")
        check(not pe, f"{app}: geen JavaScript-fouten", pe[:2])
        pg.close()
    br.close()
print("Alles geslaagd." if not fouten else f"{len(fouten)} fout(en).")
sys.exit(1 if fouten else 0)
