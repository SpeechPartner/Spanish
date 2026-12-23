#!/usr/bin/env python3
# Niveau 1 eenvoudiger, goede korte antwoorden goedkeuren, taalfouten, "Vloeiend" -> "Vlot" (23-12-2026). Na patch-leerlijn.
# Inhoud (blok-es.js) is alleen Spaans; de code werkt in elke app (een kort antwoord met ok: true).
import sys,os,json,re
D=sys.argv[1]; HIER=os.path.dirname(os.path.abspath(__file__))
F={k:os.path.join(D,"js",v) for k,v in dict(A="app.js",I="content.js",U="i18n.js",O="oefenen.js",W="woorden-vooraf.js").items()}
T={k:open(p,encoding="utf8").read() for k,p in F.items()}
if "var KORT = [" in T["O"]: sys.exit("patch-niveau1: al gedaan")
def v(k,a,b,n=1):
    c=T[k].count(a)
    if c!=n: sys.exit("patch-niveau1: %s: %d keer (verwacht %d): %r"%(F[k],c,n,a[:100]))
    T[k]=T[k].replace(a,b)
# ===== inhoud
v("O","\n  echteFouten();\n","\n"+open(os.path.join(HIER,"blok-es.js"),encoding="utf8").read()+"  echteFouten();\n")
T["O"]=T["O"].replace("Ahorita te lo","Enseguida te lo").replace("ahorita te lo","enseguida te lo").replace("¡Qué chévere!","¡Qué bien!")
v("O","als dat jou uitkomt","als dat je uitkomt")
assert not re.search("ahorita|chévere",T["O"],re.I)
# ===== naam van gespreksniveau 4
v("O",'{ nl: "Vloeiend", en: "Fluent", de: "Fließend", fr: "Courant" }','{ nl: "Vlot", en: "Confident", de: "Sicher", fr: "À l\'aise" }')
for k in "AIU":
    for a,b in (("en Vloeiend (diep","en Vlot (diep"),("tot Vloeiend.","tot Vlot."),("and Fluent (deep","and Confident (deep"),("to Fluent.","to Confident."),("und Fließend (tief","und Sicher (tief"),("bis Fließend.","bis Sicher."),("et Courant (profond","et À l'aise (profond"),("à Courant.","à À l'aise.")):
        T[k]=T[k].replace(a,b)
    assert "Vloeiend" not in T[k] and "Fließend" not in T[k],k
# ===== gesprek: een goed kort antwoord gaat gewoon verder
v("O","    if (opt.k === \"matig\") {\n      var b = sc","    if (opt.k === \"matig\" && !opt.ok) {\n      var b = sc")
v("O",'var volgende = opt.k === "goed" && beurt','var volgende = (opt.k === "goed" || opt.ok) && beurt')
v("A",'st.totaal++; if (opt.k === "goed") st.goed++;','st.totaal++; if (opt.k === "goed" || opt.ok) st.goed++;')
v("A",'if (opt.k !== "matig") mascotte(opt.k === "goed");','if (opt.k !== "matig" || opt.ok) mascotte(opt.k === "goed" || !!opt.ok);')
v("A",'''if (opt.k === "matig") st.matigen =''','''if (opt.k === "matig" && !opt.ok) st.matigen =''')
v("A",'else oefEindig(opt.k === "goed");','else oefEindig(opt.k === "goed" || !!opt.ok);')
v("A",'gl: opt.gl, gehoord: st.gehoord || null });','gl: opt.gl, langer: opt.ok ? opdGoed(sc.versies[st.versie][st.beurt]) : null, gehoord: st.gehoord || null });')
v("A",'''      if (x.me && x.gehoord) b.appendChild(''','''      if (x.me && x.langer) {
        var lg = el("div", "chat-tr oef-langer", "👍 " + L(m("Kort mag hier. Langer kan ook:", "Short is fine here. A longer answer:", "Kurz ist hier in Ordnung. Länger geht auch:", "Court, ça va ici. Plus long :")) + " " + oefNaam(x.langer.es));
        b.appendChild(lg);
      }
      if (x.me && x.gehoord) b.appendChild(''')
