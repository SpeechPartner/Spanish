  // ---- Klaar betekent gekund: per opdracht het beste resultaat [goed, vragen]; hoogstens één fout per stap ----
  var OPD_VRAAG = ["woordinvul", "betekenis", "antwoord1", "antwoord2", "foutzoek1", "antwoord3", "foutzoek2", "verbeter", "volgorde", "zelf"];
  function genoeg(g, n) { return n - g <= (n > 2 ? 1 : 0); }
  // Schrijf een resultaat weg (soort leeg = alleen beginnen met bijhouden). r.o = hoe ver je was vóór het bijhouden: dat blijft gedaan
  function opdSchrijf(id, v, soort, g, n) {
    var a = Object.assign({}, opdStore()), rec = Object.assign({ stap: 0, klaar: false }, a[id] || {}, { v: 3 }), r = rec;
    if (v > 1) { rec.n = Object.assign({}, rec.n || {}); r = rec.n[v] = Object.assign({ stap: 0, klaar: false }, rec.n[v] || {}); }
    if (!r.s) { r.o = r.klaar ? OPD_STAPPEN.length : r.stap || 0; r.s = {}; } else r.s = Object.assign({}, r.s);
    if (soort) {
      var oud = r.s[soort];
      if (!oud ? OPD_STAPPEN.indexOf(soort) >= r.o : !genoeg(oud[0], oud[1]) || (n && !oud[1])) r.s[soort] = [g, n];
    }
    a[id] = rec; store.set("opdr", a);
  }
  // Antwoord op een vraag in een opdracht: telt mee; na de laatste vraag van de ronde wordt het bewaard
  function opdUitslag(goed) {
    var o = S.opd, soort = OPD_STAPPEN[o.stap], rt = o.rt || 1;
    if (!o.r || o.r.st !== soort || o.r.n >= rt) o.r = { st: soort, g: 0, n: 0 };
    o.r.n++; if (goed) o.r.g++;
    if (o.r.n >= rt) opdSchrijf(o.scene, opdNiv(), soort, o.r.g, o.r.n);
  }
  function lpDelen(st) { return OPD_STAPPEN.slice(OPD_STAPPEN.indexOf(st.van), st.tot ? OPD_STAPPEN.indexOf(st.tot) : OPD_STAPPEN.length).filter(function (x) { return OPD_VRAAG.indexOf(x) >= 0; }); }
  // Stand van een stap: "" (nog niet gedaan), "nog" (gedaan, nog oefenen) of "klaar" (gekund)
  function lpStand(id, st, v) {
    var so = OEFEN.stand(oefStore(), id), uit = { st: "", g: 0, n: 0 };
    for (var x = v + (st.gesprek ? 0 : 1); x <= so.max; x++) if (so["n" + x] && so["n" + x].gehaald) { uit.st = "klaar"; return uit; }
    if (st.gesprek) return uit;
    var r = opdVan(id, v);
    if (!r.s) { if (r.klaar || (st.tot && (r.stap || 0) >= OPD_STAPPEN.indexOf(st.tot))) uit.st = "klaar"; return uit; }
    var af = lpDelen(st).every(function (d) {
      var y = r.s[d] || (OPD_STAPPEN.indexOf(d) < (r.o || 0) ? [0, 0] : null);
      if (y) { uit.g += y[0]; uit.n += y[1]; }
      return !!y;
    });
    if (af) uit.st = genoeg(uit.g, uit.n) ? "klaar" : "nog";
    return uit;
  }
  function lpKlaar(id, st, v) { return lpStand(id, st, v).st === "klaar"; }
  function lpVanTekst(s) { return s.g + " " + T("van") + " " + s.n + " " + L(m("goed", "correct", "richtig", "justes")); }
  function lpNogTekst(s) { return "↻ " + L(m("Nog oefenen", "Keep practising", "Noch üben", "À retravailler")) + (s.n ? " · " + lpVanTekst(s) : ""); }
  function opdStappenLp() { return LP_STAPPEN.filter(function (st) { return !st.gesprek; }); }
  function opdVerder() {
    dagPunt();
    var o = S.opd, v = opdNiv(), soort = OPD_STAPPEN[o.stap], volgende = o.stap + 1, einde = volgende >= OPD_STAPPEN.length;
    if (OPD_VRAAG.indexOf(soort) >= 0 && !(opdVan(o.scene, v).s || {})[soort]) opdSchrijf(o.scene, v, soort, 0, 0);   // hier was geen vraag
    else opdSchrijf(o.scene, v);
    opdBewaar(o.scene, volgende, false);
    var deel = opdStappenLp().filter(function (st) { return (st.tot ? OPD_STAPPEN.indexOf(st.tot) : OPD_STAPPEN.length) === volgende; })[0];
    o.meld = deel || null; o.r = null;
    if (opdStappenLp().every(function (st) { return lpKlaar(o.scene, st, v); })) opdBewaar(o.scene, volgende, true);
    if (einde) { o.klaar = true; render(); return; }
    o.stap = volgende; o.n = 0; opdNieuw();
  }
  function opdNogEens() { S.opd.n++; S.opd.r = null; opdNieuw(); }
  function opdKeuzeKnoppen() {
    var o = S.opd, r = el("div", "row opd-knoppen");
    if (o.r && o.r.st === OPD_STAPPEN[o.stap] && o.r.n < (o.rt || 1)) {
      r.appendChild(btn(L(m("Volgende", "Next", "Weiter", "Suivant")) + " →", "primary opd-volgende", function () { o.n++; dagPunt(); opdNieuw(); }));
      return r;
    }
    r.appendChild(btn(T("Nog eens"), "", opdNogEens));
    r.appendChild(btn(T("Begrepen, verder →"), "primary", opdVerder));
    return r;
  }
  // Na een stap: gekund, of nog oefenen (doorgaan mag altijd)
  function opdMeld(sc, st) {
    var s = lpStand(sc.id, st, opdNiv()), k = el("div", "card opd-meld " + s.st), t = st.icoon + " " + L(st.naam) + ": ";
    k.setAttribute("data-stap", st.id);
    if (s.st === "klaar") k.appendChild(el("div", "ok", t + "✓" + (s.n ? " " + lpVanTekst(s) : "")));
    else {
      k.appendChild(el("div", "", t + (s.st ? lpNogTekst(s) : L(m("nog niet gedaan", "not done yet", "noch nicht gemacht", "pas encore fait")))));
      k.appendChild(btn(s.st ? T("Nog eens") : L(m("Start", "Start", "Start", "Commencer")) + " →", "small opd-herkans", function () { opdStart(sc.id, OPD_STAPPEN.indexOf(st.van), opdNiv()); window.scrollTo(0, 0); }));
    }
    return k;
  }
  // ---- Zeg het zelf: betekenis zien, de zin inspreken of typen, vergelijken; hulp in drie treden ----
  function zelfScore(doel, t, wie) {
    var naam = oefWoordenVan(wie || ""), r = WOORDSCORE.vergelijk(doel, t, opdDoel()), p = 0, n = 0;
    // je naam hoeft de herkenning niet te kennen: die telt niet mee (behalve als het antwoord alleen je naam is)
    var rest = r.woorden.filter(function (x) { return naam.indexOf(oefWoordenVan(x.w)[0]) < 0; }), tel = rest.length ? rest : r.woorden;
    tel.forEach(function (x) { n++; p += x.s === "goed" ? 1 : x.s === "bijna" ? 0.5 : 0; });
    if (rest.length) r.woorden.forEach(function (x) { if (rest.indexOf(x) < 0) x.s = "goed"; });
    r.score = n ? Math.round(100 * p / n) : 0;
    return r;
  }
  function zelfHint(x) {
    var ws = x.doel.split(/\s+/), naam = oefWoordenVan(x.wie || ""), kern = WOORDSCORE.vergelijk(x.doel, "", opdDoel()).woorden.map(function (y) { return y.w; }).filter(function (y) { return naam.indexOf(oefWoordenVan(y)[0]) < 0; }).sort(function (a, b) { return b.length - a.length; })[0];
    var fs = x.soort && x.soort !== "mis" && OEFEN.FOUTSOORT[x.soort];
    return (fs ? L(m("Let op", "Watch out", "Achtung", "Attention")) + ": " + L(fs) + " · " : "") + ws.length + " " + L(m("woorden", "words", "Wörter", "mots")) + (kern && ws.length > 2 ? " · 🔑 " + kern : "");
  }
  function zelfBegin(doel) {
    var ws = doel.split(/\s+/);
    return ws.map(function (x, i) { return i < Math.ceil(ws.length / 3) ? x : x.replace(/[\p{L}\p{N}]/gu, function (c, p) { return p === 0 || !/[\p{L}\p{N}]/u.test(x.slice(0, p)) ? c : "·"; }); }).join(" ");
  }
  // Inspreken of typen; geeft de onderdelen terug (eerst de knoppen, dan het typveld)
  function zegInvoer(z, klaar, knop, typTekst) {
    var boven = el("div"), r = el("div", "chips");
    if (S.listening) r.appendChild(btn("⏹ " + L(m("Stop", "Stop", "Stopp", "Arrêter")), "primary zelf-stop", function () { stopMic(); }));
    else r.appendChild(btn("🎤 " + L(m("Zeg het", "Say it", "Sag es", "Dis-le")), "primary zelf-mic", function () {
      if (heeftSpraakmodelNodig() && !store.get("whModel", null)) { S.whAsk = true; render(); return; }
      S.note = ""; startMic({ onText: function (t) { z.hoor = ((z.hoor || "") + " " + t).trim(); }, blijf: function () { if (z.hoor) { var t = z.hoor; z.hoor = ""; klaar(t); } else render(); } }); render();
    }));
    if (knop) r.appendChild(knop);
    boven.appendChild(r);
    if (S.whAsk) boven.appendChild(whConsentCard());
    if (S.note) boven.appendChild(el("div", "note", S.note));
    var f = el("form", "zelf-vorm"), inp = el("input"); inp.type = "text"; inp.autocomplete = "off"; inp.setAttribute("autocapitalize", "off"); inp.spellcheck = false;
    inp.placeholder = L(m("Of typ je zin", "Or type your sentence", "Oder tippe deinen Satz", "Ou écris ta phrase")); inp.setAttribute("aria-label", inp.placeholder); inp.value = z.typ || "";
    inp.addEventListener("input", function () { z.typ = inp.value; });
    f.appendChild(inp); var kb = btn(typTekst || L(m("Vergelijk", "Compare", "Vergleichen", "Comparer")), "zelf-klaar"); kb.type = "submit"; f.appendChild(kb);
    f.addEventListener("submit", function (e) { e.preventDefault(); klaar(inp.value); });
    return [boven, f];
  }
  // x = { doel, kort, wie, soort }; z = stand van deze beurt; na(res) krijgt "goed", "hulp" of "fout" (ook als je zelf zegt dat het goed was)
  function zelfOefening(z, x, na) {
    var w = el("div", "zelf-oef"), tip = z.tip || 0;
    if (z.t === null) {
      var inv = zegInvoer(z, function (t) {
        t = String(t || "").trim(); if (!t || z.t !== null) return;
        z.t = t; z.score = zelfScore(x.doel, t, x.wie);
        z.kort = !!x.kort && z.score.score < 85 && zelfScore(x.kort, t, x.wie).score >= 85;
        z.goed = z.score.score >= 85 || z.kort; dagPunt(); mascotte(z.goed);
        if (!z.res) { z.res = !z.goed || tip > 2 ? "fout" : tip ? "hulp" : "goed"; na(z.res); }   // de eerste poging telt
        render();
      }, tip < 3 ? btn("💡 " + (tip === 0 ? L(m("Hulp", "Hint", "Hilfe", "Aide")) : tip === 1 ? L(m("Meer hulp", "More help", "Mehr Hilfe", "Plus d'aide")) : L(m("Toon de zin", "Show the sentence", "Satz zeigen", "Voir la phrase"))), "small zelf-tip", function () { z.tip = tip + 1; render(); }) : null);
      w.appendChild(inv[0]);
      if (tip) w.appendChild(el("div", "nl zelf-hint", zelfHint(x)));
      if (tip === 2) w.appendChild(el("div", "es zelf-begin", zelfBegin(x.doel)));
      if (tip > 2) { var tr = el("div", "line-row"); tr.appendChild(el("div", "txt es zelf-heel", x.doel)); tr.appendChild(speakBtn(x.doel)); w.appendChild(tr); }
      w.appendChild(inv[1]);
      return w;
    }
    var c = el("div", "card"), goed = z.goed, rr = el("div", "line-row"), tx = el("div", "txt");
    c.appendChild(el("div", goed || z.zelfGoed ? "ok" : "bad", z.kort ? L(m("Goed! Kort mag hier.", "Good! Short is fine here.", "Gut! Kurz ist hier in Ordnung.", "Bien ! Une réponse courte convient ici.")) : goed || z.zelfGoed ? T("Goed!") : z.score.score >= 60 ? L(m("Bijna. Kijk naar de gekleurde woorden.", "Almost. Look at the coloured words.", "Fast. Schau auf die farbigen Wörter.", "Presque. Regarde les mots en couleur.")) : L(m("Nog niet. Vergelijk met het voorbeeld en zeg het nog eens.", "Not yet. Compare with the example and say it again.", "Noch nicht. Vergleiche mit dem Beispiel und sag es noch einmal.", "Pas encore. Compare avec l'exemple et redis-le."))));
    c.appendChild(el("div", "nl", L(m("Jij", "You", "Du", "Toi")) + ": " + z.t));
    tx.appendChild(el("div", "nl", L(m("Voorbeeld", "Example", "Beispiel", "Exemple")) + ":")); tx.appendChild(prWoordKleuren(z.score.woorden)); tx.appendChild(el("div", "es zelf-doel", x.doel));
    rr.appendChild(tx); rr.appendChild(speakBtn(x.doel)); c.appendChild(rr);
    var k = el("div", "chips");
    if (!goed && !z.zelfGoed) {
      c.appendChild(el("div", "note", L(m("Zei je het met andere woorden, of verstond de app je verkeerd? Dan mag je zelf zeggen dat het goed was.", "Did you use other words, or did the app mishear you? Then you can say yourself that it was right.", "Hast du es anders gesagt oder hat die App dich falsch verstanden? Dann darfst du selbst sagen, dass es richtig war.", "Tu l'as dit autrement, ou l'application t'a mal compris ? Tu peux alors dire toi-même que c'était juste."))));
      if (z.res === "fout" && tip < 3 && !z.over) k.appendChild(btn(L(m("Ik zei het goed", "I said it right", "Ich habe es richtig gesagt", "Je l'ai bien dit")) + " ✓", "small zelf-welgoed", function () { z.zelfGoed = true; z.res = "hulp"; na("hulp", true); render(); }));
    }
    k.appendChild(btn(L(m("Probeer opnieuw", "Try again", "Noch einmal versuchen", "Réessayer")), "small zelf-opnieuw", function () { z.t = null; z.typ = ""; z.over = true; z.zelfGoed = false; render(); }));
    c.appendChild(k);
    if (z.res !== "goed") c.appendChild(el("div", "nl zelf-terug", "🔁 " + L(m("Deze zin komt snel terug bij Vandaag.", "This sentence will be back in Today soon.", "Dieser Satz kommt bald bei Heute zurück.", "Cette phrase revient bientôt dans Aujourd'hui."))));
    w.appendChild(c);
    return w;
  }
  function opdZelf(sc) {
    var o = S.opd, w = el("div", "zelf"), l = zelfZinnen(sc), z = o.zelf || (o.zelf = { nr: 0, t: null, tip: 0 });
    if (!l.length) { w.appendChild(opdKeuzeKnoppen()); return w; }
    var b = l[(o.o + o.n * ZELF_N + z.nr) % l.length], g = opdGoed(b), totaal = o.rt = Math.min(ZELF_N, l.length), ik = o.ik || {}, kort = b.opts.filter(function (y) { return y.ok; })[0], echt = b.opts.filter(function (y) { return y.echt; })[0];
    var x = { doel: opdNaam(g.es), kort: kort ? opdNaam(kort.es) : "", wie: (ik.voor || "") + " " + (ik.achter || ""), soort: echt ? echt.echt.soort : "" };
    w.appendChild(el("div", "oef-niv", L(m("Zin", "Sentence", "Satz", "Phrase")) + " " + (z.nr + 1) + " " + T("van") + " " + totaal));
    w.appendChild(opdPartner(sc, b, true));
    var k = el("div", "card big");
    k.appendChild(el("div", "note", L(m("Zeg of typ dit zelf:", "Say or type this yourself:", "Sag oder tippe das selbst:", "Dis ou écris ceci toi-même :"))));
    k.appendChild(el("div", "big-nl", opdNaamL(g.gl)));
    w.appendChild(k);
    w.appendChild(zelfOefening(z, x, function (res, over) {
      if (over) { o.r.g++; if (o.r.n >= totaal) opdSchrijf(o.scene, opdNiv(), "zelf", o.r.g, o.r.n); }
      else opdUitslag(res !== "fout");
      zinErbij(g.es, x, g.gl, b.p, ik, res);
    }));
    if (z.t === null) return w;
    if (z.nr + 1 < totaal) w.appendChild(btn(L(m("Volgende zin", "Next sentence", "Nächster Satz", "Phrase suivante")) + " →", "primary zelf-volgende", function () { o.zelf = { nr: z.nr + 1, t: null, tip: 0 }; render(); }));
    else w.appendChild(opdKeuzeKnoppen());
    return w;
  }
  // ---- Zinnen uit Zeg het zelf komen vanzelf terug: na 1, 2, 4, 8 en 16 dagen, hoogstens acht per dag ----
  var ZH_DAG = 8;
  function zinnenLijst() { var l = store.get("zelfZinnen", []); return Array.isArray(l) ? l : []; }
  function zhGedaan() { var d = store.get("zelfDag", null); return d && d.d === vandaagDag() ? d.n : 0; }
  function zinErbij(id, x, gl, p, ik, res) {
    var l = zinnenLijst(), r = l.filter(function (y) { return y.id === id; })[0], g2 = {};
    if (r) { if (res === "fout") { r.box = 1; r.due = dagOver(HERHAAL_DAGEN[1]); store.set("zelfZinnen", l); } return; }
    Object.keys(gl || {}).forEach(function (t) { g2[t] = oefNaamIk(ik, gl[t]); });
    l.push({ id: id, es: x.doel, k: x.kort, wie: x.wie, s: x.soort, gl: g2, p: oefNaamIk(ik, p), box: 1, due: dagOver(HERHAAL_DAGEN[1]) });
    store.set("zelfZinnen", l.slice(-400));
  }
  // Goed: een stap verder. Met hulp goed: nog eens met dezelfde tussentijd. Fout: opnieuw vanaf morgen.
  function zinAntwoord(id, box, res) {
    store.set("zelfZinnen", zinnenLijst().filter(function (y) {
      if (y.id !== id) return true;
      y.box = res === "goed" ? box + 1 : res === "hulp" ? box : 1;
      if (y.box >= HERHAAL_DAGEN.length) return false;
      y.due = dagOver(HERHAAL_DAGEN[y.box]); return true;
    }));
  }
  function zinnenNu() {
    var v = vandaagDag();
    return zinnenLijst().filter(function (y) { return y.due <= v && !isBewaard(y.es); }).sort(function (a, b) { return a.due < b.due ? -1 : a.due > b.due ? 1 : 0; }).slice(0, Math.max(0, ZH_DAG - zhGedaan()));
  }
  function zinnenKaart() {
    if (!zinnenLijst().length && !S.zh) return null;
    var c = el("div", "card zeg-weer zelf"), l = zinnenNu(), h = S.zh;
    c.appendChild(el("div", "sec-title", "🎤 " + L(m("Lukt het nog?", "Can you still do it?", "Klappt es noch?", "Tu sais encore ?")) + (l.length ? " (" + l.length + ")" : "")));
    if (!h && l.length) h = S.zh = { r: l[0], z: { t: null, tip: 0 } };
    if (!h) { c.appendChild(el("div", "note", L(m("Klaar voor vandaag. Zinnen uit Zeg het zelf komen hier vanzelf terug.", "Done for today. Sentences from Say it yourself come back here on their own.", "Fertig für heute. Sätze aus Sag es selbst kommen hier von allein zurück.", "Terminé pour aujourd'hui. Les phrases de Dis-le toi-même reviennent ici toutes seules.")))); return c; }
    c.appendChild(opdRegel("partner", h.r.p, null, true));
    c.appendChild(el("div", "note", L(m("Zeg of typ dit zelf:", "Say or type this yourself:", "Sag oder tippe das selbst:", "Dis ou écris ceci toi-même :"))));
    c.appendChild(el("div", "big-nl", L(h.r.gl)));
    c.appendChild(zelfOefening(h.z, { doel: h.r.es, kort: h.r.k, wie: h.r.wie, soort: h.r.s }, function (res, over) {
      zinAntwoord(h.r.id, h.r.box, res); if (!over) store.set("zelfDag", { d: vandaagDag(), n: zhGedaan() + 1 });
    }));
    if (h.z.t !== null) c.appendChild(btn(L(m("Volgende", "Next", "Weiter", "Suivant")) + " →", "primary zh-volgende", function () { S.zh = null; render(); }));
    return c;
  }
