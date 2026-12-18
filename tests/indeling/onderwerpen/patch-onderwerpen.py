#!/usr/bin/env python3
# Gespreksonderwerpen naast de chat en de tolkmodus (Gesprek): rechts een strook onderwerpen; een tik geeft drie zinnen
# om door te praten. Na het antwoord van de ander: reactie + volgende vraag, iets over jezelf, een doorvraag.
# Afscheidszinnen worden niet te vroeg voorgesteld; zonder vraag tussen de voorstellen komt er een vraag bij.
# Gebruik: python3 patch-onderwerpen.py <map van de app>   (alle vijf apps)
import sys, os, shutil, json
D = sys.argv[1]
HIER = os.path.dirname(os.path.abspath(__file__))
def vervang(pad, oud, nieuw, n=1):
    t = open(pad, encoding="utf8").read(); k = t.count(oud)
    if k != n: sys.exit("patch-onderwerpen: %s: %d keer gevonden (verwacht %d): %r" % (pad, k, n, oud[:70]))
    open(pad, "w", encoding="utf8").write(t.replace(oud, nieuw))
A = os.path.join(D, "js", "app.js")
if "function gondStrook" in open(A, encoding="utf8").read():
    print("patch-onderwerpen: al aanwezig"); sys.exit(0)

shutil.copy(os.path.join(HIER, "gesprek-onderwerpen.js"), os.path.join(D, "js", "gesprek-onderwerpen.js"))
vervang(os.path.join(D, "index.html"), '<script src="js/oefenen.js"></script>', '<script src="js/oefenen.js"></script>\n<script src="js/gesprek-onderwerpen.js"></script>')
vervang(os.path.join(D, "sw.js"), '  "./js/oefenen.js",', '  "./js/oefenen.js",\n  "./js/gesprek-onderwerpen.js",')

