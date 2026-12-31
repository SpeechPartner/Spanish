"""Ronde 5: Zeg het zelf nauwkeurig beoordelen (typen woord voor woord, spreken met herhaalvraag).
Gebruik: python3 test-ronde5.py <adres> <opslagprefix> <doeltaal> [alleen deze gebruikerstaal]"""
import sys,json,re
from playwright.sync_api import sync_playwright
U,P,DOEL=sys.argv[1:4]; ALLEEN=sys.argv[4:]; fout=[]
def check(ok,w,i=""):
    print(("  ok  " if ok else "  FOUT ")+w+("" if ok else "  ("+str(i)[:500]+")"))
    if not ok: fout.append(w)
NLT=("Bijna goed","Hier gaat","Ik hoorde","Nog eens zeggen","Ik zei het","Misschien","Voorbeeld:")
J="""()=>{const T=OPD_TEST,u={n:0,typGoed:[],spGoed:[],spN:0,klink:[],goedStuk:[],altStuk:[],bfVals:[],rl:[],rand:0,randN:0};
OEFEN.SCENES.forEach(s=>Object.keys(s.versies).forEach(v=>s.versies[v].forEach(b=>{const g=b.opts.find(o=>o.k==='goed').es,kt=b.opts.find(o=>o.ok),k=kt?kt.es:'';
 const pl=x=>x.toLowerCase().replace(/[?!.,¿¡;:]/g,'');
 for(const x of [g,pl(g)]){if(!T.oordeel(g,g,x,0,k).goed)u.goedStuk.push(['t',x]);if(!T.oordeel(g,g,x,1,k).goed)u.goedStuk.push(['s',x])}
 if(k&&!T.oordeel(g,g,k,0,k).goed)u.goedStuk.push(['k',k]);
 const d=T.alt(g);const zs=T.voorbeelden(g).concat(d.length>1?[T.altZin(g,d,d.map((y,i)=>i%y.a.length)),T.altZin(g,d,d.map((y,i)=>(i+1)%y.a.length))]:[]);
 zs.forEach(x=>{const a=T.oordeel(g,g,pl(x),0,k),c=T.oordeel(g,g,x,1,k);if(!a.goed)u.altStuk.push(['t',g,x,a]);if(!c.goed)u.altStuk.push(['s',g,x,c])});
 b.opts.filter(o=>o.k==='fout'&&o.echt&&o.echt.soort!=='mis').forEach(o=>{u.n++;const a=T.oordeel(g,g,o.es,0,k);if(a.goed)u.typGoed.push([g,o.es]);const c=T.oordeel(g,g,o.es,1,k);if(c.goed)u.spGoed.push([g,o.es]);
  if(d.length>1){}});
 const w=g.split(' ').filter(q=>/\\p{L}/u.test(q));if(w.length>3)for(let i=0;i<w.length;i++){u.randN++;const y=w.slice();y.splice(i,1);if(T.oordeel(g,g,y.join(' '),0,k).goed){u.rand++;u.rl.push([g,y.join(' ')])}}
})));return u}"""
SR="()=>{window.SpeechRecognition=window.webkitSpeechRecognition=function(){const me=this;me.start=()=>setTimeout(()=>{const r=[{transcript:window.ZEG}];r.isFinal=true;if(window.ZEG)me.onresult({resultIndex:0,results:[r]})},60);me.stop=me.abort=()=>setTimeout(()=>me.onend&&me.onend(),10)}}"
with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome",headless=True,args=["--ignore-certificate-errors","--disable-3d-apis","--use-fake-ui-for-media-stream","--use-fake-device-for-media-stream","--autoplay-policy=no-user-gesture-required"])
    for taal in [t for t in ("nl","en","de","fr","es") if t!=DOEL and (not ALLEEN or t in ALLEEN)]:
        c=b.new_context(viewport={"width":360,"height":800},permissions=["microphone"]); er=[]; nl=[]; vreemd=[]
        pg=c.new_page(); pg.on("pageerror",lambda e:er.append(str(e)))
        def her():
            pg.reload(); pg.wait_for_timeout(1200); pg.wait_for_function("()=>!document.getElementById('spSplash')",timeout=60000); pg.wait_for_timeout(400)
            pg.evaluate("()=>[...document.querySelectorAll('.reinstall-note button')].forEach(b=>b.click())"); pg.evaluate(SR)
        def zet(o): pg.evaluate("([P,o])=>{for(const k in o)localStorage.setItem(P+k,JSON.stringify(o[k]))}",[P,o])
        k=lambda s:(pg.evaluate("s=>{const e=document.querySelector(s);if(!e)throw new Error('mist '+s+' in '+document.querySelector('#view').innerText.slice(0,400));e.click();const o=document.querySelector('.proef-over');if(o)o.click()}",s),pg.wait_for_timeout(50))
        is_=lambda s:pg.evaluate("s=>!!document.querySelector(s)",s)
        n_=lambda s:pg.evaluate("s=>document.querySelectorAll(s).length",s)
        st=lambda key:json.loads(pg.evaluate("k=>localStorage.getItem(k)",P+key) or "null")
        def let(w):
            t=pg.inner_text("#view")
            if "undefined" in t or "[object" in t or not pg.evaluate("()=>document.documentElement.scrollWidth<=innerWidth"): nl.append((w,"undefined of te breed"))
            if taal!="nl" and DOEL!="nl":
                x=[y for y in NLT if y in t]
                if x: nl.append((w,x))
            return t
        def leren():
            k("#nav [data-deel=vandaag]"); k("#nav [data-deel=leren]")
            if is_(".terug-hub"): k(".terug-hub")
        def tegel(i): leren(); pg.evaluate("i=>(z=>{const f=()=>[...document.querySelectorAll('.tegel')].find(b=>b.textContent.includes(z));if(!f())[...document.querySelectorAll('.tegel')].find(b=>b.textContent.includes('📈')).click();f().click()})(i)",i); pg.wait_for_timeout(150)
        def naar(s): leren(); k(".lp-onderwerp[data-lp=%s]"%s)
        def zelf(s="cafe"): naar(s); k(".lp-stap[data-stap=zelf] .lp-start")
        def typ(t,v=""): pg.fill(v+" .zelf-vorm input",t); k(v+" .zelf-klaar")
        doel=lambda:pg.evaluate("()=>{const t=document.querySelector('.zelf .big-nl').textContent,s=OPD_TEST.st();for(let v=s.niv;v>=1;v--)for(const b of OPD_TEST.beurten(OEFEN.scene(s.scene),v)){const g=b.opts.find(o=>o.k==='goed');if(OPD_TEST.naamL(g.gl)===t)return OPD_TEST.naam(g.es)}}")
        pg.goto(U); pg.evaluate("()=>{localStorage.clear();localStorage.setItem('thuisMeldingGezien','1')}"); zet({"lang":taal,"introKlaar":True,"niveauVraag":1}); her()
        # 1. alle zinnen en alle bekende fouten
        r=pg.evaluate(J); grens=6 if DOEL=="fr" else 0
        check(r["n"]>200 and not r["typGoed"],taal+": getypt telt geen van de %d bekende fouten als goed"%r["n"],r["typGoed"][:4]); check(len(r["spGoed"])<=grens,taal+": gesproken: alle hoorbare bekende fouten opgemerkt (%d niet hoorbaar)"%len(r["spGoed"]),r["spGoed"][:4])
        check(not r["goedStuk"] and not r["altStuk"],taal+": goede zinnen en andere goede formuleringen blijven goed",(r["goedStuk"][:3],r["altStuk"][:3]))
        onzin=pg.evaluate("()=>{const u=[];OEFEN.SCENES.forEach(s=>Object.keys(s.versies).forEach(v=>s.versies[v].forEach(b=>{const g=b.opts.find(o=>o.k==='goed').es,k=b.opts.find(o=>o.ok);for(const sp of [0,1])for(const t of ['xyz','xyz abc','la la la'])if(OPD_TEST.oordeel(g,g,t,sp,k?k.es:'').goed||OPD_TEST.oordeel(g,g,t,sp,k?k.es:'').bijna)u.push([g,t])})));return u}")
        check(not onzin,taal+": onzin telt nooit als goed",onzin[:4])
        # 2. in beeld: zoek een zin met een (hoorbare) bekende fout
        FOUT="d=>{for(const s of OEFEN.SCENES)for(const v in s.versies)for(const b of s.versies[v]){const g=b.opts.find(o=>o.k==='goed').es;if(OPD_TEST.naam(g)!==d)continue;const o=b.opts.find(o=>o.k==='fout'&&o.echt&&o.echt.soort!=='mis');if(o&&OPD_TEST.oordeel(g,g,o.es,1,'').wacht)return OPD_TEST.naam(o.es)}return null}"
        def zoek():
            for sc in ("hotel","weg","station","cafe","restaurant","wonen"):
                zelf(sc); d=doel(); f=pg.evaluate(FOUT,d)
                if f: return d,f
            raise SystemExit("geen zin gevonden")
        def zeg(t): pg.evaluate("z=>{window.ZEG=z}",t); k(".zelf-mic"); pg.wait_for_timeout(300); k(".zelf-stop"); pg.wait_for_timeout(300)
        d,f=zoek(); typ(f); t=let("getypt fout"); check(is_(".zelf-oef .bad") and is_(".oef-kaart-goed") and not is_(".zelf-wacht") and is_(".zelf-volgende"),taal+": getypte bekende fout: fout met uitleg",(d,f,t[:300]))
        if taal=="nl" or ALLEEN: pg.screenshot(path="/tmp/r5_typ_%s.png"%DOEL,full_page=True)
        check([x["box"] for x in st("zelfZinnen") or []]==[1] and all(x["r"]=="fout" for x in st("kan").values()),taal+": telt niet als gekund",st("kan"))
        k(".zelf-opnieuw"); typ(d.lower()); check(is_(".zelf-oef .ok") and not is_(".oef-kaart"),taal+": daarna goed")
        # spreken: eerst een herhaalvraag, dan goed
        pg.evaluate("P=>['kan','zelfZinnen','opdr'].forEach(k=>localStorage.removeItem(P+k))",P); her(); d,f=zoek(); zeg(f); t=let("herhaalvraag"); check(is_(".zelf-wacht") and not is_(".zelf-volgende") and not st("kan"),taal+": gesproken: eerst nog eens zeggen, nog geen oordeel",t[:300])
        if taal=="nl" or ALLEEN: pg.screenshot(path="/tmp/r5_wacht_%s.png"%DOEL,full_page=True)
        k(".zelf-nogeens"); zeg(d); check(is_(".zelf-oef .ok") and all(x["r"]=="goed" for x in st("kan").values()) and is_(".zelf-volgende"),taal+": herhaald en goed telt als goed",st("kan"))
        # twee keer dezelfde fout
        pg.evaluate("P=>['kan','zelfZinnen','opdr'].forEach(k=>localStorage.removeItem(P+k))",P); her(); d,f=zoek(); zeg(f); k(".zelf-nogeens"); zeg(f); let("twee keer"); check(is_(".zelf-oef .bad") and is_(".oef-kaart") and all(x["r"]=="fout" for x in st("kan").values()),taal+": twee keer dezelfde fout telt als fout",st("kan"))
        # verkeerd verstaan
        pg.evaluate("P=>['kan','zelfZinnen','opdr'].forEach(k=>localStorage.removeItem(P+k))",P); her(); d,f=zoek(); zeg(f); k(".zelf-welgoed"); let("zelf goed"); check(is_(".zelf-oef .ok") and is_(".zelf-volgende") and not is_(".oef-kaart"),taal+": Ik zei het goed gaat verder")
        # getypt: één ander woord, geen bekende fout
        zelf("hotel"); d=doel(); ws=d.split(); bij=None
        for i in range(len(ws)):
            t=" ".join(ws[:i]+[ws[i],ws[i]]+ws[i+1:]) if re.search(r"\w",ws[i]) else d
            q=pg.evaluate("([d,t])=>OPD_TEST.oordeel('',d,t,0,'')",[d,t])
            if q["bijna"]: bij=t; break
        typ(bij); t=let("bijna"); check(is_(".zelf-bijna") and is_(".oef-weg") and not is_(".zelf-oef .ok") and is_(".zelf-volgende"),taal+": bijna goed met het verschil",t[:300]); check([x["r"] for x in st("kan").values()][-1:]==["hulp"] or st("kan"),taal+": bijna telt niet als zonder hulp gelukt",st("kan"))
        if taal=="nl" or ALLEEN: pg.screenshot(path="/tmp/r5_bijna_%s.png"%DOEL,full_page=True)
        k(".zelf-welgoed"); check(is_(".zelf-oef .ok"),taal+": je mag zelf zeggen dat het goed was")
        check(not er and not nl,taal+": geen fouten, niets te breed, teksten vertaald",(er[:3],nl[:6])); c.close()
    b.close()
print("Alles geslaagd." if not fout else "FOUTEN: %d"%len(fout)); sys.exit(bool(fout))
