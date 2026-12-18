"""Browsertest testversie 11: woorden van menukaarten, bonnen, etiketten en borden in de vertaallijsten (Foto vertalen).
Per foutsoort een controle:
- elk woord en elke uitdrukking uit werk/fotowoorden/woorden-foto.txt wordt vertaald in nl, en, de en fr;
- de regels van de nagemaakte foto's (tests/ocr/nagemaakt.json) krijgen in alle vier talen een vertaling zonder "?";
- losse tekens achter een woord (barra′), afgebroken woorden (perso- nal) en aan elkaar geplakte woorden (conpatatas)
  worden hersteld, en gewone woorden (girasol, contener, seguirá) blijven heel;
- getallen, tijden en bedragen blijven staan; vaste uitdrukkingen gaan voor (aceite de oliva = olijfolie);
- menukaart- en bonwoorden (Segundos, Cambio) krijgen de betekenis op de kaart, maar de gewone vertaling blijft
  (segundos = seconden in de rest van de app).
Gebruik: python3 tests/test-fotowoorden.py [adres testindeling/index.html] [woorden-foto.txt] [nagemaakt.json]"""
import os, sys, json
from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8870/testindeling/index.html"
TXT = sys.argv[2] if len(sys.argv) > 2 else "/home/claude/werk/fotowoorden/woorden-foto.txt"
WAAR = json.load(open(sys.argv[3] if len(sys.argv) > 3 else "/home/claude/werk/ocr/nagemaakt.json", encoding="utf8"))
fouten = []
def check(ok, wat, info=""):
    print(("  ok  " if ok else "  FOUT ") + wat + ("" if ok else "  (" + str(info)[:400] + ")"))
    if not ok: fouten.append(wat)

rijen = [r.strip().split("|") for r in open(TXT, encoding="utf8") if r.strip() and not r.startswith("#")]
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page()
    log = []; pg.on("pageerror", lambda e: log.append(str(e)))
    pg.add_init_script("localStorage.setItem('ti_introKlaar','true');localStorage.setItem('ti_lang',JSON.stringify('nl'));localStorage.setItem('ti_toegevoegd',JSON.stringify('9.9'))")
    pg.goto(URL); pg.wait_for_function("!!(window.SP_TI && SP_TI.camVertaal)", timeout=90000)
    cv = lambda z, l="nl": pg.evaluate("([z, l]) => { SP_TI.taal(l); return SP_TI.camVertaal(SP_TI.camCorr(z)); }", [z, l])
    corr = lambda z: pg.evaluate("z => SP_TI.camCorr(z)", z)

    # 1. alle woorden en uitdrukkingen uit de lijst
    for i, l in enumerate(["nl", "en", "de", "fr"]):
        mis = [r[0] for r in rijen if cv(r[0].lstrip("~"), l) != r[i + 1] and "?" in cv(r[0].lstrip("~"), l)]
        check(not mis, "%s: alle %d woorden en uitdrukkingen van de foto's vertaald" % (l, len(rijen)), mis)
    # 2. regels van de nagemaakte foto's
    regels = [x for v in WAAR.values() for x in v]
    for l in ["nl", "en", "de", "fr"]:
        mis = [(z, cv(z, l)) for z in regels if "?" in cv(z, l)]
        check(not mis, "%s: alle %d regels van de nagemaakte foto's zonder '?'" % (l, len(regels)), mis)
    # 3. leesfouten herstellen
    for voor, na in [("Pan de barra′ 0,90", "Pan de barra 0,90"), ("Efectivo′ 20,00", "Efectivo 20,00"),
                     ("documento de identidad perso- nal", "documento de identidad personal"),
                     ("la cédula personal se- guirá siendo", "la cédula personal seguirá siendo"),
                     ("Polloasado conpatatas 12,00 €", "Pollo asado con patatas 12,00 €"),
                     ("aceite de girasol, salylevadura.", "aceite de girasol, sal y levadura."),
                     ("Pan, bebiday postre incluidos", "Pan, bebida y postre incluidos"),
                     ("Sopa depescado 7,00€", "Sopa de pescado 7,00€"), ("JAMONCONMELÓN", "JAMÓN CON MELÓN"),
                     ("Menú Espauol", "Menú Español"), ("albondigas", "albóndigas")]:
        check(corr(voor) == na, "herstel: %s -> %s" % (voor, na), corr(voor))
    heel = ["girasol", "contener", "solomillo", "seguirá", "conservar", "preferentemente", "Tremblay", "sobremesa", "Be- und Entladen"]
    check(all(corr(w) == w for w in heel), "gewone woorden blijven heel", [(w, corr(w)) for w in heel if corr(w) != w])
    # 4. getallen, uitdrukkingen, kaartwoorden
    check(cv("DE 8:00 A 14:00") == "van · 8:00 · naar · 14:00", "tijden blijven staan", cv("DE 8:00 A 14:00"))
    check(cv("Fecha 18/12/2026") == "datum · 18/12/2026", "datum blijft staan", cv("Fecha 18/12/2026"))
    check(cv("Aceite de oliva 6,95") == "olijfolie · 6,95", "uitdrukking gaat voor (olijfolie)", cv("Aceite de oliva 6,95"))
    check(cv("Gracias por su visita", "en") == "thank you for your visit", "uitdrukking van 4 woorden", cv("Gracias por su visita", "en"))
    check(cv("Segundos") == "hoofdgerechten" and cv("Cambio 8,70") == "wisselgeld · 8,70", "kaart- en bonwoorden", [cv("Segundos"), cv("Cambio 8,70")])
    gewoon = pg.evaluate("() => [REVS.nl.segundos, REVS.nl.cambio, REVS.nl.total]")
    check(gewoon == ["seconden", "verandering", "totale"], "gewone vertaling blijft (segundos = seconden)", gewoon)
    check(pg.evaluate("() => typeof PHRASES_ES.nl['consumir preferentemente antes de'] === 'undefined' && !!FOTO_FRASEN.nl['consumir preferentemente antes de']"),
          "~-uitdrukkingen alleen voor Foto vertalen")
    pg.evaluate("() => SP_TI.taal('nl')")
    check(not log, "geen fouten in de console", log)
    b.close()
print("\nAlles geslaagd." if not fouten else "\n%d fout(en): %s" % (len(fouten), fouten))
sys.exit(1 if fouten else 0)