FUNCS = r'''
  // ---- Gespreksonderwerpen (chat en tolkmodus): rechts een strook; een tik geeft drie zinnen om door te praten ----
  var GOND_T = {
    kies: { nl: "kies een zin", en: "choose a sentence", de: "wähl einen Satz", fr: "choisis une phrase", es: "elige una frase" },
    vraag: { nl: "Vraag", en: "Question", de: "Frage", fr: "Question", es: "Pregunta" },
    over: { nl: "Over jou", en: "About you", de: "Über dich", fr: "Sur toi", es: "Sobre ti" },
    door: { nl: "Doorvragen", en: "Follow-up", de: "Nachfragen", fr: "Relancer", es: "Seguir preguntando" },
    verder: { nl: "Praat verder", en: "Keep talking", de: "Sprich weiter", fr: "Continue", es: "Sigue hablando" },
    strook: { nl: "Gespreksonderwerpen", en: "Conversation topics", de: "Gesprächsthemen", fr: "Sujets de conversation", es: "Temas de conversación" },
    dicht: { nl: "Sluiten", en: "Close", de: "Schließen", fr: "Fermer", es: "Cerrar" }
  };
  function gondDoel() { return typeof DOELTAAL !== "undefined" && DOELTAAL.code ? DOELTAAL.code : "es"; }
  function gondO(id) { var r = null; GESPREK_ONDERWERPEN.O.forEach(function (o) { if (o.id === id) r = o; }); return r; }
  function gondBeurten() { return gMode() === "tolk" ? (S.tolk || []).length : S.convo.length; }
  function gondState() {
    var st = S.gOnd;
    // nieuw gesprek (gewist): opnieuw beginnen
    if (!st || gondBeurten() < st.n) st = S.gOnd = { id: null, open: null, gedaan: {}, wacht: null, n: 0 };
    return st;
  }
  function gondPartner() { return gMode() === "tolk" ? (S.tolk || []).filter(function (e) { return e.who === "partner"; }).map(function (e) { return e.src; }) : S.convo.filter(function (t) { return !t.me; }).map(function (t) { return t.es; }); }
  // u-vorm als de ander die gebruikt (usted, Sie, vous, u); anders de informele vorm
  function gondVorm() {
    var d = gondDoel(), F = GESPREK_ONDERWERPEN.FORMEEL[d], I = GESPREK_ONDERWERPEN.INFORMEEL[d], z = gondPartner();
    if (S.gOndNu) z = z.concat([S.gOndNu]);   // de beurt die nu binnenkomt (staat nog niet in het gesprek)
    for (var i = z.length - 1; i >= 0; i--) { if (F && F.test(z[i])) return "u"; if (I && I.test(z[i])) return "t"; }
    return "t";
  }
  function gondZin(p, soort, id) { var v = p[gondVorm()]; return { label: L(GOND_T[soort] || GOND_T.door), es: v[gondDoel()], m: v, gond: { id: id, soort: soort, key: p.t.es } }; }
  function gondSamen(a, b) {
    var r = { t: {}, u: {} };
    ["t", "u"].forEach(function (f) { ["es", "nl", "en", "de", "fr"].forEach(function (l) { r[f][l] = a[f][l] + " " + b[f][l]; }); });
    return r;
  }
  function gondVolgende(o, k) { var st = gondState(), x = o[k]; for (var i = 0; i < x.length; i++) if (!st.gedaan[x[i].t.es]) return x[i]; return null; }
  function gondOpties(id) {
    var o = gondO(id), r = [];
    var v = gondVolgende(o, "vragen"), ov = gondVolgende(o, "over"), d = gondVolgende(o, "door");
    if (v) r.push(gondZin(v, "vraag", id));
    if (ov) r.push(gondZin(ov, "over", id));
    if (d) r.push(gondZin(d, "door", id));
    if (r.length < 3) o.vragen.concat(o.door).forEach(function (p) { if (r.length < 3 && !r.some(function (x) { return x.gond.key === p.t.es; })) r.push(gondZin(p, "vraag", id)); });
    return r;
  }
  function gondGezegd(g) {
    var st = gondState();
    String(g.key).split(" || ").forEach(function (k) { st.gedaan[k] = 1; });
    st.id = g.id; st.open = null; st.wacht = (g.soort === "vraag" || g.soort === "door") ? g.id : null; st.n = gondBeurten();
  }
  // Na het antwoord van de ander: reactie + volgende vraag, iets over jezelf, een doorvraag
  function gondVervolg(text) {
    var st = gondState(); if (!st.wacht) return [];
    var o = gondO(st.wacht), d = gondDoel(), R = GESPREK_ONDERWERPEN.R; st.wacht = null;
    if (o.afscheid) return [];
    var nee = GESPREK_ONDERWERPEN.NEE[d] && GESPREK_ONDERWERPEN.NEE[d].test(text);
    var reactie = nee ? R.neutraal[0] : R.goed[Object.keys(st.gedaan).length % 2];
    var uit = [], v = gondVolgende(o, "vragen"), ov = gondVolgende(o, "over"), dv = gondVolgende(o, "door");
    if (v) { var z = gondZin(gondSamen(reactie, v), "vraag", o.id); z.gond.key = v.t.es; uit.push(z); }
    else uit.push(gondZin(reactie, "door", o.id));
    if (ov) uit.push(gondZin(ov, "over", o.id));
    if (dv) uit.push(gondZin(dv, "door", o.id));
    return uit;
  }
  // Een afscheidszin uit een voorstel halen (in elke taal van het voorstel)
  function gondZonder(s, l) {
    var A = GESPREK_ONDERWERPEN.AFSCHEID[l]; if (!A || !s) return s;
    return (String(s).match(/[^.!?]+[.!?]*/g) || []).filter(function (x) { return !A.test(x); }).join(" ").replace(/\s+/g, " ").trim();
  }
  // Na elke beurt van de ander: eerst doorpraten over het onderwerp, geen afscheid te vroeg, altijd een vraag erbij
  function gondNaBeurt(text, opts) {
    S.gOndNu = text;
    try {
      var st = gondState(), d = gondDoel(), A = GESPREK_ONDERWERPEN.AFSCHEID[d], R = GESPREK_ONDERWERPEN.R;
      var vervolg = gondVervolg(text);
      var ander = A && A.test(text), afs = st.id && gondO(st.id) && gondO(st.id).afscheid;
      if (A && !ander && !afs && S.convo.length < 12) {
        opts = opts.map(function (o) {
          if (!A.test(o.es)) return o;
          var es2 = gondZonder(o.es, d); if (!es2) return null;
          var hoe = R.hoe[gondVorm()], m2 = null;
          if (o.m) { m2 = {}; Object.keys(o.m).forEach(function (k) { m2[k] = (gondZonder(o.m[k], k) + " " + (hoe[k] || "")).trim(); }); }
          return { label: o.label, es: es2 + " " + hoe[d], m: m2, sit: o.sit };
        }).filter(Boolean);
      }
      opts = vervolg.concat(opts.filter(function (o) { return !vervolg.some(function (v) { return v.es === o.es; }); }));
      if (!ander && S.convo.length < 12 && (opts.length < 2 || !opts.some(function (o) { return /[?¿]/.test(o.es); }))) {
        var o2 = gondO(st.id && !afs ? st.id : "hier"), v2 = gondVolgende(o2, "vragen") || gondVolgende(o2, "door");
        if (v2) opts.push(gondZin(v2, "vraag", o2.id));
      }
    } catch (e) {}
    S.gOndNu = null;
    return opts;
  }
  function gondKies(o) {
    if (gMode() === "tolk") {
      S.tolk = S.tolk || [];
      S.tolk.push({ who: "ik", src: L(o.m), tr: o.es });
      S.note = ""; speak(o.es);
      gondGezegd(o.gond); render(); scrollGesprekEnd();
    } else gZeg(null, o);
  }
  function gondStrook() {
    var st = gondState(), s = el("div", "gond-strook");
    s.setAttribute("role", "group"); s.setAttribute("aria-label", L(GOND_T.strook));
    // blijft in beeld tussen de kop bovenaan en het invoervak onderaan
    try {
      var kop = document.querySelector("header.top"), boven = (kop && getComputedStyle(kop).position === "sticky" ? kop.offsetHeight : 0) + 6;
      var nav = parseInt(getComputedStyle(document.documentElement).getPropertyValue("--navh"), 10) || 66;
      s.style.top = boven + "px"; s.style.maxHeight = Math.max(180, window.innerHeight - boven - nav - 190) + "px";
    } catch (e) {}
    GESPREK_ONDERWERPEN.O.forEach(function (o) {
      var b = el("button", "gond-knop" + (st.open === o.id ? " open" : (st.id === o.id ? " actief" : "")));
      b.type = "button"; b.setAttribute("data-gond", o.id);
      b.setAttribute("aria-pressed", st.open === o.id ? "true" : "false");
      b.appendChild(el("span", "gond-ico", o.ico)); b.appendChild(el("span", "gond-naam", L(o.naam)));
      b.addEventListener("click", function () { st.open = st.open === o.id ? null : o.id; render(); var p = document.querySelector(".gond-paneel"); if (p && p.scrollIntoView) p.scrollIntoView({ block: "nearest" }); });
      s.appendChild(b);
    });
    return s;
  }
  function gondPaneel() {
    var st = gondState(), opts = null, kop = "";
    if (st.open) { var o = gondO(st.open); opts = gondOpties(o.id); kop = o.ico + " " + L(o.naam) + " · " + L(GOND_T.kies); }
    else if (gMode() === "tolk" && st.wacht) {
      var log = S.tolk || [], last = log[log.length - 1];
      if (last && last.who === "partner") {
        if (!st.vervolg || st.vervolg.n !== log.length) st.vervolg = { n: log.length, opts: gondNaBeurtTolk(last.src) };
        opts = st.vervolg.opts; kop = "💬 " + L(GOND_T.verder);
      }
    }
    if (!opts || !opts.length) return null;
    var p = el("div", "chat-snel gond-paneel");
    var k = el("div", "gond-kop"); k.appendChild(el("div", "sec-title", kop));
    if (st.open) k.appendChild(btn("✕", "small gond-dicht", function () { st.open = null; render(); })).setAttribute("aria-label", L(GOND_T.dicht));
    p.appendChild(k);
    var rij = el("div", "gond-rij");
    opts.forEach(function (o) {
      var c = el("button", "snel gond-zin"); c.type = "button";
      c.appendChild(el("span", "gond-soort", o.label || ""));
      c.appendChild(el("span", "snel-es", o.es));
      var tr = o.m ? L(o.m) : ""; if (tr) c.appendChild(el("span", "snel-tr", tr));
      c.onclick = function () { gondKies(o); };
      rij.appendChild(c);
    });
    p.appendChild(rij);
    return p;
  }
  function gondNaBeurtTolk(text) { return gondVervolg(text); }
'''
vervang(A, '''  // Vandaag: wat je vandaag doet, op één pagina''', FUNCS + '''  // Vandaag: wat je vandaag doet, op één pagina''')
# na elke beurt van de ander (chat)
vervang(A, '''    return { es: text.trim(), tr: esToLang(text), options: opts, gen: genDetected };''',
'''    opts = gondNaBeurt(text, opts);
    return { es: text.trim(), tr: esToLang(text), options: opts, gen: genDetected };''')
