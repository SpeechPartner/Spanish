"""Ronde 9: Praten betrouwbaar. Gebruik: python3 test-ronde9.py <adres> <opslagprefix> <doeltaal>"""
import sys
from playwright.sync_api import sync_playwright
U,P,DOEL=sys.argv[1:4]; fout=[]; TAAL="nl" if DOEL!="nl" else "en"
def check(ok,w,i=""):
    print(("  ok  " if ok else "  FOUT ")+w+("" if ok else "  ("+str(i)[:400]+")"))
    if not ok: fout.append(w)
T=["es","nl","en","de","fr"]; D=T.index(DOEL); E=T.index(TAAL)
DICHT=["Lo siento, está cerrado.","Sorry, het is gesloten.","Sorry, it's closed.","Es tut mir leid, es ist geschlossen.","Désolé, c'est fermé."]
VERJ=["Son quince con ochenta.","Dat is vijftien tachtig.","That's fifteen eighty.","Das macht fünfzehn achtzig.","Ça fait quinze euros quatre-vingts."]
VAND=["¿De dónde eres?","Waar kom je vandaan?","Where are you from?","Woher kommst du?","Tu viens d'où ?"]
OPNW=["¿Puede repetirlo, por favor?","Kunt u dat nog een keer zeggen?","Could you say that again, please?","Können Sie das noch einmal sagen?","Vous pouvez répéter, s'il vous plaît ?"]
ONB={"nl":"De flurp van mijn kwobbel is gisteren verzwiemeld.","en":"The flurp of my quobble was zwimmeled yesterday."}
with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome",headless=True,args=["--ignore-certificate-errors","--disable-3d-apis"]); er=[]
    pg=b.new_context(service_workers="block",viewport={"width":390,"height":844}).new_page(); pg.on("pageerror",lambda e:er.append(str(e))); pg.goto(U)
    pg.evaluate("([P,l])=>{localStorage.clear();localStorage.setItem('thuisMeldingGezien','1');for(const [k,v] of Object.entries({lang:l,introKlaar:true,niveauVraag:1}))localStorage.setItem(P+k,JSON.stringify(v))}",[P,TAAL]); pg.reload(); pg.wait_for_timeout(1300); pg.wait_for_function("()=>!document.getElementById('spSplash')",timeout=60000)
    k=lambda s:(pg.evaluate("s=>{[...document.querySelectorAll('.reinstall-note button')].forEach(b=>b.click());const e=document.querySelector(s);if(!e)throw new Error('mist '+s);e.click()}",s),pg.wait_for_timeout(250))
    knop=lambda t:(pg.evaluate("t=>{const e=[...document.querySelectorAll('button')].filter(b=>b.offsetParent&&b.innerText.includes(t)).pop();if(!e)throw new Error('mist '+t);e.click()}",t),pg.wait_for_timeout(300))
    M=lambda:pg.evaluate("()=>(document.querySelector('main')||document.querySelector('#view')).innerText")
    ik,ander=("🙋 Ik","👤 De ander") if TAAL=="nl" else ("🙋 Me","👤 The other person")
    k("#nav [data-deel=praten]"); k("[data-tab=gesprek]")
    def zeg(wie,z): knop(wie); pg.fill("#gIn",z); pg.press("#gIn","Enter"); pg.wait_for_timeout(500); return M()
    def opties(): return pg.evaluate("()=>[...document.querySelectorAll('.snel')].map(e=>e.innerText.replace(/\\n/g,' = '))")
    t=zeg(ander,DICHT[D]); check(DICHT[E] in t,"gesloten: niets valt weg",t[-500:])
    t=zeg(ander,VERJ[D]); check(("15,80" if TAAL=="nl" else "15.80") in t,"prijs wordt een bedrag",t[-500:])
    zeg(ander,VAND[D]); o=opties(); check(o and all("Polen" not in x and "Poland" not in x and "Utrecht" not in x for x in o) and any("…" in x for x in o),"waar kom je vandaan: geen gegevens van een ander, wel een open plek",o)
    pg.evaluate("()=>[...document.querySelectorAll('.snel')].find(e=>/…/.test(e.innerText)).click()"); pg.wait_for_timeout(300); v=pg.input_value("#gIn"); check("…" in v,"open plek komt in het tekstvak",v)
    n=pg.evaluate("()=>document.querySelectorAll('.chat-b').length"); pg.press("#gIn","Enter"); pg.wait_for_timeout(300); check(pg.evaluate("()=>document.querySelectorAll('.chat-b').length")==n and pg.input_value("#gIn")==v,"zonder invullen wordt hij niet uitgesproken")
    pg.fill("#gIn",v.replace("…","Nederland" if TAAL=="nl" else "Canada")); pg.press("#gIn","Enter"); pg.wait_for_timeout(500); check(pg.evaluate("()=>document.querySelectorAll('.chat-b').length")==n+1,"ingevuld: hij staat in het gesprek",M()[-300:])
    zeg(ik,OPNW[E]); x=pg.evaluate("()=>[...document.querySelectorAll('.chat-b.me .chat-es')].pop().innerText"); check(x==OPNW[D],"vaste eigen zin",x)
    n=pg.evaluate("()=>document.querySelectorAll('.chat-b').length"); t=zeg(ik,ONB[TAAL]); check(pg.input_value("#gIn")==ONB[TAAL] and pg.evaluate("()=>document.querySelectorAll('.chat-b').length")==n,"niet gelukt: je zin blijft staan en er komt geen onzin in het gesprek",[pg.input_value("#gIn"),t[-300:]])
    pg.wait_for_timeout(500); check(pg.evaluate("()=>{const e=[...document.querySelectorAll('.bad')].find(x=>x.offsetParent);if(!e)return false;const r=e.getBoundingClientRect();return r.top>120&&r.bottom<innerHeight-60}"),"niet gelukt: de melding is in beeld")
    check(pg.evaluate("()=>[...document.querySelectorAll('.berg-dl')].some(b=>b.offsetParent)"),"niet gelukt: de downloadknop staat eronder")
    # elke zin die niet uit de nagekeken lijst komt, heeft een label of een waarschuwing, en is nooit half in je eigen taal
    eigen={"nl":["Ik kom uit Nederland en ik werk in de zorg.","Morgen gaan we met de bus naar het museum.","Mijn zus woont in een groot huis.","Ik zoek een rode trui voor mijn broer.","We hebben gisteren een oude kerk gezien."],"en":["I come from Canada and I work in a hospital.","Tomorrow we are going to the museum by bus.","My sister lives in a big house.","I'm looking for a red jumper for my brother.","We saw an old church yesterday."]}[TAAL]; mis=[]
    for z in eigen:
        n=pg.evaluate("()=>document.querySelectorAll('.chat-b.me').length"); zeg(ik,z)
        if pg.evaluate("()=>document.querySelectorAll('.chat-b.me').length")==n:
            if pg.input_value("#gIn")!=z: mis.append((z,"weg"))
            continue
        e=pg.evaluate("()=>{const b=[...document.querySelectorAll('.chat-b.me')].pop();return [b.querySelector('.chat-es').innerText,!!b.querySelector('.g-auto')]}"); w=set(x.strip(".,").lower() for x in z.split()); over=[x for x in e[0].lower().replace(".","").split() if x in w and x not in ("en","in","is","we","was","bus","museum","canada","me")]; we=" we " in " "+z.lower()+" " and not __import__("re").search({"es":r"mos\b","nl":r"\bwe\b","en":r"\bwe\b","de":r"\bwir\b","fr":r"\b(nous|on)\b"}[DOEL],e[0].lower())
        if len(over)>1 or we or not e[1]: mis.append((z,e))
    check(not mis,"eigen zinnen: nooit half vertaald, altijd met label",mis)
    # antwoorden: nooit een weervraag, bij onbekende zin alleen wat altijd kan
    slecht=[]
    for z in [r for r in pg.evaluate("d=>GESPREKHULP.data.map(x=>x.z[0][d])",D)]:
        zeg(ander,z); o=opties()
        if not o or any("laatste tijd" in x or "lately" in x for x in o): slecht.append((z,o[:3]))
    check(not slecht,"bij elke bekende soort zin passende antwoorden (%d soorten)"%pg.evaluate("()=>GESPREKHULP.data.length"),slecht[:4])
    if DOEL=="es":
        for z,goed,niet in (("¿Tiene cambio?","Heeft u","hij"),("¿Viene solo o acompañado?","","Viene solo, por"),("No me gusta el pescado.","","Qué bien"),("¿Quieres que te ayude?","","No lo sé"),("¿Prefiere carne o pescado?","Carne, por favor","Sí.")):
            zeg(ander,z); t=M(); i=t.rfind(z); s=t[i:i+260]; check(goed in s and niet not in s.split("🙂")[0],z,s)
    # tolkmodus
    knop("Tolkmodus" if TAAL=="nl" else "Interpreter"); pg.fill("#tIn",DICHT[D]); knop("Dit zegt de ander" if TAAL=="nl" else "The other person says this"); pg.wait_for_timeout(400); check(DICHT[E] in M(),"tolkmodus: zelfde vertaling",M()[-400:])
    pg.fill("#tIn",ONB[TAAL]); knop("Dit zeg ik" if TAAL=="nl" else "I'm saying this"); pg.wait_for_timeout(500); check(pg.input_value("#tIn")==ONB[TAAL],"tolkmodus: je zin blijft staan",pg.input_value("#tIn"))
    # woorden en situatienamen
    k("[data-tab=zinnen]"); n=pg.evaluate("()=>{const o=[...document.querySelectorAll('select option')].map(x=>x.textContent.replace(/^[\\d.]+\\s*/,''));return [o.length,new Set(o).size]}"); check(n[0]==n[1] and n[0]>=96,"alle situaties hebben een eigen naam",n)
    oud=pg.evaluate("()=>document.body.innerText"); check(("Per doel" if TAAL=="nl" else "By goal") in oud,"Per doel")
    if TAAL=="nl":
        r=pg.evaluate("()=>{const uit=[];const g=x=>{if(typeof x==='string'){if(/je gesprekspartner|Hij\\/zij zei|Verstuur als/.test(x))uit.push(x.slice(0,90))}else if(x&&typeof x==='object')Object.values(x).forEach(g)};g(HELP_GUIDE);return uit}"); check(all(x.startswith(("Je gesprekspartner","Elk gesprek")) for x in r),"uitleg gebruikt de nieuwe woorden",r)
    check(not er,"geen fouten in de app",er[:3]); b.close()
print("Alles geslaagd." if not fout else "FOUTEN: %d"%len(fout)); sys.exit(bool(fout))
