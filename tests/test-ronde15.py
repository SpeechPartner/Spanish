"""Ronde 15: één gespreksscherm. Gebruik: python3 test-ronde15.py <adres> <opslagprefix> <doeltaal>. WebKit (iPhone) met een nagemaakte spraakwerker, daarna Chrome (computer)."""
import sys,os,json
sys.argv=sys.argv[:4]
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"test-ronde12.py"),encoding="utf8").read(); exec(src[:src.index("with sync_playwright() as p:")])
T5=["es","nl","en","de","fr"]; D=T5.index(DOEL); E=T5.index(TAAL)
BRU=["¿Tienes hermanos?","Heb je broers of zussen?","Do you have any brothers or sisters?","Hast du Geschwister?","Tu as des frères et sœurs ?"]
OPN=["¿Puede repetirlo, por favor?","Kunt u dat nog een keer zeggen?","Could you say that again, please?","Können Sie das noch einmal sagen?","Vous pouvez répéter, s'il vous plaît ?"]
DICHT=["Lo siento, está cerrado.","Sorry, het is gesloten.","Sorry, it's closed.","Es tut mir leid, es ist geschlossen.","Désolé, c'est fermé."]
W="""()=>{const W0=window.Worker;window.TAAL_W=[];window.Worker=function(u,o){if(!/whisper-worker/.test(u))return new W0(u,o);const w={terminate(){},postMessage(d){setTimeout(()=>{if(d.type==='load')w.onmessage({data:{type:'ready'}});else if(d.type==='run'){TAAL_W.push(d.language);w.onmessage({data:{type:'result',id:d.id,text:window.TEKST}})}else if(d.type==='kies')w.onmessage({data:{type:'keus',id:d.id,uit:d.zinnen.map(()=>({g:-3,s:-3,w:-3}))}})},30)}};return w};
window.GEZEGD=[];window.SpeechSynthesisUtterance=function(t){this.text=t};Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{speak(u){GEZEGD.push([u.text,u.lang]);setTimeout(()=>u.onend&&u.onend({}),20)},cancel(){},pause(){},resume(){},getVoices(){return[]},addEventListener(){},speaking:false,pending:false,paused:false}})}"""
beurt=lambda pg:pg.evaluate("()=>[...document.querySelectorAll('.chat-b')].map(b=>[b.classList.contains('me')?'ik':'ander',b.querySelector('.chat-es').innerText.trim(),(b.querySelector('.chat-tr')||{innerText:''}).innerText.trim()])")
def kl(pg,s,w=350): pg.evaluate("s=>{const e=document.querySelector(s);if(!e)throw new Error('mist '+s);e.click()}",s); pg.wait_for_timeout(w)
def spreek(pg,wie,tekst,knop=None):
    pg.evaluate("t=>{TEKST=t}",tekst); kl(pg,knop or ".chat-comp .g-mic."+wie,500)
    if not pg.evaluate("()=>!!document.querySelector('.g-mic.rec')"): pg.wait_for_timeout(800); kl(pg,knop or ".chat-comp .g-mic."+wie,500)
    pg.wait_for_timeout(1000); r=pg.evaluate("()=>[...document.querySelectorAll('.g-mic')].map(b=>[b.className.includes('rec'),b.disabled,b.innerText])"); kl(pg,".g-mic.rec",1300); return r
def typ(pg,z,wie=None):
    pg.fill("#gIn",z); g=pg.evaluate("()=>document.querySelector('.wie-knop.active').classList.contains('ik')?'ik':'partner'")
    if wie: kl(pg,".wie-knop."+wie,500)
    else: pg.press("#gIn","Enter"); pg.wait_for_timeout(500)
    return g
