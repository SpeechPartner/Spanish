  // Welke werkwoorden gebruik je zelf? Alleen aantallen, op het toestel. Bron: wat je zegt, typt of vertaalt.
  var WK_MAX = 10, WK_VANAF = 2, WK_HULP = ["zijn", "estar", "hebben", "kunnen", "willen", "moeten", "gaan"], WK_RE = {},
    WK_NIET = { nl: / (een|geen|de|mijn|jouw|je|nog een) (vraag|bel) | (het|mijn|je|jouw|lekker) eten | (mijn|het|jouw|je|naar|van|geen) werk | (de|geen) kosten /g, en: / (a|the|my|your|no) (question|call|book|drink|work|walk|look) | (at|to|from) work /g, de: / (eine|die|meine|deine|keine) (frage|kosten) /g, fr: / (le|mon|ton|une?|la) (travail|aide|demande) | d aide | est ce /g, es: / (una|la|mi|tu|ninguna) (reserva|pregunta|comida|ayuda|cuenta|compra) | (el|al|mi|tu|un|nuevo) trabajo /g };
  function wkSchoon(t) { return " " + String(t).toLowerCase().replace(/[’']/g, " ").replace(/[^a-z0-9\u00c0-\u024f]+/g, " ") + " "; }
  function wkIn(tekst, l) {
    var k = ["nl", "en", "de", "fr", "es"].indexOf(l) + 1, uit = []; if (!k) return uit;
    var t = wkSchoon(tekst).replace(WK_NIET[l], " "); if (l === "en") t = t.replace(/ (would|d) (really )?like /g, " want ");
    if (!WK_RE[l]) WK_RE[l] = WERKVORMEN.map(function (r) { return [r[0], new RegExp(" (?:" + r[k].split(" ").map(function (w) { return w.replace(/_/g, " ").replace(/…/g, "(?: .*?)? "); }).join("|") + ") ")]; });
    WK_RE[l].forEach(function (r) {
      if (r[0] === "estar" && l !== "es") return;
      if (r[1].test(t)) { uit.push(r[0]); t = t.replace(r[1], " "); }
    });
    // "Ik wil een kaartje kopen" telt voor kopen, niet voor willen
    var hulp = l === "en" ? WK_HULP.concat("doen") : WK_HULP, echt = uit.filter(function (x) { return hulp.indexOf(x) < 0; });
    if (!echt.length && l === "en" && uit.length > 1) echt = uit.filter(function (x) { return x !== "doen"; });
    return echt.length ? echt : uit;
  }
  function wkTel(tekst, l) {
    var s = wkSchoon(tekst); if (!s.trim() || S.wkLaatst === s) return; S.wkLaatst = s;
    var ids = wkIn(tekst, l); if (!ids.length) return;
    var tel = store.get("werkwoordTel", {}); ids.forEach(function (x) { tel[x] = (tel[x] || 0) + 1; }); store.set("werkwoordTel", tel);
  }
  // Jouw werkwoorden eerst (hoogstens 10, vanaf twee keer), daarna de vaste volgorde
  function wkEigen(l) {
    var tel = store.get("werkwoordTel", {}) || {};
    return l.map(function (w, i) { return [tel[w.id] || 0, i, w]; }).filter(function (x) { return x[0] >= WK_VANAF; }).sort(function (a, b) { return b[0] - a[0] || a[1] - b[1]; }).slice(0, WK_MAX).map(function (x) { return x[2]; });
  }
  function wkLijst() {
    var l = WERKWOORDEN.filter(function (w) { return !w.voor || w.voor === sitDoel(); }), e = wkEigen(l), uit = e.concat(l.filter(function (w) { return e.indexOf(w) < 0; }));
    uit.eigen = e.length; return uit;
  }
  function wkOpties(sel, l, i) {
    var maak = function (doel, x, k) { var o = document.createElement("option"); o.value = String(k); o.textContent = (k + 1) + ". " + wkNaam(x); if (k === i) o.selected = true; doel.appendChild(o); };
    if (!l.eigen) { l.forEach(function (x, k) { maak(sel, x, k); }); return; }
    var a = document.createElement("optgroup"), b = document.createElement("optgroup");
    a.label = L(m("Jouw werkwoorden", "Your verbs", "Deine Verben", "Tes verbes")); b.label = L(m("Meest gebruikt", "Most used", "Am häufigsten", "Les plus utilisés"));
    l.forEach(function (x, k) { maak(k < l.eigen ? a : b, x, k); }); sel.appendChild(a); sel.appendChild(b);
  }
