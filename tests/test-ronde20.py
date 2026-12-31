"""Ronde 20: nieuwe situatie met dezelfde woorden. Gebruik: python3 test-ronde20.py <adres> <opslagprefix> <doeltaal>. WebKit (iPhone) en Chrome."""
import sys,json,re
from playwright.sync_api import sync_playwright
U,P,DOEL=sys.argv[1:4]; fout=[]; er=[]
def check(ok,w,i=""):
    print(("  ok  " if ok else "  FOUT ")+w+("" if ok else "  ("+str(i)[:500]+")")); fout.append(w) if not ok else 0
with sync_playwright() as p:
    for naam,b in (("iPhone",p.webkit.launch(headless=True)),("computer",p.chromium.launch(channel="chrome",headless=True,args=["--disable-3d-apis","--ignore-certificate-errors"]))):
        for taal in [t for t in ("nl","en","de","fr","es") if t!=DOEL]:
            w=naam+" "+taal; c=b.new_context(viewport={"width":320 if taal in("de","es") else 390,"height":844},ignore_https_errors=True); pg=c.new_page(); pg.on("pageerror",lambda e:er.append(str(e)[:200])); mis=[]
            pg.add_init_script("localStorage.setItem('thuisMeldingGezien','1');for(const [k,v] of Object.entries({lang:'%s',introKlaar:true,niveauVraag:1,toegevoegd:'7.2'}))if(!localStorage.getItem('%s'+k))localStorage.setItem('%s'+k,JSON.stringify(v))"%(taal,P,P))
            def open_():
                pg.goto(U); pg.wait_for_function("()=>!document.getElementById('spSplash')&&!!window.SP_HH&&typeof NIEUW!=='undefined'",timeout=280000); pg.wait_for_timeout(300)
            k=lambda s:(pg.evaluate("s=>{const e=document.querySelector(s);if(!e)throw new Error('mist '+s+' in '+document.querySelector('#view').innerText.slice(0,300));e.click()}",s),pg.wait_for_timeout(60))
            is_=lambda s:pg.evaluate("s=>!!document.querySelector(s)",s)
            st=lambda key:json.loads(pg.evaluate("k=>localStorage.getItem(k)",P+key) or "null")
            def let(waar):
                t=pg.inner_text("#view")
                if "undefined" in t or "[object" in t or not pg.evaluate("()=>document.documentElement.scrollWidth<=innerWidth"): mis.append((waar,t[:200]))
                return t
            def naar(i):
                k("#nav [data-deel=vandaag]"); k("#nav [data-deel=leren]")
                if is_(".terug-hub"): k(".terug-hub")
                k(".lp-onderwerp[data-lp=%s]"%i)
            open_(); naar("cafe"); check(is_("[data-ex=nieuw] .ex-slot") and not is_("[data-ex=nieuw] .ex-start"),w+": op slot tot het oefengesprek gehaald is")
            ids=pg.evaluate("()=>OEFEN.SCENES.map(s=>s.id)"); check(len(ids)==16 and sorted(ids)==sorted(pg.evaluate("()=>Object.keys(NIEUW.sit)")),w+": bij alle 16 onderwerpen",ids)
            pg.evaluate("P=>{const s={};OEFEN.SCENES.forEach(x=>{s[x.id]={n1:{keer:1,beste:100,gehaald:true}}});localStorage.setItem(P+'oefen',JSON.stringify(s))}",P); open_()
            def speel(i,modus):   # goed: alles goed; ander: andere goede zinnen; fout: alles fout
                naar(i); k("[data-ex=nieuw] .ex-start"); let(i); N=pg.evaluate("i=>NIEUW.sit[i]",i); alt=pg.evaluate("d=>NIEUW.alt[d]",DOEL)
                for nr,b in enumerate(N["b"]):
                    t=let("%s %d"%(i,nr))
                    if b["p"][DOEL] not in t or b["p"][taal] in t: mis.append((i,nr,"zin van de ander, vertaling pas na tik"))
                    k(".ex-vertaal"); 
                    if b["p"][taal] not in pg.inner_text("#view"): mis.append((i,nr,"vertaling"))
                    if "g" in b:
                        if len(set(pg.evaluate("()=>[...document.querySelectorAll('.quiz-list button')].map(b=>b.textContent)")))!=3: mis.append((i,nr,"drie keuzes"))
                        k(".quiz-list button[data-goed='%d']"%(0 if modus=="fout" else 1))
                        if is_(".ok")==(modus=="fout"): mis.append((i,nr,"oordeel keuze"))
                    else:
                        d=b["z"][DOEL]; a=[x for x in alt if x[0]==d]; assert len(a)==1,d
                        z={"goed":re.sub(r"[?!.,¿¡;]","",d).lower(),"ander":a[0][1+nr//2],"fout":"xyz abc"}[modus]
                        pg.fill(".zelf-vorm input",z); k(".zelf-klaar")
                        if is_(".zelf-oef .ok")==(modus=="fout"): mis.append((i,nr,modus,z,pg.inner_text(".zelf-oef")[:200]))
                    if naam=="iPhone" and modus=="goed" and taal=="nl" and nr==1: pg.screenshot(path="/tmp/r20_%s_%s.png"%(DOEL,i),full_page=True)
                    k(".ex-verder")
                    r=pg.evaluate("()=>{const e=document.querySelector('.ex-einde')||document.querySelector('.nw-nu'),b=e.getBoundingClientRect(),q=document.elementFromPoint(b.left+30,b.top+20);return [b.top,innerHeight,!!q&&e.contains(q)]}")
                    if not(0<=r[0]<r[1]-250 and r[2]): mis.append((i,nr,"volgende niet in beeld",r))
                    if naam=="iPhone" and modus=="goed" and taal=="nl" and nr==3: pg.wait_for_timeout(900); pg.screenshot(path="/tmp/r20_%s_zicht.png"%DOEL)
                t=let(i+" eind"); n=pg.evaluate("()=>document.querySelectorAll('.nw-woorden .line-row').length")
                if n!=len(N["w"]): mis.append((i,"woorden",n))
                if is_(".ex-einde .ok")!=(modus!="fout"): mis.append((i,"eind",modus,t[-300:]))
                if naam=="iPhone" and modus=="goed" and taal=="nl": pg.screenshot(path="/tmp/r20_%s_%s_eind.png"%(DOEL,i),full_page=True)
                k(".ex-klaar"); return "✓" in pg.inner_text("[data-ex=nieuw]")
            check(not speel("cafe","fout"),w+": alles fout is niet gehaald")
            eerste=taal==("nl" if DOEL!="nl" else "en"); lijst=ids if naam=="computer" else ["cafe","hotel","praatjes"]
            for i in lijst:
                if not speel(i,"goed"): mis.append((i,"geen vinkje"))
                if eerste: speel(i,"ander")
            check(not mis,w+": gesprekken compleet, andere goede zinnen tellen",mis[:3])
            z=st("zelfZinnen") or []; check(len(z)==2*len(lijst),w+": %d eigen zinnen komen terug bij Vandaag"%(2*len(lijst)),len(z))
            k("#nav [data-deel=leren]"); is_(".terug-hub") and k(".terug-hub"); pg.evaluate("()=>(z=>{const f=()=>[...document.querySelectorAll('.tegel')].find(b=>b.textContent.includes(z));if(!f())[...document.querySelectorAll('.tegel')].find(b=>b.textContent.includes('📈')).click();f().click()})('📄')"); pg.wait_for_timeout(80)
            ov={"nl":"in een nieuwe situatie","en":"in a new situation","de":"neuen Situation","fr":"nouvelle situation","es":"situación nueva"}[taal]; check(pg.inner_text("#view").count(ov)==len(lijst),w+": in Mijn taaloverzicht",pg.inner_text("#view")[-300:])
            c.close()
        b.close()
    check(not er,"geen fouten in de app",er[:3])
print("Alles geslaagd." if not fout else "%d fouten"%len(fout)); sys.exit(1 if fout else 0)
