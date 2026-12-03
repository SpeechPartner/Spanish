#!/usr/bin/env python3
"""Waarom mislukt een zin? Telt per opgeefplek in de zinsmodules hoe vaak een zin daar strandt.
De app zelf blijft ongewijzigd: de test laadt in de browser een gemerkte kopie van zin-in.js, nl-es.js,
es-nl.js en zin-out.js, waarin elke "return null" een code achterlaat (bestand:regel:functie) plus het woord
waar de parser op dat moment stond. Per mislukte zin telt de laatste opgeefplek in een hoofdfunctie
(parseEs/En/De/Fr, translateCore, ...): daar gaf de parser het op.
Gebruik (vanuit de bronmap): python3 tests/faalredenen.py ../ [--set a.json,b.json] [--rapport pad.md] [--ruw pad.json]"""
import sys, os, re, json, socket, subprocess, time, collections
from playwright.sync_api import sync_playwright

HIER = os.path.dirname(os.path.abspath(__file__))
args = [a for a in sys.argv[1:] if not a.startswith("--")]
ROOT = os.path.abspath(args[0] if args else "..")
SETS = (sys.argv[sys.argv.index("--set") + 1] if "--set" in sys.argv else "controleset3.json,controleset2.json,controleset.json").split(",")
RAPPORT = sys.argv[sys.argv.index("--rapport") + 1] if "--rapport" in sys.argv else None
RUW = sys.argv[sys.argv.index("--ruw") + 1] if "--ruw" in sys.argv else None
TARGET = {'spaans': 'es', 'duits': 'de', 'frans': 'fr', 'engels': 'en', 'nederlands': 'nl'}
PFX = {'spaans': 'gg_', 'duits': 'spde_', 'frans': 'spfr_', 'engels': 'spen_', 'nederlands': 'spnl_'}
TALEN = ['nl', 'en', 'de', 'fr', 'es']
BESTANDEN = ["zin-in.js", "nl-es.js", "es-nl.js", "zin-out.js"]
# Terugvalroutes en verdeelfuncties: die proberen het na de parser nog en zeggen niets over de oorzaak
RUIS = {"translate", "toEs", "toEsVol", "hoeLaatVia", "npFragment", "npFragmentVertaal", "matchConj", "leadConj",
        "weerVandaag", "nlHoudingPatroon", "denkLees", "impIn", "parseEnImp", "translateNa", "translateNaWeer", "terugval",
        "translateNLTerug", "translateNLTerugBasis", "vastEs", "vastNl", "esFragment", "nlFragment", "phrases1w", "erIsZin", "?"}
# Hoofdfuncties: hier geeft de parser echt op. De verdeelfuncties (translate) staan er bewust niet in.
HOOFD = {"parseEs", "parseEn", "parseDe", "parseFr", "parseEnImp", "fromEs", "translateCore",
         "buildQuestionOrClause", "sentence", "translateNL", "translateNa", "translateNLTerugBasisKern"}

def merk(bron, naam):
    uit, functie = [], "?"
    for nr, regel in enumerate(bron.split("\n"), 1):
        m = re.match(r"^  function (\w+)\s*\(", regel)
        if m: functie = m.group(1)
        code = "%s:%d:%s" % (naam, nr, functie)
        regel = re.sub(r"\breturn null\b", 'return __fz("%s", typeof T !== "undefined" ? T : null, typeof i !== "undefined" ? i : null)' % code, regel)
        regel = re.sub(r"\bcatch \((\w+)\) \{", lambda m: 'catch (%s) { __fz("%s:fout", null, null, %s);' % (m.group(1), code, m.group(1)), regel)
        uit.append(regel)
    return "\n".join(uit)

INIT = """window.__spoor = [];
window.__fz = function (code, T, i, fout) {
  var w = null; try { if (T && T.length !== undefined && typeof i === "number") w = String(T[i]); } catch (e) {}
  if (fout) w = "FOUT " + String(fout && fout.message || fout).slice(0, 80);
  if (window.__spoor.length < 5000) window.__spoor.push([code, w, typeof i === "number" ? i : -1]);
  return null;
};"""
JS = """(zinnen) => zinnen.map(z => {
  window.__spoor = [];
  const v = document.getElementById('vtxt'); v.value = z;
  document.getElementById('vbtn').click();
  const es = [...document.querySelectorAll('#transOut .es')].map(x => x.textContent.trim()).join(' ');
  return [es, window.__spoor];
})"""

