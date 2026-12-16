"""Testversie nieuwe indeling, ronde 2: de tien verbeterpunten.
Gebruik: python3 patch-indeling2.py <app.js> <index.html>"""
import sys
p, ph = sys.argv[1], sys.argv[2]
s = open(p).read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:100]); s = s.replace(a, b)

# ---- 1. Eén pagina Zinnen met drie filters: per onderwerp, per situatie, wat zeg ik terug ----
rep('''tabs: ["gesprek", "zinnen", "reageren"] },''', '''tabs: ["gesprek", "zinnen"], extra: ["reageren"] },''')
rep('''    if (tab === "vastlopen") { S.zinVast = true; tab = "zinnen"; }   // Vastlopen staat op de pagina Zinnen''',
    '''    if (tab === "vastlopen") { S.zinVast = true; tab = "zinnen"; }   // Vastlopen staat op de pagina Zinnen
    // TEST INDELING: Reageren en Situaties zijn filters op de pagina Zinnen
    if (tab === "reageren") { S.zFilter = "reageren"; S.zinVast = false; tab = "zinnen"; }
    if (tab === "onderwerpen" && S.onTab === "situaties") { S.zFilter = "situatie"; S.zinVast = false; S.onTab = "vragen"; tab = "zinnen"; }''')
rep('''  function viewZinnen() {
    var w = el("div");
    var row = el("div", "chips");
    var vastBtn = function () { row.appendChild(btn(T("Vastlopen"), S.zinVast ? "primary small" : "small", function () { S.zinVast = true; render(); })); };
    Object.keys(PHRASES).forEach(function (cat) {
      row.appendChild(btn(T(cat), !S.zinVast && S.cat === cat ? "primary small" : "small", function () { S.cat = cat; S.zinVast = false; render(); }));
      if (cat === "Doorvragen") vastBtn();
    });
    if (!PHRASES["Doorvragen"]) vastBtn();
    w.appendChild(row);''', '''  var Z_FILTERS = [["onderwerp", m("Per onderwerp", "By topic", "Nach Thema", "Par thème")], ["situatie", m("Per situatie", "By situation", "Nach Situation", "Par situation")], ["reageren", m("Wat zeg ik terug?", "What do I say back?", "Was sage ich zurück?", "Que répondre ?")]];
  function zFilter() { var f = S.zFilter || "onderwerp"; if (f === "situatie" && !sitOk()) f = "onderwerp"; return f; }
  function viewZinnen() {
    var top = el("div");
    if (S.zinVast) {
      top.appendChild(el("h2", "", "🆘 " + L(m("Ik loop vast", "I'm stuck", "Ich hänge fest", "Je bloque"))));
      top.appendChild(viewVastlopen());
      return top;
    }
    var f = zFilter();
    top.appendChild(subSeg(Z_FILTERS.filter(function (x) { return x[0] !== "situatie" || sitOk(); }).map(function (x) { return [x[0], L(x[1])]; }), f, function (k) { S.zFilter = k; S.zinVast = false; }));
    top.lastChild.classList.add("z-filter");
    if (f === "situatie") { top.appendChild(viewSituaties()); return top; }
    if (f === "reageren") { top.appendChild(viewReageren()); return top; }
    top.appendChild(viewZinnenLijst());
    return top;
  }
  function viewZinnenLijst() {
    var w = el("div");
    var row = el("div", "chips");
    Object.keys(PHRASES).forEach(function (cat) {
      row.appendChild(btn(T(cat), S.cat === cat ? "primary small" : "small", function () { S.cat = cat; S.zinVast = false; render(); }));
    });
    w.appendChild(row);''')
# Onderwerpen: alleen nog Gespreksvragen (Naslag) en Situaties oefenen (Vandaag)
rep('''    if (tab === "oefenen" && deelVan("onderwerpen") && S.onVan !== "vandaag") tab = "situaties";
    var w = el("div");
    if (tab !== "oefenen") w.appendChild(subSeg([["vragen", T("Vragen")], ["situaties", T("Situaties")]], tab, function (k) { S.onTab = k; }));''',
    '''    if (tab === "situaties" || (tab === "oefenen" && S.onVan !== "vandaag")) tab = "vragen";
    var w = el("div");
    if (tab === "vragen") w.appendChild(el("h2", "", "❓ " + L(m("Gespreksvragen", "Conversation questions", "Gesprächsfragen", "Questions de conversation"))));''')

