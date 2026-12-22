import json
from playwright.sync_api import sync_playwright
Z="""ik heb hoofdpijn sinds vanochtend
mijn knie is dik geworden
mijn moeder heeft pijn in haar rug
ik ben allergisch voor honden
heeft u iets tegen verkoudheid?
ik heb mijn pols gebroken
ik heb al een week last van hoest
waar is de dichtstbijzijnde tandarts?
hoe laat gaat de eerste bus naar het centrum?
rijdt er vannacht nog een metro?
ik wil naar het postkantoor
hoe lang duurt het naar het vliegveld?
kunt u ons naar het hotel brengen?
mijn trein heeft vertraging
is het zwembad vandaag open?
we willen een auto huren voor een week
hoe kom ik hiervandaan bij de haven?
ik zoek een huis met een tuin
we hebben al twee dagen geen water
de wasmachine lekt
wie kan het dak repareren?
waar kan ik mijn kleren wassen?
mag ik hier een foto maken?
ik wil Spaans leren
ik houd niet van koffie
mijn kinderen eten geen vis
spreekt hier iemand Nederlands?
ik spreek alleen Engels en Arabisch
ik wil een afspraak bij de tandarts op vrijdag
ik kan volgende week niet werken
kunt u donderdag om negen uur komen?
hoe laat begint de film?
wij willen graag een tafel voor zes personen
ik heb een stoel voor mijn baby nodig
ik heb een elektricien nodig
hoeveel kost een taxi naar het station?
ik ben de weg kwijt
mijn paspoort ligt nog in het hotel
kan ik later betalen?
waar betaal ik voor de parkeerplaats?
de winkel is al dicht
ik moet mijn medicijnen in de koelkast bewaren
ik word misselijk in de bus
mijn vader kan niet goed lopen
heeft het hotel een lift?
is er vanavond muziek op het plein?
ik wil mijn ticket omboeken
wat is het adres van de school?
mijn dochter begint maandag op school
ik wil graag vrijwilligerswerk doen""".split("\n")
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
o=doe("http://127.0.0.1:8870/spanish/index.html","gg_"); m=doe("http://127.0.0.1:8870/spanish/testindeling/index.html","ti_"); n=doe("http://127.0.0.1:8870/testindeling/index.html","ti_")
json.dump([Z,o,m,n],open("/tmp/eindF.json","w"),ensure_ascii=False)
for i,(z,a,c,b) in enumerate(zip(Z,o,m,n),1): print(i,z,"|LIVE",a['een'],'(W)' if a['warn'] else '',"|V27",'=' if a['een']==c['een'] else c['een'],"|V28",'=' if c['een']==b['een'] else b['een'],b['staat'],'(W)' if b['warn'] else '',("|2 "+b['twee']) if b['twee'] else '',("|BD "+b['bd']) if b['bd'] else '')
