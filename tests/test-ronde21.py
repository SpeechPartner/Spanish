"""Ronde 21: elk gesprek als chat met tekstballonnen; microfoonmelding. Gebruik: python3 test-ronde21.py <adres> <opslagprefix> <doeltaal>"""
import sys
from playwright.sync_api import sync_playwright
U,P,DOEL=sys.argv[1:4]; fout=[]; er=[]; TAAL="nl" if DOEL!="nl" else "en"
def check(ok,w,i=""):
    print(("  ok  " if ok else "  FOUT ")+w+("" if ok else "  ("+str(i)[:500]+")")); fout.append(w) if not ok else 0
MEET=r"""()=>{const B=innerWidth,uit=[];const l=[...document.querySelectorAll('#view .chat-b,#view .sit-b,#view .wk-kaart:not(.vast-kaart) .wk-rij')].filter(b=>b.offsetParent);
l.forEach(b=>{const r=b.getBoundingClientRect(),c=getComputedStyle(b),me=b.classList.contains('me'),o=b.parentElement.getBoundingClientRect(),t=getComputedStyle(b,'::before');
 const f=[];if(c.boxShadow!=='none')f.push('schaduw');if(me?o.right-r.right>34:r.left-o.left>34)f.push('kant');if(r.left<0||r.right>B)f.push('buiten beeld');if(t.content==='none')f.push('geen staart');
 const txt=[...b.querySelectorAll('.chat-es,.chat-tr,.es,.nl,.oef-vt,.oef-lees,.g-auto,.opd-wie,.wv-in,.wv-uit,.note')].filter(e=>e.offsetParent&&!e.closest('.sit-wie'));let bin=0;txt.forEach(e=>{const q=e.getBoundingClientRect();bin=Math.max(bin,q.bottom);if(q.right>r.right+1||q.left<r.left-1||q.top<r.top-6||q.bottom>r.bottom+14)f.push('tekst buiten ballon '+e.className)});
 b.querySelectorAll('.speak').forEach(e=>{const q=e.getBoundingClientRect();if(e.offsetWidth<44||e.offsetHeight<44)f.push('luisterknop klein '+e.offsetWidth+'x'+e.offsetHeight);if(q.right>r.right+2)f.push('luisterknop buiten')});
 const v=b.querySelector('.btn.vlag');if(v){const q=v.getBoundingClientRect();if(q.width<44||q.height<44)f.push('vlag klein');if(q.left<0||q.right>B)f.push('vlag buiten beeld');if(q.right>r.left+3&&q.left<r.right-3)f.push('vlag in de ballon')}
 if(f.length)uit.push([b.className,b.textContent.slice(0,40),f])});
 return {n:l.length,fout:uit,breed:document.documentElement.scrollWidth<=B,hoog:l.map(b=>b.getBoundingClientRect().height)}}"""
