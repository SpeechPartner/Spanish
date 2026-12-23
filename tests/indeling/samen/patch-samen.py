#!/usr/bin/env python3
# Samen vertalen (22-12-2026, testversie): de eigen vertaler en het vertaalmodel controleren elkaar (js/samen.js).
# Werkt alleen als het model gedownload is; anders blijft alles zoals het was. Draait na patch-teamreview.py.
import os, sys
D = sys.argv[1]; HIER = os.path.dirname(os.path.abspath(__file__))
def lees(p): return open(p, encoding="utf8").read()
def schrijf(p, t): open(p, "w", encoding="utf8").write(t)
P = lambda *x: os.path.join(D, *x)
A, C, H, SW, B = P("js", "app.js"), P("js", "content.js"), P("index.html"), P("sw.js"), P("js", "berg.js")
T = {p: lees(p) for p in (A, C, H, SW, B)}
if "function samenVraag" in T[A]: sys.exit("patch-samen: al gedaan")
DEEL = os.path.exists(P("js", "doeltaal.js"))   # de apps voor Duits, Frans, Engels en Nederlands delen hun code; daar hoort openplek-talen.js bij en niet de Spaanse woordcontrole
def v(p, a, b, n=1):
    k = T[p].count(a)
    if k != n: sys.exit("patch-samen: %s: %d keer (verwacht %d): %r" % (os.path.basename(p), k, n, a[:90]))
    T[p] = T[p].replace(a, b)
BST = ["openplek.js", "kernwoorden.js", "bedoel-zinnen.js"] + (["openplek-talen.js"] if DEEL else ["spaans-woorden.js"]) + ["bedoel.js", "samen.js"]
v(H, '<script src="js/reiszinnen.js"></script>', '<script src="js/reiszinnen.js"></script>' + "".join('\n<script src="js/%s"></script>' % f for f in BST))
v(SW, '  "./js/reiszinnen.js",\n', '  "./js/reiszinnen.js",\n' + "".join('  "./js/%s",\n' % f for f in BST))
for f in BST: schrijf(P("js", f), lees(os.path.join(HIER, f)))
# Zegt de bron u, dan zet de app de jij-vorm van het model om naar de u-vorm (de omweg via het Engels kent geen u)
v(B, "      res.vorm = aanspreek(tekst, res.text, van, naar);", """      var vb = vorm(tekst, van);
      if (naar === "es" && root.SAMEN) res.text = root.SAMEN.netjes(res.text);
      if (naar === "es" && vb && (vb.soort === "u" || vb.soort === "u/jullie") && root.SAMEN) res.text = root.SAMEN.beleefd(res.text);
      res.vorm = aanspreek(tekst, res.text, van, naar);""")

