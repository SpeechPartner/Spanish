#!/usr/bin/env python3
# Ronde 14: vlot gesprek op de iPhone (28-12-2026). Opnemen begint meteen, het spraakmodel laadt ernaast; na een vertaling staat het alvast klaar.
# Vertaler en spraakmodel blijven om de beurt in het geheugen (samen gaf een piek van 1780 in plaats van 1330 MB). Model en verstaan ongewijzigd.
import sys,os,json
D=sys.argv[1]; H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H); from teksten import *
F={k:os.path.join(D,v) for k,v in dict(A="js/app.js",B="js/berg.js").items()}
T={k:open(p,encoding="utf8").read() for k,p in F.items()}
if "function whVoorladen(" in T["A"]: sys.exit("patch-ronde14: al gedaan")
def v(k,a,b,n=1):
    c=T[k].count(a)
    if c!=n: sys.exit("patch-ronde14: %s: %d keer (verwacht %s): %r"%(F[k],c,n,a[:110]))
    T[k]=T[k].replace(a,b)
mm=lambda x:"m("+", ".join(json.dumps(y,ensure_ascii=False) for y in x[:4])+")"
# vertaler: melden wanneer hij klaar en uit het geheugen is
v("B","  function vertaal(tekst, van, naar) {\n","""  // Klaar zodra er geen vertaling meer loopt (hooguit 15 s wachten)
  function rustig() {
    var t0 = Date.now();
    return new Promise(function (ok) { (function kijk() { if (!Object.keys(bezig).length || Date.now() - t0 > 15000) ok(); else setTimeout(kijk, 80); })(); });
  }
  function vertaal(tekst, van, naar) {
""")
v("B","loslaten: loslaten, geladen:","loslaten: loslaten, rustig: rustig, geladen:")
# geheugen: vooraf laden, en een voorgeladen model wijkt voor een nieuwe vertaling
v("A",'''    voor: function () { merk("vertalen", true); if (ZUINIG && !S.listening && !S.whLoading && !MERK.opname) whReset(); },
    na: function () { merk("vertalen", false); }
''','''    voor: function () { clearTimeout(WH.straks); merk("vertalen", true); if (ZUINIG && !S.listening && !MERK.opname && (!S.whLoading || WH.voorlaad)) whReset(); },
    na: function () { merk("vertalen", false); whVoorladen(); }
''')
v("A","  // Is het spraakmodel echt op de telefoon bewaard?","""  // Zuinige stand, midden in een gesprek met de microfoon: na de vertaling het spraakmodel alvast weer klaarzetten,
  // zodat je bij de volgende zin niet hoeft te wachten. Pas nadat de vertaler uit het geheugen is.
  function whVoorladen() {
    clearTimeout(WH.straks); if (!ZUINIG || !WH.gebruikt || !whGehad()) return;
    WH.straks = setTimeout(function () {
      if (WH.ready || WH.pending || S.tab !== "gesprek" || document.hidden || Object.keys(MERK).length) return;
      WH.voorlaad = true; whLoad().catch(function () {}).then(function () { WH.voorlaad = false; });
    }, 1200);
  }
  // Is dit spraakmodel al eens helemaal geladen op dit toestel? Zo niet, dan eerst downloaden en dan pas opnemen.
  function whGehad() { var k = store.get("whModel", null); return !!k && store.get("whGehad", "") === k; }
  // Is het spraakmodel echt op de telefoon bewaard?""")
