import json,sys
from playwright.sync_api import sync_playwright
K=["nl","en","de","fr","es"]; Z=[r.rstrip("\n").split("|") for r in open("/home/claude/werk/zinnen6.txt")]
APP={"es":("spanish","gg_"),"de":("german","spde_"),"fr":("french","spfr_"),"en":("english","spen_"),"nl":("dutch","spnl_")}
B="http://127.0.0.1:8870/"
def doe(map_,l,d):
    pre=map_+"/" if map_ else ""
    a,P=APP[d]
    with sync_playwright() as p:
        b=p.chromium.launch(channel="chrome",headless=True,args=["--disable-3d-apis"]); pg=b.new_page(viewport={"width":390,"height":844}); er=[]; pg.on("pageerror",lambda e:er.append(str(e)[:200]))
        pg.add_init_script("window.BERG_BASIS='%sspanish/vertaaltest/';localStorage.setItem('%sintroKlaar','true');localStorage.setItem('%slang','\"%s\"');localStorage.setItem('thuisMeldingGezien','1')"%(B,P,P,l))
        pg.goto(f"{B}{pre}{a}/index.html"); pg.wait_for_timeout(5000)
        pg.evaluate("()=>document.querySelector('.deel-btn[data-deel=naslag]').click()"); pg.wait_for_timeout(500)
        pg.evaluate("async([l,d])=>{BERG.zet(l,d);await BERG.download()}",[l,d]); out=[]
        for r in Z:
            pg.fill("#vtxt",r[K.index(l)]); pg.press("#vtxt","Enter"); pg.wait_for_timeout(150)
            # klaar = 1,2 s niets meer veranderd en geen bezig-melding
            pg.evaluate("""()=>new Promise(k=>{const o=document.getElementById('transOut');let v='',n=0,t=0;const i=setInterval(()=>{t++;const x=o.innerText;if(x===v&&!o.querySelector('.samen-bezig')&&o.querySelector('.es'))n++;else n=0;v=x;if(n>=8||t>130){clearInterval(i);k()}},150)})""")
            out.append(pg.evaluate("()=>{const o=document.getElementById('transOut');const bd=[...o.querySelectorAll('.bedoel .line-row')].map(x=>x.querySelector('.es').textContent).join(' // ');const e=[...o.querySelectorAll('.es')].filter(x=>!x.closest('.bedoel')).map(x=>x.textContent);return [e[0]||'',e.slice(1).join(' // '),bd]}"))
        b.close(); return out,er
P=[(l,d) for d in K for l in K if l!=d][int(sys.argv[1])::2]
for l,d in P:
    o,e1=doe("",l,d); n,e2=doe("nieuw",l,d); json.dump([o,n,e1,e2],open(f"/tmp/m20_{l}_{d}.json","w"),ensure_ascii=False); print(l,d,e1,e2,flush=True)