v(A, "  // Blok in Vertalen en in de uitleg van een bericht\n  function bergBlok(", '''  // ---- Samen vertalen: eigen vertaler en vertaalmodel vergelijken (js/samen.js) ----
  function samenKan() { return typeof SAMEN !== "undefined" && bergAan() && BERG.staat().status === "klaar"; }
  function samenNodig(r) { return !!(r && r.text && !r.whole && !r.bank && !r.learned && !r.sit && !r.sentences); }
  // Woorden in het Spaans die in geen enkele woordenlijst van de app staan: het model verzint soms een woord (js/spaans-woorden.js)
  function samenVreemd(es, bron) {
    if (typeof ES_WOORDEN === "undefined" || !es) return [];
    try { return ES_WOORDEN.onbekend(es, bron, function (w) { return typeof DICTS !== "undefined" && !!DICTS[lang] && Object.prototype.hasOwnProperty.call(DICTS[lang], w); }); } catch (e) { return []; }
  }
  function samenVreemdNoot(v) {
    var w = v.map(function (x) { return "“" + x + "”"; }).join(", "), een = v.length === 1;
    return el("div", "note onzeker vreemd", L(een ? m("Let op: het woord " + w + " ken ik niet. Misschien bestaat het niet. Controleer deze zin.", "Note: I don't know the word " + w + ". It may not exist. Check this sentence.", "Achtung: Das Wort " + w + " kenne ich nicht. Vielleicht gibt es das nicht. Prüfe diesen Satz.", "Attention : je ne connais pas le mot " + w + ". Il n'existe peut-être pas. Vérifie cette phrase.")
      : m("Let op: de woorden " + w + " ken ik niet. Misschien bestaan ze niet. Controleer deze zin.", "Note: I don't know the words " + w + ". They may not exist. Check this sentence.", "Achtung: Die Wörter " + w + " kenne ich nicht. Vielleicht gibt es sie nicht. Prüfe diesen Satz.", "Attention : je ne connais pas les mots " + w + ". Ils n'existent peut-être pas. Vérifie cette phrase.")));
  }
  // Kernwoorden (pijn, niet, getallen, links...) die in het Spaans ontbreken (js/kernwoorden.js)
  function samenMist(bron, es) { try { return typeof KERNWOORD !== "undefined" ? KERNWOORD.mist(bron, lang, es, BERG_DOEL) : []; } catch (e) { return []; } }
  function samenMistN(bron, x) { return x.mist.length + (typeof KERNWOORD !== "undefined" && KERNWOORD.omgekeerd(bron, lang, x.tekst, BERG_DOEL) ? 1 : 0); }
  function samenMistNoot(v) {
    v = v.filter(function (x) { return x !== "aanspreekvorm"; }).map(function (x) { return x === "kloktijd" ? L(m("het tijdstip", "the time", "die Uhrzeit", "l'heure")) : x; });
    return !v.length ? document.createTextNode("") : el("div", "note onzeker mist", T("Let op: dit deel van je zin staat misschien niet in de vertaling: {w}").replace("{w}", "“" + v.join(", ") + "”")); }
  // "Bedoel je deze zin?" (js/bedoel.js): nagekeken zinnen die lijken op wat je typte. onzeker: ook bij minder gelijkenis tonen
  function bedoelIn(d, bron, eigen, onzeker) {
    d.innerHTML = ""; if (typeof BEDOEL === "undefined") return;
    var r = []; try { r = BEDOEL.zoek(bron, lang, 2, BERG_DOEL); } catch (e) {}
    r = r.filter(function (x) { return norm(x.es) !== norm(eigen || "") && (onzeker || x.score >= 0.85); }); if (!r.length) return;
    d.appendChild(el("div", "samen-of", L(m("Bedoel je deze zin?", "Do you mean this sentence?", "Meinst du diesen Satz?", "Tu veux dire cette phrase ?"))));
    r.forEach(function (x) {
      var rij = el("div", "line-row"), tx = el("div", "txt"); tx.appendChild(el("div", "nl", x.bron)); tx.appendChild(el("div", "es", x.es)); rij.appendChild(tx);
      rij.appendChild(speakBtn(x.es)); rij.appendChild(toonKnop(x.es, x.bron)); rij.appendChild(sterKnop(x.es, x.bron)); d.appendChild(rij);
    });
  }
  // Geeft { staat, eerst, tekst, terug, andere: { tekst, terug } }; eigen mag leeg zijn (dan alleen het model, met terugvertaling)
  function samenVraag(bron, eigen, warn) {
    var wt = function (s) { if (typeof KERNWOORD !== "undefined") s = KERNWOORD.gelijk(s, lang); return typeof BETEKENIS !== "undefined" ? BETEKENIS.woorden(s, lang) : norm(s).split(" "); };
    return BERG.vertaal(bron, lang, BERG_DOEL).then(function (mod) {
      return Promise.all([BERG.vertaal(mod.text, BERG_DOEL, lang), eigen ? BERG.vertaal(eigen, BERG_DOEL, lang) : null]).then(function (tt) {
        var me = { tekst: mod.text, terug: tt[0].text, model: true }, ei = eigen ? { tekst: eigen, terug: tt[1].text } : null;
        me.vreemd = samenVreemd(me.tekst, bron); if (ei) ei.vreemd = samenVreemd(ei.tekst, bron);
        me.mist = samenMist(bron, me.tekst); if (ei) ei.mist = samenMist(bron, ei.tekst);
        var k = ei ? SAMEN.kies({ doel: BERG_DOEL, bron: bron, eigen: eigen, warn: warn, terugEigen: ei.terug, model: me.tekst, terugModel: me.terug, woorden: wt, vorm: !!mod.vorm, vreemdEigen: ei.vreemd, vreemdModel: me.vreemd, mistEigen: samenMistN(bron, ei), mistModel: samenMistN(bron, me) })
          : { staat: "alleen", eerst: "model", onzeker: SAMEN.kapot(me.tekst, BERG_DOEL) || SAMEN.score(bron, me.terug, wt) < ZEKER_GRENS };
        var een = k.eerst === "model" ? me : ei;
        return { staat: k.staat, eerst: k.eerst, tekst: een.tekst, terug: een.terug, onzeker: !!k.onzeker, vreemd: k.staat === "eens" ? [] : een.vreemd, mist: een.mist, res: mod, andere: k.kapot || (een === me ? ei : me) && (een === me ? ei : me).mist.indexOf("kloktijd") >= 0 ? null : k.staat === "verschil" || k.staat === "zelfde" ? (een === me ? ei : me) : null };
      });
    });
  }
  // Duurt het vergelijken te lang (trage telefoon), dan gaat de app door met de eigen vertaling
  function metTijd(p, ms) { return Promise.race([p, new Promise(function (_, nee) { setTimeout(function () { nee(new Error("te lang")); }, ms); })]); }
  function samenLet() { return L(m("Let op: deze vertaling past misschien niet. Kijk naar de terugvertaling.", "Note: this translation may not fit. Check the back-translation.", "Achtung: Diese Übersetzung passt vielleicht nicht. Sieh dir die Rückübersetzung an.", "Attention : cette traduction ne convient peut-être pas. Regarde la retraduction.")); }
  function samenTerug(t) { return el("div", "nl samen-terug", L(m("Terugvertaald: ", "Translated back: ", "Zurückübersetzt: ", "Retraduit : ")) + "“" + t + "”"); }
  function samenAndere(a, bron) {
    var d = el("div", "samen-andere"), rij = el("div", "line-row"), tx = el("div", "txt");
    tx.appendChild(el("div", "samen-of", L(m("Of:", "Or:", "Oder:", "Ou :"))));
    tx.appendChild(el("div", "es", a.tekst)); tx.appendChild(samenTerug(a.terug)); if (a.vreemd && a.vreemd.length) tx.appendChild(samenVreemdNoot(a.vreemd)); if (a.mist && a.mist.length) tx.appendChild(samenMistNoot(a.mist)); rij.appendChild(tx);
    rij.appendChild(speakBtn(a.tekst)); rij.appendChild(toonKnop(a.tekst, bron, true)); d.appendChild(rij);
    return d;
  }
  // Eén zin in Vertalen: w bevat de vertaling en de opmerkingen; bij een andere eerste keus krijgt gekozen() de tekst
  function samenIn(w, bron, eigen, gekozen, klaar) {
    if (!samenKan()) return;
    var bezig = el("div", "nl samen-bezig", L(m("Vertalingen vergelijken…", "Comparing translations…", "Übersetzungen werden verglichen…", "Comparaison des traductions…")));
    w.appendChild(bezig);
    metTijd(samenVraag(bron, eigen, !!w.querySelector(".onzeker")), 15000).then(function (k) {
      if (!w.isConnected) return;
      bezig.remove(); w.dataset.samen = k.staat;
      if (klaar) setTimeout(function () { klaar(k); }, 0);
      if (k.staat === "eens") {
        Array.prototype.forEach.call(w.querySelectorAll(".onzeker"), function (n) { n.remove(); });
        if (k.mist.length) w.appendChild(samenMistNoot(k.mist)); else w.appendChild(el("div", "nl samen-eens", "✓ " + L(m("Twee vertalers komen op hetzelfde uit.", "Two translators agree.", "Zwei Übersetzer kommen zum selben Ergebnis.", "Deux traducteurs sont d'accord."))));
      } else if (k.staat === "zelfde") {
        if (k.tekst !== eigen) { w.innerHTML = ""; w.appendChild(el("div", "es", k.tekst)); w.appendChild(samenTerug(k.terug)); gekozen(k.tekst); }
        if (k.tekst === eigen) Array.prototype.forEach.call(w.querySelectorAll(".onzeker"), function (n) { n.remove(); });
        if (k.mist.length) w.appendChild(samenMistNoot(k.mist)); if (k.vreemd.length) w.appendChild(samenVreemdNoot(k.vreemd)); else if (k.onzeker) w.appendChild(el("div", "note onzeker", samenLet()));
        if (k.andere) { var de = document.createElement("details"), su = document.createElement("summary"); de.className = "uitleg-meer";
        su.textContent = L(m("Andere vertaling", "Another translation", "Andere Übersetzung", "Autre traduction")); de.appendChild(su); de.appendChild(samenAndere(k.andere, bron)); w.appendChild(de); }
      } else {
        w.innerHTML = "";
        w.appendChild(el("div", "es", k.tekst)); w.appendChild(samenTerug(k.terug)); if (k.mist.length) w.appendChild(samenMistNoot(k.mist)); if (k.vreemd.length) w.appendChild(samenVreemdNoot(k.vreemd)); w.appendChild(samenAndere(k.andere, bron));
        w.appendChild(el("div", "note onzeker", L(m("De twee vertalers zijn het niet eens. Kies de zin waarvan de terugvertaling het best past.", "The two translators disagree. Choose the sentence whose back-translation fits best.", "Die zwei Übersetzer sind sich nicht einig. Wähle den Satz, dessen Rückübersetzung am besten passt.", "Les deux traducteurs ne sont pas d'accord. Choisis la phrase dont la retraduction convient le mieux."))));
        if (k.tekst !== eigen) gekozen(k.tekst);
      }
    }, function () { bezig.remove(); });
  }
  // Blok in Vertalen en in de uitleg van een bericht
  function bergBlok(''')
