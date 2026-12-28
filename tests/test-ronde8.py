"""Ronde 8: rustige knoppen op alle kaarten, leesbaar in elk thema. Gebruik: python3 test-ronde8.py <adres> <opslagprefix> <doeltaal>"""
import sys
from playwright.sync_api import sync_playwright
U,P,DOEL=sys.argv[1:4]; fout=[]; TAAL="nl" if DOEL!="nl" else "en"
def check(ok,w,i=""):
    print(("  ok  " if ok else "  FOUT ")+w+("" if ok else "  ("+str(i)[:400]+")"))
    if not ok: fout.append(w)
CON=r"""()=>{const lum=c=>{const v=c.map(x=>{x/=255;return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4)});return .2126*v[0]+.7152*v[1]+.0722*v[2]},P=s=>{const m=s.match(/[\d.]+/g).map(Number);return m.length<4?m.concat(1):m};
return [...document.querySelectorAll('.speak,.btn.vlag,.sit-b .es,.sit-b .nl,.wk-rij .es,.wk-rij .nl,.wk-kaart .sit-wie,main h2,#view h2,.gond-naam,.g-mic,.wie-knop,.g-tip,.g-balk .btn,.g-ond-knop')].filter(b=>b.offsetParent).map(b=>{const c=getComputedStyle(b);let e=b,bg=null;while(e){const q=getComputedStyle(e),k=P(q.backgroundColor);if(k[3]>.9){bg=k;break}if(q.backgroundImage!=='none'&&q.backgroundImage.includes('gradient')&&e!==document.body){const g=q.backgroundImage.match(/rgba?\([^)]*\)/);if(g){bg=P(g[0]);break}}e=e.parentElement}bg=bg||[255,255,255];const a=lum(P(c.color)),d=lum(bg);return [b.className,Math.round((Math.max(a,d)+.05)/(Math.min(a,d)+.05)*10)/10,c.backgroundColor,c.boxShadow,Math.round(b.getBoundingClientRect().height)]})}"""
with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome",headless=True,args=["--ignore-certificate-errors","--disable-3d-apis"])
    for th in ("standaard","donker","ruimte","ijs","jungle","cafe"):
        er=[]; pg=b.new_context(service_workers="block",viewport={"width":360,"height":800}).new_page(); pg.on("pageerror",lambda e:er.append(str(e))); pg.goto(U)
        pg.evaluate("([P,t,l])=>{localStorage.clear();localStorage.setItem('thuisMeldingGezien','1');for(const [k,v] of Object.entries({lang:l,introKlaar:true,niveauVraag:1,theme:t,mijnZinnen:[{es:'abc',eigen:'abc',d:'2026-12-25',box:0,due:'2026-12-25'}]}))localStorage.setItem(P+k,JSON.stringify(v))}",[P,th,TAAL]); pg.reload(); pg.wait_for_timeout(1300); pg.wait_for_function("()=>!document.getElementById('spSplash')",timeout=60000)
        k=lambda s:(pg.evaluate("s=>{[...document.querySelectorAll('.reinstall-note button')].forEach(b=>b.click());const e=document.querySelector(s);if(!e)throw new Error('mist '+s);e.click()}",s),pg.wait_for_timeout(150)); tot=0; mis=[]
        def kijk(n):
            global tot
            r=pg.evaluate(CON); mis.extend((n,x) for x in r if x[1]<3 or (("speak" in x[0] or "vlag" in x[0].split()) and (x[2]!="rgba(0, 0, 0, 0)" or x[3]!="none" or x[4]<40))); return len(r)
        k("#nav [data-deel=praten]"); k("[data-tab=zinnen]"); t=0
        for f in range(3): pg.evaluate("f=>document.querySelectorAll('.z-filter .sub-tab')[f].click()",f); pg.wait_for_timeout(150); t+=kijk("zinnen%d"%f)
        k("[data-tab=gesprek]"); pg.fill("#gIn",pg.evaluate("()=>REACT[0].es")); pg.press("#gIn","Enter"); pg.wait_for_timeout(900); k(".g-ond-knop"); pg.fill("#gIn","hola"); t+=kijk("gesprek")
        k("#nav [data-deel=naslag]")
        k("#nav [data-deel=leren]"); pg.evaluate("()=>{const t=document.querySelector('.terug-hub');if(t)t.click()}"); k(".lp-onderwerp[data-lp=cafe]"); k(".lp-stap[data-stap=zelf] .lp-start"); t+=kijk("zeg het zelf")
        check(t>100 and not mis,"%s: %d knoppen en zinnen: rustig, groot genoeg en leesbaar"%(th,t),mis[:5]); check(not er,th+": geen fouten",er[:2]); pg.close()
    b.close()
print("Alles geslaagd." if not fout else "FOUTEN: %d"%len(fout)); sys.exit(bool(fout))
