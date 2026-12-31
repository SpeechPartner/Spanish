"""Ronde 4: meer goede antwoorden, over jezelf, meebewegend niveau, hoor je vooruitgang, uitspraaktip.
Gebruik: python3 test-ronde4.py <adres> <opslagprefix> <doeltaal> [alleen deze gebruikerstaal]"""
import sys,json,re
from playwright.sync_api import sync_playwright
U,P,DOEL=sys.argv[1:4]; ALLEEN=sys.argv[4:]; fout=[]
def check(ok,w,i=""):
    print(("  ok  " if ok else "  FOUT ")+w+("" if ok else "  ("+str(i)[:500]+")"))
    if not ok: fout.append(w)
NLT=("Over jezelf","Maak drie","Hoe heet je","Wat doe je?","Waarom ben","Bewaar","Zo kan het","Jouw eigen","Dit gaat je","Dit was twee","Ja, doe","Nee, zo","Ik kom er","Toon vertaling","Hoor je","Neem deze","Neem een zin","Zet opnemen","De opnames","Nog geen","Wis ","Dit woord","Dat kan aan","Oefen deze","Niet nu","Je naam komt","Gewoon","Rustig","Uitdagend")
ALT="""()=>{const T=OPD_TEST,u={n:0,te:[],niet:[],fout:[],ander:[]},alle=[];OEFEN.SCENES.forEach(s=>Object.keys(s.versies).forEach(v=>s.versies[v].forEach((b,i)=>alle.push([s.id+'/'+v+'/'+(i+1),b]))));
alle.forEach(([r,b],k)=>{const d=b.opts.find(o=>o.k==='goed').es,v=T.voorbeelden(d);u.n++;if(v.length<2||new Set(v.concat(d)).size<3)u.te.push(r);v.forEach(x=>{if(T.score(d,x)<85&&!T.anders(d,x))u.niet.push(x)});
b.opts.filter(o=>o.k!=='goed'&&!o.ok).forEach(o=>{const a=T.anders(d,o.es);if(a&&T.score(d,o.es)<85)u.fout.push([o.es,a])});
for(let n=1;n<alle.length;n+=3){const w=alle[(k+n)%alle.length],h=x=>x.split('/')[0]+x.split('/')[2];if(h(w[0])===h(r))continue;const e=w[1].opts.find(o=>o.k==='goed').es;if(T.score(d,e)>=85||e===d)continue;const a=T.anders(d,e);if(a)u.ander.push([d,e])}});return u}"""
SR="()=>{window.SpeechRecognition=window.webkitSpeechRecognition=function(){const me=this;me.start=()=>setTimeout(()=>{const r=[{transcript:window.ZEG}];r.isFinal=true;if(window.ZEG)me.onresult({resultIndex:0,results:[r]})},60);me.stop=me.abort=()=>setTimeout(()=>me.onend&&me.onend(),10)}}"
with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome",headless=True,args=["--ignore-certificate-errors","--disable-3d-apis","--use-fake-ui-for-media-stream","--use-fake-device-for-media-stream","--autoplay-policy=no-user-gesture-required"])
    for taal in [t for t in ("nl","en","de","fr","es") if t!=DOEL and (not ALLEEN or t in ALLEEN)]:
        c=b.new_context(viewport={"width":360,"height":800},permissions=["microphone"]); er=[]; nl=[]; vreemd=[]
        pg=c.new_page(); pg.on("pageerror",lambda e:er.append(str(e)))
        def her():
            pg.reload(); pg.wait_for_timeout(1200); pg.wait_for_function("()=>!document.getElementById('spSplash')",timeout=60000); pg.wait_for_timeout(400)
            pg.evaluate("()=>[...document.querySelectorAll('.reinstall-note button')].forEach(b=>b.click())"); pg.evaluate(SR)
        def zet(o): pg.evaluate("([P,o])=>{for(const k in o)localStorage.setItem(P+k,JSON.stringify(o[k]))}",[P,o])
        k=lambda s:(pg.evaluate("s=>{const e=document.querySelector(s);if(!e)throw new Error('mist '+s+' in '+document.querySelector('#view').innerText.slice(0,400));e.click();const o=document.querySelector('.proef-over');if(o)o.click()}",s),pg.wait_for_timeout(50))
        is_=lambda s:pg.evaluate("s=>!!document.querySelector(s)",s)
        n_=lambda s:pg.evaluate("s=>document.querySelectorAll(s).length",s)
        st=lambda key:json.loads(pg.evaluate("k=>localStorage.getItem(k)",P+key) or "null")
        def let(w):
            t=pg.inner_text("#view")
            if "undefined" in t or "[object" in t or not pg.evaluate("()=>document.documentElement.scrollWidth<=innerWidth"): nl.append((w,"undefined of te breed"))
            if taal!="nl" and DOEL!="nl":
                x=[y for y in NLT if y in t]
                if x: nl.append((w,x))
            return t
        def leren():
            k("#nav [data-deel=vandaag]"); k("#nav [data-deel=leren]")
            if is_(".terug-hub"): k(".terug-hub")
        def tegel(i): leren(); pg.evaluate("i=>(z=>{const f=()=>[...document.querySelectorAll('.tegel')].find(b=>b.textContent.includes(z));if(!f())[...document.querySelectorAll('.tegel')].find(b=>b.textContent.includes('📈')).click();f().click()})(i)",i); pg.wait_for_timeout(150)
        def naar(s): leren(); k(".lp-onderwerp[data-lp=%s]"%s)
        def zelf(s="cafe"): naar(s); k(".lp-stap[data-stap=zelf] .lp-start")
        def typ(t,v=""): pg.fill(v+" .zelf-vorm input",t); k(v+" .zelf-klaar")
        doel=lambda:pg.evaluate("()=>{const t=document.querySelector('.zelf .big-nl').textContent,s=OPD_TEST.st();for(let v=s.niv;v>=1;v--)for(const b of OPD_TEST.beurten(OEFEN.scene(s.scene),v)){const g=b.opts.find(o=>o.k==='goed');if(OPD_TEST.naamL(g.gl)===t)return OPD_TEST.naam(g.es)}}")
        def ronde(hoe):
            for i in range(3):
                d=doel()
                if hoe=="hulp": k(".zelf-tip" if is_(".zelf-tip") else ".zelf-oef .chips button:nth-child(2)")
                typ("xyz" if hoe=="fout" else d); let("zelf "+hoe)
                if i<2: k(".zelf-volgende")
        pg.goto(U); pg.evaluate("()=>{localStorage.clear();localStorage.setItem('thuisMeldingGezien','1')}"); zet({"lang":taal,"introKlaar":True,"niveauVraag":1}); her()
        # 1. meer goede antwoorden
        a=pg.evaluate(ALT); check(a["n"]==226 and not a["te"] and not a["niet"],taal+": elke zin heeft minstens twee andere goede formuleringen, allemaal goedgekeurd",(a["n"],a["te"],a["niet"][:3]))
        check(not a["fout"] and not a["ander"],taal+": bekende fouten en andere antwoorden tellen niet als andere goede zin",(a["fout"][:3],a["ander"][:3]))
        zelf(); d=doel(); v=[x for x in pg.evaluate("d=>OPD_TEST.voorbeelden(d)",d) if pg.evaluate("([d,x])=>OPD_TEST.score(d,x)",[d,x])<85]
        if v:
            typ(re.sub(r"[?!.,¿¡;]","",v[0]).lower()); t=let("anders"); check(is_(".zelf-oef .ok") and not is_(".zelf-oef .bad") and is_(".zelf-ook"),taal+": eigen formulering is goed",(d,v[0],t[:300]))
        else: typ(d); print("  (eerste zin: elk voorbeeld ligt al dicht bij de zin)")
        k(".zelf-ook summary"); let("zo kan het ook"); check(1<=n_(".zelf-ook .line-row")<=2,taal+": voorbeelden zichtbaar")
        if taal=="nl" or ALLEEN: pg.screenshot(path="/tmp/r4_ook_%s.png"%DOEL)
        # 2. over jezelf
        tegel("🙋"); t=let("over jezelf leeg"); check(n_(".oj-kaart")==3 and n_("[data-oj=werk] .oj-keuze")==10 and n_("[data-oj=reis] .oj-keuze")==7,taal+": drie zinnen maken")
        pg.fill("[data-oj=naam] input","  Zoë<b> "); k(".oj-bewaar"); check(st("jezelf")["naam"]=="Zoëb" or st("jezelf")["naam"]=="Zoë b",taal+": naam opgeschoond",st("jezelf")); k("[data-oj=naam] .oj-wijzig"); pg.fill("[data-oj=naam] input","Zoë"); k(".oj-bewaar")
        k("[data-oj=werk] .oj-keuze:nth-child(3)"); k("[data-oj=reis] .oj-keuze:nth-child(3)"); t=let("over jezelf vol"); check(st("jezelf")=={"naam":"Zoë","werk":"winkel","reis":"taal"} and is_(".oj-waar"),taal+": bewaard",st("jezelf"))
        if taal=="nl" or ALLEEN: pg.screenshot(path="/tmp/r4_oj_%s.png"%DOEL,full_page=True)
        eigen={s:pg.evaluate("([s,d])=>RONDE4.zin[s].find(x=>x.id===(s==='werk'?'winkel':'taal'))[d]",[s,DOEL]) for s in ("werk","reis")}
        typ(eigen["werk"].lower(),"[data-oj=werk]"); check(is_("[data-oj=werk] .zelf-oef .ok"),taal+": eigen zin oefenen"); z=st("zelfZinnen"); check(any(x["id"]=="jezelf/werk" and x["es"]==eigen["werk"] for x in z),taal+": komt terug bij Vandaag")
        k("[data-oj=werk] .oj-wijzig"); k("[data-oj=werk] .oj-keuze:nth-child(1)"); typ("xyz","[data-oj=werk]"); z=[x for x in st("zelfZinnen") if x["id"]=="jezelf/werk"]; check(len(z)==1 and z[0]["es"]!=eigen["werk"],taal+": gewijzigde zin vervangt de oude",z)
        k("[data-oj=werk] .oj-wijzig"); k("[data-oj=werk] .oj-keuze:nth-child(3)")
        # eigen zin en naam in de oefengesprekken
        zet({"woordenGezien":{s:{"1":1,"2":1} for s in ("wonen","toerist","kennismaken")}}); her()
        def gesprek(s,beurt,niv):
            naar(s); k(".lp-nivk[data-nv='%d']"%niv); k(".lp-stap[data-stap=gesprek] .lp-start")
            for i in range(beurt-1):
                pg.wait_for_selector(".oef-keuze-rij",timeout=20000); g=pg.evaluate("()=>{const s=OPD_TEST.S().oefen;return s.opts.findIndex(o=>o.k==='goed')}"); pg.evaluate("i=>document.querySelectorAll('.oef-keuze-rij')[i].querySelector('button').click()",g); pg.wait_for_function("i=>{const s=OPD_TEST.S().oefen;return s.beurt===i&&s.opts}",arg=i+1,timeout=30000)
            pg.wait_for_selector(".oef-keuze-rij",timeout=20000); return pg.evaluate("()=>{const s=OPD_TEST.S().oefen;return [s.versie,s.beurt+1,s.opts.map(o=>[o.k,o.es,!!o.eigen])]}")
        g=gesprek("wonen",3,2); let("gesprek wonen"); e=[x for x in g[2] if x[2]]; check(g[0]==2 and len(g[2])==4 and e and e[0][1]==eigen["werk"],taal+": zin over werk staat in Een kamer huren",g)
        if e:
            pg.evaluate("()=>{const s=OPD_TEST.S().oefen,i=s.opts.findIndex(o=>o.eigen);document.querySelectorAll('.oef-keuze-rij')[i].querySelector('button').click()}"); pg.wait_for_function("()=>OPD_TEST.S().oefen.beurt===3",timeout=30000); check(eigen["werk"] in let("eigen zin gekozen"),taal+": eigen zin gekozen, gesprek gaat door")
        g=gesprek("toerist",2,1); check(len([x for x in g[2] if x[2] and x[1]==eigen["reis"]])==1,taal+": zin over de reis staat bij Toeristen",g)
        g=gesprek("kennismaken",1,1); check("Zoë" in pg.inner_text(".oef-keuzes"),taal+": je naam staat in het gesprek",g)
        # eigen zin bij Zeg het zelf
        w=pg.evaluate("()=>1"); zelf("toerist")
        gezien=False
        for i in range(3):
            d=doel(); ref=pg.evaluate("d=>OEFEN.scene('toerist').versies[1].findIndex(b=>OPD_TEST.naam(b.opts.find(o=>o.k==='goed').es)===d)",d)
            if ref==1: typ(eigen["reis"]); gezien=is_(".zelf-oef .ok"); let("eigen zin zelf")
            else: typ(d)
            if i<2: k(".zelf-volgende")
        check(gezien or ref!=1,taal+": eigen zin telt bij Zeg het zelf"); print("  (eigen zin gezien: %s)"%gezien)
        # 3. meebewegend niveau
        zet({"mee":None,"kan":{},"opdr":{}}); her(); zelf(); check(not is_(".mee-vert"),taal+": eerst gewoon"); ronde("goed"); check(not is_(".mee-kaart"),taal+": na één keer makkelijk nog niets"); k(".opd-knoppen button"); ronde("goed"); t=let("voorstel op"); check(is_(".mee-kaart") and st("mee")["m"]==0,taal+": na twee keer makkelijk een voorstel, nog niets veranderd",st("mee"))
        if taal=="nl" or ALLEEN: pg.screenshot(path="/tmp/r4_mee_%s.png"%DOEL,full_page=True)
        k(".mee-nee"); check(st("mee")=={"m":0,"e":0,"z":0,"v":""} and not is_(".mee-kaart"),taal+": nee laat alles zo",st("mee"))
        for i in range(2): k(".opd-knoppen button"); ronde("goed")
        k(".mee-ja"); check(st("mee")["m"]==1,taal+": ja verandert het"); k(".opd-knoppen button"); let("uitdagend"); check(is_(".mee-vert") and not is_(".zelf-hint"),taal+": vertaling verborgen")
        n=n_(".zelf .opd-regel *"); k(".mee-vert"); check(not is_(".mee-vert"),taal+": vertaling na een tik")
        ronde("fout"); check(not is_(".mee-kaart"),taal+": één keer moeilijk nog niets"); k(".opd-knoppen button"); ronde("fout"); let("voorstel terug"); k(".mee-ja"); check(st("mee")["m"]==0,taal+": terug naar gewoon",st("mee"))
        for i in range(2): k(".opd-knoppen button"); ronde("fout")
        let("voorstel kort"); k(".mee-ja"); check(st("mee")["m"]==-1,taal+": kortere zinnen"); k(".opd-knoppen button"); l=[]
        for i in range(3): d=doel(); l.append(len(d.split())); typ(d); (k(".zelf-volgende") if i<2 else None)
        check(max(l)<=9,taal+": zinnen zijn kort",l)
        pg.evaluate("()=>document.getElementById('meeSel').value"); check(pg.evaluate("()=>[document.getElementById('meeSel').value,document.getElementById('meeSel').options.length].join()")=="-1,3",taal+": ook bij Instellingen")
        pg.evaluate("()=>{const s=document.getElementById('meeSel');s.value='0';s.onchange()}"); check(st("mee")["m"]==0,taal+": zelf kiezen bij Instellingen")
        tm=pg.evaluate("()=>document.getElementById('meeLbl').textContent+[...document.getElementById('meeSel').options].map(o=>o.textContent).join()")
        if taal!="nl" and DOEL!="nl" and any(x in tm for x in NLT+("Zinnen",)): nl.append(("instelling",tm))
        # 4. hoor je vooruitgang
        zelf(); typ(doel()); check(not is_(".opn"),taal+": opnemen staat uit"); tegel("🎧"); let("opnames uit"); check(is_(".opn-aan") and not is_(".opn-rij") and is_(".opn-leeg"),taal+": pagina, nog leeg")
        k(".opn-aan"); check(st("opnAan") is True,taal+": aangezet"); let("opnames aan"); pg.on("request",lambda r:vreemd.append(r.url) if r.method=="POST" else None)
        zelf(); typ(doel())
        for i in range(2):
            k(".opn-start"); pg.wait_for_selector(".opn-stop",timeout=8000); let("opname loopt"); pg.wait_for_timeout(700); k(".opn-stop"); pg.wait_for_selector(".opn-klaar",timeout=8000); let("opname klaar")
            if i==0: check(not is_(".opn-naar"),taal+": eerste opname bewaard"); k(".zelf-opnieuw"); typ(doel()); pg.evaluate("()=>{OPD_TEST.S().opn=null;OPD_TEST.render()}")
        her(); q=pg.evaluate("()=>OPD_TEST.opnAlles().then(l=>l.map(r=>[r.eerst.b.size,r.nu&&r.nu.b.size,r.id]))"); check(len(q)==1 and q[0][0]>500 and q[0][1]>500,taal+": eerste en laatste opname bewaard na herladen",q)
        tegel("🎧"); pg.wait_for_timeout(300); let("opnames vol"); check(is_(".opn-eerst") and is_(".opn-nu"),taal+": eerst en nu naast elkaar")
        if taal=="nl" or ALLEEN: pg.screenshot(path="/tmp/r4_opn_%s.png"%DOEL,full_page=True)
        k(".opn-eerst"); k(".opn-nu"); k(".opn-wis"); check(is_(".opn-rij"),taal+": wissen vraagt twee tikken"); k(".opn-wis"); pg.wait_for_timeout(400); check(not is_(".opn-rij") and pg.evaluate("()=>OPD_TEST.opnAlles().then(l=>l.length)")==0,taal+": gewist")
        pg.evaluate("()=>OPD_TEST.opnBewaar({id:'x',doel:'x'},new Blob(['x']))"); pg.evaluate("()=>{const w=document.getElementById('wipeAll');w.onclick()}")
        with pg.expect_navigation(): pg.evaluate("()=>{const w=document.getElementById('wipeAll');w.onclick()}")
        pg.wait_for_function("()=>window.OPD_TEST"); check(pg.evaluate("()=>OPD_TEST.opnAlles().then(l=>l.length)")==0 and st("opnAan") is None,taal+": alles wissen wist ook de opnames"); check(not vreemd,taal+": niets verstuurd",vreemd)
        # 5. uitspraaktip, met nagebootste spraakherkenning
        zet({"lang":taal,"introKlaar":True,"niveauVraag":1}); pg.evaluate("()=>localStorage.setItem('thuisMeldingGezien','1')"); her()
        kl=lambda w:re.sub(r"[^\w']","",w).lower()
        for sc in ("hotel","weg","station","dokter","wonen"):
            zelf(sc); d=doel(); ws=d.split(); i=max(range(len(ws)),key=lambda i:len(kl(ws[i]))); zin=" ".join("krwx" if j==i else x for j,x in enumerate(ws)); typ(zin)
            if is_(".zelf-oef .bad"): break
        k(".zelf-opnieuw"); pg.evaluate("z=>{window.ZEG=z}",zin)
        for n in range(3):
            typ(zin) if n==0 else None
            if n==0: check(not st("misWoord"),taal+": typen telt niet mee"); k(".zelf-opnieuw")
            k(".zelf-mic"); pg.wait_for_timeout(300); k(".zelf-stop"); pg.wait_for_selector(".zelf-opnieuw",timeout=8000)
            if n<2: check(not is_(".klank-tip"),taal+": nog geen tip na %d keer"%(n+1)); k(".zelf-opnieuw")
        t=let("uitspraaktip"); check(is_(".klank-tip") and is_(".klank-luister"),taal+": tip na drie keer",(zin,st("misWoord")))
        if taal=="nl" or ALLEEN: pg.screenshot(path="/tmp/r4_tip_%s.png"%DOEL,full_page=True)
        paar=pg.evaluate("()=>RONDE4.klank.map(r=>PRON.PAIRS.findIndex(p=>p.a+'/'+p.b===r[1]))"); check(min(paar)>=0,taal+": elke klankregel wijst naar een bestaande oefening",paar)
        if is_(".klank-oefen"): x=pg.inner_text(".klank-oefen").split(": ")[-1].split(" / ")[0]; k(".klank-oefen"); check(x in pg.inner_text("#view"),taal+": opent de klankoefening",x); check(not st("misWoord"),taal+": telling opnieuw")
        else: k(".klank-nee"); check(not is_(".klank-tip"),taal+": niet nu"); print("  (geen klankoefening bij",ws[i],")")
        check(not er and not nl,taal+": geen fouten, niets te breed, teksten vertaald",(er[:3],nl[:6])); c.close()
    b.close()
print("Alles geslaagd." if not fout else "FOUTEN: %d"%len(fout)); sys.exit(bool(fout))
