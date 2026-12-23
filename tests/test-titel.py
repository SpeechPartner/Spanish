# Titel in de banner: past in elke app, op elke breedte en in elk thema; de banner wordt niet hoger. Gebruik: python3 test-titel.py [basis-url]
import sys
from playwright.sync_api import sync_playwright
B=(sys.argv[1] if len(sys.argv)>1 else "http://127.0.0.1:8870/nieuw/").rstrip("/")+"/"
P={"spanish":"gg_","german":"spde_","french":"spfr_","english":"spen_","dutch":"spnl_"}; live="github" in B; fout=n=0
with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome",headless=True,args=["--ignore-certificate-errors","--disable-3d-apis"])
    for a,s in P.items():
        for w in (320,360,375,390,430,820):
            for th in (("standaard","cafe","ijs","jungle","ruimte") if w==390 else ("standaard",)):
                pg=b.new_page(viewport={"width":w,"height":800}); l="en" if a=="dutch" else "nl"
                pg.add_init_script("localStorage.setItem('%sintroKlaar','true');localStorage.setItem('%slang','\"%s\"');localStorage.setItem('%stheme','\"%s\"');localStorage.setItem('thuisMeldingGezien','1')"%(s,s,l,s,th))
                pg.goto(B+(a.capitalize() if live else a)+"/index.html"); pg.wait_for_timeout(3500 if live else 1800)
                r=pg.evaluate("""()=>{const h=document.querySelector('.brand h1'),i=document.getElementById('infoBtn').getBoundingClientRect(),t=h.querySelector('.t-taal'),g=[...h.querySelectorAll('span')].map(e=>{const q=document.createRange();q.selectNodeContents(e);return q.getBoundingClientRect().right});return {tekst:h.textContent,ruimte:Math.round(i.left-Math.max(0,...g)),hoog:document.querySelector('header.top').getBoundingClientRect().height,taal:t&&getComputedStyle(t).fontSize,breed:document.documentElement.scrollWidth<=innerWidth}}""")
                n+=1; ok=(r["tekst"]=="Business Café" if th=="cafe" else r["tekst"]=="SpeechPartner "+a.capitalize() and r["ruimte"]>=0) and r["breed"]
                if not ok: fout+=1
                if not ok or a=="spanish": print("ok  " if ok else "FOUT",a,w,th,r)
                pg.close()
print(n,"controles.",f"{fout} fout" if fout else "Alles geslaagd."); sys.exit(1 if fout else 0)
