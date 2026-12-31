  // ---- Ronde 23: Mijn voortgang (één tegel bij Leren voor alles wat je bereikt hebt) ----
  function vhNaam() { return "📈 " + L(@NAAM@); }
  function vhOpen() { S.ex = null; S.oj = null; S.opv = null; S.prId = null; S.lpOpen = null; S.ov = "voort"; go("leerpad"); window.scrollTo(0, 0); }
  function vhTerug(cls) { return btn("← " + L(@NAAM@), "small " + cls, vhOpen); }
  function vhView() {
    var w = el("div", "leerpad vh"); prKijk(true); var s = prStand(), b = 0, d = 0, dn = 0;
    PRESTATIES.forEach(function (x) { b += prTrap(s, x.id); });
    OEFEN.SCENES.forEach(function (sc) { b += prTrap(s, sc.id); d += doelenGelukt(sc.id); dn += doelenVan(sc.id).length; });
    w.appendChild(el("div", "terug-rij")).appendChild(btn("← " + L(m("Leren", "Learn", "Lernen", "Apprendre")), "small terug-ov", function () { S.ov = null; render(); window.scrollTo(0, 0); }));
    w.appendChild(el("h2", "", vhNaam()));
    var k = el("div", "vh-kop");
    [["🔥", dagStand().reeks || 0, @RIJ@], ["🌿", d + " / " + dn, @DOEL@], ["🏅", b, @BADGES@]].forEach(function (x) {
      var c = el("div", "vh-getal"); c.appendChild(el("div", "vh-n", x[0] + " " + x[1])); c.appendChild(el("div", "vh-l", L(x[2]))); k.appendChild(c);
    });
    w.appendChild(k);
    [["🎯", @OEF@, @OEFU@, function () { S.ov = null; S.lMode = "voortgang"; go("leren"); }],
     ["🏅", m("Prestaties", "Achievements", "Erfolge", "Réussites"), @PRU@, function () { prOpen(); }],
     ["📄", m("Mijn taaloverzicht", "My language overview", "Meine Sprachübersicht", "Mon bilan de langue"), @OVU@, function () { S.ov = true; S.ovFout = ""; render(); window.scrollTo(0, 0); }],
     ["🎧", m("Hoor je vooruitgang", "Hear your progress", "Hör deinen Fortschritt", "Écoute tes progrès"), @OPU@, function () { S.ov = null; S.opv = true; S.opl = null; render(); window.scrollTo(0, 0); }]
    ].forEach(function (x) {
      var r = el("button", "btn tegel vh-rij"), t = el("span", "vh-t"); r.type = "button"; r.appendChild(el("span", "vh-ic", x[0]));
      t.appendChild(el("b", "", L(x[1]))); t.appendChild(el("span", "", L(x[2]))); r.appendChild(t); r.appendChild(el("span", "vh-pijl", "›")); r.addEventListener("click", x[3]); w.appendChild(r);
    });
    return w;
  }
  // Onderwerp: de volgende stap als grote knop bovenaan, doelen en Let op ingeklapt eronder
  function lpNu(sc, nv) {
    if (nivKeuze() === 0 && nv === 1 && lpHeeftBasis(sc.id) && !lpBasisKlaar(sc.id) && !lpAantal(sc.id, 1))
      return btn("🌱 " + L(m("Eerst de basis", "The basics first", "Erst die Grundlagen", "D'abord les bases")) + " →", "primary lp-nu", function () { S.lpBasis = sc.id; S.lpBasisQ = null; render(); window.scrollTo(0, 0); });
    var st = LP_STAPPEN.filter(function (x) { return !lpStand(sc.id, x, nv).st; })[0] || LP_STAPPEN.filter(function (x) { return !lpKlaar(sc.id, x, nv); })[0]; if (!st) return null;
    var b = btn("", "primary lp-nu", function () { if (nv === lpNiv(sc.id)) S.lpNivK = null; lpStart(sc.id, st, nv); }); b.setAttribute("data-nu", st.id);
    b.appendChild(el("span", "", (lpStand(sc.id, st, nv).st ? L(m("Nog eens", "Again", "Noch einmal", "Encore")) : L(m("Start", "Start", "Start", "Commencer"))) + ": " + L(st.naam) + " →"));
    b.appendChild(el("small", "", L(@STAP@).replace("{a}", LP_STAPPEN.indexOf(st) + 1).replace("{b}", LP_STAPPEN.length) + " · ± " + lpMin(st) + " min"));
    return b;
  }
  function lpVouw(sleutel, kaart, tel) {
    if (!kaart) return null;
    var d = el("details", "lp-vouw"), k = kaart.querySelector(".sec-title"), o = S.lpVouw || (S.lpVouw = {}), s = el("summary", "", k.textContent + " · " + tel);
    k.parentNode.removeChild(k); d.open = !!o[sleutel]; d.setAttribute("data-vouw", sleutel);
    d.addEventListener("toggle", function () { o[sleutel] = d.open; }); d.appendChild(s); d.appendChild(kaart); return d;
  }

