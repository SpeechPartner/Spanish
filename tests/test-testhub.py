"""Testhub (hubtest/): opent de vijf testversies, los van de live hub en apps. Gebruik: python3 test-testhub.py <adres van de site>"""
import sys
from playwright.sync_api import sync_playwright
B=sys.argv[1].rstrip("/"); H=B+"/Spanish/hubtest/"; fout=[]
def check(ok,w,i=""):
    print(("  ok  " if ok else "  FOUT ")+w+("" if ok else "  ("+str(i)[:400]+")")); fout.append(w) if not ok else 0
PF=dict(es="ti_",de="tispde_",fr="tispfr_",en="tispen_",nl="tispnl_"); MAP=dict(es="Spanish",de="German",fr="French",en="English",nl="Dutch")
with sync_playwright() as p:
    for naam,b in (("iPhone",p.webkit.launch(headless=True)),("computer",p.chromium.launch(channel="chrome",headless=True,args=["--disable-3d-apis","--ignore-certificate-errors"]))):
        print(naam); c=b.new_context(viewport={"width":390,"height":844},locale="nl-NL",ignore_https_errors=True); pg=c.new_page(); er=[]; pg.on("pageerror",lambda e:er.append(str(e)))
        pg.goto(H); pg.evaluate("()=>{localStorage.setItem('gg_lang','\"fr\"');localStorage.setItem('sphub','{\"eigen\":\"de\"}')}"); pg.reload(); pg.wait_for_selector("#intro .intro-kaart"); check("Welkom" in pg.inner_text("#intro"),"begint met de introductie, los van de live hub")
        pg.click(".intro-over"); check("TEST" in pg.inner_text(".hub-test") and pg.locator("#logos .logo").count()==5 and pg.evaluate("()=>document.documentElement.scrollWidth<=innerWidth"),"duidelijk als test te herkennen, vijf talen"); pg.screenshot(path="/tmp/hub_%s.png"%naam)
        for t in ("es","de","fr","en","nl"):
            if t=="nl": pg.select_option("#eigenTaal","en")
            pg.click("#logos .logo[data-taal=%s]"%t); pg.wait_for_url("**/%s/testindeling/**"%MAP[t],timeout=60000); pg.wait_for_function("()=>!document.getElementById('spSplash')&&!!window.SP_HH",timeout=90000)
            check(pg.evaluate("k=>localStorage.getItem(k)",PF[t]+"lang")==('"en"' if t=="nl" else '"nl"'),t+": opent de testversie met je eigen taal"); check(pg.locator(".reinstall-note:not(.thuis-note)").count()==0,t+": geen vraag om de app zelf opnieuw te installeren"); pg.goto(H); pg.wait_for_selector("#logos .logo")
        check(pg.evaluate("()=>[localStorage.getItem('gg_lang'),localStorage.getItem('sphub'),localStorage.getItem('spde_lang')]")==['"fr"','{"eigen":"de"}',None],"de gegevens van de live apps en de live hub zijn niet aangeraakt")
        # terug uit de app
        pg.evaluate("()=>localStorage.setItem('ti_introKlaar','true')"); pg.select_option("#eigenTaal","nl"); pg.click("#logos .logo[data-taal=es]"); pg.wait_for_url("**/testindeling/**"); pg.wait_for_function("()=>!document.getElementById('spSplash')&&!!window.SP_HH",timeout=90000)
        pg.evaluate("()=>{SP_HH.S().tab='info';SP_HH.render();document.querySelector('.info-alletalen').click()}"); pg.wait_for_url("**/hubtest/**"); check(True,"Alle talen in de testapp gaat terug naar de testhub")
        if naam=="computer":
            pg.wait_for_timeout(1500); c.set_offline(True); pg.reload(); check(pg.locator("#logos .logo").count()==5,"de testhub opent ook zonder internet"); c.set_offline(False)
        check(not er,"geen fouten",er[:3]); b.close()
print("Alles geslaagd." if not fout else "%d fouten"%len(fout)); sys.exit(1 if fout else 0)
