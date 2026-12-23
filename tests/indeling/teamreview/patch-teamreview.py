#!/usr/bin/env python3
# Teamreview 22-12-2026: aanbevolen wijzigingen, alleen voor de testindeling (Spaans).
# Gebruik: python3 patch-teamreview.py <map van de testversie>      (draait in bouw-testindeling.sh)
import os, re, sys
D = sys.argv[1]
def pad(*x): return os.path.join(D, *x)
def lees(p): return open(p, encoding="utf8").read()
def schrijf(p, t): open(p, "w", encoding="utf8").write(t)
A, C, I, H = pad("js", "app.js"), pad("js", "content.js"), pad("js", "i18n.js"), pad("index.html")
T = {p: lees(p) for p in (A, C, I, H)}
if "function toonGroot" in T[A]: sys.exit("patch-teamreview: al gedaan")
def v(p, oud, nieuw, n=1):
    k = T[p].count(oud)
    if k != n: sys.exit("patch-teamreview: %s: %d keer (verwacht %d): %r" % (os.path.basename(p), k, n, oud[:90]))
    T[p] = T[p].replace(oud, nieuw)

# ---------------------------------------------------------------- 1. Vertaalveld: Enter vertaalt, het toetsenbord zegt het
v(H, '<input id="vtxt" type="text" autocomplete="off" autocapitalize="sentences" data-ph="Vertaal Nederlands naar Spaans" aria-label="Vertaal">',
     '<input id="vtxt" type="text" autocomplete="off" autocapitalize="sentences" enterkeyhint="go" data-ph="Vertaal naar Spaans" data-i18n-aria="Vertaal Nederlands naar Spaans" aria-label="Vertaal Nederlands naar Spaans">')
v(I, '  "Vertaal Nederlands naar Spaans": m(', '''  "Vertaal naar Spaans": m("Vertaal naar Spaans", "Translate to Spanish", "Ins Spanische", "Traduire en espagnol"),
  "Taal en uiterlijk": m("Taal en uiterlijk", "Language and appearance", "Sprache und Aussehen", "Langue et apparence"),
  "Voorlezen": m("Voorlezen", "Reading aloud", "Vorlesen", "Lecture à voix haute"),
  "Zonder internet": m("Zonder internet", "Without internet", "Ohne Internet", "Sans internet"),
  "Gebaren en papegaai": m("Gebaren en papegaai", "Gestures and parrot", "Gesten und Papagei", "Gestes et perroquet"),
  "Meldingen en gegevens": m("Meldingen en gegevens", "Reports and data", "Meldungen und Daten", "Signalements et données"),
  "Tik nogmaals om te wissen": m("Tik nogmaals om te wissen", "Tap again to delete", "Nochmal tippen zum Löschen", "Touche encore pour effacer"),
  "Vertaal Nederlands naar Spaans": m(''')

# ---------------------------------------------------------------- 2. Laat groot zien: de telefoon aan iemand geven
v(A, "  function showTranslation() {\n", '''  // Laat groot zien: de zin schermvullend, om de telefoon aan iemand te laten zien of te geven. ↻ draait de tekst om
  // voor iemand die tegenover je staat. Eigen laag boven de pagina, dus de pagina eronder blijft zoals hij was.
  function toonGroot(es, eigen, onzeker) {
    var oud = document.getElementById("toonGroot"); if (oud) oud.remove();
    var vorig = document.activeElement, d = el("div", "toon-groot"); d.id = "toonGroot";
    d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-label", L(m("Laat groot zien", "Show large", "Groß zeigen", "Afficher en grand")));
    function dicht() { document.removeEventListener("keydown", toets); d.remove(); if (vorig && vorig.focus) vorig.focus(); }
    function toets(e) { if (e.key === "Escape") dicht(); }
    var t = el("div", "toon-groot-tekst"), z = el("div", "toon-groot-es" + (es.length > 60 ? " lang" : ""), es);
    z.lang = gDoelCode(); t.appendChild(z);
    if (eigen) t.appendChild(el("div", "toon-groot-nl", eigen));
    if (onzeker) t.appendChild(el("div", "toon-groot-nl onzeker", "⚠ " + L(m("Deze vertaling is niet gecontroleerd en kan fout zijn.", "This translation has not been checked and may be wrong.", "Diese Übersetzung ist nicht geprüft und kann falsch sein.", "Cette traduction n'est pas vérifiée et peut être fausse."))));
    d.appendChild(t);
    var r = el("div", "toon-groot-knoppen");
    r.appendChild(btn("🔊 " + T("Luister"), "", function () { speak(es); }));
    r.appendChild(btn("↻ " + L(m("Draai om", "Turn around", "Umdrehen", "Retourner")), "", function () { t.classList.toggle("om"); }));
    var s = btn("✕ " + T("Sluiten"), "", dicht); r.appendChild(s);
    d.appendChild(r); document.body.appendChild(d); document.addEventListener("keydown", toets); s.focus();
  }
  function toonKnop(es, eigen, onzeker) {
    var b = el("button", "speak toon-knop", "⤢"); b.type = "button";
    b.title = L(m("Laat groot zien", "Show large", "Groß zeigen", "Afficher en grand")); b.setAttribute("aria-label", b.title);
    b.onclick = function (e) { e.stopPropagation(); toonGroot(es, eigen || "", onzeker); };
    return b;
  }
  function showTranslation() {
''')
v(A, "rw.appendChild(sterKnop(okt, invoerT)); box.appendChild(rw);", "rw.appendChild(toonKnop(okt, invoerT, !!box.querySelector(\".onzeker\"))); rw.appendChild(sterKnop(okt, invoerT)); box.appendChild(rw);")
v(A, "      row.appendChild(speakBtn(r.text));\n      row.appendChild(sterKnop(r.text, invoerT));", "      row.appendChild(speakBtn(r.text));\n      row.appendChild(toonKnop(r.text, invoerT, !!box.querySelector(\".onzeker\")));\n      row.appendChild(sterKnop(r.text, invoerT));")
v(A, '''    if (e.tr) bb.appendChild(e.who === "partner" ? speakEigenBtn(e.tr) : speakBtn(e.tr));
    return bb;''', '''    if (e.tr) bb.appendChild(e.who === "partner" ? speakEigenBtn(e.tr) : speakBtn(e.tr));
    if (e.tr && e.who !== "partner") bb.appendChild(toonKnop(e.tr, e.src));
    return bb;''')
