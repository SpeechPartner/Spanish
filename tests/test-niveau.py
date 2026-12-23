"""Eigen niveau: introductie (alleen bij leren en gesprekken), kaart bij Leren, Instellingen, startniveau van gesprekken.
Gebruik: python3 test-niveau.py [adres van index.html] [opslagprefix]"""
import sys
from playwright.sync_api import sync_playwright
U=sys.argv[1] if len(sys.argv)>1 else "http://127.0.0.1:8870/testindeling/index.html"; P=sys.argv[2] if len(sys.argv)>2 else "ti_"
fout=[]
def check(ok,w,i=""):
    print(("  ok  " if ok else "  FOUT ")+w+("" if ok else "  ("+str(i)[:300]+")"))
    if not ok: fout.append(w)
with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome",headless=True,args=["--ignore-certificate-errors","--disable-3d-apis"])
    def nieuw(opslag,q="",w=390):
        c=b.new_context(viewport={"width":w,"height":844},locale="nl-NL"); pg=c.new_page(); pg.er=[]; pg.on("pageerror",lambda e:pg.er.append(str(e)))
        pg.add_init_script("if(!sessionStorage.getItem('t')){sessionStorage.setItem('t','1');localStorage.setItem('thuisMeldingGezien','1');"+"".join("localStorage.setItem('%s%s','%s');"%(P,k,v) for k,v in opslag.items())+"}")
        pg.goto(U+q); pg.wait_for_timeout(4000)
        pg.wait_for_function("()=>!document.getElementById(\"spSplash\")",timeout=30000); pg.wait_for_timeout(900); return pg
    klik=lambda pg,s:(pg.evaluate("s=>{const e=document.querySelector(s);if(!e)throw new Error('mist '+s);e.click()}",s),pg.wait_for_timeout(450))
    h2=lambda pg:pg.evaluate("()=>(document.querySelector('#intro h2')||{}).textContent||''")
    st=lambda pg:pg.evaluate("()=>(document.querySelector('#intro .intro-stap')||{}).textContent||''")
    lees=lambda pg,k:pg.evaluate("k=>localStorage.getItem(k)",P+k)
    leren=lambda pg:klik(pg,"#nav [data-deel=leren]")
    # 1. introductie, leren, nog nooit gesproken
    pg=nieuw({}); check("Welkom" in h2(pg),"nieuwe gebruiker ziet de introductie",h2(pg))
    klik(pg,"#intro .intro-verder"); klik(pg,"#intro [data-doel=leren]")
    check("spreek je al" in h2(pg) and pg.evaluate("()=>document.querySelectorAll('#intro .niv-knop').length")==4,"na De taal leren: niveauvraag met vier keuzes",h2(pg)); check(st(pg)=="3 / 6","stap 3 van 6",st(pg))
    pg.screenshot(path="/tmp/niv1.png")
    check(pg.evaluate("()=>{const k=document.querySelector('.intro-kaart').getBoundingClientRect();return k.bottom<=innerHeight+1||document.querySelector('#intro').scrollHeight>0}"),"kaart bereikbaar")
    klik(pg,"#intro [data-niv='0']"); check("Probeer" in h2(pg) and st(pg)=="4 / 6","daarna gaat de introductie verder",h2(pg)+st(pg))
    klik(pg,"#intro .intro-terug"); check("spreek je al" in h2(pg) and pg.evaluate("()=>document.querySelector('#intro .niv-knop.on').dataset.niv")=="0","Terug: keuze staat er nog"); klik(pg,"#intro [data-niv='0']")
    klik(pg,"#intro .intro-over"); pg.wait_for_timeout(600); check(lees(pg,"niveau")=="0" and "basis" in pg.inner_text("#view").lower() and pg.evaluate("()=>!!document.querySelector('.basis-check')"),"nog nooit gesproken: opent Eerst de basis",pg.inner_text("#view")[:120]); check(not pg.er,"geen fouten",pg.er)
    klik(pg,".terug-basis"); klik(pg,".terug-hub"); check("Begin hier" in pg.inner_text("#view") and "Nog nooit gesproken" in pg.inner_text(".niv-regel"),"Leren: Begin hier met de basis",pg.inner_text("#view")[:200]); pg.screenshot(path="/tmp/niv2.png"); pg.context.close()
    # 2. op reis: geen vraag
    pg=nieuw({}); klik(pg,"#intro .intro-verder"); klik(pg,"#intro [data-doel=reis]"); check("Probeer" in h2(pg) and st(pg)=="3 / 5","op reis: geen niveauvraag",h2(pg)+st(pg)); klik(pg,"#intro .intro-over"); check(lees(pg,"niveau") is None,"niets opgeslagen"); pg.context.close()
    # 3. vanaf de hoofdpagina
    pg=nieuw({"lang":'"nl"',"doel":'"gesprek"'},"?hub=1"); check("spreek je al" in h2(pg) and st(pg)=="4 / 7","vanaf de hoofdpagina: meteen de niveauvraag",h2(pg)+st(pg)); klik(pg,".niv-weetniet"); check(lees(pg,"niveau")=="1","Weet ik niet = Beginner"); pg.context.close()
    pg=nieuw({"lang":'"nl"',"doel":'"reis"'},"?hub=1"); check("Probeer" in h2(pg),"hoofdpagina, op reis: geen vraag",h2(pg)); pg.context.close()
    # 4. bestaande gebruiker met voortgang
    pg=nieuw({"lang":'"nl"',"introKlaar":"true","oefen":'{"cafe":{"versie":1,"behaald":true,"score":100,"keer":1,"n1":{"keer":1,"beste":100,"gehaald":true},"n2":{"keer":0,"beste":0,"gehaald":false}}}'})
    check(h2(pg)=="","bestaande gebruiker: geen introductie"); leren(pg); check(pg.evaluate("()=>!!document.querySelector('.niv-kaart')"),"kaartje bovenaan Leren"); pg.screenshot(path="/tmp/niv3.png")
    klik(pg,".niv-over"); check(pg.evaluate("()=>!document.querySelector('.niv-kaart')&&!!document.querySelector('.niv-regel')"),"Sla over: vraag weg, regel blijft")
    klik(pg,".niv-wijzig"); klik(pg,".niv-knop[data-niv='2']"); check("Halfgevorderd" in pg.inner_text(".niv-regel"),"Halfgevorderd gekozen")
    v=pg.evaluate("()=>OEFEN.SCENES.map(s=>[s.id,OEFEN.versie({},s.id),OEFEN.aantal?OEFEN.aantal(s.id):0])"); check(all(x[1]==2 for x in v),"nieuwe gesprekken beginnen op niveau 2",v)
    s=pg.evaluate("k=>{const o=JSON.parse(localStorage.getItem(k));return JSON.stringify(o.cafe)}",P+"oefen"); check('"beste":100' in s,"bestaande voortgang blijft staan",s)
    klik(pg,".lp-onderwerp[data-lp='"+v[-1][0]+"']"); check(pg.evaluate("()=>document.querySelector('.lp-stap.nu').dataset.stap")=="woorden" and pg.evaluate("()=>document.querySelectorAll('.lp-stap:not(.lp-basis)').length")==5,"halfgevorderd begint bij Woorden (niveau 2), alle vijf stappen zichtbaar",pg.evaluate("()=>[...document.querySelectorAll('.lp-stap')].map(e=>e.dataset.stap+' '+e.className)"))
    klik(pg,".lp-stap[data-stap=gesprek] .lp-start"); check(pg.evaluate("()=>/Verdieping/.test(document.querySelector('#view').innerText)"),"oefengesprek opent op Verdieping",pg.inner_text("#view")[:160])
    leren(pg); klik(pg,"#setBtn"); check(pg.evaluate("()=>document.getElementById('nivSel').value")=="2","Instellingen toont hetzelfde niveau"); pg.wait_for_timeout(500); pg.screenshot(path="/tmp/niv4.png")
    if pg.evaluate("()=>!!document.querySelector('[data-naar=leren]')"): klik(pg,"[data-naar=leren]")
    pg.select_option("#nivSel","3"); pg.wait_for_timeout(400); check(lees(pg,"niveau")=="3","wijzigen bij Instellingen")
    r=pg.evaluate("()=>OEFEN.SCENES.map(s=>OEFEN.versie({},s.id))"); check(all(x==3 for x in r),"gevorderd begint op niveau 3",r)
    r=pg.evaluate("()=>{const id=OEFEN.SCENES[0].id,o=OEFEN.bijwerken({},id,OEFEN.resultaat(1,5,true),3);return [OEFEN.versie(o,id),OEFEN.voortgang({}).verdieping]}"); check(r==[2,0],"niet gehaald op 3: terug naar 2; niets gedaan telt niet als verdieping",r)
    pg.reload(); pg.wait_for_timeout(6000); check(pg.evaluate("()=>OEFEN.versie({},OEFEN.SCENES[0].id)")==3,"onthouden na opnieuw openen"); check(not pg.er,"geen fouten",pg.er); pg.context.close()
    # 5. andere talen
    for l,w in (("en","Spanish"),("de","Spanisch"),("fr","espagnol")):
        pg=nieuw({"lang":'"%s"'%l,"introKlaar":"true"},"",360); leren(pg); t=pg.inner_text(".niv-kaart"); check(w in t and "undefined" not in t and pg.evaluate("()=>document.documentElement.scrollWidth<=innerWidth"),"kaartje in "+l+", 360 px",t[:80]); pg.context.close()
    b.close()
print("Alles geslaagd." if not fout else str(len(fout))+" fout"); sys.exit(1 if fout else 0)