# ---- 2. Mijn zinnen en Notities samen: "Mijn woorden en zinnen", met een notitie bij elke zin ----
rep('''["mijnzinnen", "Mijn zinnen"]''', '''["mijnzinnen", "Mijn woorden en zinnen"]''')
rep('''  function viewMijnZinnen() {
    var w = el("div"), l = mijnZinnen();
    if (!l.length) {''', '''  function viewMijnZinnen() {
    var w = viewMijnZinnenLijst();
    // eigen woorden (de vroegere Notities) staan op dezelfde pagina
    var sec = el("div", "mz-eigen");
    sec.appendChild(el("h3", "", "✍️ " + L(m("Eigen woorden en zinnen", "Your own words and sentences", "Eigene Wörter und Sätze", "Tes propres mots et phrases"))));
    sec.appendChild(viewNotities());
    w.appendChild(sec);
    return w;
  }
  function mzNotitieZet(es, tekst) {
    var l = mijnZinnen(); l.forEach(function (z) { if (z.es === es) { if (tekst) z.notitie = tekst; else delete z.notitie; } }); store.set("mijnZinnen", l);
  }
  function viewMijnZinnenLijst() {
    var w = el("div"), l = mijnZinnen();
    if (!l.length) {''')
rep('''      c.appendChild(el("div", "sec-title", "☆ " + T("Mijn zinnen")));''', '''      c.appendChild(el("div", "sec-title", "☆ " + L(m("Mijn woorden en zinnen", "My words and sentences", "Meine Wörter und Sätze", "Mes mots et phrases"))));''')
rep('''    kop.appendChild(el("div", "sec-title", "★ " + T("Mijn zinnen") + " (" + l.length + ")"));''', '''    kop.appendChild(el("div", "sec-title", "★ " + L(m("Bewaarde zinnen", "Saved sentences", "Gespeicherte Sätze", "Phrases gardées")) + " (" + l.length + ")"));''')
rep('''      line.appendChild(tx); line.appendChild(speakBtn(z.es)); line.appendChild(sterKnop(z.es, z.eigen));
      c.appendChild(line);
      w.appendChild(c);''', '''      if (z.notitie && S.mzNot !== z.es) tx.appendChild(el("div", "mz-notitie", "📝 " + z.notitie));
      line.appendChild(tx); line.appendChild(speakBtn(z.es)); line.appendChild(sterKnop(z.es, z.eigen));
      c.appendChild(line);
      if (S.mzNot === z.es) {
        var ta = notInvoer("mz-not-in", z.notitie || "", L(m("Jouw notitie bij deze zin", "Your note on this sentence", "Deine Notiz zu diesem Satz", "Ta note sur cette phrase")), true);
        c.appendChild(ta);
        var rr = el("div", "row");
        rr.appendChild(btn(T("Bewaren"), "primary small mz-not-bewaar", function () { mzNotitieZet(z.es, ta.value.trim()); S.mzNot = null; render(); }));
        rr.appendChild(btn(L(m("Annuleren", "Cancel", "Abbrechen", "Annuler")), "small", function () { S.mzNot = null; render(); }));
        c.appendChild(rr);
      } else c.appendChild(btn("📝 " + (z.notitie ? L(m("Notitie wijzigen", "Edit note", "Notiz ändern", "Modifier la note")) : L(m("Notitie", "Note", "Notiz", "Note"))), "small mz-not-knop", function () { S.mzNot = z.es; render(); }));
      w.appendChild(c);''')
