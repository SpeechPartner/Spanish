#!/usr/bin/env python3
# Ronde 20 (29-12-2026): na het oefengesprek een nieuwe situatie met dezelfde woorden (Station, Café, Betalen).
import sys,os,json,re,shutil
D=sys.argv[1]; H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H); import teksten as t
F=dict(A="js/app.js",N="js/content.js",C="css/app.css",X="index.html",S="sw.js"); T={k:open(os.path.join(D,p),encoding="utf8").read() for k,p in F.items()}
if "function nieuwView(" in T["A"]: sys.exit("patch-ronde20: al gedaan")
def v(k,a,b,n=1):
    if T[k].count(a)!=n: sys.exit("patch-ronde20: %s: %d keer: %r"%(F[k],T[k].count(a),a[:110]))
    T[k]=T[k].replace(a,b)
mm=lambda x:"m("+", ".join(json.dumps(y,ensure_ascii=False) for y in x[:4])+")"
shutil.copy(H+"/nieuw.js",D+"/js/nieuw.js")
v("X",'<script src="js/vast.js"></script>','<script src="js/vast.js"></script>\n<script src="js/nieuw.js"></script>'); v("S",'  "./js/vast.js",','  "./js/vast.js",\n  "./js/nieuw.js",')
a=re.sub(r"@(\w+)@",lambda q:mm(getattr(t,q[1])),open(H+"/app.js",encoding="utf8").read())
v("A","  function exKaart(soort, id) {\n",a+"  function exKaart(soort, id) {\n")
v("A",'slot = soort === "wending" && !gesprekGehaald(id)','slot = soort !== "lezen" && !gesprekGehaald(id)')
v("A",'(soort === "wending" ? wendNaam() : leesNaam()) + (af','exNaam(soort) + (af')
v("A",'c.appendChild(el("div", "nl", soort === "wending" ?','c.appendChild(el("div", "nl", soort === "nieuw" ? L('+mm(t.UIT)+') : soort === "wending" ?')
v("A",'el("h2", "", x.soort === "wending" ? wendNaam() : leesNaam())','el("h2", "", exNaam(x.soort))')
v("A",'x.soort === "wending" ? wendView(sc, x) : leesView(sc, x)','x.soort === "nieuw" ? nieuwView(sc, x) : x.soort === "wending" ? wendView(sc, x) : leesView(sc, x)')
v("A",'["wending", "lezen"].forEach(','["nieuw", "wending", "lezen"].forEach(')
b='    if (EX && st.afgerond && st.res && st.res.behaald && !exKlaar("wending", sc.id))'
v("A",b,'    if (EX && EX.nieuw[sc.id] && st.afgerond && st.res && st.res.behaald && !exKlaar("nieuw", sc.id)) card.appendChild(btn(nieuwNaam() + " →", "small oef-nieuw", function () { exOpen("nieuw", sc.id); }));\n'+b)
b='      if (exKlaar("wending", sc.id)) { tel.w++;'
v("A",b,'      if (exKlaar("nieuw", sc.id)) r.push(["r", L('+mm(t.OV)+')]);\n'+b)
v("A","    if (R4) R4.alt.forEach(function (a) {",'    if (R4 && !R4.nieuw) { R4.nieuw = true; if (typeof NIEUW !== "undefined") R4.alt = NIEUW.alt[opdDoel()].concat(R4.alt); }\n    if (R4) R4.alt.forEach(function (a) {')
for k,ins in(("A","          "),("N","    ")): v(k,ins+'m("Onverwachte wending: heb je',ins+mm(t.HULP)+",\n"+ins+'m("Onverwachte wending: heb je')
T["C"]+="\n/* Ronde 20: nieuwe situatie */\n.nw-sit { font-weight: 700; }\n.nw-woorden .line-row { margin-top: 6px; }\n"
for k,p in F.items(): open(os.path.join(D,p),"w",encoding="utf8").write(T[k])
print("patch-ronde20: klaar")
