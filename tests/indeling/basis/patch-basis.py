#!/usr/bin/env python3
# Testversie: Stap 0 "Eerst de basis" per onderwerp (Leren) en "Oefen dit gesprek" (Gesprek -> Leren).
# Gebruik: python3 patch-basis.py <map van de testversie>
import sys, os, shutil
D = sys.argv[1]
HIER = os.path.dirname(os.path.abspath(__file__))

def vervang(pad, oud, nieuw, n=1):
    t = open(pad, encoding="utf8").read()
    k = t.count(oud)
    if k != n:
        sys.exit("patch-basis: %s: %d keer gevonden (verwacht %d): %r" % (pad, k, n, oud[:70]))
    open(pad, "w", encoding="utf8").write(t.replace(oud, nieuw))

A = os.path.join(D, "js", "app.js")
SW = open(os.path.join(D, "sw.js"), encoding="utf8").read()
TEST = "sp-testindeling-v" in SW
SPAANS = TEST or "gespreksgids-v" in SW
HOOK = """  // Alleen in de testversie: toegang voor de browsertest
  window.SP_TI = { S: function () { return S; }, render: function () { render(); }, gids: function () { return TAB_GUIDE; }, L: function (x) { return L(x); }, vertaal: function (t) { return esToLang(t); } };
"""
# Sinds 6.3 zit dit in de echte apps: dan alleen nog de testhaak (testversie)
if "function lpBasisView" in open(A, encoding="utf8").read():
    if TEST: vervang(A, "  // ---- Stap 0: eerst de basis", HOOK + "  // ---- Stap 0: eerst de basis")
    print("patch-basis: al aanwezig" + (" (testhaak toegevoegd)" if TEST else "")); sys.exit(0)
# De zinnen van stap 0 zijn Spaans: alleen in de Spaanse app (zonder LP_BASIS is er geen stap 0)
if SPAANS:
    shutil.copy(os.path.join(HIER, "lp-basis.js"), os.path.join(D, "js", "lp-basis.js"))
    vervang(os.path.join(D, "index.html"), '<script src="js/oefenen.js"></script>', '<script src="js/oefenen.js"></script>\n<script src="js/lp-basis.js"></script>')
    vervang(os.path.join(D, "sw.js"), '  "./js/oefenen.js",', '  "./js/oefenen.js",\n  "./js/lp-basis.js",')
# --- Leren: stap 0 boven de vijf stappen ---
vervang(A, '''    if (S.lpOpen && OEFEN.scene(S.lpOpen)) return lpOnderwerp(OEFEN.scene(S.lpOpen));''',
'''    if (S.lpBasis && OEFEN.scene(S.lpBasis) && lpHeeftBasis(S.lpBasis)) return lpBasisView(OEFEN.scene(S.lpBasis));
    if (S.lpOpen && OEFEN.scene(S.lpOpen)) return lpOnderwerp(OEFEN.scene(S.lpOpen));''')
vervang(A, '''    var volgende = null;
    LP_STAPPEN.forEach(function (st, i) {''',
'''    if (lpHeeftBasis(sc.id)) w.appendChild(lpBasisKaart(sc));
    var volgende = null;
    LP_STAPPEN.forEach(function (st, i) {''')
vervang(A, '''if (d.id === "leren") { S.lpOpen = S.lp || null; S.oefen = null; }''',
'''if (d.id === "leren") { S.lpOpen = S.lp || null; S.oefen = null; S.lpBasis = null; }''')
vervang(A, '''"small terug-hub", function () { S.lpOpen = null; render(); }));''',
'''"small terug-hub", function () { S.lpOpen = null; S.lpBasis = null; render(); }));''')