# Alleen het model: terugvertaling erbij, en een waarschuwing als die niet past
v(A, '''      var n = bergNoot(res); if (n) d.appendChild(el("div", "note onzeker", n));
      var row = el("div", "row"); row.appendChild(naar === BERG_DOEL ?''', '''      var n = bergNoot(res); if (n) d.appendChild(el("div", "note onzeker", n));
      if (naar === BERG_DOEL && samenKan()) samenVraag(tekst, "", false).then(function (k) {
        var na = d.querySelector(".berg-label") || d.firstChild; if (!d.isConnected || !na) return;
        var t = samenTerug(k.terug); na.parentNode.insertBefore(t, na.nextSibling);
        if (k.mist.length) t.parentNode.insertBefore(samenMistNoot(k.mist), t.nextSibling);
        if (k.vreemd.length || k.onzeker) t.parentNode.insertBefore(k.vreemd.length ? samenVreemdNoot(k.vreemd) : el("div", "note onzeker", samenLet()), t.nextSibling);
      }, function () {});
      var row = el("div", "row"); if (naar === BERG_DOEL) row.appendChild(toonKnop(res.text, tekst, true)); row.appendChild(naar === BERG_DOEL ?''')

# Vertalen: één zin
v(A, '''      box.appendChild(el("div", "es", r.text));
      if (!r.whole && !r.bank && !r.learned) { var zs = zekerNoot(box, invoerT, r.nzOrig || r.text);''', '''      var zw = el("div", "zin-blok"), nu = r.text; box.appendChild(zw);
      zw.appendChild(el("div", "es", r.text));
      if (!r.whole && !r.bank && !r.learned) { var zs = zekerNoot(zw, invoerT, r.nzOrig || r.text);''')
