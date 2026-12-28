"""Ronde 12: de app overleeft een herstart door de iPhone en gebruikt minder geheugen. Gebruik: python3 test-ronde12.py <adres> <opslagprefix> <doeltaal>
Draait in WebKit (de motor van de iPhone). Het spraakmodel komt uit /home/claude/whisper/tiny."""
import sys,os,json,re,time
from playwright.sync_api import sync_playwright
U,P,DOEL=sys.argv[1:4]; fout=[]; TAAL="nl" if DOEL!="nl" else "en"
UA="Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1"
def check(ok,w,i=""):
    print(("  ok  " if ok else "  FOUT ")+w+("" if ok else "  ("+str(i)[:500]+")"))
    if not ok: fout.append(w)
ZIN=dict(es="¿Tienes hijos?",nl="Heb je kinderen?",de="Hast du Kinder?",fr="Tu as des enfants ?",en="Do you have any children?")[DOEL]
def maak(b,ua=UA,**x):
    c=b.new_context(user_agent=ua,viewport={"width":390,"height":760},has_touch=True,ignore_https_errors=True,service_workers="block")
    def r(route):
        f="/home/claude/whisper/tiny/"+route.request.url.split("?")[0].split("/")[-1]
        route.fulfill(status=200,body=open(f,"rb").read(),headers={"access-control-allow-origin":"*"}) if os.path.exists(f) else route.fulfill(status=404,body="",headers={"access-control-allow-origin":"*"})
    c.route("**/huggingface.co/**",r); pg=c.new_page(); pg.goto(U)
    pg.evaluate("([P,x])=>{localStorage.clear();localStorage.setItem('thuisMeldingGezien','1');for(const [k,v] of Object.entries(Object.assign({introKlaar:true,niveauVraag:1,whModel:'tiny'},x)))localStorage.setItem(P+k,JSON.stringify(v))}",[P,dict(dict(lang=TAAL),**x)]); return c,open_(pg)
er=[]
def open_(pg):
    c=pg.context; pg.close(); pg=c.new_page(); pg.on("pageerror",lambda e:None if "access control" in str(e) else er.append(str(e))); pg.goto(U); pg.wait_for_timeout(1500); pg.wait_for_function("()=>!document.getElementById('spSplash')",timeout=60000); pg.wait_for_timeout(300); return pg
