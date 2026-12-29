  // ---- Ronde 20: nieuwe situatie. Zelfde woorden, ander gesprek (js/nieuw.js): twee keer kiezen en twee keer zelf zeggen ----
  if (EX && typeof NIEUW !== "undefined") EX.nieuw = NIEUW.sit; else if (EX) EX.nieuw = {};
  function nieuwNaam() { return "🧭 " + L(@NAAM@); }
  function exNaam(soort) { return soort === "nieuw" ? nieuwNaam() : soort === "wending" ? wendNaam() : leesNaam(); }
  function nieuwView(sc, x) {
    var N = EX.nieuw[x.id], d = opdDoel(), w = el("div"), ik = x.ik || (x.ik = oefKiesIk()), n = N.b.length;
    w.appendChild(el("div", "note nw-sit", "📍 " + L(N.s)));
    function goedVan(b) { return b.g || b.z; }
    N.b.slice(0, x.nr).forEach(function (b) { w.appendChild(opdRegel("partner", b.p[d], null, true)); w.appendChild(opdRegel("me", goedVan(b)[d], null, false)); });
    if (x.nr >= n) {
      var wl = wvLijst(x.id, 1) || [], k = el("div", "card nw-woorden"); k.appendChild(el("div", "", L(@WOORDEN@)));
      N.w.forEach(function (i) { var o = wl[i]; if (!o) return; var r = el("div", "line-row"), t = el("div", "txt"); t.appendChild(el("span", "es", o[d])); t.appendChild(el("span", "nl", " = " + L(o))); r.appendChild(t); r.appendChild(speakBtn(o[d])); k.appendChild(r); });
      w.appendChild(exEinde({ soort: "nieuw", id: x.id, goed: x.goed >= 3 ? 2 : 0 }, x.goed + " " + T("van") + " " + n + ". " + L(@GOED@), x.goed + " " + T("van") + " " + n + ". " + L(m("Nog niet helemaal. Probeer het gerust nog een keer.", "Not quite yet. Feel free to try again.", "Noch nicht ganz. Versuch es ruhig noch einmal.", "Pas encore tout à fait. N'hésite pas à réessayer."))));
      w.appendChild(k); return w;
    }
    var b = N.b[x.nr], naar = function () { x.nr++; x.keuze = null; x.opts = null; x.z = null; x.v = false; if (x.nr >= n) exZet("nieuw", x.id, x.goed >= 3 ? 2 : 1); render(); var e = document.querySelector(x.nr >= n ? ".ex-einde" : ".nw-nu"); if (e) window.scrollTo(0, Math.max(0, e.getBoundingClientRect().top + window.pageYOffset - 210)); };
    w.appendChild(opdRegel("partner nw-nu", b.p[d], null, true)); w.appendChild(vertaalTik(x, "v", L(b.p)));
    if (b.g) {
      if (!x.opts) x.opts = OEFEN.schud(["g", "a", "b"]);
      var l = el("div", "quiz-list"), af = x.keuze !== null; w.appendChild(el("div", "note", L(m("Wat zeg je?", "What do you say?", "Was sagst du?", "Que dis-tu ?"))));
      x.opts.forEach(function (k) {
        var q = btn(b[k][d], af && k === "g" ? "primary" : "", function () { if (x.keuze !== null) return; x.keuze = k; if (k === "g") x.goed++; mascotte(k === "g"); dagPunt(); render(); });
        q.disabled = af; q.setAttribute("data-goed", k === "g" ? "1" : "0"); l.appendChild(q);
      });
      w.appendChild(l);
      if (af) {
        var f = el("div", "card"), ok = x.keuze === "g";
        f.appendChild(el("div", ok ? "ok" : "bad", ok ? T("Goed!") : x.keuze === "a" ? L(@KENT@) : L(m("Dat past niet bij wat de ander zegt.", "That doesn't fit what the other person says.", "Das passt nicht zu dem, was die andere Person sagt.", "Cela ne va pas avec ce que dit l'autre."))));
        f.appendChild(el("div", "nl", "«" + b.p[d] + "» = " + L(b.p))); f.appendChild(el("div", "nl", "«" + b.g[d] + "» = " + L(b.g)));
        f.appendChild(btn(L(m("Verder", "Go on", "Weiter", "Continuer")) + " →", "primary ex-verder", naar)); w.appendChild(f);
      }
      return w;
    }
    if (!x.z) x.z = { t: null, tip: 0 };
    var c = el("div", "card zelf"), y = { doel: b.z[d], kort: "", wie: "Jansen", soort: "" };
    c.appendChild(el("div", "note", L(m("Zeg of typ dit zelf:", "Say or type this yourself:", "Sag oder tippe das selbst:", "Dis ou écris ceci toi-même :")))); c.appendChild(el("div", "big-nl", L(b.z)));
    c.appendChild(zelfOefening(x.z, y, function (res, over) { if (res !== "fout") x.goed++; if (!over) zinErbij(b.z[d], y, b.z, b.p[d], ik, res); }));
    w.appendChild(c);
    if (x.z.t !== null && !x.z.wacht) w.appendChild(btn(L(m("Verder", "Go on", "Weiter", "Continuer")) + " →", "primary ex-verder", naar));
    return w;
  }