v(A, '''      var row = el("div", "row");
      row.appendChild(speakBtn(r.text));
      row.appendChild(toonKnop(r.text, invoerT, !!box.querySelector(".onzeker")));
      row.appendChild(sterKnop(r.text, invoerT));
      box.appendChild(row);
      box.appendChild(meldBlok({ zin: invoerT, vert: r.text, van: lang, naar: BERG_DOEL, bron: "app" }));''', '''      var onder = el("div"); box.appendChild(onder);
      var vulOnder = function () {
        onder.innerHTML = ""; var row = el("div", "row");
        row.appendChild(speakBtn(nu));
        row.appendChild(toonKnop(nu, invoerT, function () { return !!box.querySelector(".onzeker"); }));
        row.appendChild(sterKnop(nu, invoerT));
        onder.appendChild(row);
        onder.appendChild(meldBlok({ zin: invoerT, vert: nu, van: lang, naar: BERG_DOEL, bron: nu === r.text ? "app" : "automatisch" }));
      };
      vulOnder();
      var bd = el("div", "samen-andere bedoel"); zw.after(bd);
      var vastR = r.whole || r.bank || r.learned || r.reis;
      if (!vastR) bedoelIn(bd, invoerT, nu, !!zw.querySelector(".onzeker"));
      if (samenNodig(r)) samenIn(zw, invoerT, r.text, function (t) { nu = t; vulOnder(); }, function (k) {
        if (vastR || (k.staat === "eens" && !k.mist.length)) bd.innerHTML = ""; else bedoelIn(bd, invoerT, nu, !!zw.querySelector(".onzeker"));
      });''')
