#!/usr/bin/env python3
# Ronde 13: kleinere uitvoering van de rekensoftware voor Whisper, kiezen uit bekende zinnen in Gesprek, zelf het spraakmodel kiezen,
# geen achtergrond in de zuinige stand (28-12-2026). Model en transformers.js blijven gelijk.
import sys,os,json,shutil
D=sys.argv[1]; H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H); from teksten import *
F={k:os.path.join(D,v) for k,v in dict(A="js/app.js",W="js/whisper-worker.js",G="js/achtergrond.js",C="css/app.css").items()}
T={k:open(p,encoding="utf8").read() for k,p in F.items()}
if "function gesprekKies(" in T["A"]: sys.exit("patch-ronde13: al gedaan")
def v(k,a,b,n=1):
    c=T[k].count(a)
    if c!=n: sys.exit("patch-ronde13: %s: %d keer (verwacht %s): %r"%(F[k],c,n,a[:110]))
    T[k]=T[k].replace(a,b)
mm=lambda x:"m("+", ".join(json.dumps(y,ensure_ascii=False) for y in x[:4])+")"
# 1. rekensoftware: zelfde versie, zonder de onderdelen voor videokaarten
v("W","      lib.env.backends.onnx.wasm.wasmPaths = base;\n","      // De uitvoering zonder de onderdelen voor videokaarten (die de app niet gebruikt): zelfde uitkomst, minder geheugen.\n      lib.env.backends.onnx.wasm.wasmPaths = { mjs: base + \"ort-wasm-simd-threaded.mjs\", wasm: base + \"ort-wasm-simd-threaded.wasm\" };\n")
# kiestaak: alleen de kansen (logits) opvragen, niet het tussengeheugen van de decoder; zelfde uitkomst, veel minder geheugen
v("W",'r = await pipe.model({ encoder_outputs: eo, decoder_input_ids: new lib6.Tensor("int64", BigInt64Array.from(inp.map(BigInt)), [1, inp.length]) });','r = await kansen(eo, inp);')
v("W","const files = {};\n","""const files = {};
// Kansen per teken voor een hele zin, zonder de rest van wat de decoder kan teruggeven
async function kansen(eo, inp) {
  const ses = pipe.model.sessions.decoder_model_merged, invoer = { input_ids: new lib6.Tensor("int64", BigInt64Array.from(inp.map(BigInt)), [1, inp.length]), encoder_hidden_states: eo };
  if (ses.inputNames.includes("use_cache_branch")) invoer.use_cache_branch = new lib6.Tensor("bool", [false], [1]);
  pipe.model.addPastKeyValues(invoer, null);
  const f = {}; for (const n of ses.inputNames) f[n] = invoer[n].ort_tensor || invoer[n];
  return ses.run(f, ["logits"]);
}
""")
V=os.path.join(D,"js/vendor/whisper")
for x in("mjs","wasm"): shutil.copy(H+"/motor/ort-wasm-simd-threaded."+x,V); os.remove(V+"/ort-wasm-simd-threaded.jsep."+x)
# 2. kiezen in Gesprek
v("A","  function whSetStatus(text) {\n",open(H+"/app-ronde13.js",encoding="utf8").read()+"  function whSetStatus(text) {\n")
v("A","      var kies6 = micDoel && micDoel.kies, kopie6 = kies6 ? out.slice() : null;   // alleen Zeg het zelf\n",
"""      var kies6 = micDoel && micDoel.kies, t13 = Date.now();   // Zeg het zelf; in Gesprek: wat de ander zegt
      if (!kies6 && (!micDoel || micDoel.zin === "doel")) kies6 = function (a, t) { return gesprekKies(a, t, Date.now() - t13); };
      var kopie6 = kies6 ? out.slice() : null; S.bedoel = null; WH.vast = null;
""")
v("A",'.then(function (t) { return t || res; }, function (e) { whLog("kiezen overgeslagen: "','.then(function (t) { if (t) WH.vast = t; return t || res; }, function (e) { whLog("kiezen overgeslagen: "')
v("A",'''        S.note = ""; merk("opname", false);
        // Whisper zet stilte''','''        S.note = ""; merk("opname", false);
        if (S.bedoel) { naarMic(); setTimeout(function () { var k = document.querySelector(".bedoel-kaart"); if (k) k.scrollIntoView({ block: "center" }); }, 450); return; }
        // Whisper zet stilte''')
