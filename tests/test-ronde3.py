"""Ronde 3: onverwachte wending, echt lezen en Mijn taaloverzicht (met pdf).
Gebruik: python3 test-ronde3.py <adres> <opslagprefix> <doeltaal> [alleen deze gebruikerstaal]"""
import sys,json,re,subprocess,datetime
from playwright.sync_api import sync_playwright
U,P,DOEL=sys.argv[1:4]; ALLEEN=sys.argv[4:]; fout=[]
def check(ok,w,i=""):
    print(("  ok  " if ok else "  FOUT ")+w+("" if ok else "  ("+str(i)[:500]+")"))
    if not ok: fout.append(w)
dag=lambda n:(datetime.date.today()+datetime.timedelta(n)).isoformat()
NLT=("Onverwachte","Echt lezen","Je kent het","Komt vrij","Zo begint","En dan","Wat zeg je","Vertaling","Dat past niet","Niet helemaal","taaloverzicht","Naam","Datum","De doelen","Eigen oefen","Hier staat","Nog niets","Bewaar of","begrepen","Gereageerd","gehaald")
HTM="v=>{const s={};for(let i=1;i<=1;i++)s['n'+i]={keer:1,beste:100,gehaald:true};return s}"
with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome",headless=True,args=["--ignore-certificate-errors","--disable-3d-apis"])
    for taal in [t for t in ("nl","en","de","fr","es") if t!=DOEL and (not ALLEEN or t in ALLEEN)]:
        c=b.new_context(viewport={"width":360,"height":800},accept_downloads=True); er=[]; nl=[]
        pg=c.new_page(); pg.on("pageerror",lambda e:er.append(str(e)))
        def her():
            pg.reload(); pg.wait_for_timeout(1200); pg.wait_for_function("()=>!document.getElementById('spSplash')",timeout=60000); pg.wait_for_timeout(400)
            pg.evaluate("()=>[...document.querySelectorAll('.reinstall-note button')].forEach(b=>b.click())")
        def zet(o): pg.evaluate("([P,o])=>{for(const k in o)localStorage.setItem(P+k,JSON.stringify(o[k]))}",[P,o])
        k=lambda s:(pg.evaluate("s=>{const e=document.querySelector(s);if(!e)throw new Error('mist '+s+' in '+document.querySelector('#view').innerText.slice(0,300));e.click()}",s),pg.wait_for_timeout(50))
        is_=lambda s:pg.evaluate("s=>!!document.querySelector(s)",s)
        st=lambda key:json.loads(pg.evaluate("k=>localStorage.getItem(k)",P+key) or "null")
        def let(w):
            t=pg.inner_text("#view")
            if "undefined" in t or "[object" in t or not pg.evaluate("()=>document.documentElement.scrollWidth<=innerWidth"): nl.append((w,"undefined of te breed"))
            if taal!="nl" and DOEL!="nl":
                x=[y for y in NLT if re.search(r"\b"+y,t) and not (taal=="de" and y in("Datum",))]
                if x: nl.append((w,x))
            return t
        def leren():
            k("#nav [data-deel=vandaag]"); k("#nav [data-deel=leren]")
            if is_(".terug-hub"): k(".terug-hub")
        def naar(s): leren(); k(".lp-onderwerp[data-lp=%s]"%s)
        pg.goto(U); pg.evaluate("()=>{localStorage.clear();localStorage.setItem('thuisMeldingGezien','1')}"); zet({"lang":taal,"introKlaar":True,"niveauVraag":1}); her()
        ids=pg.evaluate("()=>OEFEN.SCENES.map(s=>s.id)")
        # leeg overzicht; wending op slot, lezen open
        leren(); pg.evaluate("()=>(z=>{const f=()=>[...document.querySelectorAll('.tegel')].find(b=>b.textContent.includes(z));if(!f())[...document.querySelectorAll('.tegel')].find(b=>b.textContent.includes('📈')).click();f().click()})('📄')"); pg.wait_for_timeout(80); let("leeg overzicht"); check(is_(".ov-leeg") and not is_(".ov-pdf"),taal+": leeg overzicht zonder pdf-knop"); k(".terug-ov")
        naar("cafe"); let("onderwerp"); check(is_("[data-ex=wending] .ex-slot") and not is_("[data-ex=wending] .ex-start") and is_("[data-ex=lezen] .ex-start"),taal+": wending pas na het gesprek, lezen meteen")
        # gesprek echt halen op niveau 1, dan komt de wending vrij
        o=pg.evaluate("()=>{const s={};OEFEN.SCENES.forEach(x=>{s[x.id]={n1:{keer:1,beste:100,gehaald:true}}});return s}")
        sleutel=pg.evaluate("P=>{const k=Object.keys(localStorage).filter(x=>x.startsWith(P));return k}",P)
        zet({"oefen":o}); her(); naar("cafe")
        if not is_("[data-ex=wending] .ex-start"): check(False,taal+": wending vrij na gehaald gesprek",sleutel)
        # elk onderwerp: lezen en wending, twee keer goed
        for i in ids:
            naar(i); k("[data-ex=lezen] .ex-start"); t=let("lezen "+i)
            if i=="hotel" and (taal=="nl" or ALLEEN): pg.screenshot(path="/tmp/r3_lees_%s.png"%DOEL)
            vol=[]
            for q in range(2):
                a=pg.evaluate("()=>[...document.querySelectorAll('.quiz-list button')].map(b=>b.textContent)")
                if len(set(a))!=3: nl.append((i,a))
                if is_(".lees-vert"): nl.append((i,"vertaling te vroeg"))
                k(".quiz-list button[data-goed='1']"); let("lezen antwoord "+i); k(".ex-volgende")
            let("lezen eind "+i)
            if not(is_(".lees-vert") and is_(".ex-einde .ok")): nl.append((i,"lezen eind"))
            k(".ex-klaar")
            if "✓" not in pg.inner_text("[data-ex=lezen]"): nl.append((i,"geen vinkje lezen"))
            k("[data-ex=wending] .ex-start"); let("wending "+i)
            if is_(".ex-vert"): nl.append((i,"vertaling te vroeg"))
            k(".ex-vertaal"); 
            if not is_(".ex-vert"): nl.append((i,"vertaling na tik"))
            k(".quiz-list button[data-goed='%d']"%(0 if i=="taxi" else 1)); let("wending keuze "+i)
            if i=="hotel" and (taal=="nl" or ALLEEN): pg.screenshot(path="/tmp/r3_wend_%s.png"%DOEL,full_page=False)
            k(".ex-verder"); let("wending zelf "+i); d=pg.evaluate("([i,d])=>EXTRA.wending[i].g2[d]",[i,DOEL])
            pg.fill(".zelf-vorm input",re.sub(r"[?!.,¿¡;]","",d).lower()); k(".zelf-klaar")
            if not is_(".zelf-oef .ok"): nl.append((i,"goede zin afgekeurd",d))
            k(".ex-af"); let("wending eind "+i)
            if is_(".ex-einde .ok")!=(i!="taxi"): nl.append((i,"wending eind"))
            k(".ex-klaar")
            if ("✓" in pg.inner_text("[data-ex=wending] .sec-title"))!=(i!="taxi"): nl.append((i,"vinkje wending"))
        check(len(st("lezen"))==16 and all(x["g"]==2 for x in st("lezen").values()),taal+": 16 teksten met twee vragen")
        w=st("wending"); check(len(w)==16 and w["taxi"]["g"]==1 and sum(x["g"]==2 for x in w.values())==15,taal+": 16 wendingen, een fout telt niet als gelukt",w)
        check(len(st("zelfZinnen"))==16,taal+": gezegde zinnen komen terug bij Vandaag",len(st("zelfZinnen") or []))
        # mindere ronde neemt niets af
        naar("cafe"); k("[data-ex=lezen] .ex-start")
        for q in range(2): k(".quiz-list button[data-goed='0']"); k(".ex-volgende")
        let("lezen fout"); check(not is_(".ex-einde .ok") and st("lezen")["cafe"]["g"]==2,taal+": gehaald blijft gehaald"); k("#nav [data-deel=leren]"); check(not is_(".ex"),taal+": Leren brengt je terug")
        # overzicht met doelen, datums en pdf
        kan={i+"/1/"+str(n):{"r":"goed","d":dag(-9),**({"b":dag(-1)} if n==1 else {})} for i in ids for n in (1,2,3)}; kan["cafe/1/2"]={"r":"hulp"}; kan["hotel/1/2"]["r"]="fout"
        zet({"kan":kan,"ovNaam":"Zoë Müller-Łódź (test)"}); her(); leren(); pg.evaluate("()=>(z=>{const f=()=>[...document.querySelectorAll('.tegel')].find(b=>b.textContent.includes(z));if(!f())[...document.querySelectorAll('.tegel')].find(b=>b.textContent.includes('📈')).click();f().click()})('📄')"); pg.wait_for_timeout(80); t=let("overzicht")
        if taal=="nl" or ALLEEN: pg.screenshot(path="/tmp/r3_ov_%s.png"%DOEL)
        check("47 " in t and ": 16" in t,taal+": telt 47 van 48 doelen, 16 na een week",t[:500])
        with pg.expect_download() as dl: k(".ov-pdf")
        f="/tmp/ov_%s_%s.pdf"%(DOEL,taal); dl.value.save_as(f); check(re.fullmatch(r"SpeechPartner-\w\w-\d{4}-\d\d-\d\d\.pdf",dl.value.suggested_filename),taal+": bestandsnaam",dl.value.suggested_filename)
        r=subprocess.run(["pdftotext","-layout",f,"-"],capture_output=True,text=True); tx=re.sub(r"\s+"," ",r.stdout)
        regels=pg.evaluate("()=>[...document.querySelectorAll('.ov-blad > div')].map(e=>e.textContent)")
        plat=lambda s:re.sub(r"\s+"," ",s.replace("Ł","L").replace("ź","z").replace("’","'")).strip()
        mis=[x for x in regels if plat(x) not in plat(tx)]
        check(not r.stderr.strip() and not mis,taal+": pdf leesbaar en compleet (%d regels)"%len(regels),(r.stderr[:200],mis[:3]))
        q=subprocess.run(["pdfinfo",f],capture_output=True,text=True); check("Pages:" in q.stdout and not q.stderr.strip(),taal+": pdf geldig",q.stderr[:200])
        check(not is_(".ov-letters"),taal+": geen melding bij Latijnse naam"); pg.fill(".ov-naam input","محمد"); pg.evaluate("()=>document.querySelector('.ov-naam input').dispatchEvent(new Event('change'))"); pg.wait_for_timeout(80); let("ander schrift"); check(is_(".ov-letters"),taal+": melding bij een naam in ander schrift")
        check(not er and not nl,taal+": geen fouten, niets te breed, teksten vertaald",(er[:3],nl[:6])); c.close()
    b.close()
print("Alles geslaagd." if not fout else "FOUTEN: %d"%len(fout)); sys.exit(bool(fout))
