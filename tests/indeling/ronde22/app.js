  // ======== Ronde 22: Prestaties. Badges in brons, zilver en goud (tekeningen in js/badges.js) ========
  // Opslag "prestaties": { t: tellers, b: { id: [dag brons, dag zilver, dag goud] } }. Alleen op het toestel; er gaat nooit iets af.
  var PRESTATIES = [@DEF@];
  var prRij = [], prBezig = false, prTimer = null;
  function prNaam() { return "🏅 " + L(@NAAM@); }
  function prStand() { var s = store.get("prestaties", null); return s && typeof s === "object" && s.t && s.b ? s : null; }
  function prTel(k, n) { var s = prStand() || prBegin(); s.t[k] = (s.t[k] || 0) + (n || 1); store.set("prestaties", s); }
  function prBegin() { var d = dagStand(); return { t: { reeks: d.reeks || 0, dagen: d.reeks || 0 }, b: {}, nieuw: true }; }
  function prDoelen(x) { if (x.id !== "reis") return x.g; var n = reisSituaties().length || x.g[2]; return [Math.ceil(n / 3), Math.ceil(n * 2 / 3), n]; }
  function prNu(s) {
    var u = { reeks: Math.max(s.t.reeks || 0, dagStand().reeks || 0), dagen: s.t.dagen || 0, fouten: s.t.fouten || 0, herhalen: s.t.herhalen || 0, praten: s.t.praten || 0 }, k = kanStand();
    var weg = store.get("reisVertrek", ""), ged = store.get("reisGedaan", {}) || {};
    u.reis = weg ? Object.keys(ged).filter(function (t) { return typeof ged[t] !== "string" || ged[t] < weg; }).length : 0;
    u.zinnen = mijnZinnen().length;
    u.gesprek = OEFEN.SCENES.filter(function (sc) { return gesprekGehaald(sc.id); }).length;
    ["nieuw", "wending", "lezen"].forEach(function (z) { u[z] = OEFEN.SCENES.filter(function (sc) { return EX && exKlaar(z, sc.id); }).length; });
    u.zelf = Object.keys(k).filter(function (r) { return k[r] && k[r].d; }).length;
    // het hoogste dat je ooit had, telt: een zin weghalen of een nieuw reisplan kost geen badge
    Object.keys(u).forEach(function (z) { u[z] = Math.max(u[z], (s.top || {})[z] || 0); });
    return u;
  }
  function prOnderwerp(id) {
    var d = doelenVan(id);
    return [gesprekGehaald(id) > 0, !!EX && exKlaar("nieuw", id), d.length > 0 && d.every(function (x) { return doelStand(id, x).n === 3; })];
  }
  function prTrap(s, id) { return (s.b[id] || []).filter(Boolean).length; }
  // Kijkt na elke verandering of er iets verdiend is
  function prKijk(stil) {
    var s = prStand(), eerste = !s, nieuw = [], v = vandaagDag(); if (!s) s = prBegin();
    if (s.nieuw) { eerste = true; delete s.nieuw; }
    var oud = JSON.stringify(s);
    S.convo.forEach(function (x) { if (x && x.me && !x.flow && !x.pr) { x.pr = 1; s.t.praten = (s.t.praten || 0) + 1; } });
    var u = prNu(s); s.top = u;
    function geef(id, i, merk, naam) { var b = s.b[id] || (s.b[id] = []); if (b[i]) return; for (var j = 0; j <= i; j++) if (!b[j]) b[j] = v; nieuw = nieuw.filter(function (n) { return n.id !== id; }); nieuw.push({ id: id, trap: i + 1, merk: merk, naam: naam }); }
    PRESTATIES.forEach(function (x) { prDoelen(x).forEach(function (g, i) { if (u[x.id] >= g) geef(x.id, i, String(g), x.n); }); });
    OEFEN.SCENES.forEach(function (sc) { var o = prOnderwerp(sc.id); if (o[0]) geef(sc.id, 0, "*", sc.naam); if (o[0] && o[1]) geef(sc.id, 1, "*", sc.naam); if (o[0] && o[1] && o[2]) geef(sc.id, 2, "*", sc.naam); });
    if (eerste || JSON.stringify(s) !== oud) store.set("prestaties", s);
    if (!stil && nieuw.length && S.ov === "prest" && S.tab === "leerpad") render();
    if (!eerste) { prRij = prRij.concat(nieuw); prToon(); }   // wie al bezig was, krijgt zijn badges stil: ze staan klaar op de pagina
  }
  function prStraks() { if (!prTimer) prTimer = setTimeout(function () { prTimer = null; try { prKijk(); } catch (e) { if (window.console) console.error("prestaties", e); } }, 350); }
  function prOpen(id) { S.ex = null; S.oj = null; S.opv = null; S.ov = "prest"; S.prId = id || null; go("leerpad"); window.scrollTo(0, 0); }
  // Eén melding tegelijk; nooit tijdens een opname, bij Nood of over een andere melding heen
  function prToon() {
    if (prBezig || !prRij.length) return;
    if (S.listening || S.tab === "nood" || document.getElementById("dagMelding") || document.getElementById("spSplash")) { prBezig = true; setTimeout(function () { prBezig = false; prToon(); }, 1500); return; }
    prBezig = true; var x = prRij.shift(), d = el("button", "pr-melding"); d.type = "button"; d.id = "prMelding";
    d.innerHTML = BADGE.svg(x.id, x.trap, x.merk, L(prMetaal(x.trap))); var t = el("span", ""); t.setAttribute("role", "status");
    t.appendChild(el("b", "", L(@NIEUW@))); t.appendChild(el("span", "", L(x.naam).replace(/ ?:.*$/, ""))); d.appendChild(t);
    // de volgende badge pas als de melding weg is en de ara weer thuis is
    var open = 2; function af() { if (--open === 0) { prBezig = false; setTimeout(prToon, 400); } }
    function weg() { if (!d.parentNode) return; d.parentNode.removeChild(d); af(); }
    d.onclick = function () { weg(); prOpen(x.id); };
    // naast de ara in de bovenbalk: zo blijven NOOD, je oefening en de ara zelf vrij
    var ow = document.getElementById("owlThuis") || document.getElementById("owl"), or = ow && ow.getBoundingClientRect(); d.style.left = Math.round(or && or.width ? Math.min(window.innerWidth * .45, or.right + 20) : 8) + "px"; d.style.maxWidth = "calc(100vw - 8px - " + d.style.left + ")";
    document.body.appendChild(d); setTimeout(weg, 4500);
    var vangt = false; try { vangt = !!window.SP_MASCOTTE && !!window.SP_MASCOTTE.badge && window.SP_MASCOTTE.badge(BADGE.svg(x.id, x.trap, x.merk, ""), af); } catch (e) {}
    if (!vangt) { mascotte(true); af(); }
  }
  function prMetaal(i) { return [null, @BR@, @ZI@, @GO@][i]; }
  function prBalk(n, van) { var b = el("div", "oef-balk"), v = el("div", "oef-balk-vul"); v.style.width = Math.round(Math.min(1, n / van) * 100) + "%"; b.appendChild(v); return b; }
  // Dichtstbijzijnde badge: minstens halverwege
  function prBijna(s) {
    var u = prNu(s), best = null;
    PRESTATIES.forEach(function (x) { var g = prDoelen(x), t = prTrap(s, x.id); while (t < 3 && u[x.id] >= g[t]) t++; if (t > 2) return; var q = u[x.id] / g[t]; if (q >= .5 && (!best || q > best.q)) best = { q: q, x: x, n: u[x.id], van: g[t] }; });
    return best;
  }
  function prRegel() {
    var s = prStand() || prBegin(), b = prBijna(s);
    var k = btn(prNaam() + (b ? " · " + L(@BIJNA@) + ": " + L(b.x.n) + " " + b.n + "/" + b.van : ""), "small pr-regel", function () { prOpen(b ? b.x.id : null); });
    return k;
  }
  function prKaart(s, id, naam, trap, merk, onder) {
    var open = S.prId === id, c = el("div", "pr-kaart" + (open ? " open" : "")); c.setAttribute("data-pr", id);
    var b = el("button", "pr-knop"); b.type = "button"; b.setAttribute("aria-expanded", open ? "true" : "false");
    b.innerHTML = BADGE.svg(id, trap, merk, trap ? L(prMetaal(trap)) : "");
    b.appendChild(el("span", "pr-naam", naam)); if (onder) b.appendChild(onder);
    b.onclick = function () { S.prId = open ? null : id; render(); };
    c.appendChild(b); return c;
  }
  function prTrede(s, id, i, merk, tekst) {
    var d = (s.b[id] || [])[i], r = el("div", "pr-trede" + (d ? " ja" : "")); r.innerHTML = BADGE.svg(id, d ? i + 1 : 0, merk, "");
    var t = el("div", "txt"); t.appendChild(el("b", "", L(prMetaal(i + 1)))); t.appendChild(el("div", "", tekst)); if (d) t.appendChild(el("div", "pr-dag", "✓ " + ovDatum(d))); r.appendChild(t); return r;
  }
  function prView() {
    var w = el("div", "leerpad pr"); prKijk(true); var s = prStand(), u = prNu(s), tot = 0;
    PRESTATIES.forEach(function (x) { tot += prTrap(s, x.id); }); OEFEN.SCENES.forEach(function (sc) { tot += prTrap(s, sc.id); });
    w.appendChild(el("div", "terug-rij")).appendChild(btn("← " + L(m("Leren", "Learn", "Lernen", "Apprendre")), "small terug-ov", function () { S.ov = null; S.prId = null; render(); window.scrollTo(0, 0); }));
    w.appendChild(el("h2", "", prNaam())); w.appendChild(el("div", "note", L(@UITLEG@)));
    w.appendChild(el("div", "pr-tel", L(@TEL@).replace("{n}", tot)));
    w.appendChild(el("div", "sec-title", L(@DOET@)));
    var g = el("div", "pr-rooster");
    PRESTATIES.forEach(function (x) {
      var t = prTrap(s, x.id), d = prDoelen(x), van = d[Math.min(t, 2)], n = u[x.id], o = el("span", "pr-onder");
      o.appendChild(el("span", "pr-n", t > 2 ? "✓ " + n : n + " / " + van)); if (t < 3) o.appendChild(prBalk(n, van));
      var k = prKaart(s, x.id, L(x.n), t, String(d[Math.max(0, t - 1)]), o);
      if (S.prId === x.id) { var m2 = el("div", "pr-meer"); d.forEach(function (q, i) { m2.appendChild(prTrede(s, x.id, i, String(q), q + " " + L(x.o))); }); k.appendChild(m2); }
      g.appendChild(k);
    });
    w.appendChild(g); w.appendChild(el("div", "sec-title", L(@KUNT@)));
    var h = el("div", "pr-rooster"), los = OEFEN.SCENES.filter(function (sc) { return !prTrap(s, sc.id); }), toon = OEFEN.SCENES.filter(function (sc) { return prTrap(s, sc.id); });
    var vg = los.filter(function (sc) { return S.prId === sc.id; })[0] || los[0]; if (vg) toon.push(vg);
    toon.forEach(function (sc) {
      var t = prTrap(s, sc.id), k = prKaart(s, sc.id, L(sc.naam), t, "*", t ? null : el("span", "pr-onder", L(@VOLG@)));
      if (S.prId === sc.id) {
        var m2 = el("div", "pr-meer"); [@O1@, @O2@, @O3@].forEach(function (q, i) { m2.appendChild(prTrede(s, sc.id, i, "*", L(q))); });
        m2.appendChild(btn(L(@OPEN@) + " →", "small pr-naar", function () { S.ov = null; S.prId = null; S.lpOpen = sc.id; render(); window.scrollTo(0, 0); })); k.appendChild(m2);
      }
      h.appendChild(k);
    });
    w.appendChild(h); if (los.length > 1) w.appendChild(el("div", "note", L(@NOG@).replace("{n}", los.length - 1)));
    return w;
  }