FUNCS = r'''
  // ---- Stap 0: eerst de basis (per onderwerp, voor wie net begint) ----
  function lpHeeftBasis(id) { return typeof LP_BASIS !== "undefined" && !!LP_BASIS[id]; }
  function lpBasisKlaar(id) { var s = store.get("lpBasis", {}); return !!(s && s[id]); }
  function lpBasisKaart(sc) {
    var klaar = lpBasisKlaar(sc.id);
    var k = el("div", "card lp-stap lp-basis" + (klaar ? " klaar" : ""));
    k.setAttribute("data-stap", "basis");
    var kop = el("div", "lp-stap-kop");
    kop.appendChild(el("span", "lp-nr", klaar ? "✓" : "0"));
    kop.appendChild(el("span", "sec-title", "🌱 " + L(m("Eerst de basis", "The basics first", "Erst die Grundlagen", "D'abord les bases"))));
    kop.appendChild(el("span", "lp-min", "± 3 min"));
    k.appendChild(kop);
    k.appendChild(el("div", "nl", L(m("Is dit onderwerp nog te moeilijk? Begin hier: de kortste zinnen voor dit gesprek, woord voor woord uitgelegd, met de taalregels die je erbij nodig hebt.", "Is this topic still too hard? Start here: the shortest sentences for this conversation, explained word by word, with the language rules you need.", "Ist dieses Thema noch zu schwer? Fang hier an: die kürzesten Sätze für dieses Gespräch, Wort für Wort erklärt, mit den Sprachregeln, die du dazu brauchst.", "Ce thème est encore trop difficile ? Commence ici : les phrases les plus courtes pour cette conversation, expliquées mot à mot, avec les règles dont tu as besoin."))));
    k.appendChild(btn((klaar ? L(m("Nog eens", "Again", "Noch einmal", "Encore")) : L(m("Start", "Start", "Start", "Commencer"))) + " →", "small lp-basis-start", function () { S.lpBasis = sc.id; S.lpBasisQ = null; render(); window.scrollTo(0, 0); }));
    return k;
  }
  function lpBasisView(sc) {
    var b = LP_BASIS[sc.id], w = el("div", "leerpad lp-basis-view");
    w.appendChild(el("div", "terug-rij")).appendChild(btn("← " + L(sc.naam), "small terug-basis", function () { S.lpBasis = null; render(); window.scrollTo(0, 0); }));
    w.appendChild(el("h2", "", "🌱 " + L(m("Eerst de basis", "The basics first", "Erst die Grundlagen", "D'abord les bases")) + ": " + L(sc.naam)));
    w.appendChild(el("div", "note", L(m("Lees elke zin en tik op 🔊 om hem te horen. Onder de zin zie je wat elk woord betekent. Tik op ☆ om een zin te bewaren; dan komt hij terug bij Vandaag > Herhalen.", "Read each sentence and tap 🔊 to hear it. Below the sentence you see what each word means. Tap ☆ to save a sentence; it then comes back in Today > Review.", "Lies jeden Satz und tippe auf 🔊, um ihn zu hören. Unter dem Satz siehst du, was jedes Wort bedeutet. Tippe auf ☆, um einen Satz zu speichern; er kommt dann unter Heute > Wiederholen zurück.", "Lis chaque phrase et touche 🔊 pour l'entendre. Sous la phrase, tu vois ce que veut dire chaque mot. Touche ☆ pour garder une phrase ; elle revient dans Aujourd'hui > Réviser."))));
    w.appendChild(el("h3", "", "💬 " + L(m("Zinnen", "Sentences", "Sätze", "Phrases"))));
    b.z.forEach(function (z) {
      var c = el("div", "card basis-zin"), line = el("div", "line-row"), tx = el("div", "txt");
      tx.appendChild(el("div", "es", z[0])); tx.appendChild(el("div", "nl", L(z[1])));
      line.appendChild(tx); line.appendChild(speakBtn(z[0])); line.appendChild(sterKnop(z[0], L(z[1])));
      c.appendChild(line);
      var ul = el("div", "basis-woorden");
      z[2].split("|").forEach(function (s) {
        var r = el("div", "basis-woord"), u = LP_BASIS_W[s];
        r.appendChild(el("b", "", s.replace(/[,.]$/, "")));
        r.appendChild(document.createTextNode(" = " + (u ? L(u) : L(m("een naam", "a name", "ein Name", "un prénom")))));
        ul.appendChild(r);
      });
      c.appendChild(ul);
      w.appendChild(c);
    });
    if (b.r && b.r.length) {
      w.appendChild(el("h3", "", "📘 " + L(m("Taalregels voor dit gesprek", "Language rules for this conversation", "Sprachregeln für dieses Gespräch", "Règles pour cette conversation"))));
      b.r.forEach(function (ri) {
        var r = RULES[ri]; if (!r) return;
        var c = el("div", "card basis-regel");
        c.setAttribute("data-regel", String(ri));
        c.appendChild(el("div", "sec-title", L(r.titel)));
        c.appendChild(el("div", "", L(r.uitleg)));
        (r.voorbeelden || []).forEach(function (v) {
          var line = el("div", "line-row"), tx = el("div", "txt");
          tx.appendChild(el("div", "es", v[0])); tx.appendChild(el("div", "nl", L(v[1])));
          line.appendChild(tx); line.appendChild(speakBtn(v[0].split(" → ").pop()));
          c.appendChild(line);
        });
        w.appendChild(c);
      });
      w.appendChild(btn("📘 " + L(m("Alle taalregels bij Naslag", "All language rules in Look up", "Alle Sprachregeln unter Nachschlagen", "Toutes les règles dans Référence")), "small basis-naar-regels", function () { S.lpBasis = null; go("regels"); }));
    }
    // Korte check: wat betekent dit woord?
    w.appendChild(el("h3", "", "✅ " + L(m("Even checken", "Quick check", "Kurz prüfen", "Petite vérification"))));
    w.appendChild(lpBasisCheck(sc.id));
    var verder = el("div", "card lp-verder");
    verder.appendChild(el("div", "", L(m("Klaar? Ga door naar stap 1: de woorden van het gesprek.", "Done? Go on to step 1: the words of the conversation.", "Fertig? Weiter zu Schritt 1: die Wörter des Gesprächs.", "Fini ? Passe à l'étape 1 : les mots de la conversation."))));
    verder.appendChild(btn(L(m("Naar stap 1", "To step 1", "Zu Schritt 1", "Vers l'étape 1")) + " →", "primary small basis-klaar", function () {
      var s = store.get("lpBasis", {}); if (!s || typeof s !== "object") s = {}; s[sc.id] = 1; store.set("lpBasis", s);
      if (typeof dagPunt === "function") dagPunt();
      S.lpBasis = null; lpStart(sc.id, LP_STAPPEN[0]);
    }));
    w.appendChild(verder);
    return w;
  }
  // Drie vragen: een stukje uit de zinnen, kies de goede betekenis uit twee
  function lpBasisVragen(id) {
    var st = [], gezien = {};
    LP_BASIS[id].z.forEach(function (z) { z[2].split("|").forEach(function (s) { if (LP_BASIS_W[s] && !gezien[s.toLowerCase()]) { gezien[s.toLowerCase()] = 1; st.push(s); } }); });
    var v = [];
    for (var i = 0; i < st.length && v.length < 3; i += Math.max(1, Math.floor(st.length / 3))) {
      var fout = st[(i + 1) % st.length];
      if (L(LP_BASIS_W[fout]) === L(LP_BASIS_W[st[i]])) fout = st[(i + 2) % st.length];
      v.push({ s: st[i], goed: L(LP_BASIS_W[st[i]]), fout: L(LP_BASIS_W[fout]), om: (i % 2) === 1 });
    }
    return v;
  }
  function lpBasisCheck(id) {
    var box = el("div", "basis-check"), vr = lpBasisVragen(id);
    var q = S.lpBasisQ && S.lpBasisQ.id === id ? S.lpBasisQ : (S.lpBasisQ = { id: id, a: {} });
    vr.forEach(function (x, i) {
      var c = el("div", "card basis-vraag");
      c.appendChild(el("div", "", L(m("Wat betekent", "What does this mean:", "Was bedeutet", "Que veut dire")) + " "));
      c.lastChild.appendChild(el("b", "", x.s.replace(/[,.]$/, "")));
      c.lastChild.appendChild(document.createTextNode(" ?"));
      var opts = x.om ? [x.fout, x.goed] : [x.goed, x.fout], rij = el("div", "chips");
      opts.forEach(function (o) {
        var gekozen = q.a[i] === o, cls = "small basis-optie" + (gekozen ? (o === x.goed ? " goed" : " fout") : "");
        var b = btn(o, cls, function () { q.a[i] = o; mascotte(o === x.goed); render(); });
        b.setAttribute("data-goed", o === x.goed ? "1" : "0");
        rij.appendChild(b);
      });
      c.appendChild(rij);
      if (q.a[i] !== undefined) c.appendChild(el("div", q.a[i] === x.goed ? "ok" : "bad", q.a[i] === x.goed ? "✓ " + L(m("Goed!", "Correct!", "Richtig!", "Bien !")) : L(m("Nog niet. Het goede antwoord: ", "Not yet. The right answer: ", "Noch nicht. Die richtige Antwort: ", "Pas encore. La bonne réponse : ")) + x.goed));
      box.appendChild(c);
    });
    return box;
  }

  // ---- Gesprek -> Leren: oefen de zinnen van een echt gesprek ----
  var G_SIT_SCENE = { 1: "kennismaken", 2: "kennismaken", 3: "station", 4: "station", 5: "weg", 6: "taxi", 7: "cafe", 8: "restaurant", 9: "betalen", 10: "betalen", 11: "betalen", 12: "hotel", 13: "hotel", 14: "dokter", 15: "dokter", 16: "afspraak", 17: "openingstijden", 23: "wonen", 24: "uitnodiging", 25: "praatjes", 26: "restaurant", 27: "dokter", 28: "toerist", 29: "weg", 30: "betalen", 31: "praatjes", 33: "sollicitatie", 34: "afspraak" };
  // Alle zinnen van het gesprek (chat of tolkmodus): { es: zin in de doeltaal, tr: betekenis, wie: "partner"/"ik", zocht: opgezocht }
  function gLeerItems() {
    var l = [], gezien = {};
    function voeg(es, tr, wie, zocht) {
      es = String(es || "").trim(); if (!es || gezien[es]) return; gezien[es] = 1;
      l.push({ es: es, tr: tr || "", wie: wie, zocht: !!zocht });
    }
    var op = S.gOpgezocht || {};
    if (gMode() === "tolk") (S.tolk || []).forEach(function (e) {
      if (e.who === "partner") voeg(e.src, e.tr, "partner"); else if (e.tr) voeg(e.tr, e.src, "ik");
    });
    else S.convo.forEach(function (t) { voeg(t.es, gVertaling(t), t.me ? "ik" : "partner", op[t.es]); });
    return l;
  }
  function gNorm(t) { return String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9ñ ]+/g, " "); }
  // Welk onderwerp bij Leren past bij dit gesprek? Eerst via het situatieboek, anders via gedeelde woorden.
  function gLeerOnderwerp(items) {
    var punt = {};
    if (typeof SIT !== "undefined" && typeof SITUATIES !== "undefined") items.forEach(function (x) {
      var hits = []; try { hits = SIT.vind(x.es, sitDoel()) || []; } catch (e) {}
      var per = {};
      hits.forEach(function (h) { var st = SITUATIES[h.s]; var id = st && G_SIT_SCENE[st.n]; if (id) per[id] = 1; });
      Object.keys(per).forEach(function (id) { punt[id] = (punt[id] || 0) + 3; });
    });
    var woorden = {};
    items.forEach(function (x) { gNorm(x.es).split(" ").forEach(function (w) { if (w.length >= 4) woorden[w] = 1; }); });
    OEFEN.SCENES.forEach(function (sc) {
      var tekst = {};
      Object.keys(sc.versies || {}).forEach(function (v) { (sc.versies[v] || []).forEach(function (b) {
        gNorm(b.p).split(" ").forEach(function (w) { tekst[w] = 1; });
        (b.opts || []).forEach(function (o) { gNorm(o.es).split(" ").forEach(function (w) { tekst[w] = 1; }); });
      }); });
      var n = Object.keys(woorden).filter(function (w) { return tekst[w]; }).length;
      if (n >= 2) punt[sc.id] = (punt[sc.id] || 0) + n;
    });
    var best = null, bp = 0;
    Object.keys(punt).forEach(function (id) { if (punt[id] > bp && OEFEN.scene(id)) { bp = punt[id]; best = id; } });
    return bp >= 3 ? best : null;
  }
  // Opgezocht: tik je op een bericht van je gesprekspartner voor de uitleg, dan komt de zin bij Mijn woorden en zinnen
  function gOpgezocht(t) {
    if (!t || t.me || !t.es) return;
    S.gOpgezocht = S.gOpgezocht || {}; S.gOpgezocht[t.es] = 1;
    if (isBewaard(t.es)) return;
    var tr = gVertaling(t), l = mijnZinnen();
    l.push({ es: t.es, eigen: tr || "", d: vandaagDag(), box: 0, due: vandaagDag(), notitie: L(m("Opgezocht in een gesprek", "Looked up in a conversation", "In einem Gespräch nachgeschlagen", "Cherché pendant une conversation")) });
    store.set("mijnZinnen", l.slice(-500));
  }
  function gLeerKnop() {
    return btn("📚 " + L(m("Oefen dit gesprek", "Practise this conversation", "Dieses Gespräch üben", "S'entraîner sur cette conversation")), "small g-leer-knop", function () { if (S.listening) stopMic(); S.gLeer = true; S.gDetail = null; render(); window.scrollTo(0, 0); });
  }
  function gLeerView() {
    var w = el("div", "gsp g-leer");
    w.appendChild(el("div", "terug-rij")).appendChild(btn("← " + L(m("Terug naar het gesprek", "Back to the conversation", "Zurück zum Gespräch", "Retour à la conversation")), "small terug-gesprek", function () { S.gLeer = false; render(); }));
    w.appendChild(el("h2", "", "📚 " + L(m("Oefen dit gesprek", "Practise this conversation", "Dieses Gespräch üben", "S'entraîner sur cette conversation"))));
    var items = gLeerItems();
    if (!items.length) { w.appendChild(el("div", "note", L(m("Er staat nog niets in het gesprek.", "There is nothing in the conversation yet.", "Im Gespräch steht noch nichts.", "Il n'y a encore rien dans la conversation.")))); return w; }
    w.appendChild(el("div", "note", L(m("Dit zijn de zinnen uit je gesprek. Tik op ☆ om een zin te bewaren, of bewaar alles in één keer. Bewaarde zinnen komen terug bij Vandaag > Herhalen. Zinnen die je hebt opgezocht, staan er al in.", "These are the sentences from your conversation. Tap ☆ to save a sentence, or save everything at once. Saved sentences come back in Today > Review. Sentences you looked up are already saved.", "Das sind die Sätze aus deinem Gespräch. Tippe auf ☆, um einen Satz zu speichern, oder speichere alles auf einmal. Gespeicherte Sätze kommen unter Heute > Wiederholen zurück. Sätze, die du nachgeschlagen hast, sind schon gespeichert.", "Voici les phrases de ta conversation. Touche ☆ pour garder une phrase, ou garde tout d'un coup. Les phrases gardées reviennent dans Aujourd'hui > Réviser. Les phrases que tu as cherchées y sont déjà."))));
    var nieuw = items.filter(function (x) { return !isBewaard(x.es); });
    var alles = btn("☆ " + L(m("Alles naar Herhalen", "Everything to Review", "Alles zum Wiederholen", "Tout vers Réviser")) + " (" + nieuw.length + ")", "primary small g-leer-alles", function () {
      var l = mijnZinnen();
      nieuw.forEach(function (x) { l.push({ es: x.es, eigen: x.tr || "", d: vandaagDag(), box: 0, due: vandaagDag() }); });
      store.set("mijnZinnen", l.slice(-500)); mascotte(true);
      S.note = L(m("Bewaard. Je vindt de zinnen bij Vandaag > Herhalen en bij Mijn woorden en zinnen.", "Saved. You'll find the sentences in Today > Review and in My words and sentences.", "Gespeichert. Du findest die Sätze unter Heute > Wiederholen und unter Meine Wörter und Sätze.", "Gardé. Tu trouves les phrases dans Aujourd'hui > Réviser et dans Mes mots et phrases."));
      render();
    });
    if (!nieuw.length) alles.disabled = true;
    w.appendChild(alles);
    if (S.note) w.appendChild(el("div", "ok g-leer-melding", S.note));
    S.note = "";
    items.forEach(function (x) {
      var c = el("div", "card g-leer-zin" + (x.wie === "ik" ? " ik" : "")), line = el("div", "line-row"), tx = el("div", "txt");
      tx.appendChild(el("div", "oef-niv", (x.wie === "ik" ? "🙋 " + T("Jij zei") : "👤 " + T("Gesprekspartner zei")) + (x.zocht ? " · 🔍 " + L(m("opgezocht", "looked up", "nachgeschlagen", "cherché")) : "")));
      tx.appendChild(el("div", "es", x.es)); if (x.tr) tx.appendChild(el("div", "nl", x.tr));
      line.appendChild(tx); line.appendChild(speakBtn(x.es)); line.appendChild(sterKnop(x.es, x.tr));
      c.appendChild(line); w.appendChild(c);
    });
    var id = gLeerOnderwerp(items);
    var k = el("div", "card lp-verder g-leer-onderwerp");
    if (id) {
      var sc = OEFEN.scene(id);
      k.setAttribute("data-lp", id);
      k.appendChild(el("div", "sec-title", "🎓 " + L(m("Past bij dit onderwerp", "Fits this topic", "Passt zu diesem Thema", "Correspond à ce thème"))));
      k.appendChild(el("div", "", L(sc.naam)));
      k.appendChild(btn(L(m("Leer dit onderwerp", "Learn this topic", "Dieses Thema lernen", "Apprendre ce thème")) + ": " + L(sc.naam) + " →", "primary small g-leer-lp", function () { S.gLeer = false; S.lpBasis = null; S.lpOpen = id; S.lp = id; go("leerpad"); window.scrollTo(0, 0); }));
    } else {
      k.appendChild(el("div", "", L(m("Geen onderwerp gevonden dat precies past. Kies zelf een onderwerp bij Leren.", "No topic found that fits exactly. Choose a topic yourself in Learn.", "Kein passendes Thema gefunden. Wähle selbst ein Thema unter Lernen.", "Aucun thème ne correspond exactement. Choisis toi-même un thème dans Apprendre."))));
      k.appendChild(btn(L(m("Naar Leren", "To Learn", "Zu Lernen", "Vers Apprendre")) + " →", "small g-leer-lp", function () { S.gLeer = false; S.lpOpen = null; S.lpBasis = null; go("leerpad"); window.scrollTo(0, 0); }));
    }
    w.appendChild(k);
    return w;
  }
'''
vervang(A, '''  // Vandaag: wat je vandaag doet, op één pagina''', (HOOK if TEST else "") + FUNCS + '''  // Vandaag: wat je vandaag doet, op één pagina''')

