#!/usr/bin/env python3
# Eigen niveau (23-12-2026): vier keuzes in gewone taal, in de introductie (alleen bij Leren en Gesprekken), bij Leren en bij Instellingen.
# Bepaalt alleen waar Leren en de oefengesprekken beginnen; er wordt niets verborgen en bestaande voortgang blijft staan.
import sys,os
D=sys.argv[1]; P=lambda *x: os.path.join(D,*x)
F={k:P(*v) for k,v in dict(A=("js","app.js"),O=("js","oefenen.js"),H=("index.html",),C=("css","app.css"),I=("js","content.js")).items()}
T={k:open(p,encoding="utf8").read() for k,p in F.items()}
if "nivKeuze" in T["A"]: sys.exit("patch-niveau: al gedaan")
def v(k,a,b,n=1):
    c=T[k].count(a)
    if c!=n: sys.exit("patch-niveau: %s: %d keer (verwacht %d): %r"%(F[k],c,n,a[:90]))
    T[k]=T[k].replace(a,b)
# --- oefengesprekken: een gesprek dat je nog nooit deed, begint op je eigen niveau
v("O","  // Niveau dat je nu krijgt\n  function versie(opslag, id) { return stand(opslag, id).niveau; }","""  // Niveau dat je nu krijgt
  function versie(opslag, id) { return stand(opslag, id).niveau; }
  // Startniveau volgens de keuze van de gebruiker (js/app.js, nivKeuze); geldt alleen voor gesprekken zonder resultaat
  var START = 1;
  function zetStart(n) { START = Math.max(1, Math.min(4, n || 1)); }""")
