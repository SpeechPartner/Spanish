#!/usr/bin/env python3
# Ronde 1: klaar betekent gekund, automatisch herhalen, hulp in drie treden (24-12-2026)
import sys,os,re,json
D=sys.argv[1]; H=os.path.dirname(os.path.abspath(__file__)); F={k:os.path.join(D,v) for k,v in dict(A="js/app.js",I="js/content.js",C="css/app.css").items()}
T={k:open(p,encoding="utf8").read() for k,p in F.items()}
if "function lpStand(" in T["A"]: sys.exit("patch-ronde1: al gedaan")
def v(k,a,b,n=1):
    c=T[k].count(a)
    if c!=n: sys.exit("patch-ronde1: %s: %d keer (verwacht %s): %r"%(F[k],c,n,a[:110]))
    T[k]=T[k].replace(a,b)
def weg(naam):
    r=re.compile(r"\n  function "+naam+r"\((?:[^\n]*\}(?=\n)|[^\n]*\n(?:(?!  \}\n)[^\n]*\n)*  \}(?=\n))"); x=r.findall(T["A"])
    if len(x)!=1: sys.exit("patch-ronde1: functie %s %d keer"%(naam,len(x)))
    T["A"]=r.sub("",T["A"])
for f in ("lpKlaar","opdVerder","opdNogEens","opdKeuzeKnoppen","zelfScore","opdZelf"): weg(f)
v("A","  function viewLeerpad() {\n",open(os.path.join(H,"app-ronde1.js"),encoding="utf8").read()+"  function viewLeerpad() {\n")
v("A","var r = { stap: Math.max(oud.stap || 0, stap), klaar: !!(oud.klaar || klaar) };","var r = Object.assign({}, oud, { stap: Math.max(oud.stap || 0, stap), klaar: !!(oud.klaar || klaar) });   // met de resultaten per opdracht (s, o)")
v("A","if (i > 0) opdBewaar(id, i, false, v);","if (i > 0) { opdSchrijf(id, v, \"woordinvul\", 1, 1); opdBewaar(id, i, false, v); }")
# eerst wat nog niet gedaan is, daarna wat nog oefening nodig heeft, dan pas een niveau hoger
v("A","    for (var v = nivStart(); v <= top; v++) for (var i = 0; i < ids.length; i++) {\n      if (v > OEFEN.aantal(ids[i])) continue;\n      for (var k = 0; k < LP_STAPPEN.length; k++) if (!lpKlaar(ids[i], LP_STAPPEN[k], v)) return { id: ids[i], st: LP_STAPPEN[k], v: v };\n    }",
"""    for (var v = nivStart(); v <= top; v++) for (var ronde = 0; ronde < 2; ronde++) for (var i = 0; i < ids.length; i++) {
      if (v > OEFEN.aantal(ids[i])) continue;
      for (var k = 0; k < LP_STAPPEN.length; k++) if (lpStand(ids[i], LP_STAPPEN[k], v).st === (ronde ? "nog" : "")) return { id: ids[i], st: LP_STAPPEN[k], v: v, nog: !!ronde };
    }""")