# --- Gesprek: knop, weergave en opgezochte zinnen ---
vervang(A, '''  function viewGesprek() {
    var out = el("div", "gsp");''', '''  function viewGesprek() {
    if (S.gLeer && gMode() !== "oefen") return gLeerView();
    var out = el("div", "gsp");''')
vervang(A, '''    if (top.childNodes.length) w.appendChild(top);''',
'''    if (S.convo.length >= 2) top.appendChild(gLeerKnop());
    if (top.childNodes.length) w.appendChild(top);''')
vervang(A, '''    if (log.length) opt.appendChild(btn(T("Wis gesprek"), "small", function () { S.tolk = []; S.note = ""; render(); }));''',
'''    if (log.length) opt.appendChild(btn(T("Wis gesprek"), "small", function () { S.tolk = []; S.note = ""; render(); }));
    if (log.length >= 2) opt.appendChild(gLeerKnop());''')
vervang(A, '''      var open = function () { S.gDetail = ti; S.teach = null; render(); };''',
'''      var open = function () { gOpgezocht(t); S.gDetail = ti; S.teach = null; render(); };''')

# --- Hulpteksten --- (stap 0 alleen in de Spaanse app)
_vervang = vervang
def vervang(pad, oud, nieuw, n=1):
    if not SPAANS and "Eerst de basis" in nieuw and "Oefen dit gesprek" not in nieuw: return
    _vervang(pad, oud, nieuw, n)

