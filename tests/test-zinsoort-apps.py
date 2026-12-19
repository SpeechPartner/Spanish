"""Browsertest versie 6.8 in alle vijf apps: leestekens bij wat de microfoon hoort (zinsoort.js), via de microfoonknop.
Chromium met een nep-microfoon (wav met stijgende of dalende toon) en een nagebootste spraakherkenning die een zin
zonder vraagwoord in de taal van de app "hoort".
- Android, stijgende toon: de zin wordt een vraag (Spaans met ¿).
- Android, dalende toon: de zin eindigt op een punt.
- Computer (geen Android), stijgende toon: geen toonmeting, dus een punt.
- Geen fouten in de console.
Gebruik: python3 tests/test-zinsoort-apps.py [basisadres] [apps]   (live: https://speechpartner.github.io/)
Maakt zelf /tmp/vraag.wav en /tmp/mededeling.wav (numpy)."""
import os, re, sys, wave
import numpy as np
from playwright.sync_api import sync_playwright

BASIS = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8870/"
LIVE = "github.io" in BASIS
APPS = {  # map (live), opslag, gebruikerstaal, gehoorde zin (taal van de app), verwachte vraag, verwachte mededeling
    "spanish": ("Spanish", "gg_", "nl", "tienes un gato", r"¿Tienes un gato\?", r"(?<!¿)Tienes un gato\."),
    "german": ("German", "spde_", "nl", "du hast eine katze", r"Du hast eine katze\?", r"Du hast eine katze\."),
    "french": ("French", "spfr_", "nl", "tu as un chat", r"Tu as un chat \?", r"Tu as un chat\."),
    "english": ("English", "spen_", "nl", "you have a cat", r"You have a cat\?", r"You have a cat\."),
    "dutch": ("Dutch", "spnl_", "en", "je hebt een kat", r"Je hebt een kat\?", r"Je hebt een kat\."),
}
kies = sys.argv[2].split(",") if len(sys.argv) > 2 else list(APPS)
ANDROID = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36"
PC = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"

def maak_wav():
    sr = 16000
    def glide(f1, f2):
        f = np.concatenate([np.full(sr, f1), np.linspace(f1, f2, int(0.4 * sr))])
        ph = np.cumsum(2 * np.pi * f / sr); v = sum(np.sin(h * ph) / h for h in range(1, 7))
        n = np.arange(len(v)); return 0.25 * v * np.minimum(1, np.minimum(n / 800, (len(v) - n) / 800))
    for naam, (a, b) in {"vraag": (130, 185), "mededeling": (150, 110)}.items():
        x = np.concatenate([np.zeros(int(0.3 * sr)), glide(a, b), np.zeros(int(1.6 * sr))])
        with wave.open("/tmp/%s.wav" % naam, "w") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((x * 32767).astype("<i2").tobytes())

NEP = """
class NepSR { constructor() { this.lang = ''; } start() { const me = this; setTimeout(() => {
    me.onresult && me.onresult({ resultIndex: 0, results: [Object.assign([{ transcript: %r }], { isFinal: true })] });
    setTimeout(() => { me.onend && me.onend(); }, 50); }, 2800); }
  stop() { this.onend && this.onend(); } abort() {} }
window.webkitSpeechRecognition = NepSR; window.SpeechRecognition = NepSR;
window.SP_TEST_UUR = 12;
try { localStorage.setItem('%sintroKlaar','true'); localStorage.setItem('%slang', JSON.stringify(%r)); localStorage.setItem('%stoegevoegd', JSON.stringify('9.9')); localStorage.setItem('%sfirstVisit','false'); } catch (e) {}
"""
fouten = []
def check(ok, wat, info=""):
    print(("  ok  " if ok else "  FOUT ") + wat + ("" if ok else "  (" + str(info)[:300] + ")"))
    if not ok: fouten.append(wat)

def ronde(p, app, wav, ua):
    mapnaam, pfx, gt, zin = APPS[app][:4]
    px = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")
    b = p.chromium.launch(channel="chrome", headless=True, proxy={"server": px, "bypass": "localhost,127.0.0.1"} if (px and LIVE) else None,
                          args=["--ignore-certificate-errors", "--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", "--use-file-for-fake-audio-capture=" + wav])
    ctx = b.new_context(user_agent=ua, viewport={"width": 390, "height": 844}); ctx.grant_permissions(["microphone"])
    pg = ctx.new_page(); pe = []
    pg.on("pageerror", lambda e: pe.append(str(e)))
    pg.on("console", lambda m: pe.append(m.text) if m.type == "error" and "favicon" not in m.text and "Failed to load resource" not in m.text else None)
    pg.add_init_script(NEP % (zin, pfx, pfx, gt, pfx, pfx))
    pg.goto(BASIS + (mapnaam if LIVE else app) + "/index.html?x=" + str(os.getpid())); pg.wait_for_timeout(5000)
    pg.evaluate("() => { const b = document.getElementById('mbtn'); b && b.click(); }"); pg.wait_for_timeout(4200)
    pg.evaluate("() => { const b = document.getElementById('mbtn'); b && b.click(); }"); pg.wait_for_timeout(1500)
    tekst = pg.evaluate("() => document.body.innerText"); b.close()
    return tekst, pe

maak_wav()
with sync_playwright() as p:
    for app in kies:
        vraag, punt = APPS[app][4], APPS[app][5]
        print("==", app)
        t, pe = ronde(p, app, "/tmp/vraag.wav", ANDROID)
        check(re.search(vraag, t), "Android, stijgende toon: vraag", t[-300:]); check(not pe, "geen fouten", pe[:2])
        t, pe = ronde(p, app, "/tmp/mededeling.wav", ANDROID)
        check(re.search(punt, t) and not re.search(vraag, t), "Android, dalende toon: mededeling", t[-300:])
        t, pe = ronde(p, app, "/tmp/vraag.wav", PC)
        check(re.search(punt, t) and not re.search(vraag, t), "computer: geen toonmeting, dus een punt", t[-300:]); check(not pe, "geen fouten (computer)", pe[:2])
print("\nAlles geslaagd." if not fouten else "\n%d fout(en): %s" % (len(fouten), fouten))
sys.exit(1 if fouten else 0)