v("A",'      vk.appendChild(el("div", "oef-niv", oefNivTekst(vg.v, OEFEN.aantal(vg.id))));','      vk.appendChild(el("div", "oef-niv", oefNivTekst(vg.v, OEFEN.aantal(vg.id)) + (vg.nog ? " · " + lpNogTekst(lpStand(vg.id, vg.st, vg.v)) : "")));')
# begin bij het eerste deel dat nog niet lukt als alles al langs is geweest
v("A","(st.klaar ? 0 : Math.min(st.stap || 0, OPD_STAPPEN.length - 1))","(st.klaar ? 0 : (st.stap || 0) < OPD_STAPPEN.length ? st.stap || 0 : opdEerste(id, nv))")
v("A","  function opdNieuw() {","  function opdEerste(id, v) { var l = opdStappenLp().filter(function (x) { return !lpKlaar(id, x, v); }); return l.length ? OPD_STAPPEN.indexOf(l[0].van) : 0; }\n  function opdNieuw() {")
# onderwerp: gekund, nog oefenen of nog niet gedaan
v("A","      var klaar = lpKlaar(sc.id, st, nv);\n      if (!klaar && !volgende) volgende = st;","      var stand = lpStand(sc.id, st, nv), klaar = stand.st === \"klaar\", nog = stand.st === \"nog\";\n      if (volg1 === st) volgende = st;")
v("A","    var volgende = null;\n    LP_STAPPEN.forEach(function (st, i) {","    var volgende = null, volg1 = LP_STAPPEN.filter(function (x) { return !lpStand(sc.id, x, nv).st; })[0] || LP_STAPPEN.filter(function (x) { return !lpKlaar(sc.id, x, nv); })[0];\n    LP_STAPPEN.forEach(function (st, i) {")
v("A",'"card lp-stap" + (klaar ? " klaar" : "")','"card lp-stap" + (klaar ? " klaar" : nog ? " nog" : "")')
v("A",'klaar ? "✓" : String(i + 1)','klaar ? "✓" : nog ? "↻" : String(i + 1)')
v("A",'      k.appendChild(el("div", "nl", L(st.uit)));\n      k.appendChild(btn(klaar ?','      k.appendChild(el("div", "nl", L(st.uit)));\n      if (nog) k.appendChild(el("div", "lp-nog", lpNogTekst(stand)));\n      k.appendChild(btn(klaar || nog ?')
# elk antwoord telt mee
i=T["A"].index("  function opdAntwoord("); j=T["A"].index("  window.OPD_TEST"); x=T["A"][i:j]
x,n=re.subn(r'(o\.keuze = i; )(mascotte\((.*?)\);)(?= (?:if \(opt\.k === "fout"\)|render\(\)))',r'\1\2 opdUitslag(\3);',x)
x,n2=re.subn(r'mascotte\(goedGelegd\);','mascotte(goedGelegd); opdUitslag(goedGelegd);',x)
if (n,n2)!=(5,1): sys.exit("patch-ronde1: antwoorden %d %d"%(n,n2))
T["A"]=T["A"][:i]+x+T["A"][j:]
# een ronde vragen bij Woorden en Woordvolgorde, zodat een vinkje iets betekent
v("A",'    var o = S.opd, soort = OPD_STAPPEN[o.stap], w = el("div"), max = OEFEN.aantal(sc);\n','    var o = S.opd, soort = OPD_STAPPEN[o.stap], w = el("div"), max = OEFEN.aantal(sc);\n    if (soort !== "zelf") o.rt = 1;\n    function vraagNr() { if (o.rt < 2) return; var a = o.r && o.r.st === soort ? o.r.n + (o.keuze === null ? 1 : 0) : 1; w.appendChild(el("div", "oef-niv opd-vraagnr", L(m("Vraag", "Question", "Frage", "Question")) + " " + (a > o.rt ? 1 : a) + " " + T("van") + " " + o.rt)); }\n')
v("A","      var it = items[(o.o + o.n) % items.length];\n","      o.rt = Math.min(4, items.length); vraagNr();\n      var it = items[(o.o + o.n) % items.length];\n")
v("A","      var item = opdKies(opdVolgordeZinnen(sc, opdNiv()));\n      if (!item) { w.appendChild(opdKeuzeKnoppen()); return w; }\n","      var vz = opdVolgordeZinnen(sc, opdNiv()), item = opdKies(vz);\n      if (!item) { w.appendChild(opdKeuzeKnoppen()); return w; }\n      o.rt = Math.min(3, vz.length); vraagNr();\n")
v("A","woordinvul: 2, uitleg1","woordinvul: 3, uitleg1"); v("A","volgorde: 2, zelf: 3 }","volgorde: 3, zelf: 3 }")
v("A","      w.appendChild(opdStapView(sc));\n      return w;","      if (o.meld) w.appendChild(opdMeld(sc, o.meld));\n      w.appendChild(opdStapView(sc));\n      return w;")
v("A",'        k.appendChild(el("div", "ok", T("Klaar met dit onderwerp! Oefen het nu in een echt gesprek: de stap Oefengesprek.")));','        var open = opdStappenLp().filter(function (x) { return !lpKlaar(sc.id, x, opdNiv()); });\n        k.appendChild(el("div", open.length ? "" : "ok", open.length ? L(m("Dit kun je nog oefenen. Doorgaan naar het gesprek mag ook.", "You can still practise this. You may also go on to the conversation.", "Das kannst du noch üben. Du darfst auch zum Gespräch weitergehen.", "Tu peux encore travailler ceci. Tu peux aussi passer à la conversation.")) : T("Klaar met dit onderwerp! Oefen het nu in een echt gesprek: de stap Oefengesprek.")));\n        open.forEach(function (x) { k.appendChild(opdMeld(sc, x)); });')
v("A","    w.appendChild(herhaalKaart());\n","    var zk = zinnenKaart(); if (zk) w.appendChild(zk);\n    w.appendChild(herhaalKaart());\n")
# hulpteksten
OUD=[" Met Hulp zie je het begin van de zin."," Hint shows the beginning of the sentence."," Hilfe zeigt den Anfang des Satzes."," Aide montre le début de la phrase."]
NW=[" Hulp gaat in drie treden: een tip, het begin van de zin, en dan de hele zin. Verstond de app je verkeerd, tik dan op Ik zei het goed."," Help comes in three steps: a hint, the beginning of the sentence, then the whole sentence. If the app misheard you, tap I said it right."," Hilfe kommt in drei Stufen: ein Tipp, der Anfang des Satzes und dann der ganze Satz. Hat die App dich falsch verstanden, tippe auf Ich habe es richtig gesagt."," L'aide vient en trois étapes : un indice, le début de la phrase, puis la phrase entière. Si l'application t'a mal compris, touche Je l'ai bien dit."]
for k in "AI":
    for a,b in zip(OUD,NW): v(k,a,b)