vervang(A, '''          m("Met de knop linksboven ga je terug naar het onderwerp.", "Use the button at the top left to go back to the topic.", "Mit der Taste oben links gehst du zurück zum Thema.", "Le bouton en haut à gauche te ramène au thème.")] },''',
'''          m("Met de knop linksboven ga je terug naar het onderwerp.", "Use the button at the top left to go back to the topic.", "Mit der Taste oben links gehst du zurück zum Thema.", "Le bouton en haut à gauche te ramène au thème."),
          m("Is een onderwerp nog te moeilijk? Kies boven stap 1 de stap 0 Eerst de basis: korte zinnen zoals ¡Hola! en Soy..., woord voor woord uitgelegd, met de taalregels voor dat gesprek en een korte check.", "Is a topic still too hard? Above step 1, choose step 0 The basics first: short sentences like ¡Hola! and Soy..., explained word by word, with the language rules for that conversation and a quick check.", "Ist ein Thema noch zu schwer? Wähle über Schritt 1 den Schritt 0 Erst die Grundlagen: kurze Sätze wie ¡Hola! und Soy..., Wort für Wort erklärt, mit den Sprachregeln für dieses Gespräch und einer kurzen Prüfung.", "Un thème est encore trop difficile ? Au-dessus de l'étape 1, choisis l'étape 0 D'abord les bases : des phrases courtes comme ¡Hola! et Soy..., expliquées mot à mot, avec les règles pour cette conversation et une petite vérification.")] },''')
