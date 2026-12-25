  // Zinnen > Per werkwoord: zelfde opbouw als Per situatie; drie delen met elk drie zinnen (js/werkwoorden.js)
  function wkLijst() { return WERKWOORDEN.filter(function (w) { return !w.voor || w.voor === sitDoel(); }); }
  function wkNaam(w) { var e = w.inf[lang] || w.inf.nl, d = w.inf[sitDoel()]; return e === d ? d : e + " · " + d; }
  function viewPerWerkwoord() {
    var w = el("div"), l = wkLijst(), n = l.length, i = Math.max(0, l.findIndex(function (x) { return x.id === S.wkSel; })), v = l[i];
    function kies(k) { S.wkSel = l[(k + n) % n].id; render(); }
    w.appendChild(el("div", "note", L(m("Kies een werkwoord. Lees de zinnen en luister naar elke zin.", "Choose a verb. Read the sentences and listen to each one.", "Wähle ein Verb. Lies die Sätze und hör dir jeden Satz an.", "Choisis un verbe. Lis les phrases et écoute-les une par une."))));
    var rij = el("div", "sit-kies wk-kies"), vor = btn("◀", "small sit-pijl", function () { kies(i - 1); }), vol = btn("▶", "small sit-pijl", function () { kies(i + 1); }), sel = document.createElement("select");
    vor.setAttribute("aria-label", L(m("Vorig werkwoord", "Previous verb", "Vorheriges Verb", "Verbe précédent")));
    vol.setAttribute("aria-label", L(m("Volgend werkwoord", "Next verb", "Nächstes Verb", "Verbe suivant")));
    sel.className = "sit-select"; sel.setAttribute("aria-label", L(m("Werkwoord", "Verb", "Verb", "Verbe")));
    l.forEach(function (x, k) { var o = document.createElement("option"); o.value = String(k); o.textContent = (k + 1) + ". " + wkNaam(x); if (k === i) o.selected = true; sel.appendChild(o); });
    sel.onchange = function () { kies(+sel.value); };
    rij.appendChild(vor); rij.appendChild(sel); rij.appendChild(vol); w.appendChild(rij);
    w.appendChild(el("h2", "", (i + 1) + ". " + wkNaam(v)));
    // Eén kaart met je eigen zinnen, daarna per zin van de ander één kaart met jouw reactie eronder
    function wkRij(r, wie) {
      var q = el("div", "wk-rij " + (r[0] === "a" ? "partner" : "me")), t = el("div", "txt"); q.setAttribute("data-wk", r[0]);
      if (wie) t.appendChild(el("div", "sit-wie", wie));
      t.appendChild(el("div", "es", sitDoelTx(r))); t.appendChild(el("div", "nl", sitEigenTx(r)));
      q.appendChild(t); q.appendChild(speakBtn(sitDoelTx(r))); q.appendChild(sterKnop(sitDoelTx(r), sitEigenTx(r)));
      return q;
    }
    function wkKaart(kop, cls, rijen) {
      var c = el("div", "wk-kaart " + cls); c.appendChild(el("div", "sit-wie", kop));
      rijen.forEach(function (x) { c.appendChild(wkRij(x[0], x[1])); });
      vlagOp(c, rijen.map(function (x) { return [sitDoelTx(x[0]), sitEigenTx(x[0])]; }), "situatie");
      return c;
    }
    w.appendChild(el("h2", "wk-kop", L(m("Ik vertel of vraag", "I tell or ask", "Ich erzähle oder frage", "Je raconte ou je demande"))));
    w.appendChild(wkKaart(T("Jij"), "me", v.z.filter(function (r) { return r[0] === "ik"; }).map(function (r) { return [r, null]; })));
    w.appendChild(el("h2", "wk-kop", L(m("Gesprekspartner en mijn reactie", "The other person and my response", "Gesprächspartner und meine Reaktion", "L'autre et ma réaction"))));
    v.z.forEach(function (r, k) { if (r[0] === "a") w.appendChild(wkKaart(T("De ander"), "partner", [[r, null], [v.z[k + 1], L(m("Ik reageer", "I respond", "Ich reagiere", "Je réagis"))]])); });
    return w;
  }
