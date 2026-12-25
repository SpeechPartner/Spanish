#!/usr/bin/env python3
# Ronde 6: Zeg het zelf laat Whisper kiezen tussen de goede zin en de bekende fout (25-12-2026)
import sys,os,json
D=sys.argv[1]; H=os.path.dirname(os.path.abspath(__file__)); F={k:os.path.join(D,v) for k,v in dict(A="js/app.js",I="js/content.js",W="js/whisper-worker.js").items()}
T={k:open(p,encoding="utf8").read() for k,p in F.items()}; X=json.load(open(H+"/tekst.json",encoding="utf8"))
if "function zelfKies(" in T["A"]: sys.exit("patch-ronde6: al gedaan")
def v(k,a,b,n=1):
    c=T[k].count(a)
    if c!=n: sys.exit("patch-ronde6: %s: %d keer (verwacht %s): %r"%(F[k],c,n,a[:110]))
    T[k]=T[k].replace(a,b)
mm=lambda r:"m("+", ".join(json.dumps(x,ensure_ascii=False) for x in r[:4])+")"
# werker: opdracht erbij, "run" blijft zoals hij was
v("W","let pipe = null;","let pipe = null, lib6 = null;")
v("W","      lib.env.allowLocalModels = false;","      lib6 = lib;\n      lib.env.allowLocalModels = false;")
v("W","    }\n  } catch (e) {",open(H+"/kies-werker.js",encoding="utf8").read()+"    }\n  } catch (e) {")
v("A","  // ---- Ronde 5: nauwkeuriger",open(H+"/app-ronde6.bron.js",encoding="utf8").read()+"  // ---- Ronde 5: nauwkeuriger")
i=T["A"].index('          if (WH.jobs[d.id]) { WH.jobs[d.id][0](d.text); delete WH.jobs[d.id]; }'); r=T["A"].rfind("\n",0,i-1)
v("A",'if (WH.jobs[d.id]) { WH.jobs[d.id][0](d.text); delete WH.jobs[d.id]; }','if (WH.jobs[d.id]) { WH.jobs[d.id][0](d.text); delete WH.jobs[d.id]; }\n        } else if (d.type === "keus") {\n          if (WH.jobs[d.id]) { WH.jobs[d.id][0](d.uit); delete WH.jobs[d.id]; }')
v("A","      return whRun(out).then(function (res) {\n        var text = String(res","""      var kies6 = micDoel && micDoel.kies, kopie6 = kies6 ? out.slice() : null;   // alleen Zeg het zelf
      return whRun(out).then(function (res) {
        if (!kies6) return res;
        return kies6(kopie6, String(res || "").trim()).then(function (t) { return t || res; }, function (e) { whLog("kiezen overgeslagen: " + (e && e.message)); return res; });
      }).then(function (res) {
        var text = String(res""")
v("A","  function zegInvoer(z, klaar, knop, typTekst) {","  function zegInvoer(z, klaar, knop, typTekst, x) {")
v("A",'z.hoor = ""; z.spraak = true; klaar(t); } else render(); } }); render();','z.hoor = ""; z.spraak = true; klaar(t); } else render(); }, kies: x ? zelfKiesVoor(z, x) : null }); render();')
v("A",'"small zelf-tip", function () { z.tip = tip + 1; render(); }) : null);','"small zelf-tip", function () { z.tip = tip + 1; render(); }) : null, null, x);')
v("A","  function zelfOordeel(z, x, t) {\n","  function zelfOordeel(z, x, t) {\n    var keus = z.spraak ? z.keus : null; z.keus = null; z.twijfel = false;\n    if (keus) { zelfKeus(z, x, keus, t); return; }\n")
a='    c.appendChild(el("div", "", "👂 " + L(m("Ik hoorde iets'; i=T["A"].index(a); j=T["A"].index("    k.appendChild(",i); oud=T["A"][i:j]
T["A"]=T["A"][:i]+'    if (z.twijfel) c.appendChild(el("div", "", "👂 " + L('+mm(X["twijfel"])+')));\n    else {\n'+"".join("  "+r+"\n" for r in oud.rstrip("\n").split("\n"))+"    }\n"+T["A"][j:]
v("A","  window.OPD_TEST = {","  window.OPD_TEST = { zelfKies: zelfKies, zsFouten: zsFouten, whLoad: whLoad, KIES: KIES,")
for k,ins in (("A","          "),("I","    ")): v(k,ins+'m("Streng op kleine fouten',ins+mm(X["hulp"])+",\n"+ins+'m("Streng op kleine fouten')
for k,p in F.items(): open(p,"w",encoding="utf8").write(T[k])
print("patch-ronde6: klaar")