# empty state no longer returns before the own words: viewMijnZinnenLijst keeps its early return (it is just the list)
rep('''      ? [["grammatica", "Grammatica"], ["patronen", "Patronen"], ["notities", "Notities"]]''', '''      ? [["grammatica", "Grammatica"], ["patronen", "Patronen"]]''')
rep('''    if (tab === "leren" && (S.lMode === "grammatica" || S.lMode === "patronen" || S.lMode === "notities")) return DELEN[3];''',
    '''    if (tab === "leren" && (S.lMode === "grammatica" || S.lMode === "patronen")) return DELEN[3];''')
rep('''    if (S.lMode === "kaarten") w.appendChild(viewKaarten());''', '''    if (S.lMode === "notities") { S.lMode = "kaarten"; setTimeout(function () { go("mijnzinnen"); }, 0); }
    if (S.lMode === "kaarten") w.appendChild(viewKaarten());''')

# ---- Naslag: tegels (Situaties staat nu bij Praten > Zinnen) ----
rep('''     ["🎭", m("Situaties", "Situations", "Situationen", "Situations"), function () { S.onTab = "situaties"; go("onderwerpen"); }],
''', '')
rep('''     ["⭐", "Mijn zinnen", function () { go("mijnzinnen"); }],''', '''     ["⭐", m("Mijn woorden en zinnen", "My words and sentences", "Meine Wörter und Sätze", "Mes mots et phrases"), function () { go("mijnzinnen"); }],''')
rep('''          if (x.soort === "sit") { S.onTab = "situaties"; S.sitSel = x.i; go("onderwerpen"); }''', '''          if (x.soort === "sit") { S.zFilter = "situatie"; S.zinVast = false; S.sitSel = x.i; go("zinnen"); }''')
# zoeken: ook in je eigen bewaarde zinnen en notities
# je eigen zinnen en notities: bij elke zoekopdracht vers (die kunnen net veranderd zijn)
rep('''    return nsIndex().filter(function (x) {''', '''    var eigen = [];
    mijnZinnen().forEach(function (z) { eigen.push({ soort: "mijn", titel: z.es, tekst: (z.eigen || "") + " " + (z.notitie || "") }); });
    notLijst().forEach(function (x) { eigen.push({ soort: "mijn", titel: x.w, tekst: (x.v || "") + " " + (x.n || "") }); });
    eigen.forEach(function (x) { x.zoek = nsNorm(x.titel + " " + x.tekst); });
    return eigen.concat(nsIndex()).filter(function (x) {''')
rep('''    var groepen = [["onderwerp", "🎓", m("Leren", "Learn", "Lernen", "Apprendre")],''', '''    var groepen = [["mijn", "⭐", m("Mijn woorden en zinnen", "My words and sentences", "Meine Wörter und Sätze", "Mes mots et phrases")], ["onderwerp", "🎓", m("Leren", "Learn", "Lernen", "Apprendre")],''')
rep('''          else if (x.soort === "regel") naarRegel(x.i);''', '''          else if (x.soort === "regel") naarRegel(x.i);
          else if (x.soort === "mijn") go("mijnzinnen");''')

# ---- 3. Verborgen tikgebaren standaard uit (aan te zetten bij Instellingen) ----
rep('''  document.addEventListener("click", function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest("button, a, input, textarea, select, details, label, nav, .dock, #navHandle, .carousel, .leafdots, #settings, .langmenu, .transout")) return;''',
    '''  document.addEventListener("click", function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (!store.get("tikGebaren", false)) return;   // TEST INDELING: standaard uit, zie Instellingen
    if (t.closest("button, a, input, textarea, select, details, label, nav, .dock, #navHandle, .carousel, .leafdots, #settings, .langmenu, .transout")) return;''')
rep('''    var papRust = document.getElementById("papRust");''', '''    var tikG = document.getElementById("tikGebaren");
    if (tikG) { tikG.checked = !!store.get("tikGebaren", false); tikG.onchange = function () { store.set("tikGebaren", tikG.checked); }; }
    var papRust = document.getElementById("papRust");''')