# een gekozen zin onthouden
vervang(A, '''    S.convo.push({ me: true, es: o.es, m: o.m });
''', '''    S.convo.push({ me: true, es: o.es, m: o.m });
    if (o.gond) gondGezegd(o.gond);
''')
# chat: strook rechts, paneel onder de snelle antwoorden
vervang(A, '''      list.appendChild(b);
    });
    w.appendChild(list);

    // Snelle antwoorden bij de laatste beurt van je gesprekspartner''', '''      list.appendChild(b);
    });
    var gKol = el("div", "chat-kol"), gRij = el("div", "chat-met-ond");
    gKol.appendChild(list); gRij.appendChild(gKol); gRij.appendChild(gondStrook());
    w.appendChild(gRij);

    // Snelle antwoorden bij de laatste beurt van je gesprekspartner''')
vervang(A, '''      w.appendChild(qa);''', '''      gKol.appendChild(qa);''')
vervang(A, '''      w.appendChild(el("div", "chat-wacht", T("Laat je gesprekspartner antwoorden: kies Hij/zij zei en tik op de microfoon.")));
    }''', '''      gKol.appendChild(el("div", "chat-wacht", T("Laat je gesprekspartner antwoorden: kies Hij/zij zei en tik op de microfoon.")));
    }
    var gPan = gondPaneel(); if (gPan) gKol.appendChild(gPan);''')
