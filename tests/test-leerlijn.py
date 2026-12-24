"""Leerlijn op niveau: elke oefenstap gebruikt zinnen van het gekozen niveau, het leerpad gaat in rondes, oude voortgang blijft staan.
Gebruik: python3 test-leerlijn.py [adres van index.html] [opslagprefix]"""
import sys,json
from playwright.sync_api import sync_playwright
U=sys.argv[1] if len(sys.argv)>1 else "http://127.0.0.1:8870/testindeling/index.html"; P=sys.argv[2] if len(sys.argv)>2 else "ti_"
fout=[]
def check(ok,w,i=""):
    print(("  ok  " if ok else "  FOUT ")+w+("" if ok else "  ("+str(i)[:500]+")"))
    if not ok: fout.append(w)
STAP="""()=>{ const uit=[],V=document.querySelector('#view'); let n=0,kort=0,vul=0;
 OPD_TEST.open();
 const wis=t=>t.replace(/[🔊]/gu,'').trim();
 OEFEN.SCENES.forEach(sc=>{ for(let v=1;v<=OEFEN.aantal(sc.id);v++){
  const bt=OPD_TEST.beurten(sc,v), van=x=>x&&bt.some(b=>b===x||b.p===x.p);
  OPD_TEST.stappen.forEach((naam,i)=>{ for(let k=0;k<3;k++){
   try{ OPD_TEST.start(sc.id,i,v); const st=OPD_TEST.st(); st.n=k; OPD_TEST.open; 
     n++; if(st.niv!==v) uit.push([sc.id,v,naam,'niv '+st.niv]);
     window.__r&&0;
     const tekst=V.innerText; if(/undefined|\\bNaN\\b|null/.test(tekst)) uit.push([sc.id,v,naam,'undefined']);
     if(/^antwoord/.test(naam)){ const s=OPD_TEST.st(); if(!s.opts||!bt.some(b=>b.opts.some(o=>o===s.opts[0]))) uit.push([sc.id,v,naam,'andere beurt']); }
     if(naam==='betekenis'){ const s=OPD_TEST.st(); if(!s.opts||s.opts.length!==3||new Set(s.opts.map(o=>o.t)).size!==3) uit.push([sc.id,v,naam,'geen 3 keuzes']); }
     if(/foutzoek|verbeter/.test(naam)){ const s=OPD_TEST.st(); if(!s.item) uit.push([sc.id,v,naam,'geen fout']); else if(s.item.niveau!==v) vul++; }
     if(naam==='volgorde'){ const s=OPD_TEST.st(); if(!s.chips) uit.push([sc.id,v,naam,'geen zin']); else { if(s.chips.length<3||s.chips.length>10) uit.push([sc.id,v,naam,'stukjes '+s.chips.length]); } const z=OPD_TEST.volgorde(sc,v); if(!z.every(x=>bt.includes(x.b))) kort++; }
     if(naam==='uitleg0'&&V.querySelectorAll('.wv-rij').length!==5) uit.push([sc.id,v,naam,'geen 5 woorden']);
     if(naam==='fouten'&&!V.querySelector('.opd-fout')) uit.push([sc.id,v,naam,'geen fouten']);
     if(!V.querySelector('.opd-niv')) uit.push([sc.id,v,naam,'niveau niet zichtbaar']);
   }catch(e){ uit.push([sc.id,v,naam,String(e)]) } }});
 }}); return {uit,n,kort,vul}; }"""
