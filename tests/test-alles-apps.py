"""Alle nieuwe onderdelen in één app en elke gebruikerstaal: alle oefenstappen, regels, startblok, instellingen, niveau 2 zin voor zin.
Gebruik: python3 test-alles-apps.py <adres> <opslagprefix> <doeltaal>"""
import sys,json,re
from playwright.sync_api import sync_playwright
U,P,DOEL=sys.argv[1:4]; fout=[]
STAP=re.search(r'STAP="""(.*?)"""',open(__file__.replace("test-alles-apps","test-leerlijn"),encoding="utf8").read(),re.S).group(1).replace("\\\\","\\")
def check(ok,w,i=""):
    print(("  ok  " if ok else "  FOUT ")+w+("" if ok else "  ("+str(i)[:500]+")"))
    if not ok: fout.append(w)
NLW=re.compile(r"\b(het|een|niet|voor|jouw|Niveau is|gesprek|woorden|oefenen)\b")
with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome",headless=True,args=["--ignore-certificate-errors","--disable-3d-apis"])
    talen=[t for t in ("nl","en","de","fr","es") if t!=DOEL]
    for n,taal in enumerate(talen):
        c=b.new_context(viewport={"width":360,"height":800}); pg=c.new_page(); er=[]; pg.on("pageerror",lambda e:er.append(str(e)))
        o={"lang":json.dumps(taal),"introKlaar":"true","niveauVraag":"1","woordenGezien":json.dumps({"cafe":{"2":1}})}
        pg.add_init_script("if(!sessionStorage.t){sessionStorage.t=1;localStorage.setItem('thuisMeldingGezien','1');"+"".join("localStorage.setItem('%s%s',%s);"%(P,k,json.dumps(v)) for k,v in o.items())+"}")
        pg.goto(U); pg.wait_for_timeout(2500); pg.wait_for_function("()=>!document.getElementById('spSplash')",timeout=40000); pg.wait_for_timeout(600)
        pg.evaluate("()=>[...document.querySelectorAll('.reinstall-note button')].forEach(b=>b.click())")
        k=lambda s:(pg.evaluate("s=>{const e=document.querySelector(s);if(!e)throw new Error('mist '+s);e.click()}",s),pg.wait_for_timeout(300))
        breed=lambda:pg.evaluate("()=>document.documentElement.scrollWidth<=innerWidth")
        nl=[]; 
        def let(waar):
            t=pg.inner_text("#view" if waar!="instellingen" else "#settings")
            if "undefined" in t or not breed(): nl.append((waar,"undefined of te breed"))
            if taal=="es" and NLW.search(re.sub(r"(?m)^.*(De|de)utsch.*$","",t)) and DOEL!="nl": nl.append((waar,NLW.findall(t)[:5]))
            return t
        k("#nav [data-deel=leren]"); let("leren")
        r=pg.evaluate("()=>[document.querySelectorAll('.niv-regel').length,!!document.querySelector('.sb-kaart')]"); check(r==[1,True],taal+": niveau en startblok bij Leren",r)
        k(".sb-kaart"); let("startblok"); k(".sb-start"); let("les"); k(".sb-oefen"); let("quiz"); k(".terug-sb"); k(".terug-sb")
        k(".niv-wijzig"); let("niveaukeuze"); k(".niv-over"); k(".lp-onderwerp[data-lp=cafe]"); let("onderwerp")
        if n==0: r=pg.evaluate(STAP); check(not r["uit"],taal+": alle stappen op elk niveau (%d)"%r["n"],(len(r["uit"]),r["uit"][:6])); k("#nav [data-deel=vandaag]"); k("#nav [data-deel=leren]")
        if pg.evaluate("()=>!document.querySelector('.lp-nivk')"): k(".lp-onderwerp[data-lp=cafe]")
        k(".lp-nivk[data-nv='2']"); k(".lp-stap[data-stap=gesprek] .lp-start")
        pg.wait_for_function("()=>OEF_NAAM.st()&&OEF_NAAM.st().opts",timeout=30000); r=pg.evaluate("()=>{const s=OEF_NAAM.st(),b=OEFEN.scene('cafe').versies[2][0];return [s.versie,s.shown.length,(b.stuk||[1]).length,s.shown.every(x=>OEFEN.vertaling(x.es))]}"); check(r[0]==2 and r[1]==r[2]>1 and r[3],taal+": niveau 2 zin voor zin",r); let("gesprek")
        if n==0:
            pg.screenshot(path="/tmp/a_%s.png"%DOEL)
            for i in range(4):
                pg.wait_for_function("i=>OEF_NAAM.st().beurt===i&&OEF_NAAM.st().opts&&!OEF_NAAM.st().typing",arg=i,timeout=40000); pg.wait_for_timeout(150)
                pg.evaluate("()=>{const t=OEF_NAAM.st().opts.find(o=>o.k==='goed').es;[...document.querySelectorAll('.oef-keuzes button')].find(b=>b.textContent.includes(OEF_NAAM.naam(t))).click()}")
            pg.wait_for_function("()=>OEF_NAAM.st().klaar",timeout=40000); check(pg.evaluate("()=>OEF_NAAM.st().res.behaald"),taal+": gesprek op niveau 2 uitgespeeld")
        pg.evaluate("()=>{document.querySelector('#nav [data-deel=naslag]').click()}"); pg.wait_for_timeout(300)
        pg.evaluate("()=>{const e=[...document.querySelectorAll('#view .tegel')].find(b=>/📘|Regel|Rule|Règle|Regla/.test(b.textContent));if(e)e.click()}"); pg.wait_for_timeout(500)
        r=pg.evaluate("()=>[document.querySelectorAll('.regel-kop').length,[...document.querySelectorAll('[id^=regel-] .sec-title, .vouw')].length,RULES.length,REGEL_VOLGORDE.length]"); t=let("regels"); check(r[0]==2 and r[2]==r[3]>=14,taal+": regels in leervolgorde",(r,t[:150]))
        if n==0: pg.screenshot(path="/tmp/r_%s.png"%DOEL)
        k("#setBtn"); let("instellingen"); 
        for g in ("taal","leren","stem","toegang","offline","gegevens"): k("[data-naar=%s]"%g); let("instellingen"); k(".set-blad:not([hidden]) .set-terug")
        check(not nl,taal+": geen ontbrekende of Nederlandse teksten, past op 360 px",nl); check(not er,taal+": geen fouten",er[:3]); c.close()
    b.close()
print("Alles geslaagd." if not fout else str(len(fout))+" fout"); sys.exit(1 if fout else 0)
