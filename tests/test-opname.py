# Opnemen (Uitspraak) met een nep-microfoon, in alle apps:
# - opnemen, stoppen, de eigen opname is af te spelen, geen fouten;
# - een tik op een opnameknop start géén stil geluid of stille stem (dat verstoort op de iPhone de opname).
# Draaien vanuit de map versies, met de testserver aan: python3 bron-nieuwe-talen/tests/test-opname.py
from playwright.sync_api import sync_playwright
fout = 0
def check(n, ok, x=""):
    global fout
    print(("ok   " if ok else "FOUT ") + "opname: " + n + ("" if ok else " -> " + str(x)))
    if not ok: fout += 1
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome", args=["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"])
    for app in ["spaans", "duits", "frans", "engels", "nederlands"]:
        ctx = b.new_context(viewport={"width": 390, "height": 844}, permissions=["microphone"]); pg = ctx.new_page(); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.add_init_script("window.SP_TEST_UUR=12; window.__spreek=0; window.addEventListener('DOMContentLoaded',function(){ if(window.speechSynthesis){ var o=speechSynthesis.speak.bind(speechSynthesis); speechSynthesis.speak=function(u){window.__spreek++; return o(u)} } })")
        pg.goto(f"http://localhost:8812/{app}/index.html"); pg.wait_for_function("UIL.aanvlieg==='klaar'", timeout=25000)
        i = pg.evaluate("[...document.querySelectorAll('nav.bottomnav button')].findIndex(b=>/Pronunc|Uitspr|Ausspr|Prononc|Pronunciación/.test(b.textContent))")
        pg.evaluate(f"document.querySelectorAll('nav.bottomnav button')[{i}].dispatchEvent(new MouseEvent('click',{{bubbles:false}}))"); pg.wait_for_timeout(400)
        pg.evaluate("window.__spreek=0")
        pg.locator(".opname-knop").first.click(); pg.wait_for_timeout(1500)
        check(f"{app}: tik op Opnemen start geen stille stem", pg.evaluate("window.__spreek") == 0, pg.evaluate("window.__spreek"))
        check(f"{app}: opname loopt", pg.evaluate("[...document.querySelectorAll('#view button')].some(b=>b.textContent.includes('■') && !b.disabled)"))
        pg.locator("button", has_text="■").first.click(); pg.wait_for_timeout(1200)
        check(f"{app}: na Stop is de eigen opname af te spelen", pg.evaluate("[...document.querySelectorAll('#view button')].some(b=>b.textContent.includes('▶') && !b.disabled)"))
        check(f"{app}: geen fouten bij opnemen", not errs, errs)
        ctx.close()
    b.close()
print("Alles geslaagd." if not fout else f"{fout} controle(s) mislukt.")