v(A, '''      head.appendChild(speakBtn(t.es));
      b.appendChild(head);
      var tr = gVertaling(t);''', '''      head.appendChild(speakBtn(t.es));
      if (mine) head.appendChild(toonKnop(t.es, gVertaling(t) || ""));
      b.appendChild(head);
      var tr = gVertaling(t);''')

# Reiszinnen met een open plek gaan vóór de gewone vertaler (js/reiszinnen.js)
v(A, '''    if (sv) return sv;
    var parts = raw.replace(''', '''    if (sv) return sv;
    var reis = function (z) { var x = sitDoel() === "es" ? (typeof REISZIN !== "undefined" ? REISZIN.vertaal(z, lang) : null) : typeof OPENTAAL !== "undefined" ? OPENTAAL.vertaal(z, lang, sitDoel()) : null; return x ? { text: x, bank: true, reis: true, grammar: true, parts: [], missing: [] } : null; };
    var rz = reis(raw); if (rz) return rz;
    var parts = raw.replace(''')
v(A, "var res = parts.map(function (p) { var r = translateOne(p);", "var res = parts.map(function (p) { var r = reis(p) || translateOne(p);")
v(A, 'text: r.text || null, vast:', 'text: r.text || null, reis: !!r.reis, vast:')
v(A, 'if (!x.vast) zekerNoot(box, x.src, x.text); valseHint(box, x.src); return; }', 'if (!x.vast) zekerNoot(box, x.src, x.text); if (!x.reis) valseHint(box, x.src); return; }')
v(H, '<script src="js/situaties-taalgids.js"></script>', '<script src="js/situaties-taalgids.js"></script>\n<script src="js/reiszinnen.js"></script>')
SW = pad("sw.js"); t = lees(SW)
if t.count('  "./js/situaties-taalgids.js",\n') != 1: sys.exit("patch-teamreview: sw.js")
schrijf(SW, t.replace('  "./js/situaties-taalgids.js",\n', '  "./js/situaties-taalgids.js",\n  "./js/reiszinnen.js",\n'))
schrijf(pad("js", "reiszinnen.js"), lees(os.path.join(os.path.dirname(os.path.abspath(__file__)), "reiszinnen.js")))

v(A, "      valseHint(box, invoerT);\n      var row", "      if (!r.reis) valseHint(box, invoerT);\n      var row")
# ---------------------------------------------------------------- 3. Gesprek: korte uitleg, alleen zolang het gesprek leeg is
m1 = re.search(r'    out\.appendChild\(el\("div", "gsp-uitleg", gMode\(\) === "tolk"\n.*?\)\)\);\n', T[A], re.S)
if not m1: sys.exit("patch-teamreview: gsp-uitleg niet gevonden")
oefT = 'T("Oefenen: je kiest een gesprek en reageert zoals je dat in het echt zou doen. Kies de reactie die het gesprek vooruit helpt.")'
if oefT not in m1.group(0): sys.exit("patch-teamreview: uitleg Oefenen anders dan verwacht")
T[A] = T[A].replace(m1.group(0), '''    // De volledige uitleg staat achter het ?-knopje; hier één regel, alleen zolang het gesprek nog leeg is
    if (gMode() === "oefen") out.appendChild(el("div", "gsp-uitleg", %s));
    else if (gMode() === "tolk" ? !(S.tolk || []).length : !S.convo.length) out.appendChild(el("div", "gsp-uitleg", gMode() === "tolk"
      ? L(m("Spreek om de beurt, ieder in de eigen taal. De app leest de vertaling voor.", "Take turns, each in your own language. The app reads the translation aloud.", "Sprecht abwechselnd, jeder in seiner Sprache. Die App liest die Übersetzung vor.", "Parlez à tour de rôle, chacun dans sa langue. L'application lit la traduction."))
      : L(m("Zet in wat de ander zegt. De app vertaalt en stelt antwoorden voor.", "Enter what the other person says. The app translates and suggests answers.", "Gib ein, was die andere Person sagt. Die App übersetzt und schlägt Antworten vor.", "Entre ce que dit l'autre. L'application traduit et propose des réponses."))));
''' % oefT)

