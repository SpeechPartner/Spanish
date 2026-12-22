"""Woordcontrole (js/spaans-woorden.js): verzonnen woorden herkennen, goede woorden met rust laten. Draait in de testversie.
Gebruik: python3 tests/test-spaans-woorden.py [adres testindeling/index.html]"""
import sys
from playwright.sync_api import sync_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8870/testindeling/index.html"
NEP = "neré obtado altmido equivoy alquibo apetiste mazanca calcavos mañadiente ocuto previso desoplo lleí encaba brinado mesillo sorbeta".split()
GOED = "abejas hormigas correcta alérgica envolverlo llegará llamaré recibiré tomaremos mudaré cortara pinchado atascado pedazo parche tendré vendría dígame siéntese sentarnos devolvérmelo haberte estuviera pudiese hiciéramos busqué pagué empecé cojo recojo conozco conduzca duermen pidió sintió jugamos veces luces peces rapidísimo cafecito poquito tranquilamente habitaciones autobuses melocotón sujetador veintiocho quinientos construyó leyendo oímos haríamos irán digas pongamos salgan traigo hayamos preocupes".split()
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome", headless=True, args=["--ignore-certificate-errors"]); pg = b.new_page(); pg.goto(URL); pg.wait_for_function("!!window.ES_WOORDEN && !!window.SP_TI", timeout=60000); pg.wait_for_timeout(1500)
    k = lambda L: pg.evaluate("(a) => a.map(w => ES_WOORDEN.kent(w))", L)
    f = [w for w, x in zip(NEP, k(NEP)) if x] + [w for w, x in zip(GOED, k(GOED)) if not x]
    z = pg.evaluate("""() => { const o = [], S = x => { if (x && typeof x === 'object') for (const q in x) if (q === 'es' && typeof x[q] === 'string') { const u = ES_WOORDEN.onbekend(x[q], ''); if (u.length && !/@/.test(x[q])) o.push(u.join(' ') + ' | ' + x[q]); } else S(x[q]); }; S(SITUATIES); return o; }""")
    n = pg.evaluate("() => [ES_WOORDEN.onbekend('Vivo en Utrecht, cerca del Lidl.', 'ik woon in Utrecht'), ES_WOORDEN.onbekend('Voy a utrecht', 'ik ga naar utrecht'), ES_WOORDEN.onbekend('Necesito un fietspomp', 'ik zoek een fietspomp', () => true)]")
    if n != [[], [], ["fietspomp"]]: f.append(str(n))
    for x in f + z[:10]: print("  FOUT", x)
    print("Alles geslaagd." if not f and not z else "%d fout" % (len(f) + len(z))); b.close(); sys.exit(1 if f or z else 0)