v("A","  function micResult(t) {\n    t = zinLeestekens(t);\n","  function micResult(t) {\n    if (WH.vast !== t) t = zinLeestekens(t);\n")
v("A","  function herstelZin(t) {\n","  function herstelZin(t) {\n    if (t && (WH.vast === t || gkBekend(t))) return t;   // gekozen of al bekend\n")
v("A","    S.whRapport = false;\n    micDoel = opts && opts.onText ? opts : null;\n","    S.whRapport = false; S.bedoel = null; WH.vast = null;\n    micDoel = opts && opts.onText ? opts : null;\n")
v("A","var gmb = gMisBlok(); if (gmb) w.appendChild(gmb);","var gkk = gkKaart(); if (gkk) w.appendChild(gkk);\n    var gmb = gMisBlok(); if (gmb) w.appendChild(gmb);",2)
T["A"]=T["A"].replace("function neem(z) { S.bedoel = null; S.note = \"\"; micDoel = b.doel;","function neem(z) { S.bedoel = null; S.note = \"\"; micDoel = b.doel; WH.vast = z;")
# 3. zelf het spraakmodel kiezen
v("A",'start: function () { if (!store.get("whModel", null)) store.set("whModel", "tiny"); return whLoad(); } });','start: function () { if (!store.get("whModel", null)) store.set("whModel", this.model || "tiny"); return whLoad(); } });')
v("A","return Promise.resolve().then(d.start).then(","return Promise.resolve().then(function () { return d.start(); }).then(")
v("A",'''      rij.appendChild(el("span", "", " " + d.naam + " · " + (d.id === "vertaal" ? "≈" : "") + d.mb + " MB "));\n''','''      var nm13 = el("span", ""), zet13 = function () { nm13.textContent = " " + d.naam + " · " + (d.id === "vertaal" ? "≈" : "") + d.mb + " MB "; }; zet13();
      rij.appendChild(nm13);\n''')
v("A",'''      rij.appendChild(status[d.id]);\n      lijst.appendChild(rij);\n''','''      rij.appendChild(status[d.id]);\n      lijst.appendChild(rij);\n      if (d.id === "spraak" && !d.klaar() && !store.get("whModel", null)) lijst.appendChild(whKeuzeRij(d, function () { zet13(); zetKnop(); }));\n''')
# 4. achtergrond
v("A",'if (typeof ACHTERGROND !== "undefined") ACHTERGROND.set(','if (typeof ACHTERGROND !== "undefined" && !window.SP_ZUINIG) ACHTERGROND.set(')
v("G","        map = cx.getImageData(0, 0, W, H).data;\n","        map = cx.getImageData(0, 0, W, H).data;\n        cv.width = cv.height = 0;\n")
v("G",'res(cache[key] = blob ? URL.createObjectURL(blob) : cv.toDataURL("image/jpeg", 0.85)); }','res(cache[key] = blob ? URL.createObjectURL(blob) : cv.toDataURL("image/jpeg", 0.85)); cv.width = cv.height = 0; map = null; loading = null; }')
# uitleg
a=',\n          m("Start de app op de iPhone opnieuw tijdens het inspreken'; v("A",a,",\n          "+mm(HULP)+a)
T["C"]+="""
/* Ronde 13: Bedoelde de ander…? en keuze van het spraakmodel */
.bedoel-kaart { margin: 10px 0; }
.bedoel-rij { display: flex; flex-direction: column; gap: 8px; margin: 6px 0 10px; }
.bedoel-rij .snel { max-width: 100%; width: 100%; min-height: 48px; }
.wh-keuze { display: grid; gap: 6px; margin: 0 0 6px 28px; }
"""
for k,p in F.items(): open(p,"w",encoding="utf8").write(T[k])
print("patch-ronde13: klaar")
