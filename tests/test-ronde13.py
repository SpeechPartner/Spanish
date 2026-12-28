"""Ronde 13: kiezen uit bekende zinnen in Gesprek, zelf het spraakmodel kiezen, lichtere spraakmotor, geen achtergrond in de zuinige stand.
Gebruik: python3 test-ronde13.py <adres> <opslagprefix> <doeltaal>. WebKit (motor van de iPhone); de spraakwerker is nagemaakt, behalve bij het laatste deel."""
import sys,os,json
sys.argv=sys.argv[:4]
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"test-ronde12.py"),encoding="utf8").read(); exec(src[:src.index("with sync_playwright() as p:")])
EN=TAAL=="en"
Q=dict(es="¿Tienes hijos?",nl="Heb je kinderen?",de="Hast du Kinder?",fr="Tu as des enfants ?",en="Do you have any children?")[DOEL]
RUW=dict(es="Tienes mi cosa.",nl="Heb je minder.",de="Hast du linder.",fr="Tu as des enfins.",en="Do you have a chicken.")[DOEL]
NEP_W="""()=>{const W0=window.Worker;window.LOG=[];window.Worker=function(u,o){if(!/whisper-worker/.test(u))return new W0(u,o);const w={terminate(){},postMessage(d){setTimeout(()=>{if(d.type==='load')w.onmessage({data:{type:'ready'}});else if(d.type==='run')w.onmessage({data:{type:'result',id:d.id,text:window.TEKST}});else if(d.type==='kies'){LOG.push(d.zinnen);w.onmessage({data:{type:'keus',id:d.id,uit:d.zinnen.map((z,i)=>{const g=SCORE(z,i);return{g:g,s:g*8,w:g}})}})}},30)}};return w}}"""
zin=lambda pg:pg.evaluate("()=>[...document.querySelectorAll('.chat-es')].map(e=>e.innerText.trim())")
def spreek(pg,tekst,score):
    pg.evaluate("([t,s])=>{TEKST=t;SCORE=eval(s);LOG.length=0}",[tekst,score]); mic(pg); pg.wait_for_timeout(500)
    if pg.evaluate("()=>document.querySelector('.chat-comp .mic-btn').innerText.trim()==='🎤'"): pg.wait_for_timeout(600); mic(pg)
    pg.wait_for_timeout(1500); mic(pg); pg.wait_for_timeout(1500)
