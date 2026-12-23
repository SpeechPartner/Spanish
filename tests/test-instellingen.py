"""Instellingen als menu: zes groepen, elke instelling precies één keer en werkend, terug, talen, thema's. Gebruik: [adres] [prefix]"""
import sys,json
from playwright.sync_api import sync_playwright
U=sys.argv[1] if len(sys.argv)>1 else "http://127.0.0.1:8870/testindeling/index.html"; P=sys.argv[2] if len(sys.argv)>2 else "ti_"
IDS="langSel themeSel nivSel genSel ownGenSel rate voiceSel piperOk offlineAlles bergOk tikGebaren papRust papPraat meldStatus meldVerstuur meldWis exportData wipeAll resetUnd resetProg".split()
fout=[]
def check(ok,w,i=""):
    print(("  ok  " if ok else "  FOUT ")+w+("" if ok else "  ("+str(i)[:400]+")"))
    if not ok: fout.append(w)
with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome",headless=True,args=["--ignore-certificate-errors","--disable-3d-apis"])
    def nieuw(taal="nl",w=390,h=844,th="standaard"):
        c=b.new_context(viewport={"width":w,"height":h}); pg=c.new_page(); pg.er=[]; pg.on("pageerror",lambda e:pg.er.append(str(e)))
        o={"lang":json.dumps(taal),"introKlaar":"true","niveauVraag":"1","theme":json.dumps(th)}
        pg.add_init_script("if(!sessionStorage.t){sessionStorage.t=1;localStorage.setItem('thuisMeldingGezien','1');"+"".join("localStorage.setItem('%s%s',%s);"%(P,k,json.dumps(v)) for k,v in o.items())+"}")
        pg.goto(U); pg.wait_for_timeout(3000); pg.wait_for_function("()=>!document.getElementById('spSplash')",timeout=30000); pg.wait_for_timeout(700)
        pg.evaluate("()=>[...document.querySelectorAll('.reinstall-note button')].forEach(b=>b.click())"); return pg
    k=lambda pg,s:(pg.evaluate("s=>{const e=document.querySelector(s);if(!e)throw new Error('mist '+s);e.click()}",s),pg.wait_for_timeout(450))
    ziet=lambda pg:pg.evaluate("()=>[...document.querySelectorAll('.set-blad:not([hidden])')].map(e=>e.dataset.set)")
    lees=lambda pg,x:pg.evaluate("k=>localStorage.getItem(k)",P+x)
    pg=nieuw(); k(pg,"#setBtn")
    check(pg.evaluate("()=>document.querySelectorAll('.set-item').length")==6 and not ziet(pg),"menu met zes groepen"); pg.screenshot(path="/tmp/s1.png")
    check(pg.evaluate("ids=>ids.filter(i=>document.querySelectorAll('.set-blad #'+i).length!==1)",IDS)==[],"alle twintig instellingen staan er, elk één keer")
    r=pg.evaluate("()=>{const p=document.getElementById('settings');return [p.scrollHeight,p.clientHeight,[...document.querySelectorAll('.set-item')].every(e=>e.getBoundingClientRect().height>=44)]}"); check(r[0]<=r[1]+1 and r[2],"menu past zonder scrollen, tikvlakken groot genoeg",r)
    for g in ("taal","leren","stem","toegang","offline","gegevens"):
        k(pg,"[data-naar=%s]"%g); r=pg.evaluate("()=>[document.getElementById('setMenu').hidden,document.activeElement.className,document.getElementById('settings').classList.contains('open')]")
        check(ziet(pg)==[g] and r==[True,"set-titel",True],"%s: eigen pagina"%g,(ziet(pg),r)); pg.screenshot(path="/tmp/s_%s.png"%g); k(pg,".set-blad:not([hidden]) .set-terug"); check(not ziet(pg) and pg.evaluate("()=>document.activeElement.dataset.naar")==g,"  terug naar het menu")
    k(pg,"[data-naar=toegang]"); check(pg.evaluate("()=>['tikGebaren','papRust','papPraat'].every(i=>document.getElementById(i).offsetParent)"),"gebaren en papegaai onder Toegankelijkheid"); k(pg,"#tikGebaren"); check(lees(pg,"tikGebaren")=="true","tikgebaren aan wordt bewaard",lees(pg,"tikGebaren")); k(pg,".set-blad:not([hidden]) .set-terug"); check("Gebaren aan" in pg.inner_text("[data-naar=toegang]"),"menu toont de nieuwe stand",pg.inner_text("[data-naar=toegang]"))
    k(pg,"[data-naar=stem]"); pg.evaluate("()=>{const r=document.getElementById('rate');r.value=0.7;r.dispatchEvent(new Event('input',{bubbles:true}));r.dispatchEvent(new Event('change',{bubbles:true}))}"); check(lees(pg,"rate") in ("0.7",'"0.7"'),"snelheid wordt bewaard",lees(pg,"rate"))
    k(pg,"#setBtn"); k(pg,"#setBtn"); check(not ziet(pg) and "0.7x" in pg.inner_text("[data-naar=stem]"),"opnieuw openen begint bij het menu")
    k(pg,"[data-naar=leren]"); pg.select_option("#nivSel","2"); pg.wait_for_timeout(300); check(lees(pg,"niveau")=="2" and ziet(pg)==["leren"],"niveau wijzigen blijft op de pagina",ziet(pg)); k(pg,".set-blad:not([hidden]) .set-terug")
    k(pg,"[data-naar=taal]"); pg.select_option("#themeSel","jungle"); pg.wait_for_timeout(400); pg.select_option("#langSel","de"); pg.wait_for_timeout(500); check(ziet(pg)==["taal"] and "Sprache und Anzeige" in pg.inner_text(".set-blad:not([hidden])"),"taal wisselen vertaalt de pagina meteen",pg.inner_text(".set-blad:not([hidden])")[:80]); k(pg,".set-blad:not([hidden]) .set-terug"); check("Deutsch" in pg.inner_text("[data-naar=taal]"),"menu toont Deutsch"); 
    pg.mouse.click(200,820); pg.wait_for_timeout(400); check(not pg.evaluate("()=>document.getElementById('settings').classList.contains('open')"),"ernaast tikken sluit"); check(not pg.er,"geen fouten",pg.er); pg.context.close()
    for taal in ("en","de","fr"):
        pg=nieuw(taal,320,640); k(pg,"#setBtn"); t=pg.inner_text("#settings"); check("undefined" not in t and "Taal" not in t and pg.evaluate("()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.set-item')].every(e=>e.scrollWidth<=e.clientWidth+1)"),taal+", 320 px",t[:200])
        for g in ("gegevens","leren"): k(pg,"[data-naar=%s]"%g); check("undefined" not in pg.inner_text("#settings") and pg.evaluate("()=>{const p=document.getElementById('settings');return p.scrollWidth<=p.clientWidth+1}"),"  "+g); k(pg,".set-blad:not([hidden]) .set-terug")
        pg.context.close()
    KLEUR="""sel=>{const L=c=>{const v=c.map(x=>{x/=255;return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4)});return .2126*v[0]+.7152*v[1]+.0722*v[2]},P=s=>(s.match(/[\\d.]+/g)||[]).map(Number);
      return [...document.querySelectorAll(sel)].filter(e=>e.offsetParent&&e.textContent.trim()).map(e=>{let a=1,b=null;for(let n=e;n;n=n.parentElement){const s=getComputedStyle(n);if(!b){a*=+s.opacity;const c=P(s.backgroundColor);if(c.length===3||c[3]===1)b=c.slice(0,3)}}
      const f=P(getComputedStyle(e).color).slice(0,3).map((x,i)=>x*a+b[i]*(1-a)),x=L(f),y=L(b);return [e.textContent.trim().slice(0,20),Math.round((Math.max(x,y)+.05)/(Math.min(x,y)+.05)*10)/10]}).filter(r=>r[1]<4.5)}"""
    for th,donker in (("standaard",0),("systeem",1),("cafe",0),("ijs",0),("jungle",0),("ruimte",0)):
        pg=nieuw("nl",390,844,th)
        if donker: pg.emulate_media(color_scheme="dark"); pg.wait_for_timeout(500)
        s=pg.evaluate(KLEUR,".vast-knop"); k(pg,"#setBtn"); r=pg.evaluate(KLEUR,".set-item b, .set-nu, .set-kop span"); pg.screenshot(path="/tmp/s_%s.png"%th); k(pg,"[data-naar=gegevens]"); r+=pg.evaluate(KLEUR,".set-titel, .set-sub, .set-terug"); k(pg,".set-blad:not([hidden]) .set-terug"); k(pg,"[data-naar=toegang]"); r+=pg.evaluate(KLEUR,".set-titel, .set-blad label span")
        check(not r and not pg.er,"thema %s: contrast minstens 4,5"%th,r)
        check(not s,"  Ik loop vast leesbaar",s)
        pg.context.close()
    b.close()
print("Alles geslaagd." if not fout else str(len(fout))+" fout"); sys.exit(1 if fout else 0)