i=T["O"].index("function stand(opslag, id)"); j=T["O"].index("if (!r)",i); print("  stand:",T["O"][j:j+60].split("\n")[0]); e=T["O"].index(";",j)
assert T["O"][j:e+1].replace(" ","") in ("if(!r)returnst;",), T["O"][j:e+1]
T["O"]=T["O"][:j]+"if (!r) { st.niveau = Math.min(START, max); return st; }"+T["O"][e+1:]
v("O","if (st.niveau > MIN_VERS) v.verdieping++;","if (st.keer && st.niveau > MIN_VERS) v.verdieping++;")
v("O","versie: versie,","versie: versie, zetStart: zetStart,")
# --- app
v("A","  function lpMin(st) {",'''  // ---- Eigen niveau: 0 nog nooit, 1 beginner, 2 halfgevorderd, 3 gevorderd; null = nog niet gekozen
  var NIV = [
    { icoon: "🌱", erk: "A1", start: 1, stap: 0, naam: m("Ik heb het nog nooit gesproken", "I have never spoken it", "Ich habe es noch nie gesprochen", "Je ne l'ai jamais parlé"), kort: m("Nog nooit gesproken", "Never spoken", "Noch nie gesprochen", "Jamais parlé"), uit: m("Je begint met de kortste zinnen, woord voor woord uitgelegd.", "You start with the shortest sentences, explained word by word.", "Du beginnst mit den kürzesten Sätzen, Wort für Wort erklärt.", "Tu commences par les phrases les plus courtes, expliquées mot à mot.") },
    { icoon: "🙂", erk: "A1–A2", start: 1, stap: 0, naam: m("Beginner", "Beginner", "Anfänger", "Débutant"), kort: m("Beginner", "Beginner", "Anfänger", "Débutant"), uit: m("Ik ken wat woorden en zinnen.", "I know some words and sentences.", "Ich kenne einige Wörter und Sätze.", "Je connais quelques mots et phrases.") },
    { icoon: "💬", erk: "A2–B1", start: 2, stap: 1, naam: m("Halfgevorderd", "Intermediate", "Mittelstufe", "Intermédiaire"), kort: m("Halfgevorderd", "Intermediate", "Mittelstufe", "Intermédiaire"), uit: m("Ik red me in gewone gesprekken.", "I manage in everyday conversations.", "Ich komme in Alltagsgesprächen zurecht.", "Je me débrouille dans les conversations courantes.") },
    { icoon: "🚀", erk: "B1–B2", start: 3, stap: 2, naam: m("Gevorderd", "Advanced", "Fortgeschritten", "Avancé"), kort: m("Gevorderd", "Advanced", "Fortgeschritten", "Avancé"), uit: m("Ik praat al vrij makkelijk.", "I already speak fairly easily.", "Ich spreche schon recht leicht.", "Je parle déjà assez facilement.") }
  ];
  function nivKeuze() { var n = store.get("niveau", null); return typeof n === "number" && NIV[n] ? n : null; }
  function nivPas() { var n = nivKeuze(); if (OEFEN.zetStart) OEFEN.zetStart(n === null ? 1 : NIV[n].start); }
  function nivZet(n) { store.set("niveau", n); store.set("niveauVraag", 1); nivPas(); }
  function nivStap() { var n = nivKeuze(); return n === null ? 0 : NIV[n].stap; }      // bij welke stap van een onderwerp je begint
  function nivDoel() { var d = store.get("doel", ""); return d === "leren" || d === "gesprek"; }   // wie alleen reist, krijgt de vraag niet
  function nivVraag() { return IS_ES ? L(m("Hoeveel Spaans spreek je al?", "How much Spanish do you already speak?", "Wie viel Spanisch sprichst du schon?", "Quel est ton niveau d'espagnol ?")) : L(m("Hoe goed spreek je deze taal al?", "How well do you already speak this language?", "Wie gut sprichst du diese Sprache schon?", "Quel est ton niveau dans cette langue ?")); }
  function nivKnoppen(na) {
    var w = el("div", "niv-keuzes"), nu = nivKeuze();
    NIV.forEach(function (x, i) {
      var b = el("button", "intro-keuze niv-knop" + (nu === i ? " on" : "")); b.type = "button"; b.setAttribute("data-niv", i); b.setAttribute("aria-pressed", nu === i ? "true" : "false");
      b.appendChild(el("span", "intro-ico", x.icoon));
      var t = el("span", "intro-kt"), kop = el("b", "", L(x.naam)); kop.appendChild(el("span", "niv-erk", " " + x.erk)); t.appendChild(kop); t.appendChild(el("span", "", L(x.uit))); b.appendChild(t);
      b.onclick = function () { nivZet(i); na(i); };
      w.appendChild(b);
    });
    return w;
  }
  // Bovenaan Leren: eerst de vraag (één keer, weg te tikken), daarna één regel met je niveau en Wijzig
  function nivKaart() {
    var n = nivKeuze();
    if (S.nivOpen || (n === null && !store.get("niveauVraag", 0))) {
      var k = el("div", "card niv-kaart");
      k.appendChild(el("div", "sec-title", "🎚️ " + nivVraag()));
      k.appendChild(nivKnoppen(function () { S.nivOpen = false; render(); }));
      k.appendChild(el("div", "nl", L(m("Dit bepaalt alleen waar je begint. Alles blijft beschikbaar en je voortgang blijft staan.", "This only decides where you start. Everything stays available and your progress is kept.", "Das bestimmt nur, wo du anfängst. Alles bleibt verfügbar und dein Fortschritt bleibt erhalten.", "Cela décide seulement où tu commences. Tout reste disponible et ta progression est conservée."))));
      k.appendChild(btn(n === null ? L(m("Sla over", "Skip", "Überspringen", "Passer")) : L(m("Sluiten", "Close", "Schließen", "Fermer")), "small niv-over", function () { store.set("niveauVraag", 1); S.nivOpen = false; render(); }));
      return k;
    }
    var r = el("div", "niv-regel");
    r.appendChild(el("span", "", "🎚️ " + (n === null ? L(m("Je niveau is nog niet gekozen", "You haven't chosen your level yet", "Dein Niveau ist noch nicht gewählt", "Tu n'as pas encore choisi ton niveau")) : L(m("Jouw niveau", "Your level", "Dein Niveau", "Ton niveau")) + ": " + L(NIV[n].kort) + " (" + NIV[n].erk + ")")));
    r.appendChild(btn(n === null ? L(m("Kies", "Choose", "Wählen", "Choisir")) : L(m("Wijzig", "Change", "Ändern", "Modifier")), "small niv-wijzig", function () { S.nivOpen = true; render(); }));
    return r;
  }
  // Instellingen: dezelfde keuze als lijstje
  function nivInst() {
    var s = document.getElementById("nivSel"), l = document.getElementById("nivLbl"); if (!s) return;
    l.textContent = L(m("Mijn niveau", "My level", "Mein Niveau", "Mon niveau")); s.innerHTML = "";
    var o = document.createElement("option"); o.value = ""; o.textContent = L(m("Nog niet gekozen", "Not chosen yet", "Noch nicht gewählt", "Pas encore choisi")); s.appendChild(o);
    NIV.forEach(function (x, i) { var p = document.createElement("option"); p.value = String(i); p.textContent = L(x.kort) + " (" + x.erk + ")"; s.appendChild(p); });
    s.value = nivKeuze() === null ? "" : String(nivKeuze());
    s.onchange = function () { if (s.value === "") { store.set("niveau", null); store.set("niveauVraag", 1); nivPas(); } else nivZet(+s.value); render(); };
  }
  nivPas();
  function lpMin(st) {''')
