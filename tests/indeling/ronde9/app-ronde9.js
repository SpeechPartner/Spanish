  // ---------- Ronde 9: betrouwbaar vertalen en passende antwoorden in Gesprek (js/hulp.js) ----------
  function gVast(r) { return !!(r && r.text && (r.whole || r.bank || r.learned || r.sit || r.hulp || (r.sentences && r.sentences.every(function (x) { return x.vast || x.reis; })))) && !r.about; }
  function gBekend(w) {   // bestaat dit woord (zonder accenten) in de doeltaal?
    if (!gBekend.v || gBekend.l !== lang) {
      var o = Object.create(null), d = gDoelCode();
      LANGS.forEach(function (l) { Object.keys(REVS[l] || {}).forEach(function (x) { x.split(/\s+/).forEach(function (y) { o[GESPREKHULP.sleutel(y)] = 1; }); }); });
      SITUATIES.forEach(function (s) { s.r.forEach(function (r) { String(r[SIT_KOL[d]] || "").split(/\s+/).forEach(function (y) { o[GESPREKHULP.sleutel(y)] = 1; }); }); });
      gBekend.v = o; gBekend.l = lang;
    }
    return !!gBekend.v[w];
  }
  function gEigenWoord(w) { var D = DICTS[lang] || {}; if (!gEigenWoord.v || gEigenWoord.l !== lang) { var o = Object.create(null); Object.keys(D).forEach(function (x) { if (x.indexOf(" ") < 0) o[GESPREKHULP.sleutel(x)] = 1; }); gEigenWoord.v = o; gEigenWoord.l = lang; } return !!gEigenWoord.v[w]; }
  function gLek(raw, uit) { return GESPREKHULP.lek(raw, uit, gBekend, gEigenWoord); }
  var G_EN = { nl: /\s*,?\s+(en|maar|want|dus)\s+/i, en: /\s*,?\s+(and|but|because|so)\s+/i, de: /\s*,?\s+(und|aber|denn|also)\s+/i, fr: /\s*,?\s+(et|mais|car|donc)\s+/i, es: /\s*,?\s+(y|pero|porque|así que)\s+/i };
  var G_VOEG = [["y", "en", "and", "und", "et"], ["pero", "maar", "but", "aber", "mais"], ["porque", "want", "because", "denn", "car"], ["así que", "dus", "so", "also", "donc"]], G_TV = ["es", "nl", "en", "de", "fr"];
  // Je eigen zin vertalen; een halve vertaling (met woorden uit je eigen taal erin) telt niet als vertaling
  function gVertaalIk(raw) {
    var r = translateText(raw), d = gDoelCode(), ez = r && r.learned ? null : GESPREKHULP.vertaalEigen(raw, lang, d);
    if (ez && !(r && r.text && gVast(r))) return { text: ez, whole: true, hulp: true, missing: [] };
    if (r && r.text) {
      r = Object.assign({}, r, { maak: !gVast(r), text: gVast(r) ? r.text : GESPREKHULP.herstel(r.text, d, raw) });
      if (!gLek(raw, r.text).length && !GESPREKHULP.brij(r.text, d) && !GESPREKHULP.persoon(raw, r.text, lang, d)) return r;
    } else if (!r) r = { missing: [] };
    // In twee stukken proberen: "Ik kom uit Nederland" + "ik werk in de zorg"
    var p = raw.replace(/[.!]+$/, "").split(G_EN[lang]);
    if (p.length === 3 && p[0].split(/\s+/).length > 2 && p[2].split(/\s+/).length > 2) {
      var a = translateText(p[0] + "."), b = translateText(capSent(p[2]) + "."), i = G_TV.indexOf(lang), v = G_VOEG.filter(function (x) { return x[i] === p[1].toLowerCase(); })[0];
      if (v && a && b && a.text && b.text && !gLek(p[0], a.text).length && !gLek(p[2], b.text).length) {
        var t2 = b.text.replace(/^([¿¡]?)(\S+)/, function (h, q, w) { return q + (/^(I|I'\w+)$/.test(w) || (d === "de" && !/^(Ich|Es|Er|Sie|Wir|Das|Der|Die|Mein|Meine)$/.test(w)) ? w : w.charAt(0).toLowerCase() + w.slice(1)); });
        return { text: GESPREKHULP.herstel(a.text.replace(/[.!]+$/, "") + (d === "nl" || d === "en" || d === "de" || d === "fr" || v[0] !== "y" ? (v[0] === "y" ? " " : ", ") : " ") + (v[0] === "y" && d === "es" && /^h?i(?!e)/i.test(t2) ? "e" : v[G_TV.indexOf(d)]) + " " + t2, d, raw), grammar: true, parts: [], missing: [], delen: true, maak: true };
      }
    }
    // Twee delen met een komma: "Ik weet het niet zeker, misschien morgen"
    var q = raw.split(/,\s+/); if (q.length === 2 && q[0].split(/\s+/).length > 1 && q[1].split(/\s+/).length > 1) {
      var ka = translateText(q[0] + "."), kb = translateText(capSent(q[1])), goed = function (z, x) { return x && x.text && !gLek(z, x.text).length && !GESPREKHULP.brij(x.text, d); };
      if (goed(q[0], ka) && goed(q[1], kb)) return { text: GESPREKHULP.herstel(ka.text.replace(/[.!]+$/, "") + ". " + kb.text, d, raw), grammar: true, parts: [], missing: [], delen: true, maak: !(gVast(ka) && gVast(kb)) };
    }
    return { text: null, missing: [], half: true };
  }
  // Controle zonder vertaalmodel: terugvertaling en kernwoorden
  function gKeurIk(raw, r) {
    if (gVast(r) || r.maak === false) return {};
    var z = zekerheid(raw, r.nzOrig || r.text), mi = samenMist(raw, r.text), ka = typeof SAMEN !== "undefined" && (SAMEN.kapot(r.text, gDoelCode()) || GESPREKHULP.brij(r.text, gDoelCode()));
    return { maak: true, onzeker: !!((z && z.score < ZEKER_GRENS) || ka || GESPREKHULP.persoon(raw, r.text, lang, gDoelCode())), terug: z && z.terug ? z.terug : "", mist: mi };
  }
  function gTwijfelIk(b) { return !!(b.onzeker || (b.mist && b.mist.length) || (b.vreemd && b.vreemd.length)); }
  // Vertaling van wat de ander zegt: { text, soort: "vast" | "eigen" | "geen", lijkt }
  function gVertAnder(es) {
    var r = esToLang(es);
    if (r && r.text && r.about) return { text: "", soort: "geen", lijkt: r.es && r.tk !== true ? { es: r.es, m: r.text } : null };
    if (!r || !r.text || r.unsupported) return { text: "", soort: "geen" };
    return gVast(r) ? { text: r.text, soort: "vast" } : { text: sitDoel() === "es" ? GESPREKHULP.netjes(es, GESPREKHULP.beleefd(es, r.text, lang), lang) : GESPREKHULP.netjes(es, r.text, lang), soort: "eigen" };
  }
  // Wat de ander zegt, met het vertaalmodel erbij: dezelfde vergelijking als voor je eigen zinnen, maar andersom
  function gSamenAnder(bron, eigen) {
    var D = BERG_DOEL, wt = function (s) { return BETEKENIS.woorden(s, D); }, mist = function (t) { try { return KERNWOORD.mist(bron, D, t, lang); } catch (e) { return []; } };
    return BERG.vertaal(bron, D, lang).then(function (mod) {
      return Promise.all([BERG.vertaal(mod.text, lang, D), eigen ? BERG.vertaal(eigen, lang, D) : null]).then(function (tt) {
        var me = { tekst: mod.text, mist: mist(mod.text) }, ei = eigen ? { tekst: eigen, mist: mist(eigen) } : null;
        if (!ei) return { tekst: me.tekst, auto: true, mist: me.mist, onzeker: SAMEN.kapot(me.tekst, lang) || SAMEN.score(bron, tt[0].text, wt) < ZEKER_GRENS };
        var k = SAMEN.kies({ doel: lang, bron: bron, eigen: eigen, warn: false, terugEigen: tt[1].text, model: me.tekst, terugModel: tt[0].text, woorden: wt, vorm: false, vreemdEigen: [], vreemdModel: [], mistEigen: ei.mist.length, mistModel: me.mist.length });
        var een = k.eerst === "model" ? me : ei; if (een === me) { var bl = GESPREKHULP.beleefd(bron, me.tekst, D === "es" ? lang : ""); if (bl !== me.tekst) { me.tekst = bl; me.mist = mist(bl); } }
        return { tekst: een.tekst, auto: een === me, mist: een.mist, onzeker: !!k.onzeker, andere: k.staat === "verschil" ? (een === me ? ei : me).tekst : null };
      });
    });
  }
  // Niet uit de nagekeken zinnen? Dan staat dat erbij, ook als er geen twijfel is
  function gAuto() { return el("span", "berg-mini", " · " + T("automatisch")); }
  function gLetAnder(mist) {
    if (mist && mist.length && mist.every(function (x) { return x === "aanspreekvorm"; })) return L(m("Let op: misschien bedoelt de ander jou, en niet hij of zij.", "Note: the other person may mean you, not he or she.", "Achtung: Vielleicht meint die andere Person dich und nicht er oder sie.", "Attention : l'autre personne parle peut-être de toi, pas de lui ou d'elle."));
    mist = (mist || []).filter(function (x) { return x !== "aanspreekvorm"; }).map(function (x) { return x === "kloktijd" ? L(m("het tijdstip", "the time", "die Uhrzeit", "l'heure")) : x; });
    return mist && mist.length ? L(m("Let op: dit staat misschien niet in de vertaling: ", "Note: this may be missing from the translation: ", "Achtung: Das fehlt vielleicht in der Übersetzung: ", "Attention : ceci manque peut-être dans la traduction : ")) + "“" + mist.join(", ") + "”"
      : L(m("Let op: deze vertaling klopt misschien niet.", "Note: this translation may not be right.", "Achtung: Diese Übersetzung stimmt vielleicht nicht.", "Attention : cette traduction n'est peut-être pas juste."));
  }
  // Vult de vertaling onder een zin van de ander; komt het model later klaar, dan wordt alleen dit stukje bijgewerkt
  function gVulAnder(bt, zin, klas) {
    var v = gVertAnder(zin), D = BERG_DOEL; bt.innerHTML = ""; bt.className = klas + (v.text ? "" : " geen");
    var let_ = function (t) { bt.appendChild(el("div", "note onzeker", t)); };
    if (v.text) { bt.appendChild(document.createTextNode(v.text)); if (v.soort === "eigen") bt.appendChild(gAuto()); }
    else {
      bt.appendChild(document.createTextNode(L(m("Dit kan ik nog niet vertalen.", "I can't translate this yet.", "Das kann ich noch nicht übersetzen.", "Je ne sais pas encore traduire ceci."))));
      if (v.lijkt) bt.appendChild(el("div", "note", L(m("Lijkt op: ", "Similar to: ", "Ähnlich wie: ", "Ressemble à : ")) + v.lijkt.es + " = " + v.lijkt.m));
    }
    if (v.soort === "eigen") { var mi = []; try { mi = KERNWOORD.mist(zin, D, v.text, lang); } catch (e) {} if (mi.length) let_(gLetAnder(mi)); }
    if (v.soort === "vast" || !bergAan()) return v;
    if (BERG.staat().status !== "klaar") { bergWacht.push(function () { if (bt.isConnected) { gVulAnder(bt, zin, klas); var dk = document.querySelector(".g-download"); if (dk) dk.remove(); } }); return v; }
    var zet = function (k) {
      bt.innerHTML = ""; bt.className = klas + (k.auto ? " berg" : "");
      bt.appendChild(document.createTextNode(k.tekst)); bt.appendChild(gAuto());
      if (k.andere) bt.appendChild(el("div", "g-of", L(m("Of:", "Or:", "Oder:", "Ou :")) + " " + k.andere));
      if ((k.mist && k.mist.length) || k.onzeker) let_(gLetAnder(k.mist));
    };
    var sl = lang + "|" + zin; if (G_ANDER[sl]) { zet(G_ANDER[sl]); return { text: G_ANDER[sl].tekst, soort: "eigen" }; }
    if (!v.text) bt.textContent = T("Automatische vertaling wordt gemaakt…");
    metTijd(gSamenAnder(zin, v.text), 20000).then(function (k) { G_ANDER[sl] = k; if (bt.isConnected) zet(k); }, function () { if (bt.isConnected && !v.text) bt.textContent = T("Automatische vertaling mislukt."); });
    return v;
  }
  var G_ANDER = {};
  // Mist er een vertaling en staat het vertaalmodel nog niet op het toestel? Dan staat de download hier, niet alleen bij Instellingen
  function gDownload() {
    if (!bergAan() || BERG.staat().status === "klaar") return null;
    var d = el("div", "card g-download"); d.appendChild(el("div", "", L(m("Een vertaalmodel op je telefoon kan dit vaak wel. Daarna werkt het ook zonder internet.", "A translation model on your phone can often do this. After that it also works offline.", "Ein Übersetzungsmodell auf deinem Telefon kann das oft. Danach geht es auch ohne Internet.", "Un modèle de traduction sur ton téléphone y arrive souvent. Ensuite, il marche aussi hors ligne."))));
    var b = btn(bergKnopTekst(), "small berg-dl", bergDownload); b.disabled = BERG.staat().status === "bezig"; d.appendChild(b); return d;
  }
  // Je zin lukte niet: hij blijft in het tekstvak staan, met zinnen die erop lijken en de download
  function gMislukt(raw) { S.gMis = raw; S.note = T("Deze zin kan ik nog niet grammaticaal vertalen. Probeer een eenvoudiger zin."); if (gMode() === "tolk") S.tTekst = raw; else S.gTekst = raw;
    setTimeout(function () { var e = document.querySelector("#view .bad, main .bad"); if (e && e.scrollIntoView) e.scrollIntoView({ block: "center" }); }, 60); }
  function gMisBlok() {
    if (!S.gMis || !S.note) { S.gMis = null; return null; }
    var d = el("div", "g-mis"), r = []; try { r = typeof BEDOEL !== "undefined" ? BEDOEL.zoek(S.gMis, lang, 2, gDoelCode()) : []; } catch (e) {}
    if (r.length) {
      d.appendChild(el("div", "sec-title", L(m("Bedoel je deze zin?", "Do you mean this sentence?", "Meinst du diesen Satz?", "Tu veux dire cette phrase ?")))); var rij = el("div", "snel-rij");
      r.forEach(function (x) { var c = el("button", "snel"), mm = {}; c.type = "button"; mm[lang] = x.bron; c.appendChild(el("span", "snel-es", x.es)); c.appendChild(el("span", "snel-tr", x.bron)); c.onclick = function () { S.gMis = null; S.gTekst = S.tTekst = ""; gondKies({ es: x.es, m: mm }); }; rij.appendChild(c); });
      d.appendChild(rij);
    }
    var k = gDownload(); if (k) d.appendChild(k); return d.childNodes.length ? d : null;
  }
  // Antwoord met een open plek ("Ik kom uit …"): eerst aanvullen in het tekstvak
  function gOpen(o) {
    if (!o || !o.m || !/…/.test(o.es) || !/…/.test(L(o.m) || "")) return false;
    var tekst = L(o.m), tolk = gMode() === "tolk"; S.gVul = { es: o.es, m: tekst }; S.note = ""; S.gMis = null;
    if (tolk) S.tTekst = tekst; else { S.gWho = "ik"; S.gTekst = tekst; }
    render(); var i = document.getElementById(tolk ? "tIn" : "gIn"); if (i) { i.focus(); var p = tekst.indexOf("…"); try { i.setSelectionRange(p, p + 1); } catch (e) {} if (i.scrollIntoView) i.scrollIntoView({ block: "nearest" }); }
    return true;
  }
  // Aangevuld met een naam, getal of plaats: de zin uit de lijst met jouw woord erin
  function gIngevuld(raw) {
    var v = S.gVul; if (!v) return null;
    var rx = new RegExp("^" + v.m.split("…").map(function (x) { return x.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\\?[.]$/, "\\.?"); }).join("\\s*(.+?)\\s*") + "$", "i"), x = rx.exec(raw);
    if (!x || x.length !== 2 || /…/.test(x[1]) || !/^([A-ZÀ-Þ][\wÀ-ÿ'’-]*(\s+[A-ZÀ-Þ][\wÀ-ÿ'’-]*)*|\d[\d.,:]*)$/.test(x[1]) || gEigenWoord(GESPREKHULP.sleutel(x[1]))) return null;
    return v.es.replace("…", x[1]);
  }
  // "¿Con hielo o sin hielo?" wel, "¿Viene solo o acompañado?" niet: het eerste deel mag geen werkwoord hebben
  function gKeuzeKan(x) { var w = GESPREKHULP.sleutel(x).split(" "); w = w.slice(0, -(GESPREKHULP.sleutel(KEUZE[sitDoel()][1]).split(" ").length)); return w.length === 1 || /^(con|sin|para|en|a|de|un|una|el|la|los|las|met|zonder|om|in|op|voor|een|de|het|with|without|to|for|on|a|an|the|mit|ohne|zum|zur|im|am|fur|ein|eine|einen|der|die|das|avec|sans|pour|sur|au|une|le|les|du)$/.test(w[0]); }
  // Voorstellen voor een antwoord. zeker: de soort zin is herkend; anders antwoorden die altijd kunnen
  function gAntwoorden(text, boek, inGesprek, oud) {
    var d = sitDoel(), z = GESPREKHULP.zeker(text, d), b = boek.filter(function (o) { return !GESPREKHULP.persoonlijk(o.m); }), nr = function (l) { var g = {}; return l.filter(function (o) { var k = norm(o.es); if (g[k]) return false; g[k] = 1; return true; }).slice(0, 4); };
    var A = UI["Antwoord"], lab = function (o) { return { label: A, es: o.es, m: o.m, hulp: true }; };
    if (inGesprek && b.length) return nr(b.concat(z.map(lab)));
    if (z.length) return nr(z.map(lab));
    if (b.length) return nr(b);
    if (oud.length && !GESPREKHULP.ontkent(text, d)) return nr(oud);
    var kz = keuzeAntwoorden(GESPREKHULP.keuzeKaal(text, d)); if (kz.length && gKeuzeKan(kz[0])) return kz.map(function (x) { return { label: A, es: x, m: null }; });
    return nr(GESPREKHULP.algemeen(text, d, gondVorm()).map(lab));
  }