vervang(A, '''          m("Met 'Wis gesprek' begin je opnieuw.''',
'''          m("Na een gesprek tik je bovenaan op Oefen dit gesprek: je ziet alle zinnen, bewaart ze met ☆ of in één keer voor Vandaag > Herhalen, en gaat met één tik naar het passende onderwerp bij Leren. Zinnen die je opzocht door op een bericht te tikken, staan al bij Mijn woorden en zinnen.", "After a conversation, tap Practise this conversation at the top: you see all the sentences, save them with ☆ or all at once for Today > Review, and go to the matching topic in Learn with one tap. Sentences you looked up by tapping a message are already in My words and sentences.", "Nach einem Gespräch tippst du oben auf Dieses Gespräch üben: Du siehst alle Sätze, speicherst sie mit ☆ oder alle auf einmal für Heute > Wiederholen und gehst mit einem Tipp zum passenden Thema unter Lernen. Sätze, die du durch Tippen auf eine Nachricht nachgeschlagen hast, stehen schon unter Meine Wörter und Sätze.", "Après une conversation, touche S'entraîner sur cette conversation en haut : tu vois toutes les phrases, tu les gardes avec ☆ ou d'un coup pour Aujourd'hui > Réviser, et tu vas d'une touche au thème correspondant dans Apprendre. Les phrases que tu as cherchées en touchant un message sont déjà dans Mes mots et phrases."),
          m("Met 'Wis gesprek' begin je opnieuw.''')

