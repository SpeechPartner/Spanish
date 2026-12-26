#!/usr/bin/env python3
# Ronde 11: reacties uit Per werkwoord als antwoord in Gesprek (26-12-2026)
import sys,os,json,shutil
D=sys.argv[1]; H=os.path.dirname(os.path.abspath(__file__)); F={k:os.path.join(D,v) for k,v in dict(A="js/app.js",I="js/content.js",X="index.html",S="sw.js").items()}
T={k:open(p,encoding="utf8").read() for k,p in F.items()}; H2=json.load(open(H+"/../ronde10/tekst.json",encoding="utf8"))["h2"]; N=json.load(open(H+"/tekst.json",encoding="utf8"))
if "WKREACT" in T["A"]: sys.exit("patch-ronde11: al gedaan")
def v(k,a,b,n=1):
    c=T[k].count(a)
    if c!=n: sys.exit("patch-ronde11: %s: %d keer (verwacht %s): %r"%(F[k],c,n,a[:110]))
    T[k]=T[k].replace(a,b)
mm=lambda x:"m("+", ".join(json.dumps(y,ensure_ascii=False) for y in x[:4])+")"
shutil.copy(H+"/reacties.js",D+"/js/reacties.js")
v("X",'<script src="js/hulp.js"></script>','<script src="js/hulp.js"></script>\n<script src="js/reacties.js"></script>')
v("S",'  "./js/hulp.js",','  "./js/hulp.js",\n  "./js/reacties.js",')
v("A",'    if (inGesprek && b.length) return nr(b.concat(z.map(lab)));\n    if (z.length) return nr(z.map(lab));\n','    var wk = WKREACT.antwoorden(text, d), wl = wk.map(function (o) { return Object.assign(lab(o), { wk: true }); });\n    if (inGesprek && b.length) return nr((wk.length ? b.slice(0, 2) : b).concat(wl, z.map(lab)));\n    if (wk.length) return nr(wl.concat((z.length ? z : gAanvul(text, d, wk)).map(lab)));\n    if (z.length) return nr(z.map(lab));\n')
v("A",'if (!A.test(o.es)) return o;','if (o.wk || !A.test(o.es)) return o;')
v("A",'  // Voorstellen voor een antwoord. zeker:','''  // Bij een reactie uit Per werkwoord: ook het tegenovergestelde (ja of nee) en om herhaling vragen
  function gAanvul(text, d, wk) {
    var begint = function (re) { return wk.some(function (o) { return re.test(o.m.nl); }); }, v = WKREACT.zoek(text, d);
    return GESPREKHULP.algemeen(text, d, v && v.u ? "u" : gondVorm()).filter(function (o) { return !(o.m.nl === "Ja." && begint(/^(Ja|Natuurlijk|Graag)\\b/)) && !(o.m.nl === "Nee." && begint(/^Nee\\b/)); });
  }
  // Voorstellen voor een antwoord. zeker:''')
v("A",'    var r = esToLang(es);\n    if (r && r.text && r.about) return { text: "", soort: "geen"','    var r = esToLang(es), wv = r && r.text && !r.about && !r.unsupported && gVast(r) ? null : WKREACT.vertaal(es, sitDoel(), lang);\n    if (wv) return { text: wv, soort: "vast" };\n    if (r && r.text && r.about) return { text: "", soort: "geen"')
v("A",'null : GESPREKHULP.vertaalEigen(raw, lang, d);','null : GESPREKHULP.vertaalEigen(raw, lang, d) || WKREACT.eigen(raw, lang, d);')
for k,sp in (("A","          "),("I","    ")): v(k,mm(H2),mm(H2)+",\n"+sp+mm(N))
for k,p in F.items(): open(p,"w",encoding="utf8").write(T[k])
print("patch-ronde11: klaar")
