"""Ronde 1: klaar betekent gekund, zinnen vanzelf herhalen, hulp in drie treden.
Gebruik: python3 test-ronde1.py <adres> <opslagprefix> <doeltaal> [alleen deze gebruikerstaal]"""
import sys,json
from playwright.sync_api import sync_playwright
U,P,DOEL=sys.argv[1:4]; ALLEEN=sys.argv[4:]; fout=[]
def check(ok,w,i=""):
    print(("  ok  " if ok else "  FOUT ")+w+("" if ok else "  ("+str(i)[:500]+")"))
    if not ok: fout.append(w)
DATUM="d=>{const t=new Date(Date.now()+d*864e5);return t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0')}"
with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome",headless=True,args=["--ignore-certificate-errors","--disable-3d-apis"])
    for taal in [t for t in ("nl","en","de","fr","es") if t!=DOEL and (not ALLEEN or t in ALLEEN)]:
        c=b.new_context(viewport={"width":360,"height":800}); er=[]; nl=[]
        def nieuw(extra={}):
            c.clear_cookies(); pg=c.new_page(); pg.on("pageerror",lambda e:er.append(str(e))); pg.goto(U)
            o={"lang":taal,"introKlaar":True,"niveauVraag":1}; o.update(extra)
            pg.evaluate("([P,o])=>{localStorage.clear();localStorage.setItem('thuisMeldingGezien','1');for(const k in o)localStorage.setItem(P+k,JSON.stringify(o[k]))}",[P,o]); her(pg); return pg
        def her(pg):
            pg.reload(); pg.wait_for_timeout(1200); pg.wait_for_function("()=>!document.getElementById('spSplash')",timeout=60000); pg.wait_for_timeout(400)
            pg.evaluate("()=>[...document.querySelectorAll('.reinstall-note button')].forEach(b=>b.click())")
        # ronde 2: vóór Woorden komt eerst Wat zou jij zeggen?; hier overgeslagen
        k=lambda s:(pg.evaluate("s=>{const e=document.querySelector(s);if(!e)throw new Error('mist '+s+' in '+document.querySelector('#view').innerText.slice(0,300));e.click();const o=document.querySelector('.proef-over');if(o)o.click()}",s),pg.wait_for_timeout(60))
        is_=lambda s:pg.evaluate("s=>!!document.querySelector(s)",s)
        st=lambda key:json.loads(pg.evaluate("k=>localStorage.getItem(k)",P+key) or "null")
        def let(w):
            t=pg.inner_text("#view")
            if "undefined" in t or not pg.evaluate("()=>document.documentElement.scrollWidth<=innerWidth"): nl.append((w,"undefined of te breed"))
            if taal=="es" and any(x in t for x in ("Nog oefenen","Lukt het","Meer hulp","Toon de zin","woorden ·","nog niet gedaan","zei het goed")): nl.append((w,"Nederlands"))
            return t
        def typ(t): pg.fill(".zelf-vorm input",t); k(".zelf-klaar")
        def antwoord(goed):
            """beantwoord de opdracht op het scherm en geef het aantal vragen terug"""
            n=0
            while True:
                s=pg.evaluate("OPD_TEST.stappen[OPD_TEST.st().stap]"); n+=1
                if s=="volgorde":
                    v=pg.evaluate("()=>{const c=[...OPD_TEST.st().chips].sort((a,b)=>a-b);return c}")
                    for ci in (v if goed else v[::-1]): pg.evaluate("ci=>{const s=OPD_TEST.st(),v=s.chips.filter(x=>s.gelegd.indexOf(x)<0);document.querySelectorAll('.opd-woorden button')[v.indexOf(ci)].click()}",ci)
                elif s=="verbeter":
                    pl=pg.evaluate("OPD_TEST.plekNu()"); m=pg.evaluate("document.querySelectorAll('.opd-verbeter button').length")
                    i=pl[0] if goed else next((x for x in range(m) if not pl[0]<=x<=pl[1]),0); pg.evaluate("i=>document.querySelectorAll('.opd-verbeter button')[i].click()",i)
                elif s=="zelf":
                    if goed:
                        # zoek de voorbeeldzin via de betekenis
                        d=doel(); typ(d)
                    else: typ("xyz")
                    if is_(".zelf-volgende"): k(".zelf-volgende"); continue
                elif is_(".quiz-list button"):
                    pg.evaluate("g=>{const o=OPD_TEST.st().opts,i=o.findIndex(x=>x.k===(g?'goed':'fout'));document.querySelectorAll('.quiz-list button')[i].click()}",goed)
                if is_(".opd-volgende"): k(".opd-volgende"); continue
                return n
        doel=lambda:pg.evaluate("()=>{const t=document.querySelector('.zelf .big-nl').textContent,s=OPD_TEST.st();for(let v=s.niv;v>=1;v--)for(const b of OPD_TEST.beurten(OEFEN.scene(s.scene),v)){const g=b.opts.find(o=>o.k==='goed');if(OPD_TEST.naamL(g.gl)===t)return OPD_TEST.naam(g.es)}}")
        def loop(goed):
            """hele onderwerp doorlopen; goed(soort) zegt of het antwoord goed moet zijn"""
            tel={}
            while not pg.evaluate("!!OPD_TEST.st().klaar"):
                s=pg.evaluate("OPD_TEST.stappen[OPD_TEST.st().stap]"); let(s); tel[s]=antwoord(goed(s)); let(s+" na"); pg.evaluate("()=>[...document.querySelectorAll('.opd-knoppen button')].pop().click()"); pg.wait_for_timeout(30)
            return tel
        def stand(): return pg.evaluate("()=>Object.fromEntries([...document.querySelectorAll('.lp-stap:not(.lp-basis)')].map(e=>[e.dataset.stap,e.classList.contains('klaar')?'klaar':e.classList.contains('nog')?'nog':'']))")
        def naar(s="cafe"):
            k("#nav [data-deel=vandaag]"); k("#nav [data-deel=leren]")
            if is_(".terug-hub"): k(".terug-hub")
            if is_(".lp-onderwerp"): k(".lp-onderwerp[data-lp=%s]"%s)
        S5=["woorden","begrijpen","fouten","volgorde","zelf"]
        # 1. alles fout: niets krijgt een vinkje, alles nog oefenen, doorgaan kan
        pg=nieuw(); naar(); k(".lp-stap[data-stap=woorden] .lp-start"); tel=loop(lambda s:False); e=let("eind fout")
        check(tel["woordinvul"]>=3 and tel["volgorde"]>=2,taal+": meer vragen bij Woorden en Woordvolgorde",tel)
        check(pg.evaluate("()=>document.querySelectorAll('.opd-meld.nog').length")==5 and is_(".opd-naar-oef button"),taal+": eindscherm: vijf keer nog oefenen, gesprek mag",e[:300])
        naar(); s=stand(); check(all(s[x]=="nog" for x in S5) and s["gesprek"]=="",taal+": alles fout geeft geen enkel vinkje",s); let("onderwerp"); 
        check(pg.evaluate("()=>document.querySelector('.lp-stap.nu').dataset.stap")=="gesprek",taal+": eerst wat nog niet gedaan is")
        check(st("opdr")["cafe"]["klaar"] is False,taal+": onderwerp niet voltooid",st("opdr"))
        # 2. één deel over: Woorden goed doen geeft alleen daar een vinkje, met melding
        k(".lp-stap[data-stap=woorden] .lp-start"); pg.evaluate("()=>[...document.querySelectorAll('.opd-knoppen button')].pop().click()"); antwoord(True); pg.evaluate("()=>[...document.querySelectorAll('.opd-knoppen button')].pop().click()"); pg.wait_for_timeout(50)
        check(is_(".opd-meld.klaar[data-stap=woorden]"),taal+": melding na de stap"); let("melding"); naar(); s=stand(); check(s["woorden"]=="klaar" and s["fouten"]=="nog",taal+": vinkje alleen waar het lukte",s)
        # 3. een gehaald vinkje blijft bij een mindere ronde
        k(".lp-stap[data-stap=woorden] .lp-start"); pg.evaluate("()=>[...document.querySelectorAll('.opd-knoppen button')].pop().click()"); antwoord(False); naar(); check(stand()["woorden"]=="klaar",taal+": gehaald vinkje blijft",stand())
        # 4. los deel telt niet voor de andere delen, en alles goed is voltooid
        naar("hotel"); k(".lp-stap[data-stap=zelf] .lp-start"); antwoord(True); pg.evaluate("()=>[...document.querySelectorAll('.opd-knoppen button')].pop().click()"); naar("hotel"); s=stand(); check(s["zelf"]=="klaar" and s["woorden"]=="" and s["fouten"]=="",taal+": alleen het gedane deel telt",s)
        naar("taxi"); k(".lp-stap[data-stap=woorden] .lp-start"); loop(lambda s:s!="antwoord3"); check(not is_(".opd-meld"),taal+": eindscherm zonder openstaande stappen"); naar("taxi"); s=stand(); check(all(s[x]=="klaar" for x in S5) and st("opdr")["taxi"]["klaar"],taal+": één fout mag",s)
        # 5. zinnen onthouden, morgen terug
        z=st("zelfZinnen"); check(len(z)>=8 and all(x["box"]==1 for x in z) and all(x["due"]==pg.evaluate(DATUM,1) for x in z),taal+": zinnen komen morgen terug",z[:2])
        k("#nav [data-deel=vandaag]"); let("vandaag"); check(is_(".zeg-weer") and not is_(".zeg-weer .zelf-vorm"),taal+": vandaag nog niets")
        for i,x in enumerate(z): x["due"]="2020-01-%02d"%(i+1); x["box"]=3 if i==0 else 2 if i==1 else 5 if i==2 else 1
        while len(z)<12: z.append(dict(z[-1],id=z[-1]["id"]+"x",due="2020-02-01"))
        pg=nieuw({"zelfZinnen":z}); k("#nav [data-deel=vandaag]"); t=let("terug"); check("(8)" in t,taal+": hoogstens acht per dag",t[:200])
        nu=lambda i:next((x for x in st("zelfZinnen") if x["id"]==z[i]["id"]),None)
        typ(z[0]["es"]); let("goed"); x=nu(0); check(is_(".zeg-weer .ok") and x["box"]==4 and x["due"]==pg.evaluate(DATUM,8),taal+": goed: volgende keer na 8 dagen",x); k(".zh-volgende")
        # hulp in drie treden
        k(".zelf-tip"); h=let("tip1"); check(is_(".zelf-hint") and not is_(".zelf-begin") and not is_(".zelf-heel"),taal+": trede 1 is een tip",h[-200:])
        if taal=="nl": pg.screenshot(path="/tmp/r1_tip_%s.png"%DOEL,full_page=True)
        k(".zelf-tip"); let("tip2"); check(is_(".zelf-begin") and pg.inner_text(".zelf-begin")!=z[1]["es"],taal+": trede 2 is het begin")
        typ(z[1]["es"]); x=nu(1); check(x["box"]==2 and x["due"]==pg.evaluate(DATUM,2),taal+": met hulp goed: zelfde tussentijd",x); k(".zh-volgende")
        typ(z[2]["es"]); check(nu(2) is None,taal+": na 16 dagen goed: geleerd"); k(".zh-volgende")
        k(".zelf-tip"); k(".zelf-tip"); k(".zelf-tip"); let("tip3"); check(is_(".zelf-heel") and not is_(".zelf-tip"),taal+": trede 3 is de hele zin"); typ(z[3]["es"]); check(nu(3)["box"]==1 and not is_(".zelf-welgoed"),taal+": zin afgekeken: morgen weer",nu(3)); k(".zh-volgende")
        q=st("zelfZinnen"); [y.update(box=3) for y in q if y["id"]==z[4]["id"]]; pg.evaluate("([k,v])=>localStorage.setItem(k,v)",[P+"zelfZinnen",json.dumps(q)]); her(pg); k("#nav [data-deel=vandaag]")
        typ("xyz"); let("fout"); check(nu(4)["box"]==1 and is_(".zelf-welgoed"),taal+": fout: morgen weer",nu(4))
        k(".zelf-welgoed"); check(nu(4)["box"]==3 and is_(".zeg-weer .ok"),taal+": zelf goedgekeurd: zelfde tussentijd",nu(4)); let("zelf goed"); k(".zh-volgende")
        typ("xyz"); k(".zelf-opnieuw"); typ(z[5]["es"]); check(is_(".zeg-weer .ok") and nu(5)["box"]==1,taal+": opnieuw proberen verandert de herhaling niet",nu(5)); k(".zh-volgende")
        for i in range(2): typ("xyz"); k(".zh-volgende")
        check(not is_(".zeg-weer .zelf-vorm"),taal+": na acht zinnen klaar voor vandaag",let("acht"))
        # 6. oude voortgang blijft staan, ook na een mislukte nieuwe ronde
        pg=nieuw({"opdr":{"cafe":{"stap":14,"klaar":True,"v":3},"taxi":{"stap":7,"klaar":False,"v":3}}}); naar(); s=stand(); check(all(s[x]=="klaar" for x in S5),taal+": oude voortgang blijft",s)
        k(".lp-stap[data-stap=fouten] .lp-start"); loop(lambda s:False); naar(); s=stand(); check(all(s[x]=="klaar" for x in S5),taal+": ook na opnieuw oefenen",s)
        naar("taxi"); s=stand(); check([s[x] for x in S5]==["klaar","klaar","","",""],taal+": half onderwerp klopt",s); k(".lp-stap[data-stap=fouten] .lp-start"); loop(lambda s:True); naar("taxi"); s=stand(); check(all(s[x]=="klaar" for x in S5),taal+": half onderwerp afgemaakt",s)
        check(not er and not nl,taal+": geen fouten, niets te breed, teksten vertaald",(er[:3],nl[:6])); c.close()
    b.close()
print("Alles geslaagd." if not fout else "FOUTEN: %d"%len(fout)); sys.exit(bool(fout))
