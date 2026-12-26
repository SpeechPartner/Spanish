"""Ronde 10: 50 werkwoorden en Jouw werkwoorden. Gebruik: python3 test-ronde10.py <adres> <opslagprefix> <doeltaal>"""
import sys,json
from playwright.sync_api import sync_playwright
U,P,DOEL=sys.argv[1:4]; fout=[]
def check(ok,w,i=""):
    print(("  ok  " if ok else "  FOUT ")+w+("" if ok else "  ("+str(i)[:500]+")"))
    if not ok: fout.append(w)
JOUW=dict(nl="Jouw werkwoorden",en="Your verbs",de="Deine Verben",fr="Tes verbes",es="Tus verbos"); N=51 if DOEL=="es" else 50
KOOP=dict(nl=["Ik wil een kaartje kopen.","Waar kan ik brood kopen?","Ik koop een cadeau."],en=["I want to buy a ticket.","Where can I buy bread?","I'm buying a present."],de=["Ich will eine Fahrkarte kaufen.","Wo kann ich Brot kaufen?","Ich kaufe ein Geschenk."],fr=["Je veux acheter un billet.","Où est-ce que je peux acheter du pain ?","J'achète un cadeau."],es=["Quiero comprar un billete.","¿Dónde puedo comprar pan?","Compro un regalo."])
AAN=dict(nl=["Hoe laat komt de bus aan?","Ik kom morgen aan."],en=["What time does the bus arrive?","I arrive tomorrow."],de=["Wann kommt der Bus an?","Ich komme morgen an."],fr=["À quelle heure arrive le bus ?","J'arrive demain."],es=["¿A qué hora llega el autobús?","Llego mañana."])
with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome",headless=True,args=["--ignore-certificate-errors","--disable-3d-apis"])
    for t in [x for x in JOUW if x!=DOEL]:
        er=[]; pg=b.new_context(service_workers="block",viewport={"width":360,"height":800}).new_page(); pg.on("pageerror",lambda e:er.append(str(e))); pg.goto(U)
        pg.evaluate("([P,l])=>{localStorage.clear();localStorage.setItem('thuisMeldingGezien','1');for(const [k,v] of Object.entries({lang:l,introKlaar:true,niveauVraag:1}))localStorage.setItem(P+k,JSON.stringify(v))}",[P,t]); pg.reload(); pg.wait_for_timeout(1300); pg.wait_for_function("()=>!document.getElementById('spSplash')",timeout=60000)
        k=lambda s:(pg.evaluate("s=>{[...document.querySelectorAll('.reinstall-note button')].forEach(b=>b.click());const e=document.querySelector(s);if(!e)throw new Error('mist '+s);e.click()}",s),pg.wait_for_timeout(200))
        def lijst(): k("#nav [data-deel=praten]"); k("[data-tab=zinnen]"); pg.evaluate("()=>document.querySelectorAll('.z-filter .sub-tab')[2].click()"); return pg.evaluate("()=>{const s=document.querySelector('.wk-kies select');return {n:s.options.length,uniek:new Set([...s.options].map(o=>o.textContent.replace(/^\\d+\\. /,''))).size,groepen:[...s.querySelectorAll('optgroup')].map(g=>[g.label,[...g.children].map(o=>o.textContent)]),kop:document.querySelector('.wk-kies~h2').textContent}}")
        tel=lambda:json.loads(pg.evaluate("k=>localStorage.getItem(k)||'{}'",P+"werkwoordTel"))
        r=lijst(); check(r["n"]==N and r["uniek"]==N and not r["groepen"],t+": %d werkwoorden, nog zonder eigen groep"%N,r)
        balk=lambda z:(pg.fill("#vtxt",z),pg.press("#vtxt","Enter"),pg.wait_for_timeout(250))
        balk(KOOP[t][0]); check(tel().get("kopen")==1 and "willen" not in tel(),t+": vertaalbalk telt het echte werkwoord",tel())
        r=lijst(); check(not r["groepen"],t+": één keer is nog niet genoeg",r["groepen"])
        k("[data-tab=gesprek]"); pg.evaluate("()=>[...document.querySelectorAll('button')].find(b=>b.offsetParent&&/^🙋/.test(b.innerText)).click()"); pg.wait_for_timeout(200)
        for z in [KOOP[t][1],KOOP[t][1],KOOP[t][2],AAN[t][0],AAN[t][1]]: pg.fill("#gIn",z); pg.press("#gIn","Enter"); pg.wait_for_timeout(350)
        x=tel(); check(x.get("kopen")==3 and x.get("aankomen")==2 and "komen" not in x,t+": gesprek telt, dezelfde zin twee keer achter elkaar één keer",x)
        check(all(isinstance(q,int) for q in x.values()) and not any("kaart" in q or " " in q for q in x),t+": alleen aantallen bewaard",x)
        r=lijst(); g=r["groepen"]; check(len(g)==2 and g[0][0]==JOUW[t] and len(g[0][1])==2 and g[0][1][0].startswith("1. ") and r["n"]==N and r["uniek"]==N,t+": Jouw werkwoorden bovenaan, niets dubbel of weg",g[:1]); check(g and pg.evaluate("()=>document.querySelector('.wk-kies select').selectedOptions[0].textContent")==r["kop"],t+": kop hoort bij de keuze",r["kop"])
        pg.evaluate("([k,v])=>localStorage.setItem(k,v)",[P+"werkwoordTel",json.dumps({w:i+2 for i,w in enumerate(["eten","drinken","zien","slapen","lezen","bellen","leren","wonen","helpen","zoeken","openen","sluiten"])})]); r=lijst(); check(len(r["groepen"][0][1])==10 and r["n"]==N,t+": hoogstens 10 eigen werkwoorden",r["groepen"][:1])
        if t in("nl","en") : pg.screenshot(path="/tmp/r10_%s_%s.png"%(DOEL,t))
        if DOEL=="es" and t=="nl": check(pg.evaluate("()=>JSON.stringify(HELP_GUIDE).includes('Jouw werkwoorden')"),"uitleg noemt Jouw werkwoorden")
        check(pg.evaluate("()=>document.documentElement.scrollWidth<=innerWidth"),t+": past op het scherm"); check(not er,t+": geen fouten",er[:2]); pg.close()
    # elke zin past op een kaart, in elke taal en elk werkwoord (test-ronde7 doet de inhoud)
    b.close()
print("Alles geslaagd." if not fout else "FOUTEN: %d"%len(fout)); sys.exit(bool(fout))