# ---------------------------------------------------------------- 4. Zinnen: Per situatie eerst; categorieën op één rij; uitleg inklapbaar; vlaggetje onderaan
v(A, 'var Z_FILTERS = [["onderwerp", m("Per onderwerp", "By topic", "Nach Thema", "Par thème")], ["situatie", m("Per situatie", "By situation", "Nach Situation", "Par situation")], ',
     'var Z_FILTERS = [["situatie", m("Per situatie", "By situation", "Nach Situation", "Par situation")], ["onderwerp", m("Per onderwerp", "By topic", "Nach Thema", "Par thème")], ')
v(A, 'var f = S.zFilter || "onderwerp";', 'var f = S.zFilter || "situatie";')
v(A, '''    var row = el("div", "chips");
    Object.keys(PHRASES).forEach(function (cat) {''', '''    var row = el("div", "chips cat-chips");
    Object.keys(PHRASES).forEach(function (cat) {''')
DEEL = os.path.exists(pad("js", "doeltaal.js"))   # de vier apps die hun code delen
if DEEL: T[A] = T[A].replace('if (words.length && IS_ES) box.appendChild(el("div", "", T("Woord voor woord:")', 'if (words.length) box.appendChild(el("div", "", T("Woord voor woord:")')
v(A, '''    if (words.length) box.appendChild(el("div", "", T("Woord voor woord:") + " " + parts.join(" · ")));
    if (WHEN[es]) box.appendChild(el("div", "", T("Wanneer zeg je dit:") + " " + L(WHEN[es])));
    if (altsFor(es).length) box.appendChild(altBlock(altsFor(es)));
''', '''    // Uitleg inklapbaar: eerst de zin zelf, de uitleg als je erom vraagt
    var meer = document.createElement("details"); meer.className = "uitleg-meer";
    var kop = document.createElement("summary");
    kop.textContent = altsFor(es).length ? L(m("Uitleg en andere manieren", "Explanation and other ways", "Erklärung und andere Möglichkeiten", "Explication et autres façons")) : L(m("Uitleg", "Explanation", "Erklärung", "Explication"));
    meer.appendChild(kop);
    if (words.length) meer.appendChild(el("div", "", T("Woord voor woord:") + " " + parts.join(" · ")));
    if (WHEN[es]) meer.appendChild(el("div", "", T("Wanneer zeg je dit:") + " " + L(WHEN[es])));
    if (altsFor(es).length) meer.appendChild(altBlock(altsFor(es)));
    box.appendChild(meer);
''')
# Per situatie is het eerste scherm van Zinnen: daar moet je een zin ook kunnen bewaren
v(A, 'var b = sitZin(r, r[0] === "j" ? "me" : "partner", r[0] === "j" ? T("Jij") : T("De ander"));', 'var b = sitZin(r, r[0] === "j" ? "me" : "partner", r[0] === "j" ? T("Jij") : T("De ander"), true);')
# Situatie kiezen: gegroepeerd per thema
v(A, '''    SITUATIES.forEach(function (s, k) {
      var o = document.createElement("option");
      o.value = String(k); o.textContent = sitNr(s) + ". " + sitTitel(s);
      if (k === i) o.selected = true;
      sel.appendChild(o);
    });
    sel.onchange''', '''    var groepen = SIT_THEMA.map(function (g) { var og = document.createElement("optgroup"); og.label = L(g.naam); return og; });
    SITUATIES.forEach(function (s, k) {
      var o = document.createElement("option");
      o.value = String(k); o.textContent = sitNr(s) + ". " + sitTitel(s);
      if (k === i) o.selected = true;
      groepen[sitThema(s)].appendChild(o);
    });
    groepen.forEach(function (og) { if (og.childNodes.length) sel.appendChild(og); });
    sel.onchange''')
