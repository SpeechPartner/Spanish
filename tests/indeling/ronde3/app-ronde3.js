  // ---- Ronde 3: onverwachte wending, echt lezen en Mijn taaloverzicht ----
  var EX = typeof EXTRA !== "undefined" ? EXTRA : null;
  var WEND_BEGIN = { taxi: 2, betalen: 2, afspraak: 2, wonen: 3, sollicitatie: 2 };   // welke beurt van niveau 1 eraan voorafgaat (anders de eerste)
  function exStand(soort) { var s = store.get(soort, {}); return s && typeof s === "object" ? s : {}; }
  function exZet(soort, id, g) { var s = Object.assign({}, exStand(soort)), x = s[id] || {}; s[id] = { g: Math.max(g, x.g || 0), d: g >= 2 && !(x.g >= 2) ? vandaagDag() : x.d || vandaagDag() }; store.set(soort, s); }
  function exKlaar(soort, id) { var x = exStand(soort)[id]; return !!x && x.g >= 2; }
  function gesprekGehaald(id) { var so = OEFEN.stand(oefStore(), id), n = 0; for (var v = 1; v <= so.max; v++) if (so["n" + v] && so["n" + v].gehaald) n = v; return n; }
  function exOpen(soort, id) { S.ex = { soort: soort, id: id, nr: 0, goed: 0, keuze: null, opts: null }; go("leerpad"); window.scrollTo(0, 0); }
  function wendNaam() { return "🔀 " + L(m("Onverwachte wending", "Unexpected twist", "Unerwartete Wendung", "Imprévu")); }
  function leesNaam() { return "📖 " + L(m("Echt lezen", "Real-life reading", "Echte Texte lesen", "Lire pour de vrai")); }
  function exKaart(soort, id) {
    if (!EX || !EX[soort][id]) return null;
    var c = el("div", "card ex-kaart"), af = exKlaar(soort, id), slot = soort === "wending" && !gesprekGehaald(id); c.setAttribute("data-ex", soort);
    c.appendChild(el("div", "sec-title", (soort === "wending" ? wendNaam() : leesNaam()) + (af ? " ✓" : "")));
    c.appendChild(el("div", "nl", soort === "wending" ? L(m("Je kent het gesprek, maar nu loopt het anders. Red je je ook dan?", "You know the conversation, but now things go differently. Can you still manage?", "Du kennst das Gespräch, aber jetzt läuft es anders. Kommst du trotzdem zurecht?", "Tu connais la conversation, mais cette fois elle se passe autrement. Tu t'en sors aussi ?")) : L(m("Een bord, kaart of bericht zoals je het onderweg tegenkomt, met twee vragen.", "A sign, menu or message like the ones you come across, with two questions.", "Ein Schild, eine Karte oder eine Nachricht, wie du sie unterwegs siehst, mit zwei Fragen.", "Un panneau, une carte ou un message comme on en voit partout, avec deux questions."))));
    if (slot) c.appendChild(el("div", "note ex-slot", "🔒 " + L(m("Komt vrij als je het oefengesprek haalt.", "Unlocks when you pass the practice conversation.", "Wird frei, wenn du das Übungsgespräch schaffst.", "Disponible quand tu réussis la conversation d'entraînement."))));
    else c.appendChild(btn(af ? L(m("Nog eens", "Again", "Noch einmal", "Encore")) : L(m("Start", "Start", "Start", "Commencer")) + " →", "small ex-start", function () { exOpen(soort, id); }));
    return c;
  }
  function exView() {
    var x = S.ex, sc = OEFEN.scene(x.id), w = el("div", "leerpad ex");
    w.appendChild(el("div", "terug-rij")).appendChild(btn("← " + L(sc.naam), "small terug-ex", function () { S.ex = null; S.lpOpen = S.lp = x.id; render(); window.scrollTo(0, 0); }));
    w.appendChild(el("h2", "", x.soort === "wending" ? wendNaam() : leesNaam()));
    w.appendChild(x.soort === "wending" ? wendView(sc, x) : leesView(sc, x));
    return w;
  }
  function exEinde(x, goedTekst, foutTekst) {
    var c = el("div", "card ex-einde"), r = el("div", "row");
    c.appendChild(el("div", x.goed >= 2 ? "ok" : "", x.goed >= 2 ? goedTekst + " ✓" : foutTekst));
    r.appendChild(btn(L(m("Nog eens", "Again", "Noch einmal", "Encore")), x.goed >= 2 ? "" : "primary", function () { exOpen(x.soort, x.id); }));
    r.appendChild(btn(L(m("Verder", "Go on", "Weiter", "Continuer")) + " →", (x.goed >= 2 ? "primary " : "") + "ex-klaar", function () { S.ex = null; S.lpOpen = S.lp = x.id; render(); window.scrollTo(0, 0); }));
    c.appendChild(r); return c;
  }
  // Vertaling pas na een tik, zodat je eerst zelf probeert te begrijpen
  function vertaalTik(x, sl, tekst) {
    if (x[sl]) return el("div", "nl ex-vert", tekst);
    return btn(L(m("Vertaling", "Translation", "Übersetzung", "Traduction")), "small ex-vertaal", function () { x[sl] = true; render(); });
  }
  function wendView(sc, x) {
    var W = EX.wending[x.id], d = opdDoel(), w = el("div"), ik = x.ik || (x.ik = oefKiesIk()), b0 = beurtVan("1/" + (WEND_BEGIN[x.id] || 1), x.id);
    if (b0) {
      w.appendChild(el("div", "oef-niv", L(m("Zo begint het, dat ken je al:", "It starts like this, you know this part:", "So fängt es an, das kennst du schon:", "Voici le début, tu le connais déjà :"))));
      w.appendChild(opdRegel("partner", oefNaamIk(ik, b0.p), null, true)); w.appendChild(opdRegel("me", oefNaamIk(ik, opdGoed(b0).es), null, false));
    }
    w.appendChild(el("div", "oef-niv ex-nu", L(m("En dan:", "And then:", "Und dann:", "Et puis :"))));
    w.appendChild(opdRegel("partner wend-1", W.p1[d], null, true)); w.appendChild(vertaalTik(x, "v1", L(W.p1)));
    if (!x.opts) x.opts = OEFEN.schud(["g1", "a1", "b1"]);
    if (x.nr === 0) {
      w.appendChild(el("div", "note", L(m("Wat zeg je?", "What do you say?", "Was sagst du?", "Que dis-tu ?"))));
      var l = el("div", "quiz-list"), af = x.keuze !== null;
      x.opts.forEach(function (k) {
        var b = btn(W[k][d], af && k === "g1" ? "primary" : "", function () { if (x.keuze !== null) return; x.keuze = k; if (k === "g1") x.goed++; mascotte(k === "g1"); dagPunt(); render(); });
        b.disabled = af; b.setAttribute("data-goed", k === "g1" ? "1" : "0"); l.appendChild(b);
      });
      w.appendChild(l);
      if (af) {
        var f = el("div", "card"), ok = x.keuze === "g1";
        f.appendChild(el("div", ok ? "ok" : "bad", ok ? T("Goed!") : x.keuze === "a1" ? L(m("Dat zeg je normaal in dit gesprek, maar nu is er iets anders aan de hand.", "That's what you normally say here, but now something has changed.", "Das sagst du sonst in diesem Gespräch, aber jetzt ist etwas anders.", "C'est ce que tu dis d'habitude ici, mais cette fois la situation a changé.")) : L(m("Dat past niet bij wat de ander zegt.", "That doesn't fit what the other person says.", "Das passt nicht zu dem, was die andere Person sagt.", "Cela ne va pas avec ce que dit l'autre."))));
        f.appendChild(el("div", "nl", "«" + W.p1[d] + "» = " + L(W.p1))); f.appendChild(el("div", "nl", "«" + W.g1[d] + "» = " + L(W.g1)));
        f.appendChild(btn(L(m("Verder", "Go on", "Weiter", "Continuer")) + " →", "primary ex-verder", function () { x.nr = 1; x.z = { t: null, tip: 0 }; render(); }));
        w.appendChild(f);
      }
      return w;
    }
    w.appendChild(opdRegel("me", W.g1[d], null, false));
    w.appendChild(opdRegel("partner wend-2", W.p2[d], null, true)); w.appendChild(vertaalTik(x, "v2", L(W.p2)));
    if (x.nr === 1) {
      var c = el("div", "card zelf");
      c.appendChild(el("div", "note", L(m("Zeg of typ dit zelf:", "Say or type this yourself:", "Sag oder tippe das selbst:", "Dis ou écris ceci toi-même :"))));
      c.appendChild(el("div", "big-nl", L(W.g2)));
      var y = { doel: W.g2[d], kort: "", wie: "Jansen", soort: "" };
      c.appendChild(zelfOefening(x.z, y, function (res, over) {
        if (res !== "fout") x.goed++;
        if (!over) zinErbij(W.g2[d], y, W.g2, W.p2[d], ik, res);
        exZet("wending", x.id, x.goed);
      }));
      w.appendChild(c);
      if (x.z.t !== null) w.appendChild(btn(L(m("Klaar", "Done", "Fertig", "Terminé")) + " →", "primary ex-af", function () { x.nr = 2; render(); window.scrollTo(0, 0); }));
      return w;
    }
    w.appendChild(opdRegel("me", W.g2[d], null, false));
    w.appendChild(exEinde(x, L(m("Het liep anders en je redde je toch.", "Things went differently and you still managed.", "Es lief anders und du bist trotzdem zurechtgekommen.", "Ça s'est passé autrement et tu t'en es sorti quand même.")), L(m("Nog niet helemaal. Probeer het gerust nog eens.", "Not quite yet. Feel free to try again.", "Noch nicht ganz. Versuch es ruhig noch einmal.", "Pas encore tout à fait. N'hésite pas à réessayer."))));
    return w;
  }
  function leesView(sc, x) {
    var Z = EX.lezen[x.id], d = opdDoel(), w = el("div"), t = el("div", "card lees-tekst lees-" + Z.s), q = Z.q[x.nr];
    t.setAttribute("lang", d);
    Z.t[d].forEach(function (r, i) { t.appendChild(el("div", "lees-regel" + (i ? "" : " eerste"), r)); });
    w.appendChild(t);
    if (!q) {   // na de vragen: de tekst regel voor regel in je eigen taal
      var v = el("div", "card lees-vert"); v.appendChild(el("div", "sec-title", L(m("Vertaling", "Translation", "Übersetzung", "Traduction"))));
      (Z.t[lang] || Z.t.en).forEach(function (r) { v.appendChild(el("div", "", r)); }); w.appendChild(v);
      w.appendChild(exEinde(x, L(m("Je begreep het allebei.", "You got both right.", "Du hast beides verstanden.", "Tu as tout compris.")), x.goed + " " + T("van") + " 2 " + L(m("goed", "correct", "richtig", "justes")) + ". " + L(m("Kijk met de vertaling erbij waar het antwoord staat.", "Use the translation to find where the answer is.", "Schau mit der Übersetzung, wo die Antwort steht.", "Regarde avec la traduction où se trouve la réponse."))));
      return w;
    }
    w.appendChild(el("div", "oef-niv", L(m("Vraag", "Question", "Frage", "Question")) + " " + (x.nr + 1) + " " + T("van") + " 2"));
    w.appendChild(el("div", "card big lees-vraag", L(q.q)));
    if (!x.opts) x.opts = OEFEN.schud([0, 1, 2]);
    var l = el("div", "quiz-list"), af = x.keuze !== null;
    x.opts.forEach(function (k) {
      var b = btn(L(q.o[k]), af && k === 0 ? "primary" : "", function () { if (x.keuze !== null) return; x.keuze = k; if (!k) x.goed++; mascotte(!k); dagPunt(); render(); });
      b.disabled = af; b.setAttribute("data-goed", k === 0 ? "1" : "0"); l.appendChild(b);
    });
    w.appendChild(l);
    if (af) {
      w.appendChild(el("div", x.keuze === 0 ? "ok" : "bad", x.keuze === 0 ? T("Goed!") : L(m("Niet helemaal.", "Not quite.", "Nicht ganz.", "Pas tout à fait."))));
      w.appendChild(btn(L(m("Volgende", "Next", "Weiter", "Suivant")) + " →", "primary ex-volgende", function () { x.nr++; x.keuze = null; x.opts = null; if (x.nr === 2) exZet("lezen", x.id, x.goed); render(); }));
    }
    return w;
  }
  // ---- Mijn taaloverzicht: wat aantoonbaar lukte, om zelf te bewaren of te delen (pdf, op je toestel gemaakt) ----
  function ovDatum(d) { try { return new Date(d + "T12:00:00").toLocaleDateString(lang, { day: "numeric", month: "long", year: "numeric" }); } catch (e) { return d; } }
  function ovTaal() { try { var t = new Intl.DisplayNames([lang], { type: "language" }).of(opdDoel()); return t.charAt(0).toUpperCase() + t.slice(1); } catch (e) { return opdDoel().toUpperCase(); } }
  // Eén lijst met regels, voor het scherm en voor de pdf: k = kop, o = onderwerp, r = regel, n = kleine tekst
  function ovRegels() {
    var k = kanStand(), uit = [], tel = { g: 0, b: 0, c: 0, l: 0, w: 0 }, naam = String(store.get("ovNaam", "") || "").trim(), per = [];
    OEFEN.SCENES.forEach(function (sc) {
      var r = [];
      doelenVan(sc.id).forEach(function (x) {
        var s = doelStand(sc.id, x); if (s.n < 2) return;
        var ds = x.b.map(function (ref) { return k[sc.id + "/" + ref]; }).filter(function (y) { return y && (s.n === 3 ? y.b : y.d); }).map(function (y) { return s.n === 3 ? y.b : y.d; }).sort();
        var t = L(x.t); t = t.charAt(0).toUpperCase() + t.slice(1); tel.g++; if (s.n === 3) tel.b++;
        r.push(["r", t + " (" + (s.n === 3 ? L(m("na een week nog steeds gelukt", "still worked a week later", "klappt auch nach einer Woche", "toujours réussi une semaine après")) : L(m("zelf gezegd zonder hulp", "said it without help", "ohne Hilfe selbst gesagt", "dit sans aide"))) + ", " + ovDatum(ds[0]) + (s.op ? "; " + L(m("tijd om op te frissen", "time to refresh", "Zeit zum Auffrischen", "à rafraîchir")) : "") + ")"]);
      });
      var g = gesprekGehaald(sc.id); if (g) { tel.c++; r.push(["r", L(m("Oefengesprek gehaald op niveau", "Passed the practice conversation at level", "Übungsgespräch geschafft auf Niveau", "Conversation d'entraînement réussie au niveau")) + " " + g + " " + T("van") + " " + OEFEN.aantal(sc.id)]); }
      if (exKlaar("lezen", sc.id)) { tel.l++; r.push(["r", L(m("Een echte tekst begrepen", "Understood a real-life text", "Einen echten Text verstanden", "Compris un texte réel"))]); }
      if (exKlaar("wending", sc.id)) { tel.w++; r.push(["r", L(m("Gereageerd op een onverwachte wending", "Responded to an unexpected twist", "Auf eine unerwartete Wendung reagiert", "Réagi à un imprévu"))]); }
      if (r.length) per.push([["o", L(sc.naam)]].concat(r));
    });
    uit.push(["k", L(m("Mijn taaloverzicht", "My language overview", "Meine Sprachübersicht", "Mon bilan de langue"))]);
    if (naam) uit.push(["r", L(m("Naam", "Name", "Name", "Nom")) + ": " + naam]);
    uit.push(["r", L(m("Taal", "Language", "Sprache", "Langue")) + ": " + ovTaal()]);
    uit.push(["r", L(m("Datum", "Date", "Datum", "Date")) + ": " + ovDatum(vandaagDag())]);
    uit.push(["r", tel.g + " " + T("van") + " " + OEFEN.SCENES.reduce(function (n, s) { return n + doelenVan(s.id).length; }, 0) + " " + L(m("doelen gelukt", "goals reached", "Ziele geschafft", "objectifs atteints")) + ", " + L(m("waarvan na een week nog steeds", "of which still working a week later", "davon auch nach einer Woche", "dont toujours une semaine après")) + ": " + tel.b]);
    per.forEach(function (x) { uit = uit.concat(x); });
    uit.push(["n", L(m("De doelen passen bij ERK-niveau A1 tot A2. Dat is een inschatting van de makers van de app.", "The goals match CEFR level A1 to A2. This is an estimate by the makers of the app.", "Die Ziele passen zum GER-Niveau A1 bis A2. Das ist eine Einschätzung der App-Macher.", "Les objectifs correspondent au niveau A1 à A2 du CECR. C'est une estimation des créateurs de l'application."))]);
    uit.push(["n", L(m("Eigen oefenresultaat, automatisch beoordeeld door de app. Geen officieel examen of diploma.", "Own practice results, checked automatically by the app. Not an official exam or diploma.", "Eigene Übungsergebnisse, automatisch von der App geprüft. Keine offizielle Prüfung und kein Diplom.", "Résultats d'entraînement personnels, évalués automatiquement par l'application. Ni examen officiel ni diplôme."))]);
    uit.push(["n", "SpeechPartner"]);
    return { r: uit, leeg: !per.length };
  }
  function ovView() {
    var w = el("div", "leerpad ov"), o = ovRegels();
    w.appendChild(el("div", "terug-rij")).appendChild(btn("← " + L(m("Leren", "Learn", "Lernen", "Apprendre")), "small terug-ov", function () { S.ov = null; render(); window.scrollTo(0, 0); }));
    w.appendChild(el("h2", "", "📄 " + o.r[0][1]));
    w.appendChild(el("div", "note", L(m("Hier staat alleen wat je zelf zonder hulp zei of haalde. Jij bepaalt of je het deelt; de app stuurt niets op.", "This only shows what you said yourself without help or passed. You decide whether to share it; the app sends nothing.", "Hier steht nur, was du ohne Hilfe selbst gesagt oder geschafft hast. Du entscheidest, ob du es teilst; die App verschickt nichts.", "Seul ce que tu as dit sans aide ou réussi figure ici. C'est toi qui décides de le partager ; l'application n'envoie rien."))));
    if (o.leeg) { w.appendChild(el("div", "card ov-leeg", L(m("Nog niets om te laten zien. Doe bij een onderwerp de stap Zeg het zelf.", "Nothing to show yet. Do the step Say it yourself in a topic.", "Noch nichts zu zeigen. Mach bei einem Thema den Schritt Sag es selbst.", "Rien à montrer pour l'instant. Fais l'étape Dis-le toi-même dans un thème.")))); return w; }
    var nk = el("div", "card"), lb = el("label", "ov-naam", L(m("Naam op het overzicht (mag leeg blijven)", "Name on the overview (may be left empty)", "Name auf der Übersicht (darf leer bleiben)", "Nom sur le bilan (facultatif)"))), inp = el("input"); inp.type = "text"; inp.autocomplete = "off"; inp.maxLength = 60; inp.value = store.get("ovNaam", "") || "";
    inp.addEventListener("input", function () { store.set("ovNaam", inp.value); }); inp.addEventListener("change", function () { render(); });
    lb.appendChild(inp); nk.appendChild(lb);
    nk.appendChild(btn("📄 " + L(m("Bewaar of deel als pdf", "Save or share as PDF", "Als PDF speichern oder teilen", "Enregistrer ou partager en PDF")), "primary ov-pdf", function () { ovDeel(); }));
    if (pdfTekens(inp.value).replace(/[^?]/g, "").length > inp.value.replace(/[^?]/g, "").length) nk.appendChild(el("div", "note ov-letters", L(m("De pdf kent alleen Latijnse letters. Schrijf je naam zoals in je paspoort onderaan.", "The PDF only supports Latin letters. Write your name as in the bottom lines of your passport.", "Die PDF kennt nur lateinische Buchstaben. Schreib deinen Namen wie unten in deinem Pass.", "Le PDF ne connaît que les lettres latines. Écris ton nom comme en bas de ton passeport."))));
    if (S.ovFout) nk.appendChild(el("div", "bad", S.ovFout));
    w.appendChild(nk);
    var c = el("div", "card ov-blad");
    o.r.slice(1).forEach(function (x) { c.appendChild(el("div", "ov-" + x[0], x[1])); });
    w.appendChild(c);
    return w;
  }
  // Tekens die de pdf kent; andere Latijnse letters zonder hun streepje of haakje, de rest wordt een vraagteken
  var PDF_ANDERS = { "Ł": "L", "ł": "l", "Đ": "D", "đ": "d", "ı": "i", "İ": "I", "Ħ": "H", "ħ": "h", "ʼ": "'", "−": "-" };
  function pdfTekens(t) { return String(t).replace(/[\u202f\u2009]/g, "\u00a0").split("").map(function (c) { var n = c.charCodeAt(0), a; if (n < 32) return " "; if (n < 127 || (n >= 160 && n < 256) || "€‚„…‘’“”•–—™œŒŠšŽžŸ".indexOf(c) >= 0) return c; if (PDF_ANDERS[c]) return PDF_ANDERS[c]; a = c.normalize ? c.normalize("NFD")[0] : c; return /[A-Za-z]/.test(a) ? a : "?"; }).join(""); }
  // Kleine pdf-schrijver (A4, Helvetica, West-Europese tekens), zodat bewaren zonder internet en zonder extra bibliotheek werkt
  function pdfMaak(regels, titel) {
    var EXTRA_T = { "€": 128, "‚": 130, "„": 132, "…": 133, "‘": 145, "’": 146, "“": 147, "”": 148, "•": 149, "–": 150, "—": 151, "™": 153, "œ": 156, "Œ": 140, "Š": 138, "š": 154, "Ž": 142, "ž": 158, "Ÿ": 159 };
    function tekens(t) { return pdfTekens(t).split("").map(function (c) { return EXTRA_T[c] ? String.fromCharCode(EXTRA_T[c]) : c; }).join(""); }
    function esc(t) { return tekens(t).replace(/([\\()])/g, "\\$1"); }
    var ctx = document.createElement("canvas").getContext("2d"), ST = { k: [20, true, 0, 10], o: [12.5, true, 12, 3], r: [11, false, 0, 3], n: [9, false, 6, 2] };
    var pag = [[]], y = 842 - 56, L0 = 56, B = 595 - 2 * 56;
    function zet(t, m_, vet) { if (y - m_ < 56) { pag.push([]); y = 842 - 56; } y -= m_ * 1.25; pag[pag.length - 1].push("BT /F" + (vet ? 2 : 1) + " " + m_ + " Tf " + L0 + " " + y.toFixed(1) + " Td (" + esc(t) + ") Tj ET"); }
    regels.forEach(function (r, i) {
      var s = ST[r[0]], nu = "";
      if (r[0] === "n" && regels[i - 1][0] !== "n") y -= 10;
      if (r[0] === "o" && y < 56 + 60) { pag.push([]); y = 842 - 56; }   // onderwerp niet los onderaan
      y -= s[2]; ctx.font = (s[1] ? "bold " : "") + s[0] + "px Helvetica, Arial, sans-serif";
      r[1].split(/\s+/).forEach(function (wd) { var p = nu ? nu + " " + wd : wd; if (nu && ctx.measureText(p).width > B * 0.96) { zet(nu, s[0], s[1]); nu = wd; } else nu = p; });
      if (nu) zet(nu, s[0], s[1]);
      y -= s[3];
    });
    var obj = ["<< /Type /Catalog /Pages 2 0 R >>", "", "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>", "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>", "<< /Title (" + esc(titel) + ") /Producer (SpeechPartner) >>"], kids = [];
    pag.forEach(function (p) {
      var s = p.join("\n"); obj.push("<< /Length " + s.length + " >>\nstream\n" + s + "\nendstream");
      obj.push("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents " + obj.length + " 0 R >>"); kids.push(obj.length + " 0 R");
    });
    obj[1] = "<< /Type /Pages /Kids [" + kids.join(" ") + "] /Count " + kids.length + " >>";
    var u = "%PDF-1.4\n", pos = [];
    obj.forEach(function (o, i) { pos.push(u.length); u += (i + 1) + " 0 obj\n" + o + "\nendobj\n"; });
    var x = u.length; u += "xref\n0 " + (obj.length + 1) + "\n0000000000 65535 f \n" + pos.map(function (p) { return ("0000000000" + p).slice(-10) + " 00000 n \n"; }).join("") + "trailer\n<< /Size " + (obj.length + 1) + " /Root 1 0 R /Info 5 0 R >>\nstartxref\n" + x + "\n%%EOF";
    var by = new Uint8Array(u.length); for (var i = 0; i < u.length; i++) by[i] = u.charCodeAt(i) & 255;
    return by;
  }
  function ovDeel() {
    S.ovFout = "";
    try {
      var o = ovRegels(), by = pdfMaak(o.r, o.r[0][1]), naam = "SpeechPartner-" + opdDoel() + "-" + vandaagDag() + ".pdf", f = null;
      try { f = new File([by], naam, { type: "application/pdf" }); } catch (e) {}
      if (f && navigator.canShare && navigator.canShare({ files: [f] }) && /iphone|ipad|ipod|android/i.test(navigator.userAgent)) { navigator.share({ files: [f], title: o.r[0][1] }).catch(function (e) { if (e && e.name !== "AbortError") ovBewaar(by, naam); }); return; }
      ovBewaar(by, naam);
    } catch (e) { S.ovFout = L(m("De pdf maken lukte niet. Maak een schermafdruk of probeer het opnieuw.", "The PDF couldn't be made. Take a screenshot or try again.", "Die PDF konnte nicht erstellt werden. Mach einen Screenshot oder versuch es noch einmal.", "Impossible de créer le PDF. Fais une capture d'écran ou réessaie.")); render(); }
  }
  function ovBewaar(by, naam) { var a = document.createElement("a"), u = URL.createObjectURL(new Blob([by], { type: "application/pdf" })); a.href = u; a.download = naam; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 60000); }
