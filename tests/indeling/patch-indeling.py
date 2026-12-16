"""Testversie "nieuwe indeling" (alleen Spaans): vier delen in plaats van drie, met één ingang per doel.
- Praten: Gesprek (chat en tolk), Zinnen, Reageren  -> de taal nu gebruiken
- Leren: één leerpad per onderwerp: Woorden, Begrijpen, Fouten, Zinnen bouwen, Oefengesprek
- Vandaag: wat je vandaag doet: verder met je leerpad, herhalen, dagdoel, kaarten, quiz, uitspraak
- Naslag: zoeken in de hele app, plus Regels, Zin bouwen, Situaties, Gespreksvragen, Mijn zinnen, Grammatica
Gebruik: python3 patch-indeling.py <app.js>"""
import sys
p = sys.argv[1]; s = open(p).read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:90]); s = s.replace(a, b)

# --- pagina's ---
rep('''    ["shop", "Webshop"], ["mijnzinnen", "Mijn zinnen"], ["vandaag", "Vandaag"]
  ];''', '''    ["shop", "Webshop"], ["mijnzinnen", "Mijn zinnen"], ["vandaag", "Vandaag"], ["leerpad", "Leerpad"], ["naslag", "Naslag"]
  ];''')
rep('''    mijnzinnen: viewMijnZinnen, vandaag: viewVandaag
  };''', '''    mijnzinnen: viewMijnZinnen, vandaag: viewVandaag, leerpad: viewLeerpad, naslag: viewNaslag
  };''')
rep('''  var INTRO_STARTTAB = { reis: "zinnen", gesprek: "gesprek", leren: "vandaag" };''',
    '''  var INTRO_STARTTAB = { reis: "zinnen", gesprek: "gesprek", leren: "leerpad" };''')

# --- vier delen ---
i = s.index('  var DELEN = ['); j = s.index('  function tabNaam(t)', i)
s = s[:i] + '''  // TEST INDELING: vier delen, elk met één doel. Leren, Vandaag en Naslag hebben één beginpagina (hub); wat je daar
  // opent, krijgt bovenaan een knop terug naar die beginpagina in plaats van een rij tabjes.
  var DELEN = [
    { id: "praten", icoon: "🗣️", naam: m("Praten", "Talk", "Sprechen", "Parler"), tabs: ["gesprek", "zinnen", "reageren"] },
    { id: "leren", icoon: "🎓", naam: m("Leren", "Learn", "Lernen", "Apprendre"), tabs: ["leerpad"], hub: "leerpad" },
    { id: "vandaag", icoon: "📅", naam: m("Vandaag", "Today", "Heute", "Aujourd'hui"), tabs: ["vandaag"], hub: "vandaag", extra: ["uitspraak", "leren"] },
    { id: "naslag", icoon: "📖", naam: m("Naslag", "Look up", "Nachschlagen", "Référence"), tabs: ["naslag"], hub: "naslag", extra: ["regels", "bouwen", "onderwerpen", "mijnzinnen"] }
  ];
  function deelVan(tab) {
    // oefengesprekken en opdrachten horen bij Leren, ook als je ze via een andere knop opent
    if ((tab === "leren" && S.lMode === "opdrachten") || (tab === "gesprek" && S.gMode === "oefen")) return DELEN[1];
    if (tab === "leren" && (S.lMode === "grammatica" || S.lMode === "patronen" || S.lMode === "notities")) return DELEN[3];
    for (var i = 0; i < DELEN.length; i++) if (DELEN[i].tabs.indexOf(tab) >= 0) return DELEN[i];
    for (var k = 0; k < DELEN.length; k++) if ((DELEN[k].extra || []).indexOf(tab) >= 0) return DELEN[k];
    return null;
  }
  // Een deel opent op zijn beginpagina; Praten op de pagina waar je de vorige keer was
  function naarDeel(d) {
    if (d.hub) { if (d.id === "leren" && S.tab === "leerpad") S.lpOpen = null; S.gMode = S.gMode === "oefen" ? "chat" : S.gMode; go(d.hub); return; }
    if (S.gMode === "oefen") S.gMode = "chat";
    var laatst = store.get("deelLaatst", {}) || {};
    go(laatst[d.id] && d.tabs.indexOf(laatst[d.id]) >= 0 ? laatst[d.id] : d.tabs[0]);
  }
  function onthoudDeel() {
    var d = deelVan(S.tab); if (!d || d.hub) return;
    var l = store.get("deelLaatst", {}) || {};
    if (l[d.id] !== S.tab) { l[d.id] = S.tab; store.set("deelLaatst", l); }
  }
''' + s[j:]
rep('''  function deelTabs() {
    var d = deelVan(S.tab); if (!d) return null;
    var seg = el("div", "sub-seg deel-tabs");''', '''  function deelTabs() {
    var d = deelVan(S.tab); if (!d) return null;
    if (d.hub) {
      if (S.tab === d.hub) return null;
      // terug naar de beginpagina van dit deel (bij Leren: naar het onderwerp waar je mee bezig bent)
      var lpSc = d.id === "leren" && S.lp ? OEFEN.scene(S.lp) : null;
      var terug = btn("← " + (lpSc ? L(lpSc.naam) : L(d.naam)), "small terug-hub", function () {
        if (S.listening) stopMic();
        if (d.id === "leren") { S.lpOpen = S.lp || null; S.oefen = null; }
        go(d.hub);
      });
      var rij = el("div", "terug-rij"); rij.appendChild(terug);
      return rij;
    }
    var seg = el("div", "sub-seg deel-tabs");''')

