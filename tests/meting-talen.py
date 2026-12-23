import json,sys
from playwright.sync_api import sync_playwright
NL="""de lift doet het niet
ik heb al drie dagen koorts
hoe ver is het lopen naar het strand?
mijn vrouw is zwanger
we hebben gisteren een brief van de gemeente gekregen
kunt u dit voor mij inpakken?
ik kan vannacht niet slapen
waar kan ik mijn auto parkeren?
de soep is koud
ik wil deze broek graag ruilen
heeft u een kleinere maat?
mijn telefoon is leeg
wanneer is de winkel open?
ik ben op zoek naar werk
mijn broer woont in Portugal
kunt u mij helpen met dit formulier?
ik heb een afspraak om half drie
er zit geen toiletpapier meer op de wc
de buren maken veel lawaai
ik moet om acht uur op het vliegveld zijn
is het ontbijt inbegrepen?
we komen een uur later aan
mijn fiets is gestolen
ik ben allergisch voor noten
hoe lang duurt de reis?
mag mijn hond mee naar binnen?
ik wil graag betalen
kunt u de muziek zachter zetten?
ik ben de weg kwijt
heeft u een tafel bij het raam?
mijn buik doet pijn
hij is gevallen en bloedt
ik heb dit niet besteld
spreekt hier iemand Engels?
de kamer is niet schoon
ik zoek een cadeau voor mijn moeder
morgen begin ik met mijn nieuwe baan
waar kan ik geld wisselen?
ik heb het koud
kunt u mij om zeven uur wakker maken?""".split("\n")
EN="""the lift isn't working
I've had a fever for three days
how far is it to walk to the beach?
my wife is pregnant
we got a letter from the council yesterday
could you wrap this for me?
I can't sleep at night
where can I park my car?
the soup is cold
I'd like to exchange these trousers
do you have a smaller size?
my phone is dead
when is the shop open?
I'm looking for work
my brother lives in Portugal
can you help me with this form?
I have an appointment at half past two
there is no toilet paper left in the toilet
the neighbours make a lot of noise
I have to be at the airport at eight o'clock
is breakfast included?
we will arrive an hour later
my bike has been stolen
I'm allergic to nuts
how long does the journey take?
can my dog come inside?
I'd like to pay
could you turn the music down?
I'm lost
do you have a table by the window?
my stomach hurts
he fell and is bleeding
I didn't order this
does anyone here speak English?
the room isn't clean
I'm looking for a present for my mother
tomorrow I start my new job
where can I change money?
I'm cold
could you wake me at seven o'clock?""".split("\n")
DC={"german":"de","french":"fr","english":"en","dutch":"nl"}
def doe(url,a):
    l="en" if a=="dutch" else "nl"; Z=EN if a=="dutch" else NL; P="sp"+DC[a]+"_"
    with sync_playwright() as p:
        b=p.chromium.launch(channel="chrome",headless=True); pg=b.new_page(viewport={"width":390,"height":844}); er=[]; pg.on("pageerror",lambda e:er.append(str(e)[:200]))
        pg.add_init_script("window.BERG_BASIS='http://127.0.0.1:8870/spanish/vertaaltest/';localStorage.setItem('%sintroKlaar','true');localStorage.setItem('%slang','\"%s\"');localStorage.setItem('thuisMeldingGezien','1')"%(P,P,l))
        pg.goto(url); pg.wait_for_timeout(6500)
        pg.evaluate("()=>document.querySelector('.deel-btn[data-deel=naslag]').click()"); pg.wait_for_timeout(500)
        if len(sys.argv)<3: pg.evaluate("async([l,d])=>{BERG.zet(l,d);await BERG.download()}",[l,DC[a]])
        out=[]
        for z in Z:
            pg.fill("#vtxt",z); pg.press("#vtxt","Enter"); pg.wait_for_timeout(120)
            pg.wait_for_function("() => { const o = document.getElementById('transOut'); return !o.querySelector('.samen-bezig') && !/wordt gemaakt|is being made/.test(o.innerText); }",timeout=30000); pg.wait_for_timeout(350)
            out.append(pg.evaluate("()=>{const o=document.getElementById('transOut');const bd=[...o.querySelectorAll('.bedoel .line-row')].map(x=>x.querySelector('.es').textContent).join(' // ');const e=[...o.querySelectorAll('.es')].filter(x=>!x.closest('.bedoel')).map(x=>x.textContent);return [e[0]||'',e.slice(1).join(' // '),bd,(o.querySelector('[data-samen]')||{dataset:{}}).dataset.samen||'']}"))
        b.close(); return Z,out,er
a=sys.argv[1]
Z,o,e1=doe(f"http://127.0.0.1:8870/{a}/index.html",a); Z,n,e2=doe(f"http://127.0.0.1:8870/nieuw/{a}/index.html",a); print("==",a,e1,e2)
for i,(z,x,y) in enumerate(zip(Z,o,n),1): print(i,z,"|OUD",x[0],"|NIEUW","=" if x[0]==y[0] else y[0],y[3],("|2 "+y[1]) if y[1] else "",("|BD "+y[2]) if y[2] else "")
