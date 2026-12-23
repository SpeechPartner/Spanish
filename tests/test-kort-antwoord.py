"""Een goed kort antwoord ("Dos, por favor.") gaat door in het gesprek en telt mee; te kort krijgt een nieuwe kans. Gebruik: [adres] [prefix]"""
import sys,json
from playwright.sync_api import sync_playwright
U=sys.argv[1] if len(sys.argv)>1 else "http://127.0.0.1:8870/testindeling/index.html"; P=sys.argv[2] if len(sys.argv)>2 else "ti_"
fout=[]
def check(ok,w,i=""):
    print(("  ok  " if ok else "  FOUT ")+w+("" if ok else "  ("+str(i)[:400]+")"))
    if not ok: fout.append(w)
with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome",headless=True,args=["--ignore-certificate-errors","--disable-3d-apis"])
    EIGEN=sys.argv[3] if len(sys.argv)>3 else "es"
    for taal,tip in [x for x in (("nl","Kort mag hier"),("en","Short is fine"),("de","Kurz ist hier"),("fr","Court, ça va"),("es","Aquí vale")) if x[0]!=EIGEN]:
        c=b.new_context(viewport={"width":390,"height":844}); pg=c.new_page(); er=[]; pg.on("pageerror",lambda e:er.append(str(e)))
        o={"lang":json.dumps(taal),"introKlaar":"true","niveauVraag":"1","woordenGezien":json.dumps({"restaurant":{"1":1}})}
        pg.add_init_script("localStorage.setItem('thuisMeldingGezien','1');"+"".join("localStorage.setItem('%s%s',%s);"%(P,k,json.dumps(v)) for k,v in o.items()))
        pg.goto(U); pg.wait_for_timeout(3000); pg.wait_for_function("()=>!document.getElementById('spSplash')",timeout=30000); pg.wait_for_timeout(700)
        pg.evaluate("()=>[...document.querySelectorAll('.reinstall-note button')].forEach(b=>b.click())")
        k=lambda s:(pg.evaluate("s=>document.querySelector(s).click()",s),pg.wait_for_timeout(400))
        k("#nav [data-deel=leren]"); k(".lp-onderwerp[data-lp=restaurant]"); k(".lp-stap[data-stap=gesprek] .lp-start")
        st=lambda x:pg.evaluate("()=>{const s=OEF_NAAM.st();return "+x+"}")
        def kies(soort):
            pg.wait_for_function("()=>OEF_NAAM.st().opts&&!OEF_NAAM.st().typing",timeout=20000); pg.wait_for_timeout(250)
            t=st("s.opts.find(o=>o.k==='%s').es"%soort)
            pg.evaluate("t=>{const e=[...document.querySelectorAll('.oef-keuzes button')].find(b=>b.textContent.includes(t));if(!e)throw new Error('mist '+t);e.click()}",t); pg.wait_for_timeout(300)
        kies("matig"); pg.wait_for_function("()=>OEF_NAAM.st().beurt===1",timeout=20000); check(st("s.goed")==1 and st("s.matigen")==0,taal+": Dos, por favor telt als goed en gaat verder")
        check(tip in pg.inner_text(".chat-list") and st("OEFEN.scene('restaurant').versies[1][0].opts.find(o=>o.k==='goed').es") in pg.inner_text(".chat-list"),taal+": tip met het langere antwoord",pg.inner_text(".chat-list")[:300])
        if taal=="nl": pg.screenshot(path="/tmp/k1.png")
        kies("matig"); pg.wait_for_function("()=>OEF_NAAM.st().beurt===2",timeout=20000)
        kies("matig"); pg.wait_for_timeout(500); check(st("s.beurt")==2 and st("s.matigen")==1,taal+": No sé is te kort, nieuwe kans"); kies("goed"); pg.wait_for_function("()=>OEF_NAAM.st().klaar",timeout=20000); check(st("s.res.behaald") and st("s.goed")==3 and st("s.totaal")==4,taal+": gehaald met 3 van 4",st("JSON.stringify(s.res)"))
        r=pg.evaluate("""()=>{for(let i=0;i<80;i++){OPD_TEST.open();OPD_TEST.start('restaurant',4,1);const s=OPD_TEST.st(),j=s.opts.findIndex(o=>o.ok);if(j<0)continue;document.querySelectorAll('#view .opd .quiz-list button')[j].click();return [document.querySelector('#view .opd .card .ok')?1:0,document.querySelector('#view .opd').innerText]}}""")
        check(r and r[0]==1 and "undefined" not in r[1],taal+": ook goed bij de opdracht",r)
        if taal=="nl" or taal=="en" and EIGEN=="nl": pg.wait_for_timeout(300); pg.evaluate("()=>{const e=document.querySelector('#view .opd .card .ok');e&&e.scrollIntoView({block:'center'})}"); pg.wait_for_timeout(400); pg.screenshot(path="/tmp/k2.png"); check("Vlot" in pg.evaluate("()=>JSON.stringify(OEFEN.NIVEAUS)"),"niveau 4 heet Vlot")
        check(not er,taal+": geen fouten",er); c.close()
    b.close()
print("Alles geslaagd." if not fout else str(len(fout))+" fout"); sys.exit(1 if fout else 0)
