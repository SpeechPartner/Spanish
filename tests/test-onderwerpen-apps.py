"""Browsertest gespreksonderwerpen (versie 6.5) in alle vijf apps, via de knoppen.
Chat: strook met 9 onderwerpen rechts; een tik geeft 3 zinnen (vraag, over jou, doorvraag) in de taal van de app met
vertaling; na het antwoord van de ander staat bovenaan een reactie met de volgende vraag van hetzelfde onderwerp;
u-vorm als de ander die gebruikt; geen afscheid te vroeg en altijd een vraag erbij. Tolkmodus: strook, zin kiezen,
na het antwoord van de ander "Praat verder". Ook: Spaanse gebruikerstaal in de Duitse app, hulptekst, geen fouten.
Gebruik: python3 tests/test-onderwerpen-apps.py [basisadres] [apps]   (live: https://speechpartner.github.io/)"""
import os, sys, re
from playwright.sync_api import sync_playwright

BASIS = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8870/"
LIVE = "github.io" in BASIS
APPS = {  # map, opslag, gebruikerstaal, antwoord, volgende vraag (je-vorm), formele groet, eerste vraag (u-vorm), afscheid
    "spanish": ("Spanish", "gg_", "nl", "Sí, vivo en el centro.", "¿Hace mucho que vives aquí?", "Qué bueno verle.", "¿Vive usted por aquí?", r"adi[oó]s|hasta luego|nos vemos"),
    "german": ("German", "spde_", "nl", "Ja, ich wohne im Zentrum.", "Wohnst du schon lange hier?", "Schön, Sie zu sehen.", "Wohnen Sie hier in der Nähe?", r"tsch[üu]ss|auf wiedersehen|bis bald|bis später"),
    "french": ("French", "spfr_", "nl", "Oui, j'habite dans le centre.", "Tu habites ici depuis longtemps ?", "Ravi de vous voir.", "Vous habitez dans le coin ?", r"au revoir|à bientôt|à plus"),
    "english": ("English", "spen_", "nl", "Yes, I live in the centre.", "Have you lived here long?", "Nice to see you.", "Do you live around here?", r"goodbye|bye|see you"),
    "dutch": ("Dutch", "spnl_", "en", "Ja, ik woon in het centrum.", "Woon je hier al lang?", "Fijn u te zien.", "Woont u hier in de buurt?", r"tot ziens|doei|tot straks"),
}
TAALGIDS = {'spanish': ('¿Qué te gusta hacer en tu tiempo libre?', 'Me gusta mucho hacer senderismo en la naturaleza y hacer fotografías.'), 'german': ('Was machst du gerne in deiner Freizeit?', 'Ich wandere sehr gerne in der Natur und fotografiere.'), 'french': ("Qu'aimes-tu faire pendant ton temps libre ?", "J'aime beaucoup faire de la randonnée dans la nature et prendre des photographies."), 'english': ('What do you enjoy doing in your free time?', 'I greatly enjoy hiking in nature and taking photographs.'), 'dutch': ('Wat doe je graag in je vrije tijd?', 'Ik houd er erg van om in de natuur te wandelen en te fotograferen.')}  # vraag uit de taalgids en het eerste antwoord
kies = sys.argv[2].split(",") if len(sys.argv) > 2 else list(APPS)
fouten = []
def check(ok, wat, info=""):
    print(("  ok  " if ok else "  FOUT ") + wat + ("" if ok else "  (" + str(info)[:300] + ")"))
    if not ok: fouten.append(wat)

