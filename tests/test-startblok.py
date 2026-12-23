"""Startblok in de browser. Gebruik: [adres] [prefix] [gebruikerstalen,komma]"""
import sys,json
from playwright.sync_api import sync_playwright
U=sys.argv[1] if len(sys.argv)>1 else "http://127.0.0.1:8870/testindeling/index.html"; P=sys.argv[2] if len(sys.argv)>2 else "ti_"; TL=(sys.argv[3] if len(sys.argv)>3 else "nl,en,de,fr").split(",")
fout=[]
def check(ok,w,i=""):
    print(("  ok  " if ok else "  FOUT ")+w+("" if ok else "  ("+str(i)[:400]+")"))
    if not ok: fout.append(w)
with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome",headless=True,args=["--ignore-certificate-errors","--disable-3d-apis"])
    for n,taal in enumerate(TL):
        c=b.new_context(viewport={"width":320 if n else 390,"height":844}); pg=c.new_page(); er=[]; pg.on("pageerror",lambda e:er.append(str(e)))
        pg.add_init_script("if(!sessionStorage.t){sessionStorage.t=1;localStorage.setItem('thuisMeldingGezien','1');"+"".join("localStorage.setItem('%s%s',%s);"%(P,k,json.dumps(v)) for k,v in {"lang":json.dumps(taal),"introKlaar":"true","niveauVraag":"1"}.items())+"}")
        pg.goto(U); pg.wait_for_timeout(2500); pg.wait_for_function("()=>!document.getElementById('spSplash')",timeout=30000); pg.wait_for_timeout(600)
        pg.evaluate("()=>[...document.querySelectorAll('.reinstall-note button')].forEach(b=>b.click())")
        k=lambda s:(pg.evaluate("s=>{const e=document.querySelector(s);if(!e)throw new Error('mist '+s);e.click()}",s),pg.wait_for_timeout(120))
        if n==0: k("#nav [data-deel=praten]"); check("🆘" not in pg.inner_text("body") and "🤔" in pg.inner_text(".vast-knop"),"Ik loop vast: geen SOS-icoon meer"); pg.wait_for_timeout(300); pg.screenshot(path="/tmp/sb0.png")
        k("#nav [data-deel=leren]"); k(".sb-kaart"); check(pg.evaluate("()=>document.querySelectorAll('.sb [data-les]').length")==5,taal+": vijf lessen"); slecht=[]
        for les in range(5):
            k(".sb [data-les='%d'] .sb-start"%les); t=pg.inner_text("#view")
            if "undefined" in t or not pg.evaluate("()=>document.documentElement.scrollWidth<=innerWidth"): slecht.append((les,"tabel",t[:80]))
            if n==0: pg.wait_for_timeout(300); pg.screenshot(path="/tmp/sb_%d.png"%les)
            k(".sb-vak"); k(".sb-oefen")
            for v in range(8):
                if pg.evaluate("()=>document.querySelectorAll('.quiz-list button').length")!=3 or "undefined" in pg.inner_text("#view"): slecht.append((les,v))
                if n==0 and v==0: pg.screenshot(path="/tmp/sbq_%d.png"%les)
                k(".quiz-list button[data-goed='%d']"%(0 if v<(3 if les==4 and n==0 else 2) else 1)); k(".sb-volgende")
            st=json.loads(pg.evaluate("k=>localStorage.getItem(k)",P+"startblok") or "{}"); moet=not(les==4 and n==0)
            if (str(les) in st)!=moet: slecht.append((les,"stand",st))
            k(".sb-verder")
            if pg.evaluate("()=>!document.querySelector('.sb [data-les]')"): k(".terug-sb")
        check(not slecht,taal+": alle lessen, zes goed is klaar, vijf goed niet",slecht); check(not er,taal+": geen fouten",er)
        if pg.evaluate("()=>!!document.querySelector('.terug-sb')"): k(".terug-sb")
        check(pg.evaluate("()=>!!document.querySelector('.sb-kaart')"),taal+": terug bij Leren",pg.inner_text("#view")[:100]); c.close()
    b.close()
print("Alles geslaagd." if not fout else str(len(fout))+" fout"); sys.exit(1 if fout else 0)
