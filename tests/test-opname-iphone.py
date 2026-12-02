# Opnemen op de iPhone-route (Whisper) met een nep-microfoon en een nep-Whisper:
# - de microfoon gaat aan vóór de audio-motor wordt gemaakt;
# - de opname levert geluid op en de herkende zin verschijnt in het gesprek;
# - komt de microfoon al dicht terug (zoals op een iPhone na "Failed to start the audio device"),
#   dan begint de app één keer opnieuw met een verse microfoon en lukt de opname alsnog.
# Draaien vanuit de map versies, met de testserver aan: python3 bron-nieuwe-talen/tests/test-opname-iphone.py
from playwright.sync_api import sync_playwright
fout = 0
def check(n, ok, x=""):
    global fout
    print(("ok   " if ok else "FOUT ") + "iphone-opname: " + n + ("" if ok else " -> " + str(x)))
    if not ok: fout += 1
IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Mobile/15E148 Safari/604.1"
WORKER = """self.onmessage = function (e) { var d = e.data;
  if (d.type === 'load') postMessage({ type: 'ready' });
  else if (d.type === 'run') postMessage({ type: 'result', id: d.id, text: d.audio.length > 8000 ? 'Buenos días' : '' }); };"""
VOLG = """(function () {
  window.__log = []; window.__gum = 0; var eerstDicht = %s;
  var AC = window.AudioContext;
  window.AudioContext = function () { window.__log.push('ac'); return new AC(); };
  window.webkitAudioContext = undefined;
  var g = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
  navigator.mediaDevices.getUserMedia = function (c) { window.__gum++; var n = window.__gum;
    return g(c).then(function (s) { if (eerstDicht && n === 1) s.getAudioTracks()[0].stop(); window.__log.push(n === 1 && eerstDicht ? 'mic-dicht' : 'mic'); return s; }); };
})();"""
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome", args=["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"])
    for app in ["spaans", "nederlands"]:
        for dicht in (False, True):
            naam = f"{app}{' (eerste microfoon dicht)' if dicht else ''}"
            ctx = b.new_context(viewport={"width": 390, "height": 844}, permissions=["microphone"], user_agent=IPHONE)
            ctx.route("**/js/whisper-worker.js", lambda r: r.fulfill(status=200, content_type="text/javascript", body=WORKER))
            pg = ctx.new_page(); errs = []
            pg.on("pageerror", lambda e: errs.append(str(e)))
            pg.add_init_script("window.SP_TEST_UUR=12;" + VOLG % ("true" if dicht else "false"))
            pg.goto(f"http://localhost:8812/{app}/index.html"); pg.wait_for_function("UIL.aanvlieg==='klaar'", timeout=25000)
            pg.evaluate("document.getElementById('mbtn').click()"); pg.wait_for_timeout(500)
            snel = pg.locator("button", has_text="40 MB")
            if snel.count(): snel.first.click(); pg.wait_for_timeout(800)
            pg.evaluate("document.getElementById('mbtn').click()"); pg.wait_for_timeout(2500)
            log = pg.evaluate("window.__log")
            check(f"{naam}: microfoon vóór audio-motor", log[:1] in (["mic"], ["mic-dicht"]) and "ac" in log, log)
            if dicht: check(f"{naam}: verse microfoon na een dichte", pg.evaluate("window.__gum") == 2 and log.index("mic") < len(log), log)
            pg.evaluate("document.getElementById('mbtn').click()"); pg.wait_for_timeout(2500)
            tekst = pg.evaluate("document.getElementById('view').innerText")
            check(f"{naam}: herkende zin verschijnt in het gesprek", "buenos d" in tekst.lower(), tekst[-300:])
            check(f"{naam}: geen melding 'Geen spraak gehoord'", "Geen spraak" not in tekst and "No speech" not in tekst and "Keine Sprache" not in tekst, tekst[-200:])
            check(f"{naam}: geen fouten", not errs, errs)
            ctx.close()
    b.close()
print("Alles geslaagd." if not fout else f"{fout} controle(s) mislukt.")