# ---- 4. De microfoon in de vertaalbalk: zeg duidelijk wat hij doet ----
rep('''    var label = S.listening ? T("Stop") : T("Spreek een Spaanse reactie in");
    b.textContent = S.listening ? "⏹" : "🎤";''', '''    var label = S.listening ? T("Stop") : L(m("Laat de ander iets in het Spaans zeggen: het komt in Gesprek, met de vertaling", "Let the other person say something in Spanish: it goes to Conversation, with the translation", "Lass die andere Person etwas auf Spanisch sagen: es kommt ins Gespräch, mit Übersetzung", "Laisse l'autre dire quelque chose en espagnol : ça va dans Conversation, avec la traduction"));
    if (S.listening) b.textContent = "⏹"; else b.innerHTML = "🎤<span class=\\"mic-taal\\">ES</span>";''')
rep('''      var lm = el("div", "bad listen-msg", "● " + T("Luistert…"));''', '''      var lm = el("div", "bad listen-msg", "● " + L(m("Luistert naar Spaans… Daarna zie je het in Gesprek, met de vertaling.", "Listening for Spanish… Then you'll see it in Conversation, with the translation.", "Hört auf Spanisch… Danach siehst du es im Gespräch, mit Übersetzung.", "Écoute l'espagnol… Ensuite tu le vois dans Conversation, avec la traduction.")));''')

# ---- 5. Stap "Zinnen bouwen" heet "Woordvolgorde" (Zin bouwen is iets anders) ----
rep('''naam: m("Zinnen bouwen", "Building sentences", "Sätze bauen", "Construire des phrases"),''', '''naam: m("Woordvolgorde", "Word order", "Wortstellung", "Ordre des mots"),''', 2)
rep('''Per onderwerp leer je in vijf stappen: woorden, begrijpen, fouten, zinnen bouwen en een oefengesprek.''', '''Per onderwerp leer je in vijf stappen: woorden, begrijpen, fouten, woordvolgorde en een oefengesprek.''')
rep('''Each topic has five steps: words, understanding, mistakes, building sentences and a practice conversation.''', '''Each topic has five steps: words, understanding, mistakes, word order and a practice conversation.''')
rep('''Jedes Thema hat fünf Schritte: Wörter, Verstehen, Fehler, Sätze bauen und ein Übungsgespräch.''', '''Jedes Thema hat fünf Schritte: Wörter, Verstehen, Fehler, Wortstellung und ein Übungsgespräch.''')
rep('''Chaque thème a cinq étapes : mots, compréhension, erreurs, construction de phrases et une conversation d'entraînement.''', '''Chaque thème a cinq étapes : mots, compréhension, erreurs, ordre des mots et une conversation d'entraînement.''')

# ---- 6. Info en Instellingen: elk een eigen rol, en de Webshop goed vindbaar ----
rep('''  function viewInfo() {
    var w = el("div");''', '''  function viewInfo() {
    var w = el("div");
    var ir = el("div", "tegels info-tegels");
    ir.appendChild(btn("🛍 " + T("Webshop"), "tegel", function () { go("shop"); }));
    ir.appendChild(btn("⚙ " + L(m("Instellingen", "Settings", "Einstellungen", "Réglages")), "tegel", function (e) { e.stopPropagation(); var sb = document.getElementById("setBtn"); if (sb) sb.click(); }));
    w.appendChild(ir);
    w.appendChild(el("div", "note", L(m("Hier staat alles over de app: uitleg per onderdeel, spraak, offline en privacy. Wat je zelf instelt (taal, thema, stem) staat bij ⚙ Instellingen.", "Everything about the app is here: help per part, speech, offline and privacy. What you set yourself (language, theme, voice) is under ⚙ Settings.", "Hier steht alles über die App: Hilfe pro Teil, Sprache, offline und Datenschutz. Was du selbst einstellst (Sprache, Thema, Stimme), findest du unter ⚙ Einstellungen.", "Tout sur l'appli est ici : aide par partie, voix, hors ligne et confidentialité. Ce que tu règles toi-même (langue, thème, voix) est dans ⚙ Réglages."))));''')

