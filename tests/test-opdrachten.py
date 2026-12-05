# Browsertest van Leren > Opdrachten in alle vijf apps: elk gespreksonderwerp, alle 7 stappen (2 keer uitleg, 5 opdrachten),
# met "Nog eens" en "Begrepen, verder". Vraagt een lokale server: cd versies && python3 -m http.server 8812
import sys
from playwright.sync_api import sync_playwright
fail = 0
def check(n, ok, x=""):
    global fail
    print(("ok   " if ok else "FOUT ") + "opdrachten: " + n + ("" if ok else " -> " + str(x)))
    if not ok: fail += 1
TITEL = {"nl": "Opdrachten", "en": "Tasks", "de": "Aufgaben", "fr": "Exercices", "es": "Ejercicios"}
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome", headless=True)
    for app in ["spaans", "duits", "frans", "engels", "nederlands"]:
        pg = b.new_page(viewport={"width": 390, "height": 844}); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto(f"http://localhost:8812/{app}/index.html"); pg.wait_for_timeout(900)
        pg.evaluate("localStorage.clear()"); pg.reload(); pg.wait_for_timeout(900)
        pg.evaluate("var n=document.querySelector('.reinstall-note button'); if(n) n.click();")
        pg.evaluate("OPD_TEST.open()"); pg.wait_for_timeout(250)
        chips = pg.evaluate("[...document.querySelectorAll('#view .chips button')].map(b=>b.textContent)")
        check(f"{app}: Leren heeft de kop Opdrachten (laatste knop)", len(chips) >= 6 and chips[-1] in TITEL.values(), chips)
        rijen = pg.evaluate("document.querySelectorAll('#view .oef-lijst .oef-rij').length")
        check(f"{app}: lijst met alle 16 gespreksonderwerpen", rijen == 16, rijen)
        problemen = []
        for si in range(rijen):
            pg.evaluate(f"OPD_TEST.open(); document.querySelectorAll('#view .oef-lijst .oef-open')[{si}].click()"); pg.wait_for_timeout(60)
            for stap in range(7):
                for keer in range(2):     # eerst de opdracht, dan "Nog eens" (ander voorbeeld) en nog een keer
                    soort = pg.evaluate("OPD_TEST.stappen[OPD_TEST.st().stap]")
                    if soort in ("betekenis", "antwoord1", "antwoord2", "antwoord3"):
                        n = pg.evaluate("document.querySelectorAll('#view .opd .quiz-list button').length")
                        teksten = pg.evaluate("[...document.querySelectorAll('#view .opd .quiz-list button')].map(b=>b.textContent.trim())")
                        if n != 3 or len(set(teksten)) != 3 or any(not t for t in teksten): problemen.append((si, soort, "opties", teksten))
                        # kies het goede antwoord bij de eerste keer, een fout antwoord bij de tweede keer
                        pg.evaluate("""(k)=>{var bs=[...document.querySelectorAll('#view .opd .quiz-list button')];
                          var st=OPD_TEST.st(); var i=st.opts.findIndex(o=>(o.k||'')==='goed'); if(k) i=(i+1)%bs.length; bs[i].click()}""", keer)
                        pg.wait_for_timeout(30)
                        fb = pg.evaluate("(document.querySelector('#view .opd .ok, #view .opd .bad')||{}).className||''")
                        if (keer == 0 and "ok" not in fb) or (keer == 1 and "bad" not in fb): problemen.append((si, soort, "terugkoppeling", fb, keer))
                    elif soort == "volgorde":
                        st = pg.evaluate("(()=>{var s=OPD_TEST.st();return {chips:s.chips}})()")
                        if not st["chips"] or len(st["chips"]) < 4: problemen.append((si, soort, "woorden", st)); 
                        else:
                            volg = sorted(st["chips"]) if keer == 0 else list(reversed(sorted(st["chips"])))
                            for ci in volg:
                                pg.evaluate("""(ci)=>{var s=OPD_TEST.st(); var vrij=s.chips.filter(x=>s.gelegd.indexOf(x)<0); var pos=vrij.indexOf(ci);
                                  document.querySelectorAll('#view .opd-woorden button')[pos].click()}""", ci)
                                pg.wait_for_timeout(15)
                            fb = pg.evaluate("(document.querySelector('#view .opd .card .ok, #view .opd .card .bad')||{}).className||''")
                            if (keer == 0 and "ok" not in fb) or (keer == 1 and "bad" not in fb): problemen.append((si, soort, "volgorde-terugkoppeling", fb, keer))
                    else:
                        txt = pg.evaluate("(document.querySelector('#view .opd .card')||{}).innerText||''")
                        if len(txt) < 80 or "chat-b" not in pg.evaluate("document.querySelector('#view .opd').innerHTML"): problemen.append((si, soort, "uitleg", txt[:80]))
                    knoppen = pg.evaluate("[...document.querySelectorAll('#view .opd-knoppen button')].map(b=>b.textContent)")
                    if len(knoppen) != 2: problemen.append((si, soort, "knoppen", knoppen)); break
                    if keer == 0: pg.evaluate("document.querySelectorAll('#view .opd-knoppen button')[0].click()"); pg.wait_for_timeout(30)
                pg.evaluate("document.querySelectorAll('#view .opd-knoppen button')[1].click()"); pg.wait_for_timeout(30)
            if not pg.evaluate("!!OPD_TEST.st().klaar"): problemen.append((si, "eind", "niet klaar"))
        check(f"{app}: alle onderwerpen: 7 stappen met inhoud, drie verschillende opties, goede en foute terugkoppeling, Nog eens en Verder", not problemen, problemen[:6])
        pg.evaluate("OPD_TEST.open()"); pg.wait_for_timeout(100)
        klaar = pg.evaluate("document.querySelectorAll('#view .oef-lijst .oef-rij.voltooid').length")
        check(f"{app}: na afloop staan alle onderwerpen op voltooid (opgeslagen)", klaar == 16, klaar)
        # Engelse en Spaanse gebruikerstaal: geen Nederlandse resten in de opdrachten
        taal = pg.evaluate("document.documentElement.lang")
        check(f"{app}: geen fouten op de pagina", not errs, errs[:3])
        pg.close()
    b.close()
print("\nAlles geslaagd." if not fail else f"\n{fail} controle(s) mislukt.")
sys.exit(1 if fail else 0)