# --- Gesprek: geen tab Oefenen meer (oefengesprekken staan bij Leren); in een oefengesprek geen chat/tolk-keuze ---
rep('''    [["chat", "💬 " + T("Chat")], ["tolk", "🗣️ " + T("Tolkmodus")], ["oefen", "🎯 " + T("Oefenen")]].forEach(function (x) {''',
    '''    [["chat", "💬 " + T("Chat")], ["tolk", "🗣️ " + T("Tolkmodus")]].filter(function () { return gMode() !== "oefen"; }).forEach(function (x) {''')
# --- Leren-modi: per deel alleen wat erbij hoort ---
# gedeelde bron (de, fr, en, nl): daar staat een filter voor de grammatica, die blijft in de nieuwe groep
_ged = '''    [["kaarten", "Kaarten"], ["quiz", "Quiz"], ["grammatica", "Grammatica"], ["patronen", "Patronen"], ["voortgang", "Voortgang"], ["notities", "Notities"], ["opdrachten", "Opdrachten"]].filter(function (k) { return MET_GRAMMATICA || k[0] !== "grammatica"; }).forEach(function (k) {'''
if _ged in s:
    rep(_ged, '''    var groep = S.lMode === "opdrachten" ? [] : (["grammatica", "patronen", "notities"].indexOf(S.lMode) >= 0
      ? [["grammatica", "Grammatica"], ["patronen", "Patronen"], ["notities", "Notities"]]
      : [["kaarten", "Kaarten"], ["quiz", "Quiz"], ["voortgang", "Voortgang"]]);
    groep.filter(function (k) { return MET_GRAMMATICA || k[0] !== "grammatica"; }).forEach(function (k) {''')
else: rep('''    [["kaarten", "Kaarten"], ["quiz", "Quiz"], ["grammatica", "Grammatica"], ["patronen", "Patronen"], ["voortgang", "Voortgang"], ["notities", "Notities"], ["opdrachten", "Opdrachten"]].forEach(function (k) {''',
    '''    var groep = S.lMode === "opdrachten" ? [] : (["grammatica", "patronen", "notities"].indexOf(S.lMode) >= 0
      ? [["grammatica", "Grammatica"], ["patronen", "Patronen"], ["notities", "Notities"]]
      : [["kaarten", "Kaarten"], ["quiz", "Quiz"], ["voortgang", "Voortgang"]]);
    groep.forEach(function (k) {''')
# --- Onderwerpen: alleen Vragen en Situaties (de oefeningen uit het boek staan bij Vandaag) ---
rep('''    w.appendChild(subSeg([["vragen", T("Vragen")], ["situaties", T("Situaties")], ["oefenen", T("Oefenen")]], tab, function (k) { S.onTab = k; }));''',
    '''    if (tab !== "oefenen") w.appendChild(subSeg([["vragen", T("Vragen")], ["situaties", T("Situaties")]], tab, function (k) { S.onTab = k; }));''')