# de stap Oefengesprek is klaar als je een niveau vanaf je start haalde
v("A","return !!(so.n1 && so.n1.gehaald); }","return [1, 2, 3, 4].some(function (n) { return so[\"n\" + n] && so[\"n\" + n].gehaald; }); }")
v("A","for (var k = 0; k < LP_STAPPEN.length; k++) if (!lpKlaar(ids[i], LP_STAPPEN[k]))","for (var k = nivStap(); k < LP_STAPPEN.length; k++) if (!lpKlaar(ids[i], LP_STAPPEN[k]))")
v("A","    var vg = lpVolgende();\n    if (vg) {","""    w.appendChild(nivKaart());
    var vg = lpVolgende(), bas = vg && nivKeuze() === 0 && lpHeeftBasis(vg.id) && !lpBasisKlaar(vg.id) && !lpAantal(vg.id);
    if (bas) {                                                       // nog nooit gesproken: eerst stap 0
      var bk = el("div", "card lp-verder");
      bk.appendChild(el("div", "sec-title", "▶ " + L(m("Begin hier", "Start here", "Fang hier an", "Commence ici"))));
      bk.appendChild(el("div", "", L(OEFEN.scene(vg.id).naam) + " · 🌱 " + L(m("Eerst de basis", "The basics first", "Erst die Grundlagen", "D'abord les bases"))));
      bk.appendChild(btn(L(m("Start", "Start", "Start", "Commencer")) + " →", "primary small lp-verder-knop niv-basis", function () { S.lpOpen = S.lp = vg.id; S.lpBasis = vg.id; S.lpBasisQ = null; render(); window.scrollTo(0, 0); }));
      w.appendChild(bk);
    } else if (vg) {""")
v("A","if (!klaar && !volgende) volgende = st;","if (!klaar && !volgende && i >= nivStap()) volgende = st;")
# nog nooit gesproken: de vertaling staat er altijd bij
v("A","if (vt && (st.versie === 1 || x.open))","if (vt && (st.versie === 1 || x.open || nivKeuze() === 0))")
v("A","    document.getElementById(\"themeSel\").value = theme;","    document.getElementById(\"themeSel\").value = theme;\n    nivInst();")
# --- introductie: één stap erbij, alleen bij De taal leren en Gesprekken voeren
v("A","eerste = vanHub ? 2 : 0, AANTAL = vanHub ? 6 : 5;","eerste = vanHub ? 2 : 0;\n    function stappen() { return [stap0, stap1].concat(nivDoel() && OEFEN.SCENES.length ? [stapNiv] : [], [stap2, stap3, stap4]); }\n    function totaal() { return stappen().length + (vanHub ? 1 : 0); }")
v("A",'" / " + AANTAL));','" / " + totaal()));')
v("A","for (var i = 0; i < AANTAL; i++) dots","for (var i = 0, tot = totaal(); i < tot; i++) dots")
v("A","[stap0, stap1, stap2, stap3, stap4][stap](k);","stappen()[stap](k);")
v("A","    // 3. Meteen proberen: een zin intypen","""    // Je niveau (alleen bij leren en gesprekken)
    function stapNiv(k) {
      k.appendChild(el("h2", "", nivVraag()));
      k.appendChild(nivKnoppen(function () { verder(); }));
      k.appendChild(btn(L(m("Weet ik niet", "I don't know", "Weiß ich nicht", "Je ne sais pas")), "small niv-weetniet", function () { nivZet(1); verder(); }));
      k.appendChild(el("div", "note", L(m("Je kunt dit later wijzigen bij Leren of Instellingen.", "You can change this later in Learn or Settings.", "Du kannst das später unter Lernen oder Einstellungen ändern.", "Tu pourras le modifier plus tard dans Apprendre ou Réglages."))));
    }
    // 3. Meteen proberen: een zin intypen""")
