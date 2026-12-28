"""Ronde 16: Fouten als lopende zin; Herhalen uit eigen voortgang en niveau. Gebruik: python3 test-ronde16.py <adres> <opslagprefix> <doeltaal>. WebKit (iPhone) en Chrome."""
import sys,os,json,time
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"test-ronde12.py"),encoding="utf8").read(); exec(src[:src.index("with sync_playwright() as p:")])
T5=["es","nl","en","de","fr"]; D=T5.index(DOEL)
SLECHT=["Vanir a comer la espanyana.","Ik gaan de espanyana eten.","They goes eat the espanyana.","Sie gehen die Espanyana essen gehen.","Ils va manger la espanyana."][D]
get=lambda pg,k:json.loads(pg.evaluate("k=>localStorage.getItem(k)||'null'",P+k))
def zet(pg,**x):
    pg.evaluate("([P,x])=>{for(const k in x){if(x[k]===null)localStorage.removeItem(P+k);else localStorage.setItem(P+k,JSON.stringify(x[k]))}}",[P,x])
def tik(pg,s): pg.evaluate("s=>document.querySelector(s).click()",s); pg.wait_for_timeout(100)
lijst=lambda pg:pg.evaluate("()=>SP_HH.lijst()")
def vandaag(pg): pg.evaluate("()=>{SP_HH.S().herhaal=null;document.querySelector('#nav [data-deel=vandaag]').click();SP_HH.render()}"); pg.wait_for_timeout(250)
kaart=lambda pg:pg.evaluate("()=>document.querySelector('.card.herhaal').innerText")
dag=lambda n:time.strftime("%Y-%m-%d",time.localtime(time.time()+n*86400))
VOL=lambda *w:{"stap":14,"klaar":True,"v":3,"o":0,"s":{k:[4,4] for k in w}}
ALLE=["woordinvul","betekenis","antwoord1","antwoord2","foutzoek1","antwoord3","foutzoek2","verbeter","volgorde","zelf"]
def fouten_scherm(pg,ok):
    pg.evaluate("()=>{const S=SP_HH.S();document.querySelector('#nav [data-deel=leren]').click()}"); pg.wait_for_timeout(200)
