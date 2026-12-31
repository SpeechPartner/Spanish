"""Ronde 23: startknop bij een onderwerp, Mijn voortgang, effen onderbalk. Gebruik: python3 test-ronde23.py <adres> <opslagprefix> <doeltaal>. WebKit (iPhone) en Chrome."""
import sys,json
from playwright.sync_api import sync_playwright
U,P,DOEL=sys.argv[1:4]; fout=[]; er=[]
def check(ok,w,i=""):
    print(("  ok  " if ok else "  FOUT ")+w+("" if ok else "  ("+str(i)[:500]+")")); fout.append(w) if not ok else 0
NL=("Mijn voortgang","Oefengesprekken","Je niveau en beste","Badges voor wat","Wat zonder hulp","Je eerste en","Dagen op rij","Doelen gelukt","Stap ","Let op","Dit kan ik nu")
CON="()=>{const l=c=>{const v=(c.match(/[\\d.]+/g)||[]).slice(0,3).map(x=>x/255).map(x=>x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4));return .2126*v[0]+.7152*v[1]+.0722*v[2]},n=document.querySelector('#nav'),nb=getComputedStyle(n).backgroundColor;return [...n.querySelectorAll('.deel-btn')].map(b=>{const s=getComputedStyle(b),a=b.classList.contains('active'),x=l(s.webkitTextFillColor||s.color),y=l(a?s.backgroundColor:nb),r=document.createRange();r.selectNodeContents(b);return {c:+((Math.max(x,y)+.05)/(Math.min(x,y)+.05)).toFixed(1),effen:!/rgba\\(.*, 0(\\.\\d+)?\\)|transparent/.test(nb)&&(a||s.backgroundImage==='none'),past:r.getBoundingClientRect().width<=b.getBoundingClientRect().width-2&&b.getBoundingClientRect().right<=innerWidth+1}})}"
with sync_playwright() as p:
    for naam,b in (("iPhone",p.webkit.launch(headless=True)),("computer",p.chromium.launch(channel="chrome",headless=True,args=["--disable-3d-apis","--ignore-certificate-errors"]))):
        for nr,taal in enumerate([t for t in ("nl","en","de","fr","es") if t!=DOEL]):
            w=naam+" "+taal; br=320 if nr%2 else 390; c=b.new_context(viewport={"width":br,"height":844},ignore_https_errors=True); pg=c.new_page(); pg.on("pageerror",lambda e:er.append(str(e)[:200]))
            pg.add_init_script("localStorage.setItem('thuisMeldingGezien','1');for(const [k,v] of Object.entries({lang:'%s',introKlaar:true,niveauVraag:1,toegevoegd:'7.2',opdr:{cafe:{stap:7,klaar:false,v:3}}}))if(!localStorage.getItem('%s'+k))localStorage.setItem('%s'+k,JSON.stringify(v))"%(taal,P,P))
            pg.goto(U); pg.wait_for_function("()=>!document.getElementById('spSplash')&&!!window.SP_HH",timeout=280000); pg.wait_for_timeout(700)
            k=lambda s:(pg.evaluate("s=>{const e=document.querySelector(s);if(!e)throw new Error('mist '+s+' in '+document.querySelector('#view').innerText.slice(0,300));e.click()}",s),pg.wait_for_timeout(100))
            is_=lambda s:pg.query_selector(s) is not None
            def let(waar):
                t=pg.inner_text("#view"); mis=[x for x in ("undefined","NaN","[object","{a}","{b}") if x in t]+([x for x in NL if x in t] if taal!="nl" else []); past=pg.evaluate("()=>document.documentElement.scrollWidth<=innerWidth"); check(not mis and past,w+": "+waar+" vertaald en past",[mis,past,t[:200]])
            # 1. onderwerp: de volgende stap staat op het eerste scherm en start de goede stap
            k("#nav [data-deel=leren]"); check(pg.evaluate("()=>document.querySelectorAll('#view .tegel').length")==6,w+": zes tegels"); let("Leren")
            k(".lp-onderwerp[data-lp=cafe]"); pg.wait_for_timeout(900); let("onderwerp")
            r=pg.evaluate("()=>{const a=document.querySelector('.lp-nu'),q=a.getBoundingClientRect();return {nu:a.dataset.nu,stap:document.querySelector('.lp-stap.nu').dataset.stap,in:q.bottom<document.querySelector('#nav').getBoundingClientRect().top,dicht:[...document.querySelectorAll('.lp-vouw')].map(d=>d.open),hoog:[...document.querySelectorAll('.lp-vouw summary')].map(s=>s.getBoundingClientRect().height)}}")
            check(r["nu"]==r["stap"] and r["in"] and r["dicht"]==[False]*2 and min(r["hoog"])>=44,w+": grote knop is de volgende stap en staat in beeld",r)
            k("[data-vouw=letop] summary"); pg.wait_for_timeout(200); check(pg.evaluate("()=>document.querySelector('.let-op').offsetHeight")>40,w+": Let op klapt open")
            k(".lp-nivk[data-nv='2']"); check(pg.evaluate("()=>[document.querySelector('[data-vouw=letop]').open,document.querySelector('[data-vouw=doelen]').open]")==[True,False],w+": open blijft open")
            k(".lp-nivk[data-nv='1']"); k(".lp-nu"); check(is_(".opd"),w+": knop start de opdracht",pg.inner_text("#view")[:200])
            k("#nav [data-deel=leren]"); k(".terug-hub") if is_(".terug-hub") else 0
            if DOEL!="xx":
                k(".lp-onderwerp[data-lp=kennismaken]"); check(is_(".lp-nu"),w+": ook bij een nieuw onderwerp"); k(".lp-nu"); check(not is_(".lp-stap"),w+": nieuw onderwerp start"); k("#nav [data-deel=leren]"); k("#nav [data-deel=leren]")
                while is_(".terug-hub"): k(".terug-hub")
            # 2. Mijn voortgang: vier onderdelen, overal terug naar Mijn voortgang
            kies=lambda i:(pg.evaluate("i=>[...document.querySelectorAll('.tegel')].find(b=>b.textContent.includes(i)).click()",i),pg.wait_for_timeout(120))
            kies("📈"); let("Mijn voortgang"); check(pg.evaluate("()=>[document.querySelectorAll('.vh-getal').length,document.querySelectorAll('.vh-rij').length]")==[3,4],w+": drie getallen en vier onderdelen")
            for i,s in (("🎯",".oef-voortgang"),("🏅",".pr-rooster"),("📄",".ov"),("🎧",".opnamen")):
                kies(i); check(is_(s) and not is_(".vh-kop"),w+": "+i+" opent"); let(i) if i!="🎧" else 0
                t=".terug-hub" if i=="🎯" else ".terug-oj" if i=="🎧" else ".terug-ov"; k(t); check(is_(".vh-kop") and pg.evaluate("()=>document.querySelector('#nav .active').dataset.deel")=="leren",w+": "+i+" terug naar Mijn voortgang")
            k(".terug-ov"); check(is_(".lp-onderwerp"),w+": terug naar Leren")
            kies("🃏"); check(not is_(".vh-kop") and "📈" not in pg.inner_text("#view"),w+": Kaarten zonder Voortgang"); k(".terug-hub"); check(is_(".lp-onderwerp"),w+": Kaarten terug naar Leren")
            # 3. onderbalk: losse, lagere knoppen; de tekst past en naast of onder een knop tikken werkt ook
            r=pg.evaluate("()=>{const n=document.querySelector('#nav'),q=n.getBoundingClientRect();return {h:n.offsetHeight,vrij:getComputedStyle(n).backgroundColor,k:[...n.querySelectorAll('.deel-btn')].map(b=>{const z=document.createRange(),g=b.getBoundingClientRect();z.selectNodeContents(b);return [g.height,z.getBoundingClientRect().width<=g.width-2&&g.right<=innerWidth+1&&g.left>=-1]}),x:[...n.querySelectorAll('.deel-btn')].map(b=>{const g=b.getBoundingClientRect();return [(g.left+g.right)/2,b.dataset.deel]}),y:q.bottom-3}}")
            check(r["h"]<=48 and r["vrij"]=="rgba(0, 0, 0, 0)" and len(r["k"])==4 and all(a==34 and z for a,z in r["k"]),w+": onderbalk lager en past",r)
            for x,d in r["x"]: pg.mouse.click(x,r["y"]); pg.wait_for_timeout(150); check(pg.evaluate("()=>document.querySelector('#nav .active').dataset.deel")==d,w+": tik onder de knop "+str(d))
            check(not pg.evaluate("()=>document.body.classList.contains('rustig')"),w+": voorbeeld staat niet vanzelf aan"); c.close()
        b.close()
    check(not er,"geen scriptfouten",er[:3])
print("Alles geslaagd." if not fout else "%d fouten"%len(fout)); sys.exit(1 if fout else 0)
