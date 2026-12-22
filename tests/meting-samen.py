import json
from playwright.sync_api import sync_playwright
Z="""kunt u de weg op de kaart aanwijzen?
ik ben mijn vrienden kwijtgeraakt
hoe ver is het vliegveld?
mijn telefoon is in het water gevallen
kunt u een foto van ons maken?
ik wil graag aan het gangpad zitten
wanneer sluit de keuken?
zit er alcohol in dit drankje?
mijn baby kan niet slapen
ik heb een splinter in mijn voet
mijn oog is rood en jeukt
ik ben mijn bril vergeten
heeft u iets tegen zonnebrand?
ik heb sinds drie dagen diarree
mag ik met deze pillen autorijden?
waar is de spoedeisende hulp?
ik heb niet gegeten vandaag
kunt u de prijs opschrijven?
de kleur bevalt me niet
ik wil alleen even kijken
is dit product glutenvrij?
heeft u deze schoenen in maat veertig?
de batterij is niet inbegrepen
er lekt water uit het plafond
het raam gaat niet dicht
we hebben geen handdoeken
mag ik mijn tassen hier laten?
wanneer wordt het vuilnis opgehaald?
ik wil het huurcontract opzeggen
de verhuurder reageert niet
ik heb mijn sleutels binnen laten liggen
mijn buurman helpt me vaak
ik heb ervaring als kok
ik kan niet op maandag werken
hoeveel verdien ik per uur?
ik moet mijn zoon van school halen
mijn dochter wordt gepest op school
wanneer is de volgende vakantie?
kunt u dit formulier voor mij invullen?
ik wacht nog op een brief van de gemeente
moet ik een afspraak maken?
ik woon hier pas twee maanden
mijn Spaans is nog niet zo goed
zullen we morgen koffie drinken?
ik heb gisteren mijn verjaardag gevierd
ik houd niet van vis
mijn ouders komen volgende week op bezoek
het was een lange reis
ik ben bang voor honden
ik voel me hier thuis""".split("\n")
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
            out.append(pg.evaluate("()=>{const o=document.getElementById('transOut');const bd=[...o.querySelectorAll('.bedoel .line-row')].map(x=>x.querySelector('.nl').textContent+' = '+x.querySelector('.es').textContent).join(' // ');const e=[...o.querySelectorAll('.es')].filter(x=>!x.closest('.bedoel')).map(x=>x.textContent);return {bd,een:e[0]||'',twee:e.slice(1).join(' // '),staat:(o.querySelector('[data-samen]')||{dataset:{}}).dataset.samen||(o.querySelector('.berg')?'model':'vast'),warn:!!o.querySelector('.onzeker')}}"))
        b.close(); return out
o=doe("http://127.0.0.1:8870/spanish/index.html","gg_"); m=o; n=doe("http://127.0.0.1:8870/testindeling/index.html","ti_")
json.dump([Z,o,m,n],open("/tmp/eindE.json","w"),ensure_ascii=False)
for i,(z,a,c,b) in enumerate(zip(Z,o,m,n),1): print(i,z,"|LIVE",a['een'],'(W)' if a['warn'] else '',"|V27",'=' if a['een']==c['een'] else c['een'],"|V28",'=' if c['een']==b['een'] else b['een'],b['staat'],'(W)' if b['warn'] else '',("|2 "+b['twee']) if b['twee'] else '',("|BD "+b['bd']) if b['bd'] else '')