def main():
    data = []
    for s in SETS: data += [(s, d) for d in json.load(open(os.path.join(HIER, s), encoding="utf8"))]
    gemerkt = {}
    s = socket.socket(); s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]; s.close()
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(port), '--bind', '127.0.0.1'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
    ruw = []
    try:
        with sync_playwright() as p:
            try: b = p.chromium.launch(channel='chrome', headless=True)
            except Exception: b = p.chromium.launch(headless=True)
            for app, doel in TARGET.items():
                ctx = b.new_context(viewport={'width': 430, 'height': 932})
                ctx.add_init_script(INIT)
                for naam in BESTANDEN:
                    pad = os.path.join(ROOT, app, "js", naam)
                    if not os.path.exists(pad): continue
                    key = (app, naam)
                    gemerkt[key] = merk(open(pad, encoding="utf8").read(), naam)
                    ctx.route("**/js/" + naam, (lambda k: (lambda r: r.fulfill(status=200, content_type="text/javascript", body=gemerkt[k])))(key))
                pg = ctx.new_page()
                pg.goto('http://127.0.0.1:%d/%s/index.html' % (port, app)); pg.wait_for_timeout(500)
                for bron in TALEN:
                    if bron == doel: continue
                    pg.evaluate("localStorage.setItem('%slang',JSON.stringify('%s'))" % (PFX[app], bron)); pg.reload(); pg.wait_for_timeout(700)
                    zinnen = [(sn, d, z) for sn, d in data for z in d[bron]]
                    uit = pg.evaluate(JS, [z for _, _, z in zinnen])
                    for (sn, d, z), (r, spoor) in zip(zinnen, uit):
                        if r: continue
                        fouten = [x for x in spoor if x[0].endswith(":fout") and x[1] and "FOUT" in x[1]]
                        echt = [x for x in spoor if x[0].split(":")[2] not in RUIS]
                        # de plek waar de parser het verst in de zin kwam (bij gelijke stand: de laatste)
                        verst = max((x[2] for x in echt), default=-1)
                        kandidaat = [x for x in echt if x[2] == verst and x[2] >= 0]
                        beslis = (fouten or kandidaat or echt or spoor or [["(geen opgeefplek: andere route)", None, -1]])[-1]
                        ruw.append({"app": app, "van": bron, "naar": doel, "id": d["id"], "in": z, "code": beslis[0], "woord": beslis[1], "pos": beslis[2] if len(beslis) > 2 else -1, "spoor": [x[0] + ("=" + x[1] if x[1] else "") for x in spoor[:80]]})
                ctx.close()
            b.close()
    finally:
        srv.terminate()
    # groepen: per bronzin (taal + zin) één groep; "alleen_nl" als de zin alleen naar het Nederlands mislukt
    GROEPEN = json.load(open(os.path.join(HIER, "faalgroepen.json"), encoding="utf8"))
    perzin = collections.defaultdict(list)
    for x in ruw: perzin[(x["van"], x["in"])].append(x)
    for (v, z), xs in perzin.items():
        for g in GROEPEN:
            if g.get("alleen_nl"):
                if all(x["naar"] == "nl" for x in xs): break
            elif re.search(g["patroon"], z, re.I): break
        for x in xs: x["groep"] = g["groep"]
    if RUW: json.dump(ruw, open(RUW, "w"), ensure_ascii=False, indent=1)
    per = collections.defaultdict(list)
    for x in ruw: per[x["code"]].append(x)
    perf = collections.Counter(x["code"].split(":")[0] + ":" + x["code"].split(":")[2] for x in ruw)
    pg = collections.defaultdict(lambda: [0, set()])
    for x in ruw: pg[x["groep"]][0] += 1; pg[x["groep"]][1].add((x["van"], x["in"]))
    regels = ["# Waarom zinnen mislukken", "", "%d mislukte vertalingen uit %s." % (len(ruw), ", ".join(SETS)), "",
              "## Per groep", "", "| Groep | Mislukte vertalingen | Bronzinnen | Voorbeelden |", "| --- | --- | --- | --- |"]
    for gnaam, (n, zs) in sorted(pg.items(), key=lambda kv: -kv[1][0]):
        regels.append("| %s | %d | %d | %s |" % (gnaam, n, len(zs), "; ".join("%s: %s" % vz for vz in sorted(zs)[:3])))
    regels += ["", "## Per opgeefplek", "",
              "| Opgeefplek | Keer | Bronzinnen | Voorbeelden (woord waar de parser stond) |", "| --- | --- | --- | --- |"]
    for code, xs in sorted(per.items(), key=lambda kv: -len(kv[1])):
        zinnen = sorted({(x["van"], x["in"]) for x in xs})
        vb = "; ".join("%s: %s%s" % (v, z, " [%s]" % x_w if x_w else "") for (v, z), x_w in
                       [((v, z), next((x["woord"] for x in xs if x["in"] == z and x["woord"]), None)) for v, z in zinnen[:3]])
        regels.append("| `%s` | %d | %d | %s |" % (code, len(xs), len(zinnen), vb.replace("|", "/")))
    regels += ["", "## Per functie", "", "| Functie | Keer |", "| --- | --- |"] + ["| `%s` | %d |" % kv for kv in perf.most_common()]
    tekst = "\n".join(regels)
    if RAPPORT: open(RAPPORT, "w", encoding="utf8").write(tekst + "\n")
    print("\n".join(regels[:40]))

main()
