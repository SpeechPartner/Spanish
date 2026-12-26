#!/usr/bin/env python3
# Ronde 10: 50 werkwoorden (ronde7/werkwoorden.txt) en "Jouw werkwoorden" op eigen gebruik (26-12-2026)
import sys,os,json
D=sys.argv[1]; H=os.path.dirname(os.path.abspath(__file__)); F={k:os.path.join(D,v) for k,v in dict(A="js/app.js",I="js/content.js",P="privacy.html").items()}
T={k:open(p,encoding="utf8").read() for k,p in F.items()}; X=json.load(open(H+"/tekst.json",encoding="utf8"))
if "function wkTel(" in T["A"]: sys.exit("patch-ronde10: al gedaan")
def v(k,a,b,n=1):
    c=T[k].count(a)
    if c!=n: sys.exit("patch-ronde10: %s: %d keer (verwacht %s): %r"%(F[k],c,n,a[:110]))
    T[k]=T[k].replace(a,b)
mm=lambda n:"m("+", ".join(json.dumps(x,ensure_ascii=False) for x in X[n][:4])+")"
v("A",'  function wkLijst() { return WERKWOORDEN.filter(function (w) { return !w.voor || w.voor === sitDoel(); }); }\n',open(H+"/app-ronde10.js",encoding="utf8").read())
v("A",'l.forEach(function (x, k) { var o = document.createElement("option"); o.value = String(k); o.textContent = (k + 1) + ". " + wkNaam(x); if (k === i) o.selected = true; sel.appendChild(o); });\n    sel.onchange = function () { kies(+sel.value); };\n    rij.appendChild(vor); rij.appendChild(sel); rij.appendChild(vol); w.appendChild(rij);\n    w.appendChild(el("h2", "", (i + 1) + ". " + wkNaam(v)));','wkOpties(sel, l, i);\n    sel.onchange = function () { kies(+sel.value); };\n    rij.appendChild(vor); rij.appendChild(sel); rij.appendChild(vol); w.appendChild(rij);\n    w.appendChild(el("h2", "", (i + 1) + ". " + wkNaam(v)));')
# tellen: wat je zegt of typt in het gesprek, een gekozen antwoord, en wat je bovenin vertaalt
v("A",'  function gIkZegt(raw) {\n    raw = String(raw || "").trim();\n    if (!raw) return false;\n','  function gIkZegt(raw) {\n    raw = String(raw || "").trim();\n    if (!raw) return false;\n    wkTel(raw, lang);\n')
v("A",'    if (gOpen(o)) return;\n    if (typeof SIT','    if (gOpen(o)) return;\n    wkTel(o.es, sitDoel());\n    if (typeof SIT')
v("A",'    var box = document.getElementById("transOut");\n    var r = translateText(document.getElementById("vtxt").value);\n','    var box = document.getElementById("transOut");\n    var r = translateText(document.getElementById("vtxt").value); if (r) wkTel(document.getElementById("vtxt").value, lang);\n')
oud=X["oud"]; a="m("+", ".join(json.dumps(x,ensure_ascii=False) for x in oud)+")"
for k,spatie in (("A","          "),("I","    ")): v(k,a,mm("h1")+",\n"+spatie+mm("h2"))
for a,b in X["privacy"]: v("P",a,a+b)
for k,p in F.items(): open(p,"w",encoding="utf8").write(T[k])
print("patch-ronde10: klaar")