# sloot het toestel de app tijdens laden en opnemen tegelijk, dan voortaan weer eerst laden
v("A",'''{ MERK_OUD = b; ZUINIG = true; store.set("zuinig", true); }''','''{ MERK_OUD = b; ZUINIG = true; store.set("zuinig", true); if (/laden/.test(b.wat) && /opname/.test(b.wat)) store.set("whEerst", true); }''')
v("A","  // Het model draait in een aparte werker; laden gebeurt altijd VOOR het opnemen, nooit tijdens.\n","  // Het model draait in een aparte werker. Is het al eens geladen, dan mag het laden naast het opnemen lopen (zie whStart).\n")
v("A","    if (window.BERG && BERG.loslaten) BERG.loslaten();\n    merk(\"laden\", true);\n","    if (window.BERG && BERG.loslaten) BERG.loslaten();\n    var beurt = WH.beurt = (WH.beurt || 0) + 1, nooit = new Promise(function () {});\n    merk(\"laden\", true);\n")
v("A","    WH.pending = new Promise(function (resolve, reject) {\n      var w;\n","    // eerst een lopende vertaling laten eindigen: samen vragen ze te veel geheugen\n    WH.pending = (isIOS() && window.BERG && BERG.rustig ? BERG.rustig() : Promise.resolve()).then(function () { return beurt !== WH.beurt ? nooit : new Promise(function (resolve, reject) {\n      var w;\n")
v("A","      w.postMessage({ type: \"load\", model: model });\n    }).then(function () {\n      WH.ready = true;","      w.postMessage({ type: \"load\", model: model });\n    }); }).then(function () {\n      WH.ready = true;")
v("A","    WH.worker = null; WH.pending = null; WH.ready = false; S.whLoading = false;\n","    WH.beurt = (WH.beurt || 0) + 1; WH.voorlaad = false; if (S.whLoading) { merk(\"laden\", false); whSetStatus(\"\"); }\n    WH.worker = null; WH.pending = null; WH.ready = false; S.whLoading = false;\n")
v("A",'''  function whSetStatus(text) {\n''','''  function whSetStatus(text) {\n    if (text && (WH.voorlaad || S.listening || MERK.opname)) text = "";   // stil op de achtergrond\n''')
# alleen vooraf laden als het model echt bewaard is (anders elke keer downloaden); de melding één keer, en niet over "Bezig met verwerken" heen
v("A",'    if (typeof caches === "undefined") return;\n    caches.open("transformers-cache")','    var mod14 = store.get("whModel", "tiny"); if (typeof caches === "undefined") { store.set("whGehad", mod14); return; }\n    caches.open("transformers-cache")')
v("A",'      if (l.some(function (r) { return /whisper/.test(r.url); })) return;\n','      if (l.some(function (r) { return r.url.indexOf("whisper-" + mod14) >= 0; })) { store.set("whGehad", mod14); return; }\n      store.set("whGehad", ""); if (WH.volGezegd) return;\n      if (MERK.opname || S.listening) { setTimeout(whBewaard, 3000); return; }\n      WH.volGezegd = true;\n')
# opnemen
v("A","    if (!WH.ready) {\n      // Eerst het model laden (uit de opslag van het toestel), pas daarna opnemen.\n","    WH.gebruikt = true; clearTimeout(WH.straks);\n    if (!WH.ready && (!whGehad() || store.get(\"whEerst\", false))) {\n      // De eerste keer: eerst het model laden (downloaden), pas daarna opnemen.\n")
v("A","    merk(\"opname\", true);\n    whLog(\"opname gevraagd\" + whSessie());\n    whVang();\n","    merk(\"opname\", true);\n    whLog(\"opname gevraagd\" + (WH.ready ? \"\" : \" (spraakmodel laadt ernaast)\") + whSessie());\n    WH.voorlaad = false; whSetStatus(\"\");\n    if (!WH.ready) whLoad().catch(function () {});   // een fout komt terug bij het verwerken\n    whVang();\n")
v("A","      return whRun(out).then(function (res) {\n        if (!kies6) return res;","      return whLoad().catch(function () { return whLoad(); }).then(function () { t13 = Date.now(); return whRun(out); }).then(function (res) {\n        if (!kies6) return res;")
a=',\n          m("Start de app op de iPhone opnieuw tijdens het inspreken'; v("A",a,",\n          "+mm(HULP)+a)
for k,p in F.items(): open(p,"w",encoding="utf8").write(T[k])
print("patch-ronde14: klaar")