v(A, "  // Situatie kiezen: vorige, lijst, volgende\n", '''  // Thema's voor de keuzelijst: nummers uit het situatieboek en onderwerpen uit de taalgids (t). Wat nergens staat, komt bij de laatste.
  var SIT_THEMA = [
    { naam: m("🚆 Onderweg", "🚆 Getting around", "🚆 Unterwegs", "🚆 En route"), n: [3, 4, 5, 6, 28, 29], t: ["De weg vragen en ov"] },
    { naam: m("🍽️ Eten en drinken", "🍽️ Food and drink", "🍽️ Essen und Trinken", "🍽️ Manger et boire"), n: [7, 8, 26], t: ["Restaurant en terras"] },
    { naam: m("🛏️ Slapen en wonen", "🛏️ Hotel and home", "🛏️ Hotel und Wohnen", "🛏️ Hôtel et logement"), n: [12, 13, 23], t: ["Woonsituatie en zoeken", "De buurt en plekken"] },
    { naam: m("🛒 Winkelen en betalen", "🛒 Shopping and paying", "🛒 Einkaufen und Bezahlen", "🛒 Achats et paiement"), n: [9, 10, 11, 30, 34], t: ["Supermarkt en markt", "Kledingwinkel en pasvorm"] },
    { naam: m("🩺 Gezondheid en hulp", "🩺 Health and help", "🩺 Gesundheit und Hilfe", "🩺 Santé et aide"), n: [14, 15, 19, 20, 27, 32], t: ["Dokter en klachten", "Vermoeidheid en hulp"] },
    { naam: m("🏛️ Dingen regelen", "🏛️ Getting things done", "🏛️ Dinge regeln", "🏛️ Démarches"), n: [16, 17, 18, 21], t: ["Gemeente en bank", "Inschrijving en taalcursus"] },
    { naam: m("💼 Werk en school", "💼 Work and school", "💼 Arbeit und Schule", "💼 Travail et école"), n: [22, 33, 36], t: ["Beroep en werkplek", "Sollicitatiegesprek"] },
    { naam: m("👋 Mensen en praatjes", "👋 People and small talk", "👋 Leute und Smalltalk", "👋 Rencontres et bavardage"), n: [1, 2, 24, 25, 31, 35], t: ["Begroeten en hoe gaat het", "Jezelf voorstellen", "Gezin en thuisfront", "Interesses en sport", "Taal checken en oefenen"] }
  ];
  function sitThema(s) {
    var t = String(s.t).replace(/^Taalgids: /, "");
    for (var i = 0; i < SIT_THEMA.length; i++) if (s.n < 1000 ? SIT_THEMA[i].n.indexOf(s.n) >= 0 : SIT_THEMA[i].t.indexOf(t) >= 0) return i;
    return SIT_THEMA.length - 1;
  }
  // Situatie kiezen: vorige, lijst, volgende
''')

# ---------------------------------------------------------------- 5. Leren en Vandaag: los oefenen bij Leren; Vandaag = verder, doel, herhalen, reis
v(A, 'tabs: ["leerpad"], hub: "leerpad" },', 'tabs: ["leerpad"], hub: "leerpad", extra: ["uitspraak", "leren"] },')
v(A, 'tabs: ["vandaag"], hub: "vandaag", extra: ["uitspraak", "leren"] },', 'tabs: ["vandaag"], hub: "vandaag" },')
v(A, 'if (tab === "onderwerpen" && S.onTab === "oefenen") return DELEN[2];', 'if (tab === "onderwerpen" && S.onTab === "oefenen") return DELEN[1];')
v(A, 'var lpSc = d.id === "leren" && S.lp ? OEFEN.scene(S.lp) : null;', '''// los oefenen (kaarten, quiz, uitspraak, situaties, voortgang) hoort niet bij één onderwerp: terug naar Leren zelf
      var los = S.tab === "uitspraak" || S.tab === "onderwerpen" || (S.tab === "leren" && S.lMode !== "opdrachten");
      var lpSc = d.id === "leren" && S.lp && !los ? OEFEN.scene(S.lp) : null;''')
v(A, 'if (d.id === "leren") { S.lpOpen = S.lp || null;', 'if (d.id === "leren") { S.lpOpen = los ? null : (S.lp || null);')
v(A, "    w.appendChild(vandaagTegels());\n    w.appendChild(dagKaart());", "    w.appendChild(dagKaart());")
v(A, '''    OEFEN.SCENES.forEach(function (sc) {
      var n = lpAantal(sc.id), b = el("button", "card lp-onderwerp"''', '''    w.appendChild(el("h2", "", "🏋️ " + L(m("Los oefenen", "Quick practice", "Einzeln üben", "Exercices rapides"))));
    w.appendChild(vandaagTegels());
    w.appendChild(el("h2", "", "📚 " + L(m("Alle onderwerpen", "All topics", "Alle Themen", "Tous les thèmes"))));
    OEFEN.SCENES.forEach(function (sc) {
      var n = lpAantal(sc.id), b = el("button", "card lp-onderwerp"''')
m2 = re.search(r'w\.appendChild\(el\("div", "note", L\(m\("Kies een onderwerp\. Per onderwerp leer je in vijf stappen.*?\)\)\)\);\n', T[A])
if not m2: sys.exit("patch-teamreview: uitleg Leerpad niet gevonden")
T[A] = T[A].replace(m2.group(0), '''w.appendChild(el("div", "note", L(m("Kies een onderwerp en leer het in vijf korte stappen, van woorden tot een oefengesprek.", "Choose a topic and learn it in five short steps, from words to a practice conversation.", "Wähle ein Thema und lerne es in fünf kurzen Schritten, von Wörtern bis zum Übungsgespräch.", "Choisis un thème et apprends-le en cinq courtes étapes, des mots à une conversation d'entraînement."))));\n''')
# Dagdoel: wat meetelt achter een uitklapregel
m3 = re.search(r'    c\.appendChild\(el\("div", "note", s\.gehaald \? L\((m\("Doel gehaald\..*?\))\)\n      : L\((m\("Telt mee: .*?\))\)\)\);\n', T[A])
if not m3: sys.exit("patch-teamreview: dagkaart niet gevonden")
T[A] = T[A].replace(m3.group(0), '''    if (s.gehaald) c.appendChild(el("div", "note", L(%s)));
    else {
      var tm = document.createElement("details"); tm.className = "uitleg-meer";
      var tk = document.createElement("summary"); tk.textContent = L(m("Wat telt mee?", "What counts?", "Was zählt?", "Qu'est-ce qui compte ?")); tm.appendChild(tk);
      tm.appendChild(el("div", "", L(%s))); c.appendChild(tm);
    }
''' % (m3.group(1), m3.group(2)))
# Voortgang: eerst waar je mee bezig bent, de rest achter een uitklapregel
v(A, '''      if (!st.keer) c.appendChild(el("div", "oef-stat", T("Nog niet geoefend")));
      else {
        OEFEN.NIVEAUS.slice(0, st.max)''', '''      if (!st.keer) { c.appendChild(el("div", "oef-stat", T("Nog niet geoefend"))); nogNiet.push(c); return; }
      else {
        OEFEN.NIVEAUS.slice(0, st.max)''')
