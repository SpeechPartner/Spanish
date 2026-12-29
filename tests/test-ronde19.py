"""Ronde 19: Ik loop vast in zes groepen. Gebruik: python3 test-ronde19.py <adres> <opslagprefix> <doeltaal>. WebKit (iPhone) en Chrome."""
import sys,json
from playwright.sync_api import sync_playwright
U,P,DOEL=sys.argv[1:4]; fout=[]; er=[]
def check(ok,w,i=""):
    print(("  ok  " if ok else "  FOUT ")+w+("" if ok else "  ("+str(i)[:400]+")")); fout.append(w) if not ok else 0
with sync_playwright() as p:
    for naam,b in (("iPhone",p.webkit.launch(headless=True)),("computer",p.chromium.launch(channel="chrome",headless=True,args=["--disable-3d-apis","--ignore-certificate-errors"]))):
        for taal in [t for t in ("nl","en","de","fr","es") if t!=DOEL]:
            for breed in (320,390):
                w=naam+" "+taal+" "+str(breed); c=b.new_context(viewport={"width":breed,"height":844},ignore_https_errors=True); pg=c.new_page(); pg.on("pageerror",lambda e:er.append(str(e)[:200]))
                pg.add_init_script("localStorage.setItem('thuisMeldingGezien','1');for(const [k,v] of Object.entries({lang:'%s',introKlaar:true,niveauVraag:1,toegevoegd:'7.2'}))if(!localStorage.getItem('%s'+k))localStorage.setItem('%s'+k,JSON.stringify(v))"%(taal,P,P))
                pg.goto(U); pg.wait_for_function("()=>!document.getElementById('spSplash')&&!!window.SP_HH&&typeof VAST!=='undefined'",timeout=280000); pg.wait_for_timeout(300)
                k=lambda s:pg.evaluate("s=>document.querySelector(s).click()",s)
                k("#nav [data-deel=praten]"); k("[data-tab=gesprek]"); pg.evaluate("()=>{SP_HH.S().convo=[];SP_HH.render()}"); pg.fill("#gIn",{"es":"Gracias.","de":"Danke.","fr":"Merci.","en":"Thank you.","nl":"Dank je."}[DOEL]); k(".wie-knop.partner"); pg.wait_for_timeout(200)
                n0=pg.evaluate("()=>SP_HH.S().convo.length"); k(".vast-knop"); pg.wait_for_selector(".vast-keus")
                check(pg.evaluate("()=>document.querySelectorAll('.vast-tegel').length")==6 and n0>0,w+": zes keuzes")
                mis=[]; al=set()
                for g in ("begrijp","woord","tijd","fout","gevoel","stop"):
                    k("[data-vast=%s]"%g)
                    for vorm in (0,1):
                        if pg.evaluate("()=>!!document.querySelector('.vast-wie')"): pg.evaluate("i=>document.querySelectorAll('.vast-wie .sub-tab')[i].click()",vorm)
                        r=pg.evaluate("()=>({z:[...document.querySelectorAll('.vast-zin')].map(q=>[...q.children].map(s=>s.textContent)),past:document.documentElement.scrollWidth<=innerWidth,klein:[...document.querySelectorAll('.vast-tegel,.vast-zin,.vast-kaart .speak')].filter(q=>q.getBoundingClientRect().height<40).length,buiten:[...document.querySelectorAll('.vast-tegel')].filter(q=>q.scrollWidth>q.clientWidth+1).length,act:document.querySelector('.vast-tegel.active').dataset.vast})")
                        if len(r["z"])<6 or not r["past"] or r["klein"] or r["buiten"] or r["act"]!=g or any(len(z)!=2 or not z[0] or not z[1] or z[0]==z[1] or any(x in z[0]+z[1] for x in "{}|") or "undefined" in z[0]+z[1] for z in r["z"]): mis.append((g,vorm,r))
                        if vorm==1 and g!="woord": al|=set(z[0] for z in r["z"])
                        if g=="begrijp":
                            t=" ".join(z[0] for z in r["z"]); f={"es":("puedes","puede "),"nl":("Kun je","Kunt u"),"de":("Kannst du","Können Sie"),"fr":("Tu peux","Vous pouvez"),"en":("Can you","Can you")}[DOEL]
                            check(f[vorm] in t and (DOEL=="en" or f[1-vorm] not in t),w+": aanspreekvorm %d"%vorm,t)
                    if naam=="iPhone" and taal in("nl","es") and breed==390 and g in("begrijp","gevoel"): pg.screenshot(path="/tmp/r19_%s_%s_%s.png"%(DOEL,taal,g),full_page=True)
                check(not mis,w+": alle zinnen compleet, twee talen, past op het scherm",mis[:1])
                ok=pg.evaluate("l=>l.filter(z=>!SP_HH.goed(z))",list(al)); check(not ok,w+": zinnen tellen als nagekeken",ok)
                k("[data-vast=begrijp]"); k(".vast-zin"); check(pg.evaluate("()=>!!document.getElementById('toonGroot')&&document.querySelector('.toon-groot-es').textContent===document.querySelector('.vast-zin .es').textContent"),w+": tik laat de zin groot zien")
                k(".toon-groot-knoppen .btn:last-child"); k(".vast-kaart .ster"); z=json.loads(pg.evaluate("k=>localStorage.getItem(k)",P+"mijnZinnen")); check(len(z)==1,w+": bewaren",z)
                k("[data-vast=gevoel]"); check(pg.evaluate("()=>!!document.querySelector('.vast-adem')"),w+": rustige tip"); k("[data-tab=gesprek]"); check(pg.evaluate("()=>SP_HH.S().convo.length")==n0,w+": gesprek staat er nog")
                k(".vast-knop"); check(pg.evaluate("()=>document.querySelector('.vast-tegel.active').dataset.vast")=="gevoel",w+": keuze onthouden"); k(".vast-nood"); check(pg.evaluate("()=>SP_HH.S().tab")=="nood",w+": naar Nood")
                c.close()
        b.close()
    check(not er,"geen fouten in de app",er[:3])
print("Alles geslaagd." if not fout else "%d fouten"%len(fout)); sys.exit(1 if fout else 0)