NEP="""()=>{class C{constructor(){this.sampleRate=16000;this.state='running';this.destination={}} createMediaStreamSource(){return{connect(){},disconnect(){}}} createScriptProcessor(n){const p={connect(){},disconnect(){},onaudioprocess:null};this.iv=setInterval(()=>{if(p.onaudioprocess)p.onaudioprocess({inputBuffer:{getChannelData:()=>new Float32Array(4096).map((_, i)=>Math.sin(i/9)*.2)}})},250);return p} createGain(){return{gain:{value:1},connect(){}}} resume(){return Promise.resolve()} close(){clearInterval(this.iv);return Promise.resolve()}}
window.AudioContext=window.webkitAudioContext=C;window.MediaRecorder=undefined;Object.defineProperty(navigator,'mediaDevices',{configurable:true,value:{getUserMedia:async()=>({getAudioTracks:()=>[{label:'nep',readyState:'live',stop(){}}],getTracks:()=>[{stop(){}}]})}})}"""
def naar(pg): pg.evaluate("()=>{[...document.querySelectorAll('.reinstall-note button')].forEach(b=>b.click());document.querySelector('#nav [data-deel=praten]').click();document.querySelector('[data-tab=gesprek]').click()}"); pg.wait_for_timeout(300)
teken=lambda pg:json.loads(pg.evaluate("k=>localStorage.getItem(k)||'null'",P+"whBezig"))
zuin=lambda pg:pg.evaluate("k=>localStorage.getItem(k)",P+"zuinig")
mic=lambda pg:pg.evaluate("()=>document.querySelector('.chat-comp .g-mic.partner').click()")
klaar=lambda pg:pg.wait_for_function("()=>!/wordt nog geladen|Spraakmodel laden|still loading|Loading speech|verwerken|Processing/i.test([...document.querySelectorAll('.note,.bad,#whStatus')].filter(e=>e.offsetParent).map(e=>e.innerText).join(' '))",timeout=60000)
with sync_playwright() as p:
    b=p.webkit.launch(headless=True); c,pg=maak(b); pg.evaluate(NEP); naar(pg); pg.wait_for_timeout(1500); klaar(pg); pg.wait_for_timeout(500)
    check(teken(pg) is None,"na het laden van het spraakmodel is er geen merkteken",teken(pg))
    pg.fill("#gIn",ZIN); pg.press("#gIn","Enter"); pg.wait_for_timeout(500); mic(pg); pg.wait_for_timeout(1200); t=teken(pg)
    check(t and t["wat"]=="opname" and len(t["c"])==1 and pg.evaluate("()=>document.querySelector('.chat-comp .g-mic.partner').innerText")[0]!="🎤","tijdens het opnemen staat er een merkteken met het gesprek",t)
    # de telefoon breekt de pagina af: het merkteken blijft staan (pagehide komt dan niet)
    bew=pg.evaluate("k=>localStorage.getItem(k)",P+"whBezig"); st=c.storage_state(); 
    pg.evaluate("()=>window.dispatchEvent(new Event('pagehide'))"); check(teken(pg) is None,"zelf sluiten tijdens een opname laat niets achter",teken(pg))
    pg.evaluate("([k,v])=>{const o=Storage.prototype.setItem;addEventListener('pagehide',()=>o.call(localStorage,k,v));addEventListener('visibilitychange',()=>o.call(localStorage,k,v))}",[P+"whBezig",bew]); pg=open_(pg)
    k=pg.evaluate("()=>({kaart:document.querySelector('.geheugen-kaart')?.innerText||'',zin:document.querySelector('.chat-es')?.innerText||'',d3:!!document.querySelector('canvas.ara3d')})")
    check(k["zin"].strip()==ZIN,"na een herstart staat het gesprek er weer",k); check(len(k["kaart"])>80,"en legt een kaart uit wat er gebeurde",k); check(zuin(pg)=="true" and not k["d3"],"de app gaat over op minder geheugen, zonder 3D",[zuin(pg),k["d3"]]); check(teken(pg) is None,"de kopie van het gesprek is gewist",teken(pg))
    pg.screenshot(path="/tmp/r12_%s.png"%DOEL)
    pg.evaluate("()=>{window.prompt=(a,b)=>{window.RAP=b};Object.defineProperty(navigator,'clipboard',{value:undefined,configurable:true});document.querySelectorAll('.geheugen-kaart .btn')[1].click()}"); r=pg.evaluate("()=>window.RAP||''"); check("opnieuw gestart" in r and "opname" in r and "zuinig: true" in r,"het foutrapport zegt bij welke stap",r[-300:])
    # zuinige stand: laden bij de tik, opnemen, en geen crash-lus
    pg.evaluate(NEP); naar(pg); pg.wait_for_timeout(1200); check(pg.evaluate("()=>!/laden|Loading/i.test(document.querySelector('#whStatus')?.innerText||'')"),"zuinig: het spraakmodel laadt niet vanzelf bij openen")
    mic(pg); pg.wait_for_timeout(1500); check(teken(pg) and teken(pg)["z"] and "opname" in teken(pg)["wat"],"zuinig: opnemen begint bij de eerste tik",teken(pg)); mic(pg)
    for q in range(60):
        pg.wait_for_timeout(1000)
        if teken(pg) is None: break
    check(teken(pg) is None,"na het verwerken is het merkteken weg",teken(pg))
    pg=open_(pg); check(pg.evaluate("()=>!document.querySelector('.geheugen-kaart')"),"gewoon opnieuw openen geeft geen kaart")
    s=pg.evaluate("()=>{const r=document.getElementById('zuinigRij'),c=document.getElementById('zuinigOk');const a=[r.hidden,c.checked,r.innerText];c.click();return a.concat(c.checked)}"); check(s[0] is False and s[1] and not s[3] and len(s[2])>60 and zuin(pg)=="false","de instelling staat er en kan weer uit",s); c.close()
    # oud merkteken (langer dan een kwartier) telt niet
    c,pg=maak(b,whBezig=dict(t=1000,wat="opname",z=False,tab="gesprek",mode="",log=[],c=[],tk=[])); check(pg.evaluate("()=>!document.querySelector('.geheugen-kaart')") and zuin(pg) is None and teken(pg) is None,"een oud merkteken telt niet en wordt gewist"); c.close()
    check(not er,"geen fouten in de app",er[:3]); b.close()
    # Android en computer: niets anders dan voorheen
    b=p.chromium.launch(channel="chrome",headless=True,args=["--ignore-certificate-errors"]); c=b.new_context(service_workers="block"); pg=c.new_page(); pg.goto(U); pg.evaluate("([P,l])=>{for(const [k,v] of Object.entries({lang:l,introKlaar:true,niveauVraag:1}))localStorage.setItem(P+k,JSON.stringify(v))}",[P,TAAL]); pg.reload(); pg.wait_for_timeout(2500); pg.wait_for_function("()=>!document.getElementById('spSplash')",timeout=60000)
    check(pg.evaluate("()=>document.getElementById('zuinigRij').hidden&&window.SP_ZUINIG===false&&!!document.querySelector('canvas.ara3d')"),"andere toestellen: geen instelling en gewoon 3D"); b.close()
print("Alles geslaagd." if not fout else "FOUTEN: %d"%len(fout)); sys.exit(bool(fout))
