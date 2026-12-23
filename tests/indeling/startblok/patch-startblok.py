#!/usr/bin/env python3
# Startblok (getallen, dagen en tijd) bij Leren, en een eigen icoon voor "Ik loop vast" (niet meer SOS, dat leek op Nood). 23-12-2026
import sys,os,shutil
D=sys.argv[1]; H=os.path.dirname(os.path.abspath(__file__)); F=dict(A="js/app.js",I="js/content.js",X="index.html",S="sw.js",C="css/app.css"); F={k:os.path.join(D,v) for k,v in F.items()}
T={k:open(p,encoding="utf8").read() for k,p in F.items()}
if "function sbView(" in T["A"]: sys.exit("patch-startblok: al gedaan")
def v(k,a,b,n=1):
    c=T[k].count(a)
    if c!=n: sys.exit("patch-startblok: %s: %d keer (verwacht %d): %r"%(F[k],c,n,a[:100]))
    T[k]=T[k].replace(a,b)
shutil.copy(os.path.join(H,"startblok.js"),os.path.join(D,"js","startblok.js"))
v("X",'<script src="js/lp-basis.js"></script>','<script src="js/lp-basis.js"></script>\n<script src="js/startblok.js"></script>')
v("S",'  "./js/lp-basis.js",','  "./js/lp-basis.js",\n  "./js/startblok.js",')
for k in "AI": T[k]=T[k].replace("🆘","🤔")
v("A","  function viewLeerpad() {\n    var w = el(\"div\", \"leerpad\");",'''  // ---- Startblok: getallen, dagen en tijd (js/startblok.js) ----
  // Vijf korte lessen: lezen en luisteren, een tip, en acht vragen die elke keer anders zijn. Klaar = zes van de acht goed.
  var SB = typeof STARTBLOK !== "undefined" ? STARTBLOK.maak(opdDoel()) : null, SB_VRAGEN = 8, SB_GOED = 6;
  function sbStand() { var s = store.get("startblok", {}); return s && typeof s === "object" ? s : {}; }
  function sbAantal() { var s = sbStand(), n = 0; for (var i = 0; i < SB.aantal; i++) if (s[i]) n++; return n; }
  function sbVolgende() { var s = sbStand(); for (var i = 0; i < SB.aantal; i++) if (!s[i]) return i; return 0; }
  function sbNaam() { return L(m("Getallen, dagen en tijd", "Numbers, days and time", "Zahlen, Tage und Uhrzeit", "Nombres, jours et heure")); }
  function sbNaar(x) { S.sb = x; render(); window.scrollTo(0, 0); }
  function sbKaart() {
    var n = sbAantal(), b = el("button", "card sb-kaart" + (n === SB.aantal ? " klaar" : "")); b.type = "button";
    b.appendChild(el("div", "sec-title", "🔢 " + sbNaam() + (n === SB.aantal ? " ✓" : "")));
    b.appendChild(el("div", "nl", L(m("Vijf korte lessen die je in bijna elk gesprek nodig hebt.", "Five short lessons you need in almost every conversation.", "Fünf kurze Lektionen, die du in fast jedem Gespräch brauchst.", "Cinq courtes leçons utiles dans presque toutes les conversations."))));
    b.appendChild(el("div", "oef-niv", n + " " + T("van") + " " + SB.aantal + " " + L(m("lessen", "lessons", "Lektionen", "leçons"))));
    b.addEventListener("click", function () { sbNaar({ les: null }); });
    return b;
  }
  function sbView() {
    var o = S.sb, w = el("div", "leerpad sb"), terug = el("div", "terug-rij");
    if (o.les === null) {
      terug.appendChild(btn("← " + L(m("Leren", "Learn", "Lernen", "Apprendre")), "small terug-sb", function () { sbNaar(null); })); w.appendChild(terug);
      w.appendChild(el("h2", "", "🔢 " + sbNaam()));
      var s = sbStand(), vlg = sbVolgende();
      for (var i = 0; i < SB.aantal; i++) (function (i) {
        var k = el("div", "card lp-stap" + (s[i] ? " klaar" : "") + (i === vlg && !s[i] ? " nu" : "")), kop = el("div", "lp-stap-kop"); k.setAttribute("data-les", i);
        kop.appendChild(el("span", "lp-nr", s[i] ? "✓" : String(i + 1))); kop.appendChild(el("span", "sec-title", L(SB.naam(i)))); kop.appendChild(el("span", "lp-min", "± 4 min")); k.appendChild(kop);
        k.appendChild(btn(s[i] ? L(m("Nog eens", "Again", "Noch einmal", "Encore")) : L(m("Start", "Start", "Start", "Commencer")) + " →", (i === vlg && !s[i] ? "primary " : "") + "small sb-start", function () { sbNaar({ les: i }); }));
        w.appendChild(k);
      })(i);
      return w;
    }
    terug.appendChild(btn("← " + sbNaam(), "small terug-sb", function () { sbNaar({ les: null }); })); w.appendChild(terug);
    w.appendChild(el("h2", "", L(SB.naam(o.les))));
    if (o.q) { w.appendChild(sbQuiz(o)); return w; }
    w.appendChild(el("div", "note", L(m("Tik op een vakje om het te horen en zeg het hardop na.", "Tap a box to hear it and repeat it aloud.", "Tippe auf ein Feld, um es zu hören, und sprich es laut nach.", "Touche une case pour l'écouter et répète à voix haute."))));
    var g = el("div", "sb-tabel" + (o.les === 0 ? " smal" : ""));
    SB.tabel(o.les, lang).forEach(function (r) {
      var c = el("button", "sb-vak"); c.type = "button"; c.appendChild(el("span", "sb-teken", r[0])); c.appendChild(el("b", "", r[1]));
      c.addEventListener("click", function () { speak(r[1]); }); g.appendChild(c);
    });
    w.appendChild(g);
    var t = el("div", "card sb-tip"); t.appendChild(el("div", "", "💡 " + L(SB.tip(o.les)))); w.appendChild(t);
    w.appendChild(el("h3", "", "💬 " + L(m("In een zin", "In a sentence", "In einem Satz", "Dans une phrase"))));
    SB.zinnen(o.les).forEach(function (z) {
      var c = el("div", "card"), r = el("div", "line-row"), tx = el("div", "txt"), d = z[opdDoel()];
      tx.appendChild(el("div", "es", d)); tx.appendChild(el("div", "nl", L(z))); r.appendChild(tx); r.appendChild(speakBtn(d)); r.appendChild(sterKnop(d, L(z))); c.appendChild(r); w.appendChild(c);
    });
    w.appendChild(btn(L(m("Oefenen", "Practise", "Üben", "S'entraîner")) + " →", "primary sb-oefen", function () { o.q = { nr: 0, goed: 0, start: Math.floor(Math.random() * 6) * 6, v: null, keuze: null }; sbNaar(o); }));
    return w;
  }
  function sbQuiz(o) {
    var q = o.q, w = el("div", "sb-quiz");
    if (q.nr >= SB_VRAGEN) {
      var ok = q.goed >= SB_GOED, k = el("div", "card");
      k.appendChild(el("div", ok ? "ok" : "bad", q.goed + " " + T("van") + " " + SB_VRAGEN + " " + L(m("goed", "correct", "richtig", "justes")) + (ok ? " ✓" : "")));
      k.appendChild(el("div", "", ok ? L(m("Deze les is klaar.", "This lesson is done.", "Diese Lektion ist geschafft.", "Cette leçon est terminée.")) : L(m("Nog niet genoeg: zes goed is klaar. Bekijk de les nog eens of probeer het opnieuw.", "Not quite: six correct is enough. Look at the lesson again or try once more.", "Noch nicht genug: Mit sechs richtigen bist du fertig. Sieh dir die Lektion noch einmal an oder versuch es erneut.", "Pas encore : il faut six bonnes réponses. Revois la leçon ou réessaie."))));
      var r0 = el("div", "row"); r0.appendChild(btn(L(m("Nog eens", "Again", "Noch einmal", "Encore")), ok ? "" : "primary", function () { o.q = { nr: 0, goed: 0, start: q.start + 6, v: null, keuze: null }; sbNaar(o); }));
      r0.appendChild(btn(ok ? L(m("Verder", "Go on", "Weiter", "Continuer")) + " →" : L(m("Bekijk de les", "Look at the lesson", "Lektion ansehen", "Revoir la leçon")), ok ? "primary sb-verder" : "sb-verder", function () { sbNaar(ok ? (sbAantal() < SB.aantal ? { les: sbVolgende() } : { les: null }) : { les: o.les }); }));
      k.appendChild(r0); w.appendChild(k); return w;
    }
    var v = q.v || (q.v = SB.vraag(o.les, lang, q.start + q.nr));
    w.appendChild(el("div", "oef-niv", L(m("Vraag", "Question", "Frage", "Question")) + " " + (q.nr + 1) + " " + T("van") + " " + SB_VRAGEN));
    var kaart = el("div", "card big sb-vraag");
    if (v.soort === "hoor") {
      kaart.appendChild(el("div", "", L(m("Luister. Wat hoor je?", "Listen. What do you hear?", "Hör zu. Was hörst du?", "Écoute. Qu'entends-tu ?"))));
      var r = el("div", "row"); r.appendChild(btn("🔊 " + L(m("Luister", "Listen", "Anhören", "Écouter")), "primary sb-luister", function () { speak(v.zeg); }));
      if (q.toon || q.keuze !== null) kaart.appendChild(el("div", "es", v.zeg)); else r.appendChild(btn(L(m("Toon tekst", "Show text", "Text zeigen", "Afficher le texte")), "small sb-toon", function () { q.toon = true; render(); }));
      kaart.appendChild(r);
    } else {
      kaart.appendChild(el("div", "", v.soort === "na" ? L(m("Wat komt hierna?", "What comes next?", "Was kommt danach?", "Qu'est-ce qui vient après ?")) : L(m("Hoe zeg je dit?", "How do you say this?", "Wie sagst du das?", "Comment dit-on ?"))));
      kaart.appendChild(el("div", "es sb-groot", v.toon));
    }
    w.appendChild(kaart);
    var lijst = el("div", "quiz-list");
    v.opts.forEach(function (x) {
      var b = btn(x, q.keuze === null ? "" : (x === v.goed ? "primary" : ""), function () {
        if (q.keuze !== null) return; q.keuze = x; var ok = x === v.goed; if (ok) q.goed++; mascotte(ok); if (v.soort !== "hoor") speak(v.goed); render();
      });
      b.disabled = q.keuze !== null; b.setAttribute("data-goed", x === v.goed ? "1" : "0"); lijst.appendChild(b);
    });
    w.appendChild(lijst);
    if (q.keuze !== null) {
      var f = el("div", "card"), goed = q.keuze === v.goed;
      f.appendChild(el("div", goed ? "ok" : "bad", goed ? T("Goed!") : L(m("Nog niet. Het goede antwoord: ", "Not yet. The right answer: ", "Noch nicht. Die richtige Antwort: ", "Pas encore. La bonne réponse : ")) + v.goed));
      f.appendChild(btn(L(m("Volgende", "Next", "Weiter", "Suivant")) + " →", "primary sb-volgende", function () {
        q.nr++; q.v = null; q.keuze = null; q.toon = false; dagPunt();
        if (q.nr === SB_VRAGEN && q.goed >= SB_GOED) { var s = sbStand(); s[o.les] = 1; store.set("startblok", s); }
        render();
      }));
      w.appendChild(f);
    }
    return w;
  }
  function viewLeerpad() {
    if (SB && S.sb) return sbView();
    var w = el("div", "leerpad");''')