v(A, '''    w.appendChild(kaart);
    OEFEN.SCENES.forEach(function (sc) {
      var st = OEFEN.stand(opsl, sc.id);''', '''    w.appendChild(kaart);
    var nogNiet = [];
    OEFEN.SCENES.forEach(function (sc) {
      var st = OEFEN.stand(opsl, sc.id);''')
i0 = T[A].index("  function viewLeerVoortgang() {"); i1 = T[A].index("    return w;\n  }", i0)
T[A] = T[A][:i1] + '''    if (nogNiet.length) {
      var nd = document.createElement("details"); nd.className = "uitleg-meer vg-rest";
      var ns = document.createElement("summary"); ns.textContent = T("Nog niet geoefend") + " (" + nogNiet.length + ")"; nd.appendChild(ns);
      nogNiet.forEach(function (c) { nd.appendChild(c); }); w.appendChild(nd);
    }
''' + T[A][i1:]

# ---------------------------------------------------------------- 6. Wissen altijd met een tweede tik
v(A, "  // ---------- Leren ----------\n  function viewKaarten() {", '''  // Wissen van voortgang: pas bij de tweede tik (binnen vijf seconden)
  function tweeTik(b, doe) {
    var arm = 0, tekst = null;
    b.onclick = function () {
      if (Date.now() - arm > 5000) {
        arm = Date.now(); tekst = b.textContent; b.textContent = T("Tik nogmaals om te wissen");
        setTimeout(function () { if (arm && Date.now() - arm >= 5000) { arm = 0; b.textContent = tekst; } }, 5050);
        return;
      }
      arm = 0; b.textContent = tekst; doe();
    };
    return b;
  }
  // ---------- Leren ----------
  function viewKaarten() {''')
v(A, '    w.appendChild(btn(T("Reset voortgang"), "small", function () { store.set("gekend", []); S.lIdx = 0; render(); }));\n    return w;',
     '    if (known.length) w.appendChild(tweeTik(btn(T("Reset voortgang"), "small stil", null), function () { store.set("gekend", []); S.lIdx = 0; render(); }));\n    return w;')
v(A, '''    document.getElementById("resetUnd").onclick = function () {
      store.set("begrepen", []); render();
    };''', '''    tweeTik(document.getElementById("resetUnd"), function () { store.set("begrepen", []); render(); });''')
v(A, '''    document.getElementById("resetProg").onclick = function () {
      store.set("gekend", []); S.lIdx = 0; S.lShow = false; S.score = [0, 0]; S.quiz = null; S.rAns = {}; render();
    };''', '''    tweeTik(document.getElementById("resetProg"), function () {
      store.set("gekend", []); S.lIdx = 0; S.lShow = false; S.score = [0, 0]; S.quiz = null; S.rAns = {}; render();
    });''')

# ---------------------------------------------------------------- 7. Naslag: Regels, Grammatica en Patronen op één plek; kaarten inklapbaar
v(A, '[["📘", "Regels", function () { go("regels"); }]', '[["📘", m("Regels en grammatica", "Rules and grammar", "Regeln und Grammatik", "Règles et grammaire"), function () { S.regelFocus = null; go("regels"); }]')
m4 = re.search(r',\n     \["📐", m\("Grammatica".*?\n    \]\.filter\(.*?\)\.forEach\(', T[A], re.S)
if not m4: sys.exit("patch-teamreview: tegel Grammatica niet gevonden")
T[A] = T[A].replace(m4.group(0), "\n    ].forEach(")
MG = '    var MET_GRAMMATICA = IS_ES || GRAMMAR.length > 0;\n'
if DEEL: v(A, '    var row = el("div", "chips");\n' + MG, MG + '    var row = el("div", "chips");\n')
v(A, '''    var row = el("div", "chips");
    var groep = S.lMode === "opdrachten" ? []''', '''    if (S.lMode === "grammatica" || S.lMode === "patronen") {
      w.appendChild(regelTabs(S.lMode)); w.appendChild(S.lMode === "patronen" ? viewPatronen() : viewGrammatica()); return w;
    }
    var row = el("div", "chips");
    var groep = S.lMode === "opdrachten" ? []''')
