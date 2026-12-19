# Versie 6.8: toon op de iPhone-route (Whisper), met een nep-microfoon (wav) en een nep-Whisper die een zin zonder
# vraagwoord teruggeeft. Stijgende toon wordt een vraag, dalende toon een mededeling. In de Spaanse en de Duitse app.
# Gebruik: python3 tests/test-zinsoort-iphone.py [basisadres]   (eerst tests/test-zinsoort-apps.py of de wav's maken)
import sys, os, re
BASIS = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8870/"
LIVE = "github.io" in BASIS
from playwright.sync_api import sync_playwright
fout = 0
def check(n, ok, x=""):
    global fout
    print(("ok   " if ok else "FOUT ") + "iphone-toon: " + n + ("" if ok else " -> " + str(x)))
    if not ok: fout += 1
IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Mobile/15E148 Safari/604.1"
WORKER = """self.onmessage = function (e) { var d = e.data;
  if (d.type === 'load') postMessage({ type: 'ready' });
  else if (d.type === 'run') postMessage({ type: 'result', id: d.id, text: d.audio.length > 8000 ? self.__zin : '' }); };"""
VOLG_ = """(function () {
  window.__log = []; window.__gum = 0; var eerstDicht = %s;
  var AC = window.AudioContext;
  window.AudioContext = function () { window.__log.push('ac'); return new AC(); };
  window.webkitAudioContext = undefined;
  var g = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
  navigator.mediaDevices.getUserMedia = function (c) { window.__gum++; var n = window.__gum;
    return g(c).then(function (s) { if (eerstDicht && n === 1) s.getAudioTracks()[0].stop(); window.__log.push(n === 1 && eerstDicht ? 'mic-dicht' : 'mic'); return s; }); };
})();"""
APPS = {"spanish": ("Spanish", "gg_", "tienes un gato", r"¿Tienes un gato\?", r"(?<!¿)Tienes un gato\."),
        "german": ("German", "spde_", "du hast eine katze", r"Du hast eine katze\?", r"Du hast eine katze\.")}
with sync_playwright() as p:
    px = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")
    for app, (mapnaam, pfx, zin, vraag, punt) in APPS.items():
        for wav, verwacht, naam in (("/tmp/vraag.wav", vraag, "stijgend"), ("/tmp/mededeling.wav", punt, "dalend")):
            b = p.chromium.launch(channel="chrome", headless=True, proxy={"server": px, "bypass": "localhost,127.0.0.1"} if (px and LIVE) else None,
                                  args=["--ignore-certificate-errors", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--use-file-for-fake-audio-capture=" + wav])
            ctx = b.new_context(viewport={"width": 390, "height": 844}, permissions=["microphone"], user_agent=IPHONE)
            ctx.route("**/js/whisper-worker.js", lambda r, *_, z=zin: r.fulfill(status=200, content_type="text/javascript", body="self.__zin = %r;" % z + WORKER))
            pg = ctx.new_page(); errs = []
            pg.on("pageerror", lambda e: errs.append(str(e)))
            pg.add_init_script("window.SP_TEST_UUR=12; try { localStorage.setItem('%sintroKlaar','true'); localStorage.setItem('%slang', JSON.stringify('nl')); localStorage.setItem('%stoegevoegd', JSON.stringify('9.9')); localStorage.setItem('%sfirstVisit','false'); localStorage.setItem('thuisMeldingGezien','1'); } catch (e) {}" % (pfx, pfx, pfx, pfx))
            pg.goto(BASIS + (mapnaam if LIVE else app) + "/index.html"); pg.wait_for_timeout(5000)
            pg.evaluate("document.getElementById('mbtn').click()"); pg.wait_for_timeout(800)
            snel = pg.locator("button", has_text="40 MB")
            if snel.count(): snel.first.click(); pg.wait_for_timeout(1500)
            pg.evaluate("document.getElementById('mbtn').click()"); pg.wait_for_timeout(2600)
            pg.evaluate("document.getElementById('mbtn').click()"); pg.wait_for_timeout(3000)
            tekst = pg.evaluate("document.body.innerText")
            check(f"{app}, {naam}: {verwacht}", re.search(verwacht, tekst), [l for l in tekst.split("\n") if re.search("gato|katze|Spraak|spraak|Whisper|fout", l, re.I)][:6])
            check(f"{app}, {naam}: geen fouten", not errs, errs)
            b.close()
print("Alles geslaagd." if not fout else f"{fout} controle(s) mislukt.")
