"""Ronde 2: Wat zou jij zeggen?, Dit kan ik nu en patronen in fouten.
Gebruik: python3 test-ronde2.py <adres> <opslagprefix> <doeltaal> [alleen deze gebruikerstaal]"""
import sys,json,datetime
from playwright.sync_api import sync_playwright
U,P,DOEL=sys.argv[1:4]; ALLEEN=sys.argv[4:]; fout=[]
def check(ok,w,i=""):
    print(("  ok  " if ok else "  FOUT ")+w+("" if ok else "  ("+str(i)[:500]+")"))
    if not ok: fout.append(w)
dag=lambda n:(datetime.date.today()+datetime.timedelta(n)).isoformat()
NLT=("Dit kan ik","geoefend","Wat zou jij","Probeer het","Weet ik nog","Bewaar","vaker mis","Later\n","minuten oefenen","Dezelfde situatie","Zo kan het","doelen gelukt","opfrissen","op te frissen")
with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome",headless=True,args=["--ignore-certificate-errors","--disable-3d-apis"])
    for taal in [t for t in ("nl","en","de","fr","es") if t!=DOEL and (not ALLEEN or t in ALLEEN)]:
        c=b.new_context(viewport={"width":360,"height":800}); er=[]; nl=[]
        def her(pg):
            pg.reload(); pg.wait_for_timeout(1200); pg.wait_for_function("()=>!document.getElementById('spSplash')",timeout=60000); pg.wait_for_timeout(400)
            pg.evaluate("()=>[...document.querySelectorAll('.reinstall-note button')].forEach(b=>b.click())")
        def nieuw(extra={}):
            pg=c.new_page(); pg.on("pageerror",lambda e:er.append(str(e))); pg.goto(U)
            o={"lang":taal,"introKlaar":True,"niveauVraag":1}; o.update(extra)
            pg.evaluate("([P,o])=>{localStorage.clear();localStorage.setItem('thuisMeldingGezien','1');for(const k in o)localStorage.setItem(P+k,JSON.stringify(o[k]))}",[P,o]); her(pg); return pg
        k=lambda s:(pg.evaluate("s=>{const e=document.querySelector(s);if(!e)throw new Error('mist '+s+' in '+document.querySelector('#view').innerText.slice(0,300));e.click()}",s),pg.wait_for_timeout(60))
        is_=lambda s:pg.evaluate("s=>!!document.querySelector(s)",s)
        st=lambda key:json.loads(pg.evaluate("k=>localStorage.getItem(k)",P+key) or "null")
        def let(w):
            t=pg.inner_text("#view")
            if "undefined" in t or "[object" in t or not pg.evaluate("()=>document.documentElement.scrollWidth<=innerWidth"): nl.append((w,"undefined of te breed"))
            if taal!="nl" and not (DOEL=="nl"):
                x=[y for y in NLT if y in t and not (taal=="en" and y=="Later\n")]
                if x: nl.append((w,x))
            return t
        def typ(t): pg.fill(".zelf-vorm input",t); k(".zelf-klaar")
        def naar(s="cafe"):
            k("#nav [data-deel=vandaag]"); k("#nav [data-deel=leren]")
            if is_(".terug-hub"): k(".terug-hub")
            k(".lp-onderwerp[data-lp=%s]"%s)
        doel=lambda:pg.evaluate("()=>{const t=document.querySelector('.zelf .big-nl').textContent,s=OPD_TEST.st();for(let v=s.niv;v>=1;v--)for(const b of OPD_TEST.beurten(OEFEN.scene(s.scene),v)){const g=b.opts.find(o=>o.k==='goed');if(OPD_TEST.naamL(g.gl)===t)return OPD_TEST.naam(g.es)}}")
        stand=lambda:pg.evaluate("()=>[...document.querySelectorAll('.doel-rij')].map(e=>+e.dataset.stand)")
        # 1. alle onderwerpen: drie doelen, een situatie en een voorbeeld dat bestaat
        pg=nieuw(); mis=pg.evaluate("()=>OEFEN.SCENES.flatMap(s=>{const f=[],b=r=>{const a=r.split('/');return (s.versies[a[0]]||[])[a[1]-1]};if(!DOELEN.sit[s.id]||!b(DOELEN.sit[s.id].b))f.push(s.id+' sit');const d=DOELEN.doel[s.id]||[];if(d.length!==3)f.push(s.id+' doelen');d.forEach(x=>x.b.forEach(r=>{if(!b(r)||!b(r).opts)f.push(s.id+' '+r)}));return f})"); check(not mis,taal+": elk onderwerp heeft drie doelen en een situatie",mis)
        # 2. situatie vooraf: niet beoordeeld, daarna Woorden
        naar(); check(stand()==[0,0,0],taal+": drie doelen, nog niet geoefend",stand()); let("onderwerp"); k(".lp-stap[data-stap=woorden] .lp-start"); t=let("vooraf")
        check(is_(".proef .proef-sit") and not is_(".quiz-list") and not is_(".proef-vb"),taal+": eerst zelf proberen, zonder voorbeeld",t[:200])
        if taal=="nl" or ALLEEN: pg.screenshot(path="/tmp/r2_voor_%s.png"%DOEL)
        typ("mijn poging"); check(not is_(".proef") and st("proef")["cafe"]["a"]=="mijn poging",taal+": poging bewaard, les begint",st("proef"))
        naar(); check(not is_(".proef-na"),taal+": nog niet terug tijdens de les"); k(".lp-stap[data-stap=woorden] .lp-start"); check(not is_(".proef"),taal+": situatie komt maar één keer vooraf")
        # 3. zeg het zelf begint met de doelen; zonder hulp gelukt = 2, met hulp = 1
        naar(); k(".lp-stap[data-stap=zelf] .lp-start"); refs=[]
        for i in range(3):
            d=doel(); refs.append(pg.evaluate("()=>{const t=document.querySelector('.zelf .big-nl').textContent;for(const b of OEFEN.scene('cafe').versies[1]){const g=b.opts.find(o=>o.k==='goed');if(OPD_TEST.naamL(g.gl)===t)return OPD_TEST.refVan(g.es)}}"))
            if i==1: k(".zelf-tip")
            typ("xyz" if i==2 else d)
            if i==2: k(".zelf-welgoed")
            if i<2: k(".zelf-volgende")
        check(sorted(refs)==["cafe/1/1","cafe/1/2","cafe/1/3"],taal+": eerst de zinnen van de doelen",refs)
        naar(); s=stand(); check(sorted(s)==[1,1,2],taal+": alleen zonder hulp telt als gelukt",s); t=let("doelen"); k(".terug-hub"); check(is_(".lp-onderwerp[data-lp=cafe] .lp-doel"),taal+": aantal doelen in de lijst"); let("lijst")
        # 4. na een week nog goed: blijft hangen; daarna fout: opfrissen
        gel=[r for r,x in st("kan").items() if x.get("d")][0]
        kan=st("kan"); kan[gel]["d"]=dag(-6); z=st("zelfZinnen"); [y.update(due="2030-01-01") for y in z]; dz=pg.evaluate("r=>{const a=r.split('/');return OEFEN.scene(a[0]).versies[a[1]][a[2]-1].opts.find(o=>o.k==='goed').es}",gel)
        def zet():
            for y in z:
                if y["id"]==dz: y.update(due="2020-01-01",box=2)
            pg.evaluate("([a,x,b,y])=>{localStorage.setItem(a,x);localStorage.setItem(b,y)}",[P+"kan",json.dumps(kan),P+"zelfZinnen",json.dumps(z)]); her(pg); k("#nav [data-deel=vandaag]")
        es=[y["es"] for y in z if y["id"]==dz][0]
        zet(); typ(es); naar(); check(max(stand())==2,taal+": na zes dagen nog niet",stand())
        kan[gel]["d"]=dag(-7); zet(); typ(es); naar(); check(max(stand())==3,taal+": na zeven dagen blijft het hangen",stand()); let("boom")
        if taal=="nl" or ALLEEN: pg.evaluate("()=>{document.querySelector('.doelen').scrollIntoView();scrollBy(0,-160)}"); pg.screenshot(path="/tmp/r2_doel_%s.png"%DOEL)
        kan=st("kan"); zet(); typ("xyz"); naar(); check(max(stand())==3 and "↻" in pg.inner_text(".doelen"),taal+": later fout: opfrissen, doel blijft staan",pg.inner_text(".doelen")); let("opfrissen")
        # 5. situatie achteraf, op de onderwerppagina en op het eindscherm
        pg.evaluate("([a,b])=>localStorage.setItem(a,b)",[P+"opdr",json.dumps({"cafe":{"stap":14,"klaar":True,"v":3}})]); her(pg); naar(); check(is_(".proef-na .zelf-vorm"),taal+": achteraf dezelfde situatie"); let("achteraf"); typ("mijn nieuwe zin"); t=let("naast elkaar")
        check("mijn poging" in t and "mijn nieuwe zin" in t and is_(".proef-vb"),taal+": beide pogingen en een voorbeeld",t[:400])
        if taal=="nl" or ALLEEN: pg.evaluate("()=>{document.querySelector('.proef-na').scrollIntoView();scrollBy(0,-160)}"); pg.screenshot(path="/tmp/r2_na_%s.png"%DOEL)
        k(".proef-weer"); typ("derde zin"); check(st("proef")["cafe"]["b"]=="derde zin" and st("proef")["cafe"]["a"]=="mijn poging",taal+": opnieuw doen kan",st("proef"))
        naar("hotel"); k(".lp-stap[data-stap=woorden] .lp-start"); k(".proef-over"); check(st("proef")["hotel"]["a"]=="" and is_(".opd"),taal+": weet ik nog niet mag"); pg.evaluate("()=>{OPD_TEST.st().klaar=true;OPD_TEST.render()}"); check(is_(".proef-na .zelf-vorm") and is_(".doelen"),taal+": situatie en doelen op het eindscherm"); typ("abc"); let("eind")
        # wie al bezig was, krijgt de situatie niet meer vooraf
        pg=nieuw({"opdr":{"cafe":{"stap":3,"klaar":False,"v":3}}}); naar(); k(".lp-stap[data-stap=woorden] .lp-start"); check(not is_(".proef"),taal+": wie al bezig was, wordt niet gestoord"); naar(); check(stand()==[0,0,0] and not is_(".proef-na"),taal+": geen achteraf zonder vooraf")
        # 6. patronen: elke regel uit alle gesprekken, drie keer fout
        pg=nieuw(); regels=pg.evaluate("()=>{const u={};OEFEN.SCENES.forEach(s=>Object.values(s.versies).forEach(v=>v.forEach(b=>b.opts.forEach(o=>{if(o.echt&&o.echt.regel&&o.echt.soort!=='mis')(u[o.echt.regel]=u[o.echt.regel]||[]).push([o.echt,o.gl])}))));window.R=u;return Object.entries(u).map(([r,l])=>[r,l.length]).sort((a,b)=>b[1]-a[1])}")
        k("#nav [data-deel=vandaag]"); check(not is_(".patroon"),taal+": geen kaart zonder fouten")
        zonder=[]; met=0
        for r,n in regels:
            pg.evaluate("r=>{for(let i=0;i<2;i++)OPD_TEST.foutErbij(...R[r][0]);OPD_TEST.render()}",r)
            if is_(".patroon"): nl.append((r,"kaart na twee fouten"))
            pg.evaluate("r=>{OPD_TEST.foutErbij(...R[r][0]);OPD_TEST.render()}",r)
            if not is_(".patroon"):
                zonder.append([r,n]); pg.evaluate("k=>localStorage.removeItem(k)",P+"foutTel"); continue
            met+=1; let("patroon "+r)
            if met==1 and (taal=="nl" or ALLEEN): pg.evaluate("()=>{document.querySelector('.patroon').scrollIntoView();scrollBy(0,-160)}"); pg.screenshot(path="/tmp/r2_pat_%s.png"%DOEL)
            if met<=6 or n<8:
                k(".patroon-oefen"); let("uitleg "+r); k(".kp-oefen"); q=0
                while is_(".quiz-list"):
                    a=pg.evaluate("()=>[...document.querySelectorAll('.quiz-list button')].map(b=>b.textContent)")
                    if len(set(a))!=2: nl.append((r,a))
                    k(".quiz-list button[data-goed='1']"); let("vraag "+r); k(".kp-volgende"); q+=1
                if not 3<=q<=8: nl.append((r,"vragen",q))
                k(".kp-verder")
                if not pg.evaluate("()=>OPD_TEST.tab()==='vandaag'"): nl.append((r,"niet terug bij Vandaag"))
                if is_(".patroon") or r in (st("foutTel") or {}): nl.append((r,"kaart blijft na goed oefenen"))
            else:
                k(".patroon-later")
                if is_(".patroon"): nl.append((r,"later werkt niet"))
                pg.evaluate("r=>{OPD_TEST.foutErbij(...R[r][0]);OPD_TEST.render()}",r)
                if not is_(".patroon"): nl.append((r,"komt niet terug na nieuwe fout"))
                pg.evaluate("k=>{localStorage.removeItem(k);OPD_TEST.render()}",P+"foutTel")
        check(met>=len(regels)*0.4 and all(n<4 for r,n in zonder),"%s: patroonkaart voor %d van %d regels (de andere hebben te weinig zinnen)"%(taal,met,len(regels)),zonder)
        # te weinig goed: de kaart blijft
        r=regels[0][0]; pg.evaluate("r=>{for(let i=0;i<3;i++)OPD_TEST.foutErbij(...R[r][0]);OPD_TEST.render()}",r); k(".patroon-oefen"); k(".kp-oefen")
        while is_(".quiz-list"): k(".quiz-list button[data-goed='0']"); k(".kp-volgende")
        let("te weinig"); k(".kp-verder"); check(is_(".patroon"),taal+": niet gelukt: de kaart blijft")
        check(not er and not nl,taal+": geen fouten, niets te breed, teksten vertaald",(er[:3],nl[:6])); c.close()
    b.close()
print("Alles geslaagd." if not fout else "FOUTEN: %d"%len(fout)); sys.exit(bool(fout))
