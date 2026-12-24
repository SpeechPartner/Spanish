  // ---- Lastige punten, eigen fouten en Let op (js/kern.js) ----
  var KP = typeof KERN !== "undefined" ? KERN.punten.filter(function (p) { return p.taal === opdDoel(); }) : [], KP_VRAGEN = 8, KP_GOED = 6;
  if (KP.length && opdDoel() === "fr") KP.push({ id: "fr-liaison", taal: "fr", regels: [], items: KERN.liaison,
    naam: { nl: "Woorden aan elkaar (liaison)", en: "Linking words (liaison)", de: "Wörter verbinden (Liaison)", fr: "La liaison", es: "Unir palabras (liaison)" },
    uitleg: { nl: "Voor een klinker of stomme h hoor je een letter die je anders niet hoort: les amis klinkt als lezami. Na et, en voor sommige woorden met h (les héros), verbind je nooit.", en: "Before a vowel or silent h you hear a letter that is normally silent: les amis sounds like lezami. After et, and before some words with h (les héros), you never link.", de: "Vor einem Vokal oder stummen h hörst du einen sonst stummen Buchstaben: les amis klingt wie lezami. Nach et und vor manchen Wörtern mit h (les héros) verbindest du nie.", fr: "Devant une voyelle ou un h muet, on entend une lettre d'habitude muette : les amis se dit lezami. Après et, et devant un h aspiré (les héros), jamais de liaison.", es: "Ante vocal o h muda se oye una letra que normalmente no suena: les amis suena lezami. Después de et, y ante algunas palabras con h (les héros), nunca se une." } });
  function kpVan(id) { return KP.filter(function (p) { return p.id === id; })[0] || null; }
  function kpStand() { var s = store.get("lastig", {}); return s && typeof s === "object" ? s : {}; }
  function kpAantal() { var s = kpStand(); return KP.filter(function (p) { return s[p.id]; }).length; }
  function kpNaam() { return L(m("Lastige punten", "Tricky points", "Schwierige Punkte", "Points difficiles")); }
  function kpNaar(x) { S.kp = x; render(); window.scrollTo(0, 0); }
  // Eén oefenzin: goede zin, het goede en foute stuk, en de betekenis
  function kpZin(it) { var z = KERN.zin[it[0]]; return { goed: z[opdDoel()], j: it[1], f: it[2], gl: z }; }
  function kpKaart() {
    var n = kpAantal(), b = el("button", "card sb-kaart kp-kaart" + (n === KP.length ? " klaar" : "")); b.type = "button";
    b.appendChild(el("div", "sec-title", "💪 " + kpNaam() + (n === KP.length ? " ✓" : "")));
    b.appendChild(el("div", "nl", L(m("De regels waar de meeste mensen in deze taal over struikelen.", "The rules most people trip over in this language.", "Die Regeln, über die in dieser Sprache die meisten stolpern.", "Les règles qui font trébucher la plupart des gens dans cette langue."))));
    b.appendChild(el("div", "oef-niv", n + " " + T("van") + " " + KP.length + " " + L(m("punten", "points", "Punkte", "points"))));
    b.addEventListener("click", function () { kpNaar({ id: null }); });
    return b;
  }
  function kpView() {
    var o = S.kp, w = el("div", "leerpad kp"), terug = el("div", "terug-rij"), p = o.id && kpVan(o.id);
    w.appendChild(terug);
    if (!p) {
      terug.appendChild(btn("← " + L(m("Leren", "Learn", "Lernen", "Apprendre")), "small terug-kp", function () { kpNaar(null); }));
      w.appendChild(el("h2", "", "💪 " + kpNaam()));
      var s = kpStand();
      KP.forEach(function (x) {
        var k = el("div", "card lp-stap" + (s[x.id] ? " klaar" : "")), kop = el("div", "lp-stap-kop"); k.setAttribute("data-punt", x.id);
        kop.appendChild(el("span", "sec-title", (s[x.id] ? "✓ " : "") + L(x.naam))); kop.appendChild(el("span", "lp-min", "± 3 min")); k.appendChild(kop);
        k.appendChild(btn(s[x.id] ? L(m("Nog eens", "Again", "Noch einmal", "Encore")) : L(m("Start", "Start", "Start", "Commencer")) + " →", "small kp-start", function () { kpNaar({ id: x.id }); }));
        w.appendChild(k);
      });
      return w;
    }
    terug.appendChild(btn("← " + kpNaam(), "small terug-kp", function () { kpNaar({ id: null }); }));
    w.appendChild(el("h2", "", L(p.naam)));
    if (o.q) { w.appendChild(kpQuiz(p, o)); return w; }
    w.appendChild(el("div", "card sb-tip")).appendChild(el("div", "", "💡 " + L(p.uitleg)));
    p.items.slice(0, 3).forEach(function (it) {
      var c = el("div", "card"), r = el("div", "line-row"), t = el("div", "txt"), z = p.id === "fr-liaison" ? null : kpZin(it), d = z ? z.goed : it[0];
      t.appendChild(el("div", "es ok", "✓ " + d));
      if (z) { t.appendChild(el("div", "es bad", "✗ " + z.goed.replace(z.j, function () { return z.f; }))); t.appendChild(el("div", "nl", L(z.gl))); } else t.appendChild(el("div", "nl", kpKlank(it[1])));
      r.appendChild(t); r.appendChild(speakBtn(d)); c.appendChild(r); w.appendChild(c);
    });
    w.appendChild(btn(L(m("Oefenen", "Practise", "Üben", "S'entraîner")) + " →", "primary kp-oefen", function () { o.q = kpNieuw(p); kpNaar(o); }));
    return w;
  }
  function kpKlank(k) { return k === "-" ? L(m("geen extra klank", "no extra sound", "kein zusätzlicher Laut", "pas de liaison")) : L(m("je hoort een", "you hear a", "du hörst ein", "on entend un")) + " " + k; }
  function kpNieuw(p) { return { nr: 0, goed: 0, volg: OEFEN.schud(p.items.map(function (x, i) { return i; })).slice(0, KP_VRAGEN), keuze: null, opts: null }; }
  // Zin met een open plek en twee antwoorden (ook gebruikt bij Jouw fouten)
  function gatVraag(z, q, na) {
    var w = el("div"), k = el("div", "card big sb-vraag"), i = z.goed.indexOf(z.j), klaar = q.keuze !== null;
    k.appendChild(el("div", "note", L(m("Wat hoort op de open plek?", "What goes in the gap?", "Was gehört in die Lücke?", "Que faut-il mettre dans le trou ?"))));
    k.appendChild(el("div", "es gat-zin", klaar ? z.goed : z.goed.slice(0, i) + "_____" + z.goed.slice(i + z.j.length)));
    if (klaar) k.appendChild(speakBtn(z.goed));
    k.appendChild(el("div", "nl", T("Betekenis:") + " " + L(z.gl)));
    w.appendChild(k);
    if (!q.opts) q.opts = OEFEN.schud([z.j, z.f]);
    var l = el("div", "quiz-list");
    q.opts.forEach(function (x) {
      var b = btn(x, klaar && x === z.j ? "primary" : "", function () { if (q.keuze !== null) return; q.keuze = x; mascotte(x === z.j); na(x === z.j); render(); });
      b.disabled = klaar; b.setAttribute("data-goed", x === z.j ? "1" : "0"); l.appendChild(b);
    });
    w.appendChild(l);
    return w;
  }
  function kpQuiz(p, o) {
    var q = o.q, w = el("div", "sb-quiz"), ok;
    if (q.nr >= KP_VRAGEN) {
      ok = q.goed >= KP_GOED; var k = el("div", "card"), r0 = el("div", "row");
      k.appendChild(el("div", ok ? "ok" : "bad", q.goed + " " + T("van") + " " + KP_VRAGEN + " " + L(m("goed", "correct", "richtig", "justes")) + (ok ? " ✓" : "")));
      if (!ok) k.appendChild(el("div", "", L(m("Zes goed is klaar. Lees de uitleg nog eens of probeer het opnieuw.", "Six correct completes it. Read the explanation again or retry.", "Mit sechs richtigen ist es geschafft. Lies die Erklärung noch einmal oder versuch es erneut.", "Il faut six bonnes réponses. Relis l'explication ou réessaie."))));
      r0.appendChild(btn(L(m("Nog eens", "Again", "Noch einmal", "Encore")), ok ? "" : "primary", function () { o.q = kpNieuw(p); kpNaar(o); }));
      r0.appendChild(btn(L(m("Verder", "Go on", "Weiter", "Continuer")) + " →", ok ? "primary kp-verder" : "kp-verder", function () { kpNaar({ id: null }); }));
      k.appendChild(r0); w.appendChild(k); return w;
    }
    var it = p.items[q.volg[q.nr]];
    w.appendChild(el("div", "oef-niv", L(m("Vraag", "Question", "Frage", "Question")) + " " + (q.nr + 1) + " " + T("van") + " " + KP_VRAGEN));
    if (p.id === "fr-liaison") {
      var c = el("div", "card big sb-vraag"), l = el("div", "quiz-list");
      c.appendChild(el("div", "note", L(m("Welke klank hoor je tussen de woorden?", "Which sound do you hear between the words?", "Welchen Laut hörst du zwischen den Wörtern?", "Quel son entends-tu entre les mots ?"))));
      c.appendChild(el("div", "es sb-groot", it[0])); c.appendChild(speakBtn(it[0])); w.appendChild(c);
      ["z", "n", "t", "-"].forEach(function (x) {
        var b = btn(x === "-" ? kpKlank(x) : x, q.keuze !== null && x === it[1] ? "primary" : "", function () { if (q.keuze !== null) return; q.keuze = x; if (x === it[1]) q.goed++; mascotte(x === it[1]); render(); });
        b.disabled = q.keuze !== null; b.setAttribute("data-goed", x === it[1] ? "1" : "0"); l.appendChild(b);
      });
      w.appendChild(l); ok = q.keuze === it[1];
    } else {
      var z = kpZin(it);
      w.appendChild(gatVraag(z, q, function (goed) { if (goed) q.goed++; else mijnFout({ soort: "zinsbouw", regel: p.regels[0], juist: z.j, fout: z.f, goed: z.goed }, z.gl); }));
      ok = q.keuze === z.j;
    }
    if (q.keuze !== null) {
      var f = el("div", "card"); f.appendChild(el("div", ok ? "ok" : "bad", ok ? T("Goed!") : T("Niet helemaal. Kijk naar de uitleg.")));
      f.appendChild(el("div", "nl", L(p.uitleg)));
      f.appendChild(btn(L(m("Volgende", "Next", "Weiter", "Suivant")) + " →", "primary kp-volgende", function () {
        q.nr++; q.keuze = null; q.opts = null; dagPunt();
        if (q.nr === KP_VRAGEN && q.goed >= KP_GOED) { var s = kpStand(); s[p.id] = 1; store.set("lastig", s); }
        render();
      }));
      w.appendChild(f);
    }
    return w;
  }
  // Eigen fouten: per taalregel één kaart, terug na 1, 2, 4, 8 en 16 dagen, steeds met een andere zin
  function fouten() { var l = store.get("mijnFouten", []); return Array.isArray(l) ? l : []; }
  function dagOver(n) { return vandaagDag(new Date(Date.now() + n * 864e5)); }
  function mijnFout(e, gl) {
    if (!e || !e.regel || e.regel === "mis" || e.soort === "mis" || !e.juist || !e.fout || String(e.goed).indexOf(e.juist) < 0) return;
    var l = fouten().filter(function (x) { return x.r !== e.regel; });
    l.unshift({ r: e.regel, s: e.soort, goed: e.goed, j: e.juist, f: e.fout, gl: gl || {}, box: 1, due: dagOver(HERHAAL_DAGEN[1]) });
    store.set("mijnFouten", l.slice(0, 60));
  }
  function foutenNu() { var v = vandaagDag(); return fouten().filter(function (x) { return x.due <= v; }); }
  function foutPunt(r) { return KP.filter(function (p) { return p.regels.indexOf(r) >= 0; })[0] || null; }
  // Andere zinnen met dezelfde regel: eerst uit Lastige punten, dan uit alle gesprekken; de eigen zin alleen als er niets anders is
  function foutZinnen(x) {
    var uit = [], p = foutPunt(x.r), gezien = {}; gezien[x.goed] = 1;
    function erbij(z) { if (z.j && z.f && !gezien[z.goed] && z.goed.indexOf(z.j) >= 0) { gezien[z.goed] = 1; uit.push(z); } }
    if (p) p.items.forEach(function (it) { erbij(kpZin(it)); });
    OEFEN.SCENES.forEach(function (sc) { (OEFEN.fouten ? OEFEN.fouten(sc) : []).forEach(function (y) { if (y.echt.regel === x.r) erbij({ goed: y.echt.goed, j: y.echt.juist, f: y.echt.fout, gl: y.goed.gl }); }); });
    return uit.length ? uit : [x];
  }
  function foutAntwoord(r, goed) {
    store.set("mijnFouten", fouten().filter(function (x) {
      if (x.r !== r) return true;
      x.box = goed ? x.box + 1 : 1; x.k = (x.k || 0) + 1;
      if (x.box >= HERHAAL_DAGEN.length) return false;   // vijf keer goed: geleerd
      x.due = dagOver(HERHAAL_DAGEN[x.box]); return true;
    }));
    dagPunt();
  }
  function foutenKaart() {
    if (!fouten().length && !S.mf) return null;
    var c = el("div", "card mijn-fouten"), l = foutenNu(), q = S.mf;
    c.appendChild(el("div", "sec-title", "🩹 " + L(m("Jouw fouten", "Your mistakes", "Deine Fehler", "Tes erreurs")) + (l.length ? " (" + l.length + ")" : "")));
    if (!q && l.length) { var zs = foutZinnen(l[0]); q = S.mf = { r: l[0].r, s: l[0].s, z: zs[(l[0].k || 0) % zs.length], keuze: null, opts: null }; }
    if (!q) { c.appendChild(el("div", "note", L(m("Klaar voor vandaag. Fouten die je maakt, komen hier de volgende dag terug met een andere zin.", "Done for today. Mistakes you make come back here the next day with a different sentence.", "Fertig für heute. Deine Fehler kommen hier am nächsten Tag mit einem anderen Satz zurück.", "Terminé pour aujourd'hui. Tes erreurs reviennent ici le lendemain avec une autre phrase.")))); return c; }
    c.appendChild(gatVraag(q.z, q, function (goed) { foutAntwoord(q.r, goed); }));
    if (q.keuze !== null) {
      var ok = q.keuze === q.z.j, p = foutPunt(q.r), u = p ? L(p.uitleg) : L(OEFEN.foutUitleg({ soort: q.s, regel: q.r, juist: q.z.j, fout: q.z.f, goed: q.z.goed }));
      c.appendChild(el("div", ok ? "ok" : "bad", ok ? T("Goed!") : T("Niet helemaal. Kijk naar de uitleg.")));
      if (u) c.appendChild(el("div", "nl", u));
      c.appendChild(btn(L(m("Volgende", "Next", "Weiter", "Suivant")) + " →", "primary mf-volgende", function () { S.mf = null; render(); }));
    }
    return c;
  }
  // Let op: valse vrienden en letterlijke vertalingen, per eigen taal en onderwerp
  function letOpKaart(id) {
    var l = typeof KERN !== "undefined" && (KERN.letop[lang + ">" + opdDoel()] || []).filter(function (r) { return r[r.length - 1].indexOf(id) >= 0; });
    if (!l || !l.length) return null;
    var c = el("div", "card let-op"), q = function (x) { return "«" + x + "»"; };
    c.appendChild(el("div", "sec-title", "⚠️ " + L(m("Let op", "Watch out", "Achtung", "Attention"))));
    l.forEach(function (r) {
      var rij = el("div", "line-row"), t = el("div", "txt"), v = r[0] === "V", d = v ? r[4] : r[1];
      if (v) {
        t.appendChild(el("div", "", q(r[1]) + " " + L(m("betekent", "means", "bedeutet", "veut dire")) + " " + q(r[2]) + ", " + L(m("niet", "not", "nicht", "pas")) + " " + q(r[3]) + "."));
        t.appendChild(el("div", "nl", q(r[3]) + " = " + r[4]));
      } else {
        t.appendChild(el("div", "", L(m("Zeg", "Say", "Sag", "Dis")) + " " + q(r[1]) + ", " + L(m("niet", "not", "nicht", "pas")) + " " + q(r[2]) + "."));
        t.appendChild(el("div", "nl", r[3]));
      }
      rij.appendChild(t); rij.appendChild(speakBtn(d)); c.appendChild(rij);
    });
    return c;
  }
  // ---- Zeg het zelf: betekenis zien, de zin inspreken of typen, vergelijken met het voorbeeld ----
  var ZELF_N = 3;
  function zelfZinnen(sc) {
    var l = [], nv = Math.min(opdNiv(), OEFEN.aantal(sc)), n = function (b) { return opdGoed(b).es.split(/\s+/).length; };
    for (var v = nv; v >= 1 && l.length < ZELF_N; v--) l = l.concat(opdBeurten(sc, v).filter(function (b) { return n(b) >= 2; }));
    var kort = l.filter(function (b) { return n(b) <= 14; });   // eerst zinnen die je in één keer kunt zeggen
    return kort.length >= ZELF_N ? kort : l.sort(function (a, b) { return n(a) - n(b); });
  }
  function zelfScore(doel, t) {
    var ik = S.opd.ik || {}, naam = oefWoordenVan((ik.voor || "") + " " + (ik.achter || "")), r = WOORDSCORE.vergelijk(doel, t, opdDoel()), p = 0, n = 0;
    // je naam hoeft de herkenning niet te kennen: die telt niet mee (behalve als het antwoord alleen je naam is)
    var rest = r.woorden.filter(function (x) { return naam.indexOf(oefWoordenVan(x.w)[0]) < 0; }), tel = rest.length ? rest : r.woorden;
    tel.forEach(function (x) { n++; p += x.s === "goed" ? 1 : x.s === "bijna" ? 0.5 : 0; });
    if (rest.length) r.woorden.forEach(function (x) { if (rest.indexOf(x) < 0) x.s = "goed"; });
    r.score = n ? Math.round(100 * p / n) : 0;
    return r;
  }
  function opdZelf(sc) {
    var o = S.opd, w = el("div", "zelf"), l = zelfZinnen(sc), z = o.zelf || (o.zelf = { nr: 0, t: null, tip: false });
    if (!l.length) { w.appendChild(opdKeuzeKnoppen()); return w; }
    var b = l[(o.o + o.n * ZELF_N + z.nr) % l.length], g = opdGoed(b), doel = opdNaam(g.es), totaal = Math.min(ZELF_N, l.length);
    w.appendChild(el("div", "oef-niv", L(m("Zin", "Sentence", "Satz", "Phrase")) + " " + (z.nr + 1) + " " + T("van") + " " + totaal));
    w.appendChild(opdPartner(sc, b, true));
    var k = el("div", "card big");
    k.appendChild(el("div", "note", L(m("Zeg of typ dit zelf:", "Say or type this yourself:", "Sag oder tippe das selbst:", "Dis ou écris ceci toi-même :"))));
    k.appendChild(el("div", "big-nl", opdNaamL(g.gl)));
    w.appendChild(k);
    if (z.t === null) {
      function klaar(t) { t = String(t || "").trim(); if (!t || S.opd !== o || o.zelf !== z) return; z.t = t; dagPunt(); render(); }
      var r = el("div", "chips");
      if (S.listening) r.appendChild(btn("⏹ " + L(m("Stop", "Stop", "Stopp", "Arrêter")), "primary zelf-stop", function () { stopMic(); }));
      else r.appendChild(btn("🎤 " + L(m("Zeg het", "Say it", "Sag es", "Dis-le")), "primary zelf-mic", function () {
        if (heeftSpraakmodelNodig() && !store.get("whModel", null)) { S.whAsk = true; render(); return; }
        S.note = ""; startMic({ onText: function (t) { z.hoor = ((z.hoor || "") + " " + t).trim(); }, blijf: function () { if (z.hoor) { var t = z.hoor; z.hoor = ""; klaar(t); } else render(); } }); render();
      }));
      if (!z.tip) r.appendChild(btn("💡 " + L(m("Hulp", "Hint", "Hilfe", "Aide")), "small zelf-tip", function () { z.tip = true; render(); }));
      w.appendChild(r);
      if (S.whAsk) w.appendChild(whConsentCard());
      if (S.note) w.appendChild(el("div", "note", S.note));
      if (z.tip) { var ws = doel.split(/\s+/); w.appendChild(el("div", "es zelf-begin", ws.map(function (x, i) { return i < Math.ceil(ws.length / 3) ? x : x.replace(/[\p{L}\p{N}]/gu, function (c, p) { return p === 0 || !/[\p{L}\p{N}]/u.test(x.slice(0, p)) ? c : "·"; }); }).join(" "))); }
      var f = el("form", "zelf-vorm"), inp = el("input"); inp.type = "text"; inp.autocomplete = "off"; inp.setAttribute("autocapitalize", "off"); inp.spellcheck = false;
      inp.placeholder = L(m("Of typ je zin", "Or type your sentence", "Oder tippe deinen Satz", "Ou écris ta phrase")); inp.setAttribute("aria-label", inp.placeholder); inp.value = z.typ || "";
      inp.addEventListener("input", function () { z.typ = inp.value; });
      f.appendChild(inp); var kb = btn(L(m("Vergelijk", "Compare", "Vergleichen", "Comparer")), "zelf-klaar"); kb.type = "submit"; f.appendChild(kb);
      f.addEventListener("submit", function (e) { e.preventDefault(); klaar(inp.value); });
      w.appendChild(f);
      return w;
    }
    var s = zelfScore(doel, z.t), kort = b.opts.filter(function (x) { return x.ok; })[0], isKort = kort && s.score < 85 && zelfScore(opdNaam(kort.es), z.t).score >= 85;
    var c = el("div", "card"), goed = s.score >= 85 || isKort, rr = el("div", "line-row"), tx = el("div", "txt");
    if (z.beoordeeld !== true) { z.beoordeeld = true; mascotte(goed); }
    c.appendChild(el("div", goed ? "ok" : "bad", isKort ? L(m("Goed! Kort mag hier.", "Good! Short is fine here.", "Gut! Kurz ist hier in Ordnung.", "Bien ! Une réponse courte convient ici.")) : goed ? T("Goed!") : s.score >= 60 ? L(m("Bijna. Kijk naar de gekleurde woorden.", "Almost. Look at the coloured words.", "Fast. Schau auf die farbigen Wörter.", "Presque. Regarde les mots en couleur.")) : L(m("Nog niet. Vergelijk met het voorbeeld en zeg het nog eens.", "Not yet. Compare with the example and say it again.", "Noch nicht. Vergleiche mit dem Beispiel und sag es noch einmal.", "Pas encore. Compare avec l'exemple et redis-le."))));
    c.appendChild(el("div", "nl", L(m("Jij", "You", "Du", "Toi")) + ": " + z.t));
    tx.appendChild(el("div", "nl", L(m("Voorbeeld", "Example", "Beispiel", "Exemple")) + ":")); tx.appendChild(prWoordKleuren(s.woorden)); tx.appendChild(el("div", "es zelf-doel", doel));
    rr.appendChild(tx); rr.appendChild(speakBtn(doel)); c.appendChild(rr);
    if (!goed) c.appendChild(el("div", "note", L(m("Zei je het met andere woorden? Dat kan ook goed zijn; de app vergelijkt alleen met dit voorbeeld.", "Did you use other words? That can be right too; the app only compares with this example.", "Hast du es anders gesagt? Das kann auch richtig sein; die App vergleicht nur mit diesem Beispiel.", "Tu l'as dit autrement ? Cela peut être juste aussi ; l'application compare seulement avec cet exemple."))));
    c.appendChild(btn(L(m("Probeer opnieuw", "Try again", "Noch einmal versuchen", "Réessayer")), "small zelf-opnieuw", function () { o.zelf = { nr: z.nr, t: null, tip: z.tip }; render(); }));
    w.appendChild(c);
    if (z.nr + 1 < totaal) w.appendChild(btn(L(m("Volgende zin", "Next sentence", "Nächster Satz", "Phrase suivante")) + " →", "primary zelf-volgende", function () { o.zelf = { nr: z.nr + 1, t: null, tip: false }; render(); }));
    else w.appendChild(opdKeuzeKnoppen());
    return w;
  }
