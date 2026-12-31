"""Ronde 22: Prestaties. Gebruik: python3 test-ronde22.py <adres> <opslagprefix> <doeltaal>. WebKit (iPhone) en Chrome."""
import sys,json,datetime as dt
from playwright.sync_api import sync_playwright
U,P,DOEL=sys.argv[1:4]; fout=[]; er=[]
def check(ok,w,i=""):
    print(("  ok  " if ok else "  FOUT ")+w+("" if ok else "  ("+str(i)[:500]+")")); fout.append(w) if not ok else 0
D=lambda n:(dt.date.today()+dt.timedelta(days=n)).isoformat()
with sync_playwright() as p:
    for naam,b in (("iPhone",p.webkit.launch(headless=True)),("computer",p.chromium.launch(channel="chrome",headless=True,args=["--disable-3d-apis","--ignore-certificate-errors"]))):
        for nr,taal in enumerate([t for t in ("nl","en","de","fr","es") if t!=DOEL]):
            w=naam+" "+taal; c=b.new_context(viewport={"width":320 if nr%2 else 390,"height":844},ignore_https_errors=True); pg=c.new_page(); pg.on("pageerror",lambda e:er.append(str(e)[:200])); pg.on("console",lambda m:er.append(m.text[:200]) if m.type=="error" and "prestaties" in m.text else None)
            pg.add_init_script("localStorage.setItem('thuisMeldingGezien','1');for(const [k,v] of Object.entries({lang:'%s',introKlaar:true,niveauVraag:1,toegevoegd:'7.2',theme:'%s'}))if(!localStorage.getItem('%s'+k))localStorage.setItem('%s'+k,JSON.stringify(v))"%(taal,["standaard","donker","cafe","ruimte"][nr],P,P))
            def op(): pg.goto(U); pg.wait_for_function("()=>!document.getElementById('spSplash')&&!!window.SP_HH&&typeof BADGE!=='undefined'",timeout=280000); pg.wait_for_timeout(700)
            zet=lambda k,v:pg.evaluate("([k,v])=>localStorage.setItem(k,JSON.stringify(v))",[P+k,v]); st=lambda k:json.loads(pg.evaluate("k=>localStorage.getItem(k)",P+k) or "null")
            k=lambda s:(pg.evaluate("s=>{const e=document.querySelector(s);if(!e)throw new Error('mist '+s+' in '+document.querySelector('#view').innerText.slice(0,300));e.click()}",s),pg.wait_for_timeout(80))
            wacht=lambda:pg.wait_for_timeout(600); trap=lambda i:len([x for x in ((st("prestaties") or {}).get("b",{}).get(i) or []) if x])
            def pagina():
                k("#nav [data-deel=vandaag]"); k("#nav [data-deel=leren]")
                if pg.query_selector(".terug-hub"): k(".terug-hub")
                pg.evaluate("()=>(z=>{const f=()=>[...document.querySelectorAll('.tegel')].find(b=>b.textContent.includes(z));if(!f())[...document.querySelectorAll('.tegel')].find(b=>b.textContent.includes('📈')).click();f().click()})('🏅')"); pg.wait_for_timeout(150)
            op(); check(st("prestaties")["b"]=={} and not pg.query_selector("#prMelding"),w+": nieuwe gebruiker begint zonder badges",st("prestaties"))
            pagina(); r=pg.evaluate("()=>({n:document.querySelectorAll('.pr-kaart').length,t:document.querySelector('#view').innerText,past:document.documentElement.scrollWidth<=innerWidth,svg:document.querySelectorAll('.pr-kaart svg').length,breed:[...document.querySelectorAll('.pr-kaart')].filter(q=>q.scrollWidth>q.clientWidth+1).length})")
            check(r["n"]==13 and r["svg"]==13 and r["past"] and not r["breed"] and not any(q in r["t"] for q in ("undefined","{n}","NaN","[object")),w+": twaalf prestaties en het eerste onderwerp",r)
            # drempels, een voor een
            ids=pg.evaluate("()=>OEFEN.SCENES.map(s=>s.id)"); check(sorted(ids)==sorted(set(pg.evaluate("()=>BADGE.ids"))-{"reeks","dagen","reis","zinnen","gesprek","nieuw","wending","lezen","zelf","fouten","herhalen","praten"}),w+": elk onderwerp heeft een eigen badge")
            check(pg.evaluate("()=>new Set(BADGE.ids.map(i=>BADGE.svg(i,1,'',''). replace(/bg\\d+/g,''))).size")==28,w+": 28 verschillende tekeningen")
            zet("mijnZinnen",[{"es":"x%d"%i,"eigen":"y"} for i in range(9)]); k("#nav [data-deel=vandaag]"); wacht(); check(trap("zinnen")==0,w+": 9 zinnen is nog geen badge")
            zet("mijnZinnen",[{"es":"x%d"%i,"eigen":"y"} for i in range(10)]); k("#nav [data-deel=leren]"); wacht(); check(trap("zinnen")==1 and pg.query_selector("#prMelding") is not None,w+": 10 zinnen geeft brons met een melding")
            k("#prMelding"); check(pg.evaluate("()=>!!document.querySelector('.pr-kaart.open[data-pr=zinnen]')&&document.querySelectorAll('.pr-trede').length===3") and not pg.query_selector("#prMelding"),w+": melding opent de badge")
            zet("mijnZinnen",[]); pagina(); wacht(); check(trap("zinnen")==1,w+": zinnen weghalen kost geen badge")
            # reeks via het echte dagdoel
            zet("dag",{"dag":D(0),"punten":9,"gehaald":False,"reeks":6,"laatst":D(-1)}); zet("herhaal",{"i":{},"dag":D(0),"n":0,"nw":0}); k("#nav [data-deel=vandaag]")
            zet("mijnFouten",[]); pg.evaluate("()=>SP_HH.render()"); q=pg.inner_text(".pr-regel"); check("6/7" in q,w+": Vandaag noemt de eerstvolgende badge",q); d0=(st("prestaties")["t"].get("dagen") or 0)
            zet("reisVertrek",D(9)); zet("reisStart",D(-9)); zet("reisGedaan",{}); pg.evaluate("()=>SP_HH.render()"); wacht()
            n=pg.evaluate("()=>document.querySelectorAll('.reis-rij').length"); check(n==10 and pg.query_selector(".reis-gemist") is not None,w+": gemiste situaties blijven in het reisplan staan",n)
            k(".reis-rij .btn"); pg.wait_for_timeout(700); check(st("dag")["reeks"]==7 and trap("reeks")==2 and st("prestaties")["t"]["dagen"]==d0+1,w+": zevende dag op rij geeft zilver",(st("dag"),st("prestaties")))
            zet("dag",{"dag":D(-5),"punten":10,"gehaald":True,"reeks":7,"laatst":D(-5)}); k("#nav [data-deel=vandaag]"); wacht(); check(trap("reeks")==2,w+": reeks onderbroken, badge blijft")
            # reisplan: alles voor vertrek
            t=pg.evaluate("()=>SITUATIES.map(s=>s.t)"); alle=["Begroeten en afscheid nemen","Kennismaken","De weg vragen","Café: iets bestellen","Restaurant: eten bestellen en rekening vragen","Hotel: inchecken en reserveren","Betalen: pinnen, kassa en korting","Station: kaartje kopen en perron vinden","Trein en bus: plaats, instappen en vertraging","Taxi: rit regelen en betalen","Toerist in de stad","Winkel: boodschappen en vragen naar producten","Restaurant: allergie en dieet","Apotheek: vragen over een medicijn","Je niet goed voelen onderweg","Noodgeval: hulp roepen en eerste hulp","Spullen kwijt of kapot","Politie en verloren spullen"]
            check(all(x in t for x in alle),w+": alle 18 reissituaties bestaan"); zet("reisGedaan",{x:D(0) for x in alle[:17]}); k("#nav [data-deel=vandaag]"); wacht(); check(trap("reis")==2,w+": 17 van 18 is zilver")
            zet("reisGedaan",{x:D(0) for x in alle}); k("#nav [data-deel=vandaag]"); wacht(); check(trap("reis")==3,w+": volledig reisplan is goud"); zet("reisVertrek",""); zet("reisGedaan",{}); k("#nav [data-deel=vandaag]"); wacht(); check(trap("reis")==3,w+": nieuw reisplan, badge blijft")
            # onderwerp: brons, zilver, goud
            zet("oefen",{ids[1]:{"n1":{"keer":1,"beste":100,"gehaald":True}}}); k("#nav [data-deel=vandaag]"); wacht(); check(trap(ids[1])==1,w+": oefengesprek geeft brons")
            zet("nieuw",{ids[1]:{"g":2,"d":D(0)}}); k("#nav [data-deel=vandaag]"); wacht(); check(trap(ids[1])==2,w+": nieuwe situatie geeft zilver")
            refs=pg.evaluate("i=>(typeof DOELEN!=='undefined'&&DOELEN.doel?DOELEN.doel[i]:(window.RONDE2||{doel:{}}).doel[i]||[]).flatMap(x=>x.b)",ids[1])
            if refs:
                zet("kan",{ids[1]+"/"+str(x):{"r":"goed","d":D(-9),"b":D(0)} for x in refs}); k("#nav [data-deel=vandaag]"); wacht(); check(trap(ids[1])==3,w+": na een week nog steeds geeft goud")
            # tellers bij Gesprek: eigen zin telt één keer
            k("#nav [data-deel=praten]"); k("[data-tab=gesprek]"); a=st("prestaties")["t"].get("praten",0); pg.fill("#gIn",{"es":"Gracias.","de":"Danke.","fr":"Merci.","en":"Thank you.","nl":"Dank je."}[taal]); k(".wie-knop.ik"); wacht(); pg.evaluate("()=>SP_HH.render()"); wacht(); check(st("prestaties")["t"].get("praten",0)==a+1,w+": eigen zin in Gesprek telt één keer",(a,st("prestaties")["t"],pg.evaluate("()=>JSON.stringify(SP_HH.S().convo)+document.querySelector('#view').innerText.slice(0,150)")))
            pagina(); pg.evaluate("()=>{const m=document.getElementById('prMelding');if(m)m.remove()}"); k("[data-pr=reis] .pr-knop"); x=pg.evaluate("()=>[document.querySelectorAll('.pr-trede.ja').length,document.documentElement.scrollWidth<=innerWidth,document.querySelectorAll('.pr-kaart').length]"); check(x==[3,True,14],w+": pagina met verdiende badges",x)
            k(".terug-ov"); check(pg.evaluate("()=>!!document.querySelector('.vh-kop')"),w+": terug naar Mijn voortgang"); k(".terug-ov"); check(pg.evaluate("()=>!!document.querySelector('.lp-onderwerp')"),w+": terug naar Leren"); c.close()
        # de ara vangt de badge, maakt een sprongetje, brengt hem naar rechts weg en komt zonder badge terug
        for rust in (False,True):
            w=naam+(" minder beweging" if rust else " ara"); c=b.new_context(viewport={"width":390,"height":844},ignore_https_errors=True,reduced_motion="reduce" if rust else "no-preference"); pg=c.new_page(); pg.on("pageerror",lambda e:er.append(str(e)[:200]))
            pg.add_init_script("localStorage.setItem('thuisMeldingGezien','1');window.SP_TEST_UUR=12;for(const [k,v] of Object.entries({lang:'%s',introKlaar:true,niveauVraag:1,toegevoegd:'7.2'}))if(!localStorage.getItem('%s'+k))localStorage.setItem('%s'+k,JSON.stringify(v))"%("nl" if DOEL!="nl" else "en",P,P))
            pg.goto(U); pg.wait_for_function("()=>!document.getElementById('spSplash')&&!!window.SP_HH&&UIL.aanvlieg==='klaar'&&!UIL.bezig",timeout=280000); pg.wait_for_timeout(900)
            pg.evaluate("""()=>{window.LOG=[];window.MEE=[];let v='';(function k(){const s=UIL.badgeStap||'',b=document.querySelector('.ara-badge'),o=document.getElementById('owl').getBoundingClientRect();if(s!==v){LOG.push(s);v=s}
              if(b&&s!=='valt'){const q=b.getBoundingClientRect();MEE.push([s,Math.abs(q.left+q.width/2-o.left-o.width/2)<o.width/2,q.left,q.top])}window.MEER=Math.max(window.MEER||0,document.querySelectorAll('.ara-badge').length);requestAnimationFrame(k)})()}""")
            pg.evaluate("([a,b])=>{localStorage.setItem(a,JSON.stringify([...Array(10)].map((_,i)=>({es:'x'+i,eigen:'y'}))));localStorage.setItem(b,JSON.stringify({dag:'2020-01-01',punten:0,reeks:3,laatst:'2020-01-01'}));document.querySelector('#nav [data-deel=vandaag]').click()}",[P+"mijnZinnen",P+"dag"])
            pg.wait_for_selector("#prMelding",timeout=15000); pg.wait_for_timeout(700); q=pg.evaluate("()=>{const m=document.getElementById('prMelding'),r=m.getBoundingClientRect(),h=document.querySelector('header.top').getBoundingClientRect(),o=(document.getElementById('owlThuis')||document.getElementById('owl')).getBoundingClientRect();return [r.bottom<=h.bottom,r.left>=o.right,r.right<=innerWidth,m.scrollHeight<=m.clientHeight+1,r.width]}"); check(all(q),w+": melding staat in de bovenbalk naast de ara",q); n=pg.evaluate("()=>{const m=document.getElementById('prMelding').getBoundingClientRect(),n=[...document.querySelectorAll('button')].find(b=>/noodknop|nood-knop/i.test(b.className+b.id)||/^(NOOD|EMERGENCY)$/i.test(b.textContent.trim()));const q=n&&n.getBoundingClientRect();return q?!(m.top<q.bottom&&m.bottom>q.top&&m.left<q.right&&m.right>q.left):true}"); check(n,w+": melding bedekt de knop NOOD niet")
            if rust:
                pg.wait_for_timeout(1500); check(pg.evaluate("()=>LOG.filter(Boolean).length===0&&!document.querySelector('.ara-badge')"),w+": alleen de melding"); c.close(); continue
            pg.wait_for_function("()=>(UIL.badges||0)>=2",timeout=90000); r=pg.evaluate("()=>({l:LOG.filter(Boolean),m:MEE,meer:MEER,b:document.querySelectorAll('.ara-badge').length,s:UIL.stand,z:UIL.bezig,st:document.getElementById('owl').style.scale,w:innerWidth})")
            check(r["l"]==["valt","springt","brengt","bezorgd","klaar"]*2,w+": valt, sprong, wegbrengen, terug; twee badges na elkaar",r["l"]); check(r["meer"]==1 and all(x[1] for x in r["m"]) and max(x[2] for x in r["m"] if x[0]=="brengt")>r["w"]*.6,w+": de badge blijft in de vleugels en gaat naar rechts",(r["meer"],[x for x in r["m"] if not x[1]][:3]))
            check(r["b"]==0 and r["s"]=="thuis" and not r["z"] and not r["st"],w+": daarna gewoon thuis op zijn tak",r)
            # naar Nood tijdens het brengen: meteen rustig, niets blijft hangen
            pg.evaluate("()=>{window.KL=0;UIL.badgeHalen(BADGE.svg('reis',3,'18',''),()=>KL++)}"); pg.wait_for_function("()=>UIL.badgeStap==='brengt'",timeout=20000); pg.evaluate("()=>{SP_HH.S().tab='nood';SP_HH.render();document.body.classList.add('nood-modus')}"); pg.wait_for_function("()=>KL>0",timeout=15000); pg.wait_for_timeout(400)
            check(pg.evaluate("()=>KL===1&&!document.querySelector('.ara-badge')&&UIL.stand==='thuis'&&!UIL.bezig&&UIL.badgeHalen('x',()=>{})===false"),w+": bij Nood stopt hij meteen"); c.close()
        # echte tikken op de ster, zonder van pagina te wisselen: bij de tiende meteen de badge, geen verenregen
        c=b.new_context(viewport={"width":390,"height":844},ignore_https_errors=True); pg=c.new_page(); pg.on("pageerror",lambda e:er.append(str(e)[:200]))
        pg.add_init_script("localStorage.setItem('thuisMeldingGezien','1');window.SP_TEST_UUR=12;for(const [k,v] of Object.entries({lang:'%s',introKlaar:true,niveauVraag:1,toegevoegd:'7.2'}))if(!localStorage.getItem('%s'+k))localStorage.setItem('%s'+k,JSON.stringify(v))"%("nl" if DOEL!="nl" else "en",P,P))
        pg.goto(U); pg.wait_for_function("()=>!document.getElementById('spSplash')&&!!window.SP_HH&&UIL.aanvlieg==='klaar'&&!UIL.bezig",timeout=280000); pg.click("#nav [data-deel=praten]"); pg.wait_for_timeout(900)
        t=pg.evaluate("""async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)),wat=()=>[...document.querySelectorAll('#view button')].filter(b=>b.textContent.trim()==='☆'&&b.getAttribute('aria-pressed')==='false');let n=0;while(n<10){let l=wat();if(!l.length){const p=[...document.querySelectorAll('#view button')].find(b=>/^[›→▶]/.test(b.textContent.trim()));if(!p)return {n,fout:'geen ster'};p.click();await w(300);continue}
          if(n===9){await w(300);if(document.querySelector('#prMelding'))return {n,fout:'te vroeg'}}l[0].click();n++;if(n<10)await w(60)}
          const t0=performance.now(),u={n,regens:UIL.regens||0};while(performance.now()-t0<9000){const d=performance.now()-t0;if(!u.melding&&document.querySelector('#prMelding'))u.melding=d;if(!u.valt&&document.querySelector('.ara-badge'))u.valt=d;if(u.melding&&u.valt)break;await new Promise(r=>requestAnimationFrame(r))}await w(1500);u.veren=document.querySelectorAll('.pap-veer').length;return u}""")
        check(t.get("n")==10 and 0<t.get("melding",0)<700 and 0<t.get("valt",0)<900 and t.get("veren",9)<=1,naam+": tiende ster geeft meteen de badge, zonder verenregen",t); print("   ",t)
        c.close()
        b.close()
    check(not er,"geen fouten in de app",er[:3])
print("Alles geslaagd." if not fout else "%d fouten"%len(fout)); sys.exit(1 if fout else 0)