# ===== opdrachten
v("A",'function opdRol(k) { return k === "goed"','function opdRol(k, opt) { return opt && opt.ok ? L(m("Kort, maar goed", "Short, but fine", "Kurz, aber gut", "Court, mais bien")) : k === "goed"')
v("A",'return k === "goed" ? T("Dit antwoord past bij de vraag en','if (opt && opt.ok) return L(m("Op deze vraag is een kort antwoord heel gewoon. Met het langere antwoord oefen je meer.", "A short answer is quite normal for this question. With the longer answer you practise more.", "Auf diese Frage ist eine kurze Antwort ganz normal. Mit der längeren Antwort übst du mehr.", "À cette question, une réponse courte est tout à fait normale. Avec la réponse plus longue, tu t\'entraînes davantage."));\n    return k === "goed" ? T("Dit antwoord past bij de vraag en')
v("A",'opdRol(opt.k) + ": "','opdRol(opt.k, opt) + ": "')
v("A",'mascotte(opt.k === "goed"); render();\n      });\n      if (vt','mascotte(opt.k === "goed" || !!opt.ok); render();\n      });\n      if (vt')
v("A",'''fb.appendChild(el("div", gek.k === "goed" ? "ok" : "bad", gek.k === "goed" ? T("Goed!") : T(''','''fb.appendChild(el("div", gek.k === "goed" || gek.ok ? "ok" : "bad", gek.k === "goed" ? T("Goed!") : gek.ok ? L(m("Goed! Kort mag hier.", "Good! Short is fine here.", "Gut! Kurz ist hier in Ordnung.", "Bien ! Court, ça va ici.")) : T(''')
v("A","opdKies(opdBeurten(sc, opdNiv()))","opdKies(opdTeKort(sc, opdNiv()))")
v("A","  function opdGoed(b) {","  // Beurten waar een kort antwoord echt te kort is (voor de uitleg); zijn die er niet, dan alle beurten\n  function opdTeKort(sc, v) { var l = opdBeurten(sc, v), k = l.filter(function (b) { return !b.opts.some(function (o) { return o.ok; }); }); return k.length ? k : l; }\n  function opdGoed(b) {")
i=T["A"].index('T("Een goed antwoord past bij de vraag en vertelt iets meer.'); j=T["A"].index('ander niet.")',i)+len('ander niet.")')
T["A"]=T["A"][:i]+'''L(m("Een goed antwoord past bij de vraag en vertelt liefst iets meer. Op een duidelijke vraag (hoeveel personen, contant of met de kaart) mag het kort: Dos, por favor. Een antwoord is te kort als de ander nog niet weet wat je bedoelt of het gesprek stilvalt. Een antwoord dat niet past, begrijpt de ander niet.", "A good answer fits the question and preferably says a bit more. To a clear question (how many people, cash or card) short is fine: Dos, por favor. An answer is too short if the other person still doesn't know what you mean or the conversation stops. An answer that doesn't fit confuses the other person.", "Eine gute Antwort passt zur Frage und erzählt am besten etwas mehr. Auf eine klare Frage (wie viele Personen, bar oder mit Karte) darf sie kurz sein: Dos, por favor. Zu kurz ist sie, wenn der andere noch nicht weiß, was du meinst, oder das Gespräch stockt. Eine Antwort, die nicht passt, versteht der andere nicht.", "Une bonne réponse correspond à la question et en dit de préférence un peu plus. À une question claire (combien de personnes, espèces ou carte), une réponse courte suffit : Dos, por favor. Elle est trop courte si l'autre ne sait pas encore ce que tu veux dire ou si la conversation s'arrête. Une réponse hors sujet n'est pas comprise."))'''+T["A"][j:]
# ===== hulp
for a,b in (("Geef je een te kort antwoord, dan","Op een duidelijke vraag mag het kort: Dos, por favor. Geef je een te kort antwoord, dan"),("If your answer is too short, the","To a clear question, short is fine: Dos, por favor. If your answer is too short, the"),("Ist deine Antwort zu kurz, stellt","Auf eine klare Frage darf sie kurz sein: Dos, por favor. Ist deine Antwort zu kurz, stellt"),("Si ta réponse est trop courte, l'autre","À une question claire, une réponse courte suffit : Dos, por favor. Si ta réponse est trop courte, l'autre")): v("I",a,b)
# ===== woorden: geen dubbele meer
i=T["W"].index("var WOORDEN_VOORAF = ")+len("var WOORDEN_VOORAF = "); W,e=json.JSONDecoder().raw_decode(T["W"][i:])
N={("cafe","1"):dict(es="la empanada",**{"es~":["empanada","empanadas"]},nl="de empanada (gevuld deegbroodje)",en="the empanada (filled pastry)",de="die Empanada (gefüllte Teigtasche)",fr="l'empanada (chausson farci)"),
 ("kennismaken","4"):dict(es="practicar",nl="oefenen",en="to practise",de="üben",fr="pratiquer"),
 ("taxi","4"):dict(es="el vecino",**{"es~":["vecinos"]},nl="de buurman",en="the neighbour",de="der Nachbar",fr="le voisin"),
 ("betalen","3"):dict(es="la botella",**{"es~":["botella"]},nl="de fles",en="the bottle",de="die Flasche",fr="la bouteille"),
 ("uitnodiging","3"):dict(es="el barrio",**{"es~":["barrio"]},nl="de wijk",en="the neighbourhood",de="das Viertel",fr="le quartier")}
for (s,n),w in N.items():
    l=W[s][n]; namen=[x["es"] for x in l]; d=[k for k,x in enumerate(namen) if x in namen[:k]]; assert len(d)==1,(s,n,namen); l[d[0]]=w
for x in W["wonen"]["1"]:
    if x["es"]=="la luz": x["nl"]="de stroom, het licht"; x["en"]="the electricity, the light"; x["de"]="der Strom, das Licht"; x["fr"]="l'électricité, la lumière"
T["W"]=T["W"][:i]+json.dumps(W,ensure_ascii=False,separators=(",",":"))+T["W"][i+e:]
for k,p in F.items(): open(p,"w",encoding="utf8").write(T[k])
print("patch-niveau1: klaar")
