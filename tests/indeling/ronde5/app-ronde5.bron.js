  // ---- Ronde 5: nauwkeuriger beoordelen bij Zeg het zelf. Typen: woord voor woord. Spreken: bekende fouten eerst nog eens laten zeggen ----
  function zsNorm(t) {
    t = String(t).toLowerCase().replace(/[’`´]/g, "'").replace(/œ/g, "oe").replace(/æ/g, "ae").replace(/ß/g, "ss");
    if (opdDoel() === "en") t = t.replace(/\bwon't\b/g, "will not").replace(/\bcan't\b/g, "can not").replace(/n't\b/g, " not").replace(/\b(\w+)'(m|re|ll|ve|d)\b/g, function (_, a, b) { return a + " " + { m: "am", re: "are", ll: "will", ve: "have", d: "would" }[b]; }).replace(/\b(it|that|she|he|what|where|here|there)'s\b/g, "$1 is");
    if (opdDoel() === "de") t = t.replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue");
    return t.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }
  function zsWoorden(t) { return zsNorm(t).replace(/[^\p{L}\p{N}']+/gu, " ").split(/\s+/).filter(Boolean); }
  // Alles wat goed is als één patroon: per zinsdeel de zin zelf of een andere formulering; je naam mag je anders schrijven
  function zsPatroon(delen, wie) {
    var namen = zsWoorden(wie || ""), heel = zsWoorden(delen.map(function (d) { return typeof d === "string" ? d : d[0]; }).join(" "));
    if (heel.every(function (w) { return namen.indexOf(w) >= 0; })) namen = [];   // alleen je naam: dan moet die kloppen
    var stuk = function (t) { return zsWoorden(t).map(function (w) { return namen.indexOf(w) >= 0 ? "(?<=^| )\\p{L}+(?= |$)" : w.replace(/'/g, " ?"); }).join(" ?"); };
    return new RegExp("^" + delen.map(function (d) { return typeof d === "string" ? stuk(d) : "(?:" + d.map(stuk).join("|") + ")"; }).filter(Boolean).join(" ?") + "$", "u");
  }
  function zsPlat(t) { return zsWoorden(t).join(" ").replace(/'/g, " ").replace(/ +/g, " ").trim(); }
  function zsCijfers(t, doel) {   // getypte cijfers worden het woord uit de voorbeeldzin
    return String(t).replace(/\d+/g, function (n) { var g = doel.split(/\s+/).filter(function (w) { return WOORDSCORE.vergelijk(w, n, opdDoel()).score === 100; })[0]; return g || n; });
  }
  // Getypt: precies goed? "zelfde", "kort", een andere goede zin, of null
  function zsPrecies(x, t) {
    var p = zsPlat(zsCijfers(t, x.doel));
    if (zsPatroon([x.doel], x.wie).test(p)) return "zelfde";
    if (x.kort && zsPatroon([x.kort], x.wie).test(p)) return "kort";
    if ((x.ook || []).some(function (z) { return zsPatroon([z], x.wie).test(p); })) return "ander";
    var d = altDelen(x.doel), l = [], i = 0;
    d.forEach(function (y) { l.push(x.doel.slice(i, y.i)); l.push([x.doel.substr(y.i, y.n)].concat(y.a)); i = y.i + y.n; });
    l.push(x.doel.slice(i));
    return d.length && zsPatroon(l, x.wie).test(p) ? "ander" : null;
  }
  // De fout die in de les bij deze zin hoort, als die in t zit (op zijn eigen plek in de zin)
  function zsBekend(x, t, gesproken) {
    if (!x.id || zsPrecies(x, t)) return null;
    var uit = null;
    OEFEN.SCENES.forEach(function (sc) { Object.keys(sc.versies).forEach(function (v) { sc.versies[v].forEach(function (b) { if (!uit && b.opts && opdGoed(b).es === x.id) uit = zsBekendBij(b, x, t, gesproken); }); }); });
    return uit;
  }
  // Hoor je het verschil? (Frans: un/une, premier/première wel; peux/peut niet)
  function zsHoorbaar(g, f) {
    if (g.length !== f.length) return true;
    return g.some(function (a, i) {
      var b = f[i], l = a.length > b.length ? a : b, k = l === a ? b : a; if (a === b) return false;
      if (opdDoel() === "fr" && (l === k + "e" || l === k + "es")) return /([ntdsz]|er)$/.test(k);
      if (opdDoel() === "fr" && (l === k + "ne" || l === k + "le" || (l === k + "z" && /ie$/.test(k)))) return true;   // bon/bonne, gentil/gentille
      return WOORDSCORE.vergelijk(a, b, opdDoel()).score < 100;
    });
  }
  function zsBekendBij(b, x, t, gesproken) {
    var o = b.opts.filter(function (y) { return y.k === "fout" && y.echt && y.echt.soort !== "mis" && y.echt.goed; })[0]; if (!o) return null;
    var nm = zsWoorden(OEFEN.GEBRUIKER.voor + " " + OEFEN.GEBRUIKER.achter), G = zsWoorden(o.echt.goed), F = zsWoorden(o.es), T = ["^"].concat(zsWoorden(t), "$"), a = 0, z = 0;
    while (a < G.length && a < F.length && G[a] === F[a]) a++;
    while (z < G.length - a && z < F.length - a && G[G.length - 1 - z] === F[F.length - 1 - z]) z++;
    var g = G.slice(a, G.length - z), f = F.slice(a, F.length - z); if (!g.length && !f.length) return null;
    if (gesproken && !zsHoorbaar(g, f)) return null;   // klinkt hetzelfde
    var voor = a ? G[a - 1] : "^", na = z ? G[G.length - z] : "$";
    var zit = function (s) {
      var q = [voor].concat(s, na);
      return T.some(function (_, i) { return i + q.length <= T.length && q.every(function (w, k) { return T[i + k] === w || (nm.indexOf(w) >= 0 && T[i + k] !== "$" && f.indexOf(T[i + k]) < 0); }); });
    };
    if (!zit(f) || zit(g)) return null;
    var wie = String(x.wie || "").trim().split(/\s+/), ik = wie[0] ? { voor: wie[0], achter: wie.slice(1).join(" ") || wie[0] } : null, nu = function (s) { return ik ? oefNaamIk(ik, s) : s; };
    return { zin: nu(o.es), echt: Object.assign({}, o.echt, { goed: nu(o.echt.goed) }), uitleg: null };
  }
  // Oordeel over een poging: vult z (goed, kort, ander, bijna, fk, wacht)
  function zelfOordeel(z, x, t) {
    var s = zelfScore(x.doel, t, x.wie), pr = z.spraak ? null : zsPrecies(x, t);
    z.score = s; z.bijna = z.wacht = false; z.kort = false; z.ander = null; z.fk = null;
    if (pr) { z.goed = true; z.kort = pr === "kort"; if (pr === "ander") z.ander = t; return; }
    z.kort = !!x.kort && s.score < 85 && zelfScore(x.kort, t, x.wie).score >= 85;
    z.ander = s.score >= 85 || z.kort ? null : zelfAnders(x, t);
    z.goed = s.score >= 85 || z.kort || !!z.ander;
    z.fk = zsBekend(x, t, !!z.spraak);
    if (z.fk) { z.goed = z.kort = false; z.ander = null; if (z.spraak && !z.res && !z.bf) { z.bf = true; z.wacht = true; } }
    else if (z.goed && !z.spraak) { z.lijk = z.ander || (z.kort ? x.kort : x.doel); z.goed = z.kort = false; z.ander = null; z.bijna = true; }
  }
  function zelfWacht(z, na) {
    var c = el("div", "card zelf-wacht"), k = el("div", "chips");
    c.appendChild(el("div", "", "👂 " + L(M5("Ik hoorde iets wat vaak misgaat. Misschien verstond de app je verkeerd. Zeg het nog eens.", "I heard something that often goes wrong. The app may have misheard you. Say it again.", "Ich habe etwas gehört, das oft falsch ist. Vielleicht hat die App dich falsch verstanden. Sag es noch einmal.", "J'ai entendu une erreur fréquente. L'application t'a peut-être mal compris. Redis-le.", "He oído algo que suele salir mal. Quizá la app te entendió mal. Dilo otra vez."))));
    c.appendChild(el("div", "nl", L(m("Ik hoorde", "I heard", "Ich habe gehört", "J'ai entendu")) + ": «" + z.t + "»"));
    c.appendChild(zsKaart(z));
    k.appendChild(btn("🎤 " + L(M5("Nog eens zeggen", "Say it again", "Noch einmal sagen", "Redire", "Decirlo otra vez")), "primary small zelf-nogeens", function () { z.t = null; z.wacht = false; render(); }));
    k.appendChild(btn(L(m("Ik zei het goed", "I said it right", "Ich habe es richtig gesagt", "Je l'ai bien dit")) + " ✓", "small zelf-welgoed", function () { z.wacht = false; na("fout"); z.zelfGoed = true; z.res = "hulp"; na("hulp", true); render(); }));
    c.appendChild(k); return c;
  }
  function zsKaart(z) { var k = oefFoutKaart(z.fk, { id: "" }), r = k.querySelector(".oef-kaart-knoppen"); if (r) r.remove(); return k; }
  // Verschil tussen jouw zin en de goede zin; hoofdletters en leestekens tellen niet als verschil
  function zsVerschil(a, b) {
    var A = String(a).split(/\s+/).filter(Boolean), B = String(b).split(/\s+/).filter(Boolean), k = function (w) { return zsPlat(w); }, p = 0, q = 0;
    while (p < A.length && p < B.length && k(A[p]) === k(B[p])) p++;
    while (q < A.length - p && q < B.length - p && k(A[A.length - 1 - q]) === k(B[B.length - 1 - q])) q++;
    var drie = function (X) { return [X.slice(0, p).join(" ") + (p ? " " : ""), X.slice(p, X.length - q).join(" "), (q ? " " : "") + X.slice(X.length - q).join(" ")]; };
    return { a: drie(A), b: drie(B) };
  }
