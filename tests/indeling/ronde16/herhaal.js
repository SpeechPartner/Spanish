  // ---- Herhalen (ronde 16): woorden en zinnen uit je eigen voortgang, na 1, 2, 4, 8 en 16 dagen opnieuw ----
  // Alleen nagekeken inhoud van de app: wat je bij Leren gehad hebt, plus zinnen uit de app die je met ☆ bewaarde.
  // Automatisch vertaalde of zelf getypte zinnen blijven bij Mijn woorden en zinnen staan, maar komen hier niet.
  // Opslag "herhaal": { i: { tekst: { b: vakje, d: dag } }, dag, n: gedaan vandaag, nw: nieuw vandaag }
  var HERHAAL_DAGEN = [0, 1, 2, 4, 8, 16], HH_DAG = 10, HH_NIEUW = 5, HH_LANG = 12, hhBank = null;
  function hhKaal(t) { return String(t).toLowerCase().replace(/[¿¡?!.,;:…"“”«»]/g, " ").replace(/\s+/g, " ").trim(); }
  // Alle nagekeken zinnen en woorden van de app: tekst -> functie die de betekenis in je eigen taal geeft
  function hhNagekeken(tekst) {
    if (!hhBank) {
      hhBank = {};
      var d = opdDoel(), T5 = ["es", "nl", "en", "de", "fr"], zet = function (t, f) { var k = t && hhKaal(t); if (k && !Object.prototype.hasOwnProperty.call(hhBank, k)) hhBank[k] = f; };
      var taal = function (o) { return o && typeof o === "object" && typeof o.nl === "string" && typeof o.en === "string"; };
      var loop = function (o, diep) {
        if (!o || typeof o !== "object" || diep > 8) return;
        if (typeof o.es === "string" && taal(o.m)) zet(o.es, function () { return L(o.m); });
        if (Array.isArray(o) && typeof o[0] === "string" && taal(o[1])) zet(o[0], function () { return L(o[1]); });
        Object.keys(o).forEach(function (k) { loop(o[k], diep + 1); });
      };
      [typeof PHRASES !== "undefined" && PHRASES, typeof OPENERS !== "undefined" && OPENERS, typeof OPENER_REPLY !== "undefined" && OPENER_REPLY, typeof HELP_OPTIONS !== "undefined" && HELP_OPTIONS, typeof STUCK !== "undefined" && STUCK, typeof PATTERNS !== "undefined" && PATTERNS,
        typeof TALK !== "undefined" && TALK, typeof RULES !== "undefined" && RULES, typeof LP_BASIS !== "undefined" && LP_BASIS].forEach(function (x) { loop(x, 0); });
      var rij = function (r) { zet(sitDoelTx(r), function () { return sitEigenTx(r); }); };
      if (typeof SITUATIES !== "undefined") SITUATIES.forEach(function (s) { (s.r || []).forEach(rij); Object.keys(s.v || {}).forEach(function (i) { s.v[i].forEach(function (v) { rij([""].concat(v)); }); }); });
      if (typeof WERKWOORDEN !== "undefined") WERKWOORDEN.forEach(function (w) { w.z.forEach(rij); });
      if (typeof GESPREKHULP !== "undefined" && GESPREKHULP.data) GESPREKHULP.data.forEach(function (x) { x.z.forEach(function (r) { if (typeof r[T5.indexOf(d)] === "string") zet(r[T5.indexOf(d)], function () { return r[T5.indexOf(lang)] || r[2]; }); }); });
      OEFEN.SCENES.forEach(function (sc) { Object.keys(sc.versies).forEach(function (v) { sc.versies[v].forEach(function (b) {
        if (b.p) zet(b.p, function () { return L(OEFEN.vertaling(b.p) || {}); });
        if (b.opts) { var g = opdGoed(b); if (g) zet(g.es, function () { return L(g.gl); }); }
      }); }); });
      if (typeof WOORDEN_VOORAF !== "undefined") Object.keys(WOORDEN_VOORAF).forEach(function (id) { Object.keys(WOORDEN_VOORAF[id]).forEach(function (v) { WOORDEN_VOORAF[id][v].forEach(function (w) { zet(w[d], function () { return L(w); }); }); }); });
      if (SB) for (var les = 0; les < SB.aantal; les++) SB.zinnen(les).forEach(function (z) { zet(z[d], function () { return L(z); }); });
    }
    var k = hhKaal(tekst);
    return Object.prototype.hasOwnProperty.call(hhBank, k) ? hhBank[k] : null;
  }
  // Mag een bewaarde zin bij Herhalen? Zinnen uit Zin bouwen krijgen bij het bewaren een merkje (bron "bouw")
  function hhGoedgekeurd(z) { return z.bron === "bouw" || !!hhNagekeken(z.es); }
  function hhStand() { var s = store.get("herhaal", null); s = s && typeof s === "object" ? s : {}; if (!s.i) s.i = {}; if (s.dag !== vandaagDag()) { s.dag = vandaagDag(); s.n = 0; s.nw = 0; } return s; }
  function hhNaam(t) { var G = OEFEN.GEBRUIKER; return [G.voor, G.achter].some(function (n) { return n && String(t).indexOf(n) >= 0; }); }   // zinnen met een voorbeeldnaam overslaan
  // Woorden en zinnen van één onderwerp op één niveau
  function hhWoorden(sc, v, wat) { return (wvLijst(sc.id, v) || []).map(function (w) { return { es: w[opdDoel()], eigen: L(w), wat: wat, id: sc.id, v: v }; }).filter(function (x) { return x.es && x.eigen; }); }
  function hhZinnen(sc, v) {
    return opdBeurten(sc, v).map(function (b) { var g = opdGoed(b); return { es: g.es, eigen: L(g.gl), p: b.p, wat: "zin", id: sc.id, v: v }; })
      .filter(function (x) { return x.eigen && x.es.split(/\s+/).length <= HH_LANG && !hhNaam(x.es) && !hhNaam(x.p); });
  }
  function hhBasis(sc) { return lpHeeftBasis(sc.id) ? LP_BASIS[sc.id].z.filter(function (z) { return !hhNaam(z[0]); }).map(function (z) { return { es: z[0], eigen: L(z[1]), wat: "basis", id: sc.id, v: 1 }; }) : []; }
  // Wat je al gehad hebt: het onderwerp waar je het laatst mee bezig was eerst, het hoogste niveau eerst, woorden en zinnen om en om
  function hhGehad() {
    var uit = [], laatst = store.get("lpLaatst", null), gezien = store.get("woordenGezien", {}) || {};
    OEFEN.SCENES.slice().sort(function (a, b) { return (b.id === laatst) - (a.id === laatst); }).forEach(function (sc) {
      for (var v = OEFEN.aantal(sc); v >= 1; v--) {
        var st = LP_STAPPEN.map(function (x) { return lpStand(sc.id, x, v).st; }), w = st[0] || (gezien[sc.id] && gezien[sc.id][v]) ? hhWoorden(sc, v, "woord") : [], z = st.slice(1).some(Boolean) ? hhZinnen(sc, v) : [];
        for (var i = 0; i < Math.max(w.length, z.length); i++) { if (w[i]) uit.push(w[i]); if (z[i]) uit.push(z[i]); }
      }
      if (lpBasisKlaar(sc.id)) uit = uit.concat(hhBasis(sc));
    });
    return uit;
  }
  // Nog weinig gehad: de woorden van de onderwerpen waar je nu aan toe bent, op je eigen niveau
  function hhVolgende(n, heb) {
    var uit = [], vlg = lpVolgende(), v = vlg ? vlg.v : nivStart(), ids = OEFEN.SCENES.map(function (x) { return x.id; });
    if (vlg) ids = [vlg.id].concat(ids.filter(function (x) { return x !== vlg.id; }));
    for (var i = 0; i < ids.length && uit.length < n; i++) {
      var sc = OEFEN.scene(ids[i]); if (v > OEFEN.aantal(sc)) continue;
      (nivKeuze() === 0 ? hhBasis(sc) : []).concat(hhWoorden(sc, v, "nieuw")).forEach(function (x) { if (uit.length < n && !heb[x.es]) { heb[x.es] = 1; x.nieuw = true; uit.push(x); } });
    }
    return uit;
  }
  // De lijst van vandaag: eerst wat terugkomt, dan je bewaarde zinnen uit de app, dan nieuw uit je voortgang
  function herhaalTeDoen() {
    var s = hhStand(), dag = vandaagDag(), rest = HH_DAG - (s.n || 0), heb = {}, terug = [], ster = [], nieuw = [], zelf = {};
    if (rest <= 0) return [];
    zinnenLijst().forEach(function (y) { zelf[y.id] = 1; });   // die komen al terug bij Lukt het nog?
    mijnZinnen().forEach(function (z) {
      var f = z.bron === "bouw" ? null : hhNagekeken(z.es); if (!f && z.bron !== "bouw") return;
      heb[z.es] = 1; if ((z.due || dag) > dag) return;
      var x = { es: z.es, eigen: (f && f()) || z.eigen, wat: "ster", ster: true, due: z.due || dag };
      if (z.box || z.keer) terug.push(x); else ster.push(x);
    });
    var gehad = hhGehad();
    gehad.forEach(function (x) {
      if (heb[x.es] || zelf[x.es]) return; heb[x.es] = 1;
      var r = s.i[x.es]; if (!r) nieuw.push(x); else if (r.d <= dag) { x.due = r.d; terug.push(x); }
    });
    // eerder als nieuw woord gezien, maar het onderwerp is nog niet begonnen
    var los = Object.keys(s.i).filter(function (es) { return !heb[es] && !zelf[es]; });
    los.forEach(function (es) { heb[es] = 1; var f = s.i[es].d <= dag && hhNagekeken(es); if (f) terug.push({ es: es, eigen: f(), wat: "", due: s.i[es].d }); });
    terug.sort(function (a, b) { return a.due < b.due ? -1 : a.due > b.due ? 1 : 0; });
    var ruimte = Math.max(0, HH_NIEUW - (s.nw || 0)); nieuw = nieuw.slice(0, ruimte);
    if (nieuw.length < ruimte) nieuw = nieuw.concat(hhVolgende(ruimte - nieuw.length, heb));
    return terug.concat(ster, nieuw).filter(function (x) { return x.eigen && x.eigen !== x.es; }).slice(0, rest);
  }
  // Wist je het: een stap verder. Nog niet: morgen weer.
  function herhaalAntwoord(x, wist) {
    var s = hhStand();
    if (x.ster) {
      var l = mijnZinnen();
      l.forEach(function (z) { if (z.es !== x.es) return; z.box = wist ? Math.min(HERHAAL_DAGEN.length - 1, (z.box || 0) + 1) : 0; z.keer = 1; z.due = dagOver(HERHAAL_DAGEN[z.box] || 1); });
      store.set("mijnZinnen", l);
    } else {
      var r = s.i[x.es]; if (!r) { r = s.i[x.es] = { b: 0 }; s.nw = (s.nw || 0) + 1; }
      r.b = wist ? Math.min(HERHAAL_DAGEN.length - 1, r.b + 1) : 0; r.d = dagOver(HERHAAL_DAGEN[r.b] || 1);
    }
    s.n = (s.n || 0) + 1; store.set("herhaal", s);
    dagPunt();
  }
  function hhHerkomst(x) {
    var sc = x.id && OEFEN.scene(x.id), naam = sc ? L(sc.naam) : "";
    if (x.ster) return "★ " + L(@BEWAARD@);
    if (!naam) return L(@EERDER@);
    return (x.nieuw ? "✨ " + L(@NIEUW@) + ": " : "🎓 ") + naam + " · " + L(@NIVEAU@) + " " + x.v;
  }
  function herhaalKaart() {
    var c = el("div", "card herhaal"), h = S.herhaal || (S.herhaal = { toon: false }), lijst = herhaalTeDoen(), z = h.z || lijst[0];
    c.appendChild(el("div", "sec-title", "🔁 " + L(m("Herhalen", "Review", "Wiederholen", "Réviser")) + (lijst.length ? " (" + lijst.length + ")" : "")));
    if (!z) { c.appendChild(el("div", "note", L(@KLAAR@))); return c; }
    c.appendChild(el("div", "oef-niv hh-uit", hhHerkomst(z)));
    c.appendChild(el("div", "nl", L(m("Hoe zeg je dit? Zeg het eerst hardop.", "How do you say this? Say it out loud first.", "Wie sagt man das? Sag es zuerst laut.", "Comment dit-on ? Dis-le d'abord à voix haute."))));
    if (z.p) c.appendChild(el("div", "hh-vraag", "👤 " + z.p));
    c.appendChild(el("div", "big-nl", z.eigen));
    if (h.toon) {
      c.appendChild(el("div", "big-es", z.es));
      var r = el("div", "row"), klaar = function (wist) { herhaalAntwoord(z, wist); if (wist) mascotte(true); S.herhaal = { toon: false }; render(); };
      r.appendChild(speakBtn(z.es));
      r.appendChild(btn(L(m("Nog niet", "Not yet", "Noch nicht", "Pas encore")), "hh-niet", function () { klaar(false); }));
      r.appendChild(btn(L(m("Wist ik ✓", "Knew it ✓", "Wusste ich ✓", "Je savais ✓")), "primary hh-wist", function () { klaar(true); }));
      c.appendChild(r);
    } else {
      c.appendChild(btn(L(m("Toon het antwoord", "Show the answer", "Antwort zeigen", "Voir la réponse")), "primary hh-toon", function () { h.toon = true; h.z = z; render(); }));
    }
    return c;
  }

  window.SP_HH = { S: function () { return S; }, render: function () { render(); }, gids: function () { return TAB_GUIDE; }, L: function (x) { return L(x); }, lijst: herhaalTeDoen, goed: function (z) { return !!hhNagekeken(z); }, aantal: function () { hhNagekeken(""); return Object.keys(hhBank).length; } };   // voor de tests

