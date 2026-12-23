#!/usr/bin/env python3
# Inhoud per taal: niveau 1 eenvoudiger, korte antwoorden, handgeschreven fouten, losse berichten op niveau 2, geen dubbele woorden. 23-12-2026
import sys,os,json,re,subprocess
D=sys.argv[1]; H=os.path.dirname(os.path.abspath(__file__)); P=lambda f:os.path.join(D,"js",f)
R=lambda f:open(P(f),encoding="utf8").read()
O=R("oefenen.js"); A=R("app.js"); W=R("woorden-vooraf.js"); m=re.search(r'var TAAL = "(\w\w)"',O); L=m.group(1) if m else "es"
if "var FOUT_HAND" in O: sys.exit("patch-inhoud: al gedaan")
def v(t,a,b,n=1):
    c=t.count(a)
    if c!=n: sys.exit("patch-inhoud: %d keer (verwacht %d): %r"%(c,n,a[:100]))
    return t.replace(a,b)
blok=subprocess.run(["node",os.path.join(H,"gen.js"),D,L],capture_output=True,text=True)
if blok.returncode: sys.exit(blok.stderr[-1500:])
O=v(O,"\n  echteFouten();\n","\n"+blok.stdout+"  echteFouten();\n")
O=v(O,"            o.onzin = o.es; o.onzinGl = o.gl;","""            o.onzin = o.es; o.onzinGl = o.gl;
            var h = FOUT_HAND[sc.id + "/" + v + "/" + (bi + 1)];
            if (h && goed.es.indexOf(h[0]) >= 0) {
              var hz = goed.es.replace(h[0], h[1]); o.es = hz; o.gl = goed.gl; o.echt = { soort: h[2], graad: h[3], regel: h[4], juist: h[0], fout: h[1], goed: goed.es }; return;
            }""")
if L=="nl":
    O=O.replace("als dat jou uitkomt","als dat je uitkomt")
O=O.replace("Ik heb veel werk en het lukt me 's avonds moeilijk om los te laten.","Ik heb veel werk en ik kan 's avonds moeilijk loslaten.")
if L in("fr","nl"):
    # in een café waar je tutoyeert, antwoord je ook met tu / je
    a,b=("s'il vous plaît","s'il te plaît") if L=="fr" else ("alstublieft","alsjeblieft")
    v2="""  SCENES.forEach(function (sc) {
    if (sc.u || sc.id === "restaurant") return;   // restaurant: jullie/vous
    Object.keys(sc.versies).forEach(function (v) { sc.versies[v].forEach(function (b) { b.opts.forEach(function (o) { o.es = o.es.split(%s).join(%s); }); }); });
  });
"""%(json.dumps(a,ensure_ascii=False),json.dumps(b,ensure_ascii=False))
    O=v(O,"  echteFouten();\n",v2+"  echteFouten();\n")
# ===== niveau 2: losse berichten
A=v(A,"  function oefPartner(tekst, k, dan) {\n","""  function oefPartner(tekst, k, dan) {
    var st0 = S.oefen, bt = k === "p" && st0.versie === 2 ? OEFEN.scene(st0.scene).versies[2][st0.beurt] : null;
    if (bt && bt.stuk && bt.p === tekst) { oefLijnen(bt.stuk, 0, "q", dan || function () {}); return; }   // niveau 2: zin voor zin
""")
# ===== woorden
i=W.index("var WOORDEN_VOORAF = ")+len("var WOORDEN_VOORAF = "); X,e=json.JSONDecoder().raw_decode(W[i:])
def w(es,nl,en,de,fr,/,**k):
    d=dict(es=es,nl=nl,en=en,de=de,fr=fr); d.update({a+"~":b for a,b in k.items()}); return d
CAFE={"es":w("la empanada","de empanada (gevuld deegbroodje)","the empanada (filled pastry)","die Empanada (gefüllte Teigtasche)","l'empanada (chausson farci)",es=["empanada","empanadas"]),
 "de":w("la tarta de queso","de kwarktaart","the cheesecake","der Käsekuchen","le gâteau au fromage blanc",de=["Käsekuchen"]),
 "fr":w("la quiche","de quiche","the quiche","die Quiche","la quiche",fr=["quiche"]),
 "en":w("el scone (panecillo inglés)","de scone (Engels broodje)","the scone","der Scone (englisches Gebäck)","le scone (petit pain anglais)",en=["scone","scones"]),
 "nl":w("la tarta de Limburgo","de vlaai","the Limburg pie","der Limburger Obstkuchen","la tarte du Limbourg",nl=["vlaai","kersenvlaai"])}[L]
N={("cafe","1"):CAFE,("kennismaken","4"):w("practicar","oefenen","to practise","üben","s'entraîner",fr=["s'entraîner","entraîner"],en=["practise"]),
 ("kennismaken","3"):w("el libro","het boek","the book","das Buch","le livre",es=["libro"],nl=["boek"],en=["book"],de=["Buch"],fr=["livre"]),
 ("taxi","4"):w("el vecino","de buurman","the neighbour","der Nachbar","le voisin",es=["vecinos"],nl=["buren"],en=["neighbours"],de=["Nachbarn"],fr=["voisins"]),
 ("betalen","3"):w("la botella","de fles","the bottle","die Flasche","la bouteille",es=["botella"],nl=["fles"],en=["bottle"],de=["Flasche"],fr=["bouteille"]),
 ("uitnodiging","3"):w("el mercado","de markt","the market","der Markt","le marché",es=["mercado"],nl=["markt"],en=["market"],de=["Markt"],fr=["marché"])}
for (s,n),nw in N.items():
    l=X[s][n]; nm=[y[L] for y in l]; d=[k for k,y in enumerate(nm) if y in nm[:k]]
    if d: l[d[0]]=nw
W=W[:i]+json.dumps(X,ensure_ascii=False,separators=(",",":"))+W[i+e:]
# ===== hulp: niveau 2 praat zin voor zin
I=R("content.js"); U=R("i18n.js")
for x,y in (("Verdieping (persoonlijker)","Verdieping (persoonlijker, de ander praat zin voor zin)"),("Deeper (more personal)","Deeper (more personal, the other person speaks sentence by sentence)"),("Vertiefung (persönlicher)","Vertiefung (persönlicher, der andere spricht Satz für Satz)"),("Approfondissement (plus personnel)","Approfondissement (plus personnel, l'autre parle phrase par phrase)")):
    assert x in I and x in U,x
    A=A.replace(x,y); I=I.replace(x,y); U=U.replace(x,y)
for f,t in(("content.js",I),("i18n.js",U)): open(P(f),"w",encoding="utf8").write(t)
for f,t in(("oefenen.js",O),("app.js",A),("woorden-vooraf.js",W)): open(P(f),"w",encoding="utf8").write(t)
print("patch-inhoud (%s): klaar"%L)