with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome",headless=True,args=["--ignore-certificate-errors","--disable-3d-apis"])
    def nieuw(opslag,w=390):
        c=b.new_context(viewport={"width":w,"height":844},locale="nl-NL"); pg=c.new_page(); pg.er=[]; pg.on("pageerror",lambda e:pg.er.append(str(e)))
        o=dict({"lang":'"nl"',"introKlaar":"true","niveauVraag":"1"},**opslag)
        pg.add_init_script("if(!sessionStorage.getItem('t')){sessionStorage.setItem('t','1');localStorage.setItem('thuisMeldingGezien','1');"+"".join("localStorage.setItem('%s%s',%s);"%(P,k,json.dumps(v)) for k,v in o.items())+"}")
        pg.goto(U); pg.wait_for_timeout(3000); pg.wait_for_function("()=>!document.getElementById('spSplash')",timeout=30000); pg.wait_for_timeout(800); pg.evaluate("()=>[...document.querySelectorAll('button')].filter(b=>b.textContent.trim()==='Begrepen').forEach(b=>b.click())"); return pg
    klik=lambda pg,s:(pg.evaluate("s=>{const e=document.querySelector(s);if(!e)throw new Error('mist '+s);e.click()}",s),pg.wait_for_timeout(400))
    leren=lambda pg:klik(pg,"#nav [data-deel=leren]")
    lees=lambda pg,k:json.loads(pg.evaluate("k=>localStorage.getItem(k)",P+k) or "null")
    # 1. alle stappen, onderwerpen en niveaus
    pg=nieuw({}); r=pg.evaluate(STAP); check(not r["uit"],"alle stappen op elk niveau (%d keer)"%r["n"],(len(r["uit"]),r["uit"][:12]))
    print("      aangevuld met fout van ander niveau: %d; Woordvolgorde van lager niveau: %d"%(r["vul"],r["kort"])); check(not pg.er,"geen fouten",pg.er)
    r=pg.evaluate("()=>{const l=[];OEFEN.SCENES.forEach(s=>{for(let v=1;v<=OEFEN.aantal(s.id);v++){OPD_TEST.start(s.id,0,v);const g=x=>x.echt.graad||1,a=OPD_TEST.fouten(s,'licht'),z=OPD_TEST.fouten(s,'zwaar');if(!a.length||!z.length||Math.max(...a.map(g))>Math.min(...z.map(g)))l.push([s.id,v])}});return l}")
    check(not r,"fouten: eerst de opvallende, dan de verstopte",r); pg.context.close()
    # 2. rondes
    pg=nieuw({}); ids=pg.evaluate("()=>OEFEN.SCENES.map(s=>[s.id,OEFEN.aantal(s.id)])"); naam=pg.evaluate("()=>Object.fromEntries(OEFEN.SCENES.map(s=>[s.id,s.naam.nl]))"); pg.context.close()
    K={"keer":1,"beste":100,"gehaald":True}; L={"keer":0,"beste":0,"gehaald":False}
    def vol(tot): # alles klaar t/m niveau tot
        op={},{}
        for i,m in ids:
            n={str(v):{"stap":13,"klaar":True} for v in range(2,min(tot,m)+1)}
            op[0][i]={"stap":13,"klaar":True,"v":3,"n":n}
            t=min(tot,m); op[1][i]=dict({"versie":t,"behaald":True,"score":100,"keer":t},**{"n%d"%v:(K if v<=t else L) for v in range(1,m+1)})
        return {"opdr":json.dumps(op[0]),"oefen":json.dumps(op[1])}
    for tot in (1,2,3,4):
        pg=nieuw(vol(tot)); leren(pg); t=pg.evaluate("()=>(document.querySelector('.lp-verder')||{}).innerText||''")
        if tot<4: check("Niveau %d van"%(tot+1) in t and "Woorden" in t,"alles op niveau %d klaar: Ga verder geeft niveau %d"%(tot,tot+1),t); klik(pg,".lp-verder-knop"); check(pg.evaluate("()=>OPD_TEST.st().niv")==tot+1,"  en opent op niveau %d"%(tot+1))
        else: check(t=="","alles op alle niveaus klaar: geen Ga verder",t)
        check(not pg.er,"  geen fouten",pg.er); pg.context.close()
    # 3. oude voortgang (van vóór de niveaus) telt als niveau 1 en verdwijnt niet
    a=ids[0][0]; b2=ids[1][0]
    pg=nieuw({"opdr":json.dumps({a:{"stap":13,"klaar":True,"v":3},b2:{"stap":7,"klaar":False,"v":3}}),"lpLaatst":json.dumps(a)}); leren(pg)
    t=pg.inner_text(".lp-verder"); check(naam[a] in t and "Oefengesprek" in t and "Niveau 1" in t,"oude voortgang: alleen nog het gesprek op niveau 1",t)
    klik(pg,".lp-onderwerp[data-lp='%s']"%a); check(pg.evaluate("()=>document.querySelectorAll('.lp-stap.klaar').length")==5,"vijf stappen klaar op niveau 1")
    check(pg.evaluate("()=>new Set([...document.querySelectorAll('.lp-nivk')].map(e=>Math.round(e.getBoundingClientRect().top))).size")==1,"niveauknoppen op één regel"); pg.screenshot(path="/tmp/ll1.png",full_page=True)
    klik(pg,".lp-nivk[data-nv='2']"); check(pg.evaluate("()=>document.querySelectorAll('.lp-stap.klaar').length")==0,"niveau 2 is nog leeg")
    klik(pg,".lp-stap[data-stap=woorden] .lp-start"); pg.evaluate("()=>{const o=document.querySelector('.proef-over');if(o)o.click()}"); klik(pg,".opd-knoppen button.primary")
    o=lees(pg,"opdr"); check(o[a]["klaar"] and o[a]["stap"]==13 and o[a]["n"]["2"]["stap"]==1 and o[b2]["stap"]==7,"stap op niveau 2 apart bewaard, niveau 1 onveranderd",o)
    pg.reload(); pg.wait_for_timeout(5000); pg.wait_for_function("()=>!document.getElementById('spSplash')",timeout=30000); check(lees(pg,"opdr")==o,"blijft staan na opnieuw openen"); check(not pg.er,"geen fouten",pg.er); pg.context.close()
    # 4. gesprek op het niveau van het pad, en de woorden foutloos telt op dat niveau
    pg=nieuw({"niveau":"2"}); leren(pg); t=pg.inner_text(".lp-verder"); check("Niveau 2 van" in t and "Woorden" in t,"halfgevorderd: begint op niveau 2 bij Woorden",t)
    klik(pg,".lp-onderwerp[data-lp='%s']"%a); klik(pg,".lp-stap[data-stap=gesprek] .lp-start"); check(pg.evaluate("()=>OEF_NAAM.st().versie")==2,"gesprek op niveau 2"); pg.context.close()
    # hoger gesprek gehaald: lagere niveaus klaar
    pg=nieuw({"oefen":json.dumps({a:{"versie":3,"behaald":True,"score":90,"keer":1,"n1":L,"n2":L,"n3":K,"n4":L}}),"lpLaatst":json.dumps(a)}); leren(pg); t=pg.evaluate("id=>document.querySelector('.lp-onderwerp[data-lp=\"'+id+'\"] .oef-niv').innerText",a); check("Niveau 3" in t and t.startswith("1 "),"gesprek op niveau 3 gehaald: niveau 1 en 2 hoeven niet meer",t); pg.context.close()
    # 5. gevorderd luistert eerst
    pg=nieuw({"niveau":"3","woordenGezien":json.dumps({a:{"3":1}})}); leren(pg); klik(pg,".lp-onderwerp[data-lp='%s']"%a); klik(pg,".lp-stap[data-stap=gesprek] .lp-start"); pg.wait_for_selector(".oef-lees",timeout=15000); pg.wait_for_timeout(400)
    zin=pg.evaluate("()=>OEF_NAAM.st().shown[0].es"); lijst=lambda:pg.inner_text(".chat-list"); check("Luister eerst" in lijst() and zin[:12] not in lijst(),"gevorderd: tekst eerst verborgen",lijst()); pg.screenshot(path="/tmp/ll2.png")
    klik(pg,".oef-lees"); check("Luister eerst" not in lijst() and "Toon vertaling" in lijst(),"Toon tekst werkt",lijst()); check(not pg.er,"geen fouten",pg.er); pg.context.close()
    pg=nieuw({"niveau":"2","woordenGezien":json.dumps({a:{"2":1}})}); leren(pg); klik(pg,".lp-onderwerp[data-lp='%s']"%a); klik(pg,".lp-stap[data-stap=gesprek] .lp-start"); pg.wait_for_selector(".oef-vt",timeout=15000); check("Luister eerst" not in pg.inner_text(".chat-list"),"halfgevorderd: tekst meteen zichtbaar"); pg.context.close()
    # 6. lange zin bij Woordvolgorde: het begin staat er al, en de goede volgorde wordt goedgekeurd
    pg=nieuw({}); r=pg.evaluate("""()=>{OPD_TEST.open();for(const s of OEFEN.SCENES)for(let v=OEFEN.aantal(s.id);v>=1;v--){const z=OPD_TEST.volgorde(s,v),i=z.findIndex(x=>x.z.es.trim().split(/\\s+/).length>10);if(i<0)continue;
      for(let t=0;t<60;t++){OPD_TEST.start(s.id,12,v);if(!document.querySelector('.opd-begin'))continue;const c=OPD_TEST.st().chips.length;
       for(let k=0;k<c;k++){const st=OPD_TEST.st(),vrij=st.chips.filter(x=>st.gelegd.indexOf(x)<0);document.querySelectorAll('.opd-woorden button')[vrij.indexOf(k)].click()}
       return [c,OPD_TEST.st().keuze,document.querySelector('.opd-begin').innerText]}}}"""); check(r and r[0]==8 and r[1]==1,"lange zin: laatste 8 woorden leggen",r); pg.wait_for_timeout(300); pg.screenshot(path="/tmp/ll3.png"); pg.context.close()
    # 7. smal scherm, andere talen
    for l in ("en","de","fr"):
        pg=nieuw({"lang":'"%s"'%l},360); leren(pg); klik(pg,".lp-onderwerp"); check(pg.evaluate("()=>document.documentElement.scrollWidth<=innerWidth") and "undefined" not in pg.inner_text("#view"),l+", 360 px"); pg.context.close()
    b.close()
print("Alles geslaagd." if not fout else str(len(fout))+" fout"); sys.exit(1 if fout else 0)
