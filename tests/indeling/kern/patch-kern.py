#!/usr/bin/env python3
# Zeg het zelf, eigen fouten, lastige punten en Let op (24-12-2026)
import sys,os,shutil,re
D=sys.argv[1]; H=os.path.dirname(os.path.abspath(__file__)); F={k:os.path.join(D,v) for k,v in dict(A="js/app.js",I="js/content.js",X="index.html",S="sw.js",C="css/app.css").items()}
T={k:open(p,encoding="utf8").read() for k,p in F.items()}
if "function kpView(" in T["A"]: sys.exit("patch-kern: al gedaan")
def v(k,a,b,n=1):
    c=T[k].count(a)
    if c!=n: sys.exit("patch-kern: %s: %d keer (verwacht %s): %r"%(F[k],c,n,a[:110]))
    T[k]=T[k].replace(a,b)
shutil.copy(os.path.join(H,"kern.js"),os.path.join(D,"js","kern.js"))
v("X",'<script src="js/regels-extra.js"></script>','<script src="js/regels-extra.js"></script>\n<script src="js/kern.js"></script>')
v("S",'  "./js/regels-extra.js",','  "./js/regels-extra.js",\n  "./js/kern.js",')
v("A","  function viewLeerpad() {\n    if (SB && S.sb) return sbView();",open(os.path.join(H,"app-kern.js"),encoding="utf8").read()+"  function viewLeerpad() {\n    if (SB && S.sb) return sbView();\n    if (KP.length && S.kp) return kpView();")
v("A","    if (SB) w.appendChild(sbKaart());\n","    if (SB) w.appendChild(sbKaart());\n    if (KP.length) w.appendChild(kpKaart());\n")
v("A","    w.appendChild(herhaalKaart());\n","    w.appendChild(herhaalKaart());\n    var fk = foutenKaart(); if (fk) w.appendChild(fk);\n")
v("A","    if (lpHeeftBasis(sc.id)) w.appendChild(lpBasisKaart(sc));\n","    var lo = letOpKaart(sc.id); if (lo) w.appendChild(lo);\n    if (lpHeeftBasis(sc.id)) w.appendChild(lpBasisKaart(sc));\n")
# de nieuwe stap
v("A",'"verbeter", "volgorde"];','"verbeter", "volgorde", "zelf"];',2)
# OPD_V2 is de oude indeling van bewaarde voortgang en blijft gelijk
T["A"]=re.sub(r'(var OPD_V2 = \[[^\]]*), "zelf"\]',r'\1]',T["A"])
v("A",'van: "volgorde", tot: null },','van: "volgorde", tot: "zelf" },\n    { id: "zelf", icoon: "🎤", naam: m("Zeg het zelf", "Say it yourself", "Sag es selbst", "Dis-le toi-même"), uit: m("Je ziet wat je wilt zeggen. Zeg of typ de zin en vergelijk met het voorbeeld.", "You see what you want to say. Say or type the sentence and compare it with the example.", "Du siehst, was du sagen willst. Sag oder tippe den Satz und vergleiche ihn mit dem Beispiel.", "Tu vois ce que tu veux dire. Dis ou écris la phrase et compare avec l\'exemple."), van: "zelf", tot: null },')
v("A",'van: "volgorde", tot: "volgorde" }','van: "volgorde", tot: "volgorde" },\n    { id: "zelf", icoon: "🎤", naam: m("Zeg het zelf", "Say it yourself", "Sag es selbst", "Dis-le toi-même"), van: "zelf", tot: "zelf" }')
v("A","verbeter: 2, volgorde: 2 }","verbeter: 2, volgorde: 2, zelf: 3 }")
v("A",'    } else if (soort === "verbeter") {\n','    } else if (soort === "zelf") {\n      w.appendChild(opdZelf(sc));\n    } else if (soort === "verbeter") {\n')
v("A","o.chips = null; o.item = null; render(); }","o.chips = null; o.item = null; o.zelf = null; render(); }")
# opnemen buiten Praten: na afloop op dezelfde pagina blijven
n=T["A"].count('go("gesprek"); scrollGesprekEnd();'); assert n>=8,n
T["A"]=T["A"].replace('go("gesprek"); scrollGesprekEnd();','naarMic();')
v("A","  var micDoel = null;\n",'  var micDoel = null;\n  function naarMic() { if (micDoel && micDoel.blijf) { micDoel.blijf(); return; } go("gesprek"); scrollGesprekEnd(); }\n')
v("A","    if (micDoel && micDoel.onText) micDoel.onText(t);","    if (micDoel && micDoel.onText) micDoel.onText(t);")
# eigen fouten onthouden
v("A",'    if (opt.k === "fout") st.fouten = (st.fouten || 0) + 1;','    if (opt.k === "fout") { st.fouten = (st.fouten || 0) + 1; mijnFout(opt.echt, opt.gl); }')
i=T["A"].index("  function opdFoutZoek("); j=T["A"].index('mascotte(opt.k === "goed"); render();',i); assert j-i<2500
T["A"]=T["A"][:j]+'mascotte(opt.k === "goed"); if (opt.k === "fout") mijnFout(x.echt, x.goed.gl); render();'+T["A"][j+len('mascotte(opt.k === "goed"); render();'):]
v("A",'o.keuze = i; mascotte(opt.k === "goed" || !!opt.ok); render();','o.keuze = i; mascotte(opt.k === "goed" || !!opt.ok); if (opt.k === "fout") mijnFout(opt.echt, opt.gl); render();')
# hulpteksten: zes stappen
for k in "AI":
    for a,b in (("in vijf korte stappen","in zes korte stappen"),("in five short steps","in six short steps"),("in fünf kurzen Schritten","in sechs kurzen Schritten"),("en cinq courtes étapes","en six courtes étapes"),
      ("in vijf stappen","in zes stappen"),("in five steps","in six steps"),("in fünf Schritten","in sechs Schritten"),("en cinq étapes","en six étapes"),("de vijf stappen","de zes stappen"),("the five steps","the six steps"),("die fünf Schritte ","die sechs Schritte "),("les cinq étapes","les six étapes"),
      ("Woordvolgorde en het Oefengesprek","Woordvolgorde, Zeg het zelf en het Oefengesprek")): T[k]=T[k].replace(a,b)
    T[k]=re.sub(r"(Word order) and the Practice",r"\1, Say it yourself and the Practice",T[k])
    T[k]=re.sub(r"(Wortstellung) und das Übungs",r"\1, Sag es selbst und das Übungs",T[k])
    T[k]=re.sub(r"(Ordre des mots) et la Conv",r"\1, Dis-le toi-même et la Conv",T[k])
