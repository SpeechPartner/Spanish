"""Browsertest Samen vertalen (testindeling v26): eigen vertaler en vertaalmodel vergelijken, in Vertalen, chat en tolkmodus.
Zonder download verandert er niets. Het model zelf wordt echt gebruikt (map vertaaltest, ongeveer 90 MB).
Gebruik: python3 tests/test-samen.py [adres testindeling/index.html]"""
import os, sys
from playwright.sync_api import sync_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8870/testindeling/index.html"
LIVE = "github.io" in URL; fouten = []
def check(ok, wat, info=""):
    print(("  ok  " if ok else "  FOUT ") + wat + ("" if ok else "  (" + str(info)[:500] + ")"))
    if not ok: fouten.append(wat)
ZET = "(js) => { const S = SP_TI.S(); new Function('S', js)(S); SP_TI.render(); }"
with sync_playwright() as p:
    px = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")
    b = p.chromium.launch(channel="chrome", headless=True, proxy={"server": px, "bypass": "localhost,127.0.0.1"} if (px and LIVE) else None, args=["--ignore-certificate-errors"])
    pg = b.new_page(viewport={"width": 390, "height": 844}); pe = []; pg.on("pageerror", lambda e: pe.append(str(e)))
    basis = "" if LIVE else "window.BERG_BASIS='http://127.0.0.1:8870/spanish/vertaaltest/';"
    pg.add_init_script(basis + "window.SP_TEST_UUR=12;window.gezegd=[];if(!sessionStorage.t){sessionStorage.t=1;localStorage.setItem('ti_introKlaar','true');localStorage.setItem('ti_lang','\"nl\"');localStorage.setItem('ti_toegevoegd','\"9.9\"');localStorage.setItem('thuisMeldingGezien','1')}")
    pg.goto(URL); pg.wait_for_function("!!window.SP_TI", timeout=60000); pg.wait_for_timeout(5500)
    def vertaal(z):
        pg.fill("#vtxt", z); pg.press("#vtxt", "Enter")
        pg.wait_for_timeout(150); pg.wait_for_function("() => { const o = document.getElementById('transOut'); return !o.querySelector('.samen-bezig') && !/wordt gemaakt/.test(o.innerText); }", timeout=30000); pg.wait_for_timeout(1200); return pg.inner_text("#transOut")
    pg.evaluate(ZET, "S.tab='zinnen'"); t = vertaal("mijn vriend zoekt werk in een hotel")
    check(pg.locator("[data-samen]").count() == 0, "zonder download: geen vergelijking, app werkt als voorheen", t)
    pg.evaluate("async () => { BERG.zet('nl','es'); await BERG.download(); }"); pg.wait_for_function("() => BERG.staat().status === 'klaar'", timeout=240000)
    t = vertaal("mijn vriend zoekt werk in een hotel"); check(pg.locator("[data-samen=eens]").count() == 1 and "Twee vertalers" in t, "na download: vergelijkt, en ze zijn het eens", t)
    t = vertaal("de thee is te heet"); check(pg.locator("[data-samen=zelfde]").count() == 1 and pg.locator("#transOut .zin-blok > .es").inner_text().startswith("El té está"), "es/está: meteen de goede vorm", t)
    t = vertaal("ik begrijp het niet"); check(pg.locator("[data-samen]").count() == 0, "vaste zin wordt niet vergeleken", t)
    t = vertaal("kunnen we de bedden verschuiven?"); check("Terugvertaald" in t or pg.locator("[data-samen]").count(), "zin zonder eigen vertaling: model met terugvertaling", t)
    t = vertaal("waar kan ik een cursus koken volgen?"); print("     ", t.replace("\n", " | ")[:300])
    # verzonnen woorden (js/spaans-woorden.js)
    t = vertaal("De marsepein speelt gitaar."); check( "ken ik niet" in t and pg.locator("#transOut .vreemd").count() == 1, "verzonnen woord van het model: waarschuwing met het woord erbij", t); pg.screenshot(path="/tmp/samen_vreemd.png")
    t = vertaal("mijn vriend woont in utrecht en werkt in een hotel"); check(pg.locator("#transOut .vreemd").count() == 0, "plaatsnaam zonder hoofdletter: geen waarschuwing", t)
    t = vertaal("de marsepein speelt gitaar"); check("Marzipan" not in t or "ken ik niet" in t, "onvertaald woord met hoofdletter: waarschuwing", t)
    k = pg.evaluate("() => SAMEN.kies({bron:'de wasbak is verstopt',eigen:'El lavabo está atascado.',model:'El lavabo está obtado',terugEigen:'De wastafel zit vast.',terugModel:'De wasbak is verstopt',woorden:s=>s.toLowerCase().split(/[ .]+/),vreemdEigen:[],vreemdModel:['obtado']})"); check(k["eerst"] == "eigen", "bestaat een woord niet, dan komt de andere vertaling bovenaan", k)
    # verschil: eerste keus, terugvertaling, andere mogelijkheid en knoppen op de gekozen zin
    zin = "de muren zijn vochtig en de vloer is nat"
    gev = None
    for z in ("wat lees je?", "mijn zoon heeft keelpijn", "neem je regenjas mee", zin):
        t = vertaal(z)
        if pg.locator("[data-samen=verschil]").count(): gev = z; break
    check(gev, "er is een zin waarbij ze verschillen", t)
    if gev:
        es = pg.locator("#transOut .zin-blok > .es").inner_text(); print("     ", gev, "=>", t.replace("\n", " | ")[:260])
        check(t.count("Terugvertaald") == 2 and "niet eens" in t, "verschil: beide met terugvertaling en uitleg", t)
        pg.locator("#transOut > div > .row .toon-knop").click(); check(pg.locator(".toon-groot-es").inner_text() == es and "niet gecontroleerd" in pg.inner_text("#toonGroot"), "⤢ toont de eerste keus, met waarschuwing"); pg.keyboard.press("Escape")
    t = vertaal("de thee is te heet. ik begrijp het niet"); check(pg.locator("#transOut .zin-blok").count() == 2 and pg.locator("#transOut [data-samen]").count() == 1, "twee zinnen: alleen de onzekere wordt vergeleken", t)
    # snel achter elkaar: alleen de laatste zin telt
    pg.fill("#vtxt", "mijn oom repareert oude fietsen"); pg.press("#vtxt", "Enter"); t = vertaal("mijn tante bakt lekkere koekjes"); pg.wait_for_timeout(1500)
    check("fiets" not in pg.inner_text("#transOut").lower(), "snel een nieuwe zin: de oude komt er niet meer doorheen", pg.inner_text("#transOut"))
    pg.evaluate("() => { document.getElementById('transOut').hidden = true; }")
    # chat
    pg.evaluate(ZET, "S.tab='gesprek';S.gMode='chat';S.convo=[];S.gWie='ik'")
    pg.locator("button", has_text="Ik zeg").click()
    for z in ("mijn zoon heeft keelpijn", "kunnen we de bedden verschuiven?"):
        n = pg.locator(".chat-b.me").count(); pg.fill("#gIn", z); pg.press("#gIn", "Enter"); pg.wait_for_timeout(100)
        pg.wait_for_function("() => { const c = SP_TI.S().convo; return c.length && !c[c.length-1].wacht; }", timeout=30000); pg.wait_for_timeout(200)
        t = pg.locator(".chat-b.me").last.inner_text(); check(pg.locator(".chat-b.me").count() == n + 1 and "Terugvertaald" in t and "…" not in t.split("\n")[0], "chat: " + z, t)
    # tolk
    pg.evaluate(ZET, "S.gMode='tolk';S.tolk=[]"); 
    pg.fill("input[placeholder='Of typ een zin'], textarea[placeholder='Of typ een zin']", "mijn zoon heeft keelpijn"); pg.locator("button", has_text="Verstuur als ik").click()
    pg.wait_for_function("() => { const t = SP_TI.S().tolk; return t.length && !t[t.length-1].wacht; }", timeout=30000); pg.wait_for_timeout(300)
    t = pg.locator(".tolk-r.ik").last.inner_text(); check("Terugvertaald" in t and "Of:" in t, "tolkmodus: beide mogelijkheden", t)
    pg.screenshot(path="/tmp/samen_tolk.png")
    pg.evaluate(ZET, "S.tab='zinnen'"); vertaal("mijn zoon heeft keelpijn"); pg.screenshot(path="/tmp/samen_vertaal.png")
    check(not pe, "geen fouten", pe[:3]); b.close()
print("\nAlles geslaagd." if not fouten else "\n%d fout(en): %s" % (len(fouten), fouten)); sys.exit(1 if fouten else 0)
