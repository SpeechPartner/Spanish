"""Browsertest testversie 18: toon op Android (eigen opname naast de herkenning van de browser).
Chromium met een nep-microfoon (wav met stijgende of dalende toon) en een nagebootste spraakherkenning.
- Stijgende toon: "tienes un perro" wordt "¿Tienes un perro?"; dalende toon: "Tienes un perro."
- Geeft de herkenning "audio-capture" (microfoon bezet), dan stopt de eigen opname, onthoudt de app dat (toonUit)
  en gaat de herkenning gewoon door.
Gebruik: python3 tests/test-zinsoort-android.py [adres testindeling/index.html]"""
import sys
from playwright.sync_api import sync_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8870/testindeling/index.html"
UA = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36"
NEP = """
window.__fout = %s;
class NepSR { constructor() { this.lang = ''; } start() { const me = this; setTimeout(() => {
    if (window.__fout && !window.__foutGedaan) { window.__foutGedaan = true; me.onerror && me.onerror({ error: 'audio-capture' }); me.onend && me.onend(); return; }
    me.onresult && me.onresult({ resultIndex: 0, results: [Object.assign([{ transcript: 'tienes un perro' }], { isFinal: true })] });
    setTimeout(() => { me.onend && me.onend(); }, 50); }, 2800); }
  stop() { this.onend && this.onend(); } abort() {} }
window.webkitSpeechRecognition = NepSR; window.SpeechRecognition = NepSR;
localStorage.setItem('ti_introKlaar','true'); localStorage.setItem('ti_lang', JSON.stringify('nl')); localStorage.setItem('ti_toegevoegd', JSON.stringify('9.9'));
"""
fouten = []
def check(ok, wat, info=""):
    print(("  ok  " if ok else "  FOUT ") + wat + ("" if ok else "  (" + str(info)[:300] + ")"))
    if not ok: fouten.append(wat)
def ronde(p, wav, fout=False):
    b = p.chromium.launch(args=["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", "--use-file-for-fake-audio-capture=" + wav])
    ctx = b.new_context(user_agent=UA, viewport={"width": 390, "height": 844}); ctx.grant_permissions(["microphone"])
    pg = ctx.new_page(); pe = []; pg.on("pageerror", lambda e: pe.append(str(e)))
    pg.add_init_script(NEP % ("true" if fout else "false"))
    pg.goto(URL); pg.wait_for_function("!!(window.SP_TI && window.ZINSOORT)", timeout=90000)
    pg.evaluate("() => { document.getElementById('mbtn').click(); }")
    pg.wait_for_timeout(7000 if fout else 4200)
    pg.evaluate("() => { document.getElementById('mbtn').click(); }"); pg.wait_for_timeout(1500)
    r = pg.evaluate("() => { const c = SP_TI.S().convo; return [c.length ? c[c.length - 1].es : null, localStorage.getItem('ti_toonUit')]; }")
    b.close(); return r, pe
with sync_playwright() as p:
    (z, uit), pe = ronde(p, "/tmp/vraag.wav")
    check(z == "¿Tienes un perro?", "stijgende toon op Android: vraag", z); check(not pe, "geen fouten", pe[:2])
    (z, uit), pe = ronde(p, "/tmp/mededeling.wav")
    check(z == "Tienes un perro.", "dalende toon op Android: mededeling", z)
    (z, uit), pe = ronde(p, "/tmp/vraag.wav", True)
    check(z is not None and uit == "true", "microfoon bezet: eigen opname uit (toonUit) en de herkenning gaat door", [z, uit])
print("\nAlles geslaagd." if not fouten else "\n%d fout(en): %s" % (len(fouten), fouten))
sys.exit(1 if fouten else 0)