C = os.path.join(D, "js", "content.js")
vervang(C, '''    m("Bij elke stap zie je hoe ver je bent en ongeveer hoe lang het duurt.''',
'''    m("Stap 0, Eerst de basis: is een onderwerp nog te moeilijk, begin dan hier. Je krijgt de kortste zinnen voor dat gesprek (zoals ¡Hola!, Soy... en Me llamo...), woord voor woord uitgelegd en om te beluisteren, met de taalregels die erbij horen en een korte check.", "Step 0, The basics first: if a topic is still too hard, start here. You get the shortest sentences for that conversation (like ¡Hola!, Soy... and Me llamo...), explained word by word and to listen to, with the matching language rules and a quick check.", "Schritt 0, Erst die Grundlagen: Ist ein Thema noch zu schwer, fang hier an. Du bekommst die kürzesten Sätze für dieses Gespräch (wie ¡Hola!, Soy... und Me llamo...), Wort für Wort erklärt und zum Anhören, mit den passenden Sprachregeln und einer kurzen Prüfung.", "Étape 0, D'abord les bases : si un thème est encore trop difficile, commence ici. Tu reçois les phrases les plus courtes pour cette conversation (comme ¡Hola!, Soy... et Me llamo...), expliquées mot à mot et à écouter, avec les règles qui vont avec et une petite vérification."),
    m("Bij elke stap zie je hoe ver je bent en ongeveer hoe lang het duurt.''')
