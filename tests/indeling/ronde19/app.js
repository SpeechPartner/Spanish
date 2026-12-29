  // ---------- Vastlopen (ronde 19): eerst kiezen wat er aan de hand is, dan passende zinnen (js/vast.js) ----------
  var VAST_NAAM = { @GROEPEN@ };
  function viewVastlopen() {
    var w = el("div", "vast"), d = opdDoel(), g = VAST.filter(function (x) { return x.id === S.vastGroep; })[0] || VAST[0], u = store.get("vastU", true) !== false;
    w.appendChild(el("div", "note", L(@VRAAG@)));
    var r = el("div", "vast-keus"); r.setAttribute("role", "group");
    VAST.forEach(function (x) {
      var b = btn("", "vast-tegel" + (x === g ? " active" : ""), function () { S.vastGroep = x.id; render(); });
      b.appendChild(el("span", "vast-i", x.i)); b.appendChild(el("span", "", L(VAST_NAAM[x.id]))); b.setAttribute("data-vast", x.id); b.setAttribute("aria-pressed", x === g ? "true" : "false"); r.appendChild(b);
    });
    w.appendChild(r);
    if (g.id === "gevoel") w.appendChild(el("div", "card vast-adem", L(@ADEM@)));
    if (VASTLOPEN.heeftU(g, d)) {
      var s = subSeg([["je", L(@JE@)], ["u", L(@U@)]], u ? "u" : "je", function (k) { store.set("vastU", k === "u"); });
      s.classList.add("vast-wie"); s.setAttribute("aria-label", L(@WIE@)); w.appendChild(s);
    }
    var c = el("div", "wk-kaart me vast-kaart"), l = VASTLOPEN.zinnen(g, d, lang, u, L); c.appendChild(el("div", "sit-wie", g.i + " " + L(VAST_NAAM[g.id])));
    l.forEach(function (z) {
      var q = el("div", "wk-rij me"), t = el("button", "txt vast-zin"); t.type = "button";
      t.appendChild(el("span", "es", z[0])); t.appendChild(el("span", "nl", z[1])); t.onclick = function () { toonGroot(z[0], z[1]); };
      q.appendChild(t); q.appendChild(speakBtn(z[0])); q.appendChild(sterKnop(z[0], z[1])); c.appendChild(q);
    });
    vlagOp(c, l, "zinnen"); w.appendChild(c);
    w.appendChild(el("div", "note", L(@TIK@)));
    if (g.id === "gevoel") w.appendChild(btn("🚨 " + L(@NOOD@), "small vast-nood", function () { go("nood"); window.scrollTo(0, 0); }));
    return w;
  }