v(A, "  // ---------- Regels ----------\n  function viewRegels() {\n    var w = el(\"div\");\n", '''  // Regels, Grammatica en Patronen horen bij elkaar: één tegel bij Naslag, drie tabjes
  function regelTabs(nu) {
    var l = [["regels", T("Regels")]];
    if (GRAMMAR.length) l.push(["grammatica", T("Grammatica")]);
    l.push(["patronen", T("Patronen")]);
    return subSeg(l, nu, function (k) { if (k === "regels") S.tab = "regels"; else { S.tab = "leren"; S.lMode = k; } });
  }
  // Kaart inklappen tot de titel; S.vouw onthoudt wat open staat zolang de app open is
  function vouwKaart(c, sleutel, open) {
    S.vouw = S.vouw || {};
    if (!(sleutel in S.vouw)) S.vouw[sleutel] = !!open;
    var titel = c.querySelector(".sec-title"), b = el("button", "vouw-kop"); b.type = "button"; b.textContent = titel.textContent;
    c.replaceChild(b, titel); c.classList.add("vouw");
    function zet() { c.classList.toggle("dicht", !S.vouw[sleutel]); b.setAttribute("aria-expanded", S.vouw[sleutel] ? "true" : "false"); }
    b.onclick = function () { S.vouw[sleutel] = !S.vouw[sleutel]; zet(); }; zet();
    return c;
  }
  // ---------- Regels ----------
  function viewRegels() {
    var w = el("div");
    if (!(S.regelFocus != null && S.oefen && S.oefen.scene)) w.appendChild(regelTabs("regels"));
''')
v(A, "      w.appendChild(c);\n    });\n    w.appendChild(btn(T(\"Opnieuw beginnen\"), \"\", function () { S.rAns = {}; render(); }));",
     "      if (S.regelFocus === i) (S.vouw = S.vouw || {})[\"r\" + i] = true;\n      w.appendChild(vouwKaart(c, \"r\" + i, i === 0));\n    });\n    w.appendChild(btn(T(\"Opnieuw beginnen\"), \"\", function () { S.rAns = {}; render(); }));")
v(A, "    GRAMMAR.forEach(function (g) {\n", "    GRAMMAR.forEach(function (g, gi) {\n")
v(A, '      c.appendChild(el("div", "nl", T("Waarom:") + " " + L(g.waarom)));\n      w.appendChild(c);', '      c.appendChild(el("div", "nl", T("Waarom:") + " " + L(g.waarom)));\n      w.appendChild(vouwKaart(c, "g" + gi, gi === 0));')

v(A, 'm("Zoek een zin, situatie, regel of onderwerp", "Search a phrase, situation, rule or topic", "Suche einen Satz, eine Situation, Regel oder ein Thema", "Cherche une phrase, une situation, une règle ou un thème")', 'm("Zoek een zin of situatie", "Search a phrase or situation", "Satz oder Situation suchen", "Cherche phrase ou situation")')
# ---------------------------------------------------------------- 8. Nood: de spoednummers bovenaan
v(A, '    w.appendChild(btn("← " + NU("naarInfo"), "nood-uit", noodNaarInfo));\n', '''    w.appendChild(btn("← " + NU("naarInfo"), "nood-uit", noodNaarInfo));
    // De spoednummers staan als eerste: in nood wil je niet hoeven zoeken
    var LS = noodLD(), sp = el("div", "card nood-kaart nood-boven"), sg = el("div", "nood-groep spoed");
    sg.appendChild(el("div", "sec-title", NU("spoed") + " · " + L(LS.naam || LS.kop)));
    if (noodLandCode() !== noodDoel()) sg.appendChild(el("p", "note nood-reisnoot", noodVul(NU("reisNoot"), { land: L(LS.naam) })));
    LS.spoed.forEach(function (n) { sg.appendChild(noodNummer(n, "spoed")); });
    sp.appendChild(sg); w.appendChild(sp);
''')
v(A, '    if (noodLandCode() !== noodDoel()) c.appendChild(el("p", "note nood-reisnoot", noodVul(NU("reisNoot"), { land: L(LD.naam) })));\n    c.appendChild(el("p", "note", NU("kaartUitleg")));\n    [["spoed", LD.spoed], ["algemeen"',
     '    c.appendChild(el("p", "note", NU("kaartUitleg")));\n    [["algemeen"')

# ---------------------------------------------------------------- 9. Uitspraak in gewone woorden (de sleutels blijven)
for oud, nieuw in (
    ('"Minimale paren": m("Minimale paren", "Minimal pairs", "Minimalpaare", "Paires minimales")', '"Minimale paren": m("Bijna gelijk", "Sound-alikes", "Klingt ähnlich", "Sons proches")'),
    ('"Shadowing": m("Shadowing", "Shadowing", "Shadowing", "Shadowing")', '"Shadowing": m("Nazeggen", "Repeat along", "Nachsprechen", "Répéter")'),
    ('"Minimaal paar": m("Minimaal paar", "Minimal pair", "Minimalpaar", "Paire minimale")', '"Minimaal paar": m("Bijna gelijke woorden", "Sound-alike words", "Ähnlich klingende Wörter", "Mots aux sons proches")')): v(I, oud, nieuw)

# ---------------------------------------------------------------- 10. Taal: een foute zin en drie regels die een lezer op het verkeerde been zetten
v(C, 'p("Me alegro de verte.", "Leuk je gezien te hebben.", "It was nice seeing you.", "Schön, dich gesehen zu haben.", "Ça m\'a fait plaisir de te voir.")',
     'p("Me alegro de haberte visto.", "Leuk je gezien te hebben.", "It was nice seeing you.", "Schön, dich gesehen zu haben.", "Ça m\'a fait plaisir de te voir.")')