vervang(C, '''    m("Met 'Wis gesprek' begin je het gesprek opnieuw.", ''',
'''    m("Na het gesprek: tik bovenaan op Oefen dit gesprek. Je ziet alle zinnen met ☆, kunt alles in één keer bewaren voor Vandaag > Herhalen en gaat met één tik naar het passende onderwerp bij Leren. Een bericht waarop je tikte voor uitleg, staat al bij Mijn woorden en zinnen. Dit werkt ook in de tolkmodus.", "After the conversation: tap Practise this conversation at the top. You see all the sentences with ☆, can save everything at once for Today > Review and go to the matching topic in Learn with one tap. A message you tapped for an explanation is already in My words and sentences. This also works in interpreter mode.", "Nach dem Gespräch: Tippe oben auf Dieses Gespräch üben. Du siehst alle Sätze mit ☆, kannst alles auf einmal für Heute > Wiederholen speichern und gehst mit einem Tipp zum passenden Thema unter Lernen. Eine Nachricht, auf die du für eine Erklärung getippt hast, steht schon unter Meine Wörter und Sätze. Das geht auch im Dolmetschmodus.", "Après la conversation : touche S'entraîner sur cette conversation en haut. Tu vois toutes les phrases avec ☆, tu peux tout garder d'un coup pour Aujourd'hui > Réviser et aller d'une touche au thème correspondant dans Apprendre. Un message que tu as touché pour l'explication est déjà dans Mes mots et phrases. Cela marche aussi en mode interprète."),
    m("Met 'Wis gesprek' begin je het gesprek opnieuw.", ''')
with open(os.path.join(D, "css", "app.css"), "a", encoding="utf8") as f:
    f.write("\n" + open(os.path.join(HIER, "basis.css"), encoding="utf8").read())
# Spaanse gebruikerstaal in de apps Duits, Frans, Engels en Nederlands
ES = os.path.join(D, "js", "i18n-es.js")
if os.path.exists(ES):
    import json
    bestaand = open(ES, encoding="utf8").read(); regels = []
    for nl, es in json.load(open(os.path.join(HIER, "es-ui-basis.json"), encoding="utf8")).items():
        sleutel = "ES_UI[" + json.dumps(nl, ensure_ascii=False) + "]"
        if sleutel not in bestaand: regels.append(sleutel + " = " + json.dumps(es, ensure_ascii=False) + ";")
    with open(ES, "a", encoding="utf8") as f: f.write("\n// Eerst de basis en Oefen dit gesprek\n" + "\n".join(regels) + "\n")
print("patch-basis: klaar" + ("" if SPAANS else " (zonder stap 0: die is er alleen in de Spaanse app)"))