rep('''    var tab = ["vragen", "situaties", "oefenen"].indexOf(S.onTab) >= 0 ? S.onTab : "vragen";''',
    '''    var tab = ["vragen", "situaties", "oefenen"].indexOf(S.onTab) >= 0 ? S.onTab : "vragen";
    if (tab === "oefenen" && deelVan("onderwerpen") && S.onVan !== "vandaag") tab = "situaties";''')
# Onderwerpen > Oefenen (uit het boek) geopend vanuit Vandaag hoort bij Vandaag
rep('''    if (tab === "leren" && (S.lMode === "grammatica" || S.lMode === "patronen" || S.lMode === "notities")) return DELEN[3];''',
    '''    if (tab === "leren" && (S.lMode === "grammatica" || S.lMode === "patronen" || S.lMode === "notities")) return DELEN[3];
    if (tab === "onderwerpen" && S.onTab === "oefenen") return DELEN[2];''')

# --- de nieuwe pagina's ---
rep('''  // ---------- Onderwerpen ----------''', r'''  // ================= TEST INDELING: Leerpad, Vandaag en Naslag =================
  // Leerpad: per onderwerp vijf stappen op één plek. De stappen openen de bestaande opdrachten en het oefengesprek.
  var LP_STAPPEN = [
    { id: "woorden", icoon: "📚", naam: m("Woorden", "Words", "Wörter", "Mots"), uit: m("De nieuwe woorden van dit gesprek, met een zin uit het gesprek, en invullen.", "The new words of this conversation, with a sentence from it, and filling them in.", "Die neuen Wörter dieses Gesprächs, mit einem Satz daraus, und einsetzen.", "Les nouveaux mots de cette conversation, avec une phrase, puis à compléter."), van: "uitleg0", tot: "uitleg1" },
    { id: "begrijpen", icoon: "💬", naam: m("Begrijpen en antwoorden", "Understand and answer", "Verstehen und antworten", "Comprendre et répondre"), uit: m("Wat zegt de ander en wat zeg jij terug?", "What does the other person say and what do you answer?", "Was sagt der andere und was antwortest du?", "Que dit l'autre et que réponds-tu ?"), van: "uitleg1", tot: "fouten" },
    { id: "fouten", icoon: "🔍", naam: m("Fouten", "Mistakes", "Fehler", "Erreurs"), uit: m("Fouten herkennen en verbeteren, van opvallend tot verstopt.", "Spot and fix mistakes, from obvious to hidden.", "Fehler erkennen und verbessern, von auffällig bis versteckt.", "Repérer et corriger les erreurs, des évidentes aux cachées."), van: "fouten", tot: "volgorde" },
    { id: "volgorde", icoon: "🧩", naam: m("Zinnen bouwen", "Building sentences", "Sätze bauen", "Construire des phrases"), uit: m("Zet de woorden in de goede volgorde.", "Put the words in the right order.", "Bring die Wörter in die richtige Reihenfolge.", "Mets les mots dans le bon ordre."), van: "volgorde", tot: null },
    { id: "gesprek", icoon: "🎯", naam: m("Oefengesprek", "Practice conversation", "Übungsgespräch", "Conversation d'entraînement"), uit: m("Voer het gesprek zelf: kies of zeg je antwoord.", "Have the conversation yourself: choose or say your answer.", "Führe das Gespräch selbst: Wähle oder sag deine Antwort.", "Mène la conversation : choisis ou dis ta réponse."), gesprek: true }
  ];
  function lpMin(st) {
    if (st.gesprek) return 5;
    var a = OPD_STAPPEN.indexOf(st.van), b = st.tot ? OPD_STAPPEN.indexOf(st.tot) : OPD_STAPPEN.length, t = 0;
    for (var i = a; i < b; i++) t += OPD_MIN[OPD_STAPPEN[i]] || 2;
    return t;
  }
  // Is een stap gedaan? Opdrachten: de voortgang staat voorbij die stap. Oefengesprek: niveau 1 gehaald.
  function lpKlaar(id, st) {
    if (st.gesprek) { var so = OEFEN.stand(oefStore(), id); return !!(so.n1 && so.n1.gehaald); }
    var r = (store.get("opdr", {}) || {})[id]; if (!r) return false;
    if (r.klaar) return true;
    return st.tot ? (r.stap || 0) >= OPD_STAPPEN.indexOf(st.tot) : false;
  }
  function lpAantal(id) { return LP_STAPPEN.filter(function (st) { return lpKlaar(id, st); }).length; }
  // De eerste stap die nog niet klaar is, in het onderwerp waar je het laatst mee bezig was (of het eerste onderwerp)
  function lpVolgende() {
    var ids = OEFEN.SCENES.map(function (x) { return x.id; }), laatst = store.get("lpLaatst", null);
    if (laatst && ids.indexOf(laatst) >= 0) ids = [laatst].concat(ids.filter(function (x) { return x !== laatst; }));
    for (var i = 0; i < ids.length; i++) for (var k = 0; k < LP_STAPPEN.length; k++) if (!lpKlaar(ids[i], LP_STAPPEN[k])) return { id: ids[i], st: LP_STAPPEN[k] };
    return null;
  }
  function lpStart(id, st) {
    S.lp = id; store.set("lpLaatst", id);
    if (st.gesprek) { S.gMode = "oefen"; oefStart(id); go("gesprek"); return; }
    S.lMode = "opdrachten"; opdStart(id, OPD_STAPPEN.indexOf(st.van)); go("leren");
  }
  function viewLeerpad() {
    var w = el("div", "leerpad");
    if (S.lpOpen && OEFEN.scene(S.lpOpen)) return lpOnderwerp(OEFEN.scene(S.lpOpen));
    w.appendChild(el("h2", "", "🎓 " + L(m("Leren per onderwerp", "Learn by topic", "Lernen nach Thema", "Apprendre par thème"))));
    w.appendChild(el("div", "note", L(m("Kies een onderwerp. Per onderwerp leer je in vijf stappen: woorden, begrijpen, fouten, zinnen bouwen en een oefengesprek. Alles voor dat onderwerp staat hier bij elkaar.", "Choose a topic. Each topic has five steps: words, understanding, mistakes, building sentences and a practice conversation. Everything for that topic is here together.", "Wähle ein Thema. Jedes Thema hat fünf Schritte: Wörter, Verstehen, Fehler, Sätze bauen und ein Übungsgespräch. Alles zu diesem Thema steht hier zusammen.", "Choisis un thème. Chaque thème a cinq étapes : mots, compréhension, erreurs, construction de phrases et une conversation d'entraînement. Tout ce qui concerne ce thème est réuni ici."))));
    var vg = lpVolgende();
    if (vg) {
      var vk = el("div", "card lp-verder");
      vk.appendChild(el("div", "sec-title", "▶ " + L(m("Ga verder", "Continue", "Weitermachen", "Continuer"))));
      vk.appendChild(el("div", "", L(OEFEN.scene(vg.id).naam) + " · " + vg.st.icoon + " " + L(vg.st.naam)));
      vk.appendChild(btn(L(m("Verder", "Go on", "Weiter", "Continuer")) + " →", "primary small lp-verder-knop", function () { lpStart(vg.id, vg.st); }));
      w.appendChild(vk);
    }
    var lijst = el("div", "lp-lijst");
    OEFEN.SCENES.forEach(function (sc) {
      var n = lpAantal(sc.id), b = el("button", "card lp-onderwerp" + (n === LP_STAPPEN.length ? " klaar" : ""));
      b.type = "button"; b.setAttribute("data-lp", sc.id);
      b.appendChild(el("div", "sec-title", L(sc.naam)));
      var bal = el("div", "lp-balk"), vul = el("div", "lp-vul"); vul.style.width = Math.round(100 * n / LP_STAPPEN.length) + "%"; bal.appendChild(vul);
      b.appendChild(bal);
      b.appendChild(el("div", "oef-niv", n + " " + L(m("van", "of", "von", "sur")) + " " + LP_STAPPEN.length + " " + L(m("stappen", "steps", "Schritten", "étapes")) + (n === LP_STAPPEN.length ? " ✓" : "")));
      b.addEventListener("click", function () { S.lpOpen = sc.id; S.lp = sc.id; render(); window.scrollTo(0, 0); });
      lijst.appendChild(b);
    });
    w.appendChild(lijst);
    return w;
  }
  function lpOnderwerp(sc) {
    var w = el("div", "leerpad");
    w.appendChild(el("div", "terug-rij")).appendChild(btn("← " + L(m("Alle onderwerpen", "All topics", "Alle Themen", "Tous les thèmes")), "small terug-hub", function () { S.lpOpen = null; render(); }));
    w.appendChild(el("h2", "", L(sc.naam)));
    var so = OEFEN.stand(oefStore(), sc.id);
    w.appendChild(el("div", "oef-niv", oefNivTekst(so.niveau, so.max)));
    var volgende = null;
    LP_STAPPEN.forEach(function (st, i) {
      var klaar = lpKlaar(sc.id, st);
      if (!klaar && !volgende) volgende = st;
      var k = el("div", "card lp-stap" + (klaar ? " klaar" : "") + (volgende === st ? " nu" : ""));
      k.setAttribute("data-stap", st.id);
      var kop = el("div", "lp-stap-kop");
      kop.appendChild(el("span", "lp-nr", klaar ? "✓" : String(i + 1)));
      kop.appendChild(el("span", "sec-title", st.icoon + " " + L(st.naam)));
      kop.appendChild(el("span", "lp-min", "± " + lpMin(st) + " min"));
      k.appendChild(kop);
      k.appendChild(el("div", "nl", L(st.uit)));
      k.appendChild(btn(klaar ? L(m("Nog eens", "Again", "Noch einmal", "Encore")) : L(m("Start", "Start", "Start", "Commencer")) + " →", (volgende === st ? "primary " : "") + "small lp-start", function () { lpStart(sc.id, st); }));
      w.appendChild(k);
    });
    return w;
  }
  // Vandaag: wat je vandaag doet, op één pagina
  function vandaagTegels() {
    var g = el("div", "tegels");
    [["🃏", m("Kaarten", "Cards", "Karten", "Cartes"), function () { S.lMode = "kaarten"; go("leren"); }],
     ["❓", m("Quiz", "Quiz", "Quiz", "Quiz"), function () { S.lMode = "quiz"; go("leren"); }],
     ["🎭", m("Situaties oefenen", "Practise situations", "Situationen üben", "S'entraîner aux situations"), function () { S.onTab = "oefenen"; S.onVan = "vandaag"; go("onderwerpen"); }],
     ["🔊", m("Uitspraak", "Pronunciation", "Aussprache", "Prononciation"), function () { go("uitspraak"); }],
     ["📈", m("Voortgang", "Progress", "Fortschritt", "Progrès"), function () { S.lMode = "voortgang"; go("leren"); }]
    ].forEach(function (t) { var b = btn(t[0] + " " + L(t[1]), "tegel", t[2]); g.appendChild(b); });
    return g;
  }
  function vandaagVerder() {
    var vg = lpVolgende(); if (!vg) return null;
    var k = el("div", "card lp-verder");
    k.appendChild(el("div", "sec-title", "▶ " + L(m("Verder met leren", "Continue learning", "Weiterlernen", "Continuer à apprendre"))));
    k.appendChild(el("div", "", L(OEFEN.scene(vg.id).naam) + " · " + vg.st.icoon + " " + L(vg.st.naam) + " · ± " + lpMin(vg.st) + " min"));
    k.appendChild(btn(L(m("Verder", "Go on", "Weiter", "Continuer")) + " →", "primary small lp-verder-knop", function () { lpStart(vg.id, vg.st); }));
    return k;
  }
  // Naslag: zoeken in de hele app en de vaste onderdelen als tegels
  function nsNorm(t) { return String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
  var NS_INDEX = null;
  function nsIndex() {
    if (NS_INDEX && NS_INDEX.lang === lang) return NS_INDEX.l;
    var l = [];
    Object.keys(PHRASES).forEach(function (cat) { PHRASES[cat].forEach(function (it) { l.push({ soort: "zin", es: it.es, tr: L(it.m), cat: cat }); }); });
    if (sitOk()) SITUATIES.forEach(function (st, i) {
      l.push({ soort: "sit", titel: st.n + ". " + sitTitel(st), i: i, tekst: st.r.map(function (r) { return sitDoelTx(r) + " " + sitEigenTx(r); }).join(" ") });
    });
    RULES.forEach(function (r, i) { l.push({ soort: "regel", titel: L(r.titel), i: i, tekst: L(r.uitleg) }); });
    OEFEN.SCENES.forEach(function (sc) { l.push({ soort: "onderwerp", titel: L(sc.naam), id: sc.id, tekst: "" }); });
    l.forEach(function (x) { x.zoek = nsNorm([x.es, x.tr, x.titel, x.tekst, x.cat].join(" ")); });
    NS_INDEX = { lang: lang, l: l };
    return l;
  }
  function nsZoek(q) {
    q = nsNorm(q).trim(); if (q.length < 2) return [];
    var w = q.split(/\s+/);
    return nsIndex().filter(function (x) { return w.every(function (y) { return x.zoek.indexOf(y) >= 0; }); });
  }
  function nsResultaten(q, box) {
    box.innerHTML = "";
    var r = nsZoek(q); if (q.trim().length < 2) return;
    if (!r.length) { box.appendChild(el("div", "note", L(m("Niets gevonden. Probeer een ander woord, in het Spaans of in je eigen taal.", "Nothing found. Try another word, in Spanish or in your own language.", "Nichts gefunden. Versuch ein anderes Wort, auf Spanisch oder in deiner Sprache.", "Rien trouvé. Essaie un autre mot, en espagnol ou dans ta langue.")))); return; }
    var groepen = [["onderwerp", "🎓", m("Leren", "Learn", "Lernen", "Apprendre")], ["zin", "💬", m("Zinnen", "Phrases", "Sätze", "Phrases")], ["sit", "🎭", m("Situaties", "Situations", "Situationen", "Situations")], ["regel", "📘", m("Regels", "Rules", "Regeln", "Règles")]];
    groepen.forEach(function (gr) {
      var deel = r.filter(function (x) { return x.soort === gr[0]; }); if (!deel.length) return;
      box.appendChild(el("div", "ns-kop", gr[1] + " " + L(gr[2]) + " (" + deel.length + ")"));
      deel.slice(0, 8).forEach(function (x) {
        if (x.soort === "zin") {
          var c = el("div", "card ns-zin"), line = el("div", "line-row"), tx = el("div", "txt");
          tx.appendChild(el("div", "es", x.es)); tx.appendChild(el("div", "nl", x.tr));
          line.appendChild(tx); line.appendChild(speakBtn(x.es)); line.appendChild(sterKnop(x.es, x.tr));
          c.appendChild(line); vlagOp(c, [[x.es, x.tr]], "zinnen"); box.appendChild(c);
          return;
        }
        var b = el("button", "card ns-hit"); b.type = "button"; b.setAttribute("data-soort", x.soort);
        b.appendChild(el("div", "sec-title", x.titel));
        b.addEventListener("click", function () {
          if (x.soort === "sit") { S.onTab = "situaties"; S.sitSel = x.i; go("onderwerpen"); }
          else if (x.soort === "regel") naarRegel(x.i);
          else { S.lpOpen = x.id; S.lp = x.id; go("leerpad"); }
        });
        box.appendChild(b);
      });
    });
  }
  function viewNaslag() {
    var w = el("div", "naslag");
    w.appendChild(el("h2", "", "📖 " + L(m("Naslag", "Look up", "Nachschlagen", "Référence"))));
    var inp = el("input", "ns-zoek"); inp.type = "search";
    inp.placeholder = "🔎 " + L(m("Zoek een zin, situatie, regel of onderwerp", "Search a phrase, situation, rule or topic", "Suche einen Satz, eine Situation, Regel oder ein Thema", "Cherche une phrase, une situation, une règle ou un thème"));
    inp.value = S.nsQ || "";
    var box = el("div", "ns-res");
    inp.addEventListener("input", function () { S.nsQ = inp.value; nsResultaten(inp.value, box); });
    w.appendChild(inp); w.appendChild(box);
    if (S.nsQ) nsResultaten(S.nsQ, box);
    var g = el("div", "tegels");
    [["📘", "Regels", function () { go("regels"); }], ["🧩", "Zin bouwen", function () { go("bouwen"); }],
     ["🎭", m("Situaties", "Situations", "Situationen", "Situations"), function () { S.onTab = "situaties"; go("onderwerpen"); }],
     ["❓", m("Gespreksvragen", "Conversation questions", "Gesprächsfragen", "Questions de conversation"), function () { S.onTab = "vragen"; go("onderwerpen"); }],
     ["⭐", "Mijn zinnen", function () { go("mijnzinnen"); }],
     ["📐", m("Grammatica", "Grammar", "Grammatik", "Grammaire"), function () { S.lMode = "grammatica"; go("leren"); }]
    ].filter(function (t) { return t[0] !== "📐" || typeof GRAMMAR === "undefined" || GRAMMAR.length > 0; }).forEach(function (t) { g.appendChild(btn(t[0] + " " + (typeof t[1] === "string" ? T(t[1]) : L(t[1])), "tegel", t[2])); });
    w.appendChild(g);
    return w;
  }
  // ---------- Onderwerpen ----------''')