# tolkmodus
vervang(A, '''      lijst.appendChild(r);
    });
    w.appendChild(lijst);''', '''      lijst.appendChild(r);
    });
    var tKol = el("div", "chat-kol"), tRij = el("div", "chat-met-ond");
    tKol.appendChild(lijst);
    var tPan = gondPaneel(); if (tPan) tKol.appendChild(tPan);
    tRij.appendChild(tKol); tRij.appendChild(gondStrook());
    w.appendChild(tRij);''')

# Hulpteksten
UITLEG_TAB = 'm("Rechts naast het gesprek staan onderwerpen (Jij, Wonen, Werk, Familie, Hobby, Reizen, Eten, Hier, Bedanken, Afscheid). Tik erop voor drie zinnen om door te praten: een vraag, iets over jezelf en een doorvraag. Na het antwoord van de ander stelt de app een reactie met de volgende vraag voor. Zinnen passen zich aan: u of je, net als de ander.", "To the right of the conversation are topics (You, Home, Work, Family, Hobbies, Travel, Food, Here, Thanks, Goodbye). Tap one for three sentences to keep talking: a question, something about yourself and a follow-up. After the other person answers, the app suggests a reaction with the next question. Sentences adapt to formal or informal, like the other person.", "Rechts neben dem Gespräch stehen Themen (Du, Wohnen, Arbeit, Familie, Hobbys, Reisen, Essen, Hier, Danken, Abschied). Tippe darauf für drei Sätze zum Weiterreden: eine Frage, etwas über dich und eine Nachfrage. Nach der Antwort des anderen schlägt die App eine Reaktion mit der nächsten Frage vor. Die Sätze passen sich an: Sie oder du, wie der andere.", "À droite de la conversation, il y a des sujets (Toi, Logement, Travail, Famille, Loisirs, Voyages, Cuisine, Ici, Merci, Au revoir). Touche-en un pour trois phrases pour continuer : une question, quelque chose sur toi et une relance. Après la réponse de l\'autre, l\'app propose une réaction avec la question suivante. Les phrases s\'adaptent : vous ou tu, comme l\'autre."),'
vervang(A, '''          m("Met 'Wis gesprek' begin je opnieuw.''', '''          ''' + UITLEG_TAB + '''
          m("Met 'Wis gesprek' begin je opnieuw.''')
