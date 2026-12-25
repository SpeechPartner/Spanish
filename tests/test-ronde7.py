"""Ronde 7: Zinnen > Per werkwoord. Gebruik: python3 test-ronde7.py <adres> <opslagprefix> <doeltaal>"""
import sys,json
from playwright.sync_api import sync_playwright
U,P,DOEL=sys.argv[1:4]; fout=[]
def check(ok,w,i=""):
    print(("  ok  " if ok else "  FOUT ")+w+("" if ok else "  ("+str(i)[:400]+")"))
    if not ok: fout.append(w)
NAAM=dict(nl="Per werkwoord",en="By verb",de="Nach Verb",fr="Par verbe",es="Por verbo"); KOP=dict(nl="Ik reageer",en="I respond",de="Ich reagiere",fr="Je réagis",es="Yo reacciono"); N=11 if DOEL=="es" else 10
with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome",headless=True,args=["--ignore-certificate-errors","--disable-3d-apis"])
    for taal in [t for t in NAAM if t!=DOEL]:
        for breed in (320,390):
            er=[]; pg=b.new_page(viewport={"width":breed,"height":800}); pg.on("pageerror",lambda e:er.append(str(e))); pg.goto(U)
            pg.evaluate("([P,t])=>{localStorage.clear();localStorage.setItem('thuisMeldingGezien','1');for(const [k,v] of Object.entries({lang:t,introKlaar:true,niveauVraag:1}))localStorage.setItem(P+k,JSON.stringify(v))}",[P,taal]); pg.reload(); pg.wait_for_timeout(1200); pg.wait_for_function("()=>!document.getElementById('spSplash')",timeout=60000); pg.wait_for_timeout(300)
            pg.evaluate("()=>[...document.querySelectorAll('.reinstall-note button')].forEach(b=>b.click())"); pg.evaluate("()=>document.querySelector('#nav [data-deel=praten]').click()"); pg.evaluate("()=>document.querySelector('[data-tab=zinnen]').click()")
            pg.wait_for_selector(".z-filter"); w=taal+" "+str(breed)
            tabs=pg.evaluate("()=>[...document.querySelectorAll('.z-filter .sub-tab')].map(b=>b.textContent)"); check(len(tabs)==3 and tabs[2]==NAAM[taal],w+": knop heet Per werkwoord",tabs)
            pg.evaluate("()=>document.querySelectorAll('.z-filter .sub-tab')[2].click()"); pg.wait_for_selector(".wk-kies")
            opt=pg.evaluate("()=>[...document.querySelectorAll('.wk-kies option')].map(o=>o.textContent)"); check(len(opt)==N,w+": %d werkwoorden"%N,opt); mis=[]; tel=set()
            for i in range(N):
                r=pg.evaluate("""([d,t])=>{const v=WERKWOORDEN.filter(w=>!w.voor||w.voor===d),K={de:1,nl:2,en:3,fr:4,es:5},i=document.querySelector('.wk-kies select').selectedIndex,uit={i:i,h:document.querySelector('#view .wk-kies').nextSibling.textContent,delen:[...document.querySelectorAll('.wk-deel')].map(x=>[x.dataset.wk,x.querySelector('h2').textContent,[...x.querySelectorAll('.sit-b')].map(b=>[b.querySelector('.es').textContent,b.querySelector('.nl').textContent,b.querySelectorAll('button').length,(b.querySelector('.sit-wie')||{}).textContent])])};
                 uit.moet=['ik','a','r'].map(s=>v[i].z.map((z,k)=>[z,k]).filter(x=>x[0][0]===s).map(x=>[x[0][K[d]],x[0][K[t]],s==='r'?v[i].z[x[1]-1][K[d]]:null]));uit.breed=document.documentElement.scrollWidth<=innerWidth;return uit}""",[DOEL,taal])
                tel.add(r["i"])
                if r["i"]!=i or not r["breed"] or [d[0] for d in r["delen"]]!=["ik","a","r"] or r["delen"][2][1]!=KOP[taal]: mis.append((i,r["i"],r["breed"],r["h"]))
                for d,m in zip(r["delen"],r["moet"]):
                    if len(d[2])!=3 or [x[:2] for x in d[2]]!=[x[:2] for x in m] or any(x[2]<2 for x in d[2]) or (d[0]=="r" and any(y[2] not in (x[3] or "") for x,y in zip(d[2],m))): mis.append((i,d))
                if i==1 and breed==390 and taal=="nl": pg.screenshot(path="/tmp/r7_%s.png"%DOEL,full_page=True)
                pg.evaluate("()=>document.querySelectorAll('.wk-kies .sit-pijl')[1].click()")
            check(not mis and len(tel)==N,w+": elk werkwoord drie keer drie zinnen, reactie bij de juiste zin",mis[:2])
            check(pg.evaluate("()=>document.querySelector('.wk-kies select').selectedIndex")==0,w+": na het laatste weer het eerste")
            pg.evaluate("()=>{const s=document.querySelector('.wk-kies select');s.value='3';s.onchange()}"); check(pg.evaluate("()=>document.querySelector('.wk-kies select').selectedIndex")==3,w+": kiezen uit de lijst")
            pg.evaluate("()=>document.querySelectorAll('.z-filter .sub-tab')[0].click()"); check(pg.evaluate("()=>!!document.querySelector('.sit-kies')&&!document.querySelector('.wk-kies')"),w+": Per situatie werkt nog")
            # Gesprek houdt de oude antwoorden
            pg.evaluate("()=>document.querySelector('[data-tab=gesprek]').click()"); pg.wait_for_selector("#gIn"); q=pg.evaluate("()=>[REACT[0].es,REACT[0].styles[0][1]]"); pg.fill("#gIn",q[0]); pg.press("#gIn","Enter"); pg.wait_for_timeout(1200); check(q[1][:8] in pg.inner_text("#view"),w+": Gesprek stelt nog dezelfde antwoorden voor",q)
            check(not er,w+": geen fouten",er[:2]); pg.close()
    b.close()
print("Alles geslaagd." if not fout else "FOUTEN: %d"%len(fout)); sys.exit(bool(fout))