HULP=[("Zeg het zelf: je ziet wat je wilt zeggen, spreekt of typt de zin en vergelijkt hem met het voorbeeld. Groen is goed, oranje bijna, rood nog niet. Met Hulp zie je het begin van de zin.",
 "Say it yourself: you see what you want to say, say or type the sentence and compare it with the example. Green is right, orange almost, red not yet. Hint shows the beginning of the sentence.",
 "Sag es selbst: Du siehst, was du sagen willst, sprichst oder tippst den Satz und vergleichst ihn mit dem Beispiel. Grün ist richtig, Orange fast, Rot noch nicht. Hilfe zeigt den Anfang des Satzes.",
 "Dis-le toi-même : tu vois ce que tu veux dire, tu dis ou écris la phrase et tu la compares avec l'exemple. Vert : juste, orange : presque, rouge : pas encore. Aide montre le début de la phrase."),
("Lastige punten: per taalregel een korte uitleg en acht zinnen met een open plek. Met zes goed is het punt klaar. Bij elk onderwerp staat ook een kaart Let op met woorden die in jouw taal iets anders lijken te betekenen.",
 "Tricky points: for each language rule a short explanation and eight sentences with a gap. Six correct completes the point. Each topic also has a Watch out card with words that seem to mean something else in your language.",
 "Schwierige Punkte: pro Sprachregel eine kurze Erklärung und acht Sätze mit einer Lücke. Mit sechs richtigen ist der Punkt geschafft. Bei jedem Thema steht auch eine Karte Achtung mit Wörtern, die in deiner Sprache etwas anderes zu bedeuten scheinen.",
 "Points difficiles : pour chaque règle, une courte explication et huit phrases à trou. Avec six bonnes réponses, le point est terminé. Chaque thème a aussi une carte Attention avec des mots qui semblent vouloir dire autre chose dans ta langue."),
("Jouw fouten: een fout uit een gesprek of opdracht komt bij Vandaag terug na 1, 2, 4, 8 en 16 dagen, zo mogelijk met een andere zin over dezelfde regel. Vijf keer goed, dan is hij weg.",
 "Your mistakes: a mistake from a conversation or exercise comes back in Today after 1, 2, 4, 8 and 16 days, where possible with another sentence for the same rule. Five times right and it's gone.",
 "Deine Fehler: Ein Fehler aus einem Gespräch oder einer Aufgabe kommt bei Heute nach 1, 2, 4, 8 und 16 Tagen zurück, wenn möglich mit einem anderen Satz zur selben Regel. Fünfmal richtig, dann ist er weg.",
 "Tes erreurs : une erreur d'une conversation ou d'un exercice revient dans Aujourd'hui après 1, 2, 4, 8 et 16 jours, si possible avec une autre phrase sur la même règle. Cinq fois juste et elle disparaît.")]
import json
h=["m("+", ".join(json.dumps(x,ensure_ascii=False) for x in r)+")" for r in HULP]
v("A",'          m("De stap met de gekleurde rand is de volgende. Tik op Start.",',"".join("          "+x+",\n" for x in h)+'          m("De stap met de gekleurde rand is de volgende. Tik op Start.",')
v("I",'    m("Leren: kies een onderwerp. Per onderwerp leer je in zes stappen:',"".join("    "+x+",\n" for x in h)+'    m("Leren: kies een onderwerp. Per onderwerp leer je in zes stappen:')
T["C"]+='''
/* Zeg het zelf, lastige punten, jouw fouten, let op */
.zelf-vorm { display: flex; gap: 8px; margin: 10px 0; }
.zelf-vorm input { flex: 1; min-width: 0; min-height: 44px; padding: 8px 12px; border: 2px solid var(--line); border-radius: 12px; background: var(--card); color: inherit; font: inherit; font-size: 16px; }
.zelf-vorm input::placeholder { color: inherit; opacity: .7; }
.th-donker #view .card .ok { color: #6fdc9a; }
.th-donker #view .card .bad { color: #ff9b92; }
.zelf-begin { margin: 8px 0; letter-spacing: .5px; }
.gat-zin { font-size: 19px; margin: 6px 0; }
.let-op .line-row { border-top: 1px solid var(--line); padding: 8px 0; }
'''
for k,p in F.items(): open(p,"w",encoding="utf8").write(T[k])
print("patch-kern: klaar")
