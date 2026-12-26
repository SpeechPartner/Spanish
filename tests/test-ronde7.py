"""Ronde 7: Zinnen > Per werkwoord. Gebruik: python3 test-ronde7.py <adres> <opslagprefix> <doeltaal>"""
import sys,json
from playwright.sync_api import sync_playwright
U,P,DOEL=sys.argv[1:4]; fout=[]
def check(ok,w,i=""):
    print(("  ok  " if ok else "  FOUT ")+w+("" if ok else "  ("+str(i)[:400]+")"))
    if not ok: fout.append(w)
NAAM=dict(nl="Per werkwoord",en="By verb",de="Nach Verb",fr="Par verbe",es="Por verbo"); KOP=dict(nl="Ik reageer",en="I respond",de="Ich reagiere",fr="Je réagis",es="Yo reacciono"); N=51 if DOEL=="es" else 50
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
                r=pg.evaluate("""([d,t])=>{const v=WERKWOORDEN.filter(w=>!w.voor||w.voor===d),K={de:1,nl:2,en:3,fr:4,es:5},i=document.querySelector('.wk-kies select').selectedIndex,z=v[i].z,rij=(r)=>[r[0],r[K[d]],r[K[t]]];
                 return {i:i,breed:document.documentElement.scrollWidth<=innerWidth,kaarten:[...document.querySelectorAll('.wk-kaart')].map(c=>[...c.querySelectorAll('.wk-rij')].map(q=>[q.dataset.wk,q.querySelector('.es').textContent,q.querySelector('.nl').textContent])),knoppen:[...document.querySelectorAll('.wk-rij')].map(q=>q.querySelectorAll('.speak').length),vlag:document.querySelectorAll('.wk-kaart .vlag').length,tekst:document.querySelector('#view').innerText,
                 moet:[z.filter(r=>r[0]==='ik').map(rij)].concat(z.map((r,k)=>r[0]==='a'?[rij(r),rij(z[k+1])]:0).filter(Boolean))}}""",[DOEL,taal])
                tel.add(r["i"])
                if r["i"]!=i or not r["breed"] or r["kaarten"]!=r["moet"] or len(r["moet"])!=4 or r["knoppen"]!=[2]*9 or r["vlag"]!=4 or r["tekst"].count(KOP[taal])!=3: mis.append((i,{k:x for k,x in r.items() if k!="tekst"}))
                if i==1 and breed==390 and taal=="nl": pg.screenshot(path="/tmp/r7_%s.png"%DOEL,full_page=True)
                pg.evaluate("()=>document.querySelectorAll('.wk-kies .sit-pijl')[1].click()")
            check(not mis and len(tel)==N,w+": elk werkwoord 9 zinnen op 4 kaarten, reactie onder de juiste zin",mis[:2])
            check(pg.evaluate("()=>document.querySelector('.wk-kies select').selectedIndex")==0,w+": na het laatste weer het eerste")
            kn=pg.evaluate("()=>[...document.querySelectorAll('.wk-kaart .speak,.wk-kaart .vlag')].map(b=>{const c=getComputedStyle(b),r=b.getBoundingClientRect();return [c.backgroundColor,c.boxShadow,Math.round(r.width),Math.round(r.height)]})"); check(all(x[0]=="rgba(0, 0, 0, 0)" and x[1]=="none" and x[2]>=40 and x[3]>=44 for x in kn),w+": rustige knoppen, groot genoeg",kn[:3])
            pg.evaluate("()=>document.querySelectorAll('.wk-kaart')[1].querySelector('.ster').click()"); z=json.loads(pg.evaluate("k=>localStorage.getItem(k)",P+"mijnZinnen")); check(len(z)==1 and z[0]["es"]==pg.evaluate("()=>document.querySelectorAll('.wk-kaart')[1].querySelector('.es').textContent"),w+": bewaren",z)
            pg.evaluate("()=>document.querySelectorAll('.wk-kaart')[1].querySelector('.vlag').click()"); pg.wait_for_timeout(100); check(pg.evaluate("()=>document.querySelectorAll('.vlag-keus').length")==2,w+": fout melden: kies de zin"); pg.reload(); pg.wait_for_timeout(1200); pg.wait_for_function("()=>!document.getElementById('spSplash')",timeout=60000); pg.wait_for_timeout(300); pg.evaluate("()=>[...document.querySelectorAll('.reinstall-note button')].forEach(b=>b.click())"); pg.evaluate("()=>document.querySelector('#nav [data-deel=praten]').click()"); pg.evaluate("()=>document.querySelector('[data-tab=zinnen]').click()"); pg.evaluate("()=>document.querySelectorAll('.z-filter .sub-tab')[2].click()")
            pg.evaluate("()=>{const s=document.querySelector('.wk-kies select');s.value='3';s.onchange()}"); check(pg.evaluate("()=>document.querySelector('.wk-kies select').selectedIndex")==3,w+": kiezen uit de lijst")
            pg.evaluate("()=>document.querySelectorAll('.z-filter .sub-tab')[0].click()"); check(pg.evaluate("()=>!!document.querySelector('.sit-kies')&&!document.querySelector('.wk-kies')"),w+": Per situatie werkt nog")
            # Gesprek houdt de oude antwoorden
            pg.evaluate("()=>document.querySelector('[data-tab=gesprek]').click()"); pg.wait_for_selector("#gIn"); q=pg.evaluate("()=>[REACT[0].es,REACT[0].styles[0][1]]"); pg.fill("#gIn",q[0]); pg.press("#gIn","Enter"); pg.wait_for_timeout(1200); o=pg.evaluate("()=>[...document.querySelectorAll('.snel')].map(e=>e.innerText.replace(/\\n/g,' = '))"); check(len(o)>=2 and all(" = " in y for y in o),w+": Gesprek stelt antwoorden voor op een zin uit de oude pagina",[q[0],o]); print("     ",q[0],"->",o)
            check(not er,w+": geen fouten",er[:2]); pg.close()
    b.close()
print("Alles geslaagd." if not fout else "FOUTEN: %d"%len(fout)); sys.exit(bool(fout))
