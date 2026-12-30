"""Browsertest teamreview (testindeling v24): elke wijziging uit de review, op 390 en 360 px en in vier uitlegtalen.
Gebruik: python3 tests/test-teamreview.py [adres testindeling/index.html]"""
import os, sys, json
from playwright.sync_api import sync_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8870/testindeling/index.html"
LIVE = "github.io" in URL; fouten = []
def check(ok, wat, info=""):
    print(("  ok  " if ok else "  FOUT ") + wat + ("" if ok else "  (" + str(info)[:300] + ")"))
    if not ok: fouten.append(wat)
ZET = "(js) => { const S = SP_TI.S(); new Function('S', js)(S); SP_TI.render(); window.scrollTo(0, 0); }"
with sync_playwright() as p:
    px = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")
    b = p.chromium.launch(channel="chrome", headless=True, proxy={"server": px, "bypass": "localhost,127.0.0.1"} if (px and LIVE) else None, args=["--ignore-certificate-errors"])
    def open_(taal="nl", w=390, extra=""):
        pg = b.new_page(viewport={"width": w, "height": 844}); pg.pe = []; pg.on("pageerror", lambda e: pg.pe.append(str(e)))
        pg.add_init_script("window.SP_TEST_UUR=12; if (!sessionStorage.t) { sessionStorage.t = 1; localStorage.setItem('ti_introKlaar','true'); localStorage.setItem('ti_lang','\"%s\"'); localStorage.setItem('ti_toegevoegd','\"9.9\"'); localStorage.setItem('thuisMeldingGezien','1'); %s }" % (taal, extra))
        pg.goto(URL); pg.wait_for_function("!!window.SP_TI", timeout=60000); pg.wait_for_timeout(5500); return pg
    for w in (390, 360):
        pg = open_(w=w)
        r = pg.evaluate("() => ['#infoBtn','#setBtn','#mbtn','#cbtn'].map(q => { const r = document.querySelector(q).getBoundingClientRect(); return [q, Math.round(r.right), Math.round(r.width), Math.round(r.height)]; })")
        check(all(x[1] <= w for x in r), "%d px: i, ⚙, 🎤 en 📷 helemaal in beeld" % w, r)
        ov = pg.evaluate("() => { const o = []; const h = document.querySelector('.brand h1').getBoundingClientRect(), i = document.querySelector('#infoBtn').getBoundingClientRect(); const rg = document.createRange(); rg.selectNodeContents(document.querySelector('.brand h1')); return [Math.round(rg.getBoundingClientRect().right), Math.round(i.left)]; }")
        check(ov[0] <= ov[1] + 1, "%d px: titel loopt niet onder de i-knop" % w, ov)
        if w == 360: pg.close()
        else: hoofd = pg
    pg = hoofd
    # vertalen met Enter, en Laat groot zien
    pg.evaluate(ZET, "S.tab='zinnen'")
    check(pg.get_attribute("#vtxt", "enterkeyhint") == "go" and not pg.locator("#vbtn").is_visible(), "vertaalveld: Enter-toets, geen knop")
    pg.fill("#vtxt", "hoe laat is het"); pg.press("#vtxt", "Enter"); pg.wait_for_timeout(500)
    check("¿Qué hora es?" in pg.inner_text("#transOut"), "Enter vertaalt", pg.inner_text("#transOut"))
    pg.locator("#transOut .toon-knop").click(); pg.wait_for_timeout(200)
    check(pg.locator("#toonGroot .toon-groot-es").inner_text() == "¿Qué hora es?" and pg.get_attribute("#toonGroot .toon-groot-es", "lang") == "es", "⤢ toont de zin groot, met taalcode")
    fs = pg.evaluate("() => parseFloat(getComputedStyle(document.querySelector('.toon-groot-es')).fontSize)"); check(fs >= 34, "grote letters", fs)
    pg.locator("#toonGroot button", has_text="Draai om").click(); check(pg.locator(".toon-groot-tekst.om").count() == 1, "↻ draait de tekst om")
    pg.keyboard.press("Escape"); check(pg.locator("#toonGroot").count() == 0, "Escape sluit het grote scherm")
    pg.evaluate("() => { document.getElementById('transOut').hidden = true; }")
    for nl, es in (("ik wil graag een kop koffie", "Quiero un café, por favor."), ("ik wil graag een kaartje naar Madrid", "Quiero un billete a Madrid, por favor."), ("kan ik met kaart betalen? mijn tas is gestolen", "¿Puedo pagar con tarjeta?")):
        pg.fill("#vtxt", nl); pg.press("#vtxt", "Enter"); pg.wait_for_timeout(200); u = pg.inner_text("#transOut"); check(es in u and "Let op" not in u, "reiszin: " + nl, u)
    check("Me han robado el bolso." in pg.inner_text("#transOut"), "twee reiszinnen in één keer")
    pg.fill("#vtxt", "de douche werkt niet"); pg.press("#vtxt", "Enter"); pg.wait_for_timeout(200)
    if "Let op" in pg.inner_text("#transOut"):
        pg.locator("#transOut .toon-knop").click(); check("niet gecontroleerd" in pg.inner_text("#toonGroot"), "onzekere vertaling: waarschuwing ook op het grote scherm"); pg.keyboard.press("Escape")
    pg.evaluate("() => { document.getElementById('transOut').hidden = true; }")
    # Gesprek
    pg.evaluate(ZET, "S.tab='gesprek';S.gMode='chat';S.convo=[];S.gOndOpen=true")
    g = pg.evaluate("() => { const k = [...document.querySelectorAll('.gond-knop')].map(b => b.getBoundingClientRect()), c = document.querySelector('.chat-comp').getBoundingClientRect(), t = [...document.querySelectorAll('.deel-tabs .sub-tab')].map(b => Math.round(b.getBoundingClientRect().top)); return { rij: new Set(k.map(r => Math.round(r.top))).size, n: k.length, onder: Math.max(...k.map(r => r.bottom)), comp: c.top, hoog: Math.min(...k.map(r => r.height)), tabs: new Set(t).size, uitleg: document.querySelectorAll('.gsp-uitleg').length }; }")
    check(g["rij"] == 2 and g["n"] == 10 and g["onder"] < g["comp"] and g["hoog"] >= 44, "Gesprek: tien onderwerpen op twee rijen, niet achter de invoerbalk", g)
    check(g["tabs"] == 1, "Praten: Gesprek, Zinnen en Ik loop vast op één rij", g)
    pg.locator(".gond-knop").nth(9).click(); pg.wait_for_timeout(300); check(pg.locator(".gond-paneel .gond-zin").count() > 0, "ook het laatste onderwerp werkt")
    pg.fill("#gIn", "¿Cómo estás?"); pg.press("#gIn", "Enter"); pg.wait_for_timeout(500)
    check(pg.locator(".gsp-uitleg:not(.g-tip)").count() == 0 and pg.locator(".chat-b.partner").count() == 1, "uitlegregel weg zodra het gesprek loopt")
    # Zinnen
    pg.evaluate(ZET, "S.tab='zinnen';S.zFilter=null;S.zinVast=false")
    s = pg.evaluate("() => { const e = document.querySelector('.sit-select'); return { groepen: [...e.querySelectorAll('optgroup')].map(o => [o.label, o.children.length]), n: e.options.length, eerst: document.querySelector('.z-filter .sub-tab').innerText }; }")
    check(s["eerst"] == "Per situatie" and len(s["groepen"]) == 8 and s["n"] == 96 and sum(x[1] for x in s["groepen"]) == 96, "Per situatie eerst; 96 situaties in 8 thema's", s)
    lijst = pg.evaluate("() => [...document.querySelectorAll('.sit-select optgroup')].map(o => o.label + ': ' + [...o.children].map(c => c.textContent).join(' | '))")
    for x in lijst: print("       ", x[:190])
    pg.select_option(".sit-select", "8"); pg.wait_for_timeout(300); check("Winkel" in pg.locator("main h2").first.inner_text() or "9." in pg.inner_text("main"), "kiezen uit een groep opent de juiste situatie")
    pg.locator(".sit-gesprek .ster").first.click(); check(len(json.loads(pg.evaluate("() => localStorage.getItem('ti_mijnZinnen')"))) == 1, "Per situatie: zin bewaren met ☆")
    pg.evaluate(ZET, "S.tab='zinnen';S.zFilter='onderwerp';S.cat='Afronden'")
    t = pg.inner_text("main"); check("Me alegro de haberte visto." in t and "Me alegro de verte." not in t, "Afronden: juiste afscheidszin")
    check(pg.locator("details.uitleg-meer").count() >= 3 and pg.locator("details.uitleg-meer[open]").count() == 0, "uitleg ingeklapt")
    k = pg.locator(".card", has_text="Me alegro de haberte visto."); k.locator("summary").click()
    kt = k.inner_text(); check("Woord voor woord" in kt and "= ?" not in kt and "afscheid" in kt and "Me ha gustado verte." in kt, "uitleg van de nieuwe zin compleet", kt)
    k.locator(".vlag").click(); pg.wait_for_timeout(300); check(pg.locator(".vlag-sheet").count() == 1, "⚑ op de kaart werkt"); pg.locator(".sheet-dicht").click()
    # Leren en Vandaag
    pg.evaluate(ZET, "S.tab='leerpad';S.lpOpen=null"); check(pg.locator("main .tegels .tegel").count() == 9, "Leren: negen tegels bij Los oefenen")
    for naam in ("Kaarten", "Quiz", "Situaties", "Uitspraak", "Voortgang"):
        pg.evaluate(ZET, "S.tab='leerpad';S.lpOpen=null;S.lp='kennismaken'"); pg.locator("main .tegel", has_text=naam).click(); pg.wait_for_timeout(700)
        actief = pg.locator(".deel-btn.active").get_attribute("data-deel"); terug = pg.locator(".terug-hub").first.inner_text()
        pg.locator(".terug-hub").first.click(); pg.wait_for_timeout(700)
        check(actief == "leren" and terug == "← Leren" and pg.locator("main .tegels .tegel").count() == 9, naam + ": hoort bij Leren en gaat terug naar Leren", [actief, terug])
    pg.evaluate(ZET, "S.tab='vandaag'"); check(pg.locator("main .tegels").count() == 0 and pg.locator(".dag-kaart").count() == 1 and pg.locator(".herhaal").count() == 1, "Vandaag: verder, dagdoel, herhalen en reis")
    # Wissen pas bij de tweede tik
    pg.evaluate(ZET, "S.tab='leren';S.lMode='kaarten'"); check(pg.locator("main button", has_text="Reset").count() == 0, "Kaarten: geen resetknop als er niets te wissen is")
    pg.evaluate("() => localStorage.setItem('ti_gekend', JSON.stringify(['¿Qué tal?']))"); pg.evaluate(ZET, "S.tab='leren'")
    rk = pg.locator("main button.stil"); rk.click(); een = pg.evaluate("() => localStorage.getItem('ti_gekend')"); rk.click(); twee = pg.evaluate("() => localStorage.getItem('ti_gekend')")
    check("tal" in een and twee == "[]", "Kaarten: wissen pas bij de tweede tik", [een, twee])
    # Naslag
    pg.evaluate(ZET, "S.tab='naslag'"); check(pg.locator("main .tegel").count() == 4, "Naslag: vier tegels")
    pg.locator("main .tegel", has_text="Regels en grammatica").click(); pg.wait_for_timeout(700)
    r = pg.evaluate("() => [document.querySelectorAll('.vouw').length, document.querySelectorAll('.vouw.dicht').length]"); check(r == [16, 15], "Regels: zestien kaarten, alleen de eerste open", r)
    pg.locator(".vouw-kop").nth(4).click(); check("Madrid está en España." in pg.inner_text("main"), "regel 5 (ser of estar) opent, met de plaatsregel")
    for tab in ("Grammatica", "Patronen", "Regels"):
        pg.locator("main .sub-tab", has_text=tab).click(); pg.wait_for_timeout(300); check(pg.locator("main .sub-tab.active", has_text=tab).count() == 1 and pg.locator(".deel-btn.active").get_attribute("data-deel") == "naslag", "tabje " + tab)
    pg.evaluate(ZET, "S.tab='naslag';S.nsQ=''"); pg.fill(".ns-zoek", "gusta"); pg.wait_for_timeout(500)
    hit = pg.locator('.ns-hit[data-soort="regel"]'); check(hit.count() > 0, "zoeken vindt een regel"); hit.first.click(); pg.wait_for_timeout(1300)
    check(pg.evaluate("() => { const c = document.querySelector('#regel-6'); return c && !c.classList.contains('dicht'); }"), "een gevonden regel staat meteen open")
    # Nood
    pg.locator(".dock-nood").click(); pg.wait_for_timeout(1000)
    n = pg.evaluate("() => { const q = document.querySelector('.nood-boven .nood-nr').getBoundingClientRect(), u = document.querySelector('.nood-uit').getBoundingClientRect(), h = document.querySelector('.pagina-hulp').getBoundingClientRect(); return { nr: document.querySelector('.nood-boven .nood-nr').innerText, onder: q.bottom, keer: [...document.querySelectorAll('.nood-nr')].filter(b => b.innerText === '112').length, vrij: u.right <= h.left + 1, groepen: [...document.querySelectorAll('.nood-kaart:not(.nood-boven) .nood-groep')].map(g => g.className) }; }")
    check(n["nr"] == "112" and n["onder"] < 300 and n["keer"] == 1 and n["vrij"] and len(n["groepen"]) == 2, "Nood: 112 meteen in beeld, één keer; terugknop vrij van ?", n)
    pg.locator(".nood-boven .nood-nr").click(); check(pg.locator(".nood-vraag").count() == 1, "112 vraagt eerst om bevestiging"); check(not pg.pe, "geen fouten", pg.pe[:3]); pg.close()
    pg = open_(extra="localStorage.setItem('ti_reisBestemming', '\"mx\"');"); pg.locator(".dock-nood").click(); pg.wait_for_timeout(1000)
    n = pg.evaluate("() => [document.querySelector('.nood-boven .nood-nr').innerText, document.querySelectorAll('.nood-reisnoot').length, document.querySelector('.nood-boven').innerText]")
    check(n[0] == "911" and n[1] == 1 and "Mexico" in n[2], "Nood met reisland Mexico: 911 bovenaan, met de reisregel", n); pg.close()
    # andere talen: geen Nederlandse resten in wat nieuw is, en tabjes passen op één rij
    WACHT = {"en": ("By situation", "Quick practice", "Rules and grammar", "Translate to Spanish"), "de": ("Nach Situation", "Einzeln üben", "Regeln und Grammatik", "Ins Spanische"), "fr": ("Par situation", "Exercices rapides", "Règles et grammaire", "Traduire en espagnol")}
    for taal, (a, c, d, e) in WACHT.items():
        pg = open_(taal, 360)
        pg.evaluate(ZET, "S.tab='zinnen';S.zFilter=null"); r = [a in pg.inner_text("main"), pg.get_attribute("#vtxt", "placeholder") == e]
        br = pg.evaluate("() => { const t = [...document.querySelectorAll('.deel-tabs .sub-tab')]; return [new Set(t.map(b => Math.round(b.getBoundingClientRect().top))).size, Math.max(...t.map(b => b.getBoundingClientRect().right)), t.some(b => b.scrollWidth > b.clientWidth + 1)]; }")
        pg.evaluate(ZET, "S.tab='leerpad';S.lpOpen=null"); r.append(c in pg.inner_text("main")); pg.evaluate(ZET, "S.tab='naslag'"); r.append(d in pg.inner_text("main"))
        check(all(r) and not pg.pe, taal + ": nieuwe teksten vertaald, geen fouten", [r, pg.pe[:2]]); check(br[0] == 1 and br[1] <= 360 and not br[2], taal + ": tabjes van Praten passen op 360 px", br); pg.close()
    pg = open_(w=1280); pg.set_viewport_size({"width": 1280, "height": 800}); pg.evaluate(ZET, "S.tab='zinnen';S.zFilter='onderwerp'"); pg.wait_for_timeout(300)
    check(pg.evaluate("() => { const r = document.querySelector('.cat-chips'); return r.scrollWidth <= r.clientWidth + 1; }"), "breed scherm: alle categorieën zichtbaar"); pg.close(); b.close()
print("\nAlles geslaagd." if not fouten else "\n%d fout(en): %s" % (len(fouten), fouten)); sys.exit(1 if fouten else 0)
