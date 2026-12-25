"""Ronde 6: Zeg het zelf op de iPhone: Whisper kiest tussen de goede zin en de bekende fout. Met nagebootste iPhone, microfoon en spraakwerker.
Gebruik: python3 test-ronde6.py <adres> <opslagprefix> <doeltaal> [alleen deze gebruikerstaal]"""
import sys,json
from playwright.sync_api import sync_playwright
U,P,DOEL=sys.argv[1:4]; ALLEEN=sys.argv[4:]; fout=[]
def check(ok,w,i=""):
    print(("  ok  " if ok else "  FOUT ")+w+("" if ok else "  ("+str(i)[:500]+")"))
    if not ok: fout.append(w)
# ZEG = wat de herkenning opschrijft; KIEZEN(zinnen) = scores per zin; LOG = wat de werker kreeg
NEP="""window.LOG=[];window.ZEG='';window.KIEZEN=null;window.Worker=class{constructor(u){this.u=String(u)}terminate(){}postMessage(d){LOG.push({t:d.type,z:d.zinnen,c:d.code,n:d.audio?d.audio.length:0});setTimeout(()=>{const m=this.onmessage;if(!m)return;
if(d.type==='load')m({data:{type:'ready'}});else if(d.type==='run')m({data:{type:'result',id:d.id,text:ZEG}});else if(d.type==='kies'){if(KIEZEN==='kapot')m({data:{type:'error',id:d.id,phase:'kies',message:'nep'}});else if(KIEZEN!=='stil')m({data:{type:'keus',id:d.id,uit:d.zinnen.map((z,i)=>KIEZEN(z,i,d.zinnen))}})}},15)}};"""
UA="Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1"
NLT=("Ik weet het niet","Zeg het nog","Nog eens zeggen","Ik zei het")
with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome",headless=True,args=["--ignore-certificate-errors","--disable-3d-apis","--use-fake-ui-for-media-stream","--use-fake-device-for-media-stream","--autoplay-policy=no-user-gesture-required"])
    for taal in [t for t in ("nl","en","de","fr","es") if t!=DOEL and (not ALLEEN or t in ALLEEN)]:
        c=b.new_context(viewport={"width":360,"height":800},permissions=["microphone"],user_agent=UA,service_workers="block"); c.add_init_script(NEP); er=[]; nl=[]
        pg=c.new_page(); pg.on("pageerror",lambda e:er.append(str(e)))
        k=lambda s:(pg.evaluate("s=>{const e=document.querySelector(s);if(!e)throw new Error('mist '+s+' in '+document.querySelector('#view').innerText.slice(0,400));e.click();const o=document.querySelector('.proef-over');if(o)o.click()}",s),pg.wait_for_timeout(60))
        is_=lambda s:pg.evaluate("s=>!!document.querySelector(s)",s)
        st=lambda key:json.loads(pg.evaluate("k=>localStorage.getItem(k)",P+key) or "null")
        def let(w):
            t=pg.inner_text("#view")
            if "undefined" in t or "[object" in t or not pg.evaluate("()=>document.documentElement.scrollWidth<=innerWidth"): nl.append((w,"undefined of te breed"))
            if taal!="nl" and DOEL!="nl" and any(y in t for y in NLT): nl.append((w,"Nederlands"))
            return t
        def schoon():
            pg.goto(U); pg.evaluate("([P,t])=>{localStorage.clear();localStorage.setItem('thuisMeldingGezien','1');for(const [k,v] of Object.entries({lang:t,introKlaar:true,niveauVraag:1,whModel:'tiny'}))localStorage.setItem(P+k,JSON.stringify(v))}",[P,taal]); pg.reload(); pg.wait_for_timeout(1200); pg.wait_for_function("()=>!document.getElementById('spSplash')",timeout=60000); pg.wait_for_timeout(300)
            pg.evaluate("()=>[...document.querySelectorAll('.reinstall-note button')].forEach(b=>b.click())"); pg.evaluate("()=>OPD_TEST.whLoad().then(()=>1)")
        doel=lambda:pg.evaluate("()=>{const t=document.querySelector('.zelf .big-nl').textContent,s=OPD_TEST.st();for(let v=s.niv;v>=1;v--)for(const b of OPD_TEST.beurten(OEFEN.scene(s.scene),v)){const g=b.opts.find(o=>o.k==='goed');if(OPD_TEST.naamL(g.gl)===t)return OPD_TEST.naam(g.es)}}")
        def zelf(met=True):
            for s in ("hotel","weg","station","cafe","restaurant","wonen"):
                k("#nav [data-deel=vandaag]"); k("#nav [data-deel=leren]")
                if is_(".terug-hub"): k(".terug-hub")
                k(".lp-onderwerp[data-lp=%s]"%s); k(".lp-stap[data-stap=zelf] .lp-start"); d=doel()
                n=pg.evaluate("d=>{for(const s of OEFEN.SCENES)for(const v in s.versies)for(const b of s.versies[v]){const g=b.opts.find(o=>o.k==='goed').es;if(OPD_TEST.naam(g)===d)return [OPD_TEST.zsFouten({id:g,wie:''}).length,OPD_TEST.voorbeelden(g).map(OPD_TEST.naam)]}return [0,[]]}",d)
                if n[0]==1 and n[1]: return d,n[1]
            raise SystemExit("geen zin")
        def zeg(tekst,kies):
            pg.evaluate("([t,f])=>{window.ZEG=t;window.KIEZEN=/^=>|=>/.test(f)?eval(f):f;window.LOG=[]}",[tekst,kies]); k(".zelf-mic"); pg.wait_for_selector(".zelf-stop",timeout=8000); pg.wait_for_timeout(700); k(".zelf-stop"); pg.wait_for_function("()=>document.querySelector('.zelf-opnieuw,.zelf-wacht')",timeout=20000); pg.wait_for_timeout(80)
        kan=lambda:[x["r"] for x in (st("kan") or {}).values()]
        GOED="(z,i)=>({s:i?-20:-5,g:-.5,w:-1})"; FOUT="(z,i)=>({s:i?-5:-20,g:-.5,w:-1})"; TWIJFEL="(z,i)=>({s:i?-5.5:-5,g:-.5,w:-1})"; NIETS="(z,i)=>({s:-50,g:-5,w:-12})"
        schoon(); d,v=zelf(); zeg("bla krwx foe",GOED); t=let("goed"); L=pg.evaluate("()=>LOG"); kz=[x for x in L if x["t"]=="kies"]
        check(is_(".zelf-oef .ok") and d in t and "krwx" not in t and all(r=="goed" for r in kan()),taal+": slecht verstaan maar goed gezegd telt als goed",t[:300])
        check(len(kz)==1 and len(kz[0]["z"])==2 and kz[0]["z"][0]==d and kz[0]["c"]==DOEL and kz[0]["n"]>8000,taal+": werker krijgt de goede zin, de bekende fout en het geluid",kz)
        schoon(); d,v=zelf(); zeg(d,FOUT); t=let("fout 1"); check(is_(".zelf-wacht .oef-kaart") and not kan() and not is_(".zelf-volgende"),taal+": door de herkenning verbeterde fout wordt gehoord: eerst nog eens",t[:300])
        k(".zelf-nogeens"); zeg(d,FOUT); let("fout 2"); check(is_(".zelf-oef .bad") and is_(".oef-kaart") and all(r=="fout" for r in kan()),taal+": tweede keer telt als fout",kan())
        schoon(); d,v=zelf(); zeg(d,TWIJFEL); t=let("twijfel"); check(is_(".zelf-wacht") and not is_(".oef-kaart") and not kan(),taal+": bij twijfel nog eens, zonder oordeel",t[:300])
        if taal=="nl" or ALLEEN: pg.screenshot(path="/tmp/r6_twijfel_%s.png"%DOEL)
        k(".zelf-nogeens"); zeg(d,TWIJFEL); let("twijfel 2"); check(is_(".zelf-oef .ok") and all(r=="goed" for r in kan()),taal+": blijft het twijfel, dan het voordeel van de twijfel",kan())
        schoon(); d,v=zelf(); zeg("bla krwx foe",NIETS); let("niets"); check(is_(".zelf-oef .bad") and all(r=="fout" for r in kan()),taal+": iets heel anders blijft fout",kan())
        schoon(); d,v=zelf(); zeg("bla krwx foe","(z,i,a)=>z===%s?{s:-5,g:-.4,w:-1}:{s:-50,g:-5,w:-12}"%json.dumps(v[0])); t=let("anders"); check(is_(".zelf-oef .ok") and v[0] in t,taal+": andere goede formulering ook",(v[0],t[:300]))
        schoon(); d,v=zelf(); zeg(d,"kapot"); check(is_(".zelf-oef .ok"),taal+": lukt kiezen niet, dan het gewone oordeel")
        pg.evaluate("()=>{OPD_TEST.KIES.wacht=500}"); schoon(); d,v=zelf(); pg.evaluate("()=>{OPD_TEST.KIES.wacht=500}"); zeg("bla krwx foe","stil"); check(is_(".zelf-oef .bad"),taal+": duurt kiezen te lang, dan het gewone oordeel")
        schoon(); d,v=zelf(); pg.evaluate("()=>{LOG=[]}"); pg.fill(".zelf-vorm input",d.lower()); k(".zelf-klaar"); check(is_(".zelf-oef .ok") and not pg.evaluate("()=>LOG.length"),taal+": typen gebruikt het niet")
        check(not er and not nl,taal+": geen fouten, niets te breed, teksten vertaald",(er[:3],nl[:5])); c.close()
    b.close()
print("Alles geslaagd." if not fout else "FOUTEN: %d"%len(fout)); sys.exit(bool(fout))
