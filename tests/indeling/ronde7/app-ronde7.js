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
    [["ik", m("Ik vertel of vraag", "I tell or ask", "Ich erzähle oder frage", "Je raconte ou je demande")], ["a", m("Gesprekspartner vertelt of vraagt", "The other person tells or asks", "Gesprächspartner erzählt oder fragt", "L'autre raconte ou demande")], ["r", m("Ik reageer", "I respond", "Ich reagiere", "Je réagis")]].forEach(function (d) {
      var deel = el("div", "wk-deel"), lijst = el("div", "sit-gesprek"); deel.setAttribute("data-wk", d[0]);
      deel.appendChild(el("h2", "wk-kop", L(d[1])));
      v.z.forEach(function (r, k) {
        if (r[0] !== d[0]) return;
        var b = sitZin(r, d[0] === "a" ? "partner" : "me", d[0] === "r" ? "↩ " + sitDoelTx(v.z[k - 1]) : d[0] === "a" ? T("De ander") : T("Jij"), true);
        lijst.appendChild(b);
      });
      deel.appendChild(lijst); w.appendChild(deel);
    });
    return w;
  }