v("A","  window.OPD_TEST = { stappen","  window.OPD_TEST = { naam: opdNaam, naamL: opdNaamL, stappen")
HULP=[("Een stap bij Leren krijgt een vinkje als je hoogstens één fout maakt. Anders staat er ↻ Nog oefenen. Je mag altijd doorgaan en het later nog eens doen. Wat je al gedaan had, blijft staan.",
"A step in Learn gets a tick when you make at most one mistake. Otherwise it says ↻ Keep practising. You can always go on and do it again later. What you had already done stays.",
"Ein Schritt bei Lernen bekommt ein Häkchen, wenn du höchstens einen Fehler machst. Sonst steht dort ↻ Noch üben. Du kannst immer weitermachen und es später wiederholen. Was du schon geschafft hattest, bleibt.",
"Une étape dans Apprendre est cochée si tu fais une erreur au maximum. Sinon, elle indique ↻ À retravailler. Tu peux toujours continuer et y revenir plus tard. Ce que tu avais déjà fait est conservé."),
("Lukt het nog? (bij Vandaag): zinnen uit Zeg het zelf komen vanzelf terug na 1, 2, 4, 8 en 16 dagen, hoogstens acht per dag. Goed: een stap verder. Met hulp goed: nog eens met dezelfde tussentijd. Fout: morgen weer.",
"Can you still do it? (in Today): sentences from Say it yourself come back on their own after 1, 2, 4, 8 and 16 days, at most eight a day. Right: one step further. Right with help: once more after the same interval. Wrong: again tomorrow.",
"Klappt es noch? (bei Heute): Sätze aus Sag es selbst kommen von allein nach 1, 2, 4, 8 und 16 Tagen zurück, höchstens acht pro Tag. Richtig: eine Stufe weiter. Mit Hilfe richtig: noch einmal im selben Abstand. Falsch: morgen wieder.",
"Tu sais encore ? (dans Aujourd'hui) : les phrases de Dis-le toi-même reviennent toutes seules après 1, 2, 4, 8 et 16 jours, huit par jour au maximum. Juste : une étape de plus. Juste avec aide : encore une fois après le même délai. Faux : de nouveau demain.")]
h=["m("+", ".join(json.dumps(x,ensure_ascii=False) for x in r)+")" for r in HULP]
for k,ins in (("A","          "),("I","    ")): v(k,ins+'m("Lastige punten: per taalregel',"".join(ins+x+",\n" for x in h)+ins+'m("Lastige punten: per taalregel')
for k in "AI":
    for a,b in (("de vijfde stap","de zesde stap"),("the fifth step","the sixth step"),("der fünfte Schritt","der sechste Schritt"),("la cinquième étape","la sixième étape")): T[k]=T[k].replace(a,b)
T["C"]+='''
/* Ronde 1: gekund of nog oefenen, hulp in treden, lukt het nog */
.lp-stap.nog .lp-nr { background: #b9770e; color: #fff; border-color: #b9770e; }
.lp-nog { font-weight: 700; margin-top: 4px; }
.zelf-hint { margin: 8px 0; font-weight: 600; }
.zelf-heel { font-size: 18px; }
.zelf-terug { margin-top: 8px; }
.opd-meld { padding: 10px 14px; }
'''
for k,p in F.items(): open(p,"w",encoding="utf8").write(T[k])
print("patch-ronde1: klaar")
