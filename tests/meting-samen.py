import json
from playwright.sync_api import sync_playwright
Z="""ik wil graag een rustige tafel bij het raam
kunt u de muziek zachter zetten?
mijn vork is gevallen
de rekening klopt niet
we willen apart betalen
heeft u een vegetarisch gerecht?
hoe lang moeten we wachten?
mag de hond mee naar binnen?
ik heb het pasje van de kamer verloren
er zitten mieren in de kamer
kunt u een rolstoel regelen?
ik wil mijn reservering annuleren
waar is de bushalte?
is er vandaag een staking?
mijn koffer is niet aangekomen
ik zit op de verkeerde plek
mag ik het raam opendoen?
welke bus gaat naar het ziekenhuis?
ik wil een fiets huren voor twee dagen
de benzine is bijna op
ik heb een lekke band
heeft u een kleinere maat?
is dit in de aanbieding?
ik ben op zoek naar zonnebrandcrème
kunt u het inpakken als cadeau?
ik krijg geen lucht
ik heb me in mijn vinger gesneden
mijn dochter is allergisch voor bijen
ik ben duizelig
moet ik nuchter zijn voor het onderzoek?
wanneer krijg ik de uitslag?
ik heb een recept nodig
waar moet ik tekenen?
welke papieren heb ik nodig?
mijn pas is verlopen
ik wil mijn adres wijzigen
kan iemand dit voor mij vertalen?
ik heb nog geen contract gekregen
ik kan ook in het weekend werken
hoe laat begint de les?
ik ben vandaag ziek en kan niet werken
mijn zoon heeft zijn huiswerk vergeten
de wasbak is verstopt
er is geen stroom
mag ik hier roken?
we zoeken een appartement met twee slaapkamers
is de borg hoog?
de buren zijn erg aardig
wat een mooi huis
gefeliciteerd met je verjaardag
ik mis mijn familie
kom je morgen bij ons eten?
hoe zeg je dat in het Spaans?
sorry, ik heb je niet verstaan
ik vind het hier heel fijn
heb je broers of zussen?
ik voetbal elke zondag
het weer is vandaag mooi
ik ben hier voor het eerst
bedankt voor je geduld""".split("\n")
def doe(url,pfx):
    with sync_playwright() as p:
        b=p.chromium.launch(channel="chrome",headless=True); pg=b.new_page()
        pg.add_init_script("window.BERG_BASIS='http://127.0.0.1:8870/spanish/vertaaltest/';localStorage.setItem('%sintroKlaar','true');localStorage.setItem('%slang','\"nl\"');localStorage.setItem('thuisMeldingGezien','1')"%(pfx,pfx))
        pg.goto(url); pg.wait_for_timeout(7000)
        if pfx=="ti_": pg.evaluate("()=>{SP_TI.S().tab='zinnen';SP_TI.render()}")
        else: pg.evaluate("()=>document.querySelector('.deel-btn[data-deel=naslag]').click()"); pg.wait_for_timeout(600)
        pg.evaluate("async()=>{BERG.zet('nl','es');await BERG.download()}"); pg.wait_for_timeout(500)
        out=[]
        for z in Z:
            pg.fill("#vtxt",z); pg.press("#vtxt","Enter"); pg.wait_for_timeout(100)
            pg.wait_for_function("() => { const o = document.getElementById('transOut'); return !o.querySelector('.samen-bezig') && !/wordt gemaakt/.test(o.innerText); }",timeout=30000); pg.wait_for_timeout(500)
            out.append(pg.evaluate("()=>{const o=document.getElementById('transOut');const e=[...o.querySelectorAll('.es')].map(x=>x.textContent);return {een:e[0]||'',twee:e.slice(1).join(' // '),staat:(o.querySelector('[data-samen]')||{dataset:{}}).dataset.samen||(o.querySelector('.berg')?'model':'vast'),warn:!!o.querySelector('.onzeker')}}"))
        b.close(); return out
o=doe("http://127.0.0.1:8870/spanish/index.html","gg_"); n=doe("http://127.0.0.1:8870/testindeling/index.html","ti_")
json.dump([Z,o,n],open("/tmp/eind.json","w"),ensure_ascii=False)
for i,(z,a,b) in enumerate(zip(Z,o,n),1): print(i,z,"|OUD",a['een'],'(W)' if a['warn'] else '',"|NIEUW",'=' if a['een']==b['een'] else b['een'],b['staat'],'(W)' if b['warn'] else '',("|2 "+b['twee']) if b['twee'] else '')
