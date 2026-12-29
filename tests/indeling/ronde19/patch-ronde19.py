#!/usr/bin/env python3
# Ronde 19 (29-12-2026): Ik loop vast in zes groepen, met bekende/onbekende en groot tonen.
import sys,os,json,re,shutil
D=sys.argv[1]; H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H); import teksten as t
F=dict(A="js/app.js",N="js/content.js",C="css/app.css",X="index.html",S="sw.js"); T={k:open(os.path.join(D,p),encoding="utf8").read() for k,p in F.items()}
if "VAST_NAAM" in T["A"]: sys.exit("patch-ronde19: al gedaan")
def v(k,a,b):
    if T[k].count(a)!=1: sys.exit("patch-ronde19: %s: %d keer: %r"%(F[k],T[k].count(a),a[:100]))
    T[k]=T[k].replace(a,b)
mm=lambda x:"m("+", ".join(json.dumps(y,ensure_ascii=False) for y in x[:4])+")"
shutil.copy(H+"/vast.js",D+"/js/vast.js")
v("X",'<script src="js/zinbouw.js"></script>','<script src="js/zinbouw.js"></script>\n<script src="js/vast.js"></script>')
v("S",'  "./js/zinbouw.js",','  "./js/zinbouw.js",\n  "./js/vast.js",')
a=open(H+"/app.js",encoding="utf8").read().replace("@GROEPEN@",", ".join(k+": "+mm(x) for k,x in t.G.items())); a=re.sub(r"@(\w+)@",lambda q:mm(getattr(t,q[1])),a)
i=T["A"].index("  // ---------- Vastlopen ----------\n"); j=T["A"].index("  // ---------- Nood ----------",i); T["A"]=T["A"][:i]+a+T["A"][j:]
# nagekeken zinnen: mogen (met ☆ bewaard) terugkomen bij Herhalen
v("A","      OEFEN.SCENES.forEach(function (sc) { Object.keys(sc.versies).forEach(function (v) { sc.versies[v].forEach(function (b) {\n        if (b.p) zet(",'      VAST.forEach(function (g) { g.z.forEach(function (z) { if (typeof z !== "string") [false, true].forEach(function (u) { zet(VASTLOPEN.tekst(z, d, d, lang, u), function () { return VASTLOPEN.tekst(z, lang, d, lang, u); }); }); }); });\n      OEFEN.SCENES.forEach(function (sc) { Object.keys(sc.versies).forEach(function (v) { sc.versies[v].forEach(function (b) {\n        if (b.p) zet(')
# uitleg
STR=r'"(?:[^"\\]|\\.)*"'; ZIN=r'm\(%s(?:,\s*%s){3}\)'%(STR,STR); MIN=lambda s:r'm\("'+re.escape(s)+r'(?:[^"\\]|\\.)*"(?:,\s*'+STR+r'){3}\)'
def sub(k,rx,n):
    r,c=re.subn(rx,lambda q:n,T[k])
    if c!=1: sys.exit("patch-ronde19: uitleg %s %d keer: %s"%(k,c,rx[:80]))
    T[k]=r
sub("A",MIN("Wat je zegt als je even niets weet."),mm(t.W))
sub("A",MIN("Een grote zin met luisterknop."),mm(t.H1)); sub("A",MIN("'Andere zin' laat"),mm(t.H2)); sub("A",MIN("Onderaan staat de volledige lijst."),mm(t.H3))
sub("N",MIN("Lees de grote zin en tik op"),mm(t.H1)); sub("N",MIN("Tik op 'Andere zin'"),mm(t.H2)); sub("N",MIN("Onderaan staat de volledige lijst."),mm(t.H3))
T["C"]+="""
/* Ronde 19: Ik loop vast in groepen */
.vast-keus { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin: 8px 0 12px; }
body .vast-keus .btn.vast-tegel { display: flex; align-items: center; gap: 8px; margin: 0; min-height: 52px; padding: 8px 10px; text-align: left; font-size: .9em; line-height: 1.2; white-space: normal; }
.vast-tegel span:last-child { min-width: 0; overflow-wrap: anywhere; }
body .vast-keus .btn.vast-tegel.active { background: var(--s, #b22234); color: var(--sInk, #fff); }
.vast-i { font-size: 1.3em; flex: 0 0 auto; }
body button.vast-zin { display: block; min-height: 44px; padding: 4px 0; margin: 0; border: 0; background: none; box-shadow: none; color: inherit; font: inherit; text-align: left; cursor: pointer; }
.vast-zin span { display: block; }
.vast-adem { font-weight: 700; }
"""
for k,p in F.items(): open(os.path.join(D,p),"w",encoding="utf8").write(T[k])
print("patch-ronde19: klaar")