# Geen eigen vertaling: eerst de zin die erop lijkt
v(A, '''      box.appendChild(el("div", "nl", T("Deze zin kan ik nog niet grammaticaal vertalen. Woord voor woord:")));
      if (bergAan()) box''', '''      var bd0 = el("div", "samen-andere bedoel boven"); box.appendChild(bd0); bedoelIn(bd0, invoerT, "", true);
      box.appendChild(el("div", "nl", T("Deze zin kan ik nog niet grammaticaal vertalen. Woord voor woord:")));
      if (bergAan()) box''')
v(A, '''    if (z.terug) {
      // komt een stuk''', '''    var kwijt = samenMist(bron, uit);
    if (kwijt.length) { box.appendChild(samenMistNoot(kwijt)); z.score = Math.min(z.score, 0.4); }
    if (z.terug && !kwijt.length) {
      // komt een stuk''')
# Vertalen: meer zinnen
v(A, '''        if (x.text) { box.appendChild(el("div", "es", x.text)); if (!x.vast) zekerNoot(box, x.src, x.text); if (!x.reis) valseHint(box, x.src); return; }''', '''        if (x.text) {
          var zw = el("div", "zin-blok"); box.appendChild(zw); zw.appendChild(el("div", "es", x.text));
          if (!x.vast) zekerNoot(zw, x.src, x.text); if (!x.reis) valseHint(box, x.src);
          if (!x.vast) samenIn(zw, x.src, x.text, function (t) { x.text = t; vulZinnen(); });
          return;
        }''')
i = T[A].index('      var okt = r.sentences.filter('); j = T[A].index("      return;\n", i)
T[A] = T[A][:i] + '''      var onderZ = el("div"); box.appendChild(onderZ); vulZinnen();
      function vulZinnen() {
        if (!onderZ) return;
        var ok = r.sentences.filter(function (x) { return x.text; }), okt = ok.map(function (x) { return x.text; }).join(" ");
        onderZ.innerHTML = ""; if (!okt) return;
        var rw = el("div", "row"); rw.appendChild(speakBtn(okt)); rw.appendChild(toonKnop(okt, invoerT, function () { return !!box.querySelector(".onzeker"); })); rw.appendChild(sterKnop(okt, invoerT)); onderZ.appendChild(rw);
        onderZ.appendChild(meldBlok({ zin: ok.map(function (x) { return x.src; }).join(" "), vert: okt, van: lang, naar: BERG_DOEL, bron: "app" }));
      }
''' + T[A][j:]
v(A, 'toonGroot(es, eigen || "", onzeker);', 'toonGroot(es, eigen || "", typeof onzeker === "function" ? onzeker() : onzeker);')

# Chat: jouw zin. Vergelijken vóór het voorlezen; heeft de eigen vertaler niets, dan vult het model in
v(A, '''    if (!raw) { S.note = T("Typ eerst iets."); render(); return; }
    var r = translateText(raw);''', '''    if (!raw) { S.note = T("Typ eerst iets."); render(); return; }
    if (samenKan() && gIkZegt(raw)) {
      S.chatStartTurn = S.convo[S.convo.length - 1]; vt.value = ""; document.getElementById("transOut").hidden = true; render(); scrollGesprekEnd(); return;
    }
    var r = translateText(raw);''')