v("A",'S.lpOpen = S.lp = OEFEN.SCENES[0].id; }','S.lpOpen = S.lp = OEFEN.SCENES[0].id; if (nivKeuze() === 0 && lpHeeftBasis(S.lp)) { S.lpBasis = S.lp; S.lpBasisQ = null; } }')
# --- instellingen en hulp
i=T["H"].index('<select id="themeSel">'); j=T["H"].index("</div>",i)+6
T["H"]=T["H"][:j]+'\n    <div class="setrow">\n      <label class="grow"><span id="nivLbl">Mijn niveau</span>\n        <select id="nivSel"></select>\n      </label>\n    </div>'+T["H"][j:]
v("A",'''          m("De stap met de gekleurde rand is de volgende. Tik op Start.",''','''          m("Kies bovenaan je niveau, van nog nooit gesproken tot gevorderd. Dat bepaalt waar je begint; alles blijft beschikbaar. Wijzigen kan altijd, ook bij Instellingen.", "Choose your level at the top, from never spoken to advanced. It decides where you start; everything stays available. You can always change it, also in Settings.", "Wähle oben dein Niveau, von noch nie gesprochen bis fortgeschritten. Es bestimmt, wo du anfängst; alles bleibt verfügbar. Ändern geht immer, auch in den Einstellungen.", "Choisis ton niveau en haut, de jamais parlé à avancé. Il décide où tu commences ; tout reste disponible. Tu peux toujours le modifier, aussi dans les Réglages."),
          m("De stap met de gekleurde rand is de volgende. Tik op Start.",''')
v("I",'    m("Leren: kies een onderwerp. Per onderwerp leer je in vijf stappen:','''    m("Mijn niveau: kies bij Leren of Instellingen hoe goed je de taal al spreekt. Wie de taal nog nooit sprak, begint met Eerst de basis; een gevorderde begint bij langere gesprekken en verstopte fouten. Haal je een gesprek niet, dan ga je vanzelf een niveau terug.", "My level: in Learn or Settings, choose how well you already speak the language. If you have never spoken it, you start with The basics first; advanced users start with longer conversations and hidden mistakes. If you don't pass a conversation, you go back one level automatically.", "Mein Niveau: Wähle unter Lernen oder Einstellungen, wie gut du die Sprache schon sprichst. Wer sie noch nie gesprochen hat, beginnt mit Erst die Grundlagen; Fortgeschrittene beginnen mit längeren Gesprächen und versteckten Fehlern. Schaffst du ein Gespräch nicht, gehst du automatisch eine Stufe zurück.", "Mon niveau : dans Apprendre ou Réglages, choisis à quel point tu parles déjà la langue. Si tu ne l'as jamais parlée, tu commences par D'abord les bases ; un utilisateur avancé commence par des conversations plus longues et des erreurs cachées. Si tu ne réussis pas une conversation, tu redescends d'un niveau automatiquement."),
    m("Leren: kies een onderwerp. Per onderwerp leer je in vijf stappen:''')
T["C"]+='''
/* Eigen niveau */
.niv-regel { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin: 6px 0 10px; font-size: 15px; }
.niv-erk { font-weight: 400; font-size: 12px; opacity: .7; display: inline !important; }
.niv-kaart .intro-keuze { margin: 6px 0; padding: 10px 12px; }
'''
for k,p in F.items(): open(p,"w",encoding="utf8").write(T[k])
print("patch-niveau: klaar")