C = os.path.join(D, "js", "content.js")
UITLEG_HELP = 'm("Gespreksonderwerpen: rechts naast de chat en de tolkmodus. Tik op een onderwerp voor drie zinnen om door te praten (een vraag, iets over jezelf, een doorvraag). Na het antwoord van de ander krijg je een reactie met de volgende vraag. Afscheid stelt de app pas voor als het gesprek ernaar is.", "Conversation topics: to the right of the chat and interpreter mode. Tap a topic for three sentences to keep talking (a question, something about yourself, a follow-up). After the other person answers, you get a reaction with the next question. The app only suggests goodbyes when the conversation is ready for it.", "Gesprächsthemen: rechts neben dem Chat und dem Dolmetschmodus. Tippe auf ein Thema für drei Sätze zum Weiterreden (eine Frage, etwas über dich, eine Nachfrage). Nach der Antwort des anderen bekommst du eine Reaktion mit der nächsten Frage. Abschiedssätze schlägt die App erst vor, wenn das Gespräch so weit ist.", "Sujets de conversation : à droite du chat et du mode interprète. Touche un sujet pour trois phrases pour continuer (une question, quelque chose sur toi, une relance). Après la réponse de l\'autre, tu reçois une réaction avec la question suivante. L\'app ne propose de dire au revoir que quand la conversation s\'y prête."),'
vervang(C, '''    m("Met 'Wis gesprek' begin je het gesprek opnieuw.", ''', '''    ''' + UITLEG_HELP + '''
    m("Met 'Wis gesprek' begin je het gesprek opnieuw.", ''')
with open(os.path.join(D, "css", "app.css"), "a", encoding="utf8") as f:
    f.write("\n" + open(os.path.join(HIER, "onderwerpen.css"), encoding="utf8").read())
ES = os.path.join(D, "js", "i18n-es.js")
if os.path.exists(ES):
    bestaand = open(ES, encoding="utf8").read(); regels = []
    for nl, es in json.load(open(os.path.join(HIER, "es-ui-onderwerpen.json"), encoding="utf8")).items():
        sleutel = "ES_UI[" + json.dumps(nl, ensure_ascii=False) + "]"
        if sleutel not in bestaand: regels.append(sleutel + " = " + json.dumps(es, ensure_ascii=False) + ";")
    with open(ES, "a", encoding="utf8") as f: f.write("\n// Gespreksonderwerpen\n" + "\n".join(regels) + "\n")
print("patch-onderwerpen: klaar")