rep('''  function viewVandaag() {
    var w = el("div");
    w.appendChild(dagKaart());''', '''  function viewVandaag() {
    var w = el("div");
    var vv = vandaagVerder(); if (vv) w.appendChild(vv);
    w.appendChild(vandaagTegels());
    w.appendChild(dagKaart());''')
# Opdrachten vanuit het leerpad: na de laatste stap van een deel terug naar het leerpad (de knoppen van het deel blijven)
open(p, 'w').write(s)
print("patch-indeling: ok")

# --- hulp: uitleg bij het vraagteken op Leerpad en Naslag ---
s = open(p).read()
oud = '''  var TAB_GUIDE = [
'''
assert s.count(oud) == 1
s = s.replace(oud, oud + '''    { n: m("Leerpad", "Learning path", "Lernpfad", "Parcours"),
      w: m("Leren per onderwerp: alles voor één gesprek op één plek, in vijf stappen.", "Learning by topic: everything for one conversation in one place, in five steps.", "Lernen nach Thema: alles für ein Gespräch an einem Ort, in fünf Schritten.", "Apprendre par thème : tout pour une conversation au même endroit, en cinq étapes."),
      k: [m("Kies een onderwerp. Je ziet de vijf stappen en hoe ver je bent.", "Choose a topic. You see the five steps and how far you are.", "Wähle ein Thema. Du siehst die fünf Schritte und wie weit du bist.", "Choisis un thème. Tu vois les cinq étapes et où tu en es."),
          m("De stap met de gekleurde rand is de volgende. Tik op Start.", "The step with the coloured border is next. Tap Start.", "Der Schritt mit dem farbigen Rand ist der nächste. Tippe auf Start.", "L'étape au bord coloré est la suivante. Touche Commencer."),
          m("Met de knop linksboven ga je terug naar het onderwerp.", "Use the button at the top left to go back to the topic.", "Mit der Taste oben links gehst du zurück zum Thema.", "Le bouton en haut à gauche te ramène au thème.")] },
    { n: m("Naslag", "Look up", "Nachschlagen", "Référence"),
      w: m("Alles opzoeken op één plek: zinnen, situaties, regels en onderwerpen.", "Look everything up in one place: phrases, situations, rules and topics.", "Alles an einem Ort nachschlagen: Sätze, Situationen, Regeln und Themen.", "Tout chercher au même endroit : phrases, situations, règles et thèmes."),
      k: [m("Typ een woord in het Spaans of in je eigen taal.", "Type a word in Spanish or in your own language.", "Tippe ein Wort auf Spanisch oder in deiner Sprache.", "Tape un mot en espagnol ou dans ta langue."),
          m("Of kies een tegel: Regels, Zin bouwen, Gespreksvragen, Mijn woorden en zinnen of Grammatica.", "Or choose a tile: Rules, Build a sentence, Conversation questions, My words and sentences or Grammar.", "Oder wähle eine Kachel: Regeln, Satz bauen, Gesprächsfragen, Meine Wörter und Sätze oder Grammatik.", "Ou choisis une tuile : Règles, Construire une phrase, Questions de conversation, Mes mots et phrases ou Grammaire.")] },
''')
open(p, 'w').write(s)
print("hulp: ok")