# ---- 7. "Ik loop vast" als vaste knop bij Praten ----
rep('''    d.tabs.forEach(function (t) {
      var b = btn(tabNaam(t), "sub-tab" + (S.tab === t ? " active" : ""), function () { go(t); });''', '''    d.tabs.forEach(function (t) {
      var aan = S.tab === t && !(t === "zinnen" && S.zinVast);
      var b = btn(tabNaam(t), "sub-tab" + (aan ? " active" : ""), function () { if (t === "zinnen") S.zinVast = false; go(t); });''')
rep('''      b.setAttribute("role", "tab"); b.setAttribute("aria-selected", S.tab === t ? "true" : "false"); b.setAttribute("data-tab", t);
      seg.appendChild(b);
    });
    return seg;''', '''      b.setAttribute("role", "tab"); b.setAttribute("aria-selected", aan ? "true" : "false"); b.setAttribute("data-tab", t);
      seg.appendChild(b);
    });
    if (d.id === "praten") {
      var vast = btn("🆘 " + L(m("Ik loop vast", "I'm stuck", "Ich hänge fest", "Je bloque")), "sub-tab vast-knop" + (S.zinVast && S.tab === "zinnen" ? " active" : ""), function () { if (S.listening) stopMic(); S.zinVast = true; if (S.tab === "zinnen") render(); else go("zinnen"); window.scrollTo(0, 0); });
      vast.setAttribute("data-tab", "vastlopen");
      seg.appendChild(vast);
    }
    return seg;''')

# ---- 8. Twee meldknoppen, elk met een eigen naam ----
rep('''d.appendChild(btn(les ? "⚑ " + L(m("Meld een fout", "Report a mistake", "Fehler melden", "Signaler une erreur")) : "⚑ " + T("Meld fout"), "small meld-knop", formulier)); }''',
    '''d.appendChild(btn(les ? "⚑ " + (document.querySelector("#view .btn.vlag") ? L(m("Iets anders melden", "Report something else", "Etwas anderes melden", "Signaler autre chose")) : L(m("Meld een fout", "Report a mistake", "Fehler melden", "Signaler une erreur"))) : "⚑ " + T("Meld fout"), "small meld-knop", formulier)); }''')
rep('''    b.title = L(m("Meld een foute vertaling", "Report a wrong translation", "Falsche Übersetzung melden", "Signaler une traduction fausse"));''',
    '''    b.title = L(m("Vertaling klopt niet", "Translation is wrong", "Übersetzung stimmt nicht", "La traduction est fausse"));''')
# de knop onderaan wordt gemaakt voordat de pagina in beeld staat: na het tekenen de naam nog eens zetten
rep('''    var mp = meldPagina(); if (mp) view.appendChild(mp);   // 5.5: overal een fout kunnen melden''',
    '''    var mp = meldPagina(); if (mp) view.appendChild(mp);   // 5.5: overal een fout kunnen melden
    if (mp && view.querySelector(".btn.vlag")) { var mk = mp.querySelector(".meld-knop"); if (mk) mk.textContent = "⚑ " + L(m("Iets anders melden", "Report something else", "Etwas anderes melden", "Signaler autre chose")); }''')

# ---- 9. Na de introductie met "leren": meteen het eerste onderwerp ----
rep('''Un peu chaque jour : révisions, cartes et exercices"), "vandaag"]''', '''Un peu chaque jour : révisions, cartes et exercices"), "leerpad"]''')
rep('''      go(doelTab || (INTRO_DOELEN.filter(function (d) { return d[0] === store.get("doel", ""); })[0] || [])[4] || "zinnen");''',
    '''      var naarTab = doelTab || (INTRO_DOELEN.filter(function (d) { return d[0] === store.get("doel", ""); })[0] || [])[4] || "zinnen";
      if (naarTab === "leerpad" && OEFEN.SCENES.length) { S.lpOpen = S.lp = OEFEN.SCENES[0].id; }
      go(naarTab);''')

