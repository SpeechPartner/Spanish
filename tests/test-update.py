# Update van 6.10 naar de nieuwe versie met bewaarde gegevens. --disable-3d-apis is nodig: zonder grafische kaart houdt de 3D-ara de testbrowser bezet.
# echte situatie: 6.10 geïnstalleerd, browser dicht, 7.0 online, browser opnieuw open
import subprocess,shutil,os,http.server,threading,functools
from playwright.sync_api import sync_playwright
R='/tmp/upd'; B={"spanish":("20b3e41","gg_"),"german":("a70af3e","spde_"),"french":("d79df66","spfr_"),"english":("f529625","spen_"),"dutch":("8ae1f18","spnl_")}
shutil.rmtree(R,ignore_errors=True); os.makedirs(R)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
class S(http.server.ThreadingHTTPServer): request_queue_size=128
srv=S(("127.0.0.1",8899),functools.partial(H,directory=R)); threading.Thread(target=srv.serve_forever,daemon=True).start()
Q="async()=>{const r=await navigator.serviceWorker.getRegistration();return [(await caches.keys()).filter(k=>/-v\\d+\\.\\d/.test(k)),typeof KERNWOORD]}"
with sync_playwright() as p:
    for a,(c,s) in B.items():
        prof=f"/tmp/prof_{a}"; shutil.rmtree(prof,ignore_errors=True)
        os.makedirs(f"{R}/{a}"); subprocess.run(f"git -C /home/claude/{a} archive {c} index.html js css img icons sw.js manifest.webmanifest privacy.html webshop.html | tar xf - -C {R}/{a}",shell=True,check=True)
        def start():
            x=p.chromium.launch_persistent_context(prof,channel="chrome",headless=True,args=["--disable-3d-apis"],viewport={"width":390,"height":844}); pg=x.pages[0]; return x,pg
        x,pg=start(); pg.goto(f"http://127.0.0.1:8899/{a}/index.html"); pg.wait_for_timeout(15000)
        pg.evaluate("s=>{localStorage.setItem(s+'introKlaar','true');localStorage.setItem(s+'mijnTest','1')}",s); print(a,"voor",pg.evaluate(Q)); x.close()
        subprocess.run(f"cp -r /home/claude/nieuw/{a}/. {R}/{a}/",shell=True,check=True)
        x,pg=start(); er=[]; pg.on("pageerror",lambda e:er.append(str(e)[:150])); pg.goto(f"http://127.0.0.1:8899/{a}/index.html")
        for t in range(6):
            pg.wait_for_timeout(5000)
            try: r=pg.evaluate(Q)
            except Exception as e: r=str(e)[:60]
            if r[1]=="object": break
        print(a,"na",(t+1)*5,"s",r,"gegevens:",pg.evaluate("s=>[localStorage.getItem(s+'introKlaar'),localStorage.getItem(s+'mijnTest')]",s),er); x.close()
