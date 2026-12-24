#!/usr/bin/env python3
# Ronde 3: onverwachte wending, echt lezen, Mijn taaloverzicht (24-12-2026)
import sys,os,json,shutil
D=sys.argv[1]; H=os.path.dirname(os.path.abspath(__file__)); F={k:os.path.join(D,v) for k,v in dict(A="js/app.js",I="js/content.js",C="css/app.css",X="index.html",S="sw.js").items()}
T={k:open(p,encoding="utf8").read() for k,p in F.items()}
if "function wendView(" in T["A"]: sys.exit("patch-ronde3: al gedaan")
def v(k,a,b,n=1):
    c=T[k].count(a)
    if c!=n: sys.exit("patch-ronde3: %s: %d keer (verwacht %s): %r"%(F[k],c,n,a[:110]))
    T[k]=T[k].replace(a,b)
shutil.copy(os.path.join(H,"extra.js"),os.path.join(D,"js","extra.js"))
v("X",'<script src="js/doelen.js"></script>','<script src="js/doelen.js"></script>\n<script src="js/extra.js"></script>')
v("S",'  "./js/doelen.js",','  "./js/doelen.js",\n  "./js/extra.js",')
v("A","  function viewLeerpad() {\n",open(os.path.join(H,"app-ronde3.js"),encoding="utf8").read()+"  function viewLeerpad() {\n    if (EX && S.ex && OEFEN.scene(S.ex.id)) return exView();\n    if (S.ov) return ovView();\n")
# op de onderwerppagina, na de zes stappen
a='(volgende === st ? "primary " : "") + "small lp-start", function () { if (nv === lpNiv(sc.id)) S.lpNivK = null; lpStart(sc.id, st, nv); }));\n      w.appendChild(k);\n    });\n'
v("A",a,a+'    ["wending", "lezen"].forEach(function (s) { var x = exKaart(s, sc.id); if (x) w.appendChild(x); });\n')
# na een gehaald gesprek
v("A",'    var row = el("div", "chips");\n    row.appendChild(btn(T("Opnieuw"), "small", function () { oefStart(sc.id); }));','    if (EX && st.afgerond && st.res && st.res.behaald && !exKlaar("wending", sc.id)) card.appendChild(btn(wendNaam() + " →", "small oef-wending", function () { exOpen("wending", sc.id); }));\n    var row = el("div", "chips");\n    row.appendChild(btn(T("Opnieuw"), "small", function () { oefStart(sc.id); }));')
v("A",'function () { S.lMode = "voortgang"; go("leren"); }]\n    ].forEach','function () { S.lMode = "voortgang"; go("leren"); }],\n     ["📄", m("Mijn taaloverzicht", "My language overview", "Meine Sprachübersicht", "Mon bilan de langue"), function () { S.ex = null; S.ov = true; S.ovFout = ""; go("leerpad"); window.scrollTo(0, 0); }]\n    ].forEach')
v("A",'if (d.id === "leren" && S.tab === "leerpad") S.lpOpen = null;','if (d.id === "leren" && S.tab === "leerpad") S.lpOpen = null; S.ex = null; S.ov = null;')
v("A","  window.OPD_TEST = {","  window.OPD_TEST = { pdf: function () { var o = ovRegels(); return Array.from(pdfMaak(o.r, o.r[0][1])); },")
HULP=[("Onverwachte wending: heb je het oefengesprek van een onderwerp gehaald, dan kun je het nog eens doen terwijl er iets anders loopt: je kamer is niet klaar of je kaart wordt geweigerd. Je kiest eerst een antwoord en zegt daarna zelf iets.",
"Unexpected twist: once you've passed a topic's practice conversation, you can do it again while something goes differently: your room isn't ready or your card is declined. First you choose an answer, then you say something yourself.",
"Unerwartete Wendung: Hast du das Übungsgespräch eines Themas geschafft, kannst du es noch einmal machen, während etwas anders läuft: Dein Zimmer ist nicht fertig oder deine Karte wird abgelehnt. Erst wählst du eine Antwort, dann sagst du selbst etwas.",
"Imprévu : quand tu as réussi la conversation d'un thème, tu peux la refaire avec un changement : ta chambre n'est pas prête ou ta carte est refusée. Tu choisis d'abord une réponse, puis tu dis quelque chose toi-même."),
("Echt lezen: bij elk onderwerp een bord, menukaart, bericht of etiket met twee vragen. Na de vragen zie je de vertaling.",
"Real-life reading: each topic has a sign, menu, message or label with two questions. After the questions you see the translation.",
"Echte Texte lesen: Bei jedem Thema gibt es ein Schild, eine Karte, eine Nachricht oder ein Etikett mit zwei Fragen. Nach den Fragen siehst du die Übersetzung.",
"Lire pour de vrai : chaque thème propose un panneau, une carte, un message ou une étiquette avec deux questions. Après les questions, tu vois la traduction."),
("Mijn taaloverzicht (bij Leren): een pagina met wat je zelf zonder hulp zei en wat je haalde, met de datum. Je bewaart of deelt hem als pdf. De app maakt de pdf op je toestel en stuurt niets op.",
"My language overview (in Learn): a page with what you said without help and what you passed, with dates. You save or share it as a PDF. The app makes the PDF on your device and sends nothing.",
"Meine Sprachübersicht (bei Lernen): eine Seite mit dem, was du ohne Hilfe gesagt und geschafft hast, mit Datum. Du speicherst oder teilst sie als PDF. Die App erstellt die PDF auf deinem Gerät und verschickt nichts.",
"Mon bilan de langue (dans Apprendre) : une page avec ce que tu as dit sans aide et ce que tu as réussi, avec les dates. Tu l'enregistres ou la partages en PDF. L'application crée le PDF sur ton appareil et n'envoie rien.")]
h=["m("+", ".join(json.dumps(x,ensure_ascii=False) for x in r)+")" for r in HULP]
for k,ins in (("A","          "),("I","    ")): v(k,ins+'m("Lastige punten: per taalregel',"".join(ins+x+",\n" for x in h)+ins+'m("Lastige punten: per taalregel')
T["C"]+='''
/* Ronde 3: wending, echt lezen, taaloverzicht */
.ex .chat-b { width: fit-content; max-width: 90%; margin-bottom: 8px; }
.ex .chat-b.me { margin-left: auto; }
.ex-nu { margin-top: 14px; font-weight: 700; }
.ex-vertaal { margin: 4px 0 10px; }
.ex-vert { margin: 4px 0 10px; }
.lees-tekst { font-size: 18px; line-height: 1.5; }
.lees-regel { padding: 6px 0; border-top: 1px dashed var(--line); }
.lees-regel.eerste { border-top: 0; font-weight: 700; }
.lees-bord { border-width: 4px; text-align: center; }
.lees-etiket { border-style: dashed; }
.lees-bericht { border-radius: 18px 18px 18px 4px; }
.lees-vraag { font-size: 18px; font-weight: 700; }
.ov-naam { display: block; font-weight: 700; }
.ov-naam input { display: block; width: 100%; box-sizing: border-box; margin: 6px 0 12px; min-height: 44px; padding: 8px 12px; border: 2px solid var(--line); border-radius: 12px; background: var(--card); color: inherit; font: inherit; font-size: 16px; }
.ov-o { font-weight: 700; margin-top: 12px; }
.ov-r { margin: 3px 0; }
.ov-n { font-size: 13px; margin-top: 8px; }
'''
for k,p in F.items(): open(p,"w",encoding="utf8").write(T[k])
print("patch-ronde3: klaar")