kaart=lambda pg:pg.evaluate("()=>{const k=document.querySelector('.bedoel-kaart');return k?{z:[...k.querySelectorAll('.bedoel-zin')].map(e=>e.innerText),t:k.innerText}:null}")
J=json.dumps
with sync_playwright() as p:
    b=p.webkit.launch(headless=True); c,pg=maak(b); pg.evaluate(NEP); pg.evaluate(NEP_W); naar(pg); pg.wait_for_timeout(700)
    spreek(pg,RUW,"(z,i)=>i===0?-1.3:z===%s?-1.1:-3"%J(Q)); z=zin(pg); l=pg.evaluate("()=>LOG")
    check(z==[Q],"zeker: de bekende zin staat er meteen",[z,l[:1]]); check(l and l[0][0]==RUW and len(l[0])==11 and Q in l[0],"de app vergelijkt tien zinnen die erop lijken",l[:1]); check(kaart(pg) is None,"zeker: geen vraag")
    check(pg.evaluate("()=>document.querySelectorAll('.g-antwoorden .btn,.snel').length")>0,"en er staan antwoorden bij de zin")
    spreek(pg,RUW,"(z,i)=>z===%s?-1.9:LOG.length===1&&i===0?-1.4:-2.1-i/10"%J(Q)); k=kaart(pg); check(zin(pg)==[Q] and k and k["z"] and k["z"][0].startswith(Q) and len(k["z"])<=3,"twijfel: de app vraagt wat de ander bedoelde",[k,zin(pg)]); check(k and RUW.rstrip(".") in k["t"],"met wat er verstaan is als keuze",k); check(k and "\n" in k["z"][0],"en met de vertaling erbij",k)
    pg.wait_for_timeout(700); r=pg.evaluate("()=>{const a=document.querySelector('.bedoel-zin').getBoundingClientRect(),e=document.elementFromPoint(a.left+30,a.top+a.height/2);return [a.top,a.bottom,innerHeight,!!(e&&e.closest('.bedoel-zin'))]}"); check(r[3],"de eerste keuze is meteen in beeld",r)
    pg.screenshot(path="/tmp/r13_%s.png"%DOEL)
    ov=pg.evaluate("()=>{const a=document.querySelector('.bedoel-kaart').getBoundingClientRect();return [a.left,a.right,innerWidth,[...document.querySelectorAll('.bedoel-zin')].every(e=>e.getBoundingClientRect().height>=48)]}"); check(ov[0]>=0 and ov[1]<=ov[2] and ov[3],"de kaart past en is goed te tikken",ov)
    pg.evaluate("()=>document.querySelector('.bedoel-zin').click()"); pg.wait_for_timeout(500); check(zin(pg)==[Q,Q] and kaart(pg) is None,"een tik zet de zin in het gesprek",zin(pg))
    spreek(pg,RUW,"(z,i)=>z===%s?-1.9:LOG.length===1&&i===0?-1.4:-2.1-i/10"%J(Q)); pg.evaluate("()=>document.querySelector('.bedoel-ruw').click()"); pg.wait_for_timeout(500); z=zin(pg); check(len(z)==3 and z[2].rstrip('.')==RUW.rstrip('.') and kaart(pg) is None,"'Nee' houdt wat er verstaan is",z)
    spreek(pg,RUW,"(z,i)=>z===%s?-1.9:LOG.length===1&&i===0?-1.4:-2.1-i/10"%J(Q)); pg.evaluate("()=>document.querySelector('.bedoel-weg').click()"); pg.wait_for_timeout(300); check(len(zin(pg))==3 and kaart(pg) is None,"'Opnieuw inspreken' ruimt de vraag op",zin(pg))
    spreek(pg,RUW,"(z,i)=>i===0?-0.4:-3.5"); check(len(zin(pg))==4 and zin(pg)[3]!=Q and kaart(pg) is None and pg.evaluate("()=>LOG.length")==1,"geen zin die past: de verstane tekst blijft",zin(pg))
    spreek(pg,Q,"(z,i)=>-1"); check(zin(pg)[-1]==Q and pg.evaluate("()=>LOG.length")==0,"een goed verstane bekende zin wordt niet nog eens bekeken",zin(pg))
    nee=dict(es=("Comprendo todo eso","No comprendo."),nl=("Ik begrijp dit","Ik begrijp je niet."),de=("Ich verstehe das","Ich verstehe dich nicht."),fr=("Je te comprends bien","Je ne te comprends pas."),en=("I understand that","I don't understand you."))[DOEL]
    n=len(zin(pg)); r=pg.evaluate("([t,z])=>SP_KIES.oordeel([{z:z,g:-1.08},{z:'x',g:-2}],-0.8,t,-1.65).s",nee); check(r!="zeker","een ontkenning erbij wordt nooit vanzelf gekozen",r)
    h=pg.evaluate("()=>{const l=SP_KIES.lijst().map(x=>x.z);return [l.length,l.filter(z=>SP_KIES.herstel(z)!==z).slice(0,5)]}"); check(h[0]>600 and not h[1],"een bekende zin wordt nooit in een andere veranderd",h)
    # eigen beurt: geen keuze uit zinnen van de ander
    pg.evaluate("()=>{document.querySelectorAll('.who-opt')[1].click()}"); spreek(pg,"hallo","(z,i)=>-1"); check(pg.evaluate("()=>LOG.length")==0,"bij je eigen beurt verandert er niets"); c.close()
    check(not er,"geen fouten in de app",er[:3])
    # tolkmodus
    c,pg=maak(b); pg.evaluate(NEP); pg.evaluate(NEP_W); naar(pg); pg.evaluate("()=>{SP_KIES.tolk()}"); pg.wait_for_timeout(600)
    pg.evaluate("([t,s])=>{TEKST=t;SCORE=eval(s)}",[RUW,"(z,i)=>i===0?-1.3:z===%s?-1.1:-3"%J(Q)]); T_="()=>document.querySelector('.tolk-mic.partner').click()"; pg.evaluate(T_); pg.wait_for_timeout(500)
    if pg.evaluate("()=>!document.querySelector('.tolk-mic.partner.rec')"): pg.wait_for_timeout(600); pg.evaluate(T_)
    pg.wait_for_timeout(1500); pg.evaluate(T_); pg.wait_for_timeout(1500); r=pg.evaluate("()=>[...document.querySelectorAll('.tolk-r.partner .es')].map(e=>e.innerText)"); check(r==[Q],"ook in de tolkmodus kiest de app de bekende zin",r); c.close()
    # keuze van het spraakmodel
    c,pg=maak(b,whModel=None); r=pg.evaluate("()=>{const w=SP_KIES.offline();document.body.appendChild(w);const k=[...w.querySelectorAll('.wh-keuze input')],a=w.innerText;const v=[k.length,k[0].checked,/40 MB/.test(a)];k[1].click();return v.concat([/80 MB/.test(w.querySelector('.offline-rij').innerText),w.innerText])}"); check(r[0]==2 and r[1] and r[2] and r[3],"bij Klaar voor offline kies je zelf het spraakmodel",r)
    pg.evaluate(NEP_W); pg.evaluate("()=>{[...document.querySelectorAll('.offline-blok')].pop().querySelectorAll('[data-deel]').forEach(e=>{if(e.dataset.deel!=='spraak'&&e.checked)e.click()});[...document.querySelectorAll('.offline-blok')].pop().querySelector('.btn.primary').click()}"); pg.wait_for_timeout(800); check(pg.evaluate("k=>localStorage.getItem(k)",P+"whModel")=='"base"',"en die keuze wordt gebruikt",pg.evaluate("k=>localStorage.getItem(k)",P+"whModel")); c.close()
    # zuinige stand: geen achtergrond; gewone stand wel, met minder geheugen
    c,pg=maak(b,zuinig=True); pg.wait_for_timeout(1500); check(pg.evaluate("()=>{const e=document.getElementById('bgBand');return !e||!e.style.backgroundImage}"),"zuinig: geen achtergrondplaatje"); c.close()
    c,pg=maak(b); pg.wait_for_timeout(1500); r=pg.evaluate("async()=>{const e=document.getElementById('bgBand'),a=e.style.backgroundImage;ACHTERGROND.set('cafe');await new Promise(r=>setTimeout(r,1500));return [a,e.style.backgroundImage]}"); check(r[0] and r[1] and r[0]!=r[1],"gewoon: het achtergrondplaatje staat er en volgt het thema",r)
    # de echte spraakmotor
    vz=[]; c.on("request",lambda q:vz.append(q.url)); pg.evaluate(NEP); naar(pg); pg.wait_for_timeout(1500); klaar(pg); pg.wait_for_timeout(500); mic(pg); pg.wait_for_timeout(1500); mic(pg); pg.wait_for_timeout(1500); klaar(pg)
    w=[u for u in vz if "ort-wasm" in u and "whisper" in u]; check(w and not any("jsep" in u for u in w),"de spraakmotor laadt de lichtere uitvoering",w); check(pg.evaluate("()=>!/FOUT/.test(SP_KIES.rapport())"),"en verwerkt een opname zonder fout",pg.evaluate("()=>SP_KIES.rapport().slice(-400)")); c.close()
    check(not er,"geen fouten in de app (slot)",er[:3]); b.close()
print("Alles geslaagd." if not fout else "FOUTEN: %d"%len(fout)); sys.exit(bool(fout))