v("A",'''    var lijst = el("div", "lp-lijst");
    w.appendChild(el("h2", "", "🏋️ "''','''    if (SB) w.appendChild(sbKaart());
    var lijst = el("div", "lp-lijst");
    w.appendChild(el("h2", "", "🏋️ "''')
v("A",'''          m("De stap met de gekleurde rand is de volgende. Tik op Start.",''','''          m("Bij Getallen, dagen en tijd leer je in vijf korte lessen tellen, prijzen verstaan, de dagen, de klok en de maanden. Een les is klaar met zes van de acht vragen goed; de vragen zijn elke keer anders.", "In Numbers, days and time you learn in five short lessons to count, understand prices, the days, the clock and the months. A lesson is done with six of eight questions correct; the questions are different every time.", "Unter Zahlen, Tage und Uhrzeit lernst du in fünf kurzen Lektionen zählen, Preise verstehen, die Tage, die Uhr und die Monate. Eine Lektion ist mit sechs von acht richtigen Antworten geschafft; die Fragen sind jedes Mal anders.", "Dans Nombres, jours et heure, tu apprends en cinq courtes leçons à compter, à comprendre les prix, les jours, l'heure et les mois. Une leçon est terminée avec six bonnes réponses sur huit ; les questions changent à chaque fois."),
          m("De stap met de gekleurde rand is de volgende. Tik op Start.",''')