v(A, '''    if (bijOptie(false)) return true;
    var r = translateText(raw);
    if (!r || !r.text) {
      S.note = (r && r.missing''', '''    if (bijOptie(false)) return true;
    var r = translateText(raw);
    if (samenKan() && (!r || !r.text || samenNodig(r))) {
      var beurt = { me: true, es: r && r.text ? r.text : "…", src: raw, missing: [], wacht: true };
      S.convo.push(beurt); S.note = "";
      var klaar = function () { beurt.wacht = false; render(); scrollGesprekEnd(); };
      metTijd(samenVraag(raw, r && r.text ? r.text : "", !!(r && r.text && samenWarn(raw, r))), r && r.text ? 5000 : 15000).then(function (k) {
        if (S.convo.indexOf(beurt) < 0) return;
        beurt.es = k.tekst; beurt.terug = k.terug; beurt.auto = k.eerst === "model"; beurt.onzeker = k.onzeker; beurt.vreemd = k.vreemd; beurt.mist = k.mist; if (k.staat === "verschil") beurt.andere = k.andere;
        speak(beurt.es); klaar();
      }, function () {
        if (S.convo.indexOf(beurt) < 0) return;
        if (r && r.text) speak(beurt.es);
        else { S.convo.splice(S.convo.indexOf(beurt), 1); S.note = T("Deze zin kan ik nog niet grammaticaal vertalen. Probeer een eenvoudiger zin."); }
        klaar();
      });
      return true;
    }
    if (!r || !r.text) {
      S.note = (r && r.missing''')
v(A, "  function gIkZegt(raw) {", '''  function samenWarn(bron, r) { var z = zekerheid(bron, r.nzOrig || r.text); return !!z && z.score < ZEKER_GRENS; }
  // Regel onder een vertaling in chat en tolkmodus: vergelijken, terugvertaling en de andere mogelijkheid
  function samenRegel(x, bron) {
    var d = el("div", "samen-regel");
    if (x.wacht) d.appendChild(el("div", "nl", L(m("Vertalingen vergelijken…", "Comparing translations…", "Übersetzungen werden verglichen…", "Comparaison des traductions…"))));
    else if (x.terug && (x.andere || x.auto || (x.vreemd && x.vreemd.length) || (x.mist && x.mist.length))) {
      d.appendChild(samenTerug(x.terug));
      if (x.mist && x.mist.length) d.appendChild(samenMistNoot(x.mist));
      if (x.vreemd && x.vreemd.length) d.appendChild(samenVreemdNoot(x.vreemd));
      else if (x.onzeker) d.appendChild(el("div", "note onzeker", samenLet()));
      if (x.andere) d.appendChild(samenAndere(x.andere, bron));
    }
    d.onclick = function (e) { e.stopPropagation(); };
    return d;
  }
  function gIkZegt(raw) {''')
v(A, '''      if (mine) head.appendChild(toonKnop(t.es, gVertaling(t) || ""));
      b.appendChild(head);
''', '''      if (mine) head.appendChild(toonKnop(t.es, gVertaling(t) || "", !!(t.andere || t.auto)));
      b.appendChild(head);
      if (mine && (t.wacht || t.terug)) b.appendChild(samenRegel(t, t.src));
''')
# Tolkmodus: jouw zin
v(A, '''    var e = { who: who, src: text, tr: tr };
    S.tolk.push(e);
''', '''    var e = { who: who, src: text, tr: tr };
    S.tolk.push(e);
    if (who === "ik" && samenKan() && (!tr || samenNodig(r2))) {
      var eigenTr = tr; e.wacht = true; e.bezig = !tr; S.note = "";
      metTijd(samenVraag(text, eigenTr || "", !!eigenTr && samenWarn(text, r2)), eigenTr ? 5000 : 15000).then(function (k) {
        e.wacht = false; e.bezig = false; e.tr = k.tekst; e.terug = k.terug; e.auto = k.eerst === "model"; e.onzeker = k.onzeker; e.vreemd = k.vreemd; e.mist = k.mist; if (k.staat === "verschil") e.andere = k.andere;
        if (e.auto) e.berg = k.res;
        speak(e.tr); bergTolkVul(e);
      }, function () { e.wacht = false; e.bezig = false; if (eigenTr) speak(eigenTr); bergTolkVul(e); });
      return;
    }
''')
v(A, '''    if (e.tr && e.who !== "partner") bb.appendChild(toonKnop(e.tr, e.src));
    return bb;''', '''    if (e.tr && e.who !== "partner") bb.appendChild(toonKnop(e.tr, e.src, !!(e.andere || e.auto)));
    if (e.wacht || e.terug) bt2.appendChild(samenRegel(e, e.src));
    return bb;''')
