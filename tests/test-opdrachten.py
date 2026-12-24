# Browsertest van Leren > Opdrachten in alle vijf apps: elk gespreksonderwerp, alle 13 stappen (4 keer uitleg, 9 opdrachten; 5.3: met fouten; 5.4: eerst de nieuwe woorden),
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
    b = p.chromium.launch(channel="chrome", headless=True, args=["--disable-3d-apis"])
    for app in (sys.argv[1].split(",") if len(sys.argv) > 1 else ["testindeling"]):   # bijv. spaans,duits
        pg = b.new_page(viewport={"width": 390, "height": 844}); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto(f"http://127.0.0.1:8870/{app}/index.html"); pg.wait_for_timeout(12000)
        pg.evaluate("localStorage.clear()"); pg.reload(); pg.wait_for_timeout(900)
        pg.evaluate("var n=document.querySelector('.reinstall-note button'); if(n) n.click();")
        pg.evaluate("OPD_TEST.open()"); pg.wait_for_timeout(250)
        # 6.0: opdrachten horen bij Leren (leerpad); geen rij Leren-knoppen, wel een knop terug naar het onderwerp
        chips = pg.evaluate("[...document.querySelectorAll('#view .chips > .btn')].map(b=>b.textContent).filter(t => /Kaarten|Quiz|Grammatica|Cards|Karten|Cartes/.test(t))")
        actief = pg.evaluate("(document.querySelector('#nav .active') || {dataset: {}}).dataset.deel")
        check(f"{app}: opdrachten horen bij Leren, zonder Kaarten/Quiz-knoppen", not chips and actief == "leren", [chips, actief])
        rijen = pg.evaluate("document.querySelectorAll('#view .oef-lijst .oef-rij').length")
        check(f"{app}: lijst met alle 16 gespreksonderwerpen", rijen == 16, rijen)
        problemen = []
        for si in range(rijen):
            pg.evaluate(f"OPD_TEST.open(); document.querySelectorAll('#view .oef-lijst .oef-open')[{si}].click()"); pg.wait_for_timeout(60)
            nst = pg.evaluate("OPD_TEST.stappen.length")
            for stap in range(nst):
                for keer in range(2):     # eerst de opdracht, dan "Nog eens" (ander voorbeeld) en nog een keer
                    soort = pg.evaluate("OPD_TEST.stappen[OPD_TEST.st().stap]")
                    if soort == "uitleg0":
                        # 5.4: de nieuwe woorden van het gesprek, elk met vertaling, 🔊 en een voorbeeldzin uit het gesprek
                        w = pg.evaluate("[...document.querySelectorAll('#view .opd .wv-rij')].map(r=>({w:(r.querySelector('.wv-woord')||{}).textContent||'', vb:!!r.querySelector('mark.wv-mark'), sp:r.querySelectorAll('button').length}))")
                        if len(w) != 5 or any(not x["w"] or not x["vb"] or x["sp"] < 2 for x in w): problemen.append((si, soort, "woorden", w))
                    elif soort in ("betekenis", "antwoord1", "antwoord2", "antwoord3", "woordinvul"):
                        n = pg.evaluate("document.querySelectorAll('#view .opd .quiz-list button').length")
                        teksten = pg.evaluate("[...document.querySelectorAll('#view .opd .quiz-list button')].map(b=>b.textContent.trim())")
                        if n != 3 or len(set(teksten)) != 3 or any(not t for t in teksten): problemen.append((si, soort, "opties", teksten))
                        # kies het goede antwoord bij de eerste keer, een fout antwoord bij de tweede keer
                        pg.evaluate("""(k)=>{var bs=[...document.querySelectorAll('#view .opd .quiz-list button')];
                          var st=OPD_TEST.st(); var i=st.opts.findIndex(o=>(o.k||'')==='goed'); if(k) i=st.opts.findIndex(o=>o.k==='fout'); bs[i].click()}""", keer)
                        pg.wait_for_timeout(30)
                        fb = pg.evaluate("(document.querySelector('#view .opd .card:not(.opd-meld) .ok, #view .opd .card:not(.opd-meld) .bad')||{}).className||''")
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
                            fb = pg.evaluate("(document.querySelector('#view .opd .card:not(.opd-meld) .ok, #view .opd .card:not(.opd-meld) .bad')||{}).className||''")
                            if (keer == 0 and "ok" not in fb) or (keer == 1 and "bad" not in fb): problemen.append((si, soort, "volgorde-terugkoppeling", fb, keer))
                    elif soort == "zelf":
                        # 24-12: drie zinnen; eerst iets anders typen (nog niet), dan de voorbeeldzin (goed)
                        aantal = 0
                        while True:
                            uitk = []
                            for poging in range(2):
                                if poging: doel = pg.evaluate("document.querySelector('#view .zelf-doel').textContent"); pg.evaluate("document.querySelector('#view .zelf-opnieuw').click()")
                                pg.evaluate("(t)=>{var i=document.querySelector('#view .zelf-vorm input');i.value=t;i.dispatchEvent(new Event('input'));document.querySelector('#view .zelf-klaar').click()}", doel if poging else "xyz"); pg.wait_for_timeout(30)
                                uitk.append(pg.evaluate("(document.querySelector('#view .zelf .card .ok, #view .zelf .card .bad')||{}).className||''"))
                            aantal += 1
                            if uitk != ["bad", "ok"]: problemen.append((si, soort, "oordeel", uitk, doel))
                            if not pg.evaluate("!!document.querySelector('#view .zelf-volgende')"): break
                            pg.evaluate("document.querySelector('#view .zelf-volgende').click()"); pg.wait_for_timeout(30)
                        if aantal != 3: problemen.append((si, soort, "aantal zinnen", aantal))
                    elif soort in ("foutzoek1", "foutzoek2"):
                        teksten = pg.evaluate("[...document.querySelectorAll('#view .opd .quiz-list button')].map(b=>b.textContent.trim())")
                        if len(teksten) != 2 or len(set(teksten)) != 2: problemen.append((si, soort, "twee verschillende antwoorden", teksten))
                        else:
                            pg.evaluate("""(k)=>{var bs=[...document.querySelectorAll('#view .opd .quiz-list button')];
                              var st=OPD_TEST.st(); var i=st.opts.findIndex(o=>o.k==='goed'); if(k) i=1-i; bs[i].click()}""", keer)
                            pg.wait_for_timeout(30)
                            fb = pg.evaluate("(document.querySelector('#view .opd .card:not(.opd-meld) .ok, #view .opd .card:not(.opd-meld) .bad')||{}).className||''")
                            if (keer == 0 and "ok" not in fb) or (keer == 1 and "bad" not in fb): problemen.append((si, soort, "terugkoppeling", fb, keer))
                            if not pg.evaluate("!!document.querySelector('#view .opd .oef-fout-kop') && !!document.querySelector('#view .opd-naar-oef button')"): problemen.append((si, soort, "soort/moeilijkheid of knop naar Oefenen ontbreekt"))
                    elif soort == "verbeter":
                        plek = pg.evaluate("OPD_TEST.plekNu()")
                        n = pg.evaluate("document.querySelectorAll('#view .opd-verbeter button').length")
                        if not plek or n < 2: problemen.append((si, soort, "woorden", plek, n))
                        else:
                            i = plek[0] if keer == 0 else (0 if plek[0] > 0 else n - 1)
                            if keer == 1 and plek[0] <= i <= plek[1]: i = -1
                            if i >= 0:
                                pg.evaluate("(i)=>document.querySelectorAll('#view .opd-verbeter button')[i].click()", i); pg.wait_for_timeout(30)
                                fb = pg.evaluate("(document.querySelector('#view .opd .card:not(.opd-meld) .ok, #view .opd .card:not(.opd-meld) .bad')||{}).className||''")
                                if (keer == 0 and "ok" not in fb) or (keer == 1 and "bad" not in fb): problemen.append((si, soort, "terugkoppeling", fb, keer, plek))
                            else:
                                pg.evaluate("document.querySelectorAll('#view .opd-verbeter button')[0].click()"); pg.wait_for_timeout(30)
                    elif soort == "fouten":
                        nf = pg.evaluate("document.querySelectorAll('#view .opd .opd-fout').length")
                        heeft = pg.evaluate("OEFEN.fouten(OEFEN.scene(OPD_TEST.st().scene)).some(x=>x.echt.soort!=='mis')")
                        if heeft and nf < 1: problemen.append((si, soort, "geen voorbeelden"))
                        gr = pg.evaluate("[...document.querySelectorAll('#view .opd .opd-fout .oef-fout-kop')].map(e=>+(e.textContent.match(/(\\d)\\/5/)||[0,0])[1])")
                        if any(gr[k] > gr[k + 1] for k in range(len(gr) - 1)): problemen.append((si, soort, "niet van opvallend naar verstopt", gr))
                        if not pg.evaluate("!!document.querySelector('#view .opd-naar-oef button')"): problemen.append((si, soort, "knop naar Oefenen ontbreekt"))
                    else:
                        txt = pg.evaluate("(document.querySelector('#view .opd .card:not(.opd-meld)')||{}).innerText||''")
                        if len(txt) < 80 or "chat-b" not in pg.evaluate("document.querySelector('#view .opd').innerHTML"): problemen.append((si, soort, "uitleg", txt[:80]))
                    # ronde 1 (24-12): Woorden en Woordvolgorde hebben meer vragen; hier de overige vragen fout afmaken
                    while pg.evaluate("!!document.querySelector('#view .opd-volgende')"):
                        pg.evaluate("document.querySelector('#view .opd-volgende').click()"); pg.wait_for_timeout(20)
                        if soort == "volgorde":
                            while pg.evaluate("!!document.querySelector('#view .opd-woorden button')"): pg.evaluate("document.querySelector('#view .opd-woorden button').click()")
                        else: pg.evaluate("document.querySelector('#view .opd .quiz-list button').click()")
                        pg.wait_for_timeout(20)
                    knoppen = pg.evaluate("[...document.querySelectorAll('#view .opd-knoppen button')].map(b=>b.textContent)")
                    if len(knoppen) != (1 if soort == "uitleg0" else 2): problemen.append((si, soort, "knoppen", knoppen)); break
                    if soort == "uitleg0": break
                    if keer == 0: pg.evaluate("document.querySelectorAll('#view .opd-knoppen button')[0].click()"); pg.wait_for_timeout(30)
                pg.evaluate("[...document.querySelectorAll('#view .opd-knoppen button')].pop().click()"); pg.wait_for_timeout(30)
            if not pg.evaluate("!!OPD_TEST.st().klaar"): problemen.append((si, "eind", "niet klaar"))
        check(f"{app}: alle onderwerpen: 14 stappen met inhoud, juiste opties, goede en foute terugkoppeling, fouten van opvallend naar verstopt, Nog eens en Verder", not problemen, problemen[:6])
        pg.evaluate("OPD_TEST.open()"); pg.wait_for_timeout(100)
        klaar = pg.evaluate("Object.keys(localStorage).filter(k=>/_opdr$/.test(k)).flatMap(k=>Object.values(JSON.parse(localStorage[k]))).filter(r=>r.stap===14&&r.s).length")
        check(f"{app}: na afloop zijn alle onderwerpen met hun resultaten opgeslagen", klaar == 16, klaar)
        # Engelse en Spaanse gebruikerstaal: geen Nederlandse resten in de opdrachten
        taal = pg.evaluate("document.documentElement.lang")
        oud = pg.evaluate("""(()=>{var k=Object.keys(localStorage).find(x=>/opdr$/.test(x)); var pf=k?k.slice(0,-4):'gg_';
          localStorage.setItem(pf+'opdr', JSON.stringify({kennismaken:{stap:5,klaar:false},cafe:{stap:7,klaar:true}})); OPD_TEST.open();
          var r=JSON.parse(localStorage.getItem(pf+'opdr')); return r;})()""")
        check(f"{app}: oude voortgang (7 stappen) wordt omgezet: verder dan stap 5 begint bij de foutstappen, voltooid blijft voltooid",
              oud.get("kennismaken", {}).get("stap") == 7 and oud.get("kennismaken", {}).get("v") == 3 and oud.get("cafe", {}).get("klaar") is True, oud)
        oud2 = pg.evaluate("""(()=>{var k=Object.keys(localStorage).find(x=>/opdr$/.test(x)); var pf=k?k.slice(0,-4):'gg_';
          localStorage.setItem(pf+'opdr', JSON.stringify({kennismaken:{stap:3,klaar:false,v:2},cafe:{stap:11,klaar:true,v:2}})); OPD_TEST.open();
          return JSON.parse(localStorage.getItem(pf+'opdr'));})()""")
        check(f"{app}: voortgang van 5.3 (11 stappen) schuift twee stappen op (de nieuwe woordstappen staan vooraan)",
              oud2.get("kennismaken", {}).get("stap") == 5 and oud2.get("kennismaken", {}).get("v") == 3 and oud2.get("cafe", {}).get("klaar") is True, oud2)
        check(f"{app}: geen fouten op de pagina", not errs, errs[:3])
        pg.close()
    b.close()
print("\nAlles geslaagd." if not fail else f"\n{fail} controle(s) mislukt.")
sys.exit(1 if fail else 0)
