"""Draait tests/test-indeling.py (de indeling van 6.0) op de echte apps in plaats van de testversie.
De Nederlandse app slaat hij over: de test leest de Nederlandse interface, en in die app kan Nederlands geen eigen taal zijn.
Gebruik: python3 tests/test-indeling-alle.py <basisadres> [apps]   bijvoorbeeld http://127.0.0.1:8870 spanish,german"""
import os, sys, subprocess, tempfile
BASIS = (sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8870").rstrip("/")
LIVE = "github.io" in BASIS
APPS = {  # map: (opslag, code, naam in het Nederlands, zoekwoord)
    "spanish": ("gg_", "ES", "Spaans", "gracias"),
    "german": ("spde_", "DE", "Duits", "danke"),
    "french": ("spfr_", "FR", "Frans", "merci"),
    "english": ("spen_", "EN", "Engels", "thank"),
}
kies = sys.argv[2].split(",") if len(sys.argv) > 2 else list(APPS)
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "test-indeling.py"), encoding="utf8").read()
fout = 0
for app in kies:
    pfx, code, naam, woord = APPS[app]
    t = (src.replace("gg_", "zz_").replace("'ti_", "'" + pfx).replace("indexOf('ES')", "indexOf('" + code + "')").replace("/Spaans/", "/" + naam + "/")
            .replace('"gracias"', '"' + woord + '"').replace("'gracias'", "'" + woord + "'"))
    with tempfile.NamedTemporaryFile("w", suffix=".py", delete=False, encoding="utf8") as f: f.write(t)
    url = "%s/%s/index.html" % (BASIS, app.capitalize() if LIVE else app)
    print("==", app, url, flush=True)
    r = subprocess.run([sys.executable, f.name, url], capture_output=True, text=True)
    os.unlink(f.name)
    regels = [x for x in r.stdout.splitlines() if "FOUT" in x]
    print("  %s: %d ok, %d fout" % (app, r.stdout.count("  ok  "), len(regels)))
    for x in regels: print(" ", x)
    if r.returncode: fout += 1; print(r.stderr[-600:])
print("Alles geslaagd." if not fout else "%d app(s) met fouten." % fout)
sys.exit(1 if fout else 0)
