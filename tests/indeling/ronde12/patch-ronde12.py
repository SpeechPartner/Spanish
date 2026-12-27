#!/usr/bin/env python3
# Ronde 12: minder geheugen op de iPhone, gesprek terug na een herstart, niet verversen tijdens gebruik (27-12-2026)
import sys,os,json,re
D=sys.argv[1]; H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H); from teksten import *
F={k:os.path.join(D,v) for k,v in dict(A="js/app.js",B="js/berg.js",R="js/ara3d.js",X="index.html",N="js/i18n.js",P="privacy.html").items()}
T={k:open(p,encoding="utf8").read() for k,p in F.items()}
if "function merkSchrijf(" in T["A"]: sys.exit("patch-ronde12: al gedaan")
def v(k,a,b,n=1):
    c=T[k].count(a)
    if c!=n: sys.exit("patch-ronde12: %s: %d keer (verwacht %s): %r"%(F[k],c,n,a[:110]))
    T[k]=T[k].replace(a,b)
mm=lambda x:"m("+", ".join(json.dumps(y,ensure_ascii=False) for y in x[:4])+")"
v("A",'  function whSetStatus(text) {\n',open(H+"/app-ronde12.js",encoding="utf8").read()+'  function whSetStatus(text) {\n')
v("A",'    if (WH_LOG.length > 40) WH_LOG.shift();\n','    if (WH_LOG.length > 40) WH_LOG.shift();\n    if (MERK && Object.keys(MERK).length) merkSchrijf();\n')
v("A",'" | ready: " + WH.ready + "\\n" +','" | ready: " + WH.ready + " | zuinig: " + ZUINIG + "\\n" +')
# laden
v("A",'    S.whLoading = true;\n    whLog("model laden: " + model);\n','    S.whLoading = true;\n    if (window.BERG && BERG.loslaten) BERG.loslaten();\n    merk("laden", true);\n    try { if (isIOS() && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {}); } catch (e) {}\n    whLog("model laden: " + model);\n')
v("A",'      WH.ready = true; S.whLoading = false; whSetStatus("");\n','      WH.ready = true; S.whLoading = false; whSetStatus("");\n      merk("laden", false); setTimeout(whBewaard, 400);\n')
v("A",'      WH.pending = null; WH.ready = false; S.whLoading = false; whSetStatus("");\n','      WH.pending = null; WH.ready = false; S.whLoading = false; whSetStatus("");\n      merk("laden", false);\n')
v("A",'store.get("whModel", null) && !WH.ready && !WH.pending) whLoadWithNote();','store.get("whModel", null) && !WH.ready && !WH.pending && !ZUINIG) whLoadWithNote();',2)
# opnemen
v("A",'    WH.opnieuw = false; WH.pcm = [];\n','    WH.opnieuw = false; WH.pcm = [];\n    if (window.BERG && BERG.loslaten) BERG.loslaten();\n    merk("opname", true);\n')
v("A",'      WH.starting = false;\n      whLog("microfoon FOUT: "','      WH.starting = false;\n      merk("opname", false);\n      whLog("microfoon FOUT: "')
v("A",'        S.whRapport = true;\n        naarMic(); return null;\n','        S.whRapport = true; merk("opname", false);\n        naarMic(); return null;\n')
v("A",'        S.note = "";\n        // Whisper zet stilte','        S.note = ""; merk("opname", false);\n        // Whisper zet stilte')
v("A",'      whLog("verwerken FOUT: " + (e && e.message));\n','      whLog("verwerken FOUT: " + (e && e.message)); merk("opname", false);\n')
# natuurlijke stem niet laden in de zuinige stand
v("A",'PiperTTS.setAllowed(!!store.get("piperOk", false));\n','PiperTTS.setAllowed(!ZUINIG && !!store.get("piperOk", false));\n    zuinigInstelling();\n')
v("A",'    if (store.get("piperOk", false)) piperDownload();','    if (store.get("piperOk", false) && !ZUINIG) piperDownload();')
# na een herstart
v("A",'document.addEventListener("DOMContentLoaded", setup);\n  else setup();\n','document.addEventListener("DOMContentLoaded", function () { setup(); merkHerstel(); });\n  else { setup(); merkHerstel(); }\n')
# niet verversen terwijl iemand bezig is
v("A",'      window.location.reload();\n    });\n','''      (function ververs() {
        if (S.listening || S.whLoading || Object.keys(MERK).length || S.convo.length || (S.tolk && S.tolk.length) || S.ex || S.tab === "gesprek") { setTimeout(ververs, 5000); return; }
        window.location.reload();
      })();
    });
''')
# vertaler opruimen
v("B",'    bezig[k] = (async function () {\n','    if (root.SP_GEHEUGEN) root.SP_GEHEUGEN.voor();\n    bezig[k] = (async function () {\n')
v("B",'    bezig[k].then(function () { delete bezig[k]; }, function () { delete bezig[k]; });\n','    bezig[k].then(function () { klaarMet(k); }, function () { klaarMet(k); });\n')
v("B",'  var bezig = {};\n  function vertaal(','''  var bezig = {}, wegNa = null, losWens = false;
  function klaarMet(k) {
    delete bezig[k]; if (Object.keys(bezig).length) return;
    var g = root.SP_GEHEUGEN; if (g) g.na();
    clearTimeout(wegNa);
    if (losWens) loslaten(); else if (g && g.iphone()) wegNa = setTimeout(loslaten, root.SP_ZUINIG ? 500 : 5000);
  }
  // De vertaler uit het werkgeheugen halen; bij de volgende zin laadt hij opnieuw uit de opslag van het toestel
  function loslaten() {
    if (root.SP_GEHEUGEN && !root.SP_GEHEUGEN.iphone()) return;
    clearTimeout(wegNa);
    if (Object.keys(bezig).length) { losWens = true; return; }
    losWens = false; var oud = vertaler; vertaler = null;
    if (oud) try { var p = oud.delete(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
  }
  function vertaal(''')
v("B",'    vertaal: vertaal, bekend: bekend,','    vertaal: vertaal, loslaten: loslaten, geladen: function () { return !!vertaler; }, bekend: bekend,')
v("R",'try{e=d0(t)}catch(n){e=!1}','try{e=!window.SP_ZUINIG&&d0(t)}catch(n){e=!1}')
a='      <p id="piperStatus" class="note" role="status" aria-live="polite" hidden></p>\n    </div>\n'
v("X",a,a+'    <div class="setrow" id="zuinigRij" hidden>\n      <label class="grow chk"><input id="zuinigOk" type="checkbox"> <span data-i18n="%s">%s</span></label>\n      <p id="zuinigNote" class="note" role="status" hidden></p>\n    </div>\n'%(LABEL[0],LABEL[0]))
a='  "Natuurlijke stem downloaden…": m('; v("N",a,"  %s: %s,\n"%(json.dumps(LABEL[0],ensure_ascii=False),mm(LABEL))+a)
a="que tu télécharges une fois, avec ton accord.\")"; v("A",a,a+",\n          "+mm(HULP))
q=re.findall(r'<p>[^<]*(?:Wis gesprek|Clear conversation|Gespräch löschen|Gespräch leeren|Effacer la conversation)[^<]*</p>',T["P"])
if len(q)!=4: sys.exit("patch-ronde12: privacy %d %r"%(len(q),[x[:80] for x in q]))
for x,y in zip(q,PRIV): v("P",x,x+"<p>"+y+"</p>")
for k,p in F.items(): open(p,"w",encoding="utf8").write(T[k])
print("patch-ronde12: klaar")