v(C, '  "Me alegro de verte.": m("als je blij bent iemand te zien.", "when you are happy to see someone.", "wenn du dich freust, jemanden zu sehen.", "quand tu es content de voir quelqu\'un."),',
     '''  "Me alegro de verte.": m("als je blij bent iemand te zien.", "when you are happy to see someone.", "wenn du dich freust, jemanden zu sehen.", "quand tu es content de voir quelqu'un."),
  "Me alegro de haberte visto.": m("bij het afscheid. Bij het begroeten zeg je: Me alegro de verte.", "when saying goodbye. When greeting you say: Me alegro de verte.", "beim Abschied. Bei der Begrüßung sagst du: Me alegro de verte.", "au moment de partir. Pour saluer, on dit : Me alegro de verte."),''')
v(C, '  "Me alegro de verte.": [\n', '''  "Me alegro de haberte visto.": [
    p("Me ha gustado verte.", "Ik vond het fijn je te zien.", "I enjoyed seeing you.", "Es war schön, dich zu sehen.", "J'ai été content de te voir.")
  ],
  "Me alegro de verte.": [\n''')
v(C, 'var GLOSS = {\n', '''var GLOSS = {
  "haberte": m("je hebben", "having (you)", "dich haben", "t'avoir"), "visto": m("gezien", "seen", "gesehen", "vu"),
''')
if DEEL: T[C] = re.sub(r'(  "Me alegro de haberte visto.": m\().*?\),\n', lambda x: x.group(1) + '"bij het afscheid.", "when saying goodbye.", "beim Abschied.", "au moment de partir."),\n', T[C])
def achter(p, stuk, bij):
    """zet per taal een zin achter de uitleg die met stuk begint; bij = (nl, en, de, fr)"""
    i = T[p].find(stuk)
    if i < 0 or T[p].count(stuk) != 1: sys.exit("patch-teamreview: regel niet (één keer) gevonden: %r" % stuk[:60])
    j, uit = i, T[p][:i]
    for k in range(4):
        q = re.compile(r'"((?:[^"\\]|\\.)*)"').search(T[p], j - (1 if k == 0 else 0))
        uit += T[p][j - (1 if k == 0 else 0) + (1 if k == 0 else 0):q.end() - 1] + " " + bij[k] + '"' ; j = q.end()
    T[p] = uit + T[p][j:]
achter(C, "Woorden die eindigen op -o zijn meestal mannelijk.", ("Uitzonderingen die je veel hoort: la mano, el día, el problema.", "Common exceptions: la mano, el día, el problema.", "Häufige Ausnahmen: la mano, el día, el problema.", "Exceptions fréquentes : la mano, el día, el problema."))
achter(C, "yo = ik, tú = jij, él/ella = hij/zij", ("In Spanje hoor je ook vosotros (jullie): habláis.", "In Spain you also hear vosotros (you, plural): habláis.", "In Spanien hörst du auch vosotros (ihr): habláis.", "En Espagne, tu entends aussi vosotros (vous, pluriel) : habláis."))
achter(C, "Ser gebruik je voor wat iets of iemand is", ("Waar iets is, is altijd estar, ook als het nooit verandert: Madrid está en España.", "Where something is always takes estar, even if it never changes: Madrid está en España.", "Wo etwas ist, ist immer estar, auch wenn es sich nie ändert: Madrid está en España.", "Le lieu se dit toujours avec estar, même s'il ne change jamais : Madrid está en España."))

# ---------------------------------------------------------------- 11. Instellingen in groepen
def groep(voor, naam): v(H, voor, '<div class="set-groep" data-i18n="%s">%s</div>\n    ' % (naam, naam) + voor)
groep('<div class="setrow">\n      <label><span data-i18n="Taal">Taal</span>', "Taal en uiterlijk")
groep('<div class="setrow">\n      <label class="grow"><span data-i18n="Snelheid van voorlezen">', "Voorlezen")
groep('<div class="setrow">\n      <button id="offlineAlles"', "Zonder internet")
groep('<div class="setrow">\n      <label class="grow chk"><input id="tikGebaren"', "Gebaren en papegaai")
groep('<div class="setrow">\n      <p id="meldStatus"', "Meldingen en gegevens")

