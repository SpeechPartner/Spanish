"""Browsertest testversie 17: leestekens bij herkende spraak (zinsoort.js), via de testhaak SP_TI.gehoord.
Gebruik: python3 tests/test-zinsoort-app.py [adres testindeling/index.html]"""
import sys
from playwright.sync_api import sync_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8870/testindeling/index.html"
fouten = []
def check(ok, wat, info=""):
    print(("  ok  " if ok else "  FOUT ") + wat + ("" if ok else "  (" + str(info)[:300] + ")"))
    if not ok: fouten.append(wat)
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(); pe = []
    pg.on("pageerror", lambda e: pe.append(str(e)))
    pg.add_init_script("localStorage.setItem('ti_introKlaar','true');localStorage.setItem('ti_lang',JSON.stringify('nl'));localStorage.setItem('ti_toegevoegd',JSON.stringify('9.9'))")
    pg.goto(URL); pg.wait_for_function("!!(window.SP_TI && SP_TI.gehoord && window.ZINSOORT)", timeout=90000)
    laatste = lambda: pg.evaluate("() => { const c = SP_TI.S().convo; return c.length ? c[c.length - 1].es : null; }")
    pg.evaluate("() => SP_TI.gehoord('dónde está la estación')")
    check(laatste() == "¿Dónde está la estación?", "chat: vraagwoord geeft ¿…?", laatste())
    pg.evaluate("() => SP_TI.gehoord('tienes un perro')")
    check(laatste() == "Tienes un perro.", "chat: zonder toon een mededeling", laatste())
    pg.evaluate("() => SP_TI.gehoord('tienes un perro', null, 'stijgend')")
    check(laatste() == "¿Tienes un perro?", "chat: stijgende toon maakt een vraag", laatste())
    opts = pg.evaluate("() => { const c = SP_TI.S().convo; return (c[c.length - 1].options || []).map(o => o.es); }")
    check(any(o.startswith("Sí") for o in opts), "bij die vraag ja/nee-antwoorden", opts[:4])
    g = pg.evaluate("() => { let r = null; SP_TI.gehoord('ik heb een hond en jij', { zin: 'eigen', onText: t => { r = t; } }); return r; }")
    check(g == "Ik heb een hond. En jij?", "eigen taal: mededeling en wedervraag", g)
    g = pg.evaluate("() => { let r = null; SP_TI.gehoord('tienes un perro', { onText: t => { r = t; } }, 'stijgend'); return r; }")
    check(g == "tienes un perro", "Oefenen (zonder zin): niets veranderd", g)
    h = pg.evaluate("() => JSON.stringify(HELP_GUIDE) + JSON.stringify(SP_TI.gids())")
    check(h.count("Leestekens bij wat de microfoon hoort") >= 2, "hulpteksten noemen de leestekens")
    check(not pe, "geen fouten", pe[:3])
    b.close()
print("\nAlles geslaagd." if not fouten else "\n%d fout(en): %s" % (len(fouten), fouten))
sys.exit(1 if fouten else 0)
