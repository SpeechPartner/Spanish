"""Ronde 17 en 18 (staan, liggen, zitten): zinnen ontleden en opbouwen, ze/zij, u, vijf jaar. Gebruik: python3 test-ronde17.py <adres> <opslagprefix> <doeltaal>. WebKit (iPhone) en Chrome."""
import sys,json
from playwright.sync_api import sync_playwright
U,P,DOEL=sys.argv[1:4]; fout=[]; er=[]
def check(ok,w,i=""):
    print(("  ok  " if ok else "  FOUT ")+w+("" if ok else "  ("+str(i)[:400]+")")); fout.append(w) if not ok else 0
NL={"es":{"Ik stuur ze u nu toe.":"Se los envío ahora.","Ja. Ik stuur ze u nu toe.":"Sí. Se los envío ahora.","Kunt u mij morgen opbellen?":"¿Puede llamarme mañana?","Ze is ziek.":"Está enferma.","Ze zijn ziek.":"Están enfermos.","Is ze ziek?":"¿Está enferma?","Mijn man werkt in Utrecht.":"Mi marido trabaja en Utrecht.","Ik heb drie jaar in Spanje gewerkt.":"He trabajado tres años en España.","Ik heb haast.":"Tengo prisa.","Ze wast de vaat na het eten.":"Ella friega los platos después de comer.","Doe je jas aan.":"Ponte la chaqueta.","Mijn fiets staat nog bij het station.":"Mi bicicleta todavía está en la estación.","Ik zit in de trein.":"Estoy en el tren.","Zitten er noten in?":"¿Lleva frutos secos?","Er staat een grote kast in mijn kamer.":"Hay un armario grande en mi habitación.","De jas staat je goed.":"La chaqueta te queda bien."},
"de":{"Ik stuur ze u nu toe.":"Ich schicke sie Ihnen jetzt zu.","Kunt u de deur openen?":"Können Sie die Tür öffnen?","Dank u. Hoeveel moet ik betalen?":"Danke. Wie viel muss ich bezahlen?","Ze is ziek.":"Sie ist krank.","Waar woont ze?":"Wo wohnt sie?","Ik heb twee maanden gewacht.":"Ich habe zwei Monate gewartet.","Doe je jas aan.":"Zieh deine Jacke an.","Mijn fiets staat bij het station.":"Mein Fahrrad steht am Bahnhof.","Zitten er noten in?":"Sind da Nüsse drin?"},
"fr":{"Ik stuur ze u nu toe.":"Je vous les envoie maintenant.","Kunt u de deur openen?":"Est-ce que vous pouvez ouvrir la porte ?","Ze is ziek.":"Elle est malade.","Mijn man werkt in Utrecht.":"Mon mari travaille à Utrecht.","Ik mis je.":"Tu me manques.","Mijn sleutels liggen op tafel.":"Mes clés sont sur la table."},
"en":{"Ik stuur ze u nu toe.":"I'll send them to you now.","Kunt u de deur openen?":"Can you open the door?","Ze is ziek.":"She is ill.","Waar woont ze?":"Where does she live?","Mijn man werkt in Utrecht.":"My husband works in Utrecht.","Doe je jas aan.":"Put your coat on.","Mijn sleutels liggen op tafel.":"My keys are on the table."}}
DE={"nl":{"Ich möchte meinen Termin absagen.":"Ik wil mijn afspraak afzeggen.","Können Sie mich morgen zurückrufen?":"Kunt u me morgen terugbellen?","Ich habe es eilig.":"Ik heb haast.","Wo steht mein Koffer?":"Waar staat mijn koffer?"}}
ANDER={"es":("Le llamo mañana.","Ik bel u morgen."),"de":("Ich rufe Sie morgen zurück.","Ik bel u morgen terug."),"fr":("Vous pouvez remplir ce formulaire ?","Kunt u dit formulier invullen?"),"en":("Can you fill in this form?","Kun je dit formulier invullen?"),"nl":("Kunt u dit formulier invullen?","Können Sie dieses Formular ausfüllen?")}
TAAL="de" if DOEL=="nl" else "nl"; ZIN=(DE if DOEL=="nl" else NL)[DOEL]
with sync_playwright() as p:
    for naam,b in (("iPhone",p.webkit.launch(headless=True)),("computer",p.chromium.launch(channel="chrome",headless=True,args=["--disable-3d-apis","--ignore-certificate-errors"]))):
        print(naam); c=b.new_context(viewport={"width":390,"height":844},locale="nl-NL",ignore_https_errors=True); pg=c.new_page(); pg.on("pageerror",lambda e:er.append(str(e)[:200]))
        pg.add_init_script("localStorage.setItem('thuisMeldingGezien','1');for(const [k,v] of Object.entries({lang:'%s',introKlaar:true,niveauVraag:1,toegevoegd:'7.2'}))if(!localStorage.getItem('%s'+k))localStorage.setItem('%s'+k,JSON.stringify(v))"%(TAAL,P,P))
        pg.goto(U); pg.wait_for_function("()=>!document.getElementById('spSplash')&&!!window.SP_HH&&typeof ZINBOUW!=='undefined'",timeout=280000); pg.wait_for_timeout(400)
        pg.evaluate("()=>{document.querySelector('#nav [data-deel=praten]').click();document.querySelector('[data-tab=gesprek]').click()}")
        def zeg(z,wie):
            pg.evaluate("()=>{SP_HH.S().convo=[];SP_HH.render()}"); pg.fill("#gIn",z); pg.evaluate("w=>document.querySelector('.wie-knop.'+w).click()",wie); pg.wait_for_timeout(250)
            return pg.evaluate("()=>{const c=SP_HH.S().convo;return c.length?c[c.length-1]:null}")
        for z,w in ZIN.items():
            r=zeg(z,"ik"); check(r and r["es"]==w,"%s = %s"%(z,w),r)
        z,w=ANDER[DOEL]; r=zeg(z,"partner"); t=pg.evaluate("()=>document.getElementById('view').innerText"); check(w in t,"de ander: %s = %s"%(z,w),t[-300:])
        if DOEL=="es":   # liever geen vertaling dan een letterlijk vertaald los deel
            for z in ("Ik krijg nu het hele bedrag terug.","Ik wil u iets geven."):
                r=zeg(z,"ik"); check(not r or not any(x in r["es"] for x in ("espalda","cerrado","algo usted")),"geen onzin bij: "+z,r)
        # vertaalbalk
        z,w=list(ZIN.items())[0]; pg.evaluate("()=>document.querySelector('#nav [data-deel=naslag]').click()"); pg.wait_for_timeout(200); pg.fill("#vtxt",z); pg.press("#vtxt","Enter"); pg.wait_for_timeout(700); t=pg.evaluate("()=>document.getElementById('transOut').innerText"); check(w in t,"ook in de vertaalbalk",t[:300])
        b.close()
    check(not er,"geen fouten in de app",er[:3])
print("Alles geslaagd." if not fout else "%d fouten"%len(fout)); sys.exit(1 if fout else 0)
