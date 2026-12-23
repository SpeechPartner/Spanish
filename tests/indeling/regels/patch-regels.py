#!/usr/bin/env python3
# Taalregels in leervolgorde, met nieuwe regels per taal (js/regels-extra.js). 23-12-2026
import sys,os,shutil
D=sys.argv[1]; H=os.path.dirname(os.path.abspath(__file__)); F=dict(A="js/app.js",X="index.html",S="sw.js",O="js/oefenen.js",C="css/app.css",I="js/content.js"); F={k:os.path.join(D,v) for k,v in F.items()}
T={k:open(p,encoding="utf8").read() for k,p in F.items()}
if "regels-extra.js" in T["X"]: sys.exit("patch-regels: al gedaan")
def v(k,a,b,n=1):
    c=T[k].count(a)
    if c!=n: sys.exit("patch-regels: %s: %d keer (verwacht %d): %r"%(F[k],c,n,a[:100]))
    T[k]=T[k].replace(a,b)
shutil.copy(os.path.join(H,"regels-extra.js"),os.path.join(D,"js","regels-extra.js"))
v("X",'<script src="js/startblok.js"></script>','<script src="js/startblok.js"></script>\n<script src="js/regels-extra.js"></script>')
v("S",'  "./js/startblok.js",','  "./js/startblok.js",\n  "./js/regels-extra.js",')
v("A","    RULES.forEach(function (r, i) {\n      var c = el(\"div\", \"card\");",'''    (REGEL_VOLGORDE || RULES.map(function (r, i) { return i; })).forEach(function (i, plek) {
      var r = RULES[i];
      if (REGEL_VOLGORDE && (plek === 0 || plek === REGEL_A1)) w.appendChild(el("h3", "regel-kop", plek === 0 ? "🌱 " + L(m("Begin hier", "Start here", "Fang hier an", "Commence ici")) + " (A1)" : "🌿 " + L(m("Daarna", "Next", "Danach", "Ensuite")) + " (A2)"));
      var c = el("div", "card");''')
v("A",'w.appendChild(vouwKaart(c, "r" + i, i === 0));','w.appendChild(vouwKaart(c, "r" + i, plek === 0));')
# foutkaarten: ook naar de nieuwe regels
NIEUW='"es-tener": 11, "es-tenerque": 11, "es-hay": 12, "es-estahay": 12, "es-ira": 14, "es-pron": 15, "es-pronvolg": 15, "es-inflo": 15, "es-pers": 4, "es-hace": 11, "es-serestar": 7, "de-sie": 9, "de-modaal": 10, "de-zu": 10, "de-dativ": 11, "de-dat2": 11, "de-wo": 11, "de-trenn": 12, "de-part": 13, "de-akk": 5, "de-frage": 7, "de-verb": 4, "de-getal": 1, "fr-vous": 9, "fr-vousez": 9, "fr-pasde": 10, "fr-beaucoup": 10, "fr-au": 12, "fr-inf": 11, "fr-avoir": 6, "fr-partirr": 6, "fr-verb": 3, "en-idlike": 9, "en-to": 9, "en-towant": 9, "en-there": 10, "en-thereare": 10, "en-voorzetsel": 11, "en-will": 12, "en-perfect": 13, "en-since": 13, "en-part": 13, "en-is2": 1, "en-vraag": 4, "nl-ikstam": 9, "nl-jij": 9, "nl-u": 10, "nl-jijje": 10, "nl-te": 11, "nl-inf": 11, "nl-scheid": 12, "nl-scheidbaar": 12, "nl-adje": 13, "nl-deelwoord": 14, "nl-zijn": 14, "nl-vraag": 7, "nl-ben": 4'
z=T["O"].index("var REGEL_LINK = {"); y=T["O"].index("\n  };",z); blok=T["O"][z:y]
import re
bestaat=set(re.findall(r'"([a-z]{2}-[a-z0-9]+)":',blok)); extra=[p for p in NIEUW.split(", ") if re.match(r'"([^"]+)"',p).group(1) not in bestaat]
blok=blok.replace('"nl-zijn": 4','"nl-zijn": 14').replace('"es-del": 0','"es-del": 13').replace('"fr-du": 0','"fr-du": 12')
T["O"]=T["O"][:z]+blok+",\n    "+", ".join(extra)+T["O"][y:]
T["C"]+="\n.regel-kop { margin: 16px 0 6px; }\n"
for k,p in F.items(): open(p,"w",encoding="utf8").write(T[k])
print("patch-regels: klaar")