# ---- 10. Dagdoel: zeg wat er telt, met een voorbeeld ----
rep('''      : L(m("Elke herhaalde zin, kaart, quizvraag, opdracht of beurt in een oefengesprek telt mee.", "Every repeated sentence, card, quiz question, task or turn in a practice conversation counts.", "Jeder wiederholte Satz, jede Karte, Quizfrage, Aufgabe oder Runde im Übungsgespräch zählt.", "Chaque phrase répétée, carte, question de quiz, exercice ou tour dans une conversation d'entraî''',
    '''      : L(m("Telt mee: elke stap in een opdracht, beurt in een oefengesprek, kaart, quizvraag of herhaalde zin. Voorbeeld: Woorden, Begrijpen en Fouten van één onderwerp zijn samen al 12.", "Counts: every step in a task, turn in a practice conversation, card, quiz question or repeated sentence. Example: Words, Understanding and Mistakes of one topic together already make 12.", "Zählt: jeder Schritt in einer Aufgabe, jede Runde im Übungsgespräch, Karte, Quizfrage oder wiederholter Satz. Beispiel: Wörter, Verstehen und Fehler eines Themas ergeben zusammen schon 12.", "Compte : chaque étape d'exercice, tour de conversation d'entraînement, carte, question de quiz ou phrase répétée. Exemple : Mots, Compréhension et Erreurs d'un thème font déjà 12.")) || L(m("Elke herhaalde zin, kaart, quizvraag, opdracht of beurt in een oefengesprek telt mee.", "Every repeated sentence, card, quiz question, task or turn in a practice conversation counts.", "Jeder wiederholte Satz, jede Karte, Quizfrage, Aufgabe oder Runde im Übungsgespräch zählt.", "Chaque phrase répétée, carte, question de quiz, exercice ou tour dans une conversation d'entraî''')

# ---- hulp bij het vraagteken: Zinnen, Mijn woorden en zinnen, Vandaag ----
rep('''      k: [m("Kies bovenaan een groep.", "Choose a group at the top.", "Wähle oben eine Gruppe.", "Choisis un groupe en haut."),''',
    '''      k: [m("Kies bovenaan: Per onderwerp, Per situatie of Wat zeg ik terug?", "Choose at the top: By topic, By situation or What do I say back?", "Wähle oben: Nach Thema, Nach Situation oder Was sage ich zurück?", "Choisis en haut : Par thème, Par situation ou Que répondre ?"),
          m("Weet je even niets? Tik op 🆘 Ik loop vast, naast de tabjes van Praten.", "Lost for words? Tap 🆘 I'm stuck, next to the Talk tabs.", "Fällt dir nichts ein? Tippe auf 🆘 Ich hänge fest, neben den Tabs von Sprechen.", "Plus d'idée ? Touche 🆘 Je bloque, à côté des onglets de Parler."),
          m("Bij Per onderwerp kies je een groep.", "With By topic you choose a group.", "Bei Nach Thema wählst du eine Gruppe.", "Avec Par thème, tu choisis un groupe."),''')
rep('''          m("Naast Doorvragen staat de knop Vastlopen: zinnen voor als je even niets weet.", "Next to Ask follow-ups is the Stuck button: phrases for when you don't know what to say.", "Neben Nachfragen steht der Knopf Hänger: Sätze, wenn dir nichts einfällt.", "À côté de Poser des questions se trouve le bouton Bloqué : des phrases pour quand tu ne sais plus quoi dire.")] },''',
    '''          m("Tik op ⚑ als een vertaling niet klopt. Iets anders melden doe je onderaan de pagina.", "Tap ⚑ if a translation is wrong. Report anything else at the bottom of the page.", "Tippe auf ⚑, wenn eine Übersetzung nicht stimmt. Anderes meldest du unten auf der Seite.", "Touche ⚑ si une traduction est fausse. Pour autre chose, signale-le en bas de la page.")] },''')
rep('''    { n: m("Mijn zinnen", "My sentences", "Meine Sätze", "Mes phrases"),
      w: m("Je eigen zinnenboek: alles wat je met het sterretje bewaart.", "Your own phrasebook: everything you keep with the star.", "Dein eigenes Satzbuch: alles, was du mit dem Sternchen speicherst.", "Ton propre carnet de phrases : tout ce que tu gardes avec l'étoile."),''',
    '''    { n: m("Mijn woorden en zinnen", "My words and sentences", "Meine Wörter und Sätze", "Mes mots et phrases"),
      w: m("Je eigen zinnenboek: alles wat je met het sterretje bewaart, met je eigen notities, en daaronder je eigen woorden.", "Your own phrasebook: everything you keep with the star, with your own notes, and below it your own words.", "Dein eigenes Satzbuch: alles, was du mit dem Sternchen speicherst, mit eigenen Notizen, und darunter deine eigenen Wörter.", "Ton propre carnet : tout ce que tu gardes avec l'étoile, avec tes notes, et en dessous tes propres mots."),''')
