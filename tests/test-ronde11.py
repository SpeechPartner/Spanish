"""Ronde 11: reacties uit Per werkwoord als antwoord in Gesprek. Gebruik: python3 test-ronde11.py <adres> <opslagprefix> <doeltaal>"""
import sys
from playwright.sync_api import sync_playwright
U,P,DOEL=sys.argv[1:4]; fout=[]
def check(ok,w,i=""):
    print(("  ok  " if ok else "  FOUT ")+w+("" if ok else "  ("+str(i)[:900]+")"))
    if not ok: fout.append(w)
UV=dict(es=["¿Tiene hijos?","¿Qué busca?","¿Necesita una bolsa?","¿Vive solo?","¿A qué hora llega?"],nl=["Heeft u kinderen?","Wat zoekt u?","Betaalt u contant?","Woont u alleen?","Hoe laat komt u aan?"],de=["Haben Sie Kinder?","Was suchen Sie?","Bezahlen Sie bar?","Wohnen Sie allein?","Wann kommen Sie an?"],fr=["Vous avez des enfants ?","Vous venez d'où ?","Vous payez en liquide ?","Vous cherchez quoi ?","Vous arrivez à quelle heure ?"],en=[])[DOEL]
JE=dict(es=r"\b(te|ti|tú)\b",nl=r"\b(je|jij|jou|jouw)\b",de=r"\b(du|dich|dir|dein)\b",fr=r"\b(tu|te|toi)\b",en="x{9}")[DOEL]
import re
with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome",headless=True,args=["--ignore-certificate-errors","--disable-3d-apis"])
    for t in [x for x in ("nl","en","de","fr","es") if x!=DOEL]:
        er=[]; pg=b.new_context(service_workers="block",viewport={"width":390,"height":844}).new_page(); pg.on("pageerror",lambda e:er.append(str(e))); pg.goto(U)
        pg.evaluate("([P,l])=>{localStorage.clear();localStorage.setItem('thuisMeldingGezien','1');for(const [k,v] of Object.entries({lang:l,introKlaar:true,niveauVraag:1}))localStorage.setItem(P+k,JSON.stringify(v))}",[P,t]); pg.reload(); pg.wait_for_timeout(1300); pg.wait_for_function("()=>!document.getElementById('spSplash')",timeout=60000)
        k=lambda s:(pg.evaluate("s=>{[...document.querySelectorAll('.reinstall-note button')].forEach(b=>b.click());document.querySelector(s).click()}",s),pg.wait_for_timeout(200))
        k("#nav [data-deel=praten]"); k("[data-tab=gesprek]")
        wie=lambda e:pg.evaluate("e=>[...document.querySelectorAll('button')].find(b=>b.offsetParent&&b.innerText.startsWith(e)).click()",e)
        def zeg(z): pg.fill("#gIn",z); pg.evaluate("()=>document.querySelector('.wie-knop.partner').click()"); pg.wait_for_timeout(60); return pg.evaluate("()=>({tr:[...document.querySelectorAll('.chat-tr')].filter(e=>!e.closest('.me')).pop()?.innerText||'',o:[...document.querySelectorAll('.snel')].map(e=>e.innerText.split('\\n'))})")
        D=pg.evaluate("([d,t])=>{const T=['de','nl','en','fr','es'],i=T.indexOf(d)+1,j=T.indexOf(t)+1;return WKREACT.data().map(x=>[x[0][i],x[0][j],x[1].map(r=>r[i]),x[1].map(r=>r[2])])}",[DOEL,t])
        geen=[]; vert=[]; weinig=[]; dubbel=[]; prive=[]
        for z,v,a,nl in (D if t in("nl","en") else D[::6]):
            r=zeg(z); plat=[" ".join(x) for x in r["o"]]
            if not all(any(q in x for x in plat) for q in a): geen.append((z,a,plat))
            if v.lower() not in r["tr"].lower() and "automati" in r["tr"].lower(): vert.append((z,v,r["tr"]))
            if len(plat)<2: weinig.append((z,plat))
            if len(set(plat))!=len(plat): dubbel.append((z,plat))
            if any(re.search(r"Emma|Robin|dorp|village|Dorf|pueblo pequeño",x) for x in plat): prive.append((z,plat))
        check(len(D)==153 and not geen,t+": bij elke zin staat de passende reactie",geen[:3]); check(not vert,t+": zinnen zijn vast vertaald",vert[:4]); check(not weinig and not dubbel,t+": altijd minstens twee verschillende antwoorden",(weinig+dubbel)[:3]); check(not prive,t+": geen gegevens van een ander",prive[:3])
        mis=[]
        for z in UV:
            r=zeg(z); plat=[x for y in r["o"] for x in y]; q=pg.evaluate("([z,d])=>{const v=WKREACT.zoek(z,d);return v&&v.u&&WKREACT.antwoorden(z,d).map(o=>o.es)}",[z,DOEL])
            if not q or not any(any(a in x for x in plat) for a in q) or any(re.search(JE,a.lower()) for a in q): mis.append((z,q,plat))
        check(not mis,t+": u-vorm krijgt dezelfde antwoorden, zonder je",mis[:3])
        # een open plek komt eerst in het tekstvak
        r=zeg([x[0] for x in D if x[3][0].startswith("Ik kom uit")][0]); pg.evaluate("()=>[...document.querySelectorAll('.snel')].find(e=>/…/.test(e.innerText)).click()"); pg.wait_for_timeout(150); check("…" in pg.input_value("#gIn"),t+": open plek vul je zelf in",pg.input_value("#gIn")); pg.fill("#gIn","")
        check(not er,t+": geen fouten",er[:2]); pg.close()
    b.close()
print("Alles geslaagd." if not fout else "FOUTEN: %d"%len(fout)); sys.exit(bool(fout))