with sync_playwright() as p:
    for naam,b in (("iPhone",p.webkit.launch(headless=True)),("computer",p.chromium.launch(channel="chrome",headless=True,args=["--disable-3d-apis","--ignore-certificate-errors"]))):
        print(naam); c,pg=maak(b)
        # 1. geen voortgang: nieuwe woorden op eigen niveau, nooit iets uit de vertaalbalk
        zet(pg,mijnZinnen=[{"es":SLECHT,"eigen":"Ze gaan Spanyana eten.","d":dag(0),"box":0,"due":dag(0)}]); l=lijst(pg)
        check(len(l)==5 and all(x.get("nieuw") for x in l) and SLECHT not in [x["es"] for x in l],"niets gedaan: vijf nieuwe woorden, niet de zin uit de vertaalbalk",l)
        check(len({(x["id"],x["v"]) for x in l})==1 and l[0]["v"]==1,"op niveau 1, uit één onderwerp",l); vandaag(pg); check("espanyana" not in kaart(pg).lower() and l[0]["eigen"] in kaart(pg),"de kaart toont het",kaart(pg))
        zet(pg,niveau=3); pg=open_(pg); l=lijst(pg); check(l and all(x["v"]==3 for x in l),"gevorderd gekozen: woorden van niveau 3",l); zet(pg,niveau=0); pg=open_(pg); l=lijst(pg); check(l and all(x["v"]==1 for x in l),"nog nooit gesproken: niveau 1",l)
        if DOEL=="es": check(l[0]["wat"]=="basis","Spaans, nog nooit gesproken: eerst de basiszinnen",l)
        # 2. voortgang: woorden en zinnen van wat je gedaan hebt
        sc=pg.evaluate("()=>OEFEN.SCENES.slice(0,3).map(s=>s.id)"); zet(pg,niveau=None,opdr={sc[1]:VOL(*ALLE)},lpLaatst=sc[1]); pg=open_(pg); l=lijst(pg)
        check(len(l)==5 and all(x["id"]==sc[1] and not x.get("nieuw") for x in l) and {x["wat"] for x in l}=={"woord","zin"},"onderwerp gedaan: woorden en zinnen daaruit",l)
        zet(pg,opdr={sc[1]:{"stap":2,"klaar":False,"v":3,"o":0,"s":{"woordinvul":[4,4]}}}); pg=open_(pg); l=lijst(pg); check(all(x["wat"]!="zin" for x in l) and any(x["wat"]=="woord" and x["id"]==sc[1] for x in l),"alleen de woorden gedaan: nog geen zinnen",l)
        zet(pg,opdr={sc[1]:VOL(*ALLE)}); pg=open_(pg); vandaag(pg)
        alles=pg.evaluate("()=>SP_HH.lijst().every(x=>SP_HH.goed(x.es))"); check(alles,"alles komt uit de nagekeken inhoud")
        # 3. antwoorden, ritme en daglimiet
        l=lijst(pg); e=l[0]["es"]; tik(pg,".hh-toon"); check(e in kaart(pg),"antwoord tonen",kaart(pg)); tik(pg,".hh-wist"); pg.wait_for_timeout(150); r=get(pg,"herhaal"); check(r["i"][e]=={"b":1,"d":dag(1)} and lijst(pg)[0]["es"]!=e,"wist ik: morgen terug, volgende kaart",r)
        e2=lijst(pg)[0]["es"]; tik(pg,".hh-toon"); tik(pg,".hh-niet"); pg.wait_for_timeout(150); r=get(pg,"herhaal"); check(r["i"][e2]=={"b":0,"d":dag(1)},"nog niet: morgen weer",r)
        for _ in range(3): tik(pg,".hh-toon"); tik(pg,".hh-wist"); pg.wait_for_timeout(100)
        check(lijst(pg)==[] and pg.evaluate("()=>!document.querySelector('.hh-toon')"),"na vijf nieuwe is het klaar voor vandaag",kaart(pg))
        r=get(pg,"herhaal"); r["dag"]=dag(-1); 
        for i,k in enumerate(r["i"]): r["i"][k]={"b":i+1 if i<5 else 1,"d":dag(-1)}
        zet(pg,herhaal=r); pg=open_(pg); vandaag(pg); l=lijst(pg); check([x["es"] for x in l[:5]]==[x["es"] for x in l if not x.get("wat")=="ster"][:5] and set(x["es"] for x in l[:5])==set(r["i"]) and len(l)==10,"de volgende dag: eerst wat terugkomt, dan nieuw, samen tien",l)
        b0={k:v["b"] for k,v in r["i"].items()}; e=l[0]["es"]; tik(pg,".hh-toon"); tik(pg,".hh-wist"); pg.wait_for_timeout(100); q=get(pg,"herhaal")["i"][e]; check(q["b"]==min(5,b0[e]+1) and q["d"]==dag([0,1,2,4,8,16][q["b"]]),"het ritme 1, 2, 4, 8, 16 dagen",[b0[e],q])
        # 4. zelf bewaarde zin uit de app wel (met eigen stand), en de betekenis van de app in plaats van wat je typte
        app=pg.evaluate("()=>{const s=SITUATIES[3].r.find(r=>r[0]==='j');const k={de:1,nl:2,en:3,fr:4,es:5};return [s[k['%s']],s[k['%s']]]}"%(DOEL,TAAL))
        zet(pg,herhaal=None,opdr=None,mijnZinnen=[{"es":SLECHT,"eigen":"x","d":dag(0),"box":0,"due":dag(0)},{"es":app[0],"eigen":"iets anders","d":dag(-9),"box":2,"due":dag(-1)}]); pg=open_(pg); l=lijst(pg)
        check(l[0]["es"]==app[0] and l[0]["eigen"]==app[1] and l[0]["ster"],"bewaarde zin uit de app komt terug, met de betekenis uit de app",[l[0],app]); vandaag(pg); tik(pg,".hh-toon"); tik(pg,".hh-wist"); pg.wait_for_timeout(100); z=[x for x in get(pg,"mijnZinnen") if x["es"]==app[0]][0]; check(z["box"]==3 and z["due"]==dag(4),"eigen stand loopt door",z)
        check(len(get(pg,"mijnZinnen"))==2,"er is niets weggegooid"); pg.evaluate("()=>{const S=SP_HH.S();S.mzNot=null;document.querySelector('#nav [data-deel=naslag]').click()}"); pg.wait_for_timeout(200)
        pg.evaluate("()=>[...document.querySelectorAll('#view button')].find(b=>/Mijn woorden en zinnen|My words and sentences/.test(b.innerText)).click()"); pg.wait_for_timeout(300); t=pg.evaluate("()=>document.getElementById('view').innerText"); check(SLECHT in t and pg.locator(".mz-noot").count()==1,"de zin uit de vertaalbalk staat nog bij Mijn woorden en zinnen, met uitleg",t[:300])
        # 5. Fouten: lopende zin
        pg.evaluate("s=>{const S=SP_HH.S();document.querySelector('#nav [data-deel=leren]').click()}",sc[0]); pg.wait_for_timeout(200)
        for goed in (True,False):
            pg.evaluate("s=>{const S=SP_HH.S();S.opd=null;S.lpOpen=s;S.lpBasis=null;S.tab='leerpad';SP_HH.render();document.querySelector('[data-stap=fouten] .btn').click();S.opd.stap=OPD_TEST.stappen.indexOf('verbeter');S.opd.keuze=null;S.opd.item=null;SP_HH.render()}",sc[0]); pg.wait_for_timeout(250)
            r=pg.evaluate("""()=>{const k=document.querySelector('.opd-lees'),w=[...k.querySelectorAll('.opd-w')],c=getComputedStyle(w[0]);return {n:w.length,t:k.querySelector('.opd-verbeter').innerText.replace(/\\s+/g,' ').trim(),h:Math.min(...w.map(x=>x.getBoundingClientRect().height)),rand:c.borderTopWidth,sch:c.boxShadow,bg:c.backgroundColor,me:k.classList.contains('me'),br:document.documentElement.scrollWidth<=innerWidth,bed:k.querySelector('.opd-bedoelt').innerText,chips:document.querySelectorAll('.opd .chips.opd-verbeter').length}}""")
            check(r["me"] and r["n"]>=2 and r["rand"]=="0px" and r["sch"]=="none" and r["bg"]=="rgba(0, 0, 0, 0)" and r["chips"]==0,"een lopende zin in je eigen tekstballon, geen losse woordkaartjes",r); check(r["h"]>=43.5 and r["br"] and len(r["bed"])>12,"woorden goed aan te tikken, alles past, betekenis eronder",r)
            if goed: pg.evaluate("()=>document.querySelector('.opd-lees').scrollIntoView({block:'center'})"); pg.evaluate("()=>document.querySelectorAll('.reinstall-note').forEach(e=>e.remove())"); pg.screenshot(path="/tmp/r16a_%s_%s.png"%(DOEL,naam))
            pl=pg.evaluate("OPD_TEST.plekNu()"); i=pl[0] if goed else next(x for x in range(r["n"]) if not pl[0]<=x<=pl[1]); pg.evaluate("i=>document.querySelectorAll('.opd-w')[i].click()",i); pg.wait_for_timeout(200)
            q=pg.evaluate("()=>[...document.querySelectorAll('.opd-w')].map(w=>[w.className,w.disabled])"); check(all(("opd-woord-fout" in x[0])==(pl[0]<=j<=pl[1]) and x[1] for j,x in enumerate(q)) and (goed or "opd-woord-mis" in q[i][0]),"na de tik: het foute woord is doorgestreept"+("" if goed else ", jouw keuze omlijnd"),q)
            pg.evaluate("()=>document.querySelectorAll('.reinstall-note').forEach(e=>e.remove())"); pg.screenshot(path="/tmp/r16%s_%s_%s.png"%("b" if goed else "c",DOEL,naam))
        c.close()
        # 6. alle gebruikerstalen: vertaald en past
        for tl in [x for x in T5 if x!=DOEL]:
            c,pg=maak(b,lang=tl,mijnZinnen=[{"es":SLECHT,"eigen":"x","d":dag(0),"box":0,"due":dag(0)}]); vandaag(pg); t=kaart(pg); br=pg.evaluate("()=>document.documentElement.scrollWidth<=innerWidth"); w={"nl":"Nieuw","en":"New","de":"Neu","fr":"Nouveau","es":"Nuevo"}[tl]
            check(w+":" in t and br,"%s: kaart vertaald en past"%tl,t); pg.evaluate("()=>{document.querySelectorAll('.reinstall-note').forEach(e=>e.remove());document.querySelector('.herhaal').scrollIntoView({block:'center'})}"); pg.screenshot(path="/tmp/r16v_%s_%s.png"%(DOEL,tl)) if naam=="iPhone" else None
            if tl=="es":
                g=pg.evaluate("()=>JSON.stringify(SP_HH.gids().map(x=>[x.w,x.k].flat().map(SP_HH.L)))"); check("Repasar: palabras" in g and "Herhalen" not in g,"Spaanse uitleg bijgewerkt",g[:200])
            c.close()
        b.close()
    check(not er,"geen fouten in de app",er[:3])
print("Alles geslaagd." if not fout else "%d fouten"%len(fout)); sys.exit(1 if fout else 0)