WH={"es":"spanish","nl":"dutch","en":"english","de":"german","fr":"french"}
with sync_playwright() as p:
    b=p.webkit.launch(headless=True); c,pg=maak(b); pg.evaluate(NEP); pg.evaluate(W); naar(pg); pg.wait_for_timeout(600)
    r=pg.evaluate("()=>({kn:[...document.querySelectorAll('#view button')].filter(b=>b.offsetParent&&!b.closest('.deel-tabs')&&!b.matches('.pagina-hulp,.meld-knop')).map(b=>b.innerText),mb:!!document.getElementById('mbtn').offsetParent,cam:!!document.getElementById('cbtn').offsetParent,uit:document.querySelectorAll('.gsp-uitleg').length,rij:new Set([...document.querySelectorAll('.g-balk .btn')].map(b=>Math.round(b.getBoundingClientRect().top))).size,b:document.documentElement.scrollWidth<=innerWidth})")
    check(len(r["kn"])<=6,"leeg scherm: hoogstens zes knoppen",r["kn"]); check(not r["mb"] and r["cam"],"geen tweede microfoon bovenaan, de camera blijft",r); check(r["uit"]==1 and r["rij"]==1 and r["b"],"één regel uitleg, alles past",r)
    # twee microfoons
    k=spreek(pg,"partner",DICHT[D]); check([x for x in k if x[0]] and [x for x in k if not x[0]][0][1],"tijdens het opnemen kan alleen Stop",k); z=beurt(pg); check(len(z)==1 and z[0][0]=="ander" and DICHT[E].split(",")[-1].strip(" .").split()[-1] in z[0][2],"De ander: zin met vertaling",z)
    spreek(pg,"ik",OPN[E]); z=beurt(pg); check(len(z)==2 and z[1][:2]==["ik",OPN[D]],"Ik: zin in de andere taal, zonder te wisselen",z); check(pg.evaluate("()=>TAAL_W")==[WH[DOEL],WH[TAAL]],"elke knop luistert in de juiste taal",pg.evaluate("()=>TAAL_W"))
    b2=pg.evaluate("()=>{const e=[...document.querySelectorAll('.chat-b')].pop().getBoundingClientRect(),k=document.querySelector('header.top').getBoundingClientRect(),c=document.querySelector('.chat-comp').getBoundingClientRect();return [e.top,e.bottom,k.bottom,c.top]}"); check(b2[0]>=b2[2] and b2[1]<=b2[3]+2,"de laatste zin staat in beeld, tussen kop en invoer",b2)
    # verbeteren, opnieuw, verwijderen
    kl(pg,".chat-b.partner"); a=pg.evaluate("()=>[...document.querySelectorAll('.g-acties .btn')].map(x=>x.getBoundingClientRect().height>=36)"); check(a==[True]*3,"tik op een zin: drie acties",a); check(pg.evaluate("()=>!!document.querySelector('.sheet .meld, .sheet [class*=meld]')"),"melden staat in de uitleg")
    kl(pg,".g-verbeter"); check(pg.evaluate("()=>document.querySelector('.g-wijzig textarea').value")==z[0][1],"verbeteren begint met de verstane zin"); pg.fill(".g-wijzig textarea",BRU[D]); kl(pg,".g-opslaan",600); z=beurt(pg); check(len(z)==2 and z[0][1]==BRU[D] and z[0][2].startswith(BRU[E][:8]) and z[1][0]=="ik","verbeterd op dezelfde plek, met nieuwe vertaling",z)
    kl(pg,".chat-b.me"); kl(pg,".g-verbeter"); check(pg.evaluate("()=>document.querySelector('.g-wijzig textarea').value")==OPN[E],"je eigen zin verbeter je in je eigen taal",pg.evaluate("()=>document.querySelector('.g-wijzig textarea').value")); kl(pg,".g-wijzig .btn:not(.primary)"); check(beurt(pg)==z,"annuleren verandert niets"); kl(pg,".sheet-dicht")
    kl(pg,".chat-b.partner"); pg.evaluate("t=>{TEKST=t}",DICHT[D]); kl(pg,".g-opnieuw",1500); kl(pg,".g-mic.rec",1300); z=beurt(pg); check(len(z)==2 and z[0][1]==DICHT[D],"opnieuw inspreken vervangt de zin",z)
    onz={"nl":"De flurp van mijn kwobbel is verzwiemeld.","en":"The flurp of my quobble was zwimmeled."}[TAAL]; kl(pg,".chat-b.me"); kl(pg,".g-verbeter"); pg.fill(".g-wijzig textarea",onz); kl(pg,".g-opslaan",600); check(beurt(pg)==z and pg.input_value("#gIn")==onz,"lukt het vertalen niet, dan blijft de oude zin en staat de nieuwe in het typvak",[beurt(pg),pg.input_value("#gIn")]); pg.fill("#gIn","")
    kl(pg,".chat-b.me"); kl(pg,".g-weg"); check(len(beurt(pg))==1 and pg.evaluate("()=>document.querySelectorAll('.snel').length")>0,"verwijderd; daarna staan er weer antwoorden bij de laatste zin",beurt(pg))
    # typen: de app raadt wie het zegt
    mis=[]
    for zinnen,wie in ((BRU,0),(OPN,0),(DICHT,0)):
        for i,w in ((D,"partner"),(E,"ik")):
            pg.fill("#gIn",zinnen[i]); g=pg.evaluate("()=>document.querySelector('.wie-knop.active').className")
            if w not in g: mis.append((zinnen[i],w))
    check(not mis,"typen: de juiste knop kleurt al",mis); pg.fill("#gIn",""); check(pg.evaluate("()=>document.querySelector('.g-stuur').hidden"),"zonder tekst geen keuze")
    n=len(beurt(pg)); typ(pg,BRU[D]); typ(pg,OPN[E]); z=beurt(pg)[n:]; check([x[0] for x in z]==["ander","ik"],"Enter verstuurt als wie de app raadt",z); typ(pg,BRU[D],"partner"); check(beurt(pg)[-1][0]=="ander","en zelf kiezen kan altijd")
    # onderwerpen
    check(pg.evaluate("()=>!document.querySelector('.gond-strook')"),"onderwerpen staan niet vanzelf in beeld"); kl(pg,".g-ond-knop"); r=pg.evaluate("()=>[...document.querySelectorAll('.gond-naam')].map(e=>[e.innerText,e.scrollWidth<=e.clientWidth+1])"); check(len(r)==10 and all(x[1] for x in r),"tien onderwerpen, elke naam past",r)
    kl(pg,".gond-knop[data-gond=wonen]"); q=pg.evaluate("()=>document.querySelector('.gond-zin .snel-es').innerText"); kl(pg,".gond-zin",500); check(beurt(pg)[-1][:2]==["ik",q] and pg.evaluate("()=>!document.querySelector('.gond-strook')"),"gekozen zin staat in het gesprek en de onderwerpen gaan dicht",[q,beurt(pg)[-1]])
    typ(pg,BRU[D],"partner"); check(pg.evaluate("()=>document.querySelectorAll('.snel').length")>=2,"daarna voorstellen om door te praten")
    # voorlezen
    pg.evaluate("()=>{GEZEGD.length=0}"); typ(pg,DICHT[D],"partner"); check(pg.evaluate("()=>GEZEGD.length")==0,"voorlezen uit: de vertaling blijft stil",pg.evaluate("()=>GEZEGD")); kl(pg,".g-voorlees"); typ(pg,BRU[D],"partner"); g=pg.evaluate("()=>GEZEGD"); check(len(g)==1 and g[0][0].startswith(BRU[E][:8]) and g[0][1].startswith(TAAL),"voorlezen aan: de vertaling in je eigen taal",g)
    # omdraaien
    kl(pg,".g-flip"); r=pg.evaluate("()=>({t:getComputedStyle(document.querySelector('.g-boven')).transform,z:document.querySelector('.g-boven-zin').innerText,m:document.querySelectorAll('.g-mic.partner').length})"); check(r["t"].startswith("matrix(-1") and r["z"]==BRU[D] and r["m"]==1,"omdraaien: laatste zin op zijn kop met één knop voor de ander",r)
    spreek(pg,"partner",DICHT[D],".g-boven .g-mic"); r=pg.evaluate("()=>{const e=document.querySelector('.g-boven').getBoundingClientRect();return [document.querySelector('.g-boven-zin').innerText,e.top>=document.querySelector('header.top').offsetHeight-2]}"); check(r==[DICHT[D],True],"de ander kan daar inspreken en het deel blijft in beeld",r); pg.screenshot(path="/tmp/r15f_%s.png"%DOEL); kl(pg,".g-flip"); kl(pg,".g-voorlees")
    check(pg.evaluate("()=>!!document.querySelector('.g-einde .g-leer-knop')"),"Oefen dit gesprek staat onderaan"); kl(pg,".g-leer-knop"); check(pg.evaluate("()=>document.querySelectorAll('.g-leer-zin').length")>3,"en werkt"); kl(pg,".terug-gesprek"); kl(pg,".g-wis"); check(beurt(pg)==[],"Wis gesprek maakt alles leeg")
    # instelling spraakmodel
    r=pg.evaluate("()=>{const r=document.getElementById('whKeusRij');const i=[...r.querySelectorAll('input')];const v=[r.hidden,i.length,i[0].checked];i[1].click();return v.concat([r.querySelector('.note').hidden])}"); check(r==[False,2,True,False] and pg.evaluate("k=>localStorage.getItem(k)",P+"whModel")=='"base"',"spraakmodel kies je bij Instellingen",r); check(pg.evaluate("()=>!/Spraakmodel wijzigen|Change speech model/.test(document.getElementById('view').innerText)"),"en niet meer in het gesprek")
    c.close(); check(not er,"geen fouten in de app",er[:3]); b.close()
    # computer, alle gebruikerstalen: past, vertaald, thema's leesbaar
    b=p.chromium.launch(channel="chrome",headless=True,args=["--ignore-certificate-errors","--disable-3d-apis"])
    for t in [x for x in T5 if x!=DOEL]:
        e2=[]; pg=b.new_context(service_workers="block",viewport={"width":360,"height":800}).new_page(); pg.on("pageerror",lambda e:e2.append(str(e))); pg.goto(U); pg.evaluate("([P,l])=>{localStorage.clear();localStorage.setItem('thuisMeldingGezien','1');for(const [k,v] of Object.entries({lang:l,introKlaar:true,niveauVraag:1}))localStorage.setItem(P+k,JSON.stringify(v))}",[P,t]); pg.reload(); pg.wait_for_timeout(1300); pg.wait_for_function("()=>!document.getElementById('spSplash')",timeout=60000); naar(pg)
        typ(pg,BRU[D],"partner"); kl(pg,".g-ond-knop"); r=pg.evaluate("()=>({b:document.documentElement.scrollWidth<=innerWidth,n:[...document.querySelectorAll('.gond-naam')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.innerText),k:[...document.querySelectorAll('.g-mic,.wie-knop,.g-balk .btn')].filter(e=>e.scrollWidth>e.clientWidth+2).map(e=>e.innerText),t:document.querySelector('.gsp').innerText})")
        check(r["b"] and not r["n"] and not r["k"],t+": alles past op een smal scherm",[r["n"],r["k"]]); NL=("Onderwerp kiezen","Voorlezen","Omdraaien","Wis gesprek","Verkeerd verstaan"); check(t=="nl" or not any(x in r["t"] for x in NL),t+": geen Nederlandse tekst",r["t"][:300])
        kl(pg,".chat-b.partner"); s=pg.evaluate("()=>document.querySelector('.g-acties').innerText"); check(t=="nl" or not re.search("Verbeteren|Verwijderen|inspreken",s),t+": acties vertaald",s); kl(pg,".sheet-dicht"); kl(pg,".pagina-hulp"); h=pg.evaluate("()=>(document.querySelector('.gids-lijst')||{}).parentElement?.innerText||''"); check(len(h)>600 and not re.search("olkmodus|nterpreter mode|olmetschmodus|ode interprète|odo intérprete",h) and (t=="nl" or "Verkeerd verstaan" not in h),t+": uitleg over het nieuwe scherm",h[:200])
        check(not e2,t+": geen fouten",e2[:2]); pg.close()
    b.close()
print("Alles geslaagd." if not fout else "FOUTEN: %d"%len(fout)); sys.exit(bool(fout))