# ---------------------------------------------------------------- 12. Hulpteksten
REGELS = [  # (stukje dat in de regel staat, vervangingen)
    ("36 situaties", [("36 situaties", "96 situaties, per thema"), ("36 situations, such", "96 situations, by theme, such"), ("36 Situationen", "96 Situationen, nach Thema"), ("36 situations, comme", "96 situations, par thème, comme")]),
    ("(bij Vandaag)", [("(bij Vandaag)", "(bij Leren)"), ("(in Today)", "(in Learn)"), ("(unter Heute)", "(unter Lernen)"), ("(dans Aujourd'hui)", "(dans Apprendre)")]),
    ("Vandaag > Voortgang", [("Vandaag > Voortgang", "Leren > Voortgang"), ("Today > Progress", "Learn > Progress"), ("Heute > Fortschritt", "Lernen > Fortschritt"), ("Aujourd'hui > Progr", "Apprendre > Progr")]),
    ("en tik op Vertaal.", [("en tik op Vertaal.", "en druk op Enter (de blauwe toets op je toetsenbord). Met ⤢ laat je de vertaling groot zien, om je telefoon aan iemand te geven."), ("and tap Translate.", "and press Enter (the blue key on your keyboard). ⤢ shows the translation large, to hand your phone to someone."), ("und tippe auf Übersetzen.", "und drücke Enter (die blaue Taste auf deiner Tastatur). ⤢ zeigt die Übersetzung groß, um jemandem dein Handy zu geben."), ("et touche Traduire.", "et appuie sur Entrée (la touche bleue du clavier). ⤢ affiche la traduction en grand, pour tendre ton téléphone à quelqu'un.")]),
    ("(bij Naslag > Grammatica)", [("(bij Naslag > Grammatica)", "(bij Naslag > Regels en grammatica)"), ("(in Look up > Grammar)", "(in Look up > Rules and grammar)")]),
    ("de tegels Kaarten, Quiz, Situaties oefenen, Uitspraak en Voortgang, je dagdoel", [("de tegels Kaarten, Quiz, Situaties oefenen, Uitspraak en Voortgang, je dagdoel", "je dagdoel")]),
    ("Regels, Zin bouwen, Gespreksvragen, Mijn woorden en zinnen of Grammatica", [("Regels, Zin bouwen, Gespreksvragen, Mijn woorden en zinnen of Grammatica", "Regels en grammatica, Zin bouwen, Gespreksvragen of Mijn woorden en zinnen"), ("Rules, Build a sentence, Conversation questions, My words and sentences or Grammar", "Rules and grammar, Build a sentence, Conversation questions or My words and sentences"), ("Regeln, Satz bauen, Gesprächsfragen, Meine Wörter und Sätze oder Grammatik", "Regeln und Grammatik, Satz bauen, Gesprächsfragen oder Meine Wörter und Sätze"), ("Règles, Construire une phrase, Questions de conversation, Mes mots et phrases ou Grammaire", "Règles et grammaire, Construire une phrase, Questions de conversation ou Mes mots et phrases")]),
    ("Rechts naast het gesprek staan onderwerpen", [("Rechts naast het gesprek staan onderwerpen", "Boven het gesprek (op een breed scherm ernaast) staan onderwerpen"), ("To the right of the conversation are topics", "Above the conversation (beside it on a wide screen) are topics"), ("Rechts neben dem Gespräch stehen Themen", "Über dem Gespräch (auf einem breiten Bildschirm daneben) stehen Themen"), ("À droite de la conversation", "Au-dessus de la conversation (à côté sur un grand écran)")]),
    ("met minimale paren en shadowing", [("met minimale paren en shadowing", "met woorden die bijna gelijk klinken en met nazeggen"), ("with minimal pairs and shadowing", "with words that sound alike and by repeating along"), ("mit Minimalpaaren und Shadowing", "mit ähnlich klingenden Wörtern und mit Nachsprechen"), ("avec paires minimales et shadowing", "avec des mots aux sons proches et en répétant")]),
    ("De knop Nood staat altijd bovenaan.", [("De knop Nood staat altijd bovenaan.", "De knop Nood staat altijd bovenaan. Op de pagina staan de spoednummers als eerste."), ("The Emergency button is always at the top.", "The Emergency button is always at the top. The emergency numbers come first on the page."), ("Der Knopf Notfall steht immer oben.", "Der Knopf Notfall steht immer oben. Auf der Seite stehen die Notrufnummern zuerst."), ("Le bouton Urgence est toujours en haut.", "Le bouton Urgence est toujours en haut. Sur la page, les numéros d'urgence sont en premier.")]),
]
for stuk, lijst in REGELS:
    gevonden = 0
    for p in (A, C, I):
        rs = T[p].split("\n")
        for i, r in enumerate(rs):
            if stuk not in r: continue
            sleutel = re.match(r'^  "((?:[^"\\]|\\.)*)": m\(', r) if p == I else None
            kop, rest = (r[:sleutel.end()], r[sleutel.end():]) if sleutel else (r, None)
            deel = rest if sleutel else r
            if p == A and 'T("' in r and stuk == "Vandaag > Voortgang": continue   # sleutel van i18n: alleen de waarde verandert
            for o, n in lijst:
                if o not in deel: print("  let op, niet gevonden:", o[:50], "in", os.path.basename(p), i + 1); continue
                deel = deel.replace(o, n)
            rs[i] = (kop + deel) if sleutel else deel; gevonden += 1
        T[p] = "\n".join(rs)
    if not gevonden: sys.exit("patch-teamreview: hulptekst niet gevonden: " + stuk)

if DEEL: T[A] = T[A].replace('if (words.length) meer.appendChild(', 'if (words.length && IS_ES) meer.appendChild(')
for p in T: schrijf(p, T[p])

# ---------------------------------------------------------------- 13. Opmaak
CSS = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "teamreview.css"), encoding="utf8").read()
open(pad("css", "speels.css"), "a", encoding="utf8").write("\n" + CSS)
print("patch-teamreview: klaar")