with sync_playwright() as p:
    for naam,b in (("iPhone",p.webkit.launch(headless=True)),("computer",p.chromium.launch(channel="chrome",headless=True,args=["--disable-3d-apis","--ignore-certificate-errors"]))):
        for th,breed in (("standaard",390),("donker",320),("cafe",360),("ruimte",390)):
            w="%s %s %d"%(naam,th,breed); c=b.new_context(viewport={"width":breed,"height":844},ignore_https_errors=True); pg=c.new_page(); pg.on("pageerror",lambda e:er.append(str(e)[:200]))
            pg.add_init_script("localStorage.setItem('thuisMeldingGezien','1');for(const [k,v] of Object.entries({lang:'%s',introKlaar:true,niveauVraag:1,toegevoegd:'7.2',theme:'%s'}))if(!localStorage.getItem('%s'+k))localStorage.setItem('%s'+k,JSON.stringify(v))"%(TAAL,th,P,P))
            pg.add_init_script("window.MICNAAM='NotAllowedError';if(!navigator.mediaDevices)Object.defineProperty(navigator,'mediaDevices',{value:{}});navigator.mediaDevices.getUserMedia=()=>Promise.reject(new DOMException('x',window.MICNAAM))")
            def op(): pg.goto(U); pg.wait_for_function("()=>!document.getElementById('spSplash')&&!!window.SP_HH&&typeof NIEUW!=='undefined'",timeout=280000); pg.wait_for_timeout(300)
            op(); pg.evaluate("P=>{const s={};OEFEN.SCENES.forEach(x=>{s[x.id]={n1:{keer:1,beste:100,gehaald:true}}});localStorage.setItem(P+'oefen',JSON.stringify(s))}",P); op()
            k=lambda s:(pg.evaluate("s=>{const e=document.querySelector(s);if(!e)throw new Error('mist '+s+' in '+document.querySelector('#view').innerText.slice(0,300));e.click()}",s),pg.wait_for_timeout(80))
            def meet(waar,n):
                pg.wait_for_timeout(900); r=pg.evaluate(MEET); check(r["n"]>=n and not r["fout"] and r["breed"],w+": %s, %d ballonnen"%(waar,r["n"]),(r["n"],r["breed"],r["fout"][:3])); return r["hoog"]
            def naar(i,niv=None):
                k("#nav [data-deel=vandaag]"); k("#nav [data-deel=leren]")
                if pg.query_selector(".terug-hub"): k(".terug-hub")
                k(".lp-onderwerp[data-lp=%s]"%i)
                if niv: pg.evaluate("n=>{const b=document.querySelectorAll('.lp-nivk')[n-1];if(b)b.click()}",niv); pg.wait_for_timeout(80)
            naar("kennismaken",2); pg.evaluate("()=>[...document.querySelectorAll('.lp-stap .lp-start')].pop().click()"); pg.wait_for_timeout(200)
            if pg.query_selector(".wv-over"): k(".wv-over")
            pg.wait_for_function("()=>window.OEF_NAAM&&OEF_NAAM.st()&&OEF_NAAM.st().opts",timeout=40000); h=meet("oefengesprek",1)
            rg=pg.evaluate("()=>[...document.querySelectorAll('.chat-b.partner .chat-es')].map(e=>Math.round(e.getBoundingClientRect().height/parseFloat(getComputedStyle(e).lineHeight)))")
            check(all(x<=22*r+50 for x,r in zip(h,rg)),w+": de ballon is niet hoger dan zijn regels nodig hebben",(h,rg))
            k(".chat-b.partner .oef-vt"); check(pg.evaluate("()=>!!document.querySelector('.chat-b.partner .chat-tr')"),w+": Toon vertaling werkt")
            k(".chat-b .vlag"); check(pg.evaluate("()=>!!document.querySelector('.vlag-sheet')"),w+": vlaggetje werkt"); pg.evaluate("()=>{SP_HH.S().vlag=null;SP_HH.render()}")
            k(".oef-keuze"); pg.wait_for_timeout(4500); meet("oefengesprek na een antwoord",3)
            naar("cafe",2); pg.evaluate("()=>document.querySelectorAll('.lp-stap .lp-start')[1].click()"); meet("opdracht Zo begint het gesprek",4)
            naar("cafe"); k("[data-ex=nieuw] .ex-start"); meet("nieuwe situatie",1); k(".quiz-list button[data-goed='1']"); k(".ex-verder"); meet("nieuwe situatie, tweede beurt",3)
            # microfoon geweigerd bij Zeg het zelf: de melding gaat niet over de ander
            if naam=="iPhone": pg.evaluate("P=>localStorage.setItem(P+'whModel',JSON.stringify('tiny'))",P)
            t=pg.evaluate("()=>[T1=>0,0]") and pg.evaluate("()=>{const o=[];for(const c of ['Microfoon is niet toegestaan op deze pagina. Typ hieronder wat je gesprekspartner zei.','Op iPhone werkt spraakherkenning in Safari vaak niet. Typ hieronder wat je gesprekspartner zei.','Typ hieronder wat je gesprekspartner zei.']){const d=UI[c];o.push(d?[d.nl,d.en,d.de,d.fr]:null)}return o}")
            check(all(x and all(x) for x in t) and not any(q in y for x in t for y in x for q in ("de ander","other person","andere Person","l'autre","op deze pagina")),w+": microfoonmeldingen zijn neutraal",t)
            naar("cafe"); k("[data-ex=wending] .ex-start"); meet("onverwachte wending",1)
            k("#nav [data-deel=praten]"); k("[data-tab=zinnen]")
            pg.evaluate("()=>document.querySelectorAll('.z-filter .sub-tab')[0].click()"); h=meet("per situatie",5)
            pg.evaluate("()=>document.querySelectorAll('.z-filter .sub-tab')[2].click()"); meet("per werkwoord",9)
            k("[data-tab=gesprek]"); pg.fill("#gIn",pg.evaluate("()=>REACT[0].es")); k(".wie-knop.partner"); pg.wait_for_timeout(200); pg.fill("#gIn",pg.evaluate("()=>REACT[1].es")); k(".wie-knop.partner"); meet("Gesprek",2)
            k("[data-tab=zinnen]"); k(".vast-knop"); check(pg.evaluate("()=>[...document.querySelectorAll('.vast-kaart')].every(b=>getComputedStyle(b).borderTopWidth!=='0px')"),w+": Ik loop vast blijft een lijst")
            c.close()
        b.close()
    check(not er,"geen fouten in de app",er[:3])
print("Alles geslaagd." if not fout else "%d fouten"%len(fout)); sys.exit(1 if fout else 0)
