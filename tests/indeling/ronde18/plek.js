  // ---- staan, liggen, zitten, hangen (ronde 18) ----
  // In het Duits blijft het werkwoord staan ("steht am Bahnhof"); in het Spaans, Engels en Frans is het "zijn" of "er is".
  var PLEK = DATA.plek.map(vijf).concat(PLAATS), ETEN = DATA.eten.map(rij), BEZIG = DATA.bezig.map(rij);
  function vijf(r) { var p = rij(r); return { nl: p[0], de: p[1], en: p[2], fr: p[3], es: p[4] }; }
  var VZ = { "in": ["in", "in", "dans", "en"], op: ["auf", "on", "sur", "en"], onder: ["unter", "under", "sous", "debajo de"], naast: ["neben", "next to", "à côté de", "al lado de"], achter: ["hinter", "behind", "derrière", "detrás de"], voor: ["vor", "in front of", "devant", "delante de"], tegenover: ["gegenüber", "opposite", "en face de", "enfrente de"], boven: ["über", "above", "au-dessus de", "encima de"], bij: ["bei", "by", "près de", "junto a"] };
  var STD = { nl: { sta: ["sta", "staat", "staan"], lig: ["lig", "ligt", "liggen"], zit: ["zit", "zit", "zitten"], hang: ["hang", "hangt", "hangen"] }, de: { sta: ["stehe", "stehst", "steht", "stehen"], lig: ["liege", "liegst", "liegt", "liegen"], zit: ["sitze", "sitzt", "sitzt", "sitzen"], hang: ["hänge", "hängst", "hängt", "hängen"], ben: ["bin", "bist", "ist", "sind"] } };
  var ADV = { nog: ["noch", "still", "encore", "todavía"], al: ["schon", "already", "déjà", "ya"], ook: ["auch", "also", "aussi", "también"], nu: ["jetzt", "now", "maintenant", "ahora"] };
  var GEBOUW = /^(winkel|apotheek|supermarkt|museum|bank|station|hotel|ziekenhuis|school|kerk|wc|toilet|bar|restaurant|markt|strand|centrum|bushalte|park|camping|receptie|ingang|uitgang|lift|trap|parkeerplaats|kamer|keuken|badkamer)$/;
  var npIx = {};
  function npLijst(l) {   // tekst -> naamwoord met lidwoord
    if (npIx[l]) return npIx[l]; var o = npIx[l] = Object.create(null);
    NW.forEach(function (n, i) { LW.forEach(function (d) { (l === "de" ? ["n", "d"] : ["n"]).forEach(function (nv) { np(l, { n: i, d: d }, nv).forEach(function (t) { var k = (l === "de" ? nv + ":" : "") + kaal(t); if (!o[k]) o[k] = { n: i, d: d }; }); }); }); });
    return o;
  }
  var VNW = { nl: { ik: 0, je: 1, jij: 1, u: 2, hij: 3, ze: 46, zij: 46, we: 5, wij: 5, het: 7 }, de: { ich: 0, du: 1, er: 3, sie: 46, wir: 5, es: 7 } };
  var DEVZ = { im: "in dem", beim: "bei dem", am: "an dem" };
  function plekLees(t, van) {   // tekst -> { v: vaste plek } of { p: voorzetsel, n: naamwoord } of { p, w: persoon }
    for (var i = 0; i < PLEK.length; i++) if (PLEK[i][van].split("|").some(function (x) { return kaal(x) === t; })) return { v: PLEK[i] };
    var q = t.split(" "), p = q[0], rest = q.slice(1).join(" "), k = null;
    if (van === "de") { if (DEVZ[p]) { rest = "dem " + rest; p = DEVZ[p].split(" ")[0]; } Object.keys(VZ).forEach(function (x) { if (VZ[x][0] === p) k = x; }); } else if (VZ[p]) k = p;
    if (!k || !rest) return null;
    var n = npLijst(van)[(van === "de" ? "d:" : "") + rest]; if (n) return n.d === "geen" ? null : { p: k, n: n };
    var w = van === "nl" ? { mij: 0, me: 0, je: 1, jou: 1, u: 2, hem: 3, haar: 4, ons: 5, hen: 6 }[rest] : { mir: 0, dir: 1, ihnen: 2, ihm: 3, ihr: 4, uns: 5 }[rest];
    return w == null ? null : { p: k, w: w };
  }
  function plekZeg(x, l) {
    if (x.v) { var o = x.v[l].split("|"); return l === "de" ? o[o.length - 1] : o[0]; }
    if (l === "nl") return x.p + " " + (x.n ? np("nl", x.n)[0] : ["mij", "je", "u", "hem", "haar", "ons", "hen"][x.w]);
    var vz = VZ[x.p][{ de: 0, en: 1, fr: 2, es: 3 }[l]], t;
    if (x.n) t = np(l, x.n, "d")[0]; else t = l === "de" ? P.de.d[x.w] : l === "en" ? P.en.o[x.w] : P[l].t[x.w];
    if (l === "de") return (vz + " " + t).replace(/^in dem /, "im ").replace(/^bei dem /, "beim ");
    if (l === "fr") return frPlak((vz + " " + t).replace(/\bde le /, "du ").replace(/\bde les /, "des "));
    if (l === "es" && x.n && x.p === "en") return "en " + t;
    return vz + " " + t;
  }
  function wieLees(t, van, mv) {
    var w = VNW[van][t]; if (w === 46) return { s: mv ? 6 : 4 }; if (w != null) return { s: w };
    if (van === "de" && t === "sie") return { s: mv ? 6 : 4 };
    var n = npLijst(van)[(van === "de" ? "n:" : "") + t]; return n && !/^(een|-|geen)$/.test(n.d) ? { s: n } : null;
  }
  function ding(s) { return isNp(s) && !NW[s.n].pers; }
  // Bouwt "X is op plek" / "waar is X" / "er is X op plek"
  function plekBouw(M, l) {
    var s = M.s, it = s === 7, p = isNp(s) ? (NW[s.n].mv ? 6 : 3) : it ? 3 : s, mv = p > 4, pl = M.pl ? plekZeg(M.pl, l) : "", ix = { de: 0, en: 1, fr: 2, es: 3 }[l], a = M.a ? (l === "nl" ? M.a : ADV[M.a][ix]) : "", nn = isNp(s) ? NW[s.n] : null, neg = M.neg;
    if (l === "es" || l === "fr" || l === "en") { if (nn && l === "en") mv = nn.en[1] === "p" || nn.mv && nn.en[1] !== "u"; else if (nn && nn[l][1] && (l === "en" ? nn.en[1] === "p" || nn.mv && nn.en[1] !== "u" : /[PQMF]/.test(nn[l][1]))) mv = true; else if (nn) mv = false; }
    var S, V2;
    if (l === "nl") { S = nn ? np("nl", s)[0] : it ? "het" : P.nl.s[s][0]; V2 = STD.nl[M.v][mv ? 2 : p === 0 || (p === 1 && (M.q || M.waar)) ? 0 : 1]; if (M.waar) return "waar " + V2 + " " + S; return M.q ? plak([V2, S, a, neg ? "niet" : "", pl]) : plak([S, V2, a, neg ? "niet" : "", pl]); }
    if (l === "de") {
      var vv = M.v; if (vv === "zit" && (nn && !nn.pers || it)) vv = "ben"; if (nn && GEBOUW.test(nn.nl[0])) vv = M.v === "lig" ? "lig" : "ben"; if (vv === "zit" && /Schule$/.test(pl)) vv = "ben";
      S = nn ? np("de", s, "n")[0] : it ? "es" : P.de.s[s][0]; V2 = STD.de[vv][s === 2 || mv ? 3 : p === 0 ? 0 : p === 1 ? 1 : 2];
      if (M.waar) return plak(["wo", V2, S, a]); return M.q ? plak([V2, S, a, neg ? "nicht" : "", pl]) : plak([S, V2, a, neg ? "nicht" : "", pl]);
    }
    if (l === "en") {
      S = nn ? np("en", s)[0] : it ? "it" : P.en.s[s][0]; V2 = p === 0 && !nn ? "am" : mv || !nn && (s === 1 || s === 2) ? "are" : "is"; var yet = a === "still" && neg;
      if (M.waar) return plak(["where", V2, S, a]);
      if (M.q) return plak([neg ? (V2 === "am" ? V2 : V2 + "n't") : V2, S, yet || a === "now" ? "" : a, pl, yet ? "yet" : a === "now" ? a : ""]);
      if (!nn && !neg) S += { am: "'m", are: "'re", is: "'s" }[V2]; else S += " " + V2 + (neg ? (V2 === "am" ? " not" : "n't") : "");
      return plak([S, yet || a === "now" ? "" : a, pl, yet ? "yet" : a === "now" ? a : ""]);
    }
    if (l === "fr") {
      S = nn ? np("fr", s)[0] : it ? "il" : P.fr.s[s][0]; V2 = nn ? (mv ? "sont" : "est") : ["suis", "es", "êtes", "est", "est", "sommes", "sont", "est"][s];
      if (M.waar) return nn ? plak(["où", V2, S, a]) : plak(["où", V2 + "-" + S, a]);
      var z = neg ? frPlak(plak([S, "ne", V2, a === "encore" ? "pas encore" : plak(["pas", a]), pl])) : frPlak(plak([S, V2, a, pl]));
      return M.q ? (/^(il|elle)/.test(z) ? "est-ce qu'" + z : "est-ce que " + z) : z;
    }
    S = nn ? np("es", s)[0] : ""; V2 = nn ? (mv ? "están" : "está") : ["estoy", "estás", "está", "está", "está", "estamos", "están", "está"][s]; var no = neg ? "no" : "";
    if (M.waar) return plak(["dónde", V2, S, a]); var na = a === "ahora" ? a : "", vr = na ? "" : a;
    return M.q ? plak([vr, no, V2, S, pl, na]) : plak([S, vr, no, V2, pl, na]);
  }
  function erBouw(M, l) {   // "Er staat een auto voor de deur"
    var s = M.s, iem = M.iem, mv = isNp(s) && NW[s.n].mv, pl = plekZeg(M.pl, l), geen = iem === "niemand" || isNp(s) && s.d === "geen", a = M.a, x;
    if (l === "nl") { x = iem || np("nl", s)[0]; var vn = STD.nl[M.v][mv ? 2 : 1]; return M.q ? plak([vn, "er", a, x, pl]) : plak(["er", vn, a, x, pl]); }
    if (l === "de") { x = iem ? { iemand: "jemand", niemand: "niemand" }[iem] : np("de", s, "n")[0]; var vd = STD.de[M.v === "zit" && !(iem || NW[s.n].pers) ? "ben" : M.v][mv ? 3 : 2], ad = a ? ADV[a][0] : ""; return M.q ? plak([vd, ad, x, pl]) : plak([pl, vd, ad, x]); }
    if (l === "en") { var me = isNp(s) && NW[s.n].en[1] === "p" || mv; x = iem ? { iemand: M.q ? "anybody" : "somebody", niemand: "nobody" }[iem] : geen ? "no " + NW[s.n].en[0] : np("en", s)[0]; if (!iem && !geen && /^(een|-)$/.test(s.d) && (mv || NW[s.n].en[1])) x = (M.q ? "any " : "some ") + NW[s.n].en[0]; var ae = a ? ADV[a][1] : "", bv = me ? "are" : "is"; return M.q ? plak([bv, "there", ae, x, pl]) : plak(["there", bv, ae, x, pl]); }
    if (l === "fr") { x = iem ? { iemand: "quelqu'un", niemand: "personne" }[iem] : np("fr", s)[0]; if (!iem && s.d === "-" && !mv) return ""; var af = a ? ADV[a][2] : "", zf = geen ? plak(["il n'y a", iem ? "" : "pas", af, x, pl]) : plak(["il y a", af, x, pl]); return M.q ? "est-ce qu'" + zf : zf; }
    x = iem ? { iemand: "alguien", niemand: "nadie" }[iem] : np("es", geen ? { n: s.n, d: "geen" } : s)[0]; if (geen && !iem) x = x.replace(/^(ningún|ninguna) /, "");
    return plak([geen ? "no" : "", "hay", a ? "" : "", x, pl]).replace(/^(no )?hay/, (a ? ADV[a][3] + " " : "") + "$1hay");
  }
  function plekVertaal(k, van, naar, vraag) {
    if (van !== "nl" && van !== "de") return null;
    var r = eetVraag(k, van, naar, vraag) || bezig(k, van, naar, vraag) || kleed(k, van, naar, vraag); if (r) return r;
    var W = k.split(" "), i, j, vi = -1, v = null, mv = false, wat = STD[van];
    for (i = 0; i < W.length && vi < 0; i++) for (var x in wat) if (x !== "ben" && wat[x].indexOf(W[i]) >= 0) { vi = i; v = x; mv = W[i] === wat[x][wat[x].length - 1]; }
    if (vi < 0) return null;
    var voor = W.slice(0, vi).join(" "), na = W.slice(vi + 1), M = null;
    // bijwoorden uit het achterste deel halen
    function haal(l) { var o = { a: "", neg: false, w: [] }; l.join(" ").replace(/\bnog steeds\b/, "nog").replace(/\bimmer noch\b/, "noch").split(" ").forEach(function (w) { var b = van === "nl" ? (ADV[w] ? w : null) : Object.keys(ADV).filter(function (q) { return ADV[q][0] === w; })[0]; if (w === (van === "nl" ? "niet" : "nicht")) o.neg = true; else if (b && !o.a) o.a = b; else o.w.push(w); }); return o; }
    var h = haal(na), w = h.w, er = van === "nl" ? "er" : "es";
    if (voor === (van === "nl" ? "waar" : "wo") && vraag) { var s0 = wieLees(w.join(" "), van, mv); return s0 ? net(plekBouw({ waar: true, v: v, s: s0.s, a: h.a }, naar), naar, true) : null; }
    if (van === "nl" && voor === "wie" && vraag) {   // "Wie zit er naast je?"
      var pw = plekLees(w.join(" ").replace(/^er /, ""), van); if (!pw || h.neg) return null; var pz = plekZeg(pw, naar);
      return net(naar === "de" ? plak(["wer", STD.de[v][2], pz]) : plak([{ en: "who is", fr: "qui est", es: "quién está" }[naar], pz]), naar, true);
    }
    function plaatsEr(l) {   // "een auto voor de deur"
      for (j = l.length - 1; j > 0; j--) { var t = l.slice(0, j).join(" "), p2 = plekLees(l.slice(j).join(" "), van); if (!p2) continue; if (/^(iemand|niemand|jemand)$/.test(t)) return { iem: t === "jemand" ? "iemand" : t, pl: p2 }; var n = npLijst(van)[(van === "de" ? "n:" : "") + t]; if (n && /^(een|-|geen)$/.test(n.d)) return { s: n, pl: p2 }; }
      return null;
    }
    if (voor === er || !voor && w[0] === er && van === "nl") { M = plaatsEr(voor ? w : w.slice(1)); if (!M || h.neg || !voor !== vraag) return null; M.v = v; M.q = vraag; M.a = h.a; r = erBouw(M, naar); return r ? net(r, naar, vraag) : null; }
    if (!voor) {
      if (!vraag) return null;
      if (van === "de") { M = plaatsEr(w); if (M) { M.v = v; M.q = true; M.a = h.a; r = erBouw(M, naar); return r ? net(r, naar, true) : null; } }
      for (j = 1; j < w.length; j++) { var s1 = wieLees(w.slice(0, j).join(" "), van, mv), p1 = plekLees(w.slice(j).join(" "), van); if (s1 && p1) return net(plekBouw({ q: true, v: v, s: s1.s, pl: p1, a: h.a, neg: h.neg }, naar), naar, true); }
      return null;
    }
    if (vraag) return null;
    var s2 = wieLees(voor, van, mv), p3 = plekLees(w.join(" "), van);
    if (s2 && p3) return net(plekBouw({ v: v, s: s2.s, pl: p3, a: h.a, neg: h.neg }, naar), naar, false);
    // "Op tafel ligt mijn boek", "Vor der Tür steht ein Auto"
    p3 = plekLees(voor, van); if (!p3) return null; if (van === "nl" && w[0] === "er") w = w.slice(1);
    var t2 = w.join(" "), n2 = npLijst(van)[(van === "de" ? "n:" : "") + t2], ie = { iemand: "iemand", niemand: "niemand", jemand: "iemand" }[t2];
    if (ie || n2 && /^(een|-|geen)$/.test(n2.d)) { r = erBouw({ v: v, s: n2, iem: ie, pl: p3, a: h.a }, naar); return r ? net(r, naar, false) : null; }
    s2 = wieLees(t2, van, mv); return s2 ? net(plekBouw({ v: v, s: s2.s, pl: p3, a: h.a, neg: h.neg }, naar), naar, false) : null;
  }
  // "Zitten er noten in?", "Er zit geen melk in": belangrijk bij een allergie
  function eetVraag(k, van, naar, vraag) {
    var m, waarin = null, geen = false, e = null, zoekE = function (t, i) { return ETEN.filter(function (x) { return x[i].toLowerCase() === t; })[0]; };
    if (van === "nl") {
      m = /^(?:zit|zitten) er (?:ook )?(geen )?(\S+) in(?: (.+))?$/.exec(k); if (m && !vraag) return null;
      if (!m) { m = /^er (?:zit|zitten) (?:ook )?(geen )?(\S+) in(?: (.+))?$/.exec(k); if (!m) { m = /^(?:zit|zitten) in (.+?) (geen )?(\S+)$/.exec(k); if (m) m = [m[0], m[2], m[3], m[1]]; } if (!m) return null; }
      e = zoekE(m[2], 0); geen = !!m[1]; if (m[3]) { waarin = npLijst("nl")[m[3]]; if (!waarin) return null; }
    } else {
      m = /^(?:ist|sind) (?:da )?(keine? |kein )?(\S+) (?:da)?(?:drin|drinnen|enthalten)$/.exec(k) || /^(?:da|es) (?:ist|sind) (keine? |kein )?(\S+) drin$/.exec(k); if (!m) return null; e = zoekE(m[2], 1); geen = !!m[1];
    }
    if (!e) return null; var mv = e[6] === "m", w = waarin && plekZeg({ p: "in", n: waarin }, naar);
    if (naar === "nl") return net(vraag ? plak([mv ? "zitten er" : "zit er", geen ? "geen" : "", e[0], "in"]) : plak([mv ? "er zitten" : "er zit", geen ? "geen" : "", e[0], "in"]), "nl", vraag);
    if (naar === "de") { var kn = geen ? (/^(Zwiebel|Butter|Milch|Laktose)$/.test(e[1]) || mv ? "keine" : "kein") : ""; return net(vraag ? plak([mv ? "sind" : "ist", w ? "" : "da", w || "", kn, e[1], w ? "" : "drin"]) : w ? plak([w, mv ? "sind" : "ist", kn, e[1]]) : plak(["da", mv ? "sind" : "ist", kn, e[1], "drin"]), "de", vraag); }
    var ww = waarin && np(naar, waarin)[0];
    if (naar === "en") { var b = ww || (vraag ? "this" : "it"), mvE = waarin && NW[waarin.n].en[1] === "p"; return net(vraag ? plak([mvE ? "do" : "does", b, geen ? "not" : "", "contain", e[2]]) : geen ? plak([b, "doesn't contain", e[2]]) : plak([b, "contains", e[2]]), "en", vraag); }
    if (naar === "fr") { var f = geen ? "il n'y a pas " + e[4] : "il y a " + e[3]; f = plak([f, w || "dedans"]); return net(vraag ? "est-ce qu'" + f : f, "fr", vraag); }
    return net(vraag ? plak([geen ? "no" : "", "lleva", e[5], ww || ""]) : plak([ww || "", geen ? "no" : "", "lleva", e[5]]), "es", vraag);
  }
  // "Ik zit te wachten", "Ze zijn aan het eten"
  function bezig(k, van, naar, vraag) {
    if (van !== "nl") return null;
    var m = /^(ik|je|jij|u|hij|ze|zij|we|wij) (?:nog |net )?(zit|zitten|sta|staat|staan|lig|ligt|liggen|ben|bent|is|zijn) (?:nog |net )?(te|aan het) (\S+)$/.exec(k), q = false;
    if (!m) { m = /^(zit|zitten|sta|staat|staan|lig|ligt|liggen|ben|bent|is|zijn) (je|jij|u|hij|ze|zij|we|wij) (te|aan het) (\S+)$/.exec(k); if (!m) return null; m = [m[0], m[2], m[1], m[3], m[4]]; q = true; }
    if (q !== vraag || (/^(ben|bent|is|zijn)$/.test(m[2]) !== (m[3] === "aan het"))) return null;
    if (/\b(nog|net)\b/.test(k)) return null;
    var b = BEZIG.filter(function (x) { return x[0] === m[4]; })[0]; if (!b) return null;
    var s = VNW.nl[m[1]]; if (s === 46) s = /en$|^zijn$/.test(m[2]) ? 6 : 4; var t;
    if (naar === "de") { t = b[1].split(",")[[0, 1, 3, 2, 2, 3, 3][s]]; var sd = P.de.s[s][0]; return net(q ? plak([t, sd, "gerade"]) : plak([sd, t, "gerade"]), "de", q); }
    if (naar === "en") { t = ["am", "are", "are", "is", "is", "are", "are"][s]; var se = P.en.s[s][0]; return net(q ? plak([t, se, b[2]]) : se + { am: "'m", are: "'re", is: "'s" }[t] + " " + b[2], "en", q); }
    if (naar === "fr") { t = plak([P.fr.s[s][0], ["suis", "es", "êtes", "est", "est", "sommes", "sont"][s], "en train", "de", b[3]]); t = frPlak(t); return net(q ? (/^(il|elle)/.test(t) ? "est-ce qu'" : "est-ce que ") + t : t, "fr", q); }
    t = plak([["estoy", "estás", "está", "está", "está", "estamos", "están"][s], b[4]]); return net(t, "es", q);
  }
  // "De jas staat je goed", "Deze broek zit te strak"
  var MAAT = { strak: ["eng", "tight", "serré", "serrée", "estrecho"], ruim: ["weit", "loose", "large", "large", "ancho"], wijd: ["weit", "loose", "large", "large", "ancho"], los: ["weit", "loose", "large", "large", "ancho"], kort: ["kurz", "short", "court", "courte", "corto"], lang: ["lang", "long", "long", "longue", "largo"] };
  function kleed(k, van, naar, vraag) {
    if (van !== "nl") return null;
    var m = /^(.+) (staat|staan) (me|mij|je|jou|u|hem|haar) (goed|heel goed|erg goed|mooi|niet|niet goed)$/.exec(k), q = false, g, n, w, neg, mv;
    if (!m) { m = /^(staat|staan) (.+) (me|mij|je|jou|u|hem|haar) (goed|mooi)$/.exec(k); if (m) { m = [m[0], m[2], m[1], m[3], m[4]]; q = true; } }
    if (m && q === vraag) {
      w = { me: 0, mij: 0, je: 1, jou: 1, u: 2, hem: 3, haar: 4 }[m[3]]; neg = /niet/.test(m[4]); var dat = /^(dat|dit|het)$/.test(m[1]); n = dat ? null : npLijst("nl")[m[1]]; if (!dat && !n) return null;
      mv = function (l) { return n ? /[pPQMF]/.test(NW[n.n][l][1] || "") : false; };
      if (naar === "de") return net(q ? plak([mv("de") ? "stehen" : "steht", n ? np("de", n, "n")[0] : "das", P.de.d[w], "gut"]) : plak([n ? np("de", n, "n")[0] : "das", mv("de") ? "stehen" : "steht", P.de.d[w], neg ? "nicht" : /heel|erg/.test(m[4]) ? "sehr gut" : "gut"]), "de", q);
      if (naar === "en") { var ne = n ? np("en", n)[0] : "that", p2 = n && (NW[n.n].en[1] === "p" || NW[n.n].mv); return net(q ? plak([p2 ? "do" : "does", ne, "suit", P.en.o[w]]) : plak([ne, neg ? (p2 ? "don't suit" : "doesn't suit") : p2 ? "suit" : "suits", P.en.o[w]]), "en", q); }
      if (naar === "fr") { var nf = n ? np("fr", n)[0] : "ça", pf = P.fr.d[w], vf = mv("fr") ? "vont" : "va", zf = neg ? plak([nf, "ne", pf, vf, "pas"]) : plak([nf, pf, vf, /heel|erg/.test(m[4]) ? "très bien" : "bien"]); return net(q ? "est-ce que " + zf : zf, "fr", q); }
      return net(plak([n && !q ? np("es", n)[0] : "", neg ? "no" : "", P.es.d[w], mv("es") ? "quedan" : "queda", neg ? "bien" : /heel|erg/.test(m[4]) ? "muy bien" : "bien", n && q ? np("es", n)[0] : ""]), "es", q);
    }
    m = /^(.+) (?:zit|zitten|is|zijn) (me |mij )?te (strak|ruim|wijd|los|kort|lang)$/.exec(k); if (!m || vraag) return null;
    n = npLijst("nl")[m[1]]; if (!n || KLEED.split(" ").indexOf(NW[n.n].nl[0]) < 0) return null; g = MAAT[m[3]];
    if (naar === "de") return net(plak([np("de", n, "n")[0], NW[n.n].de[1] === "p" ? "sind" : "ist", m[2] ? "mir" : "", "zu", g[0]]), "de", false);
    if (naar === "en") return net(plak([np("en", n)[0], NW[n.n].en[1] === "p" || NW[n.n].mv ? "are" : "is", "too", g[1], m[2] ? "for me" : ""]), "en", false);
    var gf = NW[n.n].fr[1], ge = NW[n.n].es[1];
    if (naar === "fr") return net(plak([np("fr", n)[0], /[PQ]/.test(gf) ? "sont" : "est", "trop", (/[fQ]/.test(gf) ? g[3] : g[2]) + (/[PQ]/.test(gf) ? "s" : "")]), "fr", false);
    return net(plak([np("es", n)[0], "me", /[MF]/.test(ge) ? "quedan" : "queda", "demasiado", g[4].replace(/o$/, /[fF]/.test(ge) ? "a" : "o") + (/[MF]/.test(ge) ? "s" : "")]), "es", false);
  }