rep('''          m("Je bewaarde zinnen komen terug bij Oefenen > Vandaag > Herhalen.", "Your saved sentences come back in Practise > Today > Review.", "Deine gespeicherten Sätze kommen bei Üben > Heute > Wiederholen zurück.", "Tes phrases gardées reviennent dans S'entraîner > Aujourd'hui > Réviser.")] },''',
    '''          m("Tik op 📝 Notitie om iets bij een zin te schrijven.", "Tap 📝 Note to write something with a sentence.", "Tippe auf 📝 Notiz, um etwas zu einem Satz zu schreiben.", "Touche 📝 Note pour écrire quelque chose sur une phrase."),
          m("Onderaan zet je eigen woorden met je eigen vertaling.", "At the bottom you add your own words with your own translation.", "Unten trägst du eigene Wörter mit eigener Übersetzung ein.", "En bas, tu ajoutes tes propres mots avec ta traduction."),
          m("Je bewaarde zinnen komen terug bij Vandaag > Herhalen.", "Your saved sentences come back in Today > Review.", "Deine gespeicherten Sätze kommen bei Heute > Wiederholen zurück.", "Tes phrases gardées reviennent dans Aujourd'hui > Réviser.")] },''')
open(p, 'w').write(s)

# ---- index.html: instelling voor de tikgebaren, microfoon-uitleg, Instellingen met titel ----
h = open(ph).read()
a = '''    <div class="setrow">
      <label class="grow chk"><input id="papRust" type="checkbox">'''
assert h.count(a) == 1
h = h.replace(a, '''    <div class="setrow">
      <label class="grow chk"><input id="tikGebaren" type="checkbox"> <span>Tikgebaren: tik op de zijkant voor de vorige of volgende pagina, op de banner voor een ander thema, op een leeg stuk om de knoppen te verbergen</span></label>
    </div>
''' + a)
a = '''  <div id="settings" class="settings" aria-hidden="true">
'''
assert h.count(a) == 1
h = h.replace(a, a + '''    <div class="set-kop">⚙ Instellingen <span class="note">: wat je zelf instelt. Uitleg en webshop staan bij <b>i</b>.</span></div>
''')
a = '''aria-label="Spreek een Spaanse reactie in">🎤</button>'''
assert h.count(a) == 1
h = h.replace(a, '''aria-label="Laat de ander iets in het Spaans zeggen">🎤<span class="mic-taal">ES</span></button>''')
open(ph, 'w').write(h)
print("patch-indeling2: ok")

# ---- Webshop: knop terug naar Info (de pagina hoort bij geen deel, en de tikgebaren staan nu uit) ----
s = open(p).read()
a = '''  function deelTabs() {
    var d = deelVan(S.tab); if (!d) return null;'''
assert s.count(a) == 1
s = s.replace(a, '''  function deelTabs() {
    var d = deelVan(S.tab);
    if (!d && S.tab === "shop") {
      var sr = el("div", "terug-rij");
      sr.appendChild(btn("← Info", "small terug-hub", function () { go("info"); }));
      return sr;
    }
    if (!d) return null;''')
a = '''    if (tab === "info") { S.backTab = S.tab; S.backY = window.scrollY; S.infoLeaf = 0; }'''
assert s.count(a) == 1
s = s.replace(a, '''    if (tab === "info") { if (S.tab !== "shop") { S.backTab = S.tab; S.backY = window.scrollY; } S.infoLeaf = 0; }   // terug uit de webshop: Info onthoudt de pagina van daarvoor''')
open(p, 'w').write(s)
print("webshop terug: ok")
