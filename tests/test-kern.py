"""Zeg het zelf, eigen fouten, lastige punten en Let op, in één app en elke gebruikerstaal.
Gebruik: python3 test-kern.py <adres> <opslagprefix> <doeltaal>"""
import sys,json,re
from playwright.sync_api import sync_playwright
U,P,DOEL=sys.argv[1:4]; fout=[]
def check(ok,w,i=""):
    print(("  ok  " if ok else "  FOUT ")+w+("" if ok else "  ("+str(i)[:500]+")"))
    if not ok: fout.append(w)
NLW=re.compile(r"\b(het|een|niet|voor|jouw|zin|woorden|oefenen|klank)\b")
with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome",headless=True,args=["--ignore-certificate-errors","--disable-3d-apis"])
    for n,taal in enumerate([t for t in ("nl","en","de","fr","es") if t!=DOEL]):
        c=b.new_context(viewport={"width":360,"height":800}); pg=c.new_page(); er=[]; pg.on("pageerror",lambda e:er.append(str(e)))
        o={"lang":json.dumps(taal),"introKlaar":"true","niveauVraag":"1"}
        pg.add_init_script("if(!sessionStorage.t){sessionStorage.t=1;localStorage.setItem('thuisMeldingGezien','1');"+"".join("localStorage.setItem('%s%s',%s);"%(P,k,json.dumps(v)) for k,v in o.items())+"}")
        def klaar():
            pg.wait_for_timeout(1500); pg.wait_for_function("()=>!document.getElementById('spSplash')",timeout=60000); pg.wait_for_timeout(500)
            pg.evaluate("()=>[...document.querySelectorAll('.reinstall-note button')].forEach(b=>b.click())")
        pg.goto(U); klaar()
        k=lambda s:(pg.evaluate("s=>{const e=document.querySelector(s);if(!e)throw new Error('mist '+s);e.click()}",s),pg.wait_for_timeout(200))
        nl=[]
        def let(waar):
            t=pg.inner_text("#view")
            if "undefined" in t or not pg.evaluate("()=>document.documentElement.scrollWidth<=innerWidth"): nl.append((waar,"undefined of te breed"))
            if taal=="es" and DOEL!="nl" and NLW.search(t): nl.append((waar,NLW.findall(t)[:5]))
            return t
        st=lambda key:json.loads(pg.evaluate("k=>localStorage.getItem(k)",P+key) or "null")
        # lastige punten: elk punt tot het eind, eerst een ronde fout, dan goed
        k("#nav [data-deel=leren]"); let("leren"); k(".kp-kaart"); let("punten")
        ids=pg.evaluate("()=>[...document.querySelectorAll('[data-punt]')].map(e=>e.dataset.punt)")
        check(len(ids)>=2 and all(i[:2]==DOEL for i in ids),taal+": punten "+" ".join(ids),ids)
        for i in ids:
            pg.evaluate("i=>document.querySelector('[data-punt=\"'+i+'\"] .kp-start').click()",i); pg.wait_for_timeout(100); let(i); k(".kp-oefen")
            for q in range(8):
                r=pg.evaluate("()=>[...document.querySelectorAll('.quiz-list button')].map(b=>[b.textContent,b.dataset.goed])")
                if sum(x[1]=="1" for x in r)!=1 or len(set(x[0] for x in r))!=len(r): nl.append((i,r))
                if q==0: k(".quiz-list button[data-goed='0']")
                else: k(".quiz-list button[data-goed='1']")
                let(i+" vraag"); k(".kp-volgende")
            k(".kp-verder")
        check(sorted(st("lastig") or {})==sorted(ids),taal+": elk punt klaar met 7 van 8",st("lastig"))
        f=st("mijnFouten") or []; check(len(f)==len([i for i in ids if i!="fr-liaison"]),taal+": gemaakte fouten onthouden",len(f))
        # eigen fouten: vandaag nog niet, morgen wel, met een andere zin
        k(".terug-kp"); k("#nav [data-deel=vandaag]"); let("vandaag"); check(pg.evaluate("()=>!!document.querySelector('.mijn-fouten')&&!document.querySelector('.mijn-fouten .gat-zin')"),taal+": vandaag nog niets te herhalen")
        for x in f: x["due"]="2020-01-01"
        pg.evaluate("([k,v])=>localStorage.setItem(k,v)",[P+"mijnFouten",json.dumps(f)]); pg.reload(); klaar(); k("#nav [data-deel=vandaag]"); let("vandaag fout")
        z=pg.inner_text(".mijn-fouten .gat-zin"); k(".mijn-fouten .quiz-list button[data-goed='1']"); vol=pg.inner_text(".mijn-fouten .gat-zin"); let("na antwoord")
        g=[x for x in st("mijnFouten") if x["r"]==f[0]["r"]][0]; check("___" in z and vol!=f[0]["goed"] and g["box"]==2 and g["due"]>"2020-01-01",taal+": andere zin, daarna over 2 dagen",(z,vol,g["box"]))
        k(".mf-volgende"); r=f[1]["r"]; k(".mijn-fouten .quiz-list button[data-goed='0']"); g=[x for x in st("mijnFouten") if x["r"]==r][0]; check(g["box"]==1,taal+": fout: morgen weer",g)
        f=st("mijnFouten"); f=[dict(f[0],box=5,due="2020-01-01")]; pg.evaluate("([k,v])=>localStorage.setItem(k,v)",[P+"mijnFouten",json.dumps(f)]); pg.reload(); klaar(); k("#nav [data-deel=vandaag]"); k(".mijn-fouten .quiz-list button[data-goed='1']"); check(st("mijnFouten")==[],taal+": na vijf keer goed geleerd")
        # let op: elk onderwerp een kaart
        k("#nav [data-deel=leren]"); mis=[]
        for s in pg.evaluate("()=>OEFEN.SCENES.map(s=>s.id)"):
            k(".lp-onderwerp[data-lp='%s']"%s)
            if not pg.evaluate("()=>document.querySelectorAll('.let-op .line-row').length"): mis.append(s)
            if s=="cafe" and n==0: pg.screenshot(path="/tmp/let_%s.png"%DOEL)
            let(s); k(".terug-hub")
        check(not mis,taal+": Let op bij alle 16 onderwerpen",mis)
        # zeg het zelf
        k(".lp-onderwerp[data-lp=cafe]"); k(".lp-stap[data-stap=zelf] .lp-start"); let("zelf")
        for i in range(3):
            if i==1: k(".zelf-tip"); let("hulp")
            doel=pg.evaluate("""()=>{const t=document.querySelector('.zelf .big-nl').textContent;for(const v of [1,2,3,4])for(const b of OEFEN.scene('cafe').versies[v]||[]){const g=b.opts.find(o=>o.k==='goed');const z=OPD_TEST.naam?OPD_TEST.naam(g.es):g.es;if(OEF_NAAM.L(g.gl)===t)return g.es}}""")
            pg.fill(".zelf-vorm input",doel if i!=1 else "xyz"); k(".zelf-klaar"); t=let("oordeel")
            r=pg.evaluate("()=>[!!document.querySelector('.zelf .ok'),!!document.querySelector('.zelf .bad'),document.querySelectorAll('.klank-words span').length]")
            check(r[0]==(i!=1) and r[1]==(i==1) and r[2]>0,"%s: zin %d beoordeeld"%(taal,i+1),(r,doel))
            if i==1:
                if n==0: pg.screenshot(path="/tmp/zelf_%s.png"%DOEL)
                k(".zelf-opnieuw"); check(pg.evaluate("()=>!!document.querySelector('.zelf-vorm')"),taal+": opnieuw proberen"); pg.fill(".zelf-vorm input",doel.lower().replace("?","").replace(".","").replace(",","")); k(".zelf-klaar"); check(pg.evaluate("()=>!!document.querySelector('.zelf .ok')"),taal+": zonder leestekens ook goed",doel)
            if i<2: k(".zelf-volgende")
        k(".opd-knoppen .primary"); d=st("opdr"); check(d["cafe"]["s"]["zelf"]==[2,3] and not d["cafe"]["klaar"] and d["cafe"]["stap"]==14,taal+": stap afgerond",d)
        # spreken: nagebootste herkenning, en je blijft op de pagina
        pg.evaluate("""()=>{window.SpeechRecognition=window.webkitSpeechRecognition=function(){const me=this;me.start=()=>setTimeout(()=>{const r=[{transcript:window.ZEG}];r.isFinal=true;if(window.ZEG)me.onresult({resultIndex:0,results:[r]});me.stopt=1;},60);me.stop=me.abort=()=>setTimeout(()=>me.onend&&me.onend(),10)}}""")
        k("#nav [data-deel=vandaag]"); k("#nav [data-deel=leren]")
        if pg.evaluate("()=>!document.querySelector('.lp-nivk')"): k(".lp-onderwerp[data-lp=cafe]")
        k(".lp-nivk[data-nv='1']"); k(".lp-stap[data-stap=zelf] .lp-start")
        pg.evaluate("()=>{const t=document.querySelector('.zelf .big-nl').textContent;for(const b of OEFEN.scene('cafe').versies[1]){const g=b.opts.find(o=>o.k==='goed');if(OEF_NAAM.L(g.gl)===t)window.ZEG=g.es}}")
        k(".zelf-mic"); pg.wait_for_timeout(300); k(".zelf-stop"); pg.wait_for_timeout(500)
        check(pg.evaluate("()=>!!document.querySelector('.zelf .ok')"),taal+": gesproken zin herkend, pagina blijft staan",pg.inner_text("#view")[:300])
        check(not er and not nl,taal+": geen fouten, niets te breed, teksten vertaald",(er[:3],nl[:6])); c.close()
    b.close()
print("Alles geslaagd." if not fout else "FOUTEN: %d"%len(fout)); sys.exit(bool(fout))
