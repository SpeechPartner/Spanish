#!/usr/bin/env python3
# Ronde 7: "Wat zeg ik terug?" wordt "Per werkwoord" (25-12-2026). REACT blijft bestaan: Gesprek gebruikt die antwoorden.
import sys,os,json,shutil,re
D=sys.argv[1]; H=os.path.dirname(os.path.abspath(__file__)); F={k:os.path.join(D,v) for k,v in dict(A="js/app.js",I="js/content.js",C="css/app.css",X="index.html",S="sw.js").items()}
T={k:open(p,encoding="utf8").read() for k,p in F.items()}; X=json.load(open(H+"/tekst.json",encoding="utf8"))
if "function viewPerWerkwoord(" in T["A"]: sys.exit("patch-ronde7: al gedaan")
def v(k,a,b,n=1):
    c=T[k].count(a)
    if c!=n: sys.exit("patch-ronde7: %s: %d keer (verwacht %s): %r"%(F[k],c,n,a[:110]))
    T[k]=T[k].replace(a,b)
mm=lambda n:"m("+", ".join(json.dumps(x,ensure_ascii=False) for x in X[n][:4])+")"
OUD='m("Wat zeg ik terug?", "What do I say back?", "Was sage ich zurück?", "Que répondre ?")'
shutil.copy(H+"/werkwoorden.js",D+"/js/werkwoorden.js")
v("X",'<script src="js/ronde4.js"></script>','<script src="js/ronde4.js"></script>\n<script src="js/werkwoorden.js"></script>')
v("S",'  "./js/ronde4.js",','  "./js/ronde4.js",\n  "./js/werkwoorden.js",')
i=T["A"].index("  function viewReageren() {"); j=T["A"].index("\n  }\n",i)+5
T["A"]=T["A"][:i]+open(H+"/app-ronde7.js",encoding="utf8").read()+T["A"][j:]
T["A"]=T["A"].replace("viewReageren","viewPerWerkwoord")
def regels(k,start,eind,nieuw):   # vervang een blok hulpregels
    a=T[k].index(start); b=T[k].index(eind,a); T[k]=T[k][:a]+nieuw+T[k][b:]
def lijnmet(k,begin,nieuw):       # vervang één m(...) die zo begint
    v(k,begin,"@@"+begin); a=T[k].index("@@"); b=re.compile(r'"\)').search(T[k],a).end(); T[k]=T[k][:a]+nieuw+T[k][b:]
lijnmet("A",'m("Kies bovenaan: Per onderwerp, Per situatie of',mm("kies"))
lijnmet("I",'m("Kies bovenaan Per onderwerp, Per situatie of',mm("kies2"))
regels("A","    { n: "+OUD,"    { n: m(\"Leren\", \"Learn\"","    { n: "+mm("filter")+",\n      w: "+mm("wat")+",\n      k: ["+",\n          ".join(mm(x) for x in("h1","h2","h3"))+"] },\n")
regels("I","  { t: "+OUD,"  { t: m(\"Leren\", \"Learn\"","  { t: "+mm("filter")+", s: [\n"+",\n".join("    "+mm(x) for x in("h1","h2","h3"))+" ] },\n")
v("A",'["reageren", '+OUD+']','["reageren", '+mm("filter")+']')
for k in "AI":
    if "Wat zeg ik terug" in T[k]: sys.exit("patch-ronde7: oude naam staat nog in "+F[k])
T["C"]+="""
/* Ronde 7: zinnen per werkwoord */
.wk-kop { margin: 14px 0 8px; }
.wk-kaart { border: 3px solid var(--ink-k, #161616); border-radius: 16px; background: var(--card, #fff); margin: 0 0 10px; overflow: hidden; }
.wk-kaart > .sit-wie { padding: 8px 12px 0; margin: 0; }
.wk-kaart.me, .wk-rij.me { background: var(--acc-soft, #e4ebfa); }
.wk-rij { display: flex; align-items: center; gap: 2px; padding: 6px 6px 8px 12px; }
.wk-rij + .wk-rij { border-top: 2px solid rgba(0, 0, 0, .12); padding-top: 8px; }
.wk-rij .txt { flex: 1; min-width: 0; }
.wk-rij .es { font-weight: 700; }
"""
for k,p in F.items(): open(p,"w",encoding="utf8").write(T[k])
print("patch-ronde7: klaar")