# Hulpteksten
HULP = [("om je telefoon aan iemand te geven.", " Heb je de automatische vertaling gedownload (Instellingen), dan vergelijkt de app twee vertalingen. Verschillen ze, dan zie je ze allebei, met wat er terugvertaald staat. Staat er een Spaans woord in dat de app niet kent, dan waarschuwt hij: het vertaalmodel verzint soms een woord. Twijfelt de app, dan vraagt hij bij Vertalen: Bedoel je deze zin? Dat is een vaste zin die lijkt op wat je typte."),
        ("to hand your phone to someone.", " If you have downloaded automatic translation (Settings), the app compares two translations. If they differ you see both, with what they say translated back. If a Spanish word is unknown to the app, it warns you: the translation model sometimes makes up a word. If the app is unsure, it asks in Translate: Do you mean this sentence? That is a fixed sentence similar to yours."),
        ("um jemandem dein Handy zu geben.", " Hast du die automatische Übersetzung heruntergeladen (Einstellungen), vergleicht die App zwei Übersetzungen. Sind sie verschieden, siehst du beide, mit der Rückübersetzung. Kennt die App ein spanisches Wort nicht, warnt sie dich: Das Übersetzungsmodell erfindet manchmal ein Wort. Ist die App unsicher, fragt sie beim Übersetzen: Meinst du diesen Satz? Das ist ein fester Satz, der deinem ähnelt."),
        ("pour tendre ton téléphone à quelqu'un.", " Si tu as téléchargé la traduction automatique (Réglages), l'application compare deux traductions. Si elles diffèrent, tu vois les deux, avec leur retraduction. Si l'application ne connaît pas un mot espagnol, elle te prévient : le modèle invente parfois un mot. Si l'application hésite, elle demande dans Traduire : Tu veux dire cette phrase ? C'est une phrase fixe qui ressemble à la tienne.")]
for a, b in HULP:
    n = 0
    for p in (A, C):
        n += T[p].count(a); T[p] = T[p].replace(a, a + b)
    if not n: sys.exit("patch-samen: hulptekst niet gevonden: " + a)
if DEEL:   # de woordcontrole is er alleen voor Spaans
    for z in (" Staat er een Spaans woord in dat de app niet kent, dan waarschuwt hij: het vertaalmodel verzint soms een woord.", " If a Spanish word is unknown to the app, it warns you: the translation model sometimes makes up a word.", " Kennt die App ein spanisches Wort nicht, warnt sie dich: Das Übersetzungsmodell erfindet manchmal ein Wort.", " Si l'application ne connaît pas un mot espagnol, elle te prévient : le modèle invente parfois un mot."):
        for p in (A, C): T[p] = T[p].replace(z, "")
for p in T: schrijf(p, T[p])
open(P("css", "speels.css"), "a", encoding="utf8").write("""
/* ===== Samen vertalen ===== */
.samen-andere .line-row { flex-wrap: wrap; }
.samen-andere .txt { flex: 1 1 170px; min-width: 0; }
.samen-andere { margin-top: 10px; padding-top: 10px; border-top: 1px dashed currentColor; }
.bedoel:empty { display: none; }
.bedoel.boven { margin-top: 0; padding-top: 0; border-top: 0; border-bottom: 1px dashed currentColor; padding-bottom: 10px; margin-bottom: 10px; }
.bedoel .line-row { flex-wrap: wrap; margin-top: 6px; }
.bedoel .txt { flex: 1 1 170px; min-width: 0; }
.samen-of { font-size: 14px; font-weight: 700; opacity: .8; }
.samen-terug, .samen-bezig, .samen-eens { font-size: 14px; margin-top: 4px; }
.samen-regel { cursor: default; }
""")
print("patch-samen: klaar")