v("I",'    m("Leren: kies een onderwerp. Per onderwerp leer je in vijf stappen:','''    m("Getallen, dagen en tijd: vijf korte lessen bovenaan bij Leren. Tik op een vakje om een getal, prijs, dag of kloktijd te horen, lees de tip en doe de acht vragen. Met zes goed is de les klaar.", "Numbers, days and time: five short lessons at the top of Learn. Tap a box to hear a number, price, day or time, read the tip and do the eight questions. Six correct and the lesson is done.", "Zahlen, Tage und Uhrzeit: fünf kurze Lektionen oben unter Lernen. Tippe auf ein Feld, um eine Zahl, einen Preis, einen Tag oder eine Uhrzeit zu hören, lies den Tipp und beantworte die acht Fragen. Mit sechs richtigen ist die Lektion geschafft.", "Nombres, jours et heure : cinq courtes leçons en haut d'Apprendre. Touche une case pour écouter un nombre, un prix, un jour ou une heure, lis l'astuce et réponds aux huit questions. Avec six bonnes réponses, la leçon est terminée."),
    m("Leren: kies een onderwerp. Per onderwerp leer je in vijf stappen:''')
T["C"]+='''
/* Startblok */
.sb-kaart { display: block; width: 100%; text-align: left; font: inherit; color: inherit; cursor: pointer; }
.sb-tabel { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 8px; margin: 8px 0; }
.sb-tabel.smal { grid-template-columns: repeat(auto-fill, minmax(100px, 1fr)); }
.sb-vak { min-height: 56px; padding: 6px 8px; border: 1px solid var(--line); border-radius: 12px; background: var(--card); color: inherit; font: inherit; text-align: left; cursor: pointer; overflow-wrap: anywhere; }
.sb-vak b { display: block; font-size: 16px; }
.sb-teken { display: block; font-size: 13px; opacity: .78; }
.sb-groot { font-size: 26px; }
'''
for k,p in F.items(): open(p,"w",encoding="utf8").write(T[k])
print("patch-startblok: klaar")
