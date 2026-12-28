"""Ronde 14: vlot gesprek op de iPhone: opnemen terwijl het spraakmodel laadt, en vooraf klaarzetten na een vertaling.
Gebruik: python3 test-ronde14.py <adres> <opslagprefix> <doeltaal>. WebKit; de spraakwerker is nagemaakt (laadt in 1,5 s)."""
import sys,os,json
sys.argv=sys.argv[:4]
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"test-ronde12.py"),encoding="utf8").read(); exec(src[:src.index("with sync_playwright() as p:")])
W="""()=>{const W0=window.Worker;window.GB=[];window.LAADFOUT=0;window.Worker=function(u,o){if(!/whisper-worker/.test(u))return new W0(u,o);const n=GB.filter(x=>x[0]==='nieuw').length+1;GB.push(['nieuw',n]);let weg=false;const w={terminate(){weg=true;GB.push(['weg',n])},postMessage(d){const f=(t,x)=>setTimeout(()=>{if(!weg)w.onmessage({data:x})},t);
if(d.type==='load'){if(LAADFOUT>0){LAADFOUT--;f(300,{type:'error',phase:'load',message:'proef'})}else f(1500,{type:'ready'})}else if(d.type==='run'){GB.push(['run',n,d.audio.length]);f(100,{type:'result',id:d.id,text:%s})}else if(d.type==='kies')f(30,{type:'keus',id:d.id,uit:d.zinnen.map(()=>({g:-1,s:-1,w:-1}))})}};return w}}"""%json.dumps(ZIN)
BEW="()=>caches.open('transformers-cache').then(c=>c.put('https://huggingface.co/onnx-community/whisper-tiny/resolve/main/x',new Response('x')))"; NIETBEW="()=>caches.delete('transformers-cache')"
gb=lambda pg:pg.evaluate("()=>GB"); aantal=lambda pg:sum(x[0]=="nieuw" for x in gb(pg))
zin=lambda pg:pg.evaluate("()=>[...document.querySelectorAll('.chat-es')].map(e=>e.innerText.trim())")
neemt=lambda pg:pg.evaluate("()=>!document.querySelector('.chat-comp .g-mic.partner').innerText.startsWith('🎤')")
stat=lambda pg:pg.evaluate("()=>{const e=document.getElementById('whStatus');return e&&e.offsetParent?e.innerText:''}")
gehad=lambda pg:pg.evaluate("k=>localStorage.getItem(k)",P+"whGehad")
with sync_playwright() as p:
    b=p.webkit.launch(headless=True); c,pg=maak(b,zuinig=True); pg.evaluate(BEW); pg.evaluate(NEP); pg.evaluate(W); naar(pg)
    mic(pg); pg.wait_for_timeout(500); check(not neemt(pg) and aantal(pg)==1,"de eerste keer laadt het model eerst",gb(pg)); pg.wait_for_timeout(1600); check(gehad(pg)=='"tiny"',"en de app onthoudt dat het model er is",gehad(pg))
    mic(pg); pg.wait_for_timeout(900); mic(pg); pg.wait_for_timeout(1200); check(zin(pg)==[ZIN],"gewone opname werkt",zin(pg))
    # vertaling: spraakmodel weg, daarna vanzelf weer klaar
    n=aantal(pg); pg.evaluate("()=>SP_GEHEUGEN.voor()"); check(gb(pg)[-1][0]=="weg","voor de vertaler gaat het spraakmodel uit het geheugen",gb(pg)); pg.wait_for_timeout(1500); check(aantal(pg)==n,"tijdens het vertalen laadt er niets"); pg.evaluate("()=>SP_GEHEUGEN.na()"); pg.wait_for_timeout(700); check(aantal(pg)==n,"eerst krijgt de vertaler tijd om op te ruimen"); pg.wait_for_timeout(1000); check(aantal(pg)==n+1 and stat(pg)=="","daarna laadt het spraakmodel vanzelf, zonder melding",[gb(pg),stat(pg)]); pg.wait_for_timeout(1500)
    mic(pg); pg.wait_for_timeout(500); check(neemt(pg) and aantal(pg)==n+1,"de volgende opname begint meteen, met het klaargezette model",gb(pg)); pg.wait_for_timeout(500); mic(pg); pg.wait_for_timeout(1200); check(len(zin(pg))==2,"en komt in het gesprek",zin(pg))
    # tik terwijl er nog niets geladen is
    pg.evaluate("()=>{SP_GEHEUGEN.voor();SP_GEHEUGEN.na()}"); n=aantal(pg); mic(pg); pg.wait_for_timeout(400); check(neemt(pg) and aantal(pg)==n+1 and stat(pg)=="","direct na de vertaling: opnemen begint, het model laadt ernaast",[gb(pg),stat(pg)]); t=teken(pg); check(t and "laden" in t["wat"] and "opname" in t["wat"],"het merkteken weet dat beide lopen",t)
    pg.wait_for_timeout(500); mic(pg); check(len(zin(pg))==2,"kort praten: de app wacht op het model"); pg.wait_for_timeout(2000); r=[x for x in gb(pg) if x[0]=="run"]; check(len(zin(pg))==3 and r[-1][2]>16000*.5,"en verwerkt de hele opname daarna",[zin(pg),r]); check(teken(pg) is None,"daarna is het merkteken weg",teken(pg)); check(aantal(pg)==n+1,"het model is maar één keer geladen",gb(pg))
    # nieuwe vertaling tijdens het vooraf laden
    pg.evaluate("()=>{SP_GEHEUGEN.voor();SP_GEHEUGEN.na()}"); n=aantal(pg); pg.wait_for_timeout(1700); check(aantal(pg)==n+1,"vooraf laden loopt"); pg.evaluate("()=>SP_GEHEUGEN.voor()"); t=teken(pg); check(gb(pg)[-1][0]=="weg" and t and t["wat"]=="vertalen","het wijkt voor een nieuwe vertaling",[gb(pg)[-2:],t]); pg.evaluate("()=>SP_GEHEUGEN.na()"); check(teken(pg) is None,"zonder merkteken dat blijft hangen",teken(pg)); pg.wait_for_timeout(3000); check(aantal(pg)==n+2,"en laadt daarna opnieuw",gb(pg))
    # andere pagina: niet laden
    pg.evaluate("()=>{SP_GEHEUGEN.voor();SP_GEHEUGEN.na();document.querySelector('#nav [data-deel=leren]').click()}"); n=aantal(pg); pg.wait_for_timeout(2000); check(aantal(pg)==n,"buiten Gesprek laadt er niets vooraf",gb(pg)); naar(pg)
    # laadfout tijdens opnemen: nog een poging, opname blijft
    pg.evaluate("()=>{LAADFOUT=1}"); k=len(zin(pg)); mic(pg); pg.wait_for_timeout(1200); mic(pg); pg.wait_for_timeout(2800); check(len(zin(pg))==k+1,"mislukt het laden één keer, dan probeert de app het opnieuw met dezelfde opname",[zin(pg),gb(pg)[-4:]])
    # lopende vertaling: het model wacht, de opname niet
    pg.evaluate("()=>{SP_GEHEUGEN.voor();window.RUST=BERG.rustig;BERG.rustig=()=>new Promise(r=>setTimeout(r,1500))}"); n=aantal(pg); mic(pg); pg.wait_for_timeout(700); check(neemt(pg) and aantal(pg)==n,"loopt er nog een vertaling, dan wacht het model en neemt de app al op",gb(pg)[-3:]); pg.evaluate("()=>{SP_GEHEUGEN.na()}"); pg.wait_for_timeout(1000); mic(pg); pg.wait_for_timeout(2600); check(aantal(pg)==n+1 and len(zin(pg))==k+2,"en daarna wordt alles verwerkt",[zin(pg),gb(pg)[-4:]]); check(teken(pg) is None,"niets blijft hangen",teken(pg))
    c.close(); check(not er,"geen fouten in de app",er[:3])
    # vangnet: het toestel sloot de app tijdens laden en opnemen
    nu=int(time.time()*1000); c,pg=maak(b,whGehad="tiny"); c.add_init_script("if(!sessionStorage.x){sessionStorage.x=1;localStorage.setItem(%s,%s)}"%(json.dumps(P+"whBezig"),json.dumps(json.dumps(dict(t=nu,wat="laden+opname",z=True,tab="gesprek",mode="",log=[],c=[],tk=[]))))); pg=open_(pg); pg.evaluate(NEP); pg.evaluate(W); naar(pg); mic(pg); pg.wait_for_timeout(500); check(not neemt(pg) and aantal(pg)==1,"sloot de telefoon de app tijdens laden en opnemen, dan laadt de app voortaan eerst",gb(pg)); c.close()
    c,pg=maak(b,whGehad="base",zuinig=True); pg.evaluate(NEP); pg.evaluate(W); naar(pg); mic(pg); pg.wait_for_timeout(500); check(not neemt(pg),"een ander gekozen model laadt de eerste keer ook eerst",gb(pg)); c.close()
    # model niet bewaard (opslag vol): niet telkens op de achtergrond downloaden, en één keer melden
    c,pg=maak(b,zuinig=True); pg.evaluate(NIETBEW); pg.evaluate(NEP); pg.evaluate(W); naar(pg); mic(pg); pg.wait_for_timeout(2600); vol=lambda:pg.evaluate("()=>/opslag vol|storage is probably|Speicher|mémoire|stockage/i.test(document.querySelector('.chat-comp').parentElement.innerText)&&/bewaard|not saved/i.test(document.body.innerText)")
    check(vol(),"opslag vol: de app meldt dat het model niet bewaard is"); mic(pg); pg.wait_for_timeout(900); mic(pg); pg.wait_for_timeout(1000); n=aantal(pg); pg.evaluate("()=>{SP_GEHEUGEN.voor();SP_GEHEUGEN.na()}"); pg.wait_for_timeout(2000); check(aantal(pg)==n and len(zin(pg))==1,"en downloadt niet vanzelf opnieuw",gb(pg)); mic(pg); pg.wait_for_timeout(2600); check(not neemt(pg) and not vol(),"de melding komt maar één keer",neemt(pg)); c.close()
    # gewone stand: niets vooraf laden
    c,pg=maak(b,whGehad="tiny"); pg.evaluate(NEP); pg.evaluate(W); naar(pg); pg.wait_for_timeout(2200); mic(pg); pg.wait_for_timeout(900); mic(pg); pg.wait_for_timeout(1000); n=aantal(pg); pg.evaluate("()=>{SP_GEHEUGEN.voor();SP_GEHEUGEN.na()}"); pg.wait_for_timeout(1800); check(aantal(pg)==n and len(zin(pg))==1,"gewone stand: het model blijft gewoon staan",gb(pg)); c.close()
    check(not er,"geen fouten in de app (slot)",er[:3]); b.close()
print("Alles geslaagd." if not fout else "FOUTEN: %d"%len(fout)); sys.exit(bool(fout))