with sync_playwright() as p:
    px = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")
    br = p.chromium.launch(channel="chrome", headless=True, proxy={"server": px, "bypass": "localhost,127.0.0.1"} if (px and LIVE) else None, args=["--ignore-certificate-errors"])
    for app in kies:
        mapnaam, pfx, gt, antw, volgende, groet, uvraag, afs = APPS[app]
        print("==", app)
        ctx = br.new_context(viewport={"width": 390, "height": 844}); pg = ctx.new_page(); pe = []
        pg.on("pageerror", lambda e: pe.append(str(e)))
        pg.on("console", lambda m: pe.append(m.text) if m.type == "error" and "favicon" not in m.text and "Failed to load resource" not in m.text else None)
        pg.add_init_script("window.SP_TEST_UUR = 12; try { localStorage.setItem('%sintroKlaar', 'true'); localStorage.setItem('%slang', JSON.stringify('%s')); localStorage.setItem('%stoegevoegd', JSON.stringify('9.9')); localStorage.setItem('%sfirstVisit', 'false') } catch (e) {}" % (pfx, pfx, gt, pfx, pfx))
        pg.goto(BASIS + (mapnaam if LIVE else app) + "/index.html"); pg.wait_for_timeout(5000)
        klik = lambda sel: pg.evaluate("s => { const b = document.querySelector(s); if (!b) return false; b.click(); return true; }", sel)
        zinnen = lambda: pg.evaluate("() => [...document.querySelectorAll('.gond-paneel .gond-zin')].map(b => [b.querySelector('.snel-es').textContent, (b.querySelector('.snel-tr') || {}).textContent || '', b.querySelector('.gond-soort').textContent])")
        snel = lambda: pg.evaluate("() => [...document.querySelectorAll('.chat-snel:not(.gond-paneel) .snel .snel-es')].map(x => x.textContent)")
        def zeg_partner(z):
            pg.evaluate("() => { const b = [...document.querySelectorAll('.who-opt')].find(x => /zei|said|sagte|a dit|dijo/.test(x.textContent)); b && b.click(); }")
            pg.fill("#gIn", z); pg.press("#gIn", "Enter"); pg.wait_for_timeout(800)
        def wis():
            pg.evaluate("() => { const b = [...document.querySelectorAll('.chat-top button')].find(x => /Wis|Clear|Lösch|Effac|Borr/.test(x.textContent)); b && b.click(); }"); pg.wait_for_timeout(400)
        klik("#nav [data-deel=praten]"); pg.wait_for_timeout(400); klik(".deel-tabs [data-tab=gesprek]"); pg.wait_for_timeout(400)
        pg.evaluate("() => { const b = [...document.querySelectorAll('button')].find(x => /^\\s*(💬\\s*)?Chat\\s*$/.test(x.textContent)); b && b.click(); }"); pg.wait_for_timeout(400)
        pg.wait_for_selector("#gIn", timeout=8000)
        n = pg.evaluate("() => document.querySelectorAll('.gond-strook .gond-knop').length")
        check(n == 10, "chat: strook met 10 onderwerpen (met Bedanken vóór Afscheid)", n)
        volg = pg.evaluate("() => [...document.querySelectorAll('.gond-strook .gond-knop')].map(b => b.dataset.gond).slice(-2)")
        check(volg == ["bedanken", "afscheid"], "Bedanken staat vóór Afscheid", volg)
        klik(".gond-knop[data-gond=wonen]"); pg.wait_for_timeout(400)
        z = zinnen()
        check(len(z) == 3 and z[0][1] and z[0][0] != z[0][1], "Wonen: 3 zinnen met vertaling", z)
        check(len(set(x[2] for x in z)) == 3, "vraag, over jou en doorvraag", [x[2] for x in z])
        pg.evaluate("() => document.querySelector('.gond-paneel .gond-zin').click()"); pg.wait_for_timeout(500)
        check(not pg.evaluate("() => !!document.querySelector('.gond-knop.open')"), "na de keuze gaat het paneel dicht")
        zeg_partner(antw)
        s = snel()
        check(s and volgende in s[0], "na het antwoord: reactie met de volgende vraag bovenaan", s[:3])
        check(any("?" in x for x in s), "er staat een vraag tussen de voorstellen", s)
        # u-vorm
        wis()
        zeg_partner(groet)
        s = snel()
        check(not any(re.search(afs, x, re.I) for x in s), "geen afscheid te vroeg na een groet", s)
        check(any("?" in x for x in s), "na een groet staat er een vraag bij", s)
        klik(".gond-knop[data-gond=wonen]"); pg.wait_for_timeout(400)
        z = zinnen()
        check(z and z[0][0] == uvraag, "u-vorm als de ander die gebruikt: " + uvraag, z[:1])
        # tolkmodus
        pg.evaluate("() => { const b = [...document.querySelectorAll('button')].find(x => /Tolk|Interpret|Dolmetsch|interprète|intérprete/i.test(x.textContent) && x.closest('.gsp')); b && b.click(); }"); pg.wait_for_timeout(500)
        n = pg.evaluate("() => document.querySelectorAll('.tolk .gond-strook .gond-knop').length")
        check(n == 10, "tolkmodus: strook met 10 onderwerpen", n)
        klik(".tolk .gond-knop[data-gond=hobby]"); pg.wait_for_timeout(400)
        z = zinnen()
        pg.evaluate("() => document.querySelector('.gond-paneel .gond-zin').click()"); pg.wait_for_timeout(500)
        laatste = pg.evaluate("() => { const r = [...document.querySelectorAll('.tolk-r.ik')].pop(); return r ? r.innerText : ''; }")
        check(z and z[0][0] in laatste, "tolkmodus: gekozen zin staat in het gesprek", [z[:1], laatste])
        pg.fill("#tIn", antw); pg.evaluate("() => { const b = [...document.querySelectorAll('.tolk-typ button')][1]; b && b.click(); }"); pg.wait_for_timeout(700)
        z2 = zinnen()
        check(len(z2) >= 2, "tolkmodus: na het antwoord Praat verder met zinnen", z2)
        # taalgids: in de tolkmodus antwoorden na een vraag van de ander
        tq, ta = TAALGIDS[app]
        pg.evaluate("() => { const b = [...document.querySelectorAll('.tolk-opties button')].find(x => /Wis|Clear|Lösch|Effac|Borr/.test(x.textContent)); b && b.click(); }"); pg.wait_for_timeout(400)
        pg.fill("#tIn", tq); pg.evaluate("() => { const b = [...document.querySelectorAll('.tolk-typ button')][1]; b && b.click(); }"); pg.wait_for_timeout(700)
        z3 = zinnen()
        check(any(x[0] == ta for x in z3), "taalgids: tolkmodus stelt antwoorden voor na een vraag van de ander", z3[:3])
        # en in de chat
        pg.evaluate("() => { const b = [...document.querySelectorAll('button')].find(x => /^\\s*(💬\\s*)?Chat\\s*$/.test(x.textContent)); b && b.click(); }"); pg.wait_for_timeout(400)
        wis(); zeg_partner(tq)
        check(ta in snel(), "taalgids: chat stelt het antwoord uit de taalgids voor", snel()[:4])
        h = pg.evaluate("() => JSON.stringify(HELP_GUIDE)")
        check("Gespreksonderwerpen" in h and "Praat verder" in h, "hulptekst noemt de gespreksonderwerpen en de antwoorden in de tolkmodus")
        if app == "german":
            pg.evaluate("() => { const s = document.getElementById('langSel'); s.value = 'es'; s.dispatchEvent(new Event('change')); }"); pg.wait_for_timeout(800)
            nm = pg.evaluate("() => [...document.querySelectorAll('.gond-naam')].map(x => x.textContent)")
            check("Vivienda" in nm, "Spaanse gebruikerstaal: Vivienda", nm)
        check(not pe, "geen fouten in de console", pe[:3])
        ctx.close()
    br.close()
print("\nAlles geslaagd." if not fouten else "\n%d fout(en): %s" % (len(fouten), fouten))
sys.exit(1 if fouten else 0)
