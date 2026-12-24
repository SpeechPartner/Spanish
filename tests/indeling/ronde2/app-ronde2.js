  // ---- Ronde 2: doelen (Dit kan ik nu), Wat zou jij zeggen? en patronen in fouten ----
  var DL = typeof DOELEN !== "undefined" ? DOELEN : null;
  function beurtVan(ref, id) { var a = ref.split("/"), sc = OEFEN.scene(id); return sc && sc.versies[a[0]] && sc.versies[a[0]][a[1] - 1] || null; }
  var refVanZin = null;   // goede zin -> onderwerp/niveau/beurt
  function refVan(es) {
    if (!refVanZin) { refVanZin = {}; OEFEN.SCENES.forEach(function (sc) { Object.keys(sc.versies).forEach(function (v) { sc.versies[v].forEach(function (b, i) { var e = opdGoed(b).es; if (!refVanZin[e]) refVanZin[e] = sc.id + "/" + v + "/" + (i + 1); }); }); }); }
    return refVanZin[es] || null;
  }
  function kanStand() { var s = store.get("kan", {}); return s && typeof s === "object" ? s : {}; }
  // Per zin: r = laatste resultaat, d = dag waarop hij voor het eerst zonder hulp lukte, b = dag waarop dat minstens een week later weer lukte
  function kanZet(es, res, over) {
    var k = refVan(es); if (!k || over) return;
    var s = kanStand(), x = s[k] || (s[k] = {}), v = vandaagDag();
    x.r = res;
    if (res === "goed") { if (!x.d) x.d = v; else if (!x.b && Math.round((new Date(v + "T12:00:00") - new Date(x.d + "T12:00:00")) / 864e5) >= 7) x.b = v; }
    store.set("kan", s);
  }
  // 0 nog niet, 1 geoefend, 2 gelukt, 3 blijft hangen; op = het lukte eerder, maar de laatste keer niet
  function doelStand(id, dl) {
    var s = kanStand(), uit = { n: 0, op: false };
    dl.b.forEach(function (ref) {
      var x = s[id + "/" + ref], n = !x ? 0 : x.b ? 3 : x.d ? 2 : 1, op = n > 1 && x.r === "fout";
      if (!n && lpStand(id, LP_STAPPEN[1], +ref.split("/")[0]).st) n = 1;
      if (n > uit.n || (n === uit.n && uit.op && !op)) { uit.n = n; uit.op = op; }
    });
    return uit;
  }
  function doelenVan(id) { return DL && DL.doel[id] || []; }
  function doelenGelukt(id) { return doelenVan(id).filter(function (x) { return doelStand(id, x).n > 1; }).length; }
  function doelenKaart(id) {
    var l = doelenVan(id); if (!l.length) return null;
    var c = el("div", "card doelen"), IC = ["○", "🌱", "🌿", "🌳"];
    c.appendChild(el("div", "sec-title", "🎯 " + L(m("Dit kan ik nu", "What I can do now", "Das kann ich jetzt", "Ce que je sais faire"))));
    l.forEach(function (x) {
      var s = doelStand(id, x), r = el("div", "doel-rij"), t = el("div", "txt"); r.setAttribute("data-stand", s.n);
      r.appendChild(el("span", "doel-ic", IC[s.n]));
      t.appendChild(el("div", "doel-t", L(x.t)));
      t.appendChild(el("div", "doel-s", s.op ? "↻ " + L(m("tijd om op te frissen", "time to refresh", "Zeit zum Auffrischen", "à rafraîchir")) : [L(m("nog niet geoefend", "not practised yet", "noch nicht geübt", "pas encore travaillé")), L(m("geoefend", "practised", "geübt", "travaillé")), L(m("zelf gezegd zonder hulp", "said it without help", "ohne Hilfe selbst gesagt", "dit sans aide")), L(m("na een week nog steeds gelukt", "still worked a week later", "klappt auch nach einer Woche", "toujours réussi une semaine après"))][s.n]));
      r.appendChild(t); c.appendChild(r);
    });
    return c;
  }
  // Zinnen voor een ronde Zeg het zelf: eerst doelen die nog niet lukten, dan de andere zinnen van je niveau
  function zelfRonde(sc) {
    var o = S.opd, nv = opdNiv(), sl = nv + ":" + o.n; if (o.zlk === sl) return o.zl;
    var rest = zelfZinnen(sc), eerst = [], n = function (b) { return opdGoed(b).es.split(/\s+/).length; };
    doelenVan(sc.id).forEach(function (x) {
      if (doelStand(sc.id, x).n > 1) return;
      var b = x.b.filter(function (r) { return +r.split("/")[0] <= nv; }).map(function (r) { return beurtVan(r, sc.id); }).filter(function (y) { return y && y.opts && n(y) >= 2 && n(y) <= 14; }).pop();
      if (b && eerst.indexOf(b) < 0) eerst.push(b);
    });
    if (nv > 1) eerst = eerst.slice(0, 2);   // hogerop altijd ook een zin van je eigen niveau
    var van = rest.length ? (o.o + o.n * ZELF_N) % rest.length : 0;
    rest = rest.slice(van).concat(rest.slice(0, van)).filter(function (b) { return eerst.indexOf(b) < 0; });
    o.zlk = sl; o.zl = eerst.concat(rest).slice(0, ZELF_N);
    return o.zl;
  }
  // Wat zou jij zeggen?: één keer proberen vóór het onderwerp, dezelfde situatie nog eens erna, en beide naast elkaar
  function proefVan(id) { var s = store.get("proef", {}); return s && s[id] || null; }
  function proefZet(id, x) { var s = Object.assign({}, store.get("proef", {}) || {}); s[id] = Object.assign({}, s[id] || {}, x); store.set("proef", s); }
  function proefNodig(id) {
    if (!DL || !DL.sit[id] || proefVan(id)) return false;
    for (var v = 1; v <= OEFEN.aantal(id); v++) if (LP_STAPPEN.some(function (st) { return lpStand(id, st, v).st; }) || (opdVan(id, v).stap || 0) > 0) return false;   // wie al bezig is, begint niet opnieuw
    return true;
  }
  function proefKop(sc, w) {
    w.appendChild(el("div", "sec-title", "💭 " + L(m("Wat zou jij zeggen?", "What would you say?", "Was würdest du sagen?", "Que dirais-tu ?"))));
    w.appendChild(el("div", "big-nl proef-sit", L(DL.sit[sc.id].t)));
  }
  function proefVoor(sc) {
    var o = S.opd, c = el("div", "card proef"), z = o.pz || (o.pz = { t: null });
    proefKop(sc, c);
    c.appendChild(el("div", "note", L(m("Probeer het gewoon. Het hoeft niet goed te zijn: na de les doe je het nog eens en zie je het verschil.", "Just try. It doesn't have to be right: after the lesson you do it again and see the difference.", "Versuch es einfach. Es muss nicht richtig sein: Nach der Lektion machst du es noch einmal und siehst den Unterschied.", "Essaie simplement. Ce n'est pas grave si c'est faux : après la leçon, tu recommences et tu vois la différence."))));
    var klaar = function (t) { proefZet(sc.id, { a: t, da: vandaagDag() }); o.proef = false; if (t) dagPunt(); render(); window.scrollTo(0, 0); };
    zegInvoer(z, function (t) { t = String(t || "").trim(); if (t) klaar(t); }, btn(L(m("Weet ik nog niet", "I don't know yet", "Weiß ich noch nicht", "Je ne sais pas encore")), "small proef-over", function () { klaar(""); }), L(m("Bewaar", "Save", "Speichern", "Garder"))).forEach(function (x) { c.appendChild(x); });
    return c;
  }
  function proefNa(sc) {
    var p = proefVan(sc.id); if (!p || p.a === undefined || !DL) return null;
    var b = beurtVan(DL.sit[sc.id].b, sc.id); if (!b) return null;
    var g = opdGoed(b), c = el("div", "card proef proef-na"), z = S.pn && S.pn.id === sc.id ? S.pn : (S.pn = { id: sc.id, t: null, open: p.b === undefined, ik: S.opd && S.opd.ik || oefKiesIk() }), ik = z.ik;
    proefKop(sc, c);
    if (z.open) {
      c.appendChild(el("div", "note", L(m("Dezelfde situatie als aan het begin. Wat zeg je nu?", "The same situation as at the start. What do you say now?", "Die gleiche Situation wie am Anfang. Was sagst du jetzt?", "La même situation qu'au début. Que dis-tu maintenant ?"))));
      zegInvoer(z, function (t) { t = String(t || "").trim(); if (!t) return; proefZet(sc.id, { b: t, db: vandaagDag() }); z.open = false; z.t = null; z.typ = ""; dagPunt(); render(); }, null, L(m("Bekijk", "Show", "Ansehen", "Voir"))).forEach(function (x) { c.appendChild(x); });
      return c;
    }
    var rij = function (kop, t, cl) { var r = el("div", "proef-rij " + cl); r.appendChild(el("div", "oef-niv", kop)); r.appendChild(el("div", "es", t || "…")); c.appendChild(r); return r; };
    rij(L(m("Eerst", "Before", "Vorher", "Avant")), p.a || "(" + L(m("wist je het nog niet", "you didn't know yet", "wusstest du es noch nicht", "tu ne savais pas encore")) + ")", "eerst");
    rij(L(m("Nu", "Now", "Jetzt", "Maintenant")), p.b, "nu");
    var doel = oefNaamIk(ik, g.es), vr = el("div", "line-row"), tx = el("div", "txt");
    tx.appendChild(el("div", "oef-niv", L(m("Zo kan het ook", "One way to say it", "So kann man es sagen", "Une façon de le dire")))); tx.appendChild(el("div", "es proef-vb", doel)); tx.appendChild(el("div", "nl", oefNaamIk(ik, L(g.gl)))); vr.appendChild(tx); vr.appendChild(speakBtn(doel)); c.appendChild(vr);
    c.appendChild(btn(L(m("Nog eens", "Again", "Noch einmal", "Encore")), "small proef-weer", function () { z.open = true; z.t = null; z.typ = ""; render(); }));
    return c;
  }
  // Patronen: drie keer een fout met dezelfde taalregel geeft een voorstel om die regel kort te oefenen
  var PATROON = 3;
  function foutTel() { var s = store.get("foutTel", {}); return s && typeof s === "object" ? s : {}; }
  function foutTelZet(r, x) { var s = foutTel(); if (x) s[r] = Object.assign({}, s[r] || { n: 0 }, x); else delete s[r]; store.set("foutTel", s); }
  function foutErbij(e, gl) { var x = foutTel()[e.regel] || { n: 0 }; foutTelZet(e.regel, { n: x.n + 1, z: { r: e.regel, s: e.soort, goed: e.goed, j: e.juist, f: e.fout, gl: gl || {} } }); }
  // Oefenpunt voor een regel zonder eigen kaart bij Lastige punten: zinnen met dezelfde fout uit alle gesprekken
  function regelPunt(r) {
    if (!S.rp || S.rp.regels[0] !== r) {   // na goed oefenen is de teller weg, maar het eindscherm heeft het punt nog nodig
      var x = foutTel()[r]; if (!x || !x.z) return null;
      var l = foutZinnen(x.z); if (l.indexOf(x.z) < 0) l = [x.z].concat(l);
      S.rp = { id: "r:" + r, los: true, regels: [r], soort: x.z.s, items: l, naam: OEFEN.FOUTSOORT[x.z.s] || {}, uitleg: OEFEN.foutRegel({ regel: r, soort: x.z.s }) || OEFEN.foutUitleg({ soort: x.z.s, regel: r, juist: x.z.j, fout: x.z.f, goed: x.z.goed }) };
    }
    return S.rp.items.length >= 3 ? S.rp : null;
  }
  function patroon() {
    var s = foutTel(), l = Object.keys(s).filter(function (r) { return s[r].n >= PATROON && s[r].n > (s[r].w || 0); }).sort(function (a, b) { return s[b].n - s[a].n; });
    for (var i = 0; i < l.length; i++) { var p = foutPunt(l[i]) || regelPunt(l[i]); if (p) return { r: l[i], p: p, x: s[l[i]] }; }
    return null;
  }
  function patroonKaart() {
    var t = patroon(); if (!t) return null;
    var c = el("div", "card patroon"), r = el("div", "row"), z = t.x.z; c.setAttribute("data-regel", t.r);
    c.appendChild(el("div", "sec-title", "🔎 " + L(m("Dit gaat vaker mis", "This keeps going wrong", "Das geht öfter schief", "Cela revient souvent"))));
    c.appendChild(el("div", "", L(t.p.naam) + " · " + t.x.n + "×"));
    c.appendChild(el("div", "es", "✗ " + z.f)); c.appendChild(el("div", "es", "✓ " + z.j));
    r.appendChild(btn(L(m("Twee minuten oefenen", "Practise for two minutes", "Zwei Minuten üben", "S'entraîner deux minutes")) + " →", "primary small patroon-oefen", function () { S.kp = { id: t.p.id, terug: S.tab }; go("leerpad"); window.scrollTo(0, 0); }));
    r.appendChild(btn(L(m("Later", "Later", "Später", "Plus tard")), "small patroon-later", function () { foutTelZet(t.r, { w: t.x.n }); render(); }));
    c.appendChild(r);
    return c;
  }
