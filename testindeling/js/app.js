// Gespreksgids Spaans: logica en weergave.
(function () {
  "use strict";

  var IS_ES = true;   // dit is de Spaanse app (de andere apps delen dezelfde logica via bron-nieuwe-talen)
  // Opzoektabellen zonder ingebouwde eigenschappen (zodat een woord als "constructor" niets oplevert)
  function nullProto(o) { Object.setPrototypeOf(o, null); return o; }
  [GLOSS, WHEN, BUILD_STEMS, DICTS.nl, DICTS.en, DICTS.de, DICTS.fr,
    REVS.nl, REVS.en, REVS.de, REVS.fr,
    PHRASES_BY_LANG.nl, PHRASES_BY_LANG.en, PHRASES_BY_LANG.de, PHRASES_BY_LANG.fr].forEach(nullProto);

  var LANGS = ["nl", "en", "de", "fr"];
  var TABS = [
    ["zinnen", "Zinnen"], ["nood", "Nood"], ["vastlopen", "Vastlopen"], ["onderwerpen", "Onderwerpen"],
    ["bouwen", "Zin bouwen"], ["reageren", "Reageren"], ["leren", "Leren"],
    ["regels", "Regels"], ["gesprek", "Gesprek"], ["uitspraak", "Uitspraak"], ["info", "Info"],
    ["shop", "Webshop"], ["mijnzinnen", "Mijn woorden en zinnen"], ["vandaag", "Vandaag"], ["leerpad", "Leerpad"], ["naslag", "Naslag"], ["camera", "Foto vertalen"]
  ];

  // ---------- Opslag op het toestel ----------
  var store = {
    get: function (k, d) {
      try { var v = localStorage.getItem("ti_" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; }
    },
    set: function (k, v) { try { localStorage.setItem("ti_" + k, JSON.stringify(v)); } catch (e) {} if (k !== "prestaties" && prAan) prStraks(); }
  };
  var prAan = false;   // aan na het eerste beeld
  // Zinnen over jezelf in de vorm van "Mijn geslacht" (zelf.js)
  if (typeof ZELF !== "undefined") ZELF.zet(store.get("eigenGeslacht", "m") === "f");

  // Of dit een verse kopie op het beginscherm is, moet bepaald worden vóór de app iets opslaat
  var FRESH_COPY = (function () {
    for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i);
      if (k.indexOf("ti_") !== 0) continue;
      if (k === "ti_bezocht_web" || k.indexOf("ti_nieuw-") === 0 || k === "ti_toegevoegd") continue;
      return false;
    }
    return true;
  })();

  // Taal van de telefoon (eerste keer openen): de eerste systeemtaal die als uitlegtaal beschikbaar is
  function systeemTaal(lijst) {
    var ls = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || ""];
    for (var i = 0; i < ls.length; i++) { var c = String(ls[i] || "").slice(0, 2).toLowerCase(); if (lijst.indexOf(c) >= 0) return c; }
    return null;
  }
  var lang = store.get("lang", null) || systeemTaal(LANGS) || "nl";
  if (LANGS.indexOf(lang) < 0) lang = "nl";
  if (LANGS.indexOf(lang) < 0) lang = "nl";
  var theme = store.get("theme", "standaard");
  if (theme === "nacht") theme = "donker"; // het Nachtlampje is vervallen: opgeslagen keuzes vallen terug op de donkere modus
  var rate = parseFloat(store.get("rate", 0.9)) || 0.9;

  // ---------- Toestand ----------
  // Eerste keer openen: start op Info (uitleg). Daarna altijd op de hoofdpagina (Zinnen).
  // Het startscherm van de telefoon (losse app) heeft een eigen 'eerste keer', los van de browser (Safari).
  var inApp = (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || window.navigator.standalone === true;
  var visitKey = inApp ? "bezocht_app" : "bezocht_web";
  var INTRO_STARTTAB = { reis: "zinnen", gesprek: "gesprek", leren: "leerpad" };   // startpagina na de keuze in de introductie
  var firstVisit = !store.get(visitKey, false);
  store.set(visitKey, true);
  var S = {
    tab: (INTRO_STARTTAB[store.get("doel", "")] || "zinnen"), cat: "Gesprek openen", stuck: 0, build: null,
    rKind: "vraag", rOpen: null, rSub: null, rAns: {},
    lMode: "kaarten", lIdx: 0, lShow: false, quiz: null, score: [0, 0],
    convo: [], note: "", listening: false, rec: null
  };

  // ---------- Hulpfuncties ----------
  function T(k) { var u = UI[k]; return u ? (u[lang] || u.nl) : k; }
  function L(o) {
    if (o === undefined || o === null) return "";
    if (typeof o === "string") return o;
    return o[lang] || o.nl;
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined && text !== null) e.textContent = text;
    return e;
  }
  function btn(label, cls, fn) {
    var b = el("button", "btn" + (cls ? " " + cls : ""), label);
    b.type = "button";
    b.onclick = fn;
    return b;
  }
  // Ara in de koptekst: sprongetje bij een goed antwoord, ondersteboven hangen bij een fout antwoord (speels.js)
  window.SP_PFX = "ti_"; window.SP_DOEL = "es";   // voor speels.js (ara): eigen opslagsleutel en doeltaal
  function mascotte(goed) { try { if (window.SP_MASCOTTE) window.SP_MASCOTTE.antwoord(!!goed); } catch (e) {} }
  function speakBtn(text) {
    var b = el("button", "speak", "🔊");
    b.type = "button";
    b.title = T("Luister");
    b.setAttribute("aria-label", T("Luister"));
    b.onclick = function () { speak(text); };
    // Natuurlijke stem: zodra de knop in beeld komt, de zin alvast op de achtergrond uitrekenen, zodat een tik meteen klinkt
    b.setAttribute("data-zin", text);
    if (zichtbaarWacht) zichtbaarWacht.observe(b);
    return b;
  }
  var zichtbaarWacht = typeof IntersectionObserver !== "undefined" ? new IntersectionObserver(function (items) {
    items.forEach(function (it) {
      if (!it.isIntersecting) return;
      zichtbaarWacht.unobserve(it.target);
      if (window.PiperTTS && PiperTTS.voorbereid) PiperTTS.voorbereid(it.target.getAttribute("data-zin"), "es");
    });
  }) : null;
  function shuffle(a) {
    var c = a.slice();
    for (var i = c.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = c[i]; c[i] = c[j]; c[j] = t;
    }
    return c;
  }
  // Vergelijkbare schrijfwijze: kleine letters, zonder leestekens
  function clean(s) {
    return String(s).toLowerCase().replace(/[¿¡?!.,;:…"“”()]+/g, " ").replace(/\s+/g, " ").trim();
  }

  // ---------- Voorlezen (Spaans) ----------
  // Score per stem: natuurlijke of verbeterde stemmen eerst (die klinken minder mechanisch), daarna Spaans uit Spanje.
  function voiceScore(v) {
    var s = 0, n = v.name || "";
    if (/enhanced|premium|natural|neural|mejorad|premium|online|google|microsoft/i.test(n)) s += 4;
    if (/^es-ES/i.test(v.lang)) s += 2; else if (/^es/i.test(v.lang)) s += 1;
    if (v.localService === false) s += 1;
    return s;
  }
  function spanishVoices() {
    var vs = window.speechSynthesis ? speechSynthesis.getVoices() : [];
    return vs.filter(function (v) { return /^es/i.test(v.lang); });
  }
  function pickVoice() {
    var es = spanishVoices(), saved = store.get("stem", "");
    for (var i = 0; i < es.length; i++) if (saved && es[i].name === saved) return es[i];
    var best = null, bs = -1;
    es.forEach(function (v) { var sc = voiceScore(v); if (sc > bs) { best = v; bs = sc; } });
    return best;
  }
  // Eerst de natuurlijke Piper-stem; zolang die niet klaar is of faalt, de ingebouwde stem.
  function speak(text) {
    if (window.PiperTTS && PiperTTS.speak(text, "es", rate, function () { speakBuiltIn(text); })) return;
    speakBuiltIn(text);
  }
  // Ingebouwde stem. Op iOS valt een zin die direct na cancel() wordt gestart soms weg, en een stem die bleef hangen
  // ("pauze") start niet vanzelf weer. Daarom: hervatten, en na cancel() even wachten als er nog iets sprak.
  function sysSpreek(u, bezig) {
    try { if (speechSynthesis.paused) speechSynthesis.resume(); } catch (e) {}
    if (bezig) setTimeout(function () { try { speechSynthesis.speak(u); } catch (e) {} }, 80);
    else speechSynthesis.speak(u);
  }
  function speakBuiltIn(text) {
    if (!("speechSynthesis" in window)) return;
    if (window.PiperTTS) PiperTTS.stop();   // nooit twee stemmen tegelijk
    try {
      var bezig = speechSynthesis.speaking || speechSynthesis.pending;
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = "es-ES";
      u.rate = rate;
      var v = pickVoice();
      if (v) u.voice = v;
      sysSpreek(u, bezig);
    } catch (e) {}
  }

  // ---------- Begrepen items en gekende kaarten ----------
  function isUnderstood(k) { return store.get("begrepen", []).indexOf(k) >= 0; }
  function markUnderstood(k) {
    var a = store.get("begrepen", []);
    if (a.indexOf(k) < 0) a.push(k);
    store.set("begrepen", a);
  }
  function understoodCheckbox(k) {
    var lab = el("label");
    var cb = document.createElement("input");
    cb.type = "checkbox";
    cb.onchange = function () { markUnderstood(k); render(); };
    lab.appendChild(cb);
    lab.appendChild(document.createTextNode(" " + T("Begrijp ik, niet meer tonen")));
    return lab;
  }

  // ---------- Alle zinnen als één lijst (voor Leren en vertalen) ----------
  var ITEMS = null;
  function allItems() {
    if (ITEMS) return ITEMS;
    var out = [], seen = {};
    function add(es, mm) { if (!es || seen[es]) return; seen[es] = true; out.push({ es: es, m: mm }); }
    Object.keys(PHRASES).forEach(function (k) { PHRASES[k].forEach(function (x) { add(x.es, x.m); }); });
    STUCK.forEach(function (x) { add(x.es, x.m); });
    TOPICS.forEach(function (x) { add(x.es, x.m); });
    PATTERNS.forEach(function (x) { add(x.ex.es, x.ex.m); });
    REACT.forEach(function (e) {
      add(e.es, e.m);
      e.styles.forEach(function (s) { add(s[1], s[2]); });
      e.vervolg.forEach(function (v) { add(v.es, v.m); v.styles.forEach(function (s) { add(s[1], s[2]); }); });
    });
    ITEMS = out;
    return out;
  }

  // Andere manieren om een zin te zeggen (uit de tabel ALT in content.js)
  var ALT_BY_KEY = {};
  Object.keys(ALT).forEach(function (k) { ALT_BY_KEY[normKey(k)] = ALT[k]; });
  function normKey(s) { return String(s || "").toLowerCase().replace(/[¿?¡!.,;:]/g, "").replace(/\s+/g, " ").trim(); }
  function altsFor(es) { return ALT_BY_KEY[normKey(es)] || []; }
  function altBlock(list) {
    var wrap = el("div", "alts");
    wrap.appendChild(el("div", "nl", T("Andere manieren om dit te zeggen:")));
    list.forEach(function (x) {
      var r = el("div", "line-row");
      var t = el("div", "txt");
      t.appendChild(el("div", "es", x.es));
      t.appendChild(el("div", "nl", L(x.m)));
      if (ALT_NOTE[x.es]) t.appendChild(el("div", "nl", "⚠ " + L(ALT_NOTE[x.es])));
      r.appendChild(t);
      r.appendChild(speakBtn(x.es));
      wrap.appendChild(r);
    });
    return wrap;
  }

  // ---------- Woord voor woord en uitleg ----------
  function explainBox(es, opts) {
    var box = el("div", "explain");
    var words = clean(es).split(" ").filter(Boolean);
    // Betekenis per woord: eigen uitleglijst, kleine woorden, woordenboek en werkwoordsvormen (js/woorduitleg.js)
    var parts = words.map(function (w) {
      var g = typeof WOORDUITLEG !== "undefined" ? WOORDUITLEG.woord(w, lang, GLOSS) : (GLOSS[w] ? L(GLOSS[w]) : null);
      return w + " = " + (g || "?");
    });
    // Uitleg inklapbaar: eerst de zin zelf, de uitleg als je erom vraagt
    var meer = document.createElement("details"); meer.className = "uitleg-meer";
    var kop = document.createElement("summary");
    kop.textContent = altsFor(es).length ? L(m("Uitleg en andere manieren", "Explanation and other ways", "Erklärung und andere Möglichkeiten", "Explication et autres façons")) : L(m("Uitleg", "Explanation", "Erklärung", "Explication"));
    meer.appendChild(kop);
    if (words.length) meer.appendChild(el("div", "", T("Woord voor woord:") + " " + parts.join(" · ")));
    if (WHEN[es]) meer.appendChild(el("div", "", T("Wanneer zeg je dit:") + " " + L(WHEN[es])));
    if (altsFor(es).length) meer.appendChild(altBlock(altsFor(es)));
    box.appendChild(meer);
    if (!(opts && opts.noUnderstood)) box.appendChild(understoodCheckbox(es));
    return box;
  }

  // Eén zin als kaart (Spaans, vertaling, luisteren, uitleg, optionele knop)
  function phraseCard(it, extra) {
    if (isUnderstood(it.es)) return null;
    var card = el("div", "card");
    var line = el("div", "line-row");
    var tx = el("div", "txt");
    tx.appendChild(el("div", "es", it.es));
    tx.appendChild(el("div", "nl", L(it.m)));
    line.appendChild(tx);
    line.appendChild(speakBtn(it.es));
    line.appendChild(sterKnop(it.es, L(it.m)));
    card.appendChild(line);
    vlagOp(card, [[it.es, L(it.m)]], "zinnen");
    card.appendChild(explainBox(it.es));
    if (extra) card.appendChild(extra);
    return card;
  }

  // Wisselkaart: elke 2,5 seconde een nieuwe zin. Vegen wisselt zelf; tikken start het gesprek in Gesprek.
  var carTimer = null;
  function openersCard() {
    var card = el("div", "card carousel");
    var i = 0, sx = null, moved = false;
    function show() {
      var o = OPENERS[i];
      card.innerHTML = "";
      var line = el("div", "line-row");
      var tx = el("div", "txt");
      tx.appendChild(el("div", "es", o.es));
      tx.appendChild(el("div", "nl", L(o.m)));
      line.appendChild(tx);
      var sp = speakBtn(o.es);
      sp.addEventListener("click", function (e) { e.stopPropagation(); });
      line.appendChild(sp);
      card.appendChild(line);
      var dots = el("div", "dots");
      OPENERS.forEach(function (_, k) { dots.appendChild(el("span", "dot" + (k === i ? " on" : ""))); });
      card.appendChild(dots);
      card.appendChild(el("div", "note", T("Tik op de zin om in Gesprek verder te gaan. Veeg om te wisselen.")));
    }
    function stop() { if (carTimer) { clearInterval(carTimer); carTimer = null; } }
    function next(d) { i = (i + d + OPENERS.length) % OPENERS.length; show(); }
    function start() {
      stop();
      carTimer = setInterval(function () {
        if (!document.body.contains(card)) { stop(); return; }
        next(1);
      }, 2500);
    }
    card.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; moved = false; }, { passive: true });
    card.addEventListener("touchend", function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx;
      sx = null;
      if (Math.abs(dx) > 40) { moved = true; next(dx < 0 ? 1 : -1); start(); }
    });
    card.addEventListener("click", function () {
      if (moved) { moved = false; return; }
      stop();
      startOpenerChat(i);
    });
    show();
    start();
    return card;
  }

  // Na een nieuwe beurt: naar de onderkant, waar de opneemkaart staat.
  function scrollGesprekEnd() {
    setTimeout(function () {
      var l = S.tab === "gesprek" ? document.querySelectorAll(".chat .chat-list > .chat-b") : [], b = document.querySelector(".g-boven") || l[l.length - 1], kop = document.querySelector("header.top");
      if (!b) { window.scrollTo(0, document.body.scrollHeight); return; }
      window.scrollTo(0, Math.max(0, b.getBoundingClientRect().top + window.scrollY - (kop ? kop.offsetHeight : 140) - 48));
    }, 0);
  }

  // Een gekozen zin wordt jouw eerste beurt in het Gesprek-tabblad; het gesprek gaat daar verder.
  // Tik op een kaart-zin: die wordt je eigen beurt, de gesprekspartner antwoordt positief,
  // daarna kies je een hulpvraag. Alleen voor de wisselkaart; de vertaalbox blijft zoals hij was.
  function startOpenerChat(i) {
    if (carTimer) { clearInterval(carTimer); carTimer = null; }
    var me = { me: true, es: OPENERS[i].es, flow: true };
    S.convo.push(me);
    var rt = makeTurn(OPENER_REPLY[i].es);
    rt.fixedM = OPENER_REPLY[i].m; rt.flow = true; rt.help = true;
    rt.options = HELP_OPTIONS.map(function (h) { return { label: h.l, es: h.es, m: h.m }; });
    S.convo.push(rt);
    S.chatStartTurn = null;
    S.note = "";
    go("gesprek");
    scrollGesprekEnd();
  }

  // Gekozen hulpvraag: de rest verdwijnt, de microfoon gaat aan en het antwoord wordt vertaald.
  function pickHelp(t, o) {
    t.help = false; t.options = [];
    S.convo.push({ me: true, es: o.es, flow: true });
    S.note = "";
    startMic();
    if (S.listening) S.note = T("Wacht op het antwoord van de gesprekspartner. Tik op Stop als die klaar is.");
    render();
    scrollGesprekEnd();
  }

  function startChatWith(text) {
    if (carTimer) { clearInterval(carTimer); carTimer = null; }
    var t = { me: true, es: text };
    S.convo.push(t);
    S.chatStartTurn = t;
    S.note = "";
    go("gesprek");
  }

  // ---------- Navigatie en weergave van de vaste onderbalk ----------
  // ---------- Paginawissel als boek: het blad volgt de vinger; pas bij loslaten komt de volgende pagina ----------
  var TAB_ORDER = TABS.map(function (t) { return t[0]; });
  // Zinnen en Gesprek staan niet in de veeg-volgorde: die bereik je met een tik
  // Veeg-volgorde: Zinnen vooraan, Gesprek achteraan. Vastlopen en Info doen niet mee.
  var SWIPE_TABS = ["zinnen", "onderwerpen", "bouwen", "reageren", "leren", "regels", "uitspraak", "gesprek"];
  function tabIdx(t) { return TAB_ORDER.indexOf(t); }
  // Pagina wisselen: de knoppen onderaan verdwijnen en de nieuwe pagina verschijnt zacht.
  // Geen omslag-animatie meer.
  function flipTo(src, dir, apply) {
    if (window.speelsHideChrome) window.speelsHideChrome();
    apply();
    var v = document.getElementById("view");
    if (!v) return;
    v.classList.remove("page-in");
    void v.offsetWidth;
    v.classList.add("page-in");
    setTimeout(function () { v.classList.remove("page-in"); }, 450);
  }
  // Doel van een veeg: het tabblad (kind "tab") of het volgende blad van het boekje (kind "leaf").
  // Geeft de functie terug die de nieuwe pagina aanzet, of null als er geen volgende is.
  function navTarget(kind, dir) {
    if (kind === "leaf") {
      var bk = document.querySelector("#view .booklet");
      if (!bk) return null;
      var cur = +bk.dataset.cur, j = cur + dir;
      if (j < 0 || j >= +bk.dataset.n) return null;
      return function () { S.infoLeaf = j; render(); };
    }
    var dl = deelVan(S.tab), rij = dl ? dl.tabs : SWIPE_TABS;   // binnen het huidige deel
    var k = rij.indexOf(S.tab);
    if (k < 0) return null;
    var nt = rij[k + dir];
    if (!nt) return null;
    return function () { S.tab = nt; S.build = null; render(); window.scrollTo(0, 0); };
  }
  function go(tab) {
    if (tab === "vastlopen") { S.zinVast = true; tab = "zinnen"; }   // Vastlopen staat op de pagina Zinnen
    // Indeling 6.0: Reageren en Situaties zijn filters op de pagina Zinnen
    if (tab === "reageren") { S.zFilter = "reageren"; S.zinVast = false; tab = "zinnen"; }
    if (tab === "onderwerpen" && S.onTab === "situaties") { S.zFilter = "situatie"; S.zinVast = false; S.onTab = "vragen"; tab = "zinnen"; }
    if (typeof prRelease === "function") prRelease();
    // De belpagina van Nood is alleen te zien direct na de dubbele bevestiging
    S.noodBel = null; S.noodVraag = null; S.noodWis = false;
    // Onthoud waar je vandaan kwam: na Nood ga je via Info terug, en het ?-knopje brengt je daarna weer daarheen
    if (tab === "nood" && S.tab !== "nood") S.noodVan = S.tab === "info" ? (S.backTab || "zinnen") : S.tab;
    var view = document.getElementById("view");
    // Info werkt als schakelaar: tik je er nog eens op, dan ga je terug naar de pagina waar je vandaan kwam
    if (tab === "info" && S.tab === "info") {
      var back = S.backTab || "zinnen";
      var y = S.backY || 0;
      flipTo(view, tabIdx(back) > tabIdx("info") ? 1 : -1, function () { S.tab = back; S.build = null; render(); });
      window.scrollTo(0, y);
      return;
    }
    if (tab === "info") { if (S.tab !== "shop") { S.backTab = S.tab; S.backY = window.scrollY; } S.infoLeaf = 0; }   // terug uit de webshop: Info onthoudt de pagina van daarvoor
    if (tab === S.tab) { render(); window.scrollTo(0, 0); return; }
    var dir = tabIdx(tab) > tabIdx(S.tab) ? 1 : -1;
    flipTo(view, dir, function () { S.tab = tab; S.build = null; render(); });
    window.scrollTo(0, 0);
  }
  // Tik op een leeg stuk aan de uiterste zijkant van de pagina (de lege ruimte naast de kaarten):
  // links gaat terug, rechts gaat verder. Vegen wisselt niet meer van pagina.
  // Tik op een leeg stuk van de banner: het thema wisselt.
  var EDGE = 44;
  // Ligt de tik op de tekst van de titel (en niet op het lege stuk eromheen)?
  function onTitleText(e) {
    var h1 = document.querySelector("header.top h1");
    if (!h1) return false;
    var rg = document.createRange();
    rg.selectNodeContents(h1);
    var rects = rg.getClientRects();
    for (var i = 0; i < rects.length; i++) {
      var q = rects[i];
      if (e.clientX >= q.left - 6 && e.clientX <= q.right + 6 && e.clientY >= q.top - 6 && e.clientY <= q.bottom + 6) return true;
    }
    return false;
  }
  // Café heeft geen banner en Systeem is geen vaste kleur: die staan alleen in de instellingen
  var BANNER_THEMES = ["standaard", "ijs", "jungle", "ruimte"];
  function cycleTheme() {
    var opts = BANNER_THEMES;
    var i = opts.indexOf(theme);
    theme = opts[(i + 1) % opts.length];
    store.set("theme", theme);
    applyStatic();
  }
  document.addEventListener("click", function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (!store.get("tikGebaren", false)) return;   // Indeling 6.0: standaard uit, zie Instellingen
    if (t.closest("button, a, input, textarea, select, details, label, nav, .dock, #navHandle, .carousel, .leafdots, #settings, .langmenu, .transout")) return;
    if (t.closest("header.top")) {
      // Tekst van de titel gaat naar het begin (zie hierboven); het lege stuk van de banner wisselt het thema
      if (t.closest("h1") && onTitleText(e)) return;
      cycleTheme();
      return;
    }
    var W = window.innerWidth, x = e.clientX;
    // Tik op een leeg stuk van de pagina: de knoppen onderaan verdwijnen
    if (x > EDGE && x < W - EDGE) { if (window.speelsHideChrome) window.speelsHideChrome(); return; }
    var dir = x >= W - EDGE ? 1 : -1;
    var apply = navTarget("tab", dir);
    if (apply) flipTo(null, dir, apply);
  });
  // Vier vaste tabbladen staan op een eigen plek: Zinnen links, Nood boven, Gesprek rechts,
  // Info rechtsonder (boven de onderste balk). De rest blijft in de onderste balk (Vastlopen staat daar tussen Zinnen en Onderwerpen).
  // Nood verdwijnt nooit, ook niet als de andere knoppen wegschuiven (zie .dock-nood in speels.css).
  var DOCK_POS = { zinnen: "dock-l", nood: "dock-t", gesprek: "dock-r", info: "dock-br" };
  function renderNav() {
    var nav = document.getElementById("nav");
    var dock = document.getElementById("dock");
    // Geen container (bijv. een oude index.html): maak hem zelf aan
    if (!dock) { dock = el("div", "dock"); dock.id = "dock"; document.body.appendChild(dock); }
    // Werkt de vaste stijl niet (bijv. speels.css ontbreekt), dan blijven de vier tabs gewoon in de onderste balk
    var dockOk = getComputedStyle(dock).position === "fixed";
    nav.innerHTML = "";
    dock.innerHTML = "";
    // Nood staat vast bovenaan; onderaan staan de drie delen (Zeggen, Oefenen, Begrijpen). De pagina's van een deel staan
    // als tabjes bovenaan de pagina (deelTabs). Info opent met het i-knopje, de webshop staat bij Info.
    var nb = btn(L(NOOD.ui.tab), dockOk ? "dock-btn dock-t dock-nood" + (S.tab === "nood" ? " active" : "") : (S.tab === "nood" ? "active small" : "small"), function () { go("nood"); });
    nb.setAttribute("data-v", "1"); nb.setAttribute("aria-current", S.tab === "nood" ? "page" : "false");
    (dockOk ? dock : nav).appendChild(nb);
    var huidig = deelVan(S.tab);
    DELEN.forEach(function (d, i) {
      var b = btn(d.icoon + " " + L(d.naam), "deel-btn" + (huidig === d ? " active" : ""), function () { naarDeel(d); });
      b.setAttribute("data-v", String(i)); b.setAttribute("data-deel", d.id);
      b.setAttribute("aria-current", huidig === d ? "page" : "false");
      nav.appendChild(b);
    });
    // Het belletje toont de knop van de geselecteerde pagina (zelfde ontwerp, met glans)
    // Het i-knopje (Info) is geselecteerd als je op Info bent (witte tekst op de kleur van het thema of de vlag)
    var ib = document.getElementById("infoBtn");
    if (ib) ib.classList.toggle("on", S.tab === "info");
    var h = document.getElementById("navHandle");
    if (!h) { h = document.createElement("button"); h.id = "navHandle"; h.type = "button"; h.setAttribute("aria-label", "Menu tonen"); document.body.appendChild(h); }
    var cur = TABS.filter(function (t) { return t[0] === S.tab; })[0];
    h.textContent = S.tab === "info" ? T("Info") : (cur ? T(cur[1]) : "");
    h.classList.add("active");
  }

  // ---------- Zinnen ----------
  var Z_FILTERS = [["situatie", m("Per situatie", "By situation", "Nach Situation", "Par situation")], ["onderwerp", m("Per doel", "By goal", "Nach Ziel", "Par but")], ["reageren", m("Per werkwoord", "By verb", "Nach Verb", "Par verbe")]];
  function zFilter() { var f = S.zFilter || "situatie"; if (f === "situatie" && !sitOk()) f = "onderwerp"; return f; }
  function viewZinnen() {
    var top = el("div");
    if (S.zinVast) {
      top.appendChild(el("h2", "", "🤔 " + L(m("Ik loop vast", "I'm stuck", "Ich hänge fest", "Je bloque"))));
      top.appendChild(viewVastlopen());
      return top;
    }
    var f = zFilter();
    top.appendChild(subSeg(Z_FILTERS.filter(function (x) { return x[0] !== "situatie" || sitOk(); }).map(function (x) { return [x[0], L(x[1])]; }), f, function (k) { S.zFilter = k; S.zinVast = false; }));
    top.lastChild.classList.add("z-filter");
    if (f === "situatie") { top.appendChild(viewSituaties()); return top; }
    if (f === "reageren") { top.appendChild(viewPerWerkwoord()); return top; }
    top.appendChild(viewZinnenLijst());
    return top;
  }
  function viewZinnenLijst() {
    var w = el("div");
    var row = el("div", "chips cat-chips");
    Object.keys(PHRASES).forEach(function (cat) {
      row.appendChild(btn(T(cat), S.cat === cat ? "primary small" : "small", function () { S.cat = cat; S.zinVast = false; render(); }));
    });
    w.appendChild(row);
    // Vastlopen: zinnen voor als je even niets weet, op dezelfde pagina
    if (S.zinVast) { w.appendChild(viewVastlopen()); return w; }
    var canBuild = false;   // Zin bouwen heeft een eigen pagina
    var shown = 0;
    if (S.cat === "Gesprek openen") { w.appendChild(openersCard()); shown++; }
    PHRASES[S.cat].forEach(function (it) {
      var extra = null;
      if (canBuild && BUILD_STEMS[it.es]) {
        extra = el("div", "row");
        extra.appendChild(btn(T("Bouw verder →"), "primary small", function () {
          S.build = { start: it.es, startM: it.m, conn: null, subj: null, verb: null, neg: BUILD_STEMS[it.es].neg };
          render();
        }));
      }
      var c = phraseCard(it, extra);
      if (c) { w.appendChild(c); shown++; }
    });
    if (!shown) w.appendChild(el("div", "note", T("Alles in deze groep is begrepen. Zet de begrepen items terug in de instellingen.")));
    return w;
  }

  // ================= Indeling 6.0: Leerpad, Vandaag en Naslag =================
  // Leerpad: per onderwerp vijf stappen op één plek. De stappen openen de bestaande opdrachten en het oefengesprek.
  var LP_STAPPEN = [
    { id: "woorden", icoon: "📚", naam: m("Woorden", "Words", "Wörter", "Mots"), uit: m("De nieuwe woorden van dit gesprek, met een zin uit het gesprek, en invullen.", "The new words of this conversation, with a sentence from it, and filling them in.", "Die neuen Wörter dieses Gesprächs, mit einem Satz daraus, und einsetzen.", "Les nouveaux mots de cette conversation, avec une phrase, puis à compléter."), van: "uitleg0", tot: "uitleg1" },
    { id: "begrijpen", icoon: "💬", naam: m("Begrijpen en antwoorden", "Understand and answer", "Verstehen und antworten", "Comprendre et répondre"), uit: m("Wat zegt de ander en wat zeg jij terug?", "What does the other person say and what do you answer?", "Was sagt der andere und was antwortest du?", "Que dit l'autre et que réponds-tu ?"), van: "uitleg1", tot: "fouten" },
    { id: "fouten", icoon: "🔍", naam: m("Fouten", "Mistakes", "Fehler", "Erreurs"), uit: m("Fouten herkennen en verbeteren, van opvallend tot verstopt.", "Spot and fix mistakes, from obvious to hidden.", "Fehler erkennen und verbessern, von auffällig bis versteckt.", "Repérer et corriger les erreurs, des évidentes aux cachées."), van: "fouten", tot: "volgorde" },
    { id: "volgorde", icoon: "🧩", naam: m("Woordvolgorde", "Word order", "Wortstellung", "Ordre des mots"), uit: m("Zet de woorden in de goede volgorde.", "Put the words in the right order.", "Bring die Wörter in die richtige Reihenfolge.", "Mets les mots dans le bon ordre."), van: "volgorde", tot: "zelf" },
    { id: "zelf", icoon: "🎤", naam: m("Zeg het zelf", "Say it yourself", "Sag es selbst", "Dis-le toi-même"), uit: m("Je ziet wat je wilt zeggen. Zeg of typ de zin en vergelijk met het voorbeeld.", "You see what you want to say. Say or type the sentence and compare it with the example.", "Du siehst, was du sagen willst. Sag oder tippe den Satz und vergleiche ihn mit dem Beispiel.", "Tu vois ce que tu veux dire. Dis ou écris la phrase et compare avec l'exemple."), van: "zelf", tot: null },
    { id: "gesprek", icoon: "🎯", naam: m("Oefengesprek", "Practice conversation", "Übungsgespräch", "Conversation d'entraînement"), uit: m("Voer het gesprek zelf: kies of zeg je antwoord.", "Have the conversation yourself: choose or say your answer.", "Führe das Gespräch selbst: Wähle oder sag deine Antwort.", "Mène la conversation : choisis ou dis ta réponse."), gesprek: true }
  ];
  // ---- Eigen niveau: 0 nog nooit, 1 beginner, 2 halfgevorderd, 3 gevorderd; null = nog niet gekozen
  var NIV = [
    { icoon: "🌱", erk: "A1", start: 1, naam: m("Ik heb het nog nooit gesproken", "I have never spoken it", "Ich habe es noch nie gesprochen", "Je ne l'ai jamais parlé"), kort: m("Nog nooit gesproken", "Never spoken", "Noch nie gesprochen", "Jamais parlé"), uit: m("Je begint met de kortste zinnen, woord voor woord uitgelegd.", "You start with the shortest sentences, explained word by word.", "Du beginnst mit den kürzesten Sätzen, Wort für Wort erklärt.", "Tu commences par les phrases les plus courtes, expliquées mot à mot.") },
    { icoon: "🙂", erk: "A1–A2", start: 1, naam: m("Beginner", "Beginner", "Anfänger", "Débutant"), kort: m("Beginner", "Beginner", "Anfänger", "Débutant"), uit: m("Ik ken wat woorden en zinnen. Je begint met korte gesprekken.", "I know some words and sentences. You start with short conversations.", "Ich kenne einige Wörter und Sätze. Du beginnst mit kurzen Gesprächen.", "Je connais quelques mots et phrases. Tu commences par de courtes conversations.") },
    { icoon: "💬", erk: "A2", start: 2, naam: m("Halfgevorderd", "Intermediate", "Mittelstufe", "Intermédiaire"), kort: m("Halfgevorderd", "Intermediate", "Mittelstufe", "Intermédiaire"), uit: m("Ik red me met eenvoudige zinnen. Je begint met langere gesprekken; de vertaling zie je na een tik.", "I get by with simple sentences. You start with longer conversations; tap to see the translation.", "Ich komme mit einfachen Sätzen zurecht. Du beginnst mit längeren Gesprächen; die Übersetzung siehst du nach einem Tippen.", "Je me débrouille avec des phrases simples. Tu commences par des conversations plus longues ; touche pour voir la traduction.") },
    { icoon: "🚀", erk: "A2–B1", start: 3, naam: m("Gevorderd", "Advanced", "Fortgeschritten", "Avancé"), kort: m("Gevorderd", "Advanced", "Fortgeschritten", "Avancé"), uit: m("Ik voer al gewone gesprekken. Je luistert eerst en leest daarna; de fouten zijn beter verstopt.", "I can already have everyday conversations. You listen first and read afterwards; mistakes are better hidden.", "Ich führe schon Alltagsgespräche. Du hörst zuerst und liest danach; die Fehler sind besser versteckt.", "J'ai déjà des conversations courantes. Tu écoutes d'abord et tu lis ensuite ; les erreurs sont mieux cachées.") }
  ];
  function nivKeuze() { var n = store.get("niveau", null); return typeof n === "number" && NIV[n] ? n : null; }
  function nivPas() { var n = nivKeuze(); if (OEFEN.zetStart) OEFEN.zetStart(n === null ? 1 : NIV[n].start); }
  function nivZet(n) { store.set("niveau", n); store.set("niveauVraag", 1); nivPas(); }
  function nivStart() { var n = nivKeuze(); return n === null ? 1 : NIV[n].start; }      // op welk niveau je begint
  function nivDoel() { var d = store.get("doel", ""); return d === "leren" || d === "gesprek"; }   // wie alleen reist, krijgt de vraag niet
  function nivVraag() { return IS_ES ? L(m("Hoeveel Spaans spreek je al?", "How much Spanish do you already speak?", "Wie viel Spanisch sprichst du schon?", "Quel est ton niveau d'espagnol ?")) : L(m("Hoe goed spreek je deze taal al?", "How well do you already speak this language?", "Wie gut sprichst du diese Sprache schon?", "Quel est ton niveau dans cette langue ?")); }
  function nivKnoppen(na) {
    var w = el("div", "niv-keuzes"), nu = nivKeuze();
    NIV.forEach(function (x, i) {
      var b = el("button", "intro-keuze niv-knop" + (nu === i ? " on" : "")); b.type = "button"; b.setAttribute("data-niv", i); b.setAttribute("aria-pressed", nu === i ? "true" : "false");
      b.appendChild(el("span", "intro-ico", x.icoon));
      var t = el("span", "intro-kt"), kop = el("b", "", L(x.naam)); kop.appendChild(el("span", "niv-erk", " " + x.erk)); t.appendChild(kop); t.appendChild(el("span", "", L(x.uit))); b.appendChild(t);
      b.onclick = function () { nivZet(i); na(i); };
      w.appendChild(b);
    });
    return w;
  }
  // Bovenaan Leren: eerst de vraag (één keer, weg te tikken), daarna één regel met je niveau en Wijzig
  function nivKaart() {
    var n = nivKeuze();
    if (S.nivOpen || (n === null && !store.get("niveauVraag", 0))) {
      var k = el("div", "card niv-kaart");
      k.appendChild(el("div", "sec-title", "🎚️ " + nivVraag()));
      k.appendChild(nivKnoppen(function () { S.nivOpen = false; render(); }));
      k.appendChild(el("div", "nl", L(m("Dit bepaalt alleen waar je begint. Alles blijft beschikbaar en je voortgang blijft staan.", "This only decides where you start. Everything stays available and your progress is kept.", "Das bestimmt nur, wo du anfängst. Alles bleibt verfügbar und dein Fortschritt bleibt erhalten.", "Cela décide seulement où tu commences. Tout reste disponible et ta progression est conservée."))));
      k.appendChild(btn(n === null ? L(m("Sla over", "Skip", "Überspringen", "Passer")) : L(m("Sluiten", "Close", "Schließen", "Fermer")), "small niv-over", function () { store.set("niveauVraag", 1); S.nivOpen = false; render(); }));
      return k;
    }
    var r = el("div", "niv-regel");
    r.appendChild(el("span", "", "🎚️ " + (n === null ? L(m("Je niveau is nog niet gekozen", "You haven't chosen your level yet", "Dein Niveau ist noch nicht gewählt", "Tu n'as pas encore choisi ton niveau")) : L(m("Jouw niveau", "Your level", "Dein Niveau", "Ton niveau")) + ": " + L(NIV[n].kort) + " (" + NIV[n].erk + ")")));
    r.appendChild(btn(n === null ? L(m("Kies", "Choose", "Wählen", "Choisir")) : L(m("Wijzig", "Change", "Ändern", "Modifier")), "small niv-wijzig", function () { S.nivOpen = true; render(); }));
    return r;
  }
  // Instellingen: dezelfde keuze als lijstje
  function nivInst() {
    meeInst();
    var s = document.getElementById("nivSel"), l = document.getElementById("nivLbl"); if (!s) return;
    l.textContent = L(m("Mijn niveau", "My level", "Mein Niveau", "Mon niveau")); s.innerHTML = "";
    var o = document.createElement("option"); o.value = ""; o.textContent = L(m("Nog niet gekozen", "Not chosen yet", "Noch nicht gewählt", "Pas encore choisi")); s.appendChild(o);
    NIV.forEach(function (x, i) { var p = document.createElement("option"); p.value = String(i); p.textContent = L(x.kort) + " (" + x.erk + ")"; s.appendChild(p); });
    s.value = nivKeuze() === null ? "" : String(nivKeuze());
    s.onchange = function () { if (s.value === "") { store.set("niveau", null); store.set("niveauVraag", 1); nivPas(); } else nivZet(+s.value); render(); };
  }
  nivPas();
  function lpMin(st) {
    if (st.gesprek) return 5;
    var a = OPD_STAPPEN.indexOf(st.van), b = st.tot ? OPD_STAPPEN.indexOf(st.tot) : OPD_STAPPEN.length, t = 0;
    for (var i = a; i < b; i++) t += OPD_MIN[OPD_STAPPEN[i]] || 2;
    return t;
  }
  // Is een stap gedaan op niveau v? Opdrachten: de voortgang op dat niveau staat voorbij die stap. Oefengesprek: dat niveau gehaald.
  // Wie een gesprek op een hoger niveau haalde, hoeft de lagere niveaus niet meer te doen.
  function lpAantal(id, v) { return LP_STAPPEN.filter(function (st) { return lpKlaar(id, st, v); }).length; }
  // Het niveau waarop je in dit onderwerp bezig bent: het laagste (vanaf je eigen start) dat nog niet af is; alles af = het hoogste
  function lpNiv(id) {
    var max = OEFEN.aantal(id);
    for (var v = Math.min(nivStart(), max); v <= max; v++) if (lpAantal(id, v) < LP_STAPPEN.length) return v;
    return max;
  }
  // De volgende stap. In rondes: eerst alle onderwerpen op het ene niveau, dan op het volgende.
  // Binnen een ronde eerst het onderwerp waar je het laatst mee bezig was.
  function lpVolgende() {
    var ids = OEFEN.SCENES.map(function (x) { return x.id; }), laatst = store.get("lpLaatst", null);
    if (laatst && ids.indexOf(laatst) >= 0) ids = [laatst].concat(ids.filter(function (x) { return x !== laatst; }));
    var top = Math.max.apply(null, ids.map(function (x) { return OEFEN.aantal(x); }));
    for (var v = nivStart(); v <= top; v++) for (var ronde = 0; ronde < 2; ronde++) for (var i = 0; i < ids.length; i++) {
      if (v > OEFEN.aantal(ids[i])) continue;
      for (var k = 0; k < LP_STAPPEN.length; k++) if (lpStand(ids[i], LP_STAPPEN[k], v).st === (ronde ? "nog" : "")) return { id: ids[i], st: LP_STAPPEN[k], v: v, nog: !!ronde };
    }
    return null;
  }
  function lpStart(id, st, v) {
    S.lp = id; store.set("lpLaatst", id);
    if (st.gesprek) { S.gMode = "oefen"; oefStart(id, v); go("gesprek"); return; }
    S.lMode = "opdrachten"; var pr = st.id === "woorden" && proefNodig(id); opdStart(id, OPD_STAPPEN.indexOf(st.van), v); S.opd.proef = pr; go("leren");
  }
  // ---- Startblok: getallen, dagen en tijd (js/startblok.js) ----
  // Vijf korte lessen: lezen en luisteren, een tip, en acht vragen die elke keer anders zijn. Klaar = zes van de acht goed.
  var SB = typeof STARTBLOK !== "undefined" ? STARTBLOK.maak(opdDoel()) : null, SB_VRAGEN = 8, SB_GOED = 6;
  function sbStand() { var s = store.get("startblok", {}); return s && typeof s === "object" ? s : {}; }
  function sbAantal() { var s = sbStand(), n = 0; for (var i = 0; i < SB.aantal; i++) if (s[i]) n++; return n; }
  function sbVolgende() { var s = sbStand(); for (var i = 0; i < SB.aantal; i++) if (!s[i]) return i; return 0; }
  function sbNaam() { return L(m("Getallen, dagen en tijd", "Numbers, days and time", "Zahlen, Tage und Uhrzeit", "Nombres, jours et heure")); }
  function sbNaar(x) { S.sb = x; render(); window.scrollTo(0, 0); }
  function sbKaart() {
    var n = sbAantal(), b = el("button", "card sb-kaart" + (n === SB.aantal ? " klaar" : "")); b.type = "button";
    b.appendChild(el("div", "sec-title", "🔢 " + sbNaam() + (n === SB.aantal ? " ✓" : "")));
    b.appendChild(el("div", "nl", L(m("Vijf korte lessen die je in bijna elk gesprek nodig hebt.", "Five short lessons you need in almost every conversation.", "Fünf kurze Lektionen, die du in fast jedem Gespräch brauchst.", "Cinq courtes leçons utiles dans presque toutes les conversations."))));
    b.appendChild(el("div", "oef-niv", n + " " + T("van") + " " + SB.aantal + " " + L(m("lessen", "lessons", "Lektionen", "leçons"))));
    b.addEventListener("click", function () { sbNaar({ les: null }); });
    return b;
  }
  function sbView() {
    var o = S.sb, w = el("div", "leerpad sb"), terug = el("div", "terug-rij");
    if (o.les === null) {
      terug.appendChild(btn("← " + L(m("Leren", "Learn", "Lernen", "Apprendre")), "small terug-sb", function () { sbNaar(null); })); w.appendChild(terug);
      w.appendChild(el("h2", "", "🔢 " + sbNaam()));
      var s = sbStand(), vlg = sbVolgende();
      for (var i = 0; i < SB.aantal; i++) (function (i) {
        var k = el("div", "card lp-stap" + (s[i] ? " klaar" : "") + (i === vlg && !s[i] ? " nu" : "")), kop = el("div", "lp-stap-kop"); k.setAttribute("data-les", i);
        kop.appendChild(el("span", "lp-nr", s[i] ? "✓" : String(i + 1))); kop.appendChild(el("span", "sec-title", L(SB.naam(i)))); kop.appendChild(el("span", "lp-min", "± 4 min")); k.appendChild(kop);
        k.appendChild(btn(s[i] ? L(m("Nog eens", "Again", "Noch einmal", "Encore")) : L(m("Start", "Start", "Start", "Commencer")) + " →", (i === vlg && !s[i] ? "primary " : "") + "small sb-start", function () { sbNaar({ les: i }); }));
        w.appendChild(k);
      })(i);
      return w;
    }
    terug.appendChild(btn("← " + sbNaam(), "small terug-sb", function () { sbNaar({ les: null }); })); w.appendChild(terug);
    w.appendChild(el("h2", "", L(SB.naam(o.les))));
    if (o.q) { w.appendChild(sbQuiz(o)); return w; }
    w.appendChild(el("div", "note", L(m("Tik op een vakje om het te horen en zeg het hardop na.", "Tap a box to hear it and repeat it aloud.", "Tippe auf ein Feld, um es zu hören, und sprich es laut nach.", "Touche une case pour l'écouter et répète à voix haute."))));
    var g = el("div", "sb-tabel" + (o.les === 0 ? " smal" : ""));
    SB.tabel(o.les, lang).forEach(function (r) {
      var c = el("button", "sb-vak"); c.type = "button"; c.appendChild(el("span", "sb-teken", r[0])); c.appendChild(el("b", "", r[1]));
      c.addEventListener("click", function () { speak(r[1]); }); g.appendChild(c);
    });
    w.appendChild(g);
    var t = el("div", "card sb-tip"); t.appendChild(el("div", "", "💡 " + L(SB.tip(o.les)))); w.appendChild(t);
    w.appendChild(el("h3", "", "💬 " + L(m("In een zin", "In a sentence", "In einem Satz", "Dans une phrase"))));
    SB.zinnen(o.les).forEach(function (z) {
      var c = el("div", "card"), r = el("div", "line-row"), tx = el("div", "txt"), d = z[opdDoel()];
      tx.appendChild(el("div", "es", d)); tx.appendChild(el("div", "nl", L(z))); r.appendChild(tx); r.appendChild(speakBtn(d)); r.appendChild(sterKnop(d, L(z))); c.appendChild(r); w.appendChild(c);
    });
    w.appendChild(btn(L(m("Oefenen", "Practise", "Üben", "S'entraîner")) + " →", "primary sb-oefen", function () { o.q = { nr: 0, goed: 0, start: Math.floor(Math.random() * 6) * 6, v: null, keuze: null }; sbNaar(o); }));
    return w;
  }
  function sbQuiz(o) {
    var q = o.q, w = el("div", "sb-quiz");
    if (q.nr >= SB_VRAGEN) {
      var ok = q.goed >= SB_GOED, k = el("div", "card");
      k.appendChild(el("div", ok ? "ok" : "bad", q.goed + " " + T("van") + " " + SB_VRAGEN + " " + L(m("goed", "correct", "richtig", "justes")) + (ok ? " ✓" : "")));
      k.appendChild(el("div", "", ok ? L(m("Deze les is klaar.", "This lesson is done.", "Diese Lektion ist geschafft.", "Cette leçon est terminée.")) : L(m("Nog niet genoeg: zes goed is klaar. Bekijk de les nog eens of probeer het opnieuw.", "Not quite: six correct is enough. Look at the lesson again or try once more.", "Noch nicht genug: Mit sechs richtigen bist du fertig. Sieh dir die Lektion noch einmal an oder versuch es erneut.", "Pas encore : il faut six bonnes réponses. Revois la leçon ou réessaie."))));
      var r0 = el("div", "row"); r0.appendChild(btn(L(m("Nog eens", "Again", "Noch einmal", "Encore")), ok ? "" : "primary", function () { o.q = { nr: 0, goed: 0, start: q.start + 6, v: null, keuze: null }; sbNaar(o); }));
      r0.appendChild(btn(ok ? L(m("Verder", "Go on", "Weiter", "Continuer")) + " →" : L(m("Bekijk de les", "Look at the lesson", "Lektion ansehen", "Revoir la leçon")), ok ? "primary sb-verder" : "sb-verder", function () { sbNaar(ok ? (sbAantal() < SB.aantal ? { les: sbVolgende() } : { les: null }) : { les: o.les }); }));
      k.appendChild(r0); w.appendChild(k); return w;
    }
    var v = q.v || (q.v = SB.vraag(o.les, lang, q.start + q.nr));
    w.appendChild(el("div", "oef-niv", L(m("Vraag", "Question", "Frage", "Question")) + " " + (q.nr + 1) + " " + T("van") + " " + SB_VRAGEN));
    var kaart = el("div", "card big sb-vraag");
    if (v.soort === "hoor") {
      kaart.appendChild(el("div", "", L(m("Luister. Wat hoor je?", "Listen. What do you hear?", "Hör zu. Was hörst du?", "Écoute. Qu'entends-tu ?"))));
      var r = el("div", "row"); r.appendChild(btn("🔊 " + L(m("Luister", "Listen", "Anhören", "Écouter")), "primary sb-luister", function () { speak(v.zeg); }));
      if (q.toon || q.keuze !== null) kaart.appendChild(el("div", "es", v.zeg)); else r.appendChild(btn(L(m("Toon tekst", "Show text", "Text zeigen", "Afficher le texte")), "small sb-toon", function () { q.toon = true; render(); }));
      kaart.appendChild(r);
    } else {
      kaart.appendChild(el("div", "", v.soort === "na" ? L(m("Wat komt hierna?", "What comes next?", "Was kommt danach?", "Qu'est-ce qui vient après ?")) : L(m("Hoe zeg je dit?", "How do you say this?", "Wie sagst du das?", "Comment dit-on ?"))));
      kaart.appendChild(el("div", "es sb-groot", v.toon));
    }
    w.appendChild(kaart);
    var lijst = el("div", "quiz-list");
    v.opts.forEach(function (x) {
      var b = btn(x, q.keuze === null ? "" : (x === v.goed ? "primary" : ""), function () {
        if (q.keuze !== null) return; q.keuze = x; var ok = x === v.goed; if (ok) q.goed++; mascotte(ok); if (v.soort !== "hoor") speak(v.goed); render();
      });
      b.disabled = q.keuze !== null; b.setAttribute("data-goed", x === v.goed ? "1" : "0"); lijst.appendChild(b);
    });
    w.appendChild(lijst);
    if (q.keuze !== null) {
      var f = el("div", "card"), goed = q.keuze === v.goed;
      f.appendChild(el("div", goed ? "ok" : "bad", goed ? T("Goed!") : L(m("Nog niet. Het goede antwoord: ", "Not yet. The right answer: ", "Noch nicht. Die richtige Antwort: ", "Pas encore. La bonne réponse : ")) + v.goed));
      f.appendChild(btn(L(m("Volgende", "Next", "Weiter", "Suivant")) + " →", "primary sb-volgende", function () {
        q.nr++; q.v = null; q.keuze = null; q.toon = false; dagPunt();
        if (q.nr === SB_VRAGEN && q.goed >= SB_GOED) { var s = sbStand(); s[o.les] = 1; store.set("startblok", s); }
        render();
      }));
      w.appendChild(f);
    }
    return w;
  }
  // ---- Lastige punten, eigen fouten en Let op (js/kern.js) ----
  var KP = typeof KERN !== "undefined" ? KERN.punten.filter(function (p) { return p.taal === opdDoel(); }) : [], KP_VRAGEN = 8, KP_GOED = 6;
  if (KP.length && opdDoel() === "fr") KP.push({ id: "fr-liaison", taal: "fr", regels: [], items: KERN.liaison,
    naam: { nl: "Woorden aan elkaar (liaison)", en: "Linking words (liaison)", de: "Wörter verbinden (Liaison)", fr: "La liaison", es: "Unir palabras (liaison)" },
    uitleg: { nl: "Voor een klinker of stomme h hoor je een letter die je anders niet hoort: les amis klinkt als lezami. Na et, en voor sommige woorden met h (les héros), verbind je nooit.", en: "Before a vowel or silent h you hear a letter that is normally silent: les amis sounds like lezami. After et, and before some words with h (les héros), you never link.", de: "Vor einem Vokal oder stummen h hörst du einen sonst stummen Buchstaben: les amis klingt wie lezami. Nach et und vor manchen Wörtern mit h (les héros) verbindest du nie.", fr: "Devant une voyelle ou un h muet, on entend une lettre d'habitude muette : les amis se dit lezami. Après et, et devant un h aspiré (les héros), jamais de liaison.", es: "Ante vocal o h muda se oye una letra que normalmente no suena: les amis suena lezami. Después de et, y ante algunas palabras con h (les héros), nunca se une." } });
  function kpVan(id) { if (String(id).indexOf("r:") === 0) return regelPunt(id.slice(2)); return KP.filter(function (p) { return p.id === id; })[0] || null; }
  function kpStand() { var s = store.get("lastig", {}); return s && typeof s === "object" ? s : {}; }
  function kpAantal() { var s = kpStand(); return KP.filter(function (p) { return s[p.id]; }).length; }
  function kpNaam() { return L(m("Lastige punten", "Tricky points", "Schwierige Punkte", "Points difficiles")); }
  function kpWeg(o) { if (o.terug) { S.kp = null; go(o.terug); window.scrollTo(0, 0); } else kpNaar({ id: null }); }
  function kpNaar(x) { S.kp = x; render(); window.scrollTo(0, 0); }
  // Eén oefenzin: goede zin, het goede en foute stuk, en de betekenis
  function kpZin(it) { if (it.goed) return it; var z = KERN.zin[it[0]]; return { goed: z[opdDoel()], j: it[1], f: it[2], gl: z }; }
  function kpKaart() {
    var n = kpAantal(), b = el("button", "card sb-kaart kp-kaart" + (n === KP.length ? " klaar" : "")); b.type = "button";
    b.appendChild(el("div", "sec-title", "💪 " + kpNaam() + (n === KP.length ? " ✓" : "")));
    b.appendChild(el("div", "nl", L(m("De regels waar de meeste mensen in deze taal over struikelen.", "The rules most people trip over in this language.", "Die Regeln, über die in dieser Sprache die meisten stolpern.", "Les règles qui font trébucher la plupart des gens dans cette langue."))));
    b.appendChild(el("div", "oef-niv", n + " " + T("van") + " " + KP.length + " " + L(m("punten", "points", "Punkte", "points"))));
    b.addEventListener("click", function () { kpNaar({ id: null }); });
    return b;
  }
  function kpView() {
    var o = S.kp, w = el("div", "leerpad kp"), terug = el("div", "terug-rij"), p = o.id && kpVan(o.id);
    w.appendChild(terug);
    if (!p) {
      terug.appendChild(btn("← " + L(m("Leren", "Learn", "Lernen", "Apprendre")), "small terug-kp", function () { kpNaar(null); }));
      w.appendChild(el("h2", "", "💪 " + kpNaam()));
      var s = kpStand();
      KP.forEach(function (x) {
        var k = el("div", "card lp-stap" + (s[x.id] ? " klaar" : "")), kop = el("div", "lp-stap-kop"); k.setAttribute("data-punt", x.id);
        kop.appendChild(el("span", "sec-title", (s[x.id] ? "✓ " : "") + L(x.naam))); kop.appendChild(el("span", "lp-min", "± 3 min")); k.appendChild(kop);
        k.appendChild(btn(s[x.id] ? L(m("Nog eens", "Again", "Noch einmal", "Encore")) : L(m("Start", "Start", "Start", "Commencer")) + " →", "small kp-start", function () { kpNaar({ id: x.id }); }));
        w.appendChild(k);
      });
      return w;
    }
    terug.appendChild(btn("← " + (o.terug ? T("Terug") : kpNaam()), "small terug-kp", function () { kpWeg(o); }));
    w.appendChild(el("h2", "", L(p.naam)));
    if (o.q) { w.appendChild(kpQuiz(p, o)); return w; }
    w.appendChild(el("div", "card sb-tip")).appendChild(el("div", "", "💡 " + L(p.uitleg)));
    p.items.slice(0, 3).forEach(function (it) {
      var c = el("div", "card"), r = el("div", "line-row"), t = el("div", "txt"), z = p.id === "fr-liaison" ? null : kpZin(it), d = z ? z.goed : it[0];
      t.appendChild(el("div", "es ok", "✓ " + d));
      if (z) { t.appendChild(el("div", "es bad", "✗ " + z.goed.replace(z.j, function () { return z.f; }))); t.appendChild(el("div", "nl", L(z.gl))); } else t.appendChild(el("div", "nl", kpKlank(it[1])));
      r.appendChild(t); r.appendChild(speakBtn(d)); c.appendChild(r); w.appendChild(c);
    });
    w.appendChild(btn(L(m("Oefenen", "Practise", "Üben", "S'entraîner")) + " →", "primary kp-oefen", function () { o.q = kpNieuw(p); kpNaar(o); }));
    return w;
  }
  function kpKlank(k) { return k === "-" ? L(m("geen extra klank", "no extra sound", "kein zusätzlicher Laut", "pas de liaison")) : L(m("je hoort een", "you hear a", "du hörst ein", "on entend un")) + " " + k; }
  function kpNieuw(p) { return { nr: 0, goed: 0, volg: OEFEN.schud(p.items.map(function (x, i) { return i; })).slice(0, KP_VRAGEN), keuze: null, opts: null }; }
  // Zin met een open plek en twee antwoorden (ook gebruikt bij Jouw fouten)
  function gatVraag(z, q, na) {
    var w = el("div"), k = el("div", "card big sb-vraag"), i = z.goed.indexOf(z.j), klaar = q.keuze !== null;
    k.appendChild(el("div", "note", L(m("Wat hoort op de open plek?", "What goes in the gap?", "Was gehört in die Lücke?", "Que faut-il mettre dans le trou ?"))));
    k.appendChild(el("div", "es gat-zin", klaar ? z.goed : z.goed.slice(0, i) + "_____" + z.goed.slice(i + z.j.length)));
    if (klaar) k.appendChild(speakBtn(z.goed));
    k.appendChild(el("div", "nl", T("Betekenis:") + " " + L(z.gl)));
    w.appendChild(k);
    if (!q.opts) q.opts = OEFEN.schud([z.j, z.f]);
    var l = el("div", "quiz-list");
    q.opts.forEach(function (x) {
      var b = btn(x, klaar && x === z.j ? "primary" : "", function () { if (q.keuze !== null) return; q.keuze = x; mascotte(x === z.j); na(x === z.j); render(); });
      b.disabled = klaar; b.setAttribute("data-goed", x === z.j ? "1" : "0"); l.appendChild(b);
    });
    w.appendChild(l);
    return w;
  }
  function kpQuiz(p, o) {
    var q = o.q, w = el("div", "sb-quiz"), ok, N = q.volg.length, G = N === KP_VRAGEN ? KP_GOED : Math.ceil(N * 0.75);
    if (q.nr >= N) {
      ok = q.goed >= G; var k = el("div", "card"), r0 = el("div", "row");
      k.appendChild(el("div", ok ? "ok" : "bad", q.goed + " " + T("van") + " " + N + " " + L(m("goed", "correct", "richtig", "justes")) + (ok ? " ✓" : "")));
      if (!ok && N < KP_VRAGEN) k.appendChild(el("div", "", L(m("Nog niet genoeg goed. Lees de uitleg nog eens of probeer het opnieuw.", "Not enough correct yet. Read the explanation again or retry.", "Noch nicht genug richtig. Lies die Erklärung noch einmal oder versuch es erneut.", "Pas encore assez de bonnes réponses. Relis l'explication ou réessaie."))));
      else if (!ok) k.appendChild(el("div", "", L(m("Zes goed is klaar. Lees de uitleg nog eens of probeer het opnieuw.", "Six correct completes it. Read the explanation again or retry.", "Mit sechs richtigen ist es geschafft. Lies die Erklärung noch einmal oder versuch es erneut.", "Il faut six bonnes réponses. Relis l'explication ou réessaie."))));
      r0.appendChild(btn(L(m("Nog eens", "Again", "Noch einmal", "Encore")), ok ? "" : "primary", function () { o.q = kpNieuw(p); kpNaar(o); }));
      r0.appendChild(btn(L(m("Verder", "Go on", "Weiter", "Continuer")) + " →", ok ? "primary kp-verder" : "kp-verder", function () { kpWeg(o); }));
      k.appendChild(r0); w.appendChild(k); return w;
    }
    var it = p.items[q.volg[q.nr]];
    w.appendChild(el("div", "oef-niv", L(m("Vraag", "Question", "Frage", "Question")) + " " + (q.nr + 1) + " " + T("van") + " " + N));
    if (p.id === "fr-liaison") {
      var c = el("div", "card big sb-vraag"), l = el("div", "quiz-list");
      c.appendChild(el("div", "note", L(m("Welke klank hoor je tussen de woorden?", "Which sound do you hear between the words?", "Welchen Laut hörst du zwischen den Wörtern?", "Quel son entends-tu entre les mots ?"))));
      c.appendChild(el("div", "es sb-groot", it[0])); c.appendChild(speakBtn(it[0])); w.appendChild(c);
      ["z", "n", "t", "-"].forEach(function (x) {
        var b = btn(x === "-" ? kpKlank(x) : x, q.keuze !== null && x === it[1] ? "primary" : "", function () { if (q.keuze !== null) return; q.keuze = x; if (x === it[1]) q.goed++; mascotte(x === it[1]); render(); });
        b.disabled = q.keuze !== null; b.setAttribute("data-goed", x === it[1] ? "1" : "0"); l.appendChild(b);
      });
      w.appendChild(l); ok = q.keuze === it[1];
    } else {
      var z = kpZin(it);
      w.appendChild(gatVraag(z, q, function (goed) { if (goed) q.goed++; else mijnFout({ soort: p.soort || "zinsbouw", regel: p.regels[0], juist: z.j, fout: z.f, goed: z.goed }, z.gl); }));
      ok = q.keuze === z.j;
    }
    if (q.keuze !== null) {
      var f = el("div", "card"); f.appendChild(el("div", ok ? "ok" : "bad", ok ? T("Goed!") : T("Niet helemaal. Kijk naar de uitleg.")));
      f.appendChild(el("div", "nl", L(p.uitleg)));
      f.appendChild(btn(L(m("Volgende", "Next", "Weiter", "Suivant")) + " →", "primary kp-volgende", function () {
        q.nr++; q.keuze = null; q.opts = null; dagPunt();
        if (q.nr === N && q.goed >= G) { if (!p.los) { var s = kpStand(); s[p.id] = 1; store.set("lastig", s); } p.regels.forEach(function (r) { foutTelZet(r, null); }); }
        render();
      }));
      w.appendChild(f);
    }
    return w;
  }
  // Eigen fouten: per taalregel één kaart, terug na 1, 2, 4, 8 en 16 dagen, steeds met een andere zin
  function fouten() { var l = store.get("mijnFouten", []); return Array.isArray(l) ? l : []; }
  function dagOver(n) { return vandaagDag(new Date(Date.now() + n * 864e5)); }
  function mijnFout(e, gl) {
    if (!e || !e.regel || e.regel === "mis" || e.soort === "mis" || !e.juist || !e.fout || String(e.goed).indexOf(e.juist) < 0) return;
    foutErbij(e, gl);
    var l = fouten().filter(function (x) { return x.r !== e.regel; });
    l.unshift({ r: e.regel, s: e.soort, goed: e.goed, j: e.juist, f: e.fout, gl: gl || {}, box: 1, due: dagOver(HERHAAL_DAGEN[1]) });
    store.set("mijnFouten", l.slice(0, 60));
  }
  function foutenNu() { var v = vandaagDag(); return fouten().filter(function (x) { return x.due <= v; }); }
  function foutPunt(r) { return KP.filter(function (p) { return p.regels.indexOf(r) >= 0; })[0] || null; }
  // Andere zinnen met dezelfde regel: eerst uit Lastige punten, dan uit alle gesprekken; de eigen zin alleen als er niets anders is
  function foutZinnen(x) {
    var uit = [], p = foutPunt(x.r), gezien = {}; gezien[x.goed] = 1;
    function erbij(z) { if (z.j && z.f && !gezien[z.goed] && z.goed.indexOf(z.j) >= 0) { gezien[z.goed] = 1; uit.push(z); } }
    if (p) p.items.forEach(function (it) { erbij(kpZin(it)); });
    OEFEN.SCENES.forEach(function (sc) { (OEFEN.fouten ? OEFEN.fouten(sc) : []).forEach(function (y) { if (y.echt.regel === x.r) erbij({ goed: y.echt.goed, j: y.echt.juist, f: y.echt.fout, gl: y.goed.gl }); }); });
    return uit.length ? uit : [x];
  }
  function foutAntwoord(r, goed) {
    if (goed) prTel("fouten");
    store.set("mijnFouten", fouten().filter(function (x) {
      if (x.r !== r) return true;
      x.box = goed ? x.box + 1 : 1; x.k = (x.k || 0) + 1;
      if (x.box >= HERHAAL_DAGEN.length) return false;   // vijf keer goed: geleerd
      x.due = dagOver(HERHAAL_DAGEN[x.box]); return true;
    }));
    dagPunt();
  }
  function foutenKaart() {
    if (!fouten().length && !S.mf) return null;
    var c = el("div", "card mijn-fouten"), l = foutenNu(), q = S.mf;
    c.appendChild(el("div", "sec-title", "🩹 " + L(m("Jouw fouten", "Your mistakes", "Deine Fehler", "Tes erreurs")) + (l.length ? " (" + l.length + ")" : "")));
    if (!q && l.length) { var zs = foutZinnen(l[0]); q = S.mf = { r: l[0].r, s: l[0].s, z: zs[(l[0].k || 0) % zs.length], keuze: null, opts: null }; }
    if (!q) { c.appendChild(el("div", "note", L(m("Klaar voor vandaag. Fouten die je maakt, komen hier de volgende dag terug met een andere zin.", "Done for today. Mistakes you make come back here the next day with a different sentence.", "Fertig für heute. Deine Fehler kommen hier am nächsten Tag mit einem anderen Satz zurück.", "Terminé pour aujourd'hui. Tes erreurs reviennent ici le lendemain avec une autre phrase.")))); return c; }
    c.appendChild(gatVraag(q.z, q, function (goed) { foutAntwoord(q.r, goed); }));
    if (q.keuze !== null) {
      var ok = q.keuze === q.z.j, p = foutPunt(q.r), u = p ? L(p.uitleg) : L(OEFEN.foutUitleg({ soort: q.s, regel: q.r, juist: q.z.j, fout: q.z.f, goed: q.z.goed }));
      c.appendChild(el("div", ok ? "ok" : "bad", ok ? T("Goed!") : T("Niet helemaal. Kijk naar de uitleg.")));
      if (u) c.appendChild(el("div", "nl", u));
      c.appendChild(btn(L(m("Volgende", "Next", "Weiter", "Suivant")) + " →", "primary mf-volgende", function () { S.mf = null; render(); }));
    }
    return c;
  }
  // Let op: valse vrienden en letterlijke vertalingen, per eigen taal en onderwerp
  function letOpKaart(id) {
    var l = typeof KERN !== "undefined" && (KERN.letop[lang + ">" + opdDoel()] || []).filter(function (r) { return r[r.length - 1].indexOf(id) >= 0; });
    if (!l || !l.length) return null;
    var c = el("div", "card let-op"), q = function (x) { return "«" + x + "»"; };
    c.appendChild(el("div", "sec-title", "⚠️ " + L(m("Let op", "Watch out", "Achtung", "Attention"))));
    l.forEach(function (r) {
      var rij = el("div", "line-row"), t = el("div", "txt"), v = r[0] === "V", d = v ? r[4] : r[1];
      if (v) {
        t.appendChild(el("div", "", q(r[1]) + " " + L(m("betekent", "means", "bedeutet", "veut dire")) + " " + q(r[2]) + ", " + L(m("niet", "not", "nicht", "pas")) + " " + q(r[3]) + "."));
        t.appendChild(el("div", "nl", q(r[3]) + " = " + r[4]));
      } else {
        t.appendChild(el("div", "", L(m("Zeg", "Say", "Sag", "Dis")) + " " + q(r[1]) + ", " + L(m("niet", "not", "nicht", "pas")) + " " + q(r[2]) + "."));
        t.appendChild(el("div", "nl", r[3]));
      }
      rij.appendChild(t); rij.appendChild(speakBtn(d)); c.appendChild(rij);
    });
    return c;
  }
  // ---- Zeg het zelf: betekenis zien, de zin inspreken of typen, vergelijken met het voorbeeld ----
  var ZELF_N = 3;
  function zelfZinnen(sc) {
    var l = [], nv = Math.min(opdNiv(), OEFEN.aantal(sc)), n = function (b) { return opdGoed(b).es.split(/\s+/).length; };
    if (meeStand().m < 0) {   // rustig: de kortste zinnen tot en met je niveau
      for (var q = 1; q <= nv; q++) l = l.concat(opdBeurten(sc, q).filter(function (b) { return n(b) >= 2; }));
      var k7 = l.filter(function (b) { return n(b) <= 7; }); return k7.length >= ZELF_N ? k7 : l.sort(function (a, b) { return n(a) - n(b); }).slice(0, ZELF_N);
    }
    for (var v = nv; v >= 1 && l.length < ZELF_N; v--) l = l.concat(opdBeurten(sc, v).filter(function (b) { return n(b) >= 2; }));
    var kort = l.filter(function (b) { return n(b) <= 14; });   // eerst zinnen die je in één keer kunt zeggen
    return kort.length >= ZELF_N ? kort : l.sort(function (a, b) { return n(a) - n(b); });
  }
  // ---- Klaar betekent gekund: per opdracht het beste resultaat [goed, vragen]; hoogstens één fout per stap ----
  var OPD_VRAAG = ["woordinvul", "betekenis", "antwoord1", "antwoord2", "foutzoek1", "antwoord3", "foutzoek2", "verbeter", "volgorde", "zelf"];
  function genoeg(g, n) { return n - g <= (n > 2 ? 1 : 0); }
  // Schrijf een resultaat weg (soort leeg = alleen beginnen met bijhouden). r.o = hoe ver je was vóór het bijhouden: dat blijft gedaan
  function opdSchrijf(id, v, soort, g, n) {
    var a = Object.assign({}, opdStore()), rec = Object.assign({ stap: 0, klaar: false }, a[id] || {}, { v: 3 }), r = rec;
    if (v > 1) { rec.n = Object.assign({}, rec.n || {}); r = rec.n[v] = Object.assign({ stap: 0, klaar: false }, rec.n[v] || {}); }
    if (!r.s) { r.o = r.klaar ? OPD_STAPPEN.length : r.stap || 0; r.s = {}; } else r.s = Object.assign({}, r.s);
    if (soort) {
      var oud = r.s[soort];
      if (!oud ? OPD_STAPPEN.indexOf(soort) >= r.o : !genoeg(oud[0], oud[1]) || (n && !oud[1])) r.s[soort] = [g, n];
    }
    a[id] = rec; store.set("opdr", a);
  }
  // Antwoord op een vraag in een opdracht: telt mee; na de laatste vraag van de ronde wordt het bewaard
  function opdUitslag(goed) {
    var o = S.opd, soort = OPD_STAPPEN[o.stap], rt = o.rt || 1;
    if (!o.r || o.r.st !== soort || o.r.n >= rt) o.r = { st: soort, g: 0, n: 0 };
    o.r.n++; if (goed) o.r.g++;
    if (o.r.n >= rt) opdSchrijf(o.scene, opdNiv(), soort, o.r.g, o.r.n);
  }
  function lpDelen(st) { return OPD_STAPPEN.slice(OPD_STAPPEN.indexOf(st.van), st.tot ? OPD_STAPPEN.indexOf(st.tot) : OPD_STAPPEN.length).filter(function (x) { return OPD_VRAAG.indexOf(x) >= 0; }); }
  // Stand van een stap: "" (nog niet gedaan), "nog" (gedaan, nog oefenen) of "klaar" (gekund)
  function lpStand(id, st, v) {
    var so = OEFEN.stand(oefStore(), id), uit = { st: "", g: 0, n: 0 };
    for (var x = v + (st.gesprek ? 0 : 1); x <= so.max; x++) if (so["n" + x] && so["n" + x].gehaald) { uit.st = "klaar"; return uit; }
    if (st.gesprek) return uit;
    var r = opdVan(id, v);
    if (!r.s) { if (r.klaar || (st.tot && (r.stap || 0) >= OPD_STAPPEN.indexOf(st.tot))) uit.st = "klaar"; return uit; }
    var af = lpDelen(st).every(function (d) {
      var y = r.s[d] || (OPD_STAPPEN.indexOf(d) < (r.o || 0) ? [0, 0] : null);
      if (y) { uit.g += y[0]; uit.n += y[1]; }
      return !!y;
    });
    if (af) uit.st = genoeg(uit.g, uit.n) ? "klaar" : "nog";
    return uit;
  }
  function lpKlaar(id, st, v) { return lpStand(id, st, v).st === "klaar"; }
  function lpVanTekst(s) { return s.g + " " + T("van") + " " + s.n + " " + L(m("goed", "correct", "richtig", "justes")); }
  function lpNogTekst(s) { return "↻ " + L(m("Nog oefenen", "Keep practising", "Noch üben", "À retravailler")) + (s.n ? " · " + lpVanTekst(s) : ""); }
  function opdStappenLp() { return LP_STAPPEN.filter(function (st) { return !st.gesprek; }); }
  function opdVerder() {
    dagPunt();
    var o = S.opd, v = opdNiv(), soort = OPD_STAPPEN[o.stap], volgende = o.stap + 1, einde = volgende >= OPD_STAPPEN.length;
    if (OPD_VRAAG.indexOf(soort) >= 0 && !(opdVan(o.scene, v).s || {})[soort]) opdSchrijf(o.scene, v, soort, 0, 0);   // hier was geen vraag
    else opdSchrijf(o.scene, v);
    opdBewaar(o.scene, volgende, false);
    var deel = opdStappenLp().filter(function (st) { return (st.tot ? OPD_STAPPEN.indexOf(st.tot) : OPD_STAPPEN.length) === volgende; })[0];
    o.meld = deel || null; o.r = null;
    if (opdStappenLp().every(function (st) { return lpKlaar(o.scene, st, v); })) opdBewaar(o.scene, volgende, true);
    if (einde) { o.klaar = true; render(); return; }
    o.stap = volgende; o.n = 0; opdNieuw();
  }
  function opdNogEens() { S.opd.n++; S.opd.r = null; opdNieuw(); }
  function opdKeuzeKnoppen() {
    var o = S.opd, r = el("div", "row opd-knoppen");
    if (o.r && o.r.st === OPD_STAPPEN[o.stap] && o.r.n < (o.rt || 1)) {
      r.appendChild(btn(L(m("Volgende", "Next", "Weiter", "Suivant")) + " →", "primary opd-volgende", function () { o.n++; dagPunt(); opdNieuw(); }));
      return r;
    }
    r.appendChild(btn(T("Nog eens"), "", opdNogEens));
    r.appendChild(btn(T("Begrepen, verder →"), "primary", opdVerder));
    return r;
  }
  // Na een stap: gekund, of nog oefenen (doorgaan mag altijd)
  function opdMeld(sc, st) {
    var s = lpStand(sc.id, st, opdNiv()), k = el("div", "card opd-meld " + s.st), t = st.icoon + " " + L(st.naam) + ": ";
    k.setAttribute("data-stap", st.id);
    if (s.st === "klaar") k.appendChild(el("div", "ok", t + "✓" + (s.n ? " " + lpVanTekst(s) : "")));
    else {
      k.appendChild(el("div", "", t + (s.st ? lpNogTekst(s) : L(m("nog niet gedaan", "not done yet", "noch nicht gemacht", "pas encore fait")))));
      k.appendChild(btn(s.st ? T("Nog eens") : L(m("Start", "Start", "Start", "Commencer")) + " →", "small opd-herkans", function () { opdStart(sc.id, OPD_STAPPEN.indexOf(st.van), opdNiv()); window.scrollTo(0, 0); }));
    }
    return k;
  }
  // ---- Zeg het zelf: betekenis zien, de zin inspreken of typen, vergelijken; hulp in drie treden ----
  function zelfScore(doel, t, wie) {
    var naam = oefWoordenVan(wie || ""), r = WOORDSCORE.vergelijk(doel, t, opdDoel()), p = 0, n = 0;
    // je naam hoeft de herkenning niet te kennen: die telt niet mee (behalve als het antwoord alleen je naam is)
    var rest = r.woorden.filter(function (x) { return naam.indexOf(oefWoordenVan(x.w)[0]) < 0; }), tel = rest.length ? rest : r.woorden;
    tel.forEach(function (x) { n++; p += x.s === "goed" ? 1 : x.s === "bijna" ? 0.5 : 0; });
    if (rest.length) r.woorden.forEach(function (x) { if (rest.indexOf(x) < 0) x.s = "goed"; });
    r.score = n ? Math.round(100 * p / n) : 0;
    return r;
  }
  function zelfHint(x) {
    var ws = x.doel.split(/\s+/), naam = oefWoordenVan(x.wie || ""), kern = WOORDSCORE.vergelijk(x.doel, "", opdDoel()).woorden.map(function (y) { return y.w; }).filter(function (y) { return naam.indexOf(oefWoordenVan(y)[0]) < 0; }).sort(function (a, b) { return b.length - a.length; })[0];
    var fs = x.soort && x.soort !== "mis" && OEFEN.FOUTSOORT[x.soort];
    return (fs ? L(m("Let op", "Watch out", "Achtung", "Attention")) + ": " + L(fs) + " · " : "") + ws.length + " " + L(m("woorden", "words", "Wörter", "mots")) + (kern && ws.length > 2 ? " · 🔑 " + kern : "");
  }
  function zelfBegin(doel) {
    var ws = doel.split(/\s+/);
    return ws.map(function (x, i) { return i < Math.ceil(ws.length / 3) ? x : x.replace(/[\p{L}\p{N}]/gu, function (c, p) { return p === 0 || !/[\p{L}\p{N}]/u.test(x.slice(0, p)) ? c : "·"; }); }).join(" ");
  }
  // Inspreken of typen; geeft de onderdelen terug (eerst de knoppen, dan het typveld)
  function zegInvoer(z, klaar, knop, typTekst, x) {
    var boven = el("div"), r = el("div", "chips");
    if (S.listening) r.appendChild(btn("⏹ " + L(m("Stop", "Stop", "Stopp", "Arrêter")), "primary zelf-stop", function () { stopMic(); }));
    else r.appendChild(btn("🎤 " + L(m("Zeg het", "Say it", "Sag es", "Dis-le")), "primary zelf-mic", function () {
      if (heeftSpraakmodelNodig() && !store.get("whModel", null)) { S.whAsk = true; render(); return; }
      S.note = ""; startMic({ onText: function (t) { z.hoor = ((z.hoor || "") + " " + t).trim(); }, blijf: function () { if (z.hoor) { var t = z.hoor; z.hoor = ""; z.spraak = true; klaar(t); } else render(); }, kies: x ? zelfKiesVoor(z, x) : null }); render();
    }));
    if (knop) r.appendChild(knop);
    boven.appendChild(r);
    if (S.whAsk) boven.appendChild(whConsentCard());
    if (S.note) boven.appendChild(el("div", "note", S.note));
    var f = el("form", "zelf-vorm"), inp = el("input"); inp.type = "text"; inp.autocomplete = "off"; inp.setAttribute("autocapitalize", "off"); inp.spellcheck = false;
    inp.placeholder = L(m("Of typ je zin", "Or type your sentence", "Oder tippe deinen Satz", "Ou écris ta phrase")); inp.setAttribute("aria-label", inp.placeholder); inp.value = z.typ || "";
    inp.addEventListener("input", function () { z.typ = inp.value; });
    f.appendChild(inp); var kb = btn(typTekst || L(m("Vergelijk", "Compare", "Vergleichen", "Comparer")), "zelf-klaar"); kb.type = "submit"; f.appendChild(kb);
    f.addEventListener("submit", function (e) { e.preventDefault(); z.spraak = false; klaar(inp.value); });
    return [boven, f];
  }
  // x = { doel, kort, wie, soort }; z = stand van deze beurt; na(res) krijgt "goed", "hulp" of "fout" (ook als je zelf zegt dat het goed was)
  function zelfOefening(z, x, na) {
    var w = el("div", "zelf-oef"), tip = z.tip || 0;
    if (z.t === null) {
      var inv = zegInvoer(z, function (t) {
        t = String(t || "").trim(); if (!t || z.t !== null) return;
        z.t = t; zelfOordeel(z, x, t); misTel(z, x); dagPunt(); if (!z.bijna && !z.wacht) mascotte(z.goed);
        if (!z.res && !z.wacht) { z.res = !(z.goed || z.bijna) || tip > 2 ? "fout" : tip || z.bijna ? "hulp" : "goed"; na(z.res); }   // de eerste poging telt
        render();
      }, tip < 3 ? btn("💡 " + (tip === 0 && !z.over && meeStand().m > 0 ? L(m("Ik kom er niet uit", "I can't figure it out", "Ich komme nicht weiter", "Je n'y arrive pas")) : tip === 0 ? L(m("Hulp", "Hint", "Hilfe", "Aide")) : tip === 1 ? L(m("Meer hulp", "More help", "Mehr Hilfe", "Plus d'aide")) : L(m("Toon de zin", "Show the sentence", "Satz zeigen", "Voir la phrase"))), "small zelf-tip", function () { z.tip = tip + 1; render(); }) : null, null, x);
      w.appendChild(inv[0]);
      if (tip) w.appendChild(el("div", "nl zelf-hint", zelfHint(x)));
      if (tip === 2) w.appendChild(el("div", "es zelf-begin", zelfBegin(x.doel)));
      if (tip > 2) { var tr = el("div", "line-row"); tr.appendChild(el("div", "txt es zelf-heel", x.doel)); tr.appendChild(speakBtn(x.doel)); w.appendChild(tr); }
      w.appendChild(inv[1]);
      return w;
    }
    if (z.wacht) { w.appendChild(zelfWacht(z, na)); return w; }
    var c = el("div", "card"), goed = z.goed, rr = el("div", "line-row"), tx = el("div", "txt"), bij = z.bijna && !z.zelfGoed;
    c.appendChild(el("div", goed || z.zelfGoed ? "ok" : bij ? "zelf-bijna" : "bad", bij ? L(m("Bijna goed. Dit is anders dan in het voorbeeld:", "Almost right. This differs from the example:", "Fast richtig. Das ist anders als im Beispiel:", "Presque juste. Ceci diffère de l'exemple :")) : z.fk && !z.zelfGoed ? L(m("Hier gaat het mis:", "Here's the mistake:", "Hier ist der Fehler:", "Voici l'erreur :")) : z.ander ? L(m("Goed! Zo kan het ook.", "Good! That works too.", "Gut! So geht es auch.", "Bien ! Ça marche aussi.")) : z.kort ? L(m("Goed! Kort mag hier.", "Good! Short is fine here.", "Gut! Kurz ist hier in Ordnung.", "Bien ! Une réponse courte convient ici.")) : goed || z.zelfGoed ? T("Goed!") : z.score.score >= 60 ? L(m("Bijna. Kijk naar de gekleurde woorden.", "Almost. Look at the coloured words.", "Fast. Schau auf die farbigen Wörter.", "Presque. Regarde les mots en couleur.")) : L(m("Nog niet. Vergelijk met het voorbeeld en zeg het nog eens.", "Not yet. Compare with the example and say it again.", "Noch nicht. Vergleiche mit dem Beispiel und sag es noch einmal.", "Pas encore. Compare avec l'exemple et redis-le."))));
    c.appendChild(el("div", "nl", L(m("Jij", "You", "Du", "Toi")) + ": " + (bij ? "" : z.t)));
    if (bij) { var vs = zsVerschil(z.t, z.lijk); c.lastChild.appendChild(oefZinMet(vs.a, "oef-weg")); c.lastChild.appendChild(document.createElement("br")); c.lastChild.appendChild(oefZinMet(vs.b, "oef-erbij")); }
    if (z.fk && !z.zelfGoed) c.appendChild(zsKaart(z));
    tx.appendChild(el("div", "nl", L(m("Voorbeeld", "Example", "Beispiel", "Exemple")) + ":")); if (!z.ander && !z.bijna && !z.fk) tx.appendChild(prWoordKleuren(z.score.woorden)); tx.appendChild(el("div", "es zelf-doel", x.doel));
    rr.appendChild(tx); rr.appendChild(speakBtn(x.doel)); c.appendChild(rr);
    var k = el("div", "chips");
    if (!goed && !z.zelfGoed) {
      c.appendChild(el("div", "note", L(m("Zei je het met andere woorden, of verstond de app je verkeerd? Dan mag je zelf zeggen dat het goed was.", "Did you use other words, or did the app mishear you? Then you can say yourself that it was right.", "Hast du es anders gesagt oder hat die App dich falsch verstanden? Dann darfst du selbst sagen, dass es richtig war.", "Tu l'as dit autrement, ou l'application t'a mal compris ? Tu peux alors dire toi-même que c'était juste."))));
      if (z.bijna) k.appendChild(btn(L(m("Ik zei het goed", "I said it right", "Ich habe es richtig gesagt", "Je l'ai bien dit")) + " ✓", "small zelf-welgoed", function () { z.zelfGoed = true; render(); }));
      else if (z.res === "fout" && tip < 3 && !z.over) k.appendChild(btn(L(m("Ik zei het goed", "I said it right", "Ich habe es richtig gesagt", "Je l'ai bien dit")) + " ✓", "small zelf-welgoed", function () { z.zelfGoed = true; z.res = "hulp"; na("hulp", true); render(); }));
    }
    k.appendChild(btn(L(m("Probeer opnieuw", "Try again", "Noch einmal versuchen", "Réessayer")), "small zelf-opnieuw", function () { z.t = null; z.typ = ""; z.over = true; z.zelfGoed = false; render(); }));
    c.appendChild(k);
    if (z.res !== "goed") c.appendChild(el("div", "nl zelf-terug", "🔁 " + L(m("Deze zin komt snel terug bij Vandaag.", "This sentence will be back in Today soon.", "Dieser Satz kommt bald bei Heute zurück.", "Cette phrase revient bientôt dans Aujourd'hui."))));
    var ook = altKaart(x, z); if (ook) c.appendChild(ook);
    if (x.ook && x.ook.length && z.ander !== x.ook[0]) c.appendChild(el("div", "nl zelf-eigen", "🙋 " + L(m("Jouw eigen zin past hier ook:", "Your own sentence works here too:", "Dein eigener Satz passt hier auch:", "Ta propre phrase convient aussi ici :")) + " " + x.ook[0]));
    w.appendChild(c);
    [klankTip(z), opnKnop(x)].forEach(function (y) { if (y) w.appendChild(y); });
    return w;
  }
  function opdZelf(sc) {
    var o = S.opd, w = el("div", "zelf"), l = zelfRonde(sc), z = o.zelf || (o.zelf = { nr: 0, t: null, tip: 0 });
    if (!l.length) { w.appendChild(opdKeuzeKnoppen()); return w; }
    var b = l[z.nr % l.length], g = opdGoed(b), totaal = o.rt = Math.min(ZELF_N, l.length), ik = o.ik || {}, kort = b.opts.filter(function (y) { return y.ok; })[0], echt = b.opts.filter(function (y) { return y.echt; })[0];
    var x = { doel: opdNaam(g.es), kort: kort ? opdNaam(kort.es) : "", wie: (ik.voor || "") + " " + (ik.achter || ""), soort: echt ? echt.echt.soort : "", id: g.es, gl: {}, ook: [ojVoor(refVan(g.es))].filter(Boolean).map(function (y) { return y.es; }) };
    Object.keys(g.gl).forEach(function (t) { x.gl[t] = oefNaamIk(ik, g.gl[t]); });
    w.appendChild(el("div", "oef-niv", L(m("Zin", "Sentence", "Satz", "Phrase")) + " " + (z.nr + 1) + " " + T("van") + " " + totaal));
    w.appendChild(meePartner(sc, b, z));
    var k = el("div", "card big");
    k.appendChild(el("div", "note", L(m("Zeg of typ dit zelf:", "Say or type this yourself:", "Sag oder tippe das selbst:", "Dis ou écris ceci toi-même :"))));
    k.appendChild(el("div", "big-nl", opdNaamL(g.gl)));
    w.appendChild(k);
    w.appendChild(zelfOefening(z, x, function (res, over) {
      if (over) { o.r.g++; if (o.r.n >= totaal) opdSchrijf(o.scene, opdNiv(), "zelf", o.r.g, o.r.n); }
      else opdUitslag(res !== "fout");
      meeTel(o, totaal, res, over);
      zinErbij(g.es, x, g.gl, b.p, ik, res); kanZet(g.es, res, over);
    }));
    if (z.t === null || z.wacht) return w;
    if (z.nr + 1 < totaal) w.appendChild(btn(L(m("Volgende zin", "Next sentence", "Nächster Satz", "Phrase suivante")) + " →", "primary zelf-volgende", function () { o.zelf = { nr: z.nr + 1, t: null, tip: 0 }; render(); }));
    else { var mk = meeKaart(); if (mk) w.appendChild(mk); w.appendChild(opdKeuzeKnoppen()); }
    return w;
  }
  // ---- Zinnen uit Zeg het zelf komen vanzelf terug: na 1, 2, 4, 8 en 16 dagen, hoogstens acht per dag ----
  var ZH_DAG = 8;
  function zinnenLijst() { var l = store.get("zelfZinnen", []); return Array.isArray(l) ? l : []; }
  function zhGedaan() { var d = store.get("zelfDag", null); return d && d.d === vandaagDag() ? d.n : 0; }
  function zinErbij(id, x, gl, p, ik, res) {
    var l = zinnenLijst(), r = l.filter(function (y) { return y.id === id; })[0], g2 = {};
    if (r) { if (res === "fout") { r.box = 1; r.due = dagOver(HERHAAL_DAGEN[1]); store.set("zelfZinnen", l); } return; }
    Object.keys(gl || {}).forEach(function (t) { g2[t] = oefNaamIk(ik, gl[t]); });
    l.push({ id: id, es: x.doel, k: x.kort, wie: x.wie, s: x.soort, gl: g2, p: oefNaamIk(ik, p), box: 1, due: dagOver(HERHAAL_DAGEN[1]) });
    store.set("zelfZinnen", l.slice(-400));
  }
  // Goed: een stap verder. Met hulp goed: nog eens met dezelfde tussentijd. Fout: opnieuw vanaf morgen.
  function zinAntwoord(id, box, res) {
    store.set("zelfZinnen", zinnenLijst().filter(function (y) {
      if (y.id !== id) return true;
      y.box = res === "goed" ? box + 1 : res === "hulp" ? box : 1;
      if (y.box >= HERHAAL_DAGEN.length) return false;
      y.due = dagOver(HERHAAL_DAGEN[y.box]); return true;
    }));
  }
  function zinnenNu() {
    var v = vandaagDag();
    return zinnenLijst().filter(function (y) { return y.due <= v; }).sort(function (a, b) { return a.due < b.due ? -1 : a.due > b.due ? 1 : 0; }).slice(0, Math.max(0, ZH_DAG - zhGedaan()));
  }
  function zinnenKaart() {
    if (!zinnenLijst().length && !S.zh) return null;
    var c = el("div", "card zeg-weer zelf"), l = zinnenNu(), h = S.zh;
    c.appendChild(el("div", "sec-title", "🎤 " + L(m("Lukt het nog?", "Can you still do it?", "Klappt es noch?", "Tu sais encore ?")) + (l.length ? " (" + l.length + ")" : "")));
    if (!h && l.length) h = S.zh = { r: l[0], z: { t: null, tip: 0 } };
    if (!h) { c.appendChild(el("div", "note", L(m("Klaar voor vandaag. Zinnen uit Zeg het zelf komen hier vanzelf terug.", "Done for today. Sentences from Say it yourself come back here on their own.", "Fertig für heute. Sätze aus Sag es selbst kommen hier von allein zurück.", "Terminé pour aujourd'hui. Les phrases de Dis-le toi-même reviennent ici toutes seules.")))); return c; }
    c.appendChild(opdRegel("partner", h.r.p, null, true));
    c.appendChild(el("div", "note", L(m("Zeg of typ dit zelf:", "Say or type this yourself:", "Sag oder tippe das selbst:", "Dis ou écris ceci toi-même :"))));
    c.appendChild(el("div", "big-nl", L(h.r.gl)));
    c.appendChild(zelfOefening(h.z, { id: h.r.id, gl: h.r.gl, doel: h.r.es, kort: h.r.k, wie: h.r.wie, soort: h.r.s }, function (res, over) {
      zinAntwoord(h.r.id, h.r.box, res); kanZet(h.r.id, res, over); if (!over) store.set("zelfDag", { d: vandaagDag(), n: zhGedaan() + 1 });
    }));
    if (h.z.t !== null && !h.z.wacht) c.appendChild(btn(L(m("Volgende", "Next", "Weiter", "Suivant")) + " →", "primary zh-volgende", function () { S.zh = null; render(); }));
    return c;
  }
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
      var b = x.b.filter(function (r) { return +r.split("/")[0] <= nv; }).map(function (r) { return beurtVan(r, sc.id); }).filter(function (y) { return y && y.opts && n(y) >= 2 && n(y) <= (meeStand().m < 0 ? 7 : 14); }).pop();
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
  // ---- Ronde 3: onverwachte wending, echt lezen en Mijn taaloverzicht ----
  var EX = typeof EXTRA !== "undefined" ? EXTRA : null;
  var WEND_BEGIN = { taxi: 2, betalen: 2, afspraak: 2, wonen: 3, sollicitatie: 2 };   // welke beurt van niveau 1 eraan voorafgaat (anders de eerste)
  function exStand(soort) { var s = store.get(soort, {}); return s && typeof s === "object" ? s : {}; }
  function exZet(soort, id, g) { var s = Object.assign({}, exStand(soort)), x = s[id] || {}; s[id] = { g: Math.max(g, x.g || 0), d: g >= 2 && !(x.g >= 2) ? vandaagDag() : x.d || vandaagDag() }; store.set(soort, s); }
  function exKlaar(soort, id) { var x = exStand(soort)[id]; return !!x && x.g >= 2; }
  function gesprekGehaald(id) { var so = OEFEN.stand(oefStore(), id), n = 0; for (var v = 1; v <= so.max; v++) if (so["n" + v] && so["n" + v].gehaald) n = v; return n; }
  function exOpen(soort, id) { S.ex = { soort: soort, id: id, nr: 0, goed: 0, keuze: null, opts: null }; go("leerpad"); window.scrollTo(0, 0); }
  function wendNaam() { return "🔀 " + L(m("Onverwachte wending", "Unexpected twist", "Unerwartete Wendung", "Imprévu")); }
  function leesNaam() { return "📖 " + L(m("Echt lezen", "Real-life reading", "Echte Texte lesen", "Lire pour de vrai")); }
  // ---- Ronde 20: nieuwe situatie. Zelfde woorden, ander gesprek (js/nieuw.js): twee keer kiezen en twee keer zelf zeggen ----
  if (EX && typeof NIEUW !== "undefined") EX.nieuw = NIEUW.sit; else if (EX) EX.nieuw = {};
  function nieuwNaam() { return "🧭 " + L(m("Nieuwe situatie", "New situation", "Neue Situation", "Nouvelle situation")); }
  function exNaam(soort) { return soort === "nieuw" ? nieuwNaam() : soort === "wending" ? wendNaam() : leesNaam(); }
  function nieuwView(sc, x) {
    var N = EX.nieuw[x.id], d = opdDoel(), w = el("div"), ik = x.ik || (x.ik = oefKiesIk()), n = N.b.length;
    w.appendChild(el("div", "note nw-sit", "📍 " + L(N.s)));
    function goedVan(b) { return b.g || b.z; }
    N.b.slice(0, x.nr).forEach(function (b) { w.appendChild(opdRegel("partner", b.p[d], null, true)); w.appendChild(opdRegel("me", goedVan(b)[d], null, false)); });
    if (x.nr >= n) {
      var wl = wvLijst(x.id, 1) || [], k = el("div", "card nw-woorden"); k.appendChild(el("div", "", L(m("Deze woorden kende je al. Nu gebruikte je ze in een nieuwe situatie:", "You already knew these words. Now you've used them in a new situation:", "Diese Wörter kanntest du schon. Jetzt hast du sie in einer neuen Situation benutzt:", "Tu connaissais déjà ces mots. Tu viens de les utiliser dans une nouvelle situation :"))));
      N.w.forEach(function (i) { var o = wl[i]; if (!o) return; var r = el("div", "line-row"), t = el("div", "txt"); t.appendChild(el("span", "es", o[d])); t.appendChild(el("span", "nl", " = " + L(o))); r.appendChild(t); r.appendChild(speakBtn(o[d])); k.appendChild(r); });
      w.appendChild(exEinde({ soort: "nieuw", id: x.id, goed: x.goed >= 3 ? 2 : 0 }, x.goed + " " + T("van") + " " + n + ". " + L(m("Het lukt je ook in een nieuwe situatie.", "You can do it in a new situation too.", "Es klappt auch in einer neuen Situation.", "Tu y arrives aussi dans une nouvelle situation.")), x.goed + " " + T("van") + " " + n + ". " + L(m("Nog niet helemaal. Probeer het gerust nog een keer.", "Not quite yet. Feel free to try again.", "Noch nicht ganz. Versuch es ruhig noch einmal.", "Pas encore tout à fait. N'hésite pas à réessayer."))));
      w.appendChild(k); return w;
    }
    var b = N.b[x.nr], naar = function () { x.nr++; x.keuze = null; x.opts = null; x.z = null; x.v = false; if (x.nr >= n) exZet("nieuw", x.id, x.goed >= 3 ? 2 : 1); render(); var e = document.querySelector(x.nr >= n ? ".ex-einde" : ".nw-nu"); if (e) window.scrollTo(0, Math.max(0, e.getBoundingClientRect().top + window.pageYOffset - 210)); };
    w.appendChild(opdRegel("partner nw-nu", b.p[d], null, true)); w.appendChild(vertaalTik(x, "v", L(b.p)));
    if (b.g) {
      if (!x.opts) x.opts = OEFEN.schud(["g", "a", "b"]);
      var l = el("div", "quiz-list"), af = x.keuze !== null; w.appendChild(el("div", "note", L(m("Wat zeg je?", "What do you say?", "Was sagst du?", "Que dis-tu ?"))));
      x.opts.forEach(function (k) {
        var q = btn(b[k][d], af && k === "g" ? "primary" : "", function () { if (x.keuze !== null) return; x.keuze = k; if (k === "g") x.goed++; mascotte(k === "g"); dagPunt(); render(); });
        q.disabled = af; q.setAttribute("data-goed", k === "g" ? "1" : "0"); l.appendChild(q);
      });
      w.appendChild(l);
      if (af) {
        var f = el("div", "card"), ok = x.keuze === "g";
        f.appendChild(el("div", ok ? "ok" : "bad", ok ? T("Goed!") : x.keuze === "a" ? L(m("Dat ken je uit het eerste gesprek, maar hier past het niet.", "You know that from the first conversation, but it doesn't fit here.", "Das kennst du aus dem ersten Gespräch, aber hier passt es nicht.", "Tu connais cette phrase de la première conversation, mais elle ne va pas ici.")) : L(m("Dat past niet bij wat de ander zegt.", "That doesn't fit what the other person says.", "Das passt nicht zu dem, was die andere Person sagt.", "Cela ne va pas avec ce que dit l'autre."))));
        f.appendChild(el("div", "nl", "«" + b.p[d] + "» = " + L(b.p))); f.appendChild(el("div", "nl", "«" + b.g[d] + "» = " + L(b.g)));
        f.appendChild(btn(L(m("Verder", "Go on", "Weiter", "Continuer")) + " →", "primary ex-verder", naar)); w.appendChild(f);
      }
      return w;
    }
    if (!x.z) x.z = { t: null, tip: 0 };
    var c = el("div", "card zelf"), y = { doel: b.z[d], kort: "", wie: "Jansen", soort: "" };
    c.appendChild(el("div", "note", L(m("Zeg of typ dit zelf:", "Say or type this yourself:", "Sag oder tippe das selbst:", "Dis ou écris ceci toi-même :")))); c.appendChild(el("div", "big-nl", L(b.z)));
    c.appendChild(zelfOefening(x.z, y, function (res, over) { if (res !== "fout") x.goed++; if (!over) zinErbij(b.z[d], y, b.z, b.p[d], ik, res); }));
    w.appendChild(c);
    if (x.z.t !== null && !x.z.wacht) w.appendChild(btn(L(m("Verder", "Go on", "Weiter", "Continuer")) + " →", "primary ex-verder", naar));
    return w;
  }
  function exKaart(soort, id) {
    if (!EX || !EX[soort][id]) return null;
    var c = el("div", "card ex-kaart"), af = exKlaar(soort, id), slot = soort !== "lezen" && !gesprekGehaald(id); c.setAttribute("data-ex", soort);
    c.appendChild(el("div", "sec-title", exNaam(soort) + (af ? " ✓" : "")));
    c.appendChild(el("div", "nl", soort === "nieuw" ? L(m("Een ander gesprek met de woorden die je net leerde. Lukt het ook hier?", "A different conversation using the words you just learned. Can you do it here too?", "Ein anderes Gespräch mit den Wörtern, die du gerade gelernt hast. Klappt es auch hier?", "Une autre conversation avec les mots que tu viens d'apprendre. Tu y arrives aussi ici ?")) : soort === "wending" ? L(m("Je kent het gesprek, maar nu loopt het anders. Red je je ook dan?", "You know the conversation, but now things go differently. Can you still manage?", "Du kennst das Gespräch, aber jetzt läuft es anders. Kommst du trotzdem zurecht?", "Tu connais la conversation, mais cette fois elle se passe autrement. Tu t'en sors aussi ?")) : L(m("Een bord, kaart of bericht zoals je het onderweg tegenkomt, met twee vragen.", "A sign, menu or message like the ones you come across, with two questions.", "Ein Schild, eine Karte oder eine Nachricht, wie du sie unterwegs siehst, mit zwei Fragen.", "Un panneau, une carte ou un message comme on en voit partout, avec deux questions."))));
    if (slot) c.appendChild(el("div", "note ex-slot", "🔒 " + L(m("Komt vrij als je het oefengesprek haalt.", "Unlocks when you pass the practice conversation.", "Wird frei, wenn du das Übungsgespräch schaffst.", "Disponible quand tu réussis la conversation d'entraînement."))));
    else c.appendChild(btn(af ? L(m("Nog eens", "Again", "Noch einmal", "Encore")) : L(m("Start", "Start", "Start", "Commencer")) + " →", "small ex-start", function () { exOpen(soort, id); }));
    return c;
  }
  function exView() {
    var x = S.ex, sc = OEFEN.scene(x.id), w = el("div", "leerpad ex");
    w.appendChild(el("div", "terug-rij")).appendChild(btn("← " + L(sc.naam), "small terug-ex", function () { S.ex = null; S.lpOpen = S.lp = x.id; render(); window.scrollTo(0, 0); }));
    w.appendChild(el("h2", "", exNaam(x.soort)));
    w.appendChild(x.soort === "nieuw" ? nieuwView(sc, x) : x.soort === "wending" ? wendView(sc, x) : leesView(sc, x));
    return w;
  }
  function exEinde(x, goedTekst, foutTekst) {
    var c = el("div", "card ex-einde"), r = el("div", "row");
    c.appendChild(el("div", x.goed >= 2 ? "ok" : "", x.goed >= 2 ? goedTekst + " ✓" : foutTekst));
    r.appendChild(btn(L(m("Nog eens", "Again", "Noch einmal", "Encore")), x.goed >= 2 ? "" : "primary", function () { exOpen(x.soort, x.id); }));
    r.appendChild(btn(L(m("Verder", "Go on", "Weiter", "Continuer")) + " →", (x.goed >= 2 ? "primary " : "") + "ex-klaar", function () { S.ex = null; S.lpOpen = S.lp = x.id; render(); window.scrollTo(0, 0); }));
    c.appendChild(r); return c;
  }
  // Vertaling pas na een tik, zodat je eerst zelf probeert te begrijpen
  function vertaalTik(x, sl, tekst) {
    if (x[sl]) return el("div", "nl ex-vert", tekst);
    return btn(L(m("Vertaling", "Translation", "Übersetzung", "Traduction")), "small ex-vertaal", function () { x[sl] = true; render(); });
  }
  function wendView(sc, x) {
    var W = EX.wending[x.id], d = opdDoel(), w = el("div"), ik = x.ik || (x.ik = oefKiesIk()), b0 = beurtVan("1/" + (WEND_BEGIN[x.id] || 1), x.id);
    if (b0) {
      w.appendChild(el("div", "oef-niv", L(m("Zo begint het, dat ken je al:", "It starts like this, you know this part:", "So fängt es an, das kennst du schon:", "Voici le début, tu le connais déjà :"))));
      w.appendChild(opdRegel("partner", oefNaamIk(ik, b0.p), null, true)); w.appendChild(opdRegel("me", oefNaamIk(ik, opdGoed(b0).es), null, false));
    }
    w.appendChild(el("div", "oef-niv ex-nu", L(m("En dan:", "And then:", "Und dann:", "Et puis :"))));
    w.appendChild(opdRegel("partner wend-1", W.p1[d], null, true)); w.appendChild(vertaalTik(x, "v1", L(W.p1)));
    if (!x.opts) x.opts = OEFEN.schud(["g1", "a1", "b1"]);
    if (x.nr === 0) {
      w.appendChild(el("div", "note", L(m("Wat zeg je?", "What do you say?", "Was sagst du?", "Que dis-tu ?"))));
      var l = el("div", "quiz-list"), af = x.keuze !== null;
      x.opts.forEach(function (k) {
        var b = btn(W[k][d], af && k === "g1" ? "primary" : "", function () { if (x.keuze !== null) return; x.keuze = k; if (k === "g1") x.goed++; mascotte(k === "g1"); dagPunt(); render(); });
        b.disabled = af; b.setAttribute("data-goed", k === "g1" ? "1" : "0"); l.appendChild(b);
      });
      w.appendChild(l);
      if (af) {
        var f = el("div", "card"), ok = x.keuze === "g1";
        f.appendChild(el("div", ok ? "ok" : "bad", ok ? T("Goed!") : x.keuze === "a1" ? L(m("Dat zeg je normaal in dit gesprek, maar nu is er iets anders aan de hand.", "That's what you normally say here, but now something has changed.", "Das sagst du sonst in diesem Gespräch, aber jetzt ist etwas anders.", "C'est ce que tu dis d'habitude ici, mais cette fois la situation a changé.")) : L(m("Dat past niet bij wat de ander zegt.", "That doesn't fit what the other person says.", "Das passt nicht zu dem, was die andere Person sagt.", "Cela ne va pas avec ce que dit l'autre."))));
        f.appendChild(el("div", "nl", "«" + W.p1[d] + "» = " + L(W.p1))); f.appendChild(el("div", "nl", "«" + W.g1[d] + "» = " + L(W.g1)));
        f.appendChild(btn(L(m("Verder", "Go on", "Weiter", "Continuer")) + " →", "primary ex-verder", function () { x.nr = 1; x.z = { t: null, tip: 0 }; render(); }));
        w.appendChild(f);
      }
      return w;
    }
    w.appendChild(opdRegel("me", W.g1[d], null, false));
    w.appendChild(opdRegel("partner wend-2", W.p2[d], null, true)); w.appendChild(vertaalTik(x, "v2", L(W.p2)));
    if (x.nr === 1) {
      var c = el("div", "card zelf");
      c.appendChild(el("div", "note", L(m("Zeg of typ dit zelf:", "Say or type this yourself:", "Sag oder tippe das selbst:", "Dis ou écris ceci toi-même :"))));
      c.appendChild(el("div", "big-nl", L(W.g2)));
      var y = { doel: W.g2[d], kort: "", wie: "Jansen", soort: "" };
      c.appendChild(zelfOefening(x.z, y, function (res, over) {
        if (res !== "fout") x.goed++;
        if (!over) zinErbij(W.g2[d], y, W.g2, W.p2[d], ik, res);
        exZet("wending", x.id, x.goed);
      }));
      w.appendChild(c);
      if (x.z.t !== null) w.appendChild(btn(L(m("Klaar", "Done", "Fertig", "Terminé")) + " →", "primary ex-af", function () { x.nr = 2; render(); window.scrollTo(0, 0); }));
      return w;
    }
    w.appendChild(opdRegel("me", W.g2[d], null, false));
    w.appendChild(exEinde(x, L(m("Het liep anders en je redde je toch.", "Things went differently and you still managed.", "Es lief anders und du bist trotzdem zurechtgekommen.", "Ça s'est passé autrement et tu t'en es sorti quand même.")), L(m("Nog niet helemaal. Probeer het gerust nog eens.", "Not quite yet. Feel free to try again.", "Noch nicht ganz. Versuch es ruhig noch einmal.", "Pas encore tout à fait. N'hésite pas à réessayer."))));
    return w;
  }
  function leesView(sc, x) {
    var Z = EX.lezen[x.id], d = opdDoel(), w = el("div"), t = el("div", "card lees-tekst lees-" + Z.s), q = Z.q[x.nr];
    t.setAttribute("lang", d);
    Z.t[d].forEach(function (r, i) { t.appendChild(el("div", "lees-regel" + (i ? "" : " eerste"), r)); });
    w.appendChild(t);
    if (!q) {   // na de vragen: de tekst regel voor regel in je eigen taal
      var v = el("div", "card lees-vert"); v.appendChild(el("div", "sec-title", L(m("Vertaling", "Translation", "Übersetzung", "Traduction"))));
      (Z.t[lang] || Z.t.en).forEach(function (r) { v.appendChild(el("div", "", r)); }); w.appendChild(v);
      w.appendChild(exEinde(x, L(m("Je begreep het allebei.", "You got both right.", "Du hast beides verstanden.", "Tu as tout compris.")), x.goed + " " + T("van") + " 2 " + L(m("goed", "correct", "richtig", "justes")) + ". " + L(m("Kijk met de vertaling erbij waar het antwoord staat.", "Use the translation to find where the answer is.", "Schau mit der Übersetzung, wo die Antwort steht.", "Regarde avec la traduction où se trouve la réponse."))));
      return w;
    }
    w.appendChild(el("div", "oef-niv", L(m("Vraag", "Question", "Frage", "Question")) + " " + (x.nr + 1) + " " + T("van") + " 2"));
    w.appendChild(el("div", "card big lees-vraag", L(q.q)));
    if (!x.opts) x.opts = OEFEN.schud([0, 1, 2]);
    var l = el("div", "quiz-list"), af = x.keuze !== null;
    x.opts.forEach(function (k) {
      var b = btn(L(q.o[k]), af && k === 0 ? "primary" : "", function () { if (x.keuze !== null) return; x.keuze = k; if (!k) x.goed++; mascotte(!k); dagPunt(); render(); });
      b.disabled = af; b.setAttribute("data-goed", k === 0 ? "1" : "0"); l.appendChild(b);
    });
    w.appendChild(l);
    if (af) {
      w.appendChild(el("div", x.keuze === 0 ? "ok" : "bad", x.keuze === 0 ? T("Goed!") : L(m("Niet helemaal.", "Not quite.", "Nicht ganz.", "Pas tout à fait."))));
      w.appendChild(btn(L(m("Volgende", "Next", "Weiter", "Suivant")) + " →", "primary ex-volgende", function () { x.nr++; x.keuze = null; x.opts = null; if (x.nr === 2) exZet("lezen", x.id, x.goed); render(); }));
    }
    return w;
  }
  // ======== Ronde 22: Prestaties. Badges in brons, zilver en goud (tekeningen in js/badges.js) ========
  // Opslag "prestaties": { t: tellers, b: { id: [dag brons, dag zilver, dag goud] } }. Alleen op het toestel; er gaat nooit iets af.
  var PRESTATIES = [{ id: "reeks", n: m("Dagen op rij", "Days in a row", "Tage in Folge", "Jours d'affilée"), o: m("dagen achter elkaar je dagdoel gehaald", "days in a row reaching your daily goal", "Tage in Folge das Tagesziel erreicht", "jours d'affilée avec l'objectif atteint"), g: [3, 7, 30] },
    { id: "dagen", n: m("Trouwe oefenaar", "Loyal learner", "Treu dabei", "Toujours là"), o: m("dagen in totaal je dagdoel gehaald, ook met pauzes", "days in total reaching your daily goal, breaks included", "Tage insgesamt das Tagesziel erreicht, auch mit Pausen", "jours au total avec l'objectif atteint, même avec des pauses"), g: [10, 50, 100] },
    { id: "reis", n: m("Reisklaar", "Ready to travel", "Reisefertig", "Prêt à partir"), o: m("situaties uit je reisplan gedaan voor je vertrek", "situations from your travel plan done before you leave", "Situationen aus deinem Reiseplan vor der Abreise geschafft", "situations de ton plan de voyage faites avant le départ"), g: [6, 12, 18] },
    { id: "zinnen", n: m("Zinnen­verzamelaar", "Sentence collector", "Satz­sammler", "Collection de phrases"), o: m("zinnen bewaard met ☆", "sentences saved with ☆", "Sätze mit ☆ gespeichert", "phrases gardées avec ☆"), g: [10, 50, 100] },
    { id: "gesprek", n: m("Gespreks­partner", "Conversation partner", "Gesprächs­partner", "Partenaire de conversation"), o: m("oefengesprekken gehaald, elk over een ander onderwerp", "practice conversations passed, each on a different topic", "Übungsgespräche geschafft, jedes zu einem anderen Thema", "conversations d'entraînement réussies, chacune sur un autre thème"), g: [3, 8, 16] },
    { id: "nieuw", n: m("Ontdekker", "Explorer", "Entdecker", "Esprit d'aventure"), o: m("nieuwe situaties gehaald", "new situations passed", "neue Situationen geschafft", "nouvelles situations réussies"), g: [3, 8, 16] },
    { id: "wending", n: m("Vlotte reactie", "Quick response", "Schnelle Reaktion", "Du tac au tac"), o: m("onverwachte wendingen gehaald", "unexpected twists passed", "unerwartete Wendungen geschafft", "imprévus réussis"), g: [3, 8, 16] },
    { id: "lezen", n: m("Lezer", "Reader", "Leseprofi", "Lecture en vue"), o: m("echte teksten begrepen", "real-life texts understood", "echte Texte verstanden", "textes réels compris"), g: [3, 8, 16] },
    { id: "zelf", n: m("Eigen stem", "Your own voice", "Eigene Stimme", "Ta propre voix"), o: m("zinnen zelf gezegd zonder hulp", "sentences said yourself without help", "Sätze ohne Hilfe selbst gesagt", "phrases dites sans aide"), g: [10, 50, 100] },
    { id: "fouten", n: m("Rechtgezet", "Put right", "Ausgebügelt", "Bien corrigé"), o: m("keer een eigen fout alsnog goed gedaan", "times you got one of your own mistakes right", "Mal einen eigenen Fehler doch noch richtig gemacht", "fois où tu as corrigé une de tes erreurs"), g: [5, 25, 100] },
    { id: "herhalen", n: m("Onthouden", "Remembered", "Gut gemerkt", "Bien retenu"), o: m("keer iets onthouden bij Herhalen", "times you still knew it in Review", "Mal beim Wiederholen noch gewusst", "fois où tu t'en souvenais dans Révision"), g: [25, 100, 300] },
    { id: "praten", n: m("Praatmaker", "Good talker", "Redefreudig", "À l'aise à l'oral"), o: m("zinnen gezegd bij Praten > Gesprek", "sentences said in Talk > Conversation", "Sätze bei Sprechen > Gespräch gesagt", "phrases dites dans Parler > Conversation"), g: [10, 50, 200] }];
  var prRij = [], prBezig = false, prTimer = null;
  function prNaam() { return "🏅 " + L(m("Prestaties", "Achievements", "Erfolge", "Réussites")); }
  function prStand() { var s = store.get("prestaties", null); return s && typeof s === "object" && s.t && s.b ? s : null; }
  function prTel(k, n) { var s = prStand() || prBegin(); s.t[k] = (s.t[k] || 0) + (n || 1); store.set("prestaties", s); if (prAan) prStraks(); }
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
  function prStraks() { if (!prTimer) prTimer = setTimeout(function () { prTimer = null; try { prKijk(); } catch (e) { if (window.console) console.error("prestaties", e); } }, 60); }
  function prOpen(id) { S.ex = null; S.oj = null; S.opv = null; S.ov = "prest"; S.prId = id || null; go("leerpad"); window.scrollTo(0, 0); }
  // Eén melding tegelijk; nooit tijdens een opname, bij Nood of over een andere melding heen
  function prToon() {
    if (prBezig || !prRij.length) return;
    if (S.listening || S.tab === "nood" || document.getElementById("spSplash")) { prBezig = true; setTimeout(function () { prBezig = false; prToon(); }, 300); return; }
    prBezig = true; var x = prRij.shift(), d = el("button", "pr-melding"); d.type = "button"; d.id = "prMelding";
    d.innerHTML = BADGE.svg(x.id, x.trap, x.merk, L(prMetaal(x.trap))); var t = el("span", ""); t.setAttribute("role", "status");
    t.appendChild(el("b", "", L(m("Nieuwe badge", "New badge", "Neues Abzeichen", "Nouveau badge")))); t.appendChild(el("span", "", L(x.naam).replace(/ ?:.*$/, ""))); d.appendChild(t);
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
  function prMetaal(i) { return [null, m("Brons", "Bronze", "Bronze", "Bronze"), m("Zilver", "Silver", "Silber", "Argent"), m("Goud", "Gold", "Gold", "Or")][i]; }
  function prBalk(n, van) { var b = el("div", "oef-balk"), v = el("div", "oef-balk-vul"); v.style.width = Math.round(Math.min(1, n / van) * 100) + "%"; b.appendChild(v); return b; }
  // Dichtstbijzijnde badge: minstens halverwege
  function prBijna(s) {
    var u = prNu(s), best = null;
    PRESTATIES.forEach(function (x) { var g = prDoelen(x), t = prTrap(s, x.id); while (t < 3 && u[x.id] >= g[t]) t++; if (t > 2) return; var q = u[x.id] / g[t]; if (q >= .5 && (!best || q > best.q)) best = { q: q, x: x, n: u[x.id], van: g[t] }; });
    return best;
  }
  function prRegel() {
    var s = prStand() || prBegin(), b = prBijna(s);
    var k = btn(prNaam() + (b ? " · " + L(m("Bijna", "Almost there", "Fast geschafft", "Presque")) + ": " + L(b.x.n) + " " + b.n + "/" + b.van : ""), "small pr-regel", function () { prOpen(b ? b.x.id : null); });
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
    w.appendChild(el("div", "terug-rij")).appendChild(vhTerug("terug-ov"));
    w.appendChild(el("h2", "", prNaam())); w.appendChild(el("div", "note", L(m("Badges voor wat je doet en wat je kunt. Wat je verdient, raak je nooit meer kwijt.", "Badges for what you do and what you can do. What you earn, you never lose.", "Abzeichen für das, was du tust und was du kannst. Was du verdienst, verlierst du nie wieder.", "Des badges pour ce que tu fais et ce que tu sais faire. Ce que tu gagnes, tu ne le perds jamais."))));
    w.appendChild(el("div", "pr-tel", L(m("{n} badges verdiend", "{n} badges earned", "{n} Abzeichen verdient", "{n} badges gagnés")).replace("{n}", tot)));
    w.appendChild(el("div", "sec-title", L(m("Wat je doet", "What you do", "Was du tust", "Ce que tu fais"))));
    var g = el("div", "pr-rooster");
    PRESTATIES.forEach(function (x) {
      var t = prTrap(s, x.id), d = prDoelen(x), van = d[Math.min(t, 2)], n = u[x.id], o = el("span", "pr-onder");
      o.appendChild(el("span", "pr-n", t > 2 ? "✓ " + n : n + " / " + van)); if (t < 3) o.appendChild(prBalk(n, van));
      var k = prKaart(s, x.id, L(x.n), t, String(d[Math.max(0, t - 1)]), o);
      if (S.prId === x.id) { var m2 = el("div", "pr-meer"); d.forEach(function (q, i) { m2.appendChild(prTrede(s, x.id, i, String(q), q + " " + L(x.o))); }); k.appendChild(m2); }
      g.appendChild(k);
    });
    w.appendChild(g); w.appendChild(el("div", "sec-title", L(m("Wat je kunt", "What you can do", "Was du kannst", "Ce que tu sais faire"))));
    var h = el("div", "pr-rooster"), los = OEFEN.SCENES.filter(function (sc) { return !prTrap(s, sc.id); }), toon = OEFEN.SCENES.filter(function (sc) { return prTrap(s, sc.id); });
    var vg = los.filter(function (sc) { return S.prId === sc.id; })[0] || los[0]; if (vg) toon.push(vg);
    toon.forEach(function (sc) {
      var t = prTrap(s, sc.id), k = prKaart(s, sc.id, L(sc.naam), t, "*", t ? null : el("span", "pr-onder", L(m("Hierna", "Up next", "Als Nächstes", "Ensuite"))));
      if (S.prId === sc.id) {
        var m2 = el("div", "pr-meer"); [m("Oefengesprek gehaald", "Practice conversation passed", "Übungsgespräch geschafft", "Conversation d'entraînement réussie"), m("Ook gelukt in een nieuwe situatie", "Also managed in a new situation", "Auch in einer neuen Situation geschafft", "Réussi aussi dans une nouvelle situation"), m("Alle doelen lukken na een week nog steeds", "All goals still work a week later", "Alle Ziele klappen nach einer Woche immer noch", "Tous les objectifs réussis une semaine après")].forEach(function (q, i) { m2.appendChild(prTrede(s, sc.id, i, "*", L(q))); });
        m2.appendChild(btn(L(m("Naar dit onderwerp", "Go to this topic", "Zu diesem Thema", "Vers ce thème")) + " →", "small pr-naar", function () { S.ov = null; S.prId = null; S.lpOpen = sc.id; render(); window.scrollTo(0, 0); })); k.appendChild(m2);
      }
      h.appendChild(k);
    });
    w.appendChild(h); if (los.length > 1) w.appendChild(el("div", "note", L(m("Nog {n} onderwerpen met een eigen badge.", "{n} more topics with their own badge.", "Noch {n} Themen mit eigenem Abzeichen.", "Encore {n} thèmes avec leur propre badge.")).replace("{n}", los.length - 1)));
    return w;
  }

  // Naast of onder een knop van de onderbalk tikken telt ook: de dichtstbijzijnde knop
  document.addEventListener("click", function (e) {
    if (!e.target || e.target.id !== "nav") return;
    var best = null, af = 1e9; [].forEach.call(e.target.querySelectorAll(".deel-btn"), function (b) { var r = b.getBoundingClientRect(), d = Math.abs((r.left + r.right) / 2 - e.clientX); if (d < af) { af = d; best = b; } });
    if (best) best.click();
  });
  // ---- Ronde 23: Mijn voortgang (één tegel bij Leren voor alles wat je bereikt hebt) ----
  function vhNaam() { return "📈 " + L(m("Mijn voortgang", "My progress", "Mein Fortschritt", "Mes progrès")); }
  function vhOpen() { S.ex = null; S.oj = null; S.opv = null; S.prId = null; S.lpOpen = null; S.ov = "voort"; go("leerpad"); window.scrollTo(0, 0); }
  function vhTerug(cls) { return btn("← " + L(m("Mijn voortgang", "My progress", "Mein Fortschritt", "Mes progrès")), "small " + cls, vhOpen); }
  function vhView() {
    var w = el("div", "leerpad vh"); prKijk(true); var s = prStand(), b = 0, d = 0, dn = 0;
    PRESTATIES.forEach(function (x) { b += prTrap(s, x.id); });
    OEFEN.SCENES.forEach(function (sc) { b += prTrap(s, sc.id); d += doelenGelukt(sc.id); dn += doelenVan(sc.id).length; });
    w.appendChild(el("div", "terug-rij")).appendChild(btn("← " + L(m("Leren", "Learn", "Lernen", "Apprendre")), "small terug-ov", function () { S.ov = null; render(); window.scrollTo(0, 0); }));
    w.appendChild(el("h2", "", vhNaam()));
    var k = el("div", "vh-kop");
    [["🔥", dagStand().reeks || 0, m("Dagen op rij", "Days in a row", "Tage in Folge", "Jours d'affilée")], ["🌿", d + " / " + dn, m("Doelen gelukt", "Goals reached", "Ziele geschafft", "Objectifs atteints")], ["🏅", b, m("Badges", "Badges", "Abzeichen", "Badges")]].forEach(function (x) {
      var c = el("div", "vh-getal"); c.appendChild(el("div", "vh-n", x[0] + " " + x[1])); c.appendChild(el("div", "vh-l", L(x[2]))); k.appendChild(c);
    });
    w.appendChild(k);
    [["🎯", m("Oefengesprekken", "Practice conversations", "Übungsgespräche", "Conversations d'entraînement"), m("Je niveau en beste score per gesprek", "Your level and best score per conversation", "Deine Stufe und dein bestes Ergebnis pro Gespräch", "Ton niveau et ton meilleur score par conversation"), function () { S.ov = null; S.lMode = "voortgang"; go("leren"); }],
     ["🏅", m("Prestaties", "Achievements", "Erfolge", "Réussites"), m("Badges voor wat je doet en wat je kunt", "Badges for what you do and what you can do", "Abzeichen für das, was du tust und kannst", "Des badges pour ce que tu fais et ce que tu sais faire"), function () { prOpen(); }],
     ["📄", m("Mijn taaloverzicht", "My language overview", "Meine Sprachübersicht", "Mon bilan de langue"), m("Wat zonder hulp lukte, ook als pdf", "What worked without help, also as a PDF", "Was ohne Hilfe geklappt hat, auch als PDF", "Ce que tu as réussi sans aide, aussi en PDF"), function () { S.ov = true; S.ovFout = ""; render(); window.scrollTo(0, 0); }],
     ["🎧", m("Hoor je vooruitgang", "Hear your progress", "Hör deinen Fortschritt", "Écoute tes progrès"), m("Je eerste en je laatste opname naast elkaar", "Your first and latest recording side by side", "Deine erste und deine letzte Aufnahme nebeneinander", "Ton premier et ton dernier enregistrement côte à côte"), function () { S.ov = null; S.opv = true; S.opl = null; render(); window.scrollTo(0, 0); }]
    ].forEach(function (x) {
      var r = el("button", "btn tegel vh-rij"), t = el("span", "vh-t"); r.type = "button"; r.appendChild(el("span", "vh-ic", x[0]));
      t.appendChild(el("b", "", L(x[1]))); t.appendChild(el("span", "", L(x[2]))); r.appendChild(t); r.appendChild(el("span", "vh-pijl", "›")); r.addEventListener("click", x[3]); w.appendChild(r);
    });
    return w;
  }
  // Onderwerp: de volgende stap als grote knop bovenaan, doelen en Let op ingeklapt eronder
  function lpNu(sc, nv) {
    if (nivKeuze() === 0 && nv === 1 && lpHeeftBasis(sc.id) && !lpBasisKlaar(sc.id) && !lpAantal(sc.id, 1))
      return btn("🌱 " + L(m("Eerst de basis", "The basics first", "Erst die Grundlagen", "D'abord les bases")) + " →", "primary lp-nu", function () { S.lpBasis = sc.id; S.lpBasisQ = null; render(); window.scrollTo(0, 0); });
    var st = LP_STAPPEN.filter(function (x) { return !lpStand(sc.id, x, nv).st; })[0] || LP_STAPPEN.filter(function (x) { return !lpKlaar(sc.id, x, nv); })[0]; if (!st) return null;
    var b = btn("", "primary lp-nu", function () { if (nv === lpNiv(sc.id)) S.lpNivK = null; lpStart(sc.id, st, nv); }); b.setAttribute("data-nu", st.id);
    b.appendChild(el("span", "", (lpStand(sc.id, st, nv).st ? L(m("Nog eens", "Again", "Noch einmal", "Encore")) : L(m("Start", "Start", "Start", "Commencer"))) + ": " + L(st.naam) + " →"));
    b.appendChild(el("small", "", L(m("Stap {a} van {b}", "Step {a} of {b}", "Schritt {a} von {b}", "Étape {a} sur {b}")).replace("{a}", LP_STAPPEN.indexOf(st) + 1).replace("{b}", LP_STAPPEN.length) + " · ± " + lpMin(st) + " min"));
    return b;
  }
  function lpVouw(sleutel, kaart, tel) {
    if (!kaart) return null;
    var d = el("details", "lp-vouw"), k = kaart.querySelector(".sec-title"), o = S.lpVouw || (S.lpVouw = {}), s = el("summary", "", k.textContent + " · " + tel);
    k.parentNode.removeChild(k); d.open = !!o[sleutel]; d.setAttribute("data-vouw", sleutel);
    d.addEventListener("toggle", function () { o[sleutel] = d.open; }); d.appendChild(s); d.appendChild(kaart); return d;
  }

  // ---- Mijn taaloverzicht: wat aantoonbaar lukte, om zelf te bewaren of te delen (pdf, op je toestel gemaakt) ----
  function ovDatum(d) { try { return new Date(d + "T12:00:00").toLocaleDateString(lang, { day: "numeric", month: "long", year: "numeric" }); } catch (e) { return d; } }
  function ovTaal() { try { var t = new Intl.DisplayNames([lang], { type: "language" }).of(opdDoel()); return t.charAt(0).toUpperCase() + t.slice(1); } catch (e) { return opdDoel().toUpperCase(); } }
  // Eén lijst met regels, voor het scherm en voor de pdf: k = kop, o = onderwerp, r = regel, n = kleine tekst
  function ovRegels() {
    var k = kanStand(), uit = [], tel = { g: 0, b: 0, c: 0, l: 0, w: 0 }, naam = String(store.get("ovNaam", "") || "").trim(), per = [];
    OEFEN.SCENES.forEach(function (sc) {
      var r = [];
      doelenVan(sc.id).forEach(function (x) {
        var s = doelStand(sc.id, x); if (s.n < 2) return;
        var ds = x.b.map(function (ref) { return k[sc.id + "/" + ref]; }).filter(function (y) { return y && (s.n === 3 ? y.b : y.d); }).map(function (y) { return s.n === 3 ? y.b : y.d; }).sort();
        var t = L(x.t); t = t.charAt(0).toUpperCase() + t.slice(1); tel.g++; if (s.n === 3) tel.b++;
        r.push(["r", t + " (" + (s.n === 3 ? L(m("na een week nog steeds gelukt", "still worked a week later", "klappt auch nach einer Woche", "toujours réussi une semaine après")) : L(m("zelf gezegd zonder hulp", "said it without help", "ohne Hilfe selbst gesagt", "dit sans aide"))) + ", " + ovDatum(ds[0]) + (s.op ? "; " + L(m("tijd om op te frissen", "time to refresh", "Zeit zum Auffrischen", "à rafraîchir")) : "") + ")"]);
      });
      var g = gesprekGehaald(sc.id); if (g) { tel.c++; r.push(["r", L(m("Oefengesprek gehaald op niveau", "Passed the practice conversation at level", "Übungsgespräch geschafft auf Niveau", "Conversation d'entraînement réussie au niveau")) + " " + g + " " + T("van") + " " + OEFEN.aantal(sc.id)]); }
      if (exKlaar("lezen", sc.id)) { tel.l++; r.push(["r", L(m("Een echte tekst begrepen", "Understood a real-life text", "Einen echten Text verstanden", "Compris un texte réel"))]); }
      if (exKlaar("nieuw", sc.id)) r.push(["r", L(m("Dezelfde woorden gebruikt in een nieuwe situatie", "Used the same words in a new situation", "Dieselben Wörter in einer neuen Situation benutzt", "Utilisé les mêmes mots dans une nouvelle situation"))]);
      if (exKlaar("wending", sc.id)) { tel.w++; r.push(["r", L(m("Gereageerd op een onverwachte wending", "Responded to an unexpected twist", "Auf eine unerwartete Wendung reagiert", "Réagi à un imprévu"))]); }
      if (r.length) per.push([["o", L(sc.naam)]].concat(r));
    });
    uit.push(["k", L(m("Mijn taaloverzicht", "My language overview", "Meine Sprachübersicht", "Mon bilan de langue"))]);
    if (naam) uit.push(["r", L(m("Naam", "Name", "Name", "Nom")) + ": " + naam]);
    uit.push(["r", L(m("Taal", "Language", "Sprache", "Langue")) + ": " + ovTaal()]);
    uit.push(["r", L(m("Datum", "Date", "Datum", "Date")) + ": " + ovDatum(vandaagDag())]);
    uit.push(["r", tel.g + " " + T("van") + " " + OEFEN.SCENES.reduce(function (n, s) { return n + doelenVan(s.id).length; }, 0) + " " + L(m("doelen gelukt", "goals reached", "Ziele geschafft", "objectifs atteints")) + ", " + L(m("waarvan na een week nog steeds", "of which still working a week later", "davon auch nach einer Woche", "dont toujours une semaine après")) + ": " + tel.b]);
    per.forEach(function (x) { uit = uit.concat(x); });
    uit.push(["n", L(m("De doelen passen bij ERK-niveau A1 tot A2. Dat is een inschatting van de makers van de app.", "The goals match CEFR level A1 to A2. This is an estimate by the makers of the app.", "Die Ziele passen zum GER-Niveau A1 bis A2. Das ist eine Einschätzung der App-Macher.", "Les objectifs correspondent au niveau A1 à A2 du CECR. C'est une estimation des créateurs de l'application."))]);
    uit.push(["n", L(m("Eigen oefenresultaat, automatisch beoordeeld door de app. Geen officieel examen of diploma.", "Own practice results, checked automatically by the app. Not an official exam or diploma.", "Eigene Übungsergebnisse, automatisch von der App geprüft. Keine offizielle Prüfung und kein Diplom.", "Résultats d'entraînement personnels, évalués automatiquement par l'application. Ni examen officiel ni diplôme."))]);
    uit.push(["n", "SpeechPartner"]);
    return { r: uit, leeg: !per.length };
  }
  function ovView() {
    var w = el("div", "leerpad ov"), o = ovRegels();
    w.appendChild(el("div", "terug-rij")).appendChild(vhTerug("terug-ov"));
    w.appendChild(el("h2", "", "📄 " + o.r[0][1]));
    w.appendChild(el("div", "note", L(m("Hier staat alleen wat je zelf zonder hulp zei of haalde. Jij bepaalt of je het deelt; de app stuurt niets op.", "This only shows what you said yourself without help or passed. You decide whether to share it; the app sends nothing.", "Hier steht nur, was du ohne Hilfe selbst gesagt oder geschafft hast. Du entscheidest, ob du es teilst; die App verschickt nichts.", "Seul ce que tu as dit sans aide ou réussi figure ici. C'est toi qui décides de le partager ; l'application n'envoie rien."))));
    if (o.leeg) { w.appendChild(el("div", "card ov-leeg", L(m("Nog niets om te laten zien. Doe bij een onderwerp de stap Zeg het zelf.", "Nothing to show yet. Do the step Say it yourself in a topic.", "Noch nichts zu zeigen. Mach bei einem Thema den Schritt Sag es selbst.", "Rien à montrer pour l'instant. Fais l'étape Dis-le toi-même dans un thème.")))); return w; }
    var nk = el("div", "card"), lb = el("label", "ov-naam", L(m("Naam op het overzicht (mag leeg blijven)", "Name on the overview (may be left empty)", "Name auf der Übersicht (darf leer bleiben)", "Nom sur le bilan (facultatif)"))), inp = el("input"); inp.type = "text"; inp.autocomplete = "off"; inp.maxLength = 60; inp.value = store.get("ovNaam", "") || "";
    inp.addEventListener("input", function () { store.set("ovNaam", inp.value); }); inp.addEventListener("change", function () { render(); });
    lb.appendChild(inp); nk.appendChild(lb);
    nk.appendChild(btn("📄 " + L(m("Bewaar of deel als pdf", "Save or share as PDF", "Als PDF speichern oder teilen", "Enregistrer ou partager en PDF")), "primary ov-pdf", function () { ovDeel(); }));
    if (pdfTekens(inp.value).replace(/[^?]/g, "").length > inp.value.replace(/[^?]/g, "").length) nk.appendChild(el("div", "note ov-letters", L(m("De pdf kent alleen Latijnse letters. Schrijf je naam zoals in je paspoort onderaan.", "The PDF only supports Latin letters. Write your name as in the bottom lines of your passport.", "Die PDF kennt nur lateinische Buchstaben. Schreib deinen Namen wie unten in deinem Pass.", "Le PDF ne connaît que les lettres latines. Écris ton nom comme en bas de ton passeport."))));
    if (S.ovFout) nk.appendChild(el("div", "bad", S.ovFout));
    w.appendChild(nk);
    var c = el("div", "card ov-blad");
    o.r.slice(1).forEach(function (x) { c.appendChild(el("div", "ov-" + x[0], x[1])); });
    w.appendChild(c);
    return w;
  }
  // Tekens die de pdf kent; andere Latijnse letters zonder hun streepje of haakje, de rest wordt een vraagteken
  var PDF_ANDERS = { "Ł": "L", "ł": "l", "Đ": "D", "đ": "d", "ı": "i", "İ": "I", "Ħ": "H", "ħ": "h", "ʼ": "'", "−": "-" };
  function pdfTekens(t) { return String(t).replace(/[\u202f\u2009]/g, "\u00a0").split("").map(function (c) { var n = c.charCodeAt(0), a; if (n < 32) return " "; if (n < 127 || (n >= 160 && n < 256) || "€‚„…‘’“”•–—™œŒŠšŽžŸ".indexOf(c) >= 0) return c; if (PDF_ANDERS[c]) return PDF_ANDERS[c]; a = c.normalize ? c.normalize("NFD")[0] : c; return /[A-Za-z]/.test(a) ? a : "?"; }).join(""); }
  // Kleine pdf-schrijver (A4, Helvetica, West-Europese tekens), zodat bewaren zonder internet en zonder extra bibliotheek werkt
  function pdfMaak(regels, titel) {
    var EXTRA_T = { "€": 128, "‚": 130, "„": 132, "…": 133, "‘": 145, "’": 146, "“": 147, "”": 148, "•": 149, "–": 150, "—": 151, "™": 153, "œ": 156, "Œ": 140, "Š": 138, "š": 154, "Ž": 142, "ž": 158, "Ÿ": 159 };
    function tekens(t) { return pdfTekens(t).split("").map(function (c) { return EXTRA_T[c] ? String.fromCharCode(EXTRA_T[c]) : c; }).join(""); }
    function esc(t) { return tekens(t).replace(/([\\()])/g, "\\$1"); }
    var ctx = document.createElement("canvas").getContext("2d"), ST = { k: [20, true, 0, 10], o: [12.5, true, 12, 3], r: [11, false, 0, 3], n: [9, false, 6, 2] };
    var pag = [[]], y = 842 - 56, L0 = 56, B = 595 - 2 * 56;
    function zet(t, m_, vet) { if (y - m_ < 56) { pag.push([]); y = 842 - 56; } y -= m_ * 1.25; pag[pag.length - 1].push("BT /F" + (vet ? 2 : 1) + " " + m_ + " Tf " + L0 + " " + y.toFixed(1) + " Td (" + esc(t) + ") Tj ET"); }
    regels.forEach(function (r, i) {
      var s = ST[r[0]], nu = "";
      if (r[0] === "n" && regels[i - 1][0] !== "n") y -= 10;
      if (r[0] === "o" && y < 56 + 60) { pag.push([]); y = 842 - 56; }   // onderwerp niet los onderaan
      y -= s[2]; ctx.font = (s[1] ? "bold " : "") + s[0] + "px Helvetica, Arial, sans-serif";
      r[1].split(/\s+/).forEach(function (wd) { var p = nu ? nu + " " + wd : wd; if (nu && ctx.measureText(p).width > B * 0.96) { zet(nu, s[0], s[1]); nu = wd; } else nu = p; });
      if (nu) zet(nu, s[0], s[1]);
      y -= s[3];
    });
    var obj = ["<< /Type /Catalog /Pages 2 0 R >>", "", "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>", "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>", "<< /Title (" + esc(titel) + ") /Producer (SpeechPartner) >>"], kids = [];
    pag.forEach(function (p) {
      var s = p.join("\n"); obj.push("<< /Length " + s.length + " >>\nstream\n" + s + "\nendstream");
      obj.push("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents " + obj.length + " 0 R >>"); kids.push(obj.length + " 0 R");
    });
    obj[1] = "<< /Type /Pages /Kids [" + kids.join(" ") + "] /Count " + kids.length + " >>";
    var u = "%PDF-1.4\n", pos = [];
    obj.forEach(function (o, i) { pos.push(u.length); u += (i + 1) + " 0 obj\n" + o + "\nendobj\n"; });
    var x = u.length; u += "xref\n0 " + (obj.length + 1) + "\n0000000000 65535 f \n" + pos.map(function (p) { return ("0000000000" + p).slice(-10) + " 00000 n \n"; }).join("") + "trailer\n<< /Size " + (obj.length + 1) + " /Root 1 0 R /Info 5 0 R >>\nstartxref\n" + x + "\n%%EOF";
    var by = new Uint8Array(u.length); for (var i = 0; i < u.length; i++) by[i] = u.charCodeAt(i) & 255;
    return by;
  }
  function ovDeel() {
    S.ovFout = "";
    try {
      var o = ovRegels(), by = pdfMaak(o.r, o.r[0][1]), naam = "SpeechPartner-" + opdDoel() + "-" + vandaagDag() + ".pdf", f = null;
      try { f = new File([by], naam, { type: "application/pdf" }); } catch (e) {}
      if (f && navigator.canShare && navigator.canShare({ files: [f] }) && /iphone|ipad|ipod|android/i.test(navigator.userAgent)) { navigator.share({ files: [f], title: o.r[0][1] }).catch(function (e) { if (e && e.name !== "AbortError") ovBewaar(by, naam); }); return; }
      ovBewaar(by, naam);
    } catch (e) { S.ovFout = L(m("De pdf maken lukte niet. Maak een schermafdruk of probeer het opnieuw.", "The PDF couldn't be made. Take a screenshot or try again.", "Die PDF konnte nicht erstellt werden. Mach einen Screenshot oder versuch es noch einmal.", "Impossible de créer le PDF. Fais une capture d'écran ou réessaie.")); render(); }
  }
  function ovBewaar(by, naam) { var a = document.createElement("a"), u = URL.createObjectURL(new Blob([by], { type: "application/pdf" })); a.href = u; a.download = naam; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 60000); }
  // ---- Ronde 6: bij Zeg het zelf kiest Whisper (iPhone) tussen de goede zin en de bekende fout; de herkenning zelf blijft gelijk ----
  // Grenzen geijkt op opnames in vijf talen (25-12-2026): g = gemiddelde per teken, w = zwakste woord, twijfel = klein verschil tussen goed en fout
  var KIES = { g: -2.0, w: -5.0, twijfel: 2, wacht: 12000, meer: 6 };
  function whKies(audio, zinnen) {
    return new Promise(function (ok, nee) {
      if (!WH.ready || !WH.worker) { nee(new Error("niet klaar")); return; }
      var id = ++WH.jobId; WH.jobs[id] = [ok, nee];
      setTimeout(function () { if (WH.jobs[id]) { delete WH.jobs[id]; nee(new Error("te lang")); } }, KIES.wacht);
      WH.worker.postMessage({ type: "kies", id: id, audio: audio, code: opdDoel(), zinnen: zinnen });
    });
  }
  // Alle hoorbare bekende fouten bij deze zin, als hele zin met de naam van de gebruiker
  function zsFouten(x) {
    var uit = [], wie = String(x.wie || "").trim().split(/\s+/), ik = wie[0] ? { voor: wie[0], achter: wie.slice(1).join(" ") || wie[0] } : null, nu = function (s) { return ik ? oefNaamIk(ik, s) : s; };
    if (x.id) OEFEN.SCENES.forEach(function (sc) { Object.keys(sc.versies).forEach(function (v) { sc.versies[v].forEach(function (b) {
      if (!b.opts || opdGoed(b).es !== x.id) return;
      b.opts.forEach(function (y) {
        if (y.k !== "fout" || !y.echt || y.echt.soort === "mis" || !y.echt.goed || !zsHoorbaar(zsWoorden(y.echt.goed), zsWoorden(y.es)) || uit.some(function (u) { return u.zin === nu(y.es); })) return;
        uit.push({ zin: nu(y.es), echt: Object.assign({}, y.echt, { goed: nu(y.echt.goed) }), uitleg: null });
      });
    }); }); });
    return uit;
  }
  function kiesPast(u) { return u.g >= KIES.g && u.w >= KIES.w; }
  // Uitkomst: { soort: goed | fout | twijfel, zin, d, fk } of null (dan geldt het gewone oordeel)
  function zelfKies(x, audio, t) {
    var oud = { spraak: true }; if (t) zelfOordeel(oud, x, t);
    if (audio.length > 30 * 16000 || oud.ander || oud.kort || oud.fk) return Promise.resolve(null);
    var F = zsFouten(x);
    return whKies(audio, [x.doel].concat(F.map(function (f) { return f.zin; }))).then(function (u) {
      var b = 1; for (var i = 2; i < u.length; i++) if (u[i].s > u[b].s) b = i;
      var d = u.length > 1 ? u[b].s - u[0].s : -99;
      if (kiesPast(d > 0 ? u[b] : u[0])) return { soort: d >= KIES.twijfel ? "fout" : d > -KIES.twijfel ? "twijfel" : "goed", zin: d > 0 ? F[b - 1].zin : x.doel, d: d, fk: d > 0 ? F[b - 1] : null };
      if (oud.goed) return null;
      var dl = altDelen(x.doel), meer = (x.kort ? [x.kort] : []).concat(x.ook || []);
      [0, 1].forEach(function (n) { dl.forEach(function (_, k) { if (dl[k].a[n]) meer.push(altZin(x.doel, dl, dl.map(function (_, j) { return j === k ? n : -1; }))); }); });
      meer = meer.slice(0, KIES.meer); if (!meer.length) return null;
      return whKies(audio, meer).then(function (v) {
        var k = -1; v.forEach(function (y, j) { if (kiesPast(y) && (k < 0 || y.g > v[k].g)) k = j; });
        return k < 0 ? null : { soort: "goed", zin: meer[k], d: -99, fk: null };
      });
    });
  }
  // Voor de microfoon: geeft de tekst terug die in beeld komt, of null
  function zelfKiesVoor(z, x) {
    return function (audio, t) { z.keus = null; return zelfKies(x, audio, t).then(function (k) { z.keus = k; return k ? k.zin : null; }); };
  }
  function zelfKeus(z, x, k, t) {
    z.score = zelfScore(x.doel, t, x.wie); z.bijna = z.wacht = z.twijfel = z.kort = z.goed = false; z.ander = null; z.fk = null;
    var eerst = !z.res && !z.bf;
    if (k.soort === "twijfel" && eerst) { z.bf = z.wacht = z.twijfel = true; return; }
    if (k.soort === "goed" || (k.soort === "twijfel" && k.d <= 0)) { z.goed = true; if (k.zin !== x.doel) z.ander = k.zin; return; }
    z.fk = k.fk; if (eerst) z.bf = z.wacht = true;
  }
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
    var keus = z.spraak ? z.keus : null; z.keus = null; z.twijfel = false;
    if (keus) { zelfKeus(z, x, keus, t); return; }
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
    if (z.twijfel) c.appendChild(el("div", "", "👂 " + L(m("Ik weet het niet zeker. Zeg het nog eens, rustig en dicht bij de microfoon.", "I'm not sure. Say it again, calmly and close to the microphone.", "Ich bin nicht sicher. Sag es noch einmal, ruhig und nah am Mikrofon.", "Je ne suis pas sûr. Redis-le, calmement et près du micro."))));
    else {
      c.appendChild(el("div", "", "👂 " + L(m("Ik hoorde iets wat vaak misgaat. Misschien verstond de app je verkeerd. Zeg het nog eens.", "I heard something that often goes wrong. The app may have misheard you. Say it again.", "Ich habe etwas gehört, das oft falsch ist. Vielleicht hat die App dich falsch verstanden. Sag es noch einmal.", "J'ai entendu une erreur fréquente. L'application t'a peut-être mal compris. Redis-le."))));
      c.appendChild(el("div", "nl", L(m("Ik hoorde", "I heard", "Ich habe gehört", "J'ai entendu")) + ": «" + z.t + "»"));
      c.appendChild(zsKaart(z));
    }
    k.appendChild(btn("🎤 " + L(m("Nog eens zeggen", "Say it again", "Noch einmal sagen", "Redire")), "primary small zelf-nogeens", function () { z.t = null; z.wacht = false; render(); }));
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
  // ---- Ronde 4: meer goede antwoorden, over jezelf, meebewegend niveau, hoor je vooruitgang, uitspraaktip ----
  var R4 = typeof RONDE4 !== "undefined" ? RONDE4 : null;
  // -- Meer goede antwoorden: per zinsdeel twee of meer andere manieren; je eigen zin mag ze combineren --
  var altCache = {};
  function altKlein(t) { return /^I\b/.test(t) || (opdDoel() === "de" && /^(Donnerstag|Sonntag|Deutschland|Dreimal am|Halsschmerzen)\b/.test(t)) ? t : t.charAt(0).toLowerCase() + t.slice(1); }
  function altDelen(doel) {
    if (altCache[doel]) return altCache[doel];
    var l = [], uit = [], letter = /[\p{L}\p{N}]/u;
    if (R4 && !R4.nieuw) { R4.nieuw = true; if (typeof NIEUW !== "undefined") R4.alt = NIEUW.alt[opdDoel()].concat(R4.alt); }
    if (R4) R4.alt.forEach(function (a) {
      [a[0], altKlein(a[0])].some(function (b, klein) {
        if (klein && b === a[0]) return false;
        var i = doel.indexOf(b);
        if (i < 0 || (i > 0 && letter.test(doel.charAt(i - 1))) || (letter.test(b.slice(-1)) && letter.test(doel.charAt(i + b.length)))) return false;
        l.push({ i: i, n: b.length, a: a.slice(1).map(function (x) { return klein ? altKlein(x) : x; }) }); return true;
      });
    });
    l.sort(function (a, b) { return b.n - a.n; }).forEach(function (x) { if (uit.every(function (y) { return x.i + x.n <= y.i || y.i + y.n <= x.i; })) uit.push(x); });
    return altCache[doel] = uit.sort(function (a, b) { return a.i - b.i; });
  }
  function altZin(doel, delen, keuze) {
    var uit = "", p = 0;
    delen.forEach(function (x, k) { uit += doel.slice(p, x.i) + (keuze[k] < 0 ? doel.substr(x.i, x.n) : x.a[keuze[k]]); p = x.i + x.n; });
    return uit + doel.slice(p);
  }
  // Hoe goed past t bij deze zin, beide kanten op: niets vergeten en niets vreemds erbij
  function altPast(zin, t, wie) { return Math.min(zelfScore(zin, t, wie).score, zelfScore(t, zin, wie).score); }
  function zelfAnders(x, t) {
    var best = null, d = altDelen(x.doel), keuze = d.map(function () { return -1; }), s = altPast(x.doel, t, x.wie);
    // een bekende fout uit de les telt nooit als een andere goede zin
    var rf = x.id && refVan(x.id), rb = rf && beurtVan(rf.split("/").slice(1).join("/"), rf.split("/")[0]), zo = oefWoordenVan(t).join(" ");
    if (rb && rb.opts.some(function (o) { return o.k !== "goed" && !o.ok && oefWoordenVan(o.es).join(" ") === zo; })) return null;
    (x.ook || []).forEach(function (z) { if (!best && altPast(z, t, x.wie) >= 85) best = z; });
    if (best) return best;
    d.forEach(function (y, k) {
      var hier = -1;
      y.a.forEach(function (_, n) { keuze[k] = n; var p = altPast(altZin(x.doel, d, keuze), t, x.wie); if (p > s) { s = p; hier = n; } });
      keuze[k] = hier;
    });
    return s >= 85 && keuze.some(function (n) { return n >= 0; }) ? altZin(x.doel, d, keuze) : null;
  }
  // Twee voorbeelden om te laten zien: het langste zinsdeel anders gezegd
  function altVoorbeelden(doel) {
    var d = altDelen(doel); if (!d.length) return [];
    var g = d.reduce(function (a, b, i) { return b.n > d[a].n ? i : a; }, 0);
    return d[g].a.slice(0, 2).map(function (_, n) { return altZin(doel, d, d.map(function (_, i) { return i === g ? n : -1; })); });
  }
  function altKaart(x, z) {
    var l = altVoorbeelden(x.doel).filter(function (y) { return y !== z.ander; }); if (!l.length) return null;
    var dt = el("details", "zelf-ook"); dt.appendChild(el("summary", "", "💬 " + L(m("Zo kan het ook", "You can also say", "So geht es auch", "On peut aussi dire"))));
    l.forEach(function (y) { var r = el("div", "line-row"); r.appendChild(el("div", "txt es", y)); r.appendChild(speakBtn(y)); dt.appendChild(r); });
    return dt;
  }
  // -- Over jezelf: drie eigen zinnen (naam, werk, reis) --
  function ojStand() { var s = store.get("jezelf", null); return s && typeof s === "object" ? s : {}; }
  function ojNaam() { return String(ojStand().naam || "").trim(); }
  function ojRij(soort) { var k = ojStand()[soort]; if (!R4 || !k) return null; return soort === "naam" ? R4.zin.naam[0] : R4.zin[soort].filter(function (r) { return r.id === k; })[0] || null; }
  function ojVul(t) { return t.replace("{N}", function () { return ojNaam(); }); }
  function ojGl(r) { var g = {}; ["nl", "en", "de", "fr", "es"].forEach(function (t) { g[t] = ojVul(r[t]); }); return g; }
  function ojVoor(ref) {
    var uit = null; if (!ref) return null;
    ["werk", "reis"].forEach(function (s) { var r = ojRij(s); if (r && r.w.indexOf(ref) >= 0) uit = { es: r[opdDoel()], gl: ojGl(r) }; });
    return uit;
  }
  // Je eigen zin als extra antwoord in het oefengesprek
  function ojOptie(st) { var z = ojVoor(st.scene + "/" + st.versie + "/" + (st.beurt + 1)); return z ? [{ k: "goed", es: z.es, gl: z.gl, eigen: true }] : []; }
  function ojTerug() { return btn("← " + L(m("Leren", "Learn", "Lernen", "Apprendre")), "small terug-oj", function () { S.oj = null; S.opv = null; render(); window.scrollTo(0, 0); }); }
  function ojZet(soort, w) { var s = Object.assign({}, ojStand()); s[soort] = w; store.set("jezelf", s); }
  function ojView() {
    var w = el("div", "leerpad oj zelf"), o = S.oj;
    w.appendChild(el("div", "terug-rij")).appendChild(ojTerug());
    w.appendChild(el("h2", "", "🙋 " + L(m("Over jezelf", "About you", "Über dich", "À propos de toi"))));
    w.appendChild(el("div", "note", L(m("Maak drie zinnen over jezelf. Je oefent ze hier en gebruikt ze daarna in de gesprekken. Ze blijven op dit toestel.", "Make three sentences about yourself. You practise them here and then use them in the conversations. They stay on this device.", "Bilde drei Sätze über dich. Du übst sie hier und benutzt sie danach in den Gesprächen. Sie bleiben auf diesem Gerät.", "Fais trois phrases sur toi. Tu les travailles ici, puis tu les utilises dans les conversations. Elles restent sur cet appareil."))));
    ["naam", "werk", "reis"].forEach(function (s) {
      var c = el("div", "card oj-kaart"), r = ojRij(s), q = R4.vraag[s], open = o.wijzig === s || !r; c.setAttribute("data-oj", s);
      c.appendChild(el("div", "sec-title", L(ojGl(q)) + (r && !open ? " ✓" : "")));
      if (open && s === "naam") {
        var f = el("form", "zelf-vorm"), i = el("input"); i.type = "text"; i.maxLength = 30; i.autocomplete = "given-name"; i.value = o.typ === undefined ? ojNaam() : o.typ;
        i.placeholder = L(m("Je voornaam", "Your first name", "Dein Vorname", "Ton prénom")); i.setAttribute("aria-label", i.placeholder); i.addEventListener("input", function () { o.typ = i.value; });
        var b = btn(L(m("Bewaar", "Save", "Speichern", "Enregistrer")), "oj-bewaar"); b.type = "submit"; f.appendChild(i); f.appendChild(b);
        f.addEventListener("submit", function (e) { e.preventDefault(); var n = i.value.replace(/[^\p{L}\p{M}' -]/gu, "").replace(/\s+/g, " ").trim(); if (!n) return; ojZet("naam", n); o.wijzig = null; o.typ = undefined; o.z = {}; render(); });
        c.appendChild(f);
      } else if (open) {
        var l = el("div", "chips oj-keuzes");
        R4.zin[s].forEach(function (k) { l.appendChild(btn(L(ojGl(k)), "small oj-keuze", function () { ojZet(s, k.id); o.wijzig = null; o.z[s] = null; render(); })); });
        c.appendChild(l);
      } else {
        var z = o.z[s] || (o.z[s] = { t: null, tip: 0 }), zin = ojVul(r[opdDoel()]), gl = ojGl(r), p = R4.vraag[s][opdDoel()];
        c.appendChild(opdRegel("partner", p, null, true));
        c.appendChild(el("div", "big-nl", L(gl)));
        if (z.t === null && !z.tip) { var rij = el("div", "line-row oj-zin"); rij.appendChild(el("div", "txt es", zin)); rij.appendChild(speakBtn(zin)); c.appendChild(rij); }
        c.appendChild(zelfOefening(z, { id: "jezelf/" + s, doel: zin, kort: "", wie: s === "naam" ? ojNaam() : "", soort: "", gl: gl }, function (res, over) { if (over) return; var id = "jezelf/" + s; store.set("zelfZinnen", zinnenLijst().filter(function (y) { return y.id !== id || y.es === zin; })); zinErbij(id, { doel: zin, kort: "", wie: s === "naam" ? ojNaam() : "", soort: "" }, gl, p, null, res); }));
        c.appendChild(btn(L(m("Wijzig", "Change", "Ändern", "Modifier")), "small oj-wijzig", function () { o.wijzig = s; render(); }));
      }
      w.appendChild(c);
    });
    if (ojRij("naam") || ojRij("werk") || ojRij("reis")) w.appendChild(el("div", "note oj-waar", L(m("Je naam komt terug in alle oefengesprekken. Je zinnen over werk en reis staan als extra antwoord in:", "Your name appears in all practice conversations. Your sentences about work and travel are an extra answer in:", "Dein Name kommt in allen Übungsgesprächen vor. Deine Sätze über Arbeit und Reise stehen als zusätzliche Antwort in:", "Ton prénom revient dans toutes les conversations. Tes phrases sur le travail et le voyage sont une réponse en plus dans :")) + " " + ["wonen", "toerist", "cafe", "sollicitatie"].map(function (i) { return L(OEFEN.scene(i).naam); }).join(", ") + "."));
    return w;
  }
  // -- Meebewegend niveau: de app stelt voor, jij beslist. m: -1 kortere zinnen, 0 gewoon, 1 zonder vertaling en hulp --
  function meeStand() { var s = store.get("mee", null); return Object.assign({ m: 0, e: 0, z: 0, v: "" }, s && typeof s === "object" ? s : {}); }
  function meeZet(n) { store.set("mee", { m: Math.max(-1, Math.min(1, n)), e: 0, z: 0, v: "" }); }
  function meeRonde(voor, r) {
    var s = Object.assign({}, voor), goed = r.filter(function (x) { return x !== "fout"; }).length;
    if (r.length < 2) return s;
    if (r.every(function (x) { return x === "goed"; })) { s.e++; s.z = 0; } else if (goed <= 1) { s.z++; s.e = 0; } else s.e = s.z = 0;
    s.v = s.e > 1 && s.m < 1 ? "+" : s.z > 1 && s.m > -1 ? "-" : "";
    return s;
  }
  function meeTel(o, totaal, res, over) {
    if (!o.mz || o.mz.k !== o.zlk) o.mz = { k: o.zlk, r: [], voor: meeStand() };
    if (over) o.mz.r[o.mz.r.length - 1] = res; else o.mz.r.push(res);
    if (o.mz.r.length === totaal) store.set("mee", meeRonde(o.mz.voor, o.mz.r));
  }
  function meeKaart() {
    var s = meeStand(); if (!s.v) return null;
    var c = el("div", "card mee-kaart"), op = s.v === "+", t = op
      ? (s.m < 0 ? m("Dit gaat je goed af. Weer gewone zinnen?", "This is going well. Back to normal sentences?", "Das klappt gut. Wieder normale Sätze?", "Ça marche bien. On reprend les phrases normales ?")
        : m("Dit gaat je makkelijk af. Zal ik de vertaling en de hulp verbergen? Je haalt ze met één tik terug.", "You find this easy. Shall I hide the translation and the hints? One tap brings them back.", "Das fällt dir leicht. Soll ich die Übersetzung und die Hilfe ausblenden? Ein Tipp holt sie zurück.", "C'est facile pour toi. Je cache la traduction et l'aide ? Un appui les fait revenir."))
      : (s.m > 0 ? m("Dit was twee keer lastig. De vertaling en de hulp weer meteen tonen?", "This was hard twice. Show the translation and the hints right away again?", "Das war zweimal schwierig. Übersetzung und Hilfe wieder gleich zeigen?", "C'était difficile deux fois. Je montre de nouveau la traduction et l'aide ?")
        : m("Dit was twee keer lastig. Zal ik kortere zinnen kiezen?", "This was hard twice. Shall I choose shorter sentences?", "Das war zweimal schwierig. Soll ich kürzere Sätze wählen?", "C'était difficile deux fois. Je choisis des phrases plus courtes ?"));
    c.appendChild(el("div", "", "🎚️ " + L(t)));
    var k = el("div", "chips");
    k.appendChild(btn(L(m("Ja, doe maar", "Yes, please", "Ja, gern", "Oui, vas-y")), "small primary mee-ja", function () { meeZet(s.m + (op ? 1 : -1)); nivInst(); render(); }));
    k.appendChild(btn(L(m("Nee, zo laten", "No, keep it", "Nein, so lassen", "Non, on ne change rien")), "small mee-nee", function () { meeZet(s.m); render(); }));
    c.appendChild(k);
    return c;
  }
  function meeInst() {
    var s = document.getElementById("meeSel"), l = document.getElementById("meeLbl"); if (!s) return;
    l.textContent = L(m("Zinnen bij Zeg het zelf", "Sentences in Say it yourself", "Sätze bei Sag es selbst", "Phrases de Dis-le toi-même")); s.innerHTML = "";
    [[-1, m("Rustig: kortere zinnen", "Easy: shorter sentences", "Ruhig: kürzere Sätze", "Tranquille : phrases plus courtes")], [0, m("Gewoon", "Normal", "Normal", "Normal")], [1, m("Uitdagend: vertaling en hulp verborgen", "Challenging: translation and hints hidden", "Anspruchsvoll: Übersetzung und Hilfe ausgeblendet", "Exigeant : traduction et aide cachées")]].forEach(function (x) {
      var p = document.createElement("option"); p.value = String(x[0]); p.textContent = L(x[1]); s.appendChild(p);
    });
    s.value = String(meeStand().m); s.onchange = function () { meeZet(+s.value); render(); };
  }
  // Partner in Zeg het zelf: bij Uitdagend staat de vertaling achter een tik
  function meePartner(sc, b, z) {
    var dicht = meeStand().m > 0 && !z.vert, w = opdPartner(sc, b, !dicht);
    if (dicht) w.appendChild(btn(L(m("Toon vertaling", "Show translation", "Übersetzung zeigen", "Voir la traduction")), "small mee-vert", function () { z.vert = true; render(); }));
    return w;
  }
  // -- Hoor je vooruitgang: eerste en laatste opname van dezelfde zin, alleen op dit toestel, alleen als je het aanzet --
  var OPN_DB = (typeof PFX !== "undefined" ? PFX : "ti_") + "opnamen";
  function opnAan() { return !!store.get("opnAan", false) && !!window.indexedDB && !!window.MediaRecorder; }
  function opnDoe(soort, f) {
    return new Promise(function (ok, nee) {
      var r; try { r = indexedDB.open(OPN_DB, 1); } catch (e) { nee(e); return; }
      r.onupgradeneeded = function () { r.result.createObjectStore("z", { keyPath: "id" }); };
      r.onerror = function () { nee(r.error); };
      r.onsuccess = function () {
        var d = r.result, t, q; try { t = d.transaction("z", soort); q = f(t.objectStore("z")); } catch (e) { d.close(); nee(e); return; }
        t.oncomplete = function () { d.close(); ok(q && q.result); }; t.onerror = t.onabort = function () { d.close(); nee(t.error); };
      };
    });
  }
  function opnAlles() { return opnDoe("readonly", function (s) { return s.getAll(); }); }
  function opnWis(id) { return opnDoe("readwrite", function (s) { return id ? s.delete(id) : s.clear(); }); }
  function opnBewaar(x, blob) {
    return opnDoe("readonly", function (s) { return s.get(x.id); }).then(function (r) {
      if (!r || r.es !== x.doel) r = { id: x.id, es: x.doel, gl: x.gl, eerst: { b: blob, d: vandaagDag() }, nu: null }; else r.nu = { b: blob, d: vandaagDag() };
      return opnDoe("readwrite", function (s) { return s.put(r); }).then(function () { return !!r.nu; });
    });
  }
  function opnKnop(x) {
    if (!x.id || !opnAan()) return null;
    var o = S.opn && S.opn.id === x.id ? S.opn : null, w = el("div", "opn");
    if (o && o.st === "bezig") w.appendChild(btn("⏹ " + L(m("Stop de opname", "Stop recording", "Aufnahme stoppen", "Arrêter l'enregistrement")), "small primary opn-stop", function () { prStopRecording(); }));
    else if (!o || o.st === "fout") w.appendChild(btn("⏺ " + L(m("Neem deze zin op", "Record this sentence", "Diesen Satz aufnehmen", "Enregistrer cette phrase")), "small opn-start", function () {
      var n = S.opn = { id: x.id, st: "bezig" }, klok = 0; stopSpeak4();
      prStartRecording(function (url, blob) {
        clearTimeout(klok);
        opnBewaar(x, blob).then(function (twee) { n.st = "klaar"; n.twee = twee; S.opl = null; render(); }, function () { n.st = "fout"; render(); });
      }).then(function (ok) { if (!ok) n.st = "fout"; else klok = setTimeout(prStopRecording, 15000); render(); });
      render();
    }));
    if (o && o.st === "fout") w.appendChild(el("div", "note", L(m("De opname lukte niet. Mag de app de microfoon gebruiken en is er ruimte op je toestel?", "The recording didn't work. Is the app allowed to use the microphone, and is there space on your device?", "Die Aufnahme hat nicht geklappt. Darf die App das Mikrofon benutzen und ist noch Platz auf deinem Gerät?", "L'enregistrement n'a pas marché. L'application peut-elle utiliser le micro et reste-t-il de la place sur ton appareil ?"))));
    if (o && o.st === "klaar") {
      w.appendChild(el("div", "nl opn-klaar", "🎧 " + (o.twee ? L(m("Bewaard. Je kunt nu je eerste en je laatste opname vergelijken.", "Saved. You can now compare your first and your latest recording.", "Gespeichert. Du kannst jetzt deine erste und deine letzte Aufnahme vergleichen.", "Enregistré. Tu peux maintenant comparer ton premier et ton dernier enregistrement.")) : L(m("Bewaard. Neem deze zin later nog eens op, dan hoor je het verschil.", "Saved. Record this sentence again later to hear the difference.", "Gespeichert. Nimm diesen Satz später noch einmal auf, dann hörst du den Unterschied.", "Enregistré. Réenregistre cette phrase plus tard pour entendre la différence.")))));
      if (o.twee) w.appendChild(btn(L(m("Luister", "Listen", "Anhören", "Écouter")) + " →", "small opn-naar", function () { S.opn = null; S.oj = null; S.ov = null; S.ex = null; S.opv = true; S.opl = null; go("leerpad"); window.scrollTo(0, 0); }));
    }
    return w;
  }
  function stopSpeak4() { try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {} }
  var opnAudio = null;
  function opnSpeel(b) { try { if (opnAudio) { opnAudio.pause(); URL.revokeObjectURL(opnAudio.src); } opnAudio = new Audio(URL.createObjectURL(b)); opnAudio.play().catch(function () {}); } catch (e) {} }
  function opnView() {
    var w = el("div", "leerpad opnamen"), aan = !!store.get("opnAan", false), kan = !!window.indexedDB && !!window.MediaRecorder;
    w.appendChild(el("div", "terug-rij")).appendChild(vhTerug("terug-oj"));
    w.appendChild(el("h2", "", "🎧 " + L(m("Hoor je vooruitgang", "Hear your progress", "Hör deinen Fortschritt", "Écoute tes progrès"))));
    var c = el("div", "card");
    c.appendChild(el("div", "", L(m("Neem een zin op nadat je hem zei bij Zeg het zelf. De app bewaart je eerste en je laatste opname, zodat je ze naast elkaar hoort.", "Record a sentence after you've said it in Say it yourself. The app keeps your first and your latest recording, so you can hear them side by side.", "Nimm einen Satz auf, nachdem du ihn bei Sag es selbst gesagt hast. Die App behält deine erste und deine letzte Aufnahme, damit du sie nebeneinander hörst.", "Enregistre une phrase après l'avoir dite dans Dis-le toi-même. L'application garde ton premier et ton dernier enregistrement pour que tu les compares."))));
    c.appendChild(el("div", "note", "🔒 " + L(m("De opnames blijven op dit toestel en worden nooit verstuurd. Je kunt ze altijd wissen.", "The recordings stay on this device and are never sent. You can delete them at any time.", "Die Aufnahmen bleiben auf diesem Gerät und werden nie verschickt. Du kannst sie jederzeit löschen.", "Les enregistrements restent sur cet appareil et ne sont jamais envoyés. Tu peux les effacer à tout moment."))));
    if (!kan) c.appendChild(el("div", "bad", L(m("Opnemen kan niet op dit toestel.", "Recording isn't possible on this device.", "Aufnehmen ist auf diesem Gerät nicht möglich.", "L'enregistrement n'est pas possible sur cet appareil."))));
    else c.appendChild(btn(aan ? L(m("Zet opnemen uit", "Turn recording off", "Aufnehmen ausschalten", "Désactiver l'enregistrement")) : L(m("Zet opnemen aan", "Turn recording on", "Aufnehmen einschalten", "Activer l'enregistrement")), (aan ? "small" : "primary") + " opn-aan", function () { store.set("opnAan", !aan); render(); }));
    w.appendChild(c);
    if (!kan) return w;
    if (!S.opl) { S.opl = []; opnAlles().then(function (l) { S.opl = l || []; S.opl.er = 1; if (S.opv && l && l.length) render(); }, function () {}); }
    S.opl.slice().sort(function (a, b) { return (a.nu ? 0 : 1) - (b.nu ? 0 : 1); }).forEach(function (r) {
      var k = el("div", "card opn-rij"), kn = el("div", "chips");
      k.appendChild(el("div", "es", r.es)); if (r.gl) k.appendChild(el("div", "nl", L(r.gl)));
      kn.appendChild(btn("▶ " + L(m("Eerst", "Before", "Vorher", "Avant")) + " · " + opnDag(r.eerst.d), "small opn-eerst", function () { opnSpeel(r.eerst.b); }));
      if (r.nu) kn.appendChild(btn("▶ " + L(m("Nu", "Now", "Jetzt", "Maintenant")) + " · " + opnDag(r.nu.d), "small primary opn-nu", function () { opnSpeel(r.nu.b); }));
      var wb = btn("🗑", "small opn-wis"); wb.setAttribute("aria-label", L(m("Wis deze opnames", "Delete these recordings", "Diese Aufnahmen löschen", "Effacer ces enregistrements"))); tweeTik(wb, function () { opnWis(r.id).then(function () { S.opl = null; render(); }); }); kn.appendChild(wb);
      k.appendChild(kn);
      if (!r.nu) k.appendChild(el("div", "note", L(m("Neem deze zin later nog eens op om het verschil te horen.", "Record this sentence again later to hear the difference.", "Nimm diesen Satz später noch einmal auf, um den Unterschied zu hören.", "Réenregistre cette phrase plus tard pour entendre la différence."))));
      w.appendChild(k);
    });
    if (!S.opl.length) w.appendChild(el("div", "note opn-leeg", L(m("Nog geen opnames.", "No recordings yet.", "Noch keine Aufnahmen.", "Pas encore d'enregistrements."))));
    else { var al = btn(L(m("Wis alle opnames", "Delete all recordings", "Alle Aufnahmen löschen", "Effacer tous les enregistrements")), "small opn-wisalles"); tweeTik(al, function () { opnWis().then(function () { S.opl = null; render(); }); }); w.appendChild(al); }
    return w;
  }
  function opnDag(d) { var p = String(d).split("-"); return +p[2] + "-" + (+p[1]); }
  // -- Uitspraaktip: een woord dat bij het spreken steeds niet herkend wordt --
  function misTel(z, x) {
    z.tipw = null; if (!z.spraak || z.ander || z.kort || !z.score || z.score.score < 40) return;
    var s = Object.assign({}, store.get("misWoord", {}) || {}), wie = oefWoordenVan(x.wie || "");
    z.score.woorden.forEach(function (y) {
      var w = String(y.w).toLowerCase().replace(/^[^\p{L}]+|[^\p{L}]+$/gu, ""); if (w.length < 3 || wie.indexOf(oefWoordenVan(w)[0]) >= 0) return;
      if (y.s === "goed") delete s[w]; else if (y.s === "mis") { s[w] = (s[w] || 0) + 1; if (s[w] >= 3 && !z.tipw) z.tipw = w; }
    });
    var k = Object.keys(s); k.slice(0, Math.max(0, k.length - 200)).forEach(function (w) { delete s[w]; });
    store.set("misWoord", s);
  }
  function klankPaar(w) {
    var uit = -1; if (!R4 || typeof PRON === "undefined") return uit;
    R4.klank.some(function (r) { if (!new RegExp(r[0], "u").test(w)) return false; uit = PRON.PAIRS.findIndex(function (p) { return p.a + "/" + p.b === r[1]; }); return uit >= 0; });
    return uit;
  }
  function klankTip(z) {
    if (!z.tipw) return null;
    var i = klankPaar(z.tipw), w = z.tipw, c = el("div", "card klank-tip"), k = el("div", "chips");
    c.appendChild(el("div", "", "👄 " + L(m("Dit woord werd al een paar keer niet herkend:", "This word wasn't recognised a few times:", "Dieses Wort wurde schon ein paar Mal nicht erkannt:", "Ce mot n'a pas été reconnu plusieurs fois :")) + " «" + w + "»"));
    c.appendChild(el("div", "note", L(m("Dat kan aan de uitspraak liggen, maar ook aan geluid om je heen of aan de spraakherkenning. Zeker weten kan de app dat niet.", "It may be the pronunciation, but also background noise or the speech recognition. The app can't be sure.", "Das kann an der Aussprache liegen, aber auch an Geräuschen um dich herum oder an der Spracherkennung. Sicher weiß die App das nicht.", "Cela peut venir de la prononciation, mais aussi du bruit autour de toi ou de la reconnaissance vocale. L'application ne peut pas en être sûre."))));
    k.appendChild(btn("🔊 " + T("Luister"), "small klank-luister", function () { speak(w); }));
    if (i >= 0) k.appendChild(btn(L(m("Oefen deze klank", "Practise this sound", "Diesen Laut üben", "Travailler ce son")) + ": " + PRON.PAIRS[i].a + " / " + PRON.PAIRS[i].b, "small primary klank-oefen", function () { misWeg(w); PR.sub = "pairs"; PR.pair = i; PR.side = "a"; go("uitspraak"); window.scrollTo(0, 0); }));
    k.appendChild(btn(L(m("Niet nu", "Not now", "Jetzt nicht", "Pas maintenant")), "small klank-nee", function () { misWeg(w); z.tipw = null; render(); }));
    c.appendChild(k);
    return c;
  }
  function misWeg(w) { var s = Object.assign({}, store.get("misWoord", {}) || {}); delete s[w]; store.set("misWoord", s); }
  function viewLeerpad() {
    if (R4 && S.oj) return ojView();
    if (S.opv) return opnView();
    if (EX && S.ex && OEFEN.scene(S.ex.id)) return exView();
    if (S.ov === "voort") return vhView();
    if (S.ov === "prest") return prView();
    if (S.ov) return ovView();
    if (SB && S.sb) return sbView();
    if (KP.length && S.kp) return kpView();
    var w = el("div", "leerpad");
    if (S.lpBasis && OEFEN.scene(S.lpBasis) && lpHeeftBasis(S.lpBasis)) return lpBasisView(OEFEN.scene(S.lpBasis));
    if (S.lpOpen && OEFEN.scene(S.lpOpen)) return lpOnderwerp(OEFEN.scene(S.lpOpen));
    w.appendChild(el("h2", "", "🎓 " + L(m("Leren per onderwerp", "Learn by topic", "Lernen nach Thema", "Apprendre par thème"))));
    w.appendChild(el("div", "note", L(m("Kies een onderwerp en leer het in zes korte stappen, van woorden tot een oefengesprek.", "Choose a topic and learn it in six short steps, from words to a practice conversation.", "Wähle ein Thema und lerne es in sechs kurzen Schritten, von Wörtern bis zum Übungsgespräch.", "Choisis un thème et apprends-le en six courtes étapes, des mots à une conversation d'entraînement."))));
    w.appendChild(nivKaart());
    var vg = lpVolgende(), bas = vg && nivKeuze() === 0 && lpHeeftBasis(vg.id) && !lpBasisKlaar(vg.id) && !lpAantal(vg.id, 1);
    if (bas) {                                                       // nog nooit gesproken: eerst stap 0
      var bk = el("div", "card lp-verder");
      bk.appendChild(el("div", "sec-title", "▶ " + L(m("Begin hier", "Start here", "Fang hier an", "Commence ici"))));
      bk.appendChild(el("div", "", L(OEFEN.scene(vg.id).naam) + " · 🌱 " + L(m("Eerst de basis", "The basics first", "Erst die Grundlagen", "D'abord les bases"))));
      bk.appendChild(btn(L(m("Start", "Start", "Start", "Commencer")) + " →", "primary small lp-verder-knop niv-basis", function () { S.lpOpen = S.lp = vg.id; S.lpBasis = vg.id; S.lpBasisQ = null; render(); window.scrollTo(0, 0); }));
      w.appendChild(bk);
    } else if (vg) {
      var vk = el("div", "card lp-verder");
      vk.appendChild(el("div", "sec-title", "▶ " + L(m("Ga verder", "Continue", "Weitermachen", "Continuer"))));
      vk.appendChild(el("div", "", L(OEFEN.scene(vg.id).naam) + " · " + vg.st.icoon + " " + L(vg.st.naam)));
      vk.appendChild(el("div", "oef-niv", oefNivTekst(vg.v, OEFEN.aantal(vg.id)) + (vg.nog ? " · " + lpNogTekst(lpStand(vg.id, vg.st, vg.v)) : "")));
      vk.appendChild(btn(L(m("Verder", "Go on", "Weiter", "Continuer")) + " →", "primary small lp-verder-knop", function () { lpStart(vg.id, vg.st, vg.v); }));
      w.appendChild(vk);
    }
    if (SB) w.appendChild(sbKaart());
    if (KP.length) w.appendChild(kpKaart());
    var lijst = el("div", "lp-lijst");
    w.appendChild(el("h2", "", "🏋️ " + L(m("Los oefenen", "Quick practice", "Einzeln üben", "Exercices rapides"))));
    w.appendChild(vandaagTegels());
    w.appendChild(el("h2", "", "📚 " + L(m("Alle onderwerpen", "All topics", "Alle Themen", "Tous les thèmes"))));
    OEFEN.SCENES.forEach(function (sc) {
      var nv = lpNiv(sc.id), n = lpAantal(sc.id, nv), b = el("button", "card lp-onderwerp" + (n === LP_STAPPEN.length ? " klaar" : ""));
      b.type = "button"; b.setAttribute("data-lp", sc.id);
      b.appendChild(el("div", "sec-title", L(sc.naam)));
      var bal = el("div", "lp-balk"), vul = el("div", "lp-vul"); vul.style.width = Math.round(100 * n / LP_STAPPEN.length) + "%"; bal.appendChild(vul);
      b.appendChild(bal);
      b.appendChild(el("div", "oef-niv", n + " " + L(m("van", "of", "von", "sur")) + " " + LP_STAPPEN.length + " " + L(m("stappen", "steps", "Schritten", "étapes")) + (n === LP_STAPPEN.length ? " ✓" : "") + " · " + oefNivTekst(nv, OEFEN.aantal(sc.id))));
      var dg = doelenGelukt(sc.id); if (dg) b.appendChild(el("div", "oef-niv lp-doel", "🌿 " + dg + " " + T("van") + " " + doelenVan(sc.id).length + " " + L(m("doelen gelukt", "goals reached", "Ziele geschafft", "objectifs atteints"))));
      b.addEventListener("click", function () { S.lpOpen = sc.id; S.lp = sc.id; S.lpNivK = null; render(); window.scrollTo(0, 0); });
      lijst.appendChild(b);
    });
    w.appendChild(lijst);
    return w;
  }
  function lpOnderwerp(sc) {
    var w = el("div", "leerpad");
    w.appendChild(el("div", "terug-rij")).appendChild(btn("← " + L(m("Alle onderwerpen", "All topics", "Alle Themen", "Tous les thèmes")), "small terug-hub", function () { S.lpOpen = null; S.lpBasis = null; render(); }));
    w.appendChild(el("h2", "", L(sc.naam)));
    var max = OEFEN.aantal(sc.id), nv = S.lpNivK && S.lpNivK.id === sc.id ? S.lpNivK.v : lpNiv(sc.id), nr = el("div", "chips lp-niveaus");
    nr.appendChild(el("span", "lp-niv-kop", T("Niveau")));
    for (var q = 1; q <= max; q++) (function (x) {
      var af = lpAantal(sc.id, x) === LP_STAPPEN.length, kb = btn(x + (af ? " ✓" : ""), "small lp-nivk" + (x === nv ? " primary" : ""), function () { S.lpNivK = { id: sc.id, v: x }; render(); });
      kb.setAttribute("data-nv", x); kb.setAttribute("aria-label", T("Niveau") + " " + x); kb.setAttribute("aria-pressed", x === nv ? "true" : "false"); nr.appendChild(kb);
    })(q);
    w.appendChild(nr);
    w.appendChild(el("div", "oef-niv", oefNivTekst(nv, max)));
    var nu = lpNu(sc, nv); if (nu) w.appendChild(nu);
    var pn = LP_STAPPEN.every(function (x) { return x.gesprek || lpStand(sc.id, x, nv).st; }) || (proefVan(sc.id) || {}).b !== undefined ? proefNa(sc) : null; if (pn) w.appendChild(pn);
    var dk = lpVouw("doelen", doelenKaart(sc.id), doelenGelukt(sc.id) + " / " + doelenVan(sc.id).length); if (dk) w.appendChild(dk);
    var lo = letOpKaart(sc.id); lo = lpVouw("letop", lo, lo ? lo.querySelectorAll(".line-row").length : 0); if (lo) w.appendChild(lo);
    if (lpHeeftBasis(sc.id)) w.appendChild(lpBasisKaart(sc));
    var volgende = null, volg1 = LP_STAPPEN.filter(function (x) { return !lpStand(sc.id, x, nv).st; })[0] || LP_STAPPEN.filter(function (x) { return !lpKlaar(sc.id, x, nv); })[0];
    LP_STAPPEN.forEach(function (st, i) {
      var stand = lpStand(sc.id, st, nv), klaar = stand.st === "klaar", nog = stand.st === "nog";
      if (volg1 === st) volgende = st;
      var k = el("div", "card lp-stap" + (klaar ? " klaar" : nog ? " nog" : "") + (volgende === st ? " nu" : ""));
      k.setAttribute("data-stap", st.id);
      var kop = el("div", "lp-stap-kop");
      kop.appendChild(el("span", "lp-nr", klaar ? "✓" : nog ? "↻" : String(i + 1)));
      kop.appendChild(el("span", "sec-title", st.icoon + " " + L(st.naam)));
      kop.appendChild(el("span", "lp-min", "± " + lpMin(st) + " min"));
      k.appendChild(kop);
      k.appendChild(el("div", "nl", L(st.uit)));
      if (nog) k.appendChild(el("div", "lp-nog", lpNogTekst(stand)));
      k.appendChild(btn(klaar || nog ? L(m("Nog eens", "Again", "Noch einmal", "Encore")) : L(m("Start", "Start", "Start", "Commencer")) + " →", (volgende === st ? "primary " : "") + "small lp-start", function () { if (nv === lpNiv(sc.id)) S.lpNivK = null; lpStart(sc.id, st, nv); }));
      w.appendChild(k);
    });
    ["nieuw", "wending", "lezen"].forEach(function (s) { var x = exKaart(s, sc.id); if (x) w.appendChild(x); });
    return w;
  }

  // ================= Foto vertalen (camera) =================
  // Je maakt of kiest een foto; de app leest de tekst op de telefoon zelf (Tesseract) en vertaalt elke regel.
  // Eenmalige download van de leesmotor; daarna offline. De foto verlaat de telefoon niet.
  function camKlaar() { return S.camKlaar === true; }
  function camDoel() { return typeof DOELTAAL !== "undefined" && DOELTAAL.code ? DOELTAAL.code : "es"; }
  function camKies() { var i = document.getElementById("camIn"); if (i) { i.value = ""; i.click(); } }
  function camBestand(f) {
    S.cam = { status: L(m("Foto laden…", "Loading photo…", "Foto wird geladen…", "Chargement de la photo…")), regels: null, kader: null };
    if (S.tab !== "camera") go("camera"); else render();
    var klaar = function (b) { S.cam.beeld = b; S.cam.status = ""; render(); window.scrollTo(0, 0); };
    var viaImg = function () {
      var u = URL.createObjectURL(f), im = new Image();
      im.onload = function () { klaar(im); };
      im.onerror = function () { S.cam.status = ""; S.cam.fout = L(m("Deze foto kan de app niet openen.", "The app can't open this photo.", "Die App kann dieses Foto nicht öffnen.", "L'application ne peut pas ouvrir cette photo.")); render(); };
      im.src = u;
    };
    if (window.createImageBitmap) createImageBitmap(f, { imageOrientation: "from-image" }).then(klaar, viaImg); else viaImg();
  }
  function camMaat(b) { return { w: b.naturalWidth || b.width, h: b.naturalHeight || b.height }; }
  // Teken de foto met het kader en de gevonden regels
  function camTeken(cv) {
    var c = S.cam, b = c.beeld, mt = camMaat(b), x = cv.getContext("2d");
    x.drawImage(b, 0, 0, mt.w, mt.h, 0, 0, cv.width, cv.height);
    var f = cv.width / mt.w;
    if (c.regels) c.regels.forEach(function (r, i) {
      x.strokeStyle = i === c.gekozen ? "#ffd400" : "rgba(0,170,255,.9)"; x.lineWidth = i === c.gekozen ? 4 : 2;
      x.strokeRect(r.x * f, r.y * f, r.w * f, r.h * f);
    });
    if (c.kader) {
      x.fillStyle = "rgba(0,0,0,.45)";
      var k = { x: c.kader.x * f, y: c.kader.y * f, w: c.kader.w * f, h: c.kader.h * f };
      x.fillRect(0, 0, cv.width, k.y); x.fillRect(0, k.y + k.h, cv.width, cv.height - k.y - k.h);
      x.fillRect(0, k.y, k.x, k.h); x.fillRect(k.x + k.w, k.y, cv.width - k.x - k.w, k.h);
      x.strokeStyle = "#ffd400"; x.lineWidth = 3; x.strokeRect(k.x, k.y, k.w, k.h);
    }
  }
  function camCanvas() {
    var c = S.cam, mt = camMaat(c.beeld), wrap = el("div", "cam-foto");
    var cv = document.createElement("canvas"), breed = Math.min(1000, mt.w);
    cv.width = breed; cv.height = Math.round(mt.h * breed / mt.w);
    cv.setAttribute("aria-label", L(m("Foto. Sleep met je vinger een kader om de tekst.", "Photo. Drag a frame around the text with your finger.", "Foto. Zieh mit dem Finger einen Rahmen um den Text.", "Photo. Trace un cadre autour du texte avec ton doigt.")));
    var start = null;
    function punt(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * mt.w / r.width, y: (e.clientY - r.top) * mt.h / r.height }; }
    cv.addEventListener("pointerdown", function (e) { start = punt(e); try { cv.setPointerCapture(e.pointerId); } catch (er) {} e.preventDefault(); });
    cv.addEventListener("pointermove", function (e) {
      if (!start) return; var p = punt(e);
      c.kader = { x: Math.max(0, Math.min(start.x, p.x)), y: Math.max(0, Math.min(start.y, p.y)), w: Math.abs(p.x - start.x), h: Math.abs(p.y - start.y) };
      camTeken(cv);
    });
    cv.addEventListener("pointerup", function () {
      start = null;
      if (c.kader && (c.kader.w < mt.w * 0.04 || c.kader.h < mt.h * 0.02)) c.kader = null;
      render();
    });
    wrap.appendChild(cv);
    setTimeout(function () { camTeken(cv); }, 0);
    return wrap;
  }

  // Leesfouten herstellen met de woordenlijst van de app: een woord dat niet bestaat, maar wel als je één
  // letter vervangt die de leesmotor vaak verwart (O/D, C/G, I/l/1, 0/O ...), wordt dat woord. Accenten erbij
  // als het woord maar op één manier bestaat (CAIDA → CAÍDA). Bij twijfel blijft het woord zoals het was.
  var CAM_VERWAR = { o: "dqc0", d: "o", c: "goe", g: "c", i: "lt1", l: "i1", e: "fc", f: "e", u: "vn", v: "u", n: "mhu", m: "n", h: "n", s: "5", b: "e", t: "i", "0": "o", "1": "il", "5": "s", "6": "g", "8": "b" };
  var CAM_WOORD = null;
  function camKaal(w) { return String(w).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); }
  function camWoorden() {
    if (CAM_WOORD) return CAM_WOORD;
    var V = {}, voeg = function (w) { if (!w || /\s/.test(w)) return; var k = camKaal(w); if (V[k] === undefined) V[k] = w; else if (V[k] !== w) V[k] = null; };
    Object.keys(REVS[lang] || {}).forEach(voeg);
    if (typeof ZINC !== "undefined" && ZINC.ESF) Object.keys(ZINC.ESF).forEach(voeg);
    // woorden uit de zinnen van de app (zinnen, gesprekken, situaties)
    var gezien = [], SITKOL = { de: 0, nl: 1, en: 2, fr: 3, es: 4 }[typeof sitDoel === "function" ? sitDoel() : "es"] || 4;
    function zin(s) { String(s || "").split(/[^A-Za-zÀ-ÿ]+/).forEach(function (w) { if (w.length > 1) voeg(w.toLowerCase()); }); }
    function loop(o, d) {
      if (!o || d > 5 || typeof o !== "object" || gezien.indexOf(o) >= 0) return; gezien.push(o);
      Object.keys(o).forEach(function (k) {
        var v = o[k];
        if ((k === "es" || k === "doel" || k === "p") && typeof v === "string") zin(v);
        else if (Array.isArray(v) && v.length >= 5 && v.every(function (x) { return typeof x === "string"; })) zin(v[v.length - 5 + SITKOL]);
        else if (v && typeof v === "object") loop(v, d + 1);
      });
    }
    try { [window.PHRASES, window.TALK, window.TOPICS, window.SITUATIES, window.OEFEN && window.OEFEN.SCENES, window.RULES].forEach(function (x) { loop(x, 0); }); } catch (e) {}
    // vormen: -o → -a, -os, -as; klinker → +s; medeklinker → +es (alleen als het woord nog niet bestaat)
    Object.keys(V).forEach(function (k) {
      var w = V[k]; if (!w || w.length < 3) return;
      var vormen = /o$/.test(w) ? [w.slice(0, -1) + "a", w + "s", w.slice(0, -1) + "as"] : /[aeiouáéíóú]$/.test(w) ? [w + "s"] : [w + "es"];
      vormen.forEach(function (f) { var kk = camKaal(f); if (V[kk] === undefined) V[kk] = f; });
    });
    return (CAM_WOORD = V);
  }
  function camVorm(orig, woord) {
    if (/[A-Za-zÀ-ÿ]/.test(orig) && orig === orig.toUpperCase()) return woord.toUpperCase();
    if (orig.charAt(0) === orig.charAt(0).toUpperCase()) return woord.charAt(0).toUpperCase() + woord.slice(1);
    return woord;
  }
  var CAM_LOS = { a: 1, y: 1, o: 1, e: 1, u: 1 };
  // Een lang woord dat niet bestaat opdelen in bestaande woorden (zo min mogelijk stukken, hoogstens vier)
  function camSplits(w) {
    var V = camWoorden(), k = camKaal(w), n = k.length, best = [[]];
    for (var i = 1; i <= n; i++) {
      best[i] = null;
      for (var j = Math.max(0, i - 14); j < i; j++) {
        if (!best[j]) continue;
        var s = k.slice(j, i);
        if (!(V[s] || (s.length === 1 && CAM_LOS[s]))) continue;
        if (s.length === 1 && best[j].length && best[j][best[j].length - 1].length === 1) continue;
        if (!best[i] || best[j].length + 1 < best[i].length) best[i] = best[j].concat([s]);
      }
    }
    var r = best[n];
    if (!r || r.length < 2 || r.length > 4) return null;
    var pos = 0;
    return r.map(function (s) { var o = w.substr(pos, s.length); pos += s.length; return camVorm(o, V[s] || s); }).join(" ");
  }
  var CAM_KLEIN = { y: 1, o: 1, a: 1, e: 1, de: 1, en: 1, el: 1, la: 1, al: 1, con: 1, del: 1, sin: 1, su: 1, los: 1, las: 1, por: 1, se: 1, un: 1, mi: 1, tu: 1, lo: 1, le: 1 };
  // Aan elkaar geplakte woorden in gewone letters (conpatatas, salylevadura): alleen als elk stuk een gewoon woord is
  function camSplitsKlein(w) {
    if (w.length < 7 || camDoel() !== "es") return null;   // Spaans; Duitse samenstellingen (Kartoffelauflauf) blijven heel
    var s = camSplits(w); if (!s) return null;
    var st = s.split(" ");
    // een losse letter alleen midden in (sal y levadura), niet aan het eind (seguirá is geen "seguir a")
    var eind = camKaal(st[st.length - 1]);
    if (!(st.length <= 3 && (eind.length > 1 || eind === "y") && st[0].length > 1 &&
      st.every(function (x) { var k = camKaal(x); return k.length >= 3 || CAM_KLEIN[k]; }))) return null;
    // met een klein woord ertussen (conpatatas, depescado) altijd; twee gewone woorden alleen als het tweede met een
    // klinker begint (polloasado, viejosamigos): Spaanse samenstellingen doen dat zelden (sobremesa, abrelatas, girasol)
    if (st.some(function (x) { return CAM_KLEIN[camKaal(x)]; })) return s;
    return st.length === 2 && /^[aeiouáéíóú]/.test(camKaal(st[1])) ? s : null;
  }
  function camCorrigeer(tekst) {
    var V = camWoorden();
    // Losse tekens die aan een woord vastzitten (barra′, pescado´)
    tekst = String(tekst).replace(/([A-Za-zÀ-ÿ])[′″´`]+/g, "$1");
    // Afgebroken woorden (perso- na): aan elkaar als het samen een bestaand woord is, of geen van beide stukken een woord is (en het eerste minstens 3 letters heeft)
    tekst = tekst.replace(/([A-Za-zÀ-ÿ]{2,})- ([a-zà-ÿ]{2,})/g, function (heel, a, b) {
      var k = camKaal(a + b);
      return V[k] || (a.length >= 3 && !V[camKaal(a)] && !V[camKaal(b)]) ? a + b : heel;
    });
    // Losse letters met spaties (M E N Ú D EL DÍA): aan elkaar en daarna opnieuw in woorden verdelen
    tekst = String(tekst).replace(/(^|\s)((?:[A-ZÁÉÍÓÚÑ]{1,2} ){2,}[A-ZÁÉÍÓÚÑ]{1,2})(?=\s|$)/g, function (heel, voor, r) { return voor + camLos(r); });
    function camLos(r) { var j = r.replace(/ /g, ""), v = camWoorden()[camKaal(j)]; return v ? camVorm(j, v) : (camSplits(j) || r); }
    // Grotendeels hoofdletters met een losse kleine letter (PAELLAMIxTA): als hoofdletters behandelen
    tekst = tekst.replace(/[A-Za-zÁÉÍÓÚÑáéíóúñ]{5,}/g, function (w) { var hl = (w.match(/[A-ZÁÉÍÓÚÑ]/g) || []).length; return hl / w.length >= 0.6 && hl < w.length ? w.toUpperCase() : w; });
    // Hoofdletters en cijfers aan elkaar (DE8:00A14:00): eerst kijken of een cijfer eigenlijk een letter is (T0TAL),
    // anders een spatie tussen letters en cijfers
    tekst = String(tekst).replace(/[0-9A-ZÁÉÍÓÚÑ:]{3,}/g, function (w) {
      if (!/\d/.test(w) || !/[A-Z]/.test(w)) return w;
      var als = camKaal(w.replace(/0/g, "o").replace(/1/g, "i").replace(/5/g, "s"));
      if (V[als]) return camVorm(w, V[als]);
      return w.replace(/([A-ZÁÉÍÓÚÑ])(\d)/g, "$1 $2").replace(/(\d)([A-ZÁÉÍÓÚÑ])/g, "$1 $2");
    });
    return String(tekst).replace(/[0-9A-Za-zÀ-ÿ]{4,}/g, function (w) {
      if (/^\d+$/.test(w)) return w;
      var k = camKaal(w);
      if (V[k] !== undefined) return V[k] ? camVorm(w, V[k]) : w;
      var kand = {};
      for (var i = 0; i < k.length; i++) {
        var alt = CAM_VERWAR[k.charAt(i)] || "";
        for (var j = 0; j < alt.length; j++) {
          var x = k.slice(0, i) + alt.charAt(j) + k.slice(i + 1);
          if (V[x]) kand[V[x]] = 1;
        }
      }
      var ks = Object.keys(kand);
      if (ks.length === 1) return camVorm(w, ks[0]);
      // alleen woorden in hoofdletters opdelen: daar ontbreken de spaties vaak (SEAVISAGRÚA); gewone woorden niet
      if (w.length >= 10 && w === w.toUpperCase() && /^[A-ZÀ-Þ]+$/.test(w)) return camSplits(w) || w;
      return /^[A-ZÀ-Þ]?[a-zß-ÿ]+$/.test(w) ? (camSplitsKlein(w) || w) : w;
    });
  }
  function camLees() {
    var c = S.cam; if (!c || !c.beeld || c.bezig) return;
    c.bezig = true; c.regels = null; c.fout = ""; c.gekozen = null;
    c.status = L(m("Tekst lezen…", "Reading text…", "Text wird gelesen…", "Lecture du texte…")); render();
    OCR.lees(c.beeld, { taal: camDoel(), kader: c.kader, voortgang: function (p) {
      c.status = L(m("Tekst lezen…", "Reading text…", "Text wird gelesen…", "Lecture du texte…")) + " " + Math.round(p * 100) + "%";
      var s = document.querySelector(".cam-status"); if (s) s.textContent = c.status;
    } }).then(function (r) {
      r.forEach(function (x) { x.gelezen = x.tekst; x.tekst = camCorrigeer(x.tekst); });
      c.open = null; c.berg = {}; c.weergave = c.weergave || "lijst";
      c.bezig = false; c.status = ""; c.regels = r; render();
      var l = document.querySelector(".cam-regels"); if (l && l.scrollIntoView) l.scrollIntoView({ block: "start" });
    }, function (e) {
      c.bezig = false; c.status = ""; c.fout = L(m("Lezen is niet gelukt. Probeer het opnieuw.", "Reading failed. Please try again.", "Lesen hat nicht geklappt. Versuch es noch einmal.", "La lecture a échoué. Réessaie.")) + " (" + (e && e.message || e) + ")"; render();
    });
  }
  // Hoofdletters (menukaarten, borden) eerst gewoon schrijven, anders herkent de vertaler de woorden niet
  function camZin(t) {
    var letters = t.replace(/[^A-Za-zÀ-ÿ]/g, "");
    if (letters.length > 2 && letters === letters.toUpperCase()) t = t.toLowerCase().replace(/^(\s*[¿¡]?)(.)/, function (a, b, c2) { return b + c2.toUpperCase(); });
    return t;
  }
  // Vertaling van een regel: een hele, grammaticale vertaling als de app die heeft; anders de woorden los.
  // tekst: om te tonen; woord: true als het een woord-voor-woord-uitleg is (geen zin)
  var CAM_KAART = {
    primeros: m("voorgerechten", "starters", "Vorspeisen", "entrées"), entrantes: m("voorgerechten", "starters", "Vorspeisen", "entrées"),
    segundos: m("hoofdgerechten", "main courses", "Hauptgerichte", "plats principaux"), postres: m("desserts", "desserts", "Nachspeisen", "desserts"),
    total: m("totaal", "total", "Summe", "total"), cambio: m("wisselgeld", "change", "Wechselgeld", "monnaie rendue"),
    efectivo: m("contant", "cash", "bar", "espèces"), tarjeta: m("pinpas / creditcard", "card", "Karte", "carte bancaire")
  };
  function camGloss(zin) {
    var PH = (typeof PHRASES_ES !== "undefined" && PHRASES_ES[lang]) || {}, PF = (typeof FOTO_FRASEN !== "undefined" && FOTO_FRASEN[lang]) || {};
    var tw = String(zin).split(/\s+/).filter(function (w) { return w.replace(/[¿?¡!.,;:…"“”()]+/g, ""); });
    var kaal = function (w) { return w.toLowerCase().replace(/[¿?¡!.,;:…"“”()]+/g, ""); };
    var heel = wordGloss(tw.join(" ")) || [], uit = [];
    // Eén woord op een kaart of bon (kopje of met een bedrag erachter): de betekenis op een menukaart of bon
    var woorden = tw.filter(function (w) { return /[A-Za-zÀ-ÿ]/.test(w); });
    if (woorden.length === 1 && camDoel() === "es" && CAM_KAART[kaal(woorden[0])]) {
      var kv = L(CAM_KAART[kaal(woorden[0])]);
      return tw.map(function (w) { return /[A-Za-zÀ-ÿ]/.test(w) ? kv : w.replace(/[¿?¡!.,;:…"“”()]+$/, ""); });
    }
    for (var i = 0; i < tw.length; i++) {
      var hit = null;
      for (var n = 4; n >= 2 && !hit; n--) {
        if (i + n > tw.length) continue;
        var c = tw.slice(i, i + n).map(kaal).join(" ");
        if (PF[c] !== undefined) hit = { n: n, v: PF[c] };
        else if (PH[c] !== undefined) hit = { n: n, v: PH[c] };
      }
      if (hit) { uit.push(hit.v); i += hit.n - 1; continue; }
      var g = heel.length === tw.length ? heel[i] : (wordGloss(tw[i]) || [])[0];
      var m0 = g ? g.m : "?";
      if (m0 === "?" && !/[A-Za-zÀ-ÿ]/.test(tw[i])) m0 = tw[i].replace(/[¿?¡!.,;:…"“”()]+$/, "");
      uit.push(m0);
    }
    return uit;
  }
  function camVertaal(zin) {
    var res = null; try { res = esToLang(zin); } catch (e) { res = null; }
    if (res && res.text && !res.unsupported && !res.about) return { tekst: res.text, woord: false };
    var gl = []; try { gl = camGloss(zin); } catch (e) { gl = []; }
    if (gl.length) return { tekst: gl.join(" · "), woord: true };
    return { tekst: "", woord: false };
  }
  // De automatische vertaling (als die al op de telefoon staat) vult regels zonder eigen vertaling aan
  function camBerg(r, i, vul) {
    if (!(bergAan() && BERG.staat().status === "klaar")) return;
    S.cam.berg = S.cam.berg || {};
    if (S.cam.berg[i] !== undefined) { if (S.cam.berg[i]) vul(S.cam.berg[i]); return; }
    S.cam.berg[i] = null;
    var d = document.createElement("div");
    bergVraag(d, camZin(r.tekst), BERG_DOEL, lang, function (b) { S.cam.berg[i] = b.text; vul(b.text); });
  }
  function camRij(r, i) {
    var c = S.cam, open = c.open === i, zin = camZin(r.tekst);
    if (r.soort === "kop") {
      var k = el("div", "cam-kop"); k.setAttribute("data-i", String(i));
      var vk = camVertaal(zin);
      k.appendChild(el("span", "cam-kop-es", r.tekst));
      if (vk.tekst) k.appendChild(el("span", "cam-kop-tr", " · " + vk.tekst));
      k.addEventListener("click", function () { c.open = open ? null : i; render(); });
      return k;
    }
    var rij = el("div", "cam-rij" + (open ? " open" : ""));
    rij.setAttribute("data-i", String(i)); rij.setAttribute("data-gelezen", r.gelezen || "");
    var boven = el("div", "cam-boven");
    if (c.bewerk === i) {
      var inp = document.createElement("input"); inp.type = "text"; inp.value = r.tekst; inp.className = "cam-edit";
      boven.appendChild(inp);
      boven.appendChild(btn(L(m("Klaar", "Done", "Fertig", "OK")), "small primary cam-edit-ok", function (e) { e.stopPropagation(); r.tekst = inp.value.trim() || r.tekst; c.bewerk = null; if (c.berg) delete c.berg[i]; render(); }));
      setTimeout(function () { inp.focus(); }, 0);
    } else boven.appendChild(el("span", "es cam-es", r.tekst));
    if (r.prijs) boven.appendChild(el("span", "cam-prijs", r.prijs));
    rij.appendChild(boven);
    var v = camVertaal(zin), trd = el("div", "nl cam-tr" + (v.woord ? " woord" : ""));
    trd.textContent = v.tekst || "";
    if (!v.tekst || v.woord) camBerg(r, i, function (t) { trd.textContent = t; trd.className = "nl cam-tr"; trd.appendChild(el("span", "berg-mini", " · " + T("automatisch"))); });
    if (!v.tekst && !(bergAan() && BERG.staat().status === "klaar")) trd.textContent = L(m("Geen vertaling. Tik op ✏️ om de tekst te verbeteren.", "No translation. Tap ✏️ to correct the text.", "Keine Übersetzung. Tippe auf ✏️, um den Text zu korrigieren.", "Pas de traduction. Touche ✏️ pour corriger le texte."));
    rij.appendChild(trd);
    if (open) {
      var knoppen = el("div", "row cam-knoppen-regel");
      knoppen.appendChild(speakBtn(zin));
      knoppen.appendChild(sterKnop(zin, v.woord ? "" : (v.tekst || "")));
      var ed = btn("✏️", "speak cam-bewerk", function (e) { e.stopPropagation(); c.bewerk = i; render(); });
      ed.setAttribute("aria-label", L(m("Tekst verbeteren", "Correct the text", "Text korrigieren", "Corriger le texte")));
      knoppen.appendChild(ed);
      rij.appendChild(knoppen);
    }
    rij.addEventListener("click", function (e) { if (e.target.closest && e.target.closest("button,input")) return; c.open = open ? null : i; render(); });
    return rij;
  }
  // C: de vertaling op de foto, op de plek van de tekst. Inzoomen met de knoppen; tik op een vak voor de regel in de lijst.
  function camOpFoto() {
    var c = S.cam, b = c.beeld, mt = camMaat(b), z = c.zoom || 1;
    var wrap = el("div", "cam-opfoto");
    var zr = el("div", "chips cam-zoom");
    [1, 2, 3].forEach(function (n) { var zb = btn(n + "×", "small" + (z === n ? " primary" : ""), function () { c.zoom = n; render(); }); zb.setAttribute("aria-label", L(m("Inzoomen", "Zoom", "Zoomen", "Zoom")) + " " + n + "×"); zr.appendChild(zb); });
    wrap.appendChild(zr);
    var vak = el("div", "cam-opfoto-vak"), cv = document.createElement("canvas");
    var breed = Math.min(2400, mt.w * Math.min(1, 1200 * z / mt.w) * 1);
    cv.width = Math.round(breed); cv.height = Math.round(mt.h * breed / mt.w);
    cv.style.width = (100 * z) + "%";
    var x = cv.getContext("2d"), f = cv.width / mt.w;
    x.drawImage(b, 0, 0, mt.w, mt.h, 0, 0, cv.width, cv.height);
    c.regels.forEach(function (r, i) {
      var v = camVertaal(camZin(r.tekst)), tekst = (c.berg && c.berg[i]) || v.tekst || r.tekst;
      if (r.prijs) tekst += "   " + r.prijs;
      var bx = r.x * f, by = r.y * f, bw = Math.max(r.w * f, 20), bh = Math.max(r.h * f, 12);
      x.fillStyle = i === c.open ? "rgba(255,240,170,.96)" : "rgba(255,255,255,.92)";
      x.fillRect(bx - 2, by - 2, bw + 4, bh + 4);
      var fs = Math.max(9, Math.min(bh * 0.8, 60));
      x.font = (r.soort === "kop" ? "bold " : "") + fs + "px sans-serif";
      while (fs > 9 && x.measureText(tekst).width > bw + 4) { fs -= 1; x.font = (r.soort === "kop" ? "bold " : "") + fs + "px sans-serif"; }
      x.fillStyle = v.woord && !(c.berg && c.berg[i]) ? "#555" : "#111";
      x.textBaseline = "middle";
      x.fillText(tekst, bx, by + bh / 2, bw + 4);
    });
    cv.addEventListener("click", function (e) {
      var rr = cv.getBoundingClientRect(), px = (e.clientX - rr.left) * mt.w / rr.width, py = (e.clientY - rr.top) * mt.h / rr.height;
      for (var i = 0; i < c.regels.length; i++) { var r = c.regels[i]; if (px >= r.x - 4 && px <= r.x + r.w + 4 && py >= r.y - 4 && py <= r.y + r.h + 4) { c.open = i; c.weergave = "lijst"; render(); setTimeout(function () { var d = document.querySelector('.cam-rij[data-i="' + i + '"], .cam-kop[data-i="' + i + '"]'); if (d && d.scrollIntoView) d.scrollIntoView({ block: "center" }); }, 0); return; } }
    });
    vak.appendChild(cv); wrap.appendChild(vak);
    wrap.appendChild(el("div", "note", L(m("Tik op een vertaling om de Spaanse tekst en de knoppen te zien.", "Tap a translation to see the Spanish text and the buttons.", "Tippe auf eine Übersetzung, um den spanischen Text und die Knöpfe zu sehen.", "Touche une traduction pour voir le texte espagnol et les boutons."))));
    return wrap;
  }
  function viewCamera() {
    var w = el("div", "camera");
    w.appendChild(el("h2", "", "📷 " + L(m("Foto vertalen", "Translate a photo", "Foto übersetzen", "Traduire une photo"))));
    if (S.camKlaar === undefined) {
      S.camKlaar = null;
      OCR.heeft(camDoel()).then(function (ok) { S.camKlaar = ok; if (S.tab === "camera") render(); });
    }
    if (S.camKlaar !== true) {
      var k = el("div", "card cam-download");
      var mb = OCR.grootte(camDoel());
      k.appendChild(el("div", "", L(m("Maak een foto van een menukaart, bord of etiket: de app leest de tekst en vertaalt die. Daarvoor is eenmalig een download van ongeveer {mb} MB nodig. Daarna werkt het zonder internet. De foto blijft op je telefoon.", "Take a photo of a menu, sign or label: the app reads the text and translates it. This needs a one-time download of about {mb} MB. After that it works without internet. The photo stays on your phone.", "Mach ein Foto von einer Speisekarte, einem Schild oder Etikett: Die App liest den Text und übersetzt ihn. Dafür ist einmalig ein Download von etwa {mb} MB nötig. Danach geht es ohne Internet. Das Foto bleibt auf deinem Telefon.", "Prends en photo un menu, un panneau ou une étiquette : l'application lit le texte et le traduit. Il faut pour cela un téléchargement unique d'environ {mb} Mo. Ensuite, ça marche sans internet. La photo reste sur ton téléphone.")).replace("{mb}", String(mb).replace(".", ","))));
      if (S.camDl) k.appendChild(el("div", "note cam-status", S.camDl));
      var db = btn("⬇ " + L(m("Download", "Download", "Herunterladen", "Télécharger")) + " (" + String(mb).replace(".", ",") + " MB)", "primary cam-dl", function () {
        db.disabled = true; S.camDl = "0%"; render();
        OCR.download(camDoel(), function (p) { S.camDl = Math.round(p * 100) + "%"; var s = document.querySelector(".cam-download .cam-status"); if (s) s.textContent = S.camDl; }).then(function () {
          S.camKlaar = true; S.camDl = ""; render();
        }, function () {
          S.camDl = L(m("Download mislukt. Controleer je internet en probeer het opnieuw.", "Download failed. Check your internet and try again.", "Download fehlgeschlagen. Prüfe dein Internet und versuch es noch einmal.", "Échec du téléchargement. Vérifie ta connexion et réessaie.")); render();
        });
      });
      if (S.camDl && /%$/.test(S.camDl)) db.disabled = true;
      k.appendChild(db);
      w.appendChild(k);
      if (S.camKlaar === null) return w;
    }
    var c = S.cam || {};
    if (S.camKlaar === true && !c.beeld) {
      var kies = el("div", "card cam-kies");
      kies.appendChild(el("div", "", L(m("Maak of kies een foto met tekst: een menukaart, bord, bon of etiket. Houd de telefoon recht voor de tekst en zorg voor genoeg licht.", "Take or choose a photo with text: a menu, sign, receipt or label. Hold the phone straight in front of the text and make sure there is enough light.", "Mach oder wähle ein Foto mit Text: eine Speisekarte, ein Schild, einen Bon oder ein Etikett. Halte das Telefon gerade vor den Text und sorge für genug Licht.", "Prends ou choisis une photo avec du texte : un menu, un panneau, un ticket ou une étiquette. Tiens le téléphone bien en face du texte, avec assez de lumière."))));
      kies.appendChild(btn("📷 " + L(m("Maak of kies een foto", "Take or choose a photo", "Foto machen oder wählen", "Prendre ou choisir une photo")), "primary cam-kies-knop", camKies));
      w.appendChild(kies);
    }
    if (c.status && !c.beeld) w.appendChild(el("div", "note cam-status", c.status));
    if (c.beeld) {
      w.appendChild(el("div", "note", L(m("Tik op Lees tekst. Wil je maar een deel lezen, sleep dan eerst met je vinger een kader om die tekst.", "Tap Read text. To read only part of it, first drag a frame around that text with your finger.", "Tippe auf Text lesen. Willst du nur einen Teil lesen, zieh zuerst mit dem Finger einen Rahmen um diesen Text.", "Touche Lire le texte. Pour ne lire qu'une partie, trace d'abord avec ton doigt un cadre autour de ce texte."))));
      w.appendChild(camCanvas());
      var rij = el("div", "chips cam-knoppen");
      var lb = btn("🔎 " + (c.kader ? L(m("Lees tekst in het kader", "Read text in the frame", "Text im Rahmen lesen", "Lire le texte du cadre")) : L(m("Lees tekst", "Read text", "Text lesen", "Lire le texte"))), "primary cam-lees", camLees);
      lb.disabled = !!c.bezig || S.camKlaar !== true;
      rij.appendChild(lb);
      if (c.kader) rij.appendChild(btn(L(m("Kader weg", "Remove frame", "Rahmen weg", "Enlever le cadre")), "small cam-kader-weg", function () { c.kader = null; render(); }));
      rij.appendChild(btn("📷 " + L(m("Andere foto", "Other photo", "Anderes Foto", "Autre photo")), "small cam-andere", camKies));
      w.appendChild(rij);
      if (c.status) w.appendChild(el("div", "note cam-status", c.status));
    }
    if (c.fout) w.appendChild(el("div", "bad", c.fout));
    if (c.regels) {
      var lijst = el("div", "cam-regels");
      if (!c.regels.length) lijst.appendChild(el("div", "note cam-leeg", L(m("Geen tekst gevonden. Sleep een kader dicht om de tekst, of maak een scherpere foto recht van voren met meer licht.", "No text found. Drag a frame tightly around the text, or take a sharper photo straight on with more light.", "Kein Text gefunden. Zieh einen Rahmen eng um den Text oder mach ein schärferes Foto gerade von vorn mit mehr Licht.", "Aucun texte trouvé. Trace un cadre serré autour du texte, ou prends une photo plus nette, bien en face, avec plus de lumière."))));
      else {
        var kop = el("div", "cam-res-kop");
        kop.appendChild(el("h3", "", L(m("Gevonden tekst", "Text found", "Gefundener Text", "Texte trouvé"))));
        var wissel = el("div", "chips cam-weergave");
        var wl = btn("☰ " + L(m("Lijst", "List", "Liste", "Liste")), "small" + (c.weergave !== "foto" ? " primary" : "") + " cam-w-lijst", function () { c.weergave = "lijst"; render(); });
        var wf = btn("🖼 " + L(m("Op de foto", "On the photo", "Auf dem Foto", "Sur la photo")), "small" + (c.weergave === "foto" ? " primary" : "") + " cam-w-foto", function () { c.weergave = "foto"; render(); });
        wissel.appendChild(wl); wissel.appendChild(wf); kop.appendChild(wissel);
        lijst.appendChild(kop);
        if (c.weergave === "foto") lijst.appendChild(camOpFoto());
        else {
          lijst.appendChild(el("div", "note", L(m("Tik op een regel om hem te horen, te bewaren of te verbeteren.", "Tap a line to hear, save or correct it.", "Tippe auf eine Zeile, um sie anzuhören, zu speichern oder zu korrigieren.", "Touche une ligne pour l'écouter, la garder ou la corriger."))));
          var kaart = el("div", "card cam-lijst");
          c.regels.forEach(function (r, i) { kaart.appendChild(camRij(r, i)); });
          lijst.appendChild(kaart);
        }
      }
      w.appendChild(lijst);
    }
    w.appendChild(el("div", "note cam-tip", L(m("Tip voor de iPhone: lukt het lezen niet, open de foto dan in Foto's, houd je vinger op de tekst (Livetekst), kies Kopieer en plak de tekst in het vertaalvak bovenaan.", "Tip for iPhone: if reading doesn't work, open the photo in Photos, press and hold the text (Live Text), choose Copy and paste the text into the translation box at the top.", "Tipp für das iPhone: Klappt das Lesen nicht, öffne das Foto in Fotos, halte den Finger auf den Text (Live Text), wähle Kopieren und füge den Text oben ins Übersetzungsfeld ein.", "Astuce iPhone : si la lecture ne marche pas, ouvre la photo dans Photos, garde le doigt sur le texte (Texte en direct), choisis Copier et colle le texte dans la zone de traduction en haut."))));
    return w;
  }

  // Alleen in de testversie: toegang voor de browsertest
  window.SP_TI = { S: function () { return S; }, render: function () { render(); }, gids: function () { return TAB_GUIDE; }, L: function (x) { return L(x); }, vertaal: function (t) { return esToLang(t); }, camCorr: function (t) { return camCorrigeer(t); }, camVertaal: function (t) { return camVertaal(camZin(t)).tekst; }, taal: function (x) { if (x) lang = x; return lang; }, gehoord: function (t, opts, toon) { micDoel = opts || null; WH.toon = toon || null; micResult(t); micDoel = null; render(); } };
  // ---- Stap 0: eerst de basis (per onderwerp, voor wie net begint) ----
  function lpHeeftBasis(id) { return typeof LP_BASIS !== "undefined" && !!LP_BASIS[id]; }
  function lpBasisKlaar(id) { var s = store.get("lpBasis", {}); return !!(s && s[id]); }
  function lpBasisKaart(sc) {
    var klaar = lpBasisKlaar(sc.id);
    var k = el("div", "card lp-stap lp-basis" + (klaar ? " klaar" : ""));
    k.setAttribute("data-stap", "basis");
    var kop = el("div", "lp-stap-kop");
    kop.appendChild(el("span", "lp-nr", klaar ? "✓" : "0"));
    kop.appendChild(el("span", "sec-title", "🌱 " + L(m("Eerst de basis", "The basics first", "Erst die Grundlagen", "D'abord les bases"))));
    kop.appendChild(el("span", "lp-min", "± 3 min"));
    k.appendChild(kop);
    k.appendChild(el("div", "nl", L(m("Is dit onderwerp nog te moeilijk? Begin hier: de kortste zinnen voor dit gesprek, woord voor woord uitgelegd, met de taalregels die je erbij nodig hebt.", "Is this topic still too hard? Start here: the shortest sentences for this conversation, explained word by word, with the language rules you need.", "Ist dieses Thema noch zu schwer? Fang hier an: die kürzesten Sätze für dieses Gespräch, Wort für Wort erklärt, mit den Sprachregeln, die du dazu brauchst.", "Ce thème est encore trop difficile ? Commence ici : les phrases les plus courtes pour cette conversation, expliquées mot à mot, avec les règles dont tu as besoin."))));
    k.appendChild(btn((klaar ? L(m("Nog eens", "Again", "Noch einmal", "Encore")) : L(m("Start", "Start", "Start", "Commencer"))) + " →", "small lp-basis-start", function () { S.lpBasis = sc.id; S.lpBasisQ = null; render(); window.scrollTo(0, 0); }));
    return k;
  }
  function lpBasisView(sc) {
    var b = LP_BASIS[sc.id], w = el("div", "leerpad lp-basis-view");
    w.appendChild(el("div", "terug-rij")).appendChild(btn("← " + L(sc.naam), "small terug-basis", function () { S.lpBasis = null; render(); window.scrollTo(0, 0); }));
    w.appendChild(el("h2", "", "🌱 " + L(m("Eerst de basis", "The basics first", "Erst die Grundlagen", "D'abord les bases")) + ": " + L(sc.naam)));
    w.appendChild(el("div", "note", L(m("Lees elke zin en tik op 🔊 om hem te horen. Onder de zin zie je wat elk woord betekent. Ben je klaar, dan komen de zinnen terug bij Vandaag > Herhalen.", "Read each sentence and tap 🔊 to hear it. Below the sentence you see what each word means. Once you're done, the sentences come back in Today > Review.", "Lies jeden Satz und tippe auf 🔊, um ihn zu hören. Unter dem Satz siehst du, was jedes Wort bedeutet. Bist du fertig, kommen die Sätze unter Heute > Wiederholen zurück.", "Lis chaque phrase et touche 🔊 pour l'entendre. Sous la phrase, tu vois ce que veut dire chaque mot. Quand tu as fini, les phrases reviennent dans Aujourd'hui > Réviser."))));
    w.appendChild(el("h3", "", "💬 " + L(m("Zinnen", "Sentences", "Sätze", "Phrases"))));
    b.z.forEach(function (z) {
      var c = el("div", "card basis-zin"), line = el("div", "line-row"), tx = el("div", "txt");
      tx.appendChild(el("div", "es", z[0])); tx.appendChild(el("div", "nl", L(z[1])));
      line.appendChild(tx); line.appendChild(speakBtn(z[0])); line.appendChild(sterKnop(z[0], L(z[1])));
      c.appendChild(line);
      var ul = el("div", "basis-woorden");
      z[2].split("|").forEach(function (s) {
        var r = el("div", "basis-woord"), u = LP_BASIS_W[s];
        r.appendChild(el("b", "", s.replace(/[,.]$/, "")));
        r.appendChild(document.createTextNode(" = " + (u ? L(u) : L(m("een naam", "a name", "ein Name", "un prénom")))));
        ul.appendChild(r);
      });
      c.appendChild(ul);
      w.appendChild(c);
    });
    if (b.r && b.r.length) {
      w.appendChild(el("h3", "", "📘 " + L(m("Taalregels voor dit gesprek", "Language rules for this conversation", "Sprachregeln für dieses Gespräch", "Règles pour cette conversation"))));
      b.r.forEach(function (ri) {
        var r = RULES[ri]; if (!r) return;
        var c = el("div", "card basis-regel");
        c.setAttribute("data-regel", String(ri));
        c.appendChild(el("div", "sec-title", L(r.titel)));
        c.appendChild(el("div", "", L(r.uitleg)));
        (r.voorbeelden || []).forEach(function (v) {
          var line = el("div", "line-row"), tx = el("div", "txt");
          tx.appendChild(el("div", "es", v[0])); tx.appendChild(el("div", "nl", L(v[1])));
          line.appendChild(tx); line.appendChild(speakBtn(v[0].split(" → ").pop()));
          c.appendChild(line);
        });
        w.appendChild(c);
      });
      w.appendChild(btn("📘 " + L(m("Alle taalregels bij Naslag", "All language rules in Look up", "Alle Sprachregeln unter Nachschlagen", "Toutes les règles dans Référence")), "small basis-naar-regels", function () { S.lpBasis = null; go("regels"); }));
    }
    // Korte check: wat betekent dit woord?
    w.appendChild(el("h3", "", "✅ " + L(m("Even checken", "Quick check", "Kurz prüfen", "Petite vérification"))));
    w.appendChild(lpBasisCheck(sc.id));
    var verder = el("div", "card lp-verder");
    verder.appendChild(el("div", "", L(m("Klaar? Ga door naar stap 1: de woorden van het gesprek.", "Done? Go on to step 1: the words of the conversation.", "Fertig? Weiter zu Schritt 1: die Wörter des Gesprächs.", "Fini ? Passe à l'étape 1 : les mots de la conversation."))));
    verder.appendChild(btn(L(m("Naar stap 1", "To step 1", "Zu Schritt 1", "Vers l'étape 1")) + " →", "primary small basis-klaar", function () {
      var s = store.get("lpBasis", {}); if (!s || typeof s !== "object") s = {}; s[sc.id] = 1; store.set("lpBasis", s);
      if (typeof dagPunt === "function") dagPunt();
      S.lpBasis = null; lpStart(sc.id, LP_STAPPEN[0]);
    }));
    w.appendChild(verder);
    return w;
  }
  // Drie vragen: een stukje uit de zinnen, kies de goede betekenis uit twee
  function lpBasisVragen(id) {
    var st = [], gezien = {};
    LP_BASIS[id].z.forEach(function (z) { z[2].split("|").forEach(function (s) { if (LP_BASIS_W[s] && !gezien[s.toLowerCase()]) { gezien[s.toLowerCase()] = 1; st.push(s); } }); });
    var v = [];
    for (var i = 0; i < st.length && v.length < 3; i += Math.max(1, Math.floor(st.length / 3))) {
      var fout = st[(i + 1) % st.length];
      if (L(LP_BASIS_W[fout]) === L(LP_BASIS_W[st[i]])) fout = st[(i + 2) % st.length];
      v.push({ s: st[i], goed: L(LP_BASIS_W[st[i]]), fout: L(LP_BASIS_W[fout]), om: (i % 2) === 1 });
    }
    return v;
  }
  function lpBasisCheck(id) {
    var box = el("div", "basis-check"), vr = lpBasisVragen(id);
    var q = S.lpBasisQ && S.lpBasisQ.id === id ? S.lpBasisQ : (S.lpBasisQ = { id: id, a: {} });
    vr.forEach(function (x, i) {
      var c = el("div", "card basis-vraag");
      c.appendChild(el("div", "", L(m("Wat betekent", "What does this mean:", "Was bedeutet", "Que veut dire")) + " "));
      c.lastChild.appendChild(el("b", "", x.s.replace(/[,.]$/, "")));
      c.lastChild.appendChild(document.createTextNode(" ?"));
      var opts = x.om ? [x.fout, x.goed] : [x.goed, x.fout], rij = el("div", "chips");
      opts.forEach(function (o) {
        var gekozen = q.a[i] === o, cls = "small basis-optie" + (gekozen ? (o === x.goed ? " goed" : " fout") : "");
        var b = btn(o, cls, function () { q.a[i] = o; mascotte(o === x.goed); render(); });
        b.setAttribute("data-goed", o === x.goed ? "1" : "0");
        rij.appendChild(b);
      });
      c.appendChild(rij);
      if (q.a[i] !== undefined) c.appendChild(el("div", q.a[i] === x.goed ? "ok" : "bad", q.a[i] === x.goed ? "✓ " + L(m("Goed!", "Correct!", "Richtig!", "Bien !")) : L(m("Nog niet. Het goede antwoord: ", "Not yet. The right answer: ", "Noch nicht. Die richtige Antwort: ", "Pas encore. La bonne réponse : ")) + x.goed));
      box.appendChild(c);
    });
    return box;
  }

  // ---- Gesprek -> Leren: oefen de zinnen van een echt gesprek ----
  var G_SIT_SCENE = { 1: "kennismaken", 2: "kennismaken", 3: "station", 4: "station", 5: "weg", 6: "taxi", 7: "cafe", 8: "restaurant", 9: "betalen", 10: "betalen", 11: "betalen", 12: "hotel", 13: "hotel", 14: "dokter", 15: "dokter", 16: "afspraak", 17: "openingstijden", 23: "wonen", 24: "uitnodiging", 25: "praatjes", 26: "restaurant", 27: "dokter", 28: "toerist", 29: "weg", 30: "betalen", 31: "praatjes", 33: "sollicitatie", 34: "afspraak" };
  // Alle zinnen van het gesprek: { es: zin in de doeltaal, tr: betekenis, wie: "partner"/"ik", zocht: opgezocht }
  function gLeerItems() {
    var l = [], gezien = {};
    function voeg(es, tr, wie, zocht) {
      es = String(es || "").trim(); if (!es || gezien[es]) return; gezien[es] = 1;
      l.push({ es: es, tr: tr || "", wie: wie, zocht: !!zocht });
    }
    var op = S.gOpgezocht || {};
    S.convo.forEach(function (t) { voeg(t.es, gVertaling(t), t.me ? "ik" : "partner", op[t.es]); });
    return l;
  }
  function gNorm(t) { return String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9ñ ]+/g, " "); }
  // Welk onderwerp bij Leren past bij dit gesprek? Eerst via het situatieboek, anders via gedeelde woorden.
  function gLeerOnderwerp(items) {
    var punt = {};
    if (typeof SIT !== "undefined" && typeof SITUATIES !== "undefined") items.forEach(function (x) {
      var hits = []; try { hits = SIT.vind(x.es, sitDoel()) || []; } catch (e) {}
      var per = {};
      hits.forEach(function (h) { var st = SITUATIES[h.s]; var id = st && G_SIT_SCENE[st.n]; if (id) per[id] = 1; });
      Object.keys(per).forEach(function (id) { punt[id] = (punt[id] || 0) + 3; });
    });
    var woorden = {};
    items.forEach(function (x) { gNorm(x.es).split(" ").forEach(function (w) { if (w.length >= 4) woorden[w] = 1; }); });
    OEFEN.SCENES.forEach(function (sc) {
      var tekst = {};
      Object.keys(sc.versies || {}).forEach(function (v) { (sc.versies[v] || []).forEach(function (b) {
        gNorm(b.p).split(" ").forEach(function (w) { tekst[w] = 1; });
        (b.opts || []).forEach(function (o) { gNorm(o.es).split(" ").forEach(function (w) { tekst[w] = 1; }); });
      }); });
      var n = Object.keys(woorden).filter(function (w) { return tekst[w]; }).length;
      if (n >= 2) punt[sc.id] = (punt[sc.id] || 0) + n;
    });
    var best = null, bp = 0;
    Object.keys(punt).forEach(function (id) { if (punt[id] > bp && OEFEN.scene(id)) { bp = punt[id]; best = id; } });
    return bp >= 3 ? best : null;
  }
  // Opgezocht: tik je op een bericht van je gesprekspartner voor de uitleg, dan komt de zin bij Mijn woorden en zinnen
  function gOpgezocht(t) {
    if (!t || t.me || !t.es) return;
    S.gOpgezocht = S.gOpgezocht || {}; S.gOpgezocht[t.es] = 1;
    if (isBewaard(t.es)) return;
    var tr = gVertaling(t), l = mijnZinnen();
    l.push({ es: t.es, eigen: tr || "", d: vandaagDag(), box: 0, due: vandaagDag(), notitie: L(m("Opgezocht in een gesprek", "Looked up in a conversation", "In einem Gespräch nachgeschlagen", "Cherché pendant une conversation")) });
    store.set("mijnZinnen", l.slice(-500));
  }
  function gLeerKnop() {
    return btn("📚 " + L(m("Oefen dit gesprek", "Practise this conversation", "Dieses Gespräch üben", "S'entraîner sur cette conversation")), "small g-leer-knop", function () { if (S.listening) stopMic(); S.gLeer = true; S.gDetail = null; render(); window.scrollTo(0, 0); });
  }
  function gLeerView() {
    var w = el("div", "gsp g-leer");
    w.appendChild(el("div", "terug-rij")).appendChild(btn("← " + L(m("Terug naar het gesprek", "Back to the conversation", "Zurück zum Gespräch", "Retour à la conversation")), "small terug-gesprek", function () { S.gLeer = false; render(); }));
    w.appendChild(el("h2", "", "📚 " + L(m("Oefen dit gesprek", "Practise this conversation", "Dieses Gespräch üben", "S'entraîner sur cette conversation"))));
    var items = gLeerItems();
    if (!items.length) { w.appendChild(el("div", "note", L(m("Er staat nog niets in het gesprek.", "There is nothing in the conversation yet.", "Im Gespräch steht noch nichts.", "Il n'y a encore rien dans la conversation.")))); return w; }
    w.appendChild(el("div", "note", L(m("Dit zijn de zinnen uit je gesprek. Tik op ☆ om een zin te bewaren, of bewaar alles in één keer. Je vindt ze bij Mijn woorden en zinnen. Zinnen die je hebt opgezocht, staan er al in.", "These are the sentences from your conversation. Tap ☆ to save a sentence, or save everything at once. You'll find them in My words and sentences. Sentences you looked up are already there.", "Das sind die Sätze aus deinem Gespräch. Tippe auf ☆, um einen Satz zu speichern, oder speichere alles auf einmal. Du findest sie unter Meine Wörter und Sätze. Sätze, die du nachgeschlagen hast, stehen schon dort.", "Voici les phrases de ta conversation. Touche ☆ pour garder une phrase, ou garde tout d'un coup. Tu les trouves dans Mes mots et phrases. Les phrases que tu as cherchées y sont déjà."))));
    var nieuw = items.filter(function (x) { return !isBewaard(x.es); });
    var alles = btn("☆ " + L(m("Alles bewaren", "Save everything", "Alles speichern", "Tout garder")) + " (" + nieuw.length + ")", "primary small g-leer-alles", function () {
      var l = mijnZinnen();
      nieuw.forEach(function (x) { l.push({ es: x.es, eigen: x.tr || "", d: vandaagDag(), box: 0, due: vandaagDag() }); });
      store.set("mijnZinnen", l.slice(-500)); mascotte(true);
      S.note = L(m("Bewaard. Je vindt de zinnen bij Mijn woorden en zinnen.", "Saved. You'll find the sentences in My words and sentences.", "Gespeichert. Du findest die Sätze unter Meine Wörter und Sätze.", "Gardé. Tu trouves les phrases dans Mes mots et phrases."));
      render();
    });
    if (!nieuw.length) alles.disabled = true;
    w.appendChild(alles);
    if (S.note) w.appendChild(el("div", "ok g-leer-melding", S.note));
    S.note = "";
    items.forEach(function (x) {
      var c = el("div", "card g-leer-zin" + (x.wie === "ik" ? " ik" : "")), line = el("div", "line-row"), tx = el("div", "txt");
      tx.appendChild(el("div", "oef-niv", (x.wie === "ik" ? "🙋 " + T("Jij zei") : "👤 " + T("Gesprekspartner zei")) + (x.zocht ? " · 🔍 " + L(m("opgezocht", "looked up", "nachgeschlagen", "cherché")) : "")));
      tx.appendChild(el("div", "es", x.es)); if (x.tr) tx.appendChild(el("div", "nl", x.tr));
      line.appendChild(tx); line.appendChild(speakBtn(x.es)); line.appendChild(sterKnop(x.es, x.tr));
      c.appendChild(line); w.appendChild(c);
    });
    var id = gLeerOnderwerp(items);
    var k = el("div", "card lp-verder g-leer-onderwerp");
    if (id) {
      var sc = OEFEN.scene(id);
      k.setAttribute("data-lp", id);
      k.appendChild(el("div", "sec-title", "🎓 " + L(m("Past bij dit onderwerp", "Fits this topic", "Passt zu diesem Thema", "Correspond à ce thème"))));
      k.appendChild(el("div", "", L(sc.naam)));
      k.appendChild(btn(L(m("Leer dit onderwerp", "Learn this topic", "Dieses Thema lernen", "Apprendre ce thème")) + ": " + L(sc.naam) + " →", "primary small g-leer-lp", function () { S.gLeer = false; S.lpBasis = null; S.lpOpen = id; S.lp = id; go("leerpad"); window.scrollTo(0, 0); }));
    } else {
      k.appendChild(el("div", "", L(m("Geen onderwerp gevonden dat precies past. Kies zelf een onderwerp bij Leren.", "No topic found that fits exactly. Choose a topic yourself in Learn.", "Kein passendes Thema gefunden. Wähle selbst ein Thema unter Lernen.", "Aucun thème ne correspond exactement. Choisis toi-même un thème dans Apprendre."))));
      k.appendChild(btn(L(m("Naar Leren", "To Learn", "Zu Lernen", "Vers Apprendre")) + " →", "small g-leer-lp", function () { S.gLeer = false; S.lpOpen = null; S.lpBasis = null; go("leerpad"); window.scrollTo(0, 0); }));
    }
    w.appendChild(k);
    return w;
  }

  // ---- Gespreksonderwerpen (knop Onderwerp kiezen): een tik geeft drie zinnen om door te praten ----
  var GOND_T = {
    kies: { nl: "kies een zin", en: "choose a sentence", de: "wähl einen Satz", fr: "choisis une phrase", es: "elige una frase" },
    vraag: { nl: "Vraag", en: "Question", de: "Frage", fr: "Question", es: "Pregunta" },
    over: { nl: "Over jou", en: "About you", de: "Über dich", fr: "Sur toi", es: "Sobre ti" },
    door: { nl: "Doorvragen", en: "Follow-up", de: "Nachfragen", fr: "Relancer", es: "Seguir preguntando" },
    verder: { nl: "Praat verder", en: "Keep talking", de: "Sprich weiter", fr: "Continue", es: "Sigue hablando" },
    strook: { nl: "Gespreksonderwerpen", en: "Conversation topics", de: "Gesprächsthemen", fr: "Sujets de conversation", es: "Temas de conversación" },
    dicht: { nl: "Sluiten", en: "Close", de: "Schließen", fr: "Fermer", es: "Cerrar" }
  };
  function gondDoel() { return typeof DOELTAAL !== "undefined" && DOELTAAL.code ? DOELTAAL.code : "es"; }
  function gondO(id) { var r = null; GESPREK_ONDERWERPEN.O.forEach(function (o) { if (o.id === id) r = o; }); return r; }
  function gondBeurten() { return S.convo.length; }
  function gondState() {
    var st = S.gOnd;
    // nieuw gesprek (gewist): opnieuw beginnen
    if (!st || gondBeurten() < st.n) st = S.gOnd = { id: null, open: null, gedaan: {}, wacht: null, n: 0 };
    return st;
  }
  function gondPartner() { return S.convo.filter(function (t) { return !t.me; }).map(function (t) { return t.es; }); }
  // u-vorm als de ander die gebruikt (usted, Sie, vous, u); anders de informele vorm
  function gondVorm() {
    var d = gondDoel(), F = GESPREK_ONDERWERPEN.FORMEEL[d], I = GESPREK_ONDERWERPEN.INFORMEEL[d], z = gondPartner();
    if (S.gOndNu) z = z.concat([S.gOndNu]);   // de beurt die nu binnenkomt (staat nog niet in het gesprek)
    for (var i = z.length - 1; i >= 0; i--) { if (F && F.test(z[i])) return "u"; if (I && I.test(z[i])) return "t"; }
    return "t";
  }
  function gondZin(p, soort, id) { var v = p[gondVorm()]; return { label: L(GOND_T[soort] || GOND_T.door), es: v[gondDoel()], m: v, gond: { id: id, soort: soort, key: p.t.es } }; }
  function gondSamen(a, b) {
    var r = { t: {}, u: {} };
    ["t", "u"].forEach(function (f) { ["es", "nl", "en", "de", "fr"].forEach(function (l) { r[f][l] = a[f][l] + " " + b[f][l]; }); });
    return r;
  }
  function gondVolgende(o, k) { var st = gondState(), x = o[k]; for (var i = 0; i < x.length; i++) if (!st.gedaan[x[i].t.es]) return x[i]; return null; }
  function gondOpties(id) {
    var o = gondO(id), r = [];
    var v = gondVolgende(o, "vragen"), ov = gondVolgende(o, "over"), d = gondVolgende(o, "door");
    if (v) r.push(gondZin(v, "vraag", id));
    if (ov) r.push(gondZin(ov, "over", id));
    if (d) r.push(gondZin(d, "door", id));
    if (r.length < 3) o.vragen.concat(o.door).forEach(function (p) { if (r.length < 3 && !r.some(function (x) { return x.gond.key === p.t.es; })) r.push(gondZin(p, "vraag", id)); });
    return r;
  }
  function gondGezegd(g) {
    var st = gondState();
    String(g.key).split(" || ").forEach(function (k) { st.gedaan[k] = 1; });
    st.id = g.id; st.open = null; st.wacht = (g.soort === "vraag" || g.soort === "door") ? g.id : null; st.n = gondBeurten();
  }
  // Na het antwoord van de ander: reactie + volgende vraag, iets over jezelf, een doorvraag
  function gondVervolg(text) {
    var st = gondState(); if (!st.wacht) return [];
    var o = gondO(st.wacht), d = gondDoel(), R = GESPREK_ONDERWERPEN.R; st.wacht = null;
    if (o.afscheid) return [];
    var nee = GESPREK_ONDERWERPEN.NEE[d] && GESPREK_ONDERWERPEN.NEE[d].test(text);
    var reactie = nee ? R.neutraal[0] : R.goed[Object.keys(st.gedaan).length % 2];
    var uit = [], v = gondVolgende(o, "vragen"), ov = gondVolgende(o, "over"), dv = gondVolgende(o, "door");
    if (v) { var z = gondZin(gondSamen(reactie, v), "vraag", o.id); z.gond.key = v.t.es; uit.push(z); }
    else uit.push(gondZin(reactie, "door", o.id));
    if (ov) uit.push(gondZin(ov, "over", o.id));
    if (dv) uit.push(gondZin(dv, "door", o.id));
    return uit;
  }
  // Een afscheidszin uit een voorstel halen (in elke taal van het voorstel)
  function gondZonder(s, l) {
    var A = GESPREK_ONDERWERPEN.AFSCHEID[l]; if (!A || !s) return s;
    return (String(s).match(/[^.!?]+[.!?]*/g) || []).filter(function (x) { return !A.test(x); }).join(" ").replace(/\s+/g, " ").trim();
  }
  // Na elke beurt van de ander: eerst doorpraten over het onderwerp, geen afscheid te vroeg, altijd een vraag erbij
  function gondNaBeurt(text, opts) {
    S.gOndNu = text;
    try {
      var st = gondState(), d = gondDoel(), A = GESPREK_ONDERWERPEN.AFSCHEID[d], R = GESPREK_ONDERWERPEN.R;
      var vervolg = gondVervolg(text);
      var ander = A && A.test(text), afs = st.id && gondO(st.id) && gondO(st.id).afscheid;
      if (A && !ander && !afs && S.convo.length < 12) {
        opts = opts.map(function (o) {
          if (o.wk || !A.test(o.es)) return o;
          var es2 = gondZonder(o.es, d); if (!es2) return null;
          var hoe = R.hoe[gondVorm()], m2 = null;
          if (o.m) { m2 = {}; Object.keys(o.m).forEach(function (k) { m2[k] = (gondZonder(o.m[k], k) + " " + (hoe[k] || "")).trim(); }); }
          return { label: o.label, es: es2 + " " + hoe[d], m: m2, sit: o.sit };
        }).filter(Boolean);
      }
      opts = vervolg.concat(opts.filter(function (o) { return !vervolg.some(function (v) { return v.es === o.es; }); }));
      if (st.id && vervolg.length && !ander && S.convo.length < 12 && (opts.length < 2 || !opts.some(function (o) { return /[?¿]/.test(o.es); }))) {
        var o2 = gondO(st.id && !afs ? st.id : "hier"), v2 = gondVolgende(o2, "vragen") || gondVolgende(o2, "door");
        if (v2) opts.push(gondZin(v2, "vraag", o2.id));
      }
    } catch (e) {}
    S.gOndNu = null;
    return opts;
  }
  function gondKies(o) {
    if (gOpen(o)) { if (o.gond) gondGezegd(o.gond); return; }
    gZeg(null, o); S.gOndOpen = false; render();
  }
  function gondStrook() {
    var st = gondState(), s = el("div", "gond-strook");
    s.setAttribute("role", "group"); s.setAttribute("aria-label", L(GOND_T.strook));
    GESPREK_ONDERWERPEN.O.forEach(function (o) {
      var b = el("button", "gond-knop" + (st.open === o.id ? " open" : (st.id === o.id ? " actief" : "")));
      b.type = "button"; b.setAttribute("data-gond", o.id);
      b.setAttribute("aria-pressed", st.open === o.id ? "true" : "false");
      b.appendChild(el("span", "gond-ico", o.ico)); b.appendChild(el("span", "gond-naam", L(o.naam)));
      b.addEventListener("click", function () { st.open = st.open === o.id ? null : o.id; render(); var p = document.querySelector(".gond-paneel"); if (p && p.scrollIntoView) p.scrollIntoView({ block: "nearest" }); });
      s.appendChild(b);
    });
    return s;
  }
  function gondPaneel() {
    var st = gondState(), opts = null, kop = "";
    if (st.open) { var o = gondO(st.open); opts = gondOpties(o.id); kop = o.ico + " " + L(o.naam) + " · " + L(GOND_T.kies); }
    if (!opts || !opts.length) return null;
    var p = el("div", "chat-snel gond-paneel");
    var k = el("div", "gond-kop"); k.appendChild(el("div", "sec-title", kop));
    if (st.open) k.appendChild(btn("✕", "small gond-dicht", function () { st.open = null; render(); })).setAttribute("aria-label", L(GOND_T.dicht));
    p.appendChild(k);
    var rij = el("div", "gond-rij");
    opts.forEach(function (o) {
      var c = el("button", "snel gond-zin"); c.type = "button";
      c.appendChild(el("span", "gond-soort", o.label || ""));
      c.appendChild(el("span", "snel-es", o.es));
      var tr = o.m ? L(o.m) : ""; if (tr) c.appendChild(el("span", "snel-tr", tr));
      c.onclick = function () { gondKies(o); };
      rij.appendChild(c);
    });
    p.appendChild(rij);
    return p;
  }
  // Vandaag: wat je vandaag doet, op één pagina
  function vandaagTegels() {
    var g = el("div", "tegels");
    [["🃏", m("Kaarten", "Cards", "Karten", "Cartes"), function () { S.lMode = "kaarten"; go("leren"); }],
     ["❓", m("Quiz", "Quiz", "Quiz", "Quiz"), function () { S.lMode = "quiz"; go("leren"); }],
     ["🎭", m("Situaties oefenen", "Practise situations", "Situationen üben", "S'entraîner aux situations"), function () { S.onTab = "oefenen"; S.onVan = "vandaag"; go("onderwerpen"); }],
     ["🔊", m("Uitspraak", "Pronunciation", "Aussprache", "Prononciation"), function () { go("uitspraak"); }],
     ["🙋", m("Over jezelf", "About you", "Über dich", "À propos de toi"), function () { S.ex = null; S.ov = null; S.opv = null; S.oj = { z: {} }; go("leerpad"); window.scrollTo(0, 0); }],
     ["📈", m("Mijn voortgang", "My progress", "Mein Fortschritt", "Mes progrès"), vhOpen]
    ].forEach(function (t) { var b = btn(t[0] + " " + L(t[1]), "tegel", t[2]); g.appendChild(b); });
    return g;
  }
  function vandaagVerder() {
    var vg = lpVolgende(); if (!vg) return null;
    var k = el("div", "card lp-verder");
    k.appendChild(el("div", "sec-title", "▶ " + L(m("Verder met leren", "Continue learning", "Weiterlernen", "Continuer à apprendre"))));
    k.appendChild(el("div", "", L(OEFEN.scene(vg.id).naam) + " · " + vg.st.icoon + " " + L(vg.st.naam) + " · ± " + lpMin(vg.st) + " min"));
    k.appendChild(el("div", "oef-niv", oefNivTekst(vg.v, OEFEN.aantal(vg.id))));
    k.appendChild(btn(L(m("Verder", "Go on", "Weiter", "Continuer")) + " →", "primary small lp-verder-knop", function () { lpStart(vg.id, vg.st, vg.v); }));
    return k;
  }
  // Naslag: zoeken in de hele app en de vaste onderdelen als tegels
  function nsNorm(t) { return String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
  var NS_INDEX = null;
  function nsIndex() {
    if (NS_INDEX && NS_INDEX.lang === lang) return NS_INDEX.l;
    var l = [];
    Object.keys(PHRASES).forEach(function (cat) { PHRASES[cat].forEach(function (it) { l.push({ soort: "zin", es: it.es, tr: L(it.m), cat: cat }); }); });
    if (sitOk()) SITUATIES.forEach(function (st, i) {
      l.push({ soort: "sit", titel: sitNr(st) + ". " + sitTitel(st), i: i, tekst: st.r.map(function (r) { return sitDoelTx(r) + " " + sitEigenTx(r); }).join(" ") });
    });
    RULES.forEach(function (r, i) { l.push({ soort: "regel", titel: L(r.titel), i: i, tekst: L(r.uitleg) }); });
    OEFEN.SCENES.forEach(function (sc) { l.push({ soort: "onderwerp", titel: L(sc.naam), id: sc.id, tekst: "" }); });
    l.forEach(function (x) { x.zoek = nsNorm([x.es, x.tr, x.titel, x.tekst, x.cat].join(" ")); });
    NS_INDEX = { lang: lang, l: l };
    return l;
  }
  function nsZoek(q) {
    q = nsNorm(q).trim(); if (q.length < 2) return [];
    var w = q.split(/\s+/);
    var eigen = [];
    mijnZinnen().forEach(function (z) { eigen.push({ soort: "mijn", titel: z.es, tekst: (z.eigen || "") + " " + (z.notitie || "") }); });
    notLijst().forEach(function (x) { eigen.push({ soort: "mijn", titel: x.w, tekst: (x.v || "") + " " + (x.n || "") }); });
    eigen.forEach(function (x) { x.zoek = nsNorm(x.titel + " " + x.tekst); });
    return eigen.concat(nsIndex()).filter(function (x) { return w.every(function (y) { return x.zoek.indexOf(y) >= 0; }); });
  }
  function nsResultaten(q, box) {
    box.innerHTML = "";
    var r = nsZoek(q); if (q.trim().length < 2) return;
    if (!r.length) { box.appendChild(el("div", "note", L(m("Niets gevonden. Probeer een ander woord, in het Spaans of in je eigen taal.", "Nothing found. Try another word, in Spanish or in your own language.", "Nichts gefunden. Versuch ein anderes Wort, auf Spanisch oder in deiner Sprache.", "Rien trouvé. Essaie un autre mot, en espagnol ou dans ta langue.")))); return; }
    var groepen = [["mijn", "⭐", m("Mijn woorden en zinnen", "My words and sentences", "Meine Wörter und Sätze", "Mes mots et phrases")], ["onderwerp", "🎓", m("Leren", "Learn", "Lernen", "Apprendre")], ["zin", "💬", m("Zinnen", "Phrases", "Sätze", "Phrases")], ["sit", "🎭", m("Situaties", "Situations", "Situationen", "Situations")], ["regel", "📘", m("Regels", "Rules", "Regeln", "Règles")]];
    groepen.forEach(function (gr) {
      var deel = r.filter(function (x) { return x.soort === gr[0]; }); if (!deel.length) return;
      box.appendChild(el("div", "ns-kop", gr[1] + " " + L(gr[2]) + " (" + deel.length + ")"));
      deel.slice(0, 8).forEach(function (x) {
        if (x.soort === "zin") {
          var c = el("div", "card ns-zin"), line = el("div", "line-row"), tx = el("div", "txt");
          tx.appendChild(el("div", "es", x.es)); tx.appendChild(el("div", "nl", x.tr));
          line.appendChild(tx); line.appendChild(speakBtn(x.es)); line.appendChild(sterKnop(x.es, x.tr));
          c.appendChild(line); vlagOp(c, [[x.es, x.tr]], "zinnen"); box.appendChild(c);
          return;
        }
        var b = el("button", "card ns-hit"); b.type = "button"; b.setAttribute("data-soort", x.soort);
        b.appendChild(el("div", "sec-title", x.titel));
        b.addEventListener("click", function () {
          if (x.soort === "sit") { S.zFilter = "situatie"; S.zinVast = false; S.sitSel = x.i; go("zinnen"); }
          else if (x.soort === "regel") naarRegel(x.i);
          else if (x.soort === "mijn") go("mijnzinnen");
          else { S.lpOpen = x.id; S.lp = x.id; go("leerpad"); }
        });
        box.appendChild(b);
      });
    });
  }
  function viewNaslag() {
    var w = el("div", "naslag");
    w.appendChild(el("h2", "", "📖 " + L(m("Naslag", "Look up", "Nachschlagen", "Référence"))));
    var inp = el("input", "ns-zoek"); inp.type = "search";
    inp.placeholder = "🔎 " + L(m("Zoek een zin of situatie", "Search a phrase or situation", "Satz oder Situation suchen", "Cherche phrase ou situation"));
    inp.value = S.nsQ || "";
    var box = el("div", "ns-res");
    inp.addEventListener("input", function () { S.nsQ = inp.value; nsResultaten(inp.value, box); });
    w.appendChild(inp); w.appendChild(box);
    if (S.nsQ) nsResultaten(S.nsQ, box);
    var g = el("div", "tegels");
    [["📘", m("Regels en grammatica", "Rules and grammar", "Regeln und Grammatik", "Règles et grammaire"), function () { S.regelFocus = null; go("regels"); }], ["🧩", "Zin bouwen", function () { go("bouwen"); }],
     ["❓", m("Gespreksvragen", "Conversation questions", "Gesprächsfragen", "Questions de conversation"), function () { S.onTab = "vragen"; go("onderwerpen"); }],
     ["⭐", m("Mijn woorden en zinnen", "My words and sentences", "Meine Wörter und Sätze", "Mes mots et phrases"), function () { go("mijnzinnen"); }]
    ].forEach(function (t) { g.appendChild(btn(t[0] + " " + (typeof t[1] === "string" ? T(t[1]) : L(t[1])), "tegel", t[2])); });
    w.appendChild(g);
    return w;
  }
  // ---------- Onderwerpen ----------
  // Drie tabbladen: gespreksvragen (de vaste vragen), situaties en oefenen (uit het situatieboek)
  function viewOnderwerpen() {
    if (!sitOk()) return viewVragen();
    var tab = ["vragen", "situaties", "oefenen"].indexOf(S.onTab) >= 0 ? S.onTab : "vragen";
    if (tab === "situaties" || (tab === "oefenen" && S.onVan !== "vandaag")) tab = "vragen";
    var w = el("div");
    if (tab === "vragen") w.appendChild(el("h2", "", "❓ " + L(m("Gespreksvragen", "Conversation questions", "Gesprächsfragen", "Questions de conversation"))));
    w.appendChild(tab === "situaties" ? viewSituaties() : tab === "oefenen" ? viewOefenen() : viewVragen());
    return w;
  }
  function viewVragen() {
    var w = el("div");
    w.appendChild(el("div", "note", T("Stel zo'n vraag als het gesprek stilvalt. Lees hem hardop en luister na.")));
    TOPICS.forEach(function (it) { var c = phraseCard(it, null); if (c) w.appendChild(c); });
    return w;
  }

  // ---------- Situatieboek op de pagina's Onderwerpen en Zin bouwen ----------
  function sitOk() { return typeof SITUATIES !== "undefined" && SITUATIES.length > 0; }
  var SIT_KOL = { de: 1, nl: 2, en: 3, fr: 4, es: 5 };
  function sitTitel(s) { return ((s.tt && (s.tt[lang] || s.tt.nl)) || s.t) + (s.sub ? ": " + (s.sub[lang] || s.sub.nl) : ""); }
  // Zichtbaar nummer: het situatieboek houdt zijn eigen nummers; de taalgids (n >= 1000) telt door per onderwerp:
  // 37, 37.1, 37.2, 38, 38.1 ...
  var SIT_NR = null;
  function sitNr(s) {
    if (!SIT_NR) {
      SIT_NR = {}; var max = 0, hoofd = {}, sub = {};
      SITUATIES.forEach(function (x) { if (x.n < 1000 && x.n > max) max = x.n; });
      SITUATIES.forEach(function (x) {
        if (x.n < 1000) return;
        var k = x.t || x.n;
        if (!(k in hoofd)) { hoofd[k] = ++max; sub[k] = 0; SIT_NR[x.n] = String(hoofd[k]); }
        else SIT_NR[x.n] = hoofd[k] + "." + (++sub[k]);
      });
    }
    return SIT_NR[s.n] || String(s.n);
  }
  function sitDoelTx(r) { return r[SIT_KOL[sitDoel()]]; }
  function sitEigenTx(r) { return r[SIT_KOL[lang]] || r[SIT_KOL.nl]; }
  function sitHuidig() { var i = S.sitSel || 0; if (i < 0 || i >= SITUATIES.length) i = 0; S.sitSel = i; return SITUATIES[i]; }
  // Tabbladen bovenaan een pagina (zelfde opbouw als Chat / Tolkmodus op Gesprek)
  function subSeg(items, cur, onPick) {
    var seg = el("div", "sub-seg");
    seg.setAttribute("role", "tablist");
    items.forEach(function (x) {
      var on = cur === x[0];
      var b = btn(x[1], "sub-tab" + (on ? " active" : ""), function () { onPick(x[0]); render(); });
      b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", on ? "true" : "false");
      seg.appendChild(b);
    });
    return seg;
  }
  // Thema's voor de keuzelijst: nummers uit het situatieboek en onderwerpen uit de taalgids (t). Wat nergens staat, komt bij de laatste.
  var SIT_THEMA = [
    { naam: m("🚆 Onderweg", "🚆 Getting around", "🚆 Unterwegs", "🚆 En route"), n: [3, 4, 5, 6, 28, 29], t: ["De weg vragen en ov"] },
    { naam: m("🍽️ Eten en drinken", "🍽️ Food and drink", "🍽️ Essen und Trinken", "🍽️ Manger et boire"), n: [7, 8, 26], t: ["Restaurant en terras"] },
    { naam: m("🛏️ Slapen en wonen", "🛏️ Hotel and home", "🛏️ Hotel und Wohnen", "🛏️ Hôtel et logement"), n: [12, 13, 23], t: ["Woonsituatie en zoeken", "De buurt en plekken"] },
    { naam: m("🛒 Winkelen en betalen", "🛒 Shopping and paying", "🛒 Einkaufen und Bezahlen", "🛒 Achats et paiement"), n: [9, 10, 11, 30, 34], t: ["Supermarkt en markt", "Kledingwinkel en pasvorm"] },
    { naam: m("🩺 Gezondheid en hulp", "🩺 Health and help", "🩺 Gesundheit und Hilfe", "🩺 Santé et aide"), n: [14, 15, 19, 20, 27, 32], t: ["Dokter en klachten", "Vermoeidheid en hulp"] },
    { naam: m("🏛️ Dingen regelen", "🏛️ Getting things done", "🏛️ Dinge regeln", "🏛️ Démarches"), n: [16, 17, 18, 21], t: ["Gemeente en bank", "Inschrijving en taalcursus"] },
    { naam: m("💼 Werk en school", "💼 Work and school", "💼 Arbeit und Schule", "💼 Travail et école"), n: [22, 33, 36], t: ["Beroep en werkplek", "Sollicitatiegesprek"] },
    { naam: m("👋 Mensen en praatjes", "👋 People and small talk", "👋 Leute und Smalltalk", "👋 Rencontres et bavardage"), n: [1, 2, 24, 25, 31, 35], t: ["Begroeten en hoe gaat het", "Jezelf voorstellen", "Gezin en thuisfront", "Interesses en sport", "Taal checken en oefenen"] }
  ];
  function sitThema(s) {
    var t = String(s.t).replace(/^Taalgids: /, "");
    for (var i = 0; i < SIT_THEMA.length; i++) if (s.n < 1000 ? SIT_THEMA[i].n.indexOf(s.n) >= 0 : SIT_THEMA[i].t.indexOf(t) >= 0) return i;
    return SIT_THEMA.length - 1;
  }
  // Situatie kiezen: vorige, lijst, volgende
  function sitKiezer() {
    var w = el("div", "sit-kies");
    var i = S.sitSel || 0, n = SITUATIES.length;
    function kies(k) { S.sitSel = (k + n) % n; S.wwVerb = null; S.oef = null; render(); }
    var vorige = btn("◀", "small sit-pijl", function () { kies(i - 1); });
    vorige.setAttribute("aria-label", T("Vorige situatie"));
    var sel = document.createElement("select");
    sel.className = "sit-select";
    sel.setAttribute("aria-label", T("Situatie"));
    var groepen = SIT_THEMA.map(function (g) { var og = document.createElement("optgroup"); og.label = L(g.naam); return og; });
    SITUATIES.forEach(function (s, k) {
      var o = document.createElement("option");
      o.value = String(k); o.textContent = sitNr(s) + ". " + sitTitel(s);
      if (k === i) o.selected = true;
      groepen[sitThema(s)].appendChild(o);
    });
    groepen.forEach(function (og) { if (og.childNodes.length) sel.appendChild(og); });
    sel.onchange = function () { kies(+sel.value); };
    var volgende = btn("▶", "small sit-pijl", function () { kies(i + 1); });
    volgende.setAttribute("aria-label", T("Volgende situatie"));
    w.appendChild(vorige); w.appendChild(sel); w.appendChild(volgende);
    return w;
  }
  // Eén zin uit het boek: tekst in de doeltaal, vertaling, luisterknop
  function sitZin(r, cls, wie, ster) {
    var c = el("div", "sit-b " + cls);
    if (wie) c.appendChild(el("div", "sit-wie", wie));
    var line = el("div", "line-row");
    var tx = el("div", "txt");
    tx.appendChild(el("div", "es", sitDoelTx(r)));
    tx.appendChild(el("div", "nl", sitEigenTx(r)));
    line.appendChild(tx);
    line.appendChild(speakBtn(sitDoelTx(r)));
    if (ster) line.appendChild(sterKnop(sitDoelTx(r), sitEigenTx(r)));
    c.appendChild(line);
    vlagOp(c, [[sitDoelTx(r), sitEigenTx(r)]], "situatie");
    return c;
  }

  // Onderwerpen > Situaties: het hele gesprek uit het boek
  function viewSituaties() {
    var w = el("div");
    w.appendChild(el("div", "note", T("Kies een situatie. Lees het gesprek en luister naar elke zin.")));
    w.appendChild(sitKiezer());
    var s = sitHuidig();
    w.appendChild(el("h2", "", sitNr(s) + ". " + sitTitel(s)));
    var lijst = el("div", "sit-gesprek");
    s.r.forEach(function (r, i) {
      var b = sitZin(r, r[0] === "j" ? "me" : "partner", r[0] === "j" ? T("Jij") : T("De ander"), true);
      // Andere manieren om hetzelfde te zeggen (uit het boek), klein onder het bericht
      ((s.v && s.v[String(i)]) || []).forEach(function (v) {
        var vr = [r[0]].concat(v);
        var line = el("div", "line-row sit-of");
        var tx = el("div", "txt");
        tx.appendChild(el("div", "es", T("Of:") + " " + sitDoelTx(vr)));
        tx.appendChild(el("div", "nl", sitEigenTx(vr)));
        line.appendChild(tx);
        line.appendChild(speakBtn(sitDoelTx(vr)));
        b.appendChild(line);
        if (b._vlagRegels) b._vlagRegels.push([sitDoelTx(vr), sitEigenTx(vr)]);   // het vlaggetje meldt ook deze zin
      });
      var vb = b.querySelector(".vlag"); if (vb && b._vlagRegels && vlagGemeld(b._vlagRegels)) vb.classList.add("gemeld");
      lijst.appendChild(b);
    });
    w.appendChild(lijst);
    return w;
  }

  // Onderwerpen > Oefenen: wat zeg jij terug? (antwoord uit het boek, twee andere zinnen van jou uit dezelfde situatie)
  function sitVragen(s) {
    var out = [];
    s.r.forEach(function (r, i) { if (r[0] === "a" && s.r[i + 1] && s.r[i + 1][0] === "j") out.push(i); });
    return out;
  }
  function sitNieuweOef(k) {
    var s = sitHuidig(), vr = sitVragen(s);
    if (!vr.length) return null;
    k = ((k || 0) % vr.length + vr.length) % vr.length;
    var ai = vr[k], goed = s.r[ai + 1];
    var gezien = {}; gezien[SIT.sleutel(sitDoelTx(goed))] = 1;
    var andere = s.r.filter(function (r, j) {
      if (r[0] !== "j" || j === ai + 1) return false;
      var kk = SIT.sleutel(sitDoelTx(r));
      if (gezien[kk]) return false;
      gezien[kk] = 1; return true;
    });
    // Vaste maar wisselende keuze (geen toeval, zodat het per vraag hetzelfde blijft)
    var fout = [];
    for (var t = 0; t < andere.length && fout.length < 2; t++) fout.push(andere[(k * 3 + t * 5) % andere.length]);
    fout = fout.filter(function (x, idx) { return fout.indexOf(x) === idx; });
    var opts = [{ r: goed, goed: true }].concat(fout.map(function (r) { return { r: r, goed: false }; }));
    var rot = k % opts.length;
    opts = opts.slice(rot).concat(opts.slice(0, rot));
    return { s: S.sitSel, k: k, n: vr.length, ai: ai, opts: opts, gekozen: null };
  }
  function viewOefenen() {
    var w = el("div");
    w.appendChild(el("div", "note", T("De ander zegt iets. Wat zeg jij terug? Kies het beste antwoord.")));
    w.appendChild(sitKiezer());
    if (!S.oef || S.oef.s !== S.sitSel) S.oef = sitNieuweOef(0);
    var o = S.oef;
    if (!o) return w;
    var s = sitHuidig();
    w.appendChild(el("div", "stat", T("Vraag") + " " + (o.k + 1) + " / " + o.n));
    w.appendChild(sitZin(s.r[o.ai], "partner", T("De ander")));
    var list = el("div", "quiz-list");
    o.opts.forEach(function (x, idx) {
      var cls = o.gekozen === null ? "" : (x.goed ? "primary" : (idx === o.gekozen ? "sit-fout" : ""));
      var b = btn(sitDoelTx(x.r), cls, function () {
        if (o.gekozen !== null) return;
        o.gekozen = idx; mascotte(!!o.opts[idx].goed); speak(sitDoelTx(x.r)); render();
      });
      b.disabled = o.gekozen !== null;
      list.appendChild(b);
    });
    w.appendChild(list);
    if (o.gekozen !== null) {
      var goed = o.opts[o.gekozen].goed;
      var fb = el("div", "card");
      fb.appendChild(el("div", goed ? "ok" : "bad", goed ? T("Goed! Zo gaat het gesprek verder.") : T("Niet helemaal. Het goede antwoord staat hieronder.")));
      o.opts.forEach(function (x) { if (x.goed) fb.appendChild(sitZin(x.r, "me", T("Jij"))); });
      w.appendChild(fb);
      w.appendChild(btn(T("Volgende vraag →"), "primary", function () { S.oef = sitNieuweOef(o.k + 1); render(); }));
    }
    return w;
  }

  // Zin bouwen > Werkwoorden: werkwoorden per situatie met de zinnen uit het gesprek
  function sitWerkwoorden(si) {
    var d = sitDoel(), uit = [], per = {};
    ((typeof SIT_WW !== "undefined" && SIT_WW[si]) || []).forEach(function (v) {
      var rs = v.r[d] || [];
      if (!rs.length) return;
      var k = v.inf[d];
      if (per[k]) { rs.forEach(function (x) { if (per[k].r.indexOf(x) < 0) per[k].r.push(x); }); per[k].r.sort(function (a, b) { return a - b; }); return; }
      per[k] = { id: v.id, doel: k, eigen: v.inf[lang] || v.inf.nl, r: rs.slice() };
      uit.push(per[k]);
    });
    return uit;
  }
  function viewWerkwoorden() {
    var w = el("div");
    w.appendChild(el("div", "note", T("Werkwoorden uit het gesprek van deze situatie. Tik op een werkwoord voor de zinnen waarin het staat.")));
    w.appendChild(sitKiezer());
    var s = sitHuidig(), ww = sitWerkwoorden(S.sitSel);
    if (!ww.length) return w;
    if (!ww.some(function (v) { return v.doel === S.wwVerb; })) S.wwVerb = ww[0].doel;
    var chips = el("div", "chips ww-chips");
    var cur = null;
    ww.forEach(function (v) {
      if (v.doel === S.wwVerb) cur = v;
      chips.appendChild(btn(v.doel + " (" + v.eigen + ")", v.doel === S.wwVerb ? "primary small" : "small", function () { S.wwVerb = v.doel; render(); }));
    });
    w.appendChild(chips);
    var kop = el("div", "card big");
    var line = el("div", "line-row");
    var tx = el("div", "txt");
    tx.appendChild(el("div", "big-es", cur.doel));
    tx.appendChild(el("div", "nl", cur.eigen));
    line.appendChild(tx);
    line.appendChild(speakBtn(cur.doel.split(" / ")[0]));
    kop.appendChild(line);
    w.appendChild(kop);
    w.appendChild(el("h2", "", T("Zo zeg je het in deze situatie")));
    cur.r.forEach(function (i) { var r = s.r[i]; w.appendChild(sitZin(r, r[0] === "j" ? "me" : "partner", r[0] === "j" ? T("Jij") : T("De ander"), true)); });
    return w;
  }

  // ---------- Vastlopen (ronde 19): eerst kiezen wat er aan de hand is, dan passende zinnen (js/vast.js) ----------
  var VAST_NAAM = { begrijp: m("Ik begrijp het niet", "I don't understand", "Ich verstehe es nicht", "Je ne comprends pas"), woord: m("Ik weet het woord niet", "I can't find the word", "Mir fehlt das Wort", "Il me manque un mot"), tijd: m("Ik heb even tijd nodig", "I need a moment", "Ich brauche kurz Zeit", "J'ai besoin d'un instant"), fout: m("Zo bedoel ik het niet", "That's not what I mean", "So meine ich das nicht", "Ce n'est pas ça"), gevoel: m("Het wordt me te veel", "It's too much for me", "Es wird mir zu viel", "C'est trop pour moi"), stop: m("Pauze, hulp of stoppen", "Break, help or stop", "Pause, Hilfe oder Schluss", "Pause, aide ou arrêt") };
  function viewVastlopen() {
    var w = el("div", "vast"), d = opdDoel(), g = VAST.filter(function (x) { return x.id === S.vastGroep; })[0] || VAST[0], u = store.get("vastU", true) !== false;
    w.appendChild(el("div", "note", L(m("Wat is er aan de hand?", "What's going on?", "Was ist los?", "Que se passe-t-il ?"))));
    var r = el("div", "vast-keus"); r.setAttribute("role", "group");
    VAST.forEach(function (x) {
      var b = btn("", "vast-tegel" + (x === g ? " active" : ""), function () { S.vastGroep = x.id; render(); });
      b.appendChild(el("span", "vast-i", x.i)); b.appendChild(el("span", "", L(VAST_NAAM[x.id]))); b.setAttribute("data-vast", x.id); b.setAttribute("aria-pressed", x === g ? "true" : "false"); r.appendChild(b);
    });
    w.appendChild(r);
    if (g.id === "gevoel") w.appendChild(el("div", "card vast-adem", L(m("Adem rustig in en uit. Je hoeft niet meteen te antwoorden.", "Breathe in and out calmly. You don't have to answer right away.", "Atme ruhig ein und aus. Du musst nicht sofort antworten.", "Respire calmement. Tu n'as pas besoin de répondre tout de suite."))));
    if (VASTLOPEN.heeftU(g, d)) {
      var s = subSeg([["je", L(m("Bekende", "Someone you know", "Bekannte Person", "Quelqu'un que tu connais"))], ["u", L(m("Onbekende (beleefd)", "Stranger (polite)", "Fremde Person (höflich)", "Inconnu (poli)"))]], u ? "u" : "je", function (k) { store.set("vastU", k === "u"); });
      s.classList.add("vast-wie"); s.setAttribute("aria-label", L(m("Met wie praat je?", "Who are you talking to?", "Mit wem sprichst du?", "À qui parles-tu ?"))); w.appendChild(s);
    }
    var c = el("div", "wk-kaart me vast-kaart"), l = VASTLOPEN.zinnen(g, d, lang, u, L); c.appendChild(el("div", "sit-wie", g.i + " " + L(VAST_NAAM[g.id])));
    l.forEach(function (z) {
      var q = el("div", "wk-rij me"), t = el("button", "txt vast-zin"); t.type = "button";
      t.appendChild(el("span", "es", z[0])); t.appendChild(el("span", "nl", z[1])); t.onclick = function () { toonGroot(z[0], z[1]); };
      q.appendChild(t); q.appendChild(speakBtn(z[0])); q.appendChild(sterKnop(z[0], z[1])); c.appendChild(q);
    });
    vlagOp(c, l, "zinnen"); w.appendChild(c);
    w.appendChild(el("div", "note", L(m("Tik op een zin om hem groot te laten zien aan de ander.", "Tap a sentence to show it large to the other person.", "Tippe auf einen Satz, um ihn der anderen Person groß zu zeigen.", "Touche une phrase pour la montrer en grand à l'autre."))));
    if (g.id === "gevoel") w.appendChild(btn("🚨 " + L(m("Gevaar of medische hulp nodig? Ga naar Nood", "In danger or need medical help? Go to Emergency", "Gefahr oder medizinische Hilfe nötig? Zu Notfall", "Danger ou besoin d'un médecin ? Va à Urgence")), "small vast-nood", function () { go("nood"); window.scrollTo(0, 0); }));
    return w;
  }

  // ---------- Nood ----------
  // Noodzinnen (met een extra zin die het veiliger maakt), een toonstand met grote letters,
  // en de noodkaart met de nummers van het land. Een nummer bellen vraagt twee keer om bevestiging;
  // daarna volgt een pagina met de volgorde van het gesprek (alleen via die weg te zien).
  function noodDoel() { return (typeof DOELC !== "undefined" && DOELC) ? DOELC : "es"; }
  // Het land voor de pagina Nood: de reisbestemming (Vandaag > Op reis) als dat een ander land is, anders het land van de app
  function noodLandCode() {
    var d = noodDoel(), b = store.get("reisBestemming", "");
    return (b && b !== d && (NOOD.reisLanden[d] || []).indexOf(b) > 0) ? b : d;
  }
  function noodLD() { return NOOD.landVoor(noodLandCode(), noodDoel()); }
  function noodVrouw() { return store.get("eigenGeslacht", "m") === "f"; }
  function noodTekst(z, f) { var d = noodDoel(); return (f && noodVrouw() && f[d]) ? f[d] : z[d]; }
  function NU(k) { return L(NOOD.ui[k]); }
  function noodVul(s, map) { return String(s).replace(/\{(\w+)\}/g, function (_, k) { return map[k] !== undefined ? map[k] : ""; }); }
  function noodMode() { return S.noodMode === "toon" ? "toon" : "lijst"; }
  // Alle zinnen achter elkaar voor de toonstand: de zin en daarna de extra zin
  function noodDia() {
    var out = [];
    NOOD.zinnen.forEach(function (z) {
      out.push({ cat: z.cat, o: noodTekst(z.z, z.f), u: L(z.z), extra: false });
      out.push({ cat: z.cat, o: noodTekst(z.x, z.fx), u: L(z.x), extra: true });
    });
    return out;
  }
  function viewNood() {
    var w = el("div", "nood");
    if (S.noodBel) { w.appendChild(viewNoodBel()); return w; }
    // De enige uitgang van de Nood-stand: terug naar Info, en vandaar de rest van de app
    w.appendChild(btn("← " + NU("naarInfo"), "nood-uit", noodNaarInfo));
    // De spoednummers staan als eerste: in nood wil je niet hoeven zoeken
    var LS = noodLD(), sp = el("div", "card nood-kaart nood-boven"), sg = el("div", "nood-groep spoed");
    sg.appendChild(el("div", "sec-title", NU("spoed") + " · " + L(LS.naam || LS.kop)));
    if (noodLandCode() !== noodDoel()) sg.appendChild(el("p", "note nood-reisnoot", noodVul(NU("reisNoot"), { land: L(LS.naam) })));
    LS.spoed.forEach(function (n) { sg.appendChild(noodNummer(n, "spoed")); });
    sp.appendChild(sg); w.appendChild(sp);
    var seg = el("div", "gsp-seg");
    seg.setAttribute("role", "tablist");
    [["lijst", NU("zinnen")], ["toon", NU("toon")]].forEach(function (x) {
      var on = noodMode() === x[0];
      var b = btn(x[1], "gsp-tab" + (on ? " active" : ""), function () { S.noodMode = x[0]; render(); });
      b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", on ? "true" : "false");
      seg.appendChild(b);
    });
    w.appendChild(seg);
    // Snel naar de eigen gegevens (de overdrachtskaart uit Info), zonder eerst naar Info te hoeven
    w.appendChild(btn("🩺 " + NU("mijnGegevens"), "primary nood-mijn", function () { S.noodMijn = !S.noodMijn; render(); }));
    if (S.noodMijn) w.appendChild(noodMijnKaart());
    w.appendChild(el("div", "gsp-uitleg", noodMode() === "toon" ? NU("uitlegToon") : NU("uitlegLijst")));
    w.appendChild(noodMode() === "toon" ? noodToon() : noodLijst());
    w.appendChild(noodKaart());
    if (S.noodVraag) w.appendChild(noodVraagVenster());
    return w;
  }
  function noodNaarInfo() {
    var van = S.noodVan && S.noodVan !== "nood" ? S.noodVan : "zinnen";
    S.noodMijn = false;
    go("info");
    S.backTab = van; S.backY = 0;
  }
  function noodRegel(o, u, cls) {
    var line = el("div", "line-row" + (cls ? " " + cls : ""));
    var tx = el("div", "txt");
    tx.appendChild(el("div", "es", o));
    tx.appendChild(el("div", "nl", u));
    line.appendChild(tx);
    line.appendChild(speakBtn(o));
    return line;
  }
  function noodLijst() {
    var w = el("div", "nood-lijst");
    NOOD.cats.forEach(function (c) {
      w.appendChild(el("h2", "", L(c.n)));
      NOOD.zinnen.filter(function (z) { return z.cat === c.id; }).forEach(function (z) {
        var card = el("div", "card nood-zin");
        card.appendChild(noodRegel(noodTekst(z.z, z.f), L(z.z)));
        var ex = el("div", "nood-extra");
        ex.appendChild(el("div", "nood-extra-kop", "+ " + NU("zegErna")));
        ex.appendChild(noodRegel(noodTekst(z.x, z.fx), L(z.x)));
        card.appendChild(ex);
        w.appendChild(card);
      });
    });
    return w;
  }
  function noodToon() {
    var dia = noodDia();
    var i = Math.max(0, Math.min(dia.length - 1, S.noodIdx || 0));
    S.noodIdx = i;
    var w = el("div", "nood-toon");
    var chips = el("div", "chips");
    NOOD.cats.forEach(function (c) {
      var eerste = -1;
      dia.forEach(function (x, k) { if (eerste < 0 && x.cat === c.id) eerste = k; });
      chips.appendChild(btn(L(c.n), dia[i].cat === c.id ? "primary small" : "small", function () { S.noodIdx = eerste; render(); }));
    });
    w.appendChild(chips);
    var cur = dia[i];
    var big = el("div", "card big nood-groot");
    if (cur.extra) big.appendChild(el("div", "nood-extra-kop", "+ " + NU("zegErna")));
    big.appendChild(el("div", "big-es nood-groot-tekst", cur.o));
    big.appendChild(el("div", "nl", cur.u));
    w.appendChild(big);
    var row = el("div", "row");
    row.appendChild(btn("← " + NU("vorige"), "", function () { S.noodIdx = (i - 1 + dia.length) % dia.length; render(); }));
    row.appendChild(btn("🔊 " + NU("luister"), "primary", function () { speak(cur.o); }));
    row.appendChild(btn(NU("volgende") + " →", "", function () { S.noodIdx = (i + 1) % dia.length; render(); }));
    w.appendChild(row);
    w.appendChild(el("div", "leafnum", (i + 1) + " / " + dia.length));
    return w;
  }
  function noodKopieer(nr, b) {
    var klaar = function () { var oud = b.textContent; b.textContent = NU("gekopieerd"); setTimeout(function () { b.textContent = oud; }, 1500); };
    var terug = function () {
      try {
        var ta = document.createElement("textarea");
        ta.value = nr; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select(); document.execCommand("copy"); document.body.removeChild(ta); klaar();
      } catch (e) {}
    };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(nr).then(klaar, terug);
      else terug();
    } catch (e) { terug(); }
  }
  function noodVraag(n, soort) { S.noodVraag = { nr: n.nr, naam: n.naam, soort: soort, stap: 1 }; render(); }
  function noodNummer(n, soort) {
    var r = el("div", "nood-rij");
    var nb = btn(n.nr, "nood-nr" + (soort === "spoed" ? " spoed" : ""), function () { noodVraag(n, soort); });
    nb.setAttribute("aria-label", n.nr + " " + n.naam);
    r.appendChild(nb);
    var tx = el("div", "nood-info");
    tx.appendChild(el("div", "nood-naam", n.naam));
    if (n.d) tx.appendChild(el("div", "nl", L(n.d)));
    r.appendChild(tx);
    var kb = btn(NU("kopieer"), "small", function () { noodKopieer(n.nr, kb); });
    r.appendChild(kb);
    return r;
  }
  function noodKaart() {
    var LD = noodLD();
    var c = el("div", "card nood-kaart");
    c.appendChild(el("div", "sec-title", L(LD.kop)));
    c.appendChild(el("p", "note", NU("kaartUitleg")));
    [["algemeen", LD.algemeen], ["anoniem", LD.anoniem]].forEach(function (g) {
      var soort = g[0], lijst = g[1] || [];
      var sec = el("div", "nood-groep " + soort);
      // De naam van de groep is zelf een knop naar het eerste nummer (bij de publieke release: direct bellen)
      var kop = btn(NU(soort), "nood-groepknop " + soort, function () { if (lijst.length) noodVraag(lijst[0], soort); });
      if (!lijst.length) kop.disabled = true;
      sec.appendChild(kop);
      lijst.forEach(function (n) { sec.appendChild(noodNummer(n, soort)); });
      if (!lijst.length && LD[soort + "Noot"]) sec.appendChild(el("p", "note", L(LD[soort + "Noot"])));
      c.appendChild(sec);
    });
    // Onderaan: de lijn voor nare gedachten (zoals 113 in Nederland)
    var h = LD.hulp;
    if (h) {
      var hs = el("div", "nood-hulp");
      var nrs = h.nr + (h.alt ? " " + NU("of") + " " + h.alt : "");
      hs.appendChild(el("p", "", noodVul(NU("hulpRegel"), { naam: h.naam, nr: nrs })));
      var hr = el("div", "chips");
      [h.nr].concat(h.alt ? [h.alt] : []).forEach(function (nr) {
        hr.appendChild(btn(nr, "nood-nr", function () { noodVraag({ nr: nr, naam: h.naam }, "hulp"); }));
        var kb = btn(NU("kopieer"), "small", function () { noodKopieer(nr, kb); });
        hr.appendChild(kb);
      });
      hs.appendChild(hr);
      c.appendChild(hs);
    }
    return c;
  }
  // De overdrachtskaart op de pagina Nood; is er nog niets ingevuld, dan een knop naar het formulier bij Info
  function noodMijnKaart() {
    var c = noodOverdrachtKaart();
    c.id = "noodMijn";
    if (!NOOD.overdracht(noodG(), noodDoel(), lang, noodVrouw()).length) {
      c.appendChild(btn(NU("naarFormulier"), "primary", function () {
        noodNaarInfo();
        setTimeout(function () { var dd = document.getElementById("noodDetails"); if (dd) dd.open = true; var f = document.getElementById("noodForm"); if (f) f.scrollIntoView({ block: "start" }); }, 450);
      }));
    }
    c.appendChild(btn(NU("sluit"), "small", function () { S.noodMijn = false; render(); }));
    return c;
  }
  // Dubbele bevestiging voordat er (straks) gebeld wordt
  function noodVraagVenster() {
    var v = S.noodVraag;
    var ov = el("div", "nood-overlay");
    ov.setAttribute("role", "dialog");
    ov.setAttribute("aria-modal", "true");
    var box = el("div", "card nood-vraag");
    var tekst = v.stap === 1 ? noodVul(NU("vraag1"), { nr: v.nr, naam: v.naam }) : (v.soort === "spoed" ? NU("vraag2Spoed") : NU("vraag2"));
    box.appendChild(el("div", "nood-vraag-nr", v.nr));
    box.appendChild(el("p", "", tekst));
    var row = el("div", "row");
    row.appendChild(btn(v.stap === 1 ? NU("jaBellen") : NU("jaZeker"), "primary nood-ja", function () {
      if (v.stap === 1) { v.stap = 2; render(); return; }
      S.noodBel = { nr: v.nr, naam: v.naam, soort: v.soort };
      S.noodVraag = null;
      render();
      window.scrollTo(0, 0);
    }));
    row.appendChild(btn(NU("annuleer"), "", function () { S.noodVraag = null; render(); }));
    box.appendChild(row);
    ov.appendChild(box);
    ov.addEventListener("click", function (e) { if (e.target === ov) { S.noodVraag = null; render(); } });
    return ov;
  }
  // De pagina na de bevestiging: het nummer en de volgorde van het gesprek (Engels groot, de taal van het land eronder)
  function viewNoodBel() {
    var b = S.noodBel, d = noodDoel();
    var w = el("div", "nood-bel");
    w.appendChild(btn("← " + NU("terug"), "small", function () { S.noodBel = null; render(); }));
    var kop = el("div", "card nood-bel-kop");
    kop.appendChild(el("div", "nood-bel-nr", b.nr));
    kop.appendChild(el("div", "nood-naam", b.naam));
    if (NOOD.echtBellen) {
      var a = el("a", "btn primary nood-belnu", NU("belNu"));
      a.href = "tel:" + b.nr.replace(/[^\d+]/g, "");
      kop.appendChild(a);
    } else kop.appendChild(el("p", "note", noodVul(NU("testBellen"), { nr: b.nr })));
    w.appendChild(kop);
    var spoed = b.soort === "spoed";
    w.appendChild(el("h2", "", spoed ? NU("script") : NU("scriptAlgemeen")));
    var ol = el("ol", "nood-script");
    function stap(en, onder, spreek) {
      var li = el("li", "");
      li.appendChild(el("div", "nood-en", en));
      if (onder) {
        var r = el("div", "nood-onder-rij");
        r.appendChild(el("div", "nood-doel", onder));
        if (spreek) r.appendChild(speakBtn(spreek));
        li.appendChild(r);
      }
      ol.appendChild(li);
    }
    if (spoed && noodLandCode() !== d) {
      // Reisland: algemene stappen in de taal van het land (Engels: groot, met de eigen taal eronder)
      NOOD.scriptReis.forEach(function (s) { stap(s.en, d === "en" ? L(s) : s[d], s[d]); });
    } else if (spoed) {
      (NOOD.script[d] || []).forEach(function (s, i) {
        if (d === "en") stap(s[0], L(NOOD.scriptEnUi[i]), null);
        else stap(s[0], s[1], s[1]);
      });
    } else {
      NOOD.scriptAlgemeen.forEach(function (s) { stap(s.en, d === "en" ? L(s) : s[d], s[d]); });
      if (b.soort === "anoniem" || b.soort === "hulp") stap(NOOD.scriptAnoniem.en, d === "en" ? L(NOOD.scriptAnoniem) : NOOD.scriptAnoniem[d], null);
    }
    var sc = el("div", "card nood-script-kaart");
    sc.appendChild(ol);
    w.appendChild(sc);
    return w;
  }

  // ---------- Info: noodgegevens (formulier) en de overdrachtskaart ----------
  // Alles blijft op dit toestel (store). De overdrachtskaart zet de gegevens om in zinnen in de taal van het land.
  function noodG() { var g = store.get("noodGegevens", null); return g && typeof g === "object" ? g : {}; }
  function noodBewaar(g) { store.set("noodGegevens", g); noodVernieuwKaart(); }
  function noodVernieuwKaart() {
    var oud = document.getElementById("noodOverdracht");
    if (oud && oud.parentNode) oud.parentNode.replaceChild(noodOverdrachtKaart(), oud);
  }
  function noodFormKaart() {
    var g = noodG();
    var c = el("div", "card nood-form");
    c.id = "noodForm";
    c.appendChild(el("div", "sec-title", NU("formTitel")));
    c.appendChild(el("p", "note", NU("formUitleg")));
    function veld(label, node) { var f = el("label", "nood-veld"); f.appendChild(el("span", "nood-label", label)); f.appendChild(node); return f; }
    function tekst(key, label, type, ph) {
      var i = document.createElement("input");
      i.type = type || "text"; i.value = g[key] || ""; if (ph) i.placeholder = ph;
      i.autocomplete = "off";
      i.addEventListener("input", function () { g[key] = i.value; noodBewaar(g); });
      return veld(label, i);
    }
    function keuze(key, label, opties, opnieuw) {
      var s = document.createElement("select");
      opties.forEach(function (o) { var op = el("option", "", o[1]); op.value = o[0]; s.appendChild(op); });
      s.value = g[key] || opties[0][0];
      s.addEventListener("change", function () { g[key] = s.value; noodBewaar(g); if (opnieuw) noodVernieuwForm(); });
      return veld(label, s);
    }
    function vinkjes(key, items) {
      var box = el("div", "nood-vinkjes");
      var gekozen = Array.isArray(g[key]) ? g[key] : [];
      items.forEach(function (it) {
        var lb = el("label", "nood-vink");
        var cb = document.createElement("input");
        cb.type = "checkbox"; cb.checked = gekozen.indexOf(it.id) >= 0;
        cb.addEventListener("change", function () {
          var l = (Array.isArray(g[key]) ? g[key] : []).filter(function (x) { return x !== it.id; });
          if (cb.checked) l.push(it.id);
          g[key] = l; noodBewaar(g);
        });
        lb.appendChild(cb);
        lb.appendChild(document.createTextNode(" " + L(it.l)));
        box.appendChild(lb);
      });
      return box;
    }
    function vink(key, label) {
      var lb = el("label", "nood-vink");
      var cb = document.createElement("input");
      cb.type = "checkbox"; cb.checked = !!g[key];
      cb.addEventListener("change", function () { g[key] = cb.checked; noodBewaar(g); });
      lb.appendChild(cb); lb.appendChild(document.createTextNode(" " + label));
      return lb;
    }
    var JNO = [["", NU("keuze")], ["nee", NU("nee")], ["ja", NU("ja")]];
    c.appendChild(tekst("naam", NU("naam")));
    c.appendChild(tekst("geboren", NU("geboren"), "date"));
    c.appendChild(keuze("taal", NU("taal"), [["", NU("keuze")]].concat(NOOD.talen.map(function (x) { return [x.id, L(x.l)]; })).concat([["anders", NU("taalAnders")]]), true));
    if (g.taal === "anders") c.appendChild(tekst("taalAnders", NU("taalAnders")));
    c.appendChild(keuze("bloed", NU("bloed"), [["", NU("onbekend")]].concat(NOOD.bloed.map(function (x) { return [x, x.replace("-", "−")]; }))));
    c.appendChild(keuze("allergie", NU("allergie"), [["", NU("onbekend")], ["nee", NU("nee")], ["ja", NU("ja")]], true));
    if (g.allergie === "ja") {
      c.appendChild(vinkjes("allergieen", NOOD.allergie));
      c.appendChild(tekst("allergieAnders", NU("anders")));
      c.appendChild(vink("adrenaline", NU("adrenaline")));
    }
    c.appendChild(keuze("medicijn", NU("medicijn"), JNO, true));
    if (g.medicijn === "ja") c.appendChild(tekst("medicijnen", NU("medicijnNamen")));
    c.appendChild(keuze("aandoening", NU("aandoening"), JNO, true));
    if (g.aandoening === "ja") {
      c.appendChild(vinkjes("aandoeningen", NOOD.aandoening));
      c.appendChild(tekst("aandoeningAnders", NU("anders")));
    }
    c.appendChild(keuze("zwanger", NU("zwanger"), [["", NU("nvt")], ["nee", NU("nee")], ["ja", NU("ja")]], true));
    if (g.zwanger === "ja") c.appendChild(tekst("weken", NU("weken"), "number"));
    c.appendChild(el("h4", "sec-title nood-sub", NU("contact")));
    c.appendChild(tekst("contactNaam", NU("contactNaam")));
    c.appendChild(keuze("relatie", NU("relatie"), [["", NU("keuze")]].concat(NOOD.relatie.map(function (x) { return [x.id, L(x.l)]; }))));
    c.appendChild(tekst("contactTel", NU("telefoon"), "tel"));
    c.appendChild(el("h4", "sec-title nood-sub", NU("verzekering")));
    c.appendChild(tekst("verzekeraar", NU("verzekeraar")));
    c.appendChild(tekst("polis", NU("polis")));
    c.appendChild(vink("ehic", NU("ehic")));
    // Wissen: twee keer bevestigen
    var wr = el("div", "row");
    if (!S.noodWis) wr.appendChild(btn(NU("wis"), "small", function () { S.noodWis = true; noodVernieuwForm(); }));
    else {
      wr.appendChild(el("span", "note", NU("wisZeker")));
      wr.appendChild(btn(NU("jaWis"), "small primary", function () { S.noodWis = false; store.set("noodGegevens", {}); noodVernieuwForm(); noodVernieuwKaart(); }));
      wr.appendChild(btn(NU("annuleer"), "small", function () { S.noodWis = false; noodVernieuwForm(); }));
    }
    c.appendChild(wr);
    return c;
  }
  function noodVernieuwForm() {
    var oud = document.getElementById("noodForm");
    if (oud && oud.parentNode) oud.parentNode.replaceChild(noodFormKaart(), oud);
  }
  function noodOverdrachtKaart() {
    var c = el("div", "card nood-overdracht");
    c.id = "noodOverdracht";
    c.appendChild(el("div", "sec-title", NU("kaartTitel")));
    var regels = NOOD.overdracht(noodG(), noodDoel(), lang, noodVrouw());
    if (!regels.length) { c.appendChild(el("p", "note", NU("kaartLeeg"))); return c; }
    c.appendChild(el("p", "note", NU("kaartUitleg2")));
    c.appendChild(btn("🔊 " + NU("allesVoorlezen"), "primary", function () { speak(regels.map(function (r) { return r.o; }).join(" ")); }));
    regels.forEach(function (r, i) { c.appendChild(noodRegel(r.o, r.u, i === 0 ? "nood-kop" : "")); });
    return c;
  }

  // ---------- Zin bouwen (vervolgmenu) ----------
  // Vervoegd werkwoord in de gebruikerstaal (de uitleg tussen haakjes), passend bij het gekozen voornaamwoord
  var GLOSS_VORM = {
    en: { ir: ["go", "go", "goes", "go", "go"], tener: ["have", "have", "has", "have", "have"], querer: ["want", "want", "wants", "want", "want"], estar: ["am", "are", "is", "are", "are"],
          trabajar: ["work", "work", "works", "work", "work"], hacer: ["do", "do", "does", "do", "do"], comer: ["eat", "eat", "eats", "eat", "eat"], ir_past: ["went", "went", "went", "went", "went"] },
    de: { ir: ["gehe", "gehst", "geht", "gehen", "gehen"], tener: ["habe", "hast", "hat", "haben", "haben"], querer: ["will", "willst", "will", "wollen", "wollen"], estar: ["bin", "bist", "ist", "sind", "sind"],
          trabajar: ["arbeite", "arbeitest", "arbeitet", "arbeiten", "arbeiten"], hacer: ["mache", "machst", "macht", "machen", "machen"], comer: ["esse", "isst", "isst", "essen", "essen"],
          ir_past: ["bin gegangen", "bist gegangen", "ist gegangen", "sind gegangen", "sind gegangen"] },
    fr: { ir: ["vais", "vas", "va", "allons", "vont"], tener: ["ai", "as", "a", "avons", "ont"], querer: ["veux", "veux", "veut", "voulons", "veulent"], estar: ["suis", "es", "est", "sommes", "sont"],
          trabajar: ["travaille", "travailles", "travaille", "travaillons", "travaillent"], hacer: ["fais", "fais", "fait", "faisons", "font"], comer: ["mange", "manges", "mange", "mangeons", "mangent"],
          ir_past: ["suis allé", "es allé", "est allé", "sommes allés", "sont allés"] },
    nl: { ir: ["ga", "gaat", "gaat", "gaan", "gaan"], tener: ["heb", "hebt", "heeft", "hebben", "hebben"], querer: ["wil", "wilt", "wil", "willen", "willen"], estar: ["ben", "bent", "is", "zijn", "zijn"],
          trabajar: ["werk", "werkt", "werkt", "werken", "werken"], hacer: ["doe", "doet", "doet", "doen", "doen"], comer: ["eet", "eet", "eet", "eten", "eten"], ir_past: ["ging", "ging", "ging", "gingen", "gingen"] }
  };
  function glossVorm(verb, subj, comp) {
    // Per aanvulling kan de Nederlandse uitleg een ander werkwoord hebben (een pauze nemen, het avondeten maken)
    if (lang === "nl" && comp && comp.vnl) return comp.vnl[subj.i];
    var g = GLOSS_VORM[lang], base = L(verb.m);
    if (!g || !g[verb.id]) return base;
    var f = g[verb.id][subj.i];
    if (lang === "fr" && verb.id === "ir_past" && subj.es === "ella") f += "e";
    var pm = /\s*(\([^)]*\))\s*$/.exec(base);   // bijv. "(toestand)" blijft staan
    return f + (pm ? ", " + pm[1].slice(1, -1) : "");   // "ben (toestand)" wordt "ben, toestand" (geen dubbele haakjes in de knop)
  }
  function verbFormEs(v, s) { return v.forms[s.i]; }
  function viewBuilder() {
    var b = S.build;
    var st = BUILD_STEMS[b.start];
    var w = el("div");
    var head = el("div", "card big");
    head.appendChild(el("div", "big-es", st.stem + " …"));
    head.appendChild(el("div", "nl", L(st.stemM) + " …"));
    w.appendChild(head);

    var top = el("div", "chips");
    top.appendChild(btn(T("← Terug naar lijst"), "small", function () { S.build = null; render(); }));
    top.appendChild(btn(T("Ontkennend (no)"), b.neg ? "primary small" : "small", function () { b.neg = !b.neg; render(); }));
    w.appendChild(top);

    // Alleen de verbindingswoorden die na deze startzin logisch zijn (conns in BUILD_STEMS)
    var okConn = st.conns || CONN.map(function (c, ci) { return ci; });
    if (b.conn !== null && okConn.indexOf(b.conn) < 0) b.conn = null;
    if (okConn.length) {
      w.appendChild(el("h2", "", T("1. Verbindingswoord (optioneel)")));
      var cr = el("div", "chips");
      cr.appendChild(btn(T("geen"), b.conn === null ? "primary small" : "small", function () { b.conn = null; render(); }));
      CONN.forEach(function (c, ci) {
        if (okConn.indexOf(ci) < 0) return;
        cr.appendChild(btn(c.es + " (" + L(c.m) + ")", b.conn === ci ? "primary small" : "small", function () { b.conn = ci; render(); }));
      });
      w.appendChild(cr);
    }

    w.appendChild(el("h2", "", T("2. Wie?")));
    var sr = el("div", "chips");
    SUBJ.forEach(function (s, si) {
      sr.appendChild(btn(s.es + " (" + L(s.m) + ")", b.subj === si ? "primary small" : "small", function () { b.subj = si; b.verb = null; render(); }));
    });
    w.appendChild(sr);
    if (b.subj === null) return w;

    w.appendChild(el("h2", "", T("3. Wat doet die persoon?")));
    var vr = el("div", "chips");
    VERBS.forEach(function (v) {
      if (isUnderstood("verb:" + v.id)) return;
      vr.appendChild(btn(verbFormEs(v, SUBJ[b.subj]) + " (" + glossVorm(v, SUBJ[b.subj]) + ")", b.verb === v.id ? "primary small" : "small", function () { b.verb = v.id; render(); }));
    });
    w.appendChild(vr);
    if (b.verb === null) return w;

    var subj = SUBJ[b.subj];
    var verb = null;
    VERBS.forEach(function (v) { if (v.id === b.verb) verb = v; });

    w.appendChild(el("h2", "", T("4. Kies het afmaakdeel")));
    var hint = el("div", "card");
    hint.appendChild(el("div", "nl", L(VERB_HINT[verb.id])));
    hint.appendChild(understoodCheckbox("verb:" + verb.id));
    w.appendChild(hint);

    verb.comps.forEach(function (comp) {
      // Zonder verbindingswoord: stam + zin (Creo que yo voy al cine).
      // Met verbindingswoord: de hele startzin + verbindingswoord + zin (Creo que sí, porque yo voy al cine).
      var clause = [subj.es];
      if (b.neg) clause.push("no");
      clause.push(verb.forms[subj.i]);
      clause.push(comp.es);
      var NEG_M = { nl: "niet", en: "not", de: "nicht", fr: "ne … pas" };
      var gloss = L(subj.m) + (b.neg ? " · " + L(NEG_M) : "") + " · " + glossVorm(verb, subj, comp) + " · " + L(comp.m);
      if (lang === "fr") gloss = gloss.replace(/^je · (?=[aeéiouhàâ])/i, "j'").replace(/^Je · (?=[aeéiouhàâ])/, "J'");   // j'ai (elisie)
      var es, nlParts;
      if (b.conn !== null) {
        var base = b.start.replace(/[.…\s]+$/, "");
        es = base + ", " + CONN[b.conn].es + " " + clause.join(" ") + ".";
        var baseM = b.startM ? String(L(b.startM)).replace(/[.…\s]+$/, "") : L(st.stemM);
        nlParts = baseM + ", " + L(CONN[b.conn].m) + " · " + gloss;
      } else {
        es = st.stem + " " + clause.join(" ") + ".";
        nlParts = L(st.stemM) + " · " + gloss;
      }
      var card = el("div", "card");
      var line = el("div", "line-row");
      var tx = el("div", "txt");
      tx.appendChild(el("div", "es", es));
      tx.appendChild(el("div", "nl", nlParts));
      line.appendChild(tx);
      line.appendChild(speakBtn(es));
      line.appendChild(sterKnop(es, nlParts.replace(/ · /g, " "), "bouw"));
      card.appendChild(line);
      w.appendChild(card);
    });
    return w;
  }

  // ---------- Zin bouwen: startzinnen en werkwoorden per situatie ----------
  function viewBouwen() {
    if (!sitOk() || typeof SIT_WW === "undefined") return viewStartzinnen();
    var tab = S.bwTab === "ww" ? "ww" : "start";
    var w = el("div");
    w.appendChild(subSeg([["start", T("Startzinnen")], ["ww", T("Werkwoorden")]], tab, function (k) { S.bwTab = k; }));
    w.appendChild(tab === "ww" ? viewWerkwoorden() : viewStartzinnen());
    return w;
  }
  function viewStartzinnen() {
    var w = el("div");
    var stems = IS_ES ? BUILD_STEMS : globalThis.BOUW_SRC.stems, cats = IS_ES ? BUILDABLE_CATS : globalThis.BOUW_SRC.cats;
    w.appendChild(el("div", "note", IS_ES ? T("Kies een startzin en bouw hem verder.") : T("Kies een startzin en bouw hem verder. Lukt de zin niet grammaticaal in deze taal, dan zie je alleen de woorden.")));
    var any = 0;
    cats.forEach(function (cat) {
      (PHRASES[cat] || []).forEach(function (it) {
        var src = it.bron !== undefined ? it.bron : it.es;
        if (!stems[src] || isUnderstood(it.es)) return;
        var row = el("div", "row");
        row.appendChild(btn(T("Bouw verder →"), "primary small", function () {
          S.build = { start: src, startM: it.m, startTx: it.es, conn: null, subj: null, verb: null, neg: stems[src].neg };
          S.tab = "bouwen"; render();
        }));
        var c = phraseCard(it, row);
        if (c) { w.appendChild(c); any++; }
      });
    });
    if (!any) w.appendChild(el("div", "note", T("Alles in deze groep is begrepen. Zet de begrepen items terug in de instellingen.")));
    return w;
  }

  // ---------- Leren > Patronen: patroon invullen en je eigen zin ----------
  function viewPatronen() {
    var w = el("div");
    w.appendChild(el("h2", "", T("Patronen")));
    w.appendChild(el("div", "note", T("Vul het patroon in met woorden die je al kent, en lees je zin hardop voor.")));
    (IS_ES ? PATTERNS : (globalThis.PATRONEN || [])).forEach(function (pt) {
      var c = el("div", "card");
      c.appendChild(el("div", "sec-title", L(pt.label)));
      var line = el("div", "line-row");
      var tx = el("div", "txt");
      tx.appendChild(el("div", "es", pt.ex.es));
      tx.appendChild(el("div", "nl", L(pt.ex.m)));
      line.appendChild(tx);
      line.appendChild(speakBtn(pt.ex.es));
      c.appendChild(line);
      if (IS_ES) c.appendChild(explainBox(pt.ex.es, { noUnderstood: true }));
      w.appendChild(c);
    });

    w.appendChild(el("h2", "", T("Jouw zin")));
    var ta = document.createElement("textarea");
    ta.className = "big-input";
    ta.placeholder = T("Typ hier je zin in het Spaans…");
    w.appendChild(ta);
    var out = el("div");
    var row = el("div", "row");
    row.appendChild(btn("🔊 " + T("Luister"), "primary", function () { if (ta.value.trim()) speak(ta.value.trim()); }));
    if (IS_ES) row.appendChild(btn(T("Analyseer mijn zin"), "primary", function () {
      out.innerHTML = "";
      out.appendChild(analyse(ta.value));
    }));
    row.appendChild(btn(T("Wis"), "", function () { ta.value = ""; out.innerHTML = ""; }));
    w.appendChild(row);
    w.appendChild(out);
    return w;
  }

  // Werkwoordsvormen die de analyse herkent
  var FORM_MAP = nullProto({});
  function addForm(f, inf, person, forms) {
    if (!FORM_MAP[f]) FORM_MAP[f] = [];
    FORM_MAP[f].push({ inf: inf, person: person, forms: forms });
  }
  VERBS.forEach(function (v) { v.forms.forEach(function (f, i) { addForm(f, v.inf, i, v.forms); }); });
  ANA_EXTRA.forEach(function (v) { v.forms.forEach(function (f, i) { addForm(f, v.inf, i, v.forms); }); });

  var ANA_SUBJ = nullProto({ "yo": 0, "tú": 1, "él": 2, "ella": 2, "usted": 2, "nosotros": 3, "nosotras": 3, "ellos": 4, "ellas": 4, "ustedes": 4 });
  var OBJ_PRON = ["me", "te", "le", "nos", "les"];
  var QWORDS = nullProto({ "como": "cómo", "donde": "dónde", "cuando": "cuándo", "quien": "quién", "quienes": "quiénes", "cual": "cuál", "cuanto": "cuánto", "cuanta": "cuánta", "que": "qué" });
  var NOUN_G = nullProto({ "café": "m", "cine": "m", "parque": "m", "examen": "m", "tiempo": "m", "trabajo": "m", "amigo": "m", "médico": "m", "pan": "m", "libro": "m", "mercado": "m", "restaurante": "m", "fin": "m", "hermano": "m", "supermercado": "m", "colegio": "m", "película": "f", "casa": "f", "playa": "f", "ciudad": "f", "semana": "f", "fruta": "f", "vida": "f", "fiesta": "f", "comida": "f", "cena": "f", "escuela": "f", "universidad": "f", "familia": "f", "hermana": "f", "amiga": "f" });
  var ADJ_STEMS = ["cansad", "content", "preocupad", "nervios", "enferm", "trist", "emocionad"];
  var NAT = ["holandés", "holandesa", "español", "española", "francés", "francesa", "alemán", "alemana", "inglés", "inglesa", "italiano", "italiana"];
  var STATE = ["cansado", "cansada", "contento", "contenta", "preocupado", "preocupada", "nervioso", "nerviosa", "enfermo", "enferma", "triste", "emocionado", "emocionada"];
  var TIME = ["hoy", "ayer", "mañana", "siempre", "ahora", "después", "luego", "anoche", "semana", "fin"];

  function analyse(text) {
    var raw = (text || "").trim();
    var frag = el("div");
    if (!raw) {
      frag.appendChild(el("div", "card", T("Typ eerst een zin, dan analyseer ik hem.")));
      return frag;
    }
    var toks = raw.split(/\s+/).map(function (t) {
      var pre = (t.match(/^[¿¡]+/) || [""])[0];
      var suf = (t.match(/[?!.,;:]+$/) || [""])[0];
      var core = t.slice(pre.length, t.length - suf.length);
      return { pre: pre, core: core, suf: suf, low: core.toLowerCase(), fix: null };
    });
    var words = toks.map(function (t) { return t.low; });
    var good = [], bad = [], tips = [], grow = [];

    function seq(arr) {
      for (var i = 0; i <= words.length - arr.length; i++) {
        var ok = true;
        for (var k = 0; k < arr.length; k++) { if (words[i + k] !== arr[k]) { ok = false; break; } }
        if (ok) return i;
      }
      return -1;
    }
    function isInf(w) { return !!w && w.length > 3 && /(ar|er|ir)$/.test(w); }
    function has(list) { return words.some(function (w) { return list.indexOf(w) >= 0; }); }

    // Vraagtekens en vraagwoorden
    var hasQ = raw.indexOf("?") >= 0;
    var hasOpen = raw.indexOf("¿") >= 0;
    if (hasQ && !hasOpen) {
      bad.push({ nl: "Vragen beginnen in het Spaans met een omgekeerd vraagteken (¿).", en: "Questions in Spanish start with an upside-down question mark (¿).", de: "Fragen beginnen im Spanischen mit einem umgekehrten Fragezeichen (¿).", fr: "En espagnol, les questions commencent par un point d'interrogation renversé (¿)." });
      toks[0].pre = "¿" + toks[0].pre;
    }
    if (hasOpen && !hasQ) {
      bad.push({ nl: "Een vraag die met ¿ begint, eindigt met ?.", en: "A question that starts with ¿ ends with ?.", de: "Eine Frage, die mit ¿ beginnt, endet mit ?.", fr: "Une question qui commence par ¿ se termine par ?." });
      toks[toks.length - 1].suf += "?";
    }
    if ((hasQ || hasOpen) && QWORDS[toks[0].low] && !/[áéíóúñ]/i.test(toks[0].core)) {
      var rep = QWORDS[toks[0].low];
      if (/^[A-ZÁÉÍÓÚÑ]/.test(toks[0].core)) rep = rep.charAt(0).toUpperCase() + rep.slice(1);
      toks[0].fix = rep;
      bad.push({ nl: "Vraagwoorden krijgen een accent: " + rep + ".", en: "Question words take an accent: " + rep + ".", de: "Fragewörter bekommen einen Akzent: " + rep + ".", fr: "Les mots interrogatifs prennent un accent : " + rep + "." });
    }

    // Onderwerp en werkwoord
    var subjIdx = -1, subjP = null;
    toks.forEach(function (t, i) {
      if (subjIdx < 0 && ANA_SUBJ[t.low] !== undefined && OBJ_PRON.indexOf(words[i - 1]) < 0) {
        subjIdx = i; subjP = ANA_SUBJ[t.low];
      }
    });
    // Het werkwoord dat bij het onderwerp hoort, is het eerste werkwoord NA dat onderwerp
    // (in "Creo que él va" hoort él bij va, niet bij creo).
    var verbIdx = -1;
    toks.forEach(function (t, i) { if (verbIdx < 0 && FORM_MAP[t.low] && i > subjIdx) verbIdx = i; });
    var pairWithSubj = subjIdx >= 0 && verbIdx >= 0;
    if (verbIdx < 0) toks.forEach(function (t, i) { if (verbIdx < 0 && FORM_MAP[t.low]) verbIdx = i; });
    toks.forEach(function (t, i) {
      if (i !== verbIdx) return;
      var cands = FORM_MAP[t.low];
      var c0 = cands[0];
      if (!pairWithSubj) {
        // Staat er een zelfstandig naamwoord als onderwerp voor (La película es...), dan is er niets weggelaten.
        var nounSubj = toks.slice(0, i).some(function (x) { return ["el", "la", "los", "las", "un", "una", "mi", "tu", "su", "mis", "tus", "sus", "este", "esta"].indexOf(x.low) >= 0; });
        if (nounSubj) {
          good.push({ nl: t.core + " is een vorm van " + c0.inf + ".", en: t.core + " is a form of " + c0.inf + ".", de: t.core + " ist eine Form von " + c0.inf + ".", fr: t.core + " est une forme de " + c0.inf + "." });
          return;
        }
        good.push({ nl: t.core + " is een vorm van " + c0.inf + ". Het onderwerp is weggelaten, dat kan als de vorm duidelijk is.", en: t.core + " is a form of " + c0.inf + ". The subject is left out, which is fine when the form is clear.", de: t.core + " ist eine Form von " + c0.inf + ". Das Subjekt fehlt, das geht, wenn die Form klar ist.", fr: t.core + " est une forme de " + c0.inf + ". Le sujet est omis, ce qui va si la forme est claire." });
        return;
      }
      var matches = cands.some(function (c) { return c.person === subjP; });
      if (matches) {
        good.push({ nl: toks[subjIdx].core + " en " + t.core + " kloppen (" + c0.inf + ").", en: toks[subjIdx].core + " and " + t.core + " match (" + c0.inf + ").", de: toks[subjIdx].core + " und " + t.core + " passen zusammen (" + c0.inf + ").", fr: toks[subjIdx].core + " et " + t.core + " vont ensemble (" + c0.inf + ")." });
      } else {
        var corr = c0.forms[subjP];
        bad.push({ nl: "Bij " + toks[subjIdx].core + " hoort " + corr + " (van " + c0.inf + "), niet " + t.core + ".", en: "With " + toks[subjIdx].core + " you need " + corr + " (from " + c0.inf + "), not " + t.core + ".", de: "Zu " + toks[subjIdx].core + " gehört " + corr + " (von " + c0.inf + "), nicht " + t.core + ".", fr: "Avec " + toks[subjIdx].core + ", il faut " + corr + " (de " + c0.inf + "), pas " + t.core + "." });
        t.fix = corr;
      }
    });

    // Gustar
    var gi = -1;
    words.forEach(function (w, i) { if (gi < 0 && (w === "gusta" || w === "gustan")) gi = i; });
    if (gi >= 0) {
      var prev = words[gi - 1];
      if (prev !== undefined && ANA_SUBJ[prev] !== undefined && OBJ_PRON.indexOf(prev) < 0) {
        var a = toks[gi - 1].core, bb = toks[gi].core;
        bad.push({ nl: "Bij gustar is het onderwerp het ding dat je leuk vindt, niet jij. Zeg: me gusta... (niet " + a + " " + bb + ").", en: "With gustar, the subject is the thing you like, not you. Say: me gusta... (not " + a + " " + bb + ").", de: "Bei gustar ist das Subjekt die Sache, die dir gefällt, nicht du. Sag: me gusta... (nicht " + a + " " + bb + ").", fr: "Avec gustar, le sujet est la chose qui te plaît, pas toi. Dis : me gusta... (pas " + a + " " + bb + ")." });
        toks[gi - 1].fix = "me";
      } else if (prev === undefined || OBJ_PRON.indexOf(prev) < 0) {
        tips.push({ nl: "Bij gustar zet je een voornaamwoord ervoor: me (mij), te (jou), le (hem, haar, u), nos (ons) of les (hun).", en: "With gustar, put a pronoun in front: me (me), te (you), le (him, her, you formal), nos (us) or les (them).", de: "Bei gustar setzt du ein Pronomen davor: me (mir), te (dir), le (ihm, ihr, Ihnen), nos (uns) oder les (ihnen).", fr: "Avec gustar, mets un pronom devant : me (moi), te (toi), le (lui, elle, vous), nos (nous) ou les (eux, elles)." });
      } else {
        good.push({ nl: toks[gi - 1].core + " " + toks[gi].core + " is de juiste opbouw voor 'bevalt mij'.", en: toks[gi - 1].core + " " + toks[gi].core + " is the right structure for 'I like'.", de: toks[gi - 1].core + " " + toks[gi].core + " ist der richtige Aufbau für ‚gefällt mir‘.", fr: toks[gi - 1].core + " " + toks[gi].core + " est la bonne structure pour « ça me plaît »." });
      }
      var nextW = words[gi + 1];
      if (nextW && !isInf(nextW)) {
        var plural = (nextW === "las" || nextW === "los") ||
          (["el", "la", "un", "una"].indexOf(nextW) < 0 && nextW.charAt(nextW.length - 1) === "s" && nextW.length > 3);
        var shouldBe = plural ? "gustan" : "gusta";
        var pl = { nl: "meervoud", en: "plural", de: "Mehrzahl", fr: "pluriel" };
        var sg = { nl: "enkelvoud", en: "singular", de: "Einzahl", fr: "singulier" };
        var numM = plural ? pl : sg;
        if (words[gi] !== shouldBe) {
          var pair = plural ? "me gustan" : "me gusta";
          bad.push({ nl: "Bij " + numM.nl + " hoort " + shouldBe + " (" + pair + ").", en: "For " + numM.en + " use " + shouldBe + " (" + pair + ").", de: "Bei " + numM.de + " gehört " + shouldBe + " (" + pair + ").", fr: "Au " + numM.fr + ", on dit " + shouldBe + " (" + pair + ")." });
          toks[gi].fix = shouldBe;
        } else {
          good.push({ nl: shouldBe + " past bij het woord erna.", en: shouldBe + " fits the word after it.", de: shouldBe + " passt zum Wort danach.", fr: shouldBe + " va avec le mot qui suit." });
        }
      }
    }

    // Ser en estar
    var hasEstar = has(["estoy", "estás", "está", "estamos", "están"]);
    var hasSer = has(["soy", "eres", "es", "somos", "son"]);
    if (hasEstar && has(NAT)) bad.push({ nl: "Nationaliteit gebruik je met ser: soy holandés. Estar is voor een toestand of een plek.", en: "Nationality goes with ser: soy holandés. Estar is for a state or a place.", de: "Nationalität benutzt man mit ser: soy holandés. Estar ist für einen Zustand oder einen Ort.", fr: "La nationalité va avec ser : soy holandés. Estar sert pour un état ou un lieu." });
    if (hasSer && has(STATE.filter(function (x) { return x !== "triste"; }))) bad.push({ nl: "Een tijdelijke toestand gebruik je met estar: estoy cansado.", en: "A temporary state goes with estar: estoy cansado.", de: "Ein vorübergehender Zustand wird mit estar gesagt: estoy cansado.", fr: "Un état temporaire va avec estar : estoy cansado." });
    if (hasEstar && (has(STATE) || has(["aquí", "allí", "en"]))) good.push({ nl: "Estar past bij een toestand of plek.", en: "Estar fits a state or a place.", de: "Estar passt zu einem Zustand oder Ort.", fr: "Estar convient pour un état ou un lieu." });

    // Bijvoeglijk naamwoord
    if (subjP !== null && (hasEstar || hasSer)) {
      var sl = toks[subjIdx].low;
      var fem = (sl === "ella" || sl === "ellas" || sl === "nosotras");
      // Bij yo, tú, usted en ustedes hangt het geslacht van de spreker af: -o en -a zijn dan allebei goed.
      var genderKnown = ["él", "ella", "ellos", "ellas", "nosotros", "nosotras"].indexOf(sl) >= 0;
      var plur = (subjP === 3 || subjP === 4);
      toks.forEach(function (t) {
        var mm = t.low.match(/^(.*?)(os|as|o|a)$/);
        if (!mm || ADJ_STEMS.indexOf(mm[1]) < 0) return;
        var isF = /as?$/.test(mm[2]);
        var expected = mm[1] + ((genderKnown ? fem : isF) ? "a" : "o") + (plur ? "s" : "");
        if (t.low !== expected) {
          bad.push({ nl: "Het bijvoeglijk naamwoord past bij het onderwerp: " + expected + " (niet " + t.core + ").", en: "The adjective must match the subject: " + expected + " (not " + t.core + ").", de: "Das Adjektiv passt zum Subjekt: " + expected + " (nicht " + t.core + ").", fr: "L'adjectif doit correspondre au sujet : " + expected + " (pas " + t.core + ")." });
          t.fix = expected;
        } else {
          good.push({ nl: expected + " past qua vorm bij het onderwerp.", en: expected + " matches the subject in form.", de: expected + " passt in der Form zum Subjekt.", fr: expected + " correspond au sujet pour la forme." });
        }
      });
    }

    // Lidwoorden
    toks.forEach(function (t, i) {
      var n = toks[i + 1];
      if (!n) return;
      var g = NOUN_G[n.low];
      if (!g) return;
      if ((t.low === "el" || t.low === "un") && g === "f") {
        var f1 = t.low === "el" ? "la" : "una";
        bad.push({ nl: n.core + " is vrouwelijk: " + f1 + " " + n.core + ".", en: n.core + " is feminine: " + f1 + " " + n.core + ".", de: n.core + " ist weiblich: " + f1 + " " + n.core + ".", fr: n.core + " est féminin : " + f1 + " " + n.core + "." });
        t.fix = f1;
      }
      if ((t.low === "la" || t.low === "una") && g === "m") {
        var m1 = t.low === "la" ? "el" : "un";
        bad.push({ nl: n.core + " is mannelijk: " + m1 + " " + n.core + ".", en: n.core + " is masculine: " + m1 + " " + n.core + ".", de: n.core + " ist männlich: " + m1 + " " + n.core + ".", fr: n.core + " est masculin : " + m1 + " " + n.core + "." });
        t.fix = m1;
      }
    });

    // Bruikbare structuren
    var nci = seq(["no", "creo", "que"]);
    if (seq(["creo", "que"]) >= 0 && nci < 0) good.push({ nl: "Creo que + zin geeft je mening. Een sterke opbouw.", en: "Creo que + sentence gives your opinion. A strong structure.", de: "Creo que + Satz drückt deine Meinung aus. Ein starker Aufbau.", fr: "Creo que + phrase exprime ton avis. Une bonne structure." });
    var vi = seq(["voy", "a"]);
    if (vi >= 0 && isInf(words[vi + 2])) good.push({ nl: "Voy a + infinitief is de gewone manier om over de toekomst te praten.", en: "Voy a + infinitive is the usual way to talk about the future.", de: "Voy a + Infinitiv ist die übliche Art, über die Zukunft zu sprechen.", fr: "Voy a + infinitif est la façon habituelle de parler du futur." });
    var ti = seq(["tengo", "que"]);
    if (ti >= 0 && isInf(words[ti + 2])) good.push({ nl: "Tengo que + infinitief betekent: ik moet iets doen.", en: "Tengo que + infinitive means: I have to do something.", de: "Tengo que + Infinitiv heißt: ich muss etwas tun.", fr: "Tengo que + infinitif veut dire : je dois faire quelque chose." });
    var qi = seq(["quiero"]);
    if (qi >= 0 && isInf(words[qi + 1])) good.push({ nl: "Quiero + infinitief betekent: ik wil iets doen.", en: "Quiero + infinitive means: I want to do something.", de: "Quiero + Infinitiv heißt: ich möchte etwas tun.", fr: "Quiero + infinitif veut dire : je veux faire quelque chose." });
    ["porque", "pero", "cuando", "aunque"].forEach(function (w) {
      if (words.indexOf(w) >= 0) good.push({ nl: w + " verbindt twee gedachten. Goed om uit te breiden.", en: w + " links two ideas. Good for expanding.", de: w + " verbindet zwei Gedanken. Gut zum Erweitern.", fr: w + " relie deux idées. Bon pour enrichir la phrase." });
    });
    var ei = seq(["espero", "que"]);
    if (ei >= 0) {
      var nx = words[ei + 2] || "";
      if (["sea", "tenga", "vaya", "haga", "pueda", "venga", "esté", "sepa", "quiera"].indexOf(nx) >= 0) {
        good.push({ nl: "Espero que + subjunctief (" + nx + "): dat is een hoop uitdrukken.", en: "Espero que + subjunctive (" + nx + "): that expresses a hope.", de: "Espero que + Subjunktiv (" + nx + "): damit drückst du eine Hoffnung aus.", fr: "Espero que + subjonctif (" + nx + ") : cela exprime un espoir." });
      } else {
        tips.push({ nl: "Na espero que gebruik je de subjunctief: sea, tenga, vaya of pueda.", en: "After espero que you use the subjunctive: sea, tenga, vaya or pueda.", de: "Nach espero que benutzt du den Subjunktiv: sea, tenga, vaya oder pueda.", fr: "Après espero que, on utilise le subjonctif : sea, tenga, vaya ou pueda." });
      }
    }
    if (nci >= 0) tips.push({ nl: "Na no creo que gebruik je vaak de subjunctief: No creo que llueva.", en: "After no creo que you often use the subjunctive: No creo que llueva.", de: "Nach no creo que benutzt du oft den Subjunktiv: No creo que llueva.", fr: "Après no creo que, on utilise souvent le subjonctif : No creo que llueva." });

    // Uitbreiden
    if (!has(TIME)) grow.push({ nl: "Voeg een tijdsaanduiding toe: hoy (vandaag), ayer (gisteren), mañana (morgen) of siempre (altijd).", en: "Add a time word: hoy (today), ayer (yesterday), mañana (tomorrow) or siempre (always).", de: "Füg eine Zeitangabe hinzu: hoy (heute), ayer (gestern), mañana (morgen) oder siempre (immer).", fr: "Ajoute un repère de temps : hoy (aujourd'hui), ayer (hier), mañana (demain) ou siempre (toujours)." });
    if (words.length >= 3 && !has(["porque", "pero", "cuando", "aunque", "y"])) grow.push({ nl: "Voeg een reden toe met porque: ... porque ...", en: "Add a reason with porque: ... porque ...", de: "Füge einen Grund mit porque hinzu: ... porque ...", fr: "Ajoute une raison avec porque : ... porque ..." });
    if (seq(["creo"]) < 0 && seq(["me", "parece"]) < 0) grow.push({ nl: "Geef je mening met Creo que... of Me parece que...", en: "Give your opinion with Creo que... or Me parece que...", de: "Sag deine Meinung mit Creo que... oder Me parece que...", fr: "Exprime ton avis avec Creo que... ou Me parece que..." });
    if (!hasQ && !hasOpen) grow.push({ nl: "Maak er een vraag van om het gesprek gaande te houden: ¿...?", en: "Turn it into a question to keep the conversation going: ¿...?", de: "Mach eine Frage daraus, damit das Gespräch weitergeht: ¿...?", fr: "Fais-en une question pour faire vivre la conversation : ¿...?" });

    // Verbeterde versie
    var corrected = toks.map(function (t) { return t.pre + (t.fix !== null ? t.fix : t.core) + t.suf; }).join(" ");

    function section(titleKey, items, color) {
      if (!items.length) return null;
      var c = el("div", "card");
      var h = el("div", "sec-title", T(titleKey));
      h.style.color = color;
      c.appendChild(h);
      items.forEach(function (i) { c.appendChild(el("div", "line", "• " + L(i))); });
      return c;
    }
    if (!good.length && !bad.length && !tips.length) {
      frag.appendChild(el("div", "card", T("Ik herken nog geen bekende patronen. Probeer een zin met een werkwoord uit de tabel, zoals tengo, voy, quiero of me gusta.")));
    }
    [section("Dit gaat goed", good, "#15803d"),
     section("Dit moet anders", bad, "#b91c1c"),
     section("Tips", tips, "#92400e"),
     section("Zo breid je de zin uit", grow, "#1e40af")].forEach(function (s) { if (s) frag.appendChild(s); });
    if (corrected !== raw) {
      var cc = el("div", "card");
      cc.appendChild(el("div", "nl", T("Verbeterde versie")));
      var line = el("div", "line-row");
      var tx = el("div", "txt");
      tx.appendChild(el("div", "es", corrected));
      line.appendChild(tx);
      line.appendChild(speakBtn(corrected));
      cc.appendChild(line);
      frag.appendChild(cc);
    }
    return frag;
  }

  // ---------- Reageren ----------
  function styleList(list) {
    var f = el("div");
    list.forEach(function (s) {
      var c = el("div", "card");
      var line = el("div", "line-row");
      var tx = el("div", "txt");
      tx.appendChild(el("div", "nl", L(LBL[s[0]])));
      tx.appendChild(el("div", "es", s[1]));
      tx.appendChild(el("div", "nl", L(s[2])));
      line.appendChild(tx);
      line.appendChild(speakBtn(s[1]));
      c.appendChild(line);
      vlagOp(c, [[s[1], L(s[2])]], "reageren");
      f.appendChild(c);
    });
    return f;
  }

  // Zinnen > Per werkwoord: zelfde opbouw als Per situatie; drie delen met elk drie zinnen (js/werkwoorden.js)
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
  function wkNaam(w) { var e = w.inf[lang] || w.inf.nl, d = w.inf[sitDoel()]; return e === d ? d : e + " · " + d; }
  function viewPerWerkwoord() {
    var w = el("div"), l = wkLijst(), n = l.length, i = Math.max(0, l.findIndex(function (x) { return x.id === S.wkSel; })), v = l[i];
    function kies(k) { S.wkSel = l[(k + n) % n].id; render(); }
    w.appendChild(el("div", "note", L(m("Kies een werkwoord. Lees de zinnen en luister naar elke zin.", "Choose a verb. Read the sentences and listen to each one.", "Wähle ein Verb. Lies die Sätze und hör dir jeden Satz an.", "Choisis un verbe. Lis les phrases et écoute-les une par une."))));
    var rij = el("div", "sit-kies wk-kies"), vor = btn("◀", "small sit-pijl", function () { kies(i - 1); }), vol = btn("▶", "small sit-pijl", function () { kies(i + 1); }), sel = document.createElement("select");
    vor.setAttribute("aria-label", L(m("Vorig werkwoord", "Previous verb", "Vorheriges Verb", "Verbe précédent")));
    vol.setAttribute("aria-label", L(m("Volgend werkwoord", "Next verb", "Nächstes Verb", "Verbe suivant")));
    sel.className = "sit-select"; sel.setAttribute("aria-label", L(m("Werkwoord", "Verb", "Verb", "Verbe")));
    wkOpties(sel, l, i);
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
    w.appendChild(el("h2", "wk-kop", L(m("De ander en mijn reactie", "The other person and my response", "Die andere Person und meine Reaktion", "L'autre personne et ma réaction"))));
    v.z.forEach(function (r, k) { if (r[0] === "a") w.appendChild(wkKaart(T("De ander"), "partner", [[r, null], [v.z[k + 1], L(m("Ik reageer", "I respond", "Ich reagiere", "Je réagis"))]])); });
    return w;
  }

  // Wissen van voortgang: pas bij de tweede tik (binnen vijf seconden)
  function tweeTik(b, doe) {
    var arm = 0, tekst = null;
    b.onclick = function () {
      if (Date.now() - arm > 5000) {
        arm = Date.now(); tekst = b.textContent; b.textContent = T("Tik nogmaals om te wissen");
        setTimeout(function () { if (arm && Date.now() - arm >= 5000) { arm = 0; b.textContent = tekst; } }, 5050);
        return;
      }
      arm = 0; b.textContent = tekst; doe();
    };
    return b;
  }
  // ---------- Leren ----------
  function viewKaarten() {
    var deck = allItems();
    var known = store.get("gekend", []);
    var todo = deck.filter(function (d) { return known.indexOf(d.es) < 0; });
    var w = el("div");
    w.appendChild(el("div", "stat", T("Gekend:") + " " + known.length + " / " + deck.length));
    if (!todo.length) {
      w.appendChild(el("div", "card", T("Alles gekend! Reset om opnieuw te beginnen.")));
      w.appendChild(btn(T("Reset voortgang"), "", function () { store.set("gekend", []); S.lIdx = 0; render(); }));
      return w;
    }
    var item = todo[S.lIdx % todo.length];
    var card = el("div", "card big");
    card.appendChild(el("div", "nl", T("Zeg het eerst hardop in het Spaans:")));
    card.appendChild(el("div", "", L(item.m)));
    if (S.lShow) card.appendChild(el("div", "big-es", item.es));
    w.appendChild(card);
    var r = el("div", "row");
    if (!S.lShow) {
      r.appendChild(btn(T("Toon Spaans"), "primary", function () { S.lShow = true; render(); }));
    } else {
      r.appendChild(speakBtn(item.es));
      r.appendChild(btn(T("Nog oefenen"), "", function () { dagPunt(); S.lIdx++; S.lShow = false; render(); }));
      r.appendChild(btn(T("Gekend ✓"), "primary", function () {
        dagPunt(); store.set("gekend", known.concat([item.es])); mascotte(true); S.lShow = false; render();
      }));
    }
    w.appendChild(r);
    if (known.length) w.appendChild(tweeTik(btn(T("Reset voortgang"), "small stil", null), function () { store.set("gekend", []); S.lIdx = 0; render(); }));
    return w;
  }

  function quizCtx() {
    var isEs = (typeof IS_ES !== "undefined") ? IS_ES : true, tgt = isEs ? "es" : DOELC;
    var forms = {}; VERBS.forEach(function (v) { forms[v.id] = v.forms; });
    return { T: tgt, L: lang, SUBJ: SUBJ, VERBS: VERBS, esForms: forms,
      comp: function (X, vid, ci) {
        var v = null; VERBS.forEach(function (x) { if (x.id === vid) v = x; });
        var c = v && v.comps[ci]; if (!c) return null;
        if (X === "es") return c.bron !== undefined ? c.bron : c.es;
        // De vervolgdelen van VERBS staan in het Spaans (es) met vertalingen (m); alleen het Spaans gebruikt c.es
        if (X === tgt && c.bron !== undefined) return c.es;
        return c.m ? (c.m[X] || null) : null;
      } };
  }

  // Quiz: drie zinnen in de taal die je leert. Eén goed, één met een grammaticafout, één met een andere betekenis.
  function viewQuiz() {
    var w = el("div");
    if (!S.quiz || !S.quiz.q) { var nq = QUIZ.next(quizCtx()); S.quiz = nq ? { q: nq, answered: null } : null; }
    if (!S.quiz) return w;
    var q = S.quiz.q, A = S.quiz.answered, U = QUIZ.UI;
    w.appendChild(el("div", "stat", T("Score:") + " " + S.score[0] + " / " + S.score[1]));
    var big = el("div", "card big");
    big.appendChild(el("div", "nl", QUIZ.tx(U.title, lang)));
    big.appendChild(el("div", "nl", QUIZ.tx(U.meaning, lang)));
    big.appendChild(el("div", "big-es", q.meaning));
    w.appendChild(big);
    var list = el("div", "quiz-list");
    q.opts.forEach(function (o, idx) {
      var cls = A === null ? "" : (o.role === "good" ? "primary" : "");
      var b = btn(o.txt, cls, function () {
        if (S.quiz.answered !== null) return;
        S.quiz.answered = idx; S.score[1]++; dagPunt();
        if (o.role === "good") S.score[0]++;
        mascotte(o.role === "good");
        render();
      });
      b.disabled = A !== null;
      list.appendChild(b);
    });
    w.appendChild(list);
    if (A !== null) {
      var fb = el("div", "card");
      fb.appendChild(el(q.opts[A].role === "good" ? "div" : "div", q.opts[A].role === "good" ? "ok" : "bad", QUIZ.tx(q.opts[A].role === "good" ? U.ok : U.no, lang)));
      q.opts.forEach(function (o, idx) {
        var row = el("div", "quiz-expl");
        var head = el("div", "line-row");
        var tx = el("div", "txt");
        tx.appendChild(el("div", "es", o.txt));
        tx.appendChild(el("div", "nl", QUIZ.tx(o.role === "good" ? U.tagGood : (o.role === "gram" ? U.tagGram : U.tagMean), lang) + (idx === A ? "  ←" : "")));
        if (o.role !== "good") tx.appendChild(el("div", "nl", QUIZ.explain(o.e, lang)));
        head.appendChild(tx);
        if (o.role === "good") head.appendChild(speakBtn(o.txt));
        row.appendChild(head);
        fb.appendChild(row);
      });
      w.appendChild(fb);
      w.appendChild(btn(T("Volgende vraag →"), "primary", function () { S.quiz = null; render(); }));
    }
    return w;
  }

  function viewGrammatica() {
    var w = el("div");
    GRAMMAR.forEach(function (g, gi) {
      var c = el("div", "card");
      c.appendChild(el("div", "sec-title", typeof g.titel === "string" ? g.titel : L(g.titel)));
      c.appendChild(el("div", "", L(g.regel)));
      // Voorbeeldzinnen (met vertaling en luisterknop); zonder zinnen de losse voorbeeldregel
      (g.zinnen || [{ es: g.voorbeeld, m: null }]).forEach(function (z) {
        var line = el("div", "line-row");
        var tx = el("div", "txt");
        tx.appendChild(el("div", "es", z.es));
        if (z.m) tx.appendChild(el("div", "nl", L(z.m)));
        line.appendChild(tx);
        line.appendChild(speakBtn(z.es));
        c.appendChild(line);
      });
      c.appendChild(el("div", "nl", T("Waarom:") + " " + L(g.waarom)));
      w.appendChild(vouwKaart(c, "g" + gi, gi === 0));
    });
    return w;
  }

  function viewLeren() {
    var w = el("div");
    if (S.lMode === "grammatica" || S.lMode === "patronen") {
      w.appendChild(regelTabs(S.lMode)); w.appendChild(S.lMode === "patronen" ? viewPatronen() : viewGrammatica()); return w;
    }
    var row = el("div", "chips");
    var groep = S.lMode === "opdrachten" || S.lMode === "voortgang" ? [] : (["grammatica", "patronen", "notities"].indexOf(S.lMode) >= 0
      ? [["grammatica", "Grammatica"], ["patronen", "Patronen"]]
      : [["kaarten", "Kaarten"], ["quiz", "Quiz"]]);
    groep.forEach(function (k) {
      row.appendChild(btn(T(k[1]), S.lMode === k[0] ? "primary small" : "small", function () {
        S.lMode = k[0]; S.lShow = false; render();
      }));
    });
    w.appendChild(row);
    if (S.lMode === "notities") { S.lMode = "kaarten"; setTimeout(function () { go("mijnzinnen"); }, 0); }
    if (S.lMode === "kaarten") w.appendChild(viewKaarten());
    else if (S.lMode === "quiz") w.appendChild(viewQuiz());
    else if (S.lMode === "patronen") w.appendChild(viewPatronen());
    else if (S.lMode === "voortgang") w.appendChild(viewLeerVoortgang());
    else if (S.lMode === "notities") w.appendChild(viewNotities());
    else if (S.lMode === "opdrachten") w.appendChild(viewOpdrachten());
    else w.appendChild(viewGrammatica());
    return w;
  }

  // ---------- Leren > Notities: eigen woorden en vertalingen, alleen op dit toestel ----------
  // Opslag: lijst { id, w (woord of zin), v (vertaling), n (notitie), t (tijd) }. Nieuwste bovenaan.
  function notLijst() { var l = store.get("notities", []); return Array.isArray(l) ? l : []; }
  function notInvoer(cls, waarde, plaats, meerRegels) {
    var i = document.createElement(meerRegels ? "textarea" : "input");
    if (!meerRegels) i.type = "text";
    i.className = "teach-input not-veld " + cls;
    i.value = waarde || ""; i.placeholder = plaats;
    i.setAttribute("aria-label", plaats);
    i.setAttribute("autocapitalize", "off"); i.setAttribute("spellcheck", "false");
    return i;
  }
  function viewNotities() {
    var w = el("div", "notities");
    var lijst = notLijst(), bewerk = S.notBewerk ? lijst.filter(function (x) { return x.id === S.notBewerk; })[0] : null;
    if (S.notBewerk && !bewerk) S.notBewerk = null;
    w.appendChild(el("div", "note", T("Schrijf woorden en zinnen op zoals jij ze wilt onthouden, met je eigen vertaling. Je notities blijven alleen op dit toestel.")));
    // formulier: nieuw of bewerken
    var f = el("div", "card not-form");
    f.appendChild(el("div", "sec-title", bewerk ? T("Notitie bewerken") : T("Nieuwe notitie")));
    var iw = notInvoer("not-w", bewerk ? bewerk.w : "", T("Woord of zin"));
    var iv = notInvoer("not-v", bewerk ? bewerk.v : "", T("Vertaling"));
    var inn = notInvoer("not-n", bewerk ? bewerk.n : "", T("Notitie (mag leeg blijven)"), true);
    f.appendChild(iw); f.appendChild(iv); f.appendChild(inn);
    var fout = el("div", "bad not-fout", "");
    f.appendChild(fout);
    function bewaar() {
      var wv = iw.value.trim(), vv = iv.value.trim(), nv = inn.value.trim();
      if (!wv) { fout.textContent = T("Vul een woord of zin in."); iw.focus(); return; }
      var l = notLijst();
      if (bewerk) l = l.map(function (x) { return x.id === bewerk.id ? { id: x.id, w: wv, v: vv, n: nv, t: x.t } : x; });
      else l.unshift({ id: "n" + Date.now() + Math.floor(Math.random() * 1000), w: wv, v: vv, n: nv, t: Date.now() });
      store.set("notities", l); S.notBewerk = null; S.notWis = null; render();
    }
    [iw, iv].forEach(function (x) { x.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); bewaar(); } }); });
    var rij = el("div", "chips");
    rij.appendChild(btn(T("Opslaan"), "primary small", bewaar));
    if (bewerk) rij.appendChild(btn(T("Annuleer"), "small", function () { S.notBewerk = null; render(); }));
    f.appendChild(rij);
    w.appendChild(f);
    if (!lijst.length) { w.appendChild(el("div", "gsp-uitleg", T("Nog geen notities. Je eerste notitie verschijnt hier."))); return w; }
    // zoeken
    var zoekVeld = null;
    if (lijst.length > 5) {
      zoekVeld = notInvoer("not-zoek", S.notZoek || "", T("Zoek in je notities"));
      zoekVeld.addEventListener("input", function () { S.notZoek = zoekVeld.value; toon(); });
      w.appendChild(zoekVeld);
    }
    w.appendChild(el("div", "oef-stat", lijst.length + " " + (lijst.length === 1 ? T("notitie") : T("notities"))));
    var box = el("div", "not-lijst");
    w.appendChild(box);
    function toon() {
      box.innerHTML = "";
      var q = (S.notZoek || "").toLowerCase().trim();
      var zicht = lijst.filter(function (x) { return !q || (x.w + " " + x.v + " " + x.n).toLowerCase().indexOf(q) >= 0; });
      if (!zicht.length) box.appendChild(el("div", "gsp-uitleg", T("Geen notities gevonden.")));
      zicht.forEach(function (x) {
        var c = el("div", "card not-item");
        var line = el("div", "line-row");
        var tx = el("div", "txt");
        tx.appendChild(el("div", "es", x.w));
        if (x.v) tx.appendChild(el("div", "nl", x.v));
        line.appendChild(tx);
        line.appendChild(speakBtn(x.w));
        c.appendChild(line);
        if (x.n) c.appendChild(el("div", "not-n", x.n));
        var r = el("div", "chips");
        r.appendChild(btn("✎ " + T("Bewerk"), "small", function () { S.notBewerk = x.id; S.notWis = null; render(); window.scrollTo(0, 0); }));
        var zeker = S.notWis === x.id;
        r.appendChild(btn(zeker ? T("Zeker? Tik om te verwijderen") : "🗑 " + T("Verwijder"), "small" + (zeker ? " not-zeker" : ""), function () {
          if (S.notWis === x.id) { store.set("notities", notLijst().filter(function (y) { return y.id !== x.id; })); S.notWis = null; if (S.notBewerk === x.id) S.notBewerk = null; }
          else S.notWis = x.id;
          render();
        }));
        c.appendChild(r);
        box.appendChild(c);
      });
    }
    toon();
    return w;
  }

  // Regels, Grammatica en Patronen horen bij elkaar: één tegel bij Naslag, drie tabjes
  function regelTabs(nu) {
    var l = [["regels", T("Regels")]];
    if (GRAMMAR.length) l.push(["grammatica", T("Grammatica")]);
    l.push(["patronen", T("Patronen")]);
    return subSeg(l, nu, function (k) { if (k === "regels") S.tab = "regels"; else { S.tab = "leren"; S.lMode = k; } });
  }
  // Kaart inklappen tot de titel; S.vouw onthoudt wat open staat zolang de app open is
  function vouwKaart(c, sleutel, open) {
    S.vouw = S.vouw || {};
    if (!(sleutel in S.vouw)) S.vouw[sleutel] = !!open;
    var titel = c.querySelector(".sec-title"), b = el("button", "vouw-kop"); b.type = "button"; b.textContent = titel.textContent;
    c.replaceChild(b, titel); c.classList.add("vouw");
    function zet() { c.classList.toggle("dicht", !S.vouw[sleutel]); b.setAttribute("aria-expanded", S.vouw[sleutel] ? "true" : "false"); }
    b.onclick = function () { S.vouw[sleutel] = !S.vouw[sleutel]; zet(); }; zet();
    return c;
  }
  // ---------- Regels ----------
  function viewRegels() {
    var w = el("div");
    if (!(S.regelFocus != null && S.oefen && S.oefen.scene)) w.appendChild(regelTabs("regels"));
    if (S.regelFocus != null && S.oefen && S.oefen.scene) {
      var tr = el("div", "chips");
      tr.appendChild(btn("← " + L(m("Terug naar het gesprek", "Back to the conversation", "Zurück zum Gespräch", "Retour à la conversation")), "small regel-terug", function () { S.regelFocus = null; S.gMode = "oefen"; go("gesprek"); }));
      w.appendChild(tr);
    }
    w.appendChild(el("div", "note", T("Lees een regel, bekijk de voorbeelden en doe de korte test. Tik op het luidsprekertje om een voorbeeld te horen.")));
    (REGEL_VOLGORDE || RULES.map(function (r, i) { return i; })).forEach(function (i, plek) {
      var r = RULES[i];
      if (REGEL_VOLGORDE && (plek === 0 || plek === REGEL_A1)) w.appendChild(el("h3", "regel-kop", plek === 0 ? "🌱 " + L(m("Begin hier", "Start here", "Fang hier an", "Commence ici")) + " (A1)" : "🌿 " + L(m("Daarna", "Next", "Danach", "Ensuite")) + " (A2)"));
      var c = el("div", "card");
      c.id = "regel-" + i;
      c.appendChild(el("div", "sec-title", L(r.titel)));
      c.appendChild(el("div", "", L(r.uitleg)));
      r.voorbeelden.forEach(function (v) {
        var line = el("div", "line-row");
        var tx = el("div", "txt");
        tx.appendChild(el("div", "es", v[0]));
        tx.appendChild(el("div", "nl", L(v[1])));
        line.appendChild(tx);
        line.appendChild(speakBtn(v[0]));
        c.appendChild(line);
      });
      c.appendChild(el("div", "nl", T("Test:") + " " + L(r.test.vraag)));
      var row = el("div", "chips");
      r.test.opties.forEach(function (o, oi) {
        var answered = S.rAns[i] !== undefined;
        var b = btn(L(o), answered && oi === r.test.juist ? "primary small" : "small", function () {
          if (S.rAns[i] !== undefined) return;
          S.rAns[i] = oi;
          mascotte(oi === r.test.juist);
          render();
        });
        b.disabled = answered;
        row.appendChild(b);
      });
      c.appendChild(row);
      if (S.rAns[i] !== undefined) {
        if (S.rAns[i] === r.test.juist) c.appendChild(el("div", "ok", T("Goed!")));
        else c.appendChild(el("div", "bad", T("Niet helemaal. Het juiste antwoord is:") + " " + L(r.test.opties[r.test.juist])));
      }
      if (S.regelFocus === i) (S.vouw = S.vouw || {})["r" + i] = true;
      w.appendChild(vouwKaart(c, "r" + i, plek === 0));
    });
    w.appendChild(btn(T("Opnieuw beginnen"), "", function () { S.rAns = {}; render(); }));
    return w;
  }

  // ---------- Vertaalvak (bovenaan, op elke pagina) ----------
  // Samengestelde zinnen ("ik stap uit de bus en loop naar huis", "als ik moe ben, ga ik naar bed"): ZIN.compound (zin-in.js)
  // knipt de zin op voegwoorden en komma's, vertaalt elk deel met dezelfde vertaler als hieronder en zet de delen weer aan elkaar.
  function ZIN_FIRST(from, to) { return typeof ZIN !== "undefined" && ZIN.compoundFirst ? ZIN.compoundFirst(from, to) : false; }
  function viaDelen(text, from, to, base) {
    if (typeof ZIN === "undefined" || !ZIN.compound || !ZIN.hasSplit(text, from)) return null;
    var r = null;
    try { r = ZIN.compound(text, from, to, function (s) { var x = base(s); return x && x.text && !x.about && !x.unsupported ? x.text : null; }); } catch (e) { r = null; }
    return r ? { text: capSent(r), grammar: true, parts: [], missing: [], delen: true } : null;
  }
  // Situatieboek (js/sit.js): een zin die precies in het boek staat, krijgt de vertaling uit het boek
  function sitDoel() { return (typeof IS_ES !== "undefined" && IS_ES) || typeof DOELC === "undefined" ? "es" : DOELC; }
  function sitVertaal(text, from, to) {
    if (typeof SIT === "undefined") return null;
    var v = SIT.vertaal(text, from, to);
    return v ? { text: v, grammar: true, parts: [], missing: [], whole: true, sit: true } : null;
  }
  function translateOneSit(text) { return sitVertaal(text, lang, sitDoel()) || translateOneBase(text); }
  function esToLangSit(text) { return sitVertaal(text, sitDoel(), lang) || esToLangBase(text); }
  // ---- Nazorg van een vertaling: foutsoorten die in elke richting terugkomen ----
  // 1. "werken" van een ding (de wifi werkt niet, de lift werkt) is functioneren, niet arbeiden:
  //    trabajar → funcionar, arbeiten → funktionieren, travailler → marcher. Alleen als het onderwerp een apparaat of voorziening is.
  var NZ_DING = {
    es: "wifi|wi-fi|internet|tel[eé]fono|m[oó]vil|ascensor|calefacci[oó]n|aire acondicionado|ducha|grifo|luz|luces|tele|televisi[oó]n|ordenador|port[aá]til|tarjeta|cajero|m[aá]quina|aparato|enchufe|cargador|llave|cerradura|mando|nevera|frigor[ií]fico|lavadora|horno|coche|freno|frenos|bater[ií]a|cargador|wc|v[aá]ter|cisterna|secador|microondas|radiador|timbre|puerta|ventana|app|aplicaci[oó]n|p[aá]gina|web|red|se[nñ]al|router|m[oó]dem|wifi",
    de: "wlan|wifi|internet|telefon|handy|smartphone|aufzug|lift|fahrstuhl|heizung|klimaanlage|dusche|wasserhahn|licht|fernseher|computer|laptop|karte|geldautomat|automat|maschine|ger[aä]t|steckdose|ladeger[aä]t|schl[uü]ssel|schloss|fernbedienung|k[uü]hlschrank|waschmaschine|ofen|auto|bremse|bremsen|akku|batterie|toilette|sp[uü]lung|f[oö]hn|mikrowelle|klingel|t[uü]r|fenster|app|seite|webseite|netz|router",
    fr: "wifi|wi-fi|internet|t[eé]l[eé]phone|portable|ascenseur|chauffage|climatisation|clim|douche|robinet|lumi[eè]re|t[eé]l[eé]|t[eé]l[eé]vision|ordinateur|carte|distributeur|machine|appareil|prise|chargeur|cl[eé]|serrure|t[eé]l[eé]commande|frigo|r[eé]frig[eé]rateur|four|voiture|frein|freins|batterie|toilettes|chasse d'eau|s[eè]che-cheveux|micro-ondes|sonnette|porte|fen[eê]tre|appli|application|site|r[eé]seau|routeur"
  };
  var NZ_WW = {
    es: [["trabajan", "funcionan"], ["trabaja", "funciona"], ["trabajaban", "funcionaban"], ["trabajaba", "funcionaba"], ["trabajó", "funcionó"], ["trabajaron", "funcionaron"], ["trabajado", "funcionado"], ["trabajar", "funcionar"], ["trabajando", "funcionando"], ["trabajará", "funcionará"]],
    de: [["arbeiten", "funktionieren"], ["arbeitet", "funktioniert"], ["arbeiteten", "funktionierten"], ["arbeitete", "funktionierte"], ["gearbeitet", "funktioniert"]],
    fr: [["travaillent", "marchent"], ["travaille", "marche"], ["travaillaient", "marchaient"], ["travaillait", "marchait"], ["travaillé", "marché"], ["travailler", "marcher"], ["travaillera", "marchera"]]
  };
  // tussen het ding en het werkwoord mogen alleen kleine woorden staan (een bezittelijk woord, "no", "ne", "nicht", "mehr")
  var NZ_KLEIN = { es: "(?:\\s+(?:no|ya|todav[ií]a|nunca|tampoco|bien|mal))*", de: "(?:\\s+(?:nicht|mehr|noch|schon|gut|wieder|immer))*", fr: "(?:\\s+(?:ne|n'|pas|plus|bien|toujours))*" };
  var NZ_LIDW = { es: "(?:el|la|los|las|mi|mis|tu|tus|su|sus|este|esta|ese|esa)", de: "(?:der|die|das|den|mein|meine|dein|deine|sein|seine|ihr|ihre|unser|unsere|euer|eure|dieser|diese|dieses)", fr: "(?:le|la|l'|les|mon|ma|mes|ton|ta|tes|son|sa|ses|notre|nos|votre|vos|ce|cet|cette)" };
  function nzWerken(t, naar) {
    if (!NZ_DING[naar] || !t) return t;
    var ding = "(?:" + NZ_DING[naar] + ")(?:s|en|e|n)?";
    NZ_WW[naar].forEach(function (p) {
      var ww = p[0], nieuw = p[1];
      // ding ... werkwoord ("El wifi no trabaja", "Das WLAN arbeitet nicht", "Le wifi ne travaille pas")
      var voor = new RegExp("(^|[\\s¿¡])(" + NZ_LIDW[naar] + "\\s*" + ding + NZ_KLEIN[naar] + "\\s+)" + ww + "(?![\\p{L}])", "giu");
      t = t.replace(voor, function (m, a, b) { return a + b + nieuw; });
      // werkwoord ... ding ("¿Trabaja el ascensor?", "Arbeitet das WLAN?", "Funktioniert … ") — direct erachter, zonder voorzetsel
      var na = new RegExp("(^|[\\s¿¡])" + ww + "(" + NZ_KLEIN[naar] + "\\s+" + NZ_LIDW[naar] + "\\s*" + ding + ")(?![\\p{L}])", "giu");
      t = t.replace(na, function (m, a, b) { var hoofd = m.charAt(a.length) === m.charAt(a.length).toUpperCase(); return a + (hoofd ? nieuw.charAt(0).toUpperCase() + nieuw.slice(1) : nieuw) + b; });
    });
    return t;
  }
  // 3. Nederlands "meer": "niet meer" is "no longer" (ne … plus, not anymore), "meer water" is "more water" (plus d'eau).
  function nzMeer(t, naar, bron, van) {
    if (van !== "nl" || !/\bmeer\b/i.test(bron || "")) return t;
    var nietMeer = /\b(niet|geen|nooit)\b[^.?!]*\bmeer\b/i.test(bron);
    if (naar === "fr") {
      t = t.replace(/\b(ne|n')(\s*\S+)\s+pas plus\b/gi, "$1$2 plus");
      t = t.replace(/\bplus (du|de la|des) /gi, "plus de ").replace(/\bplus de l'/gi, "plus d'");
    }
    if (naar === "en") {
      if (nietMeer && /(\bnot\b|n't\b|\bnever\b)/i.test(t) && / more\b/.test(t)) {
        t = t.replace(/ more\b(?! than)/, "").replace(/\s*([?.!]*)$/, function (m, p) { return " anymore" + p; });
      } else {
        t = t.replace(/(\b(?:want|need|like|have|bring|get|would like|'d like)\s+)(\w+) more(?=[?.!]|$)/i, "$1more $2");
      }
    }
    return t;
  }
  // 4. Nederlandse uitvoer: "meer langzaam" is "langzamer", "een koorts" is "koorts", "ontbijt hebben" is "ontbijten",
  //    "Ik ben niet zeker" is "Ik weet het niet zeker".
  var NZ_VERGR = { langzaam: "langzamer", snel: "sneller", duur: "duurder", goedkoop: "goedkoper", groot: "groter", klein: "kleiner", mooi: "mooier", warm: "warmer", koud: "kouder", makkelijk: "makkelijker", moeilijk: "moeilijker", rustig: "rustiger", luid: "luider", hard: "harder", zacht: "zachter", vroeg: "vroeger", laat: "later", lang: "langer", kort: "korter", ver: "verder", duidelijk: "duidelijker", lekker: "lekkerder", oud: "ouder", jong: "jonger", zwaar: "zwaarder", licht: "lichter", goed: "beter", dichtbij: "dichterbij", stil: "stiller", schoon: "schoner", veilig: "veiliger", belangrijk: "belangrijker", vaak: "vaker", hoog: "hoger", laag: "lager", breed: "breder", dik: "dikker", dun: "dunner", sterk: "sterker", zwak: "zwakker", druk: "drukker" };
  var NZ_KWAAL = "koorts|hoofdpijn|buikpijn|keelpijn|kiespijn|oorpijn|rugpijn|griep|diarree|honger|dorst|last van|jeuk";
  function nzNl(t) {
    t = t.replace(/\bmeer (\p{L}+)\b/gu, function (m, w) { var v = NZ_VERGR[w.toLowerCase()]; return v ? v : m; });
    t = t.replace(new RegExp("\\b(heb|hebt|heeft|hebben|had|hadden)( \\p{L}+)? een (" + NZ_KWAAL + ")\\b", "giu"), function (m, ww, mid, k) { return ww + (mid || "") + " " + k; });
    t = t.replace(/\b(wil|wilt|willen|heb|hebt|heeft|hebben|krijg|krijgt|neem|neemt|breng|brengt)((?: je| u| we| jullie| ik)?) (\p{L}+) meer(?=[?.!]|$)/giu, function (m, ww, wie, w) { return /^(het|niet|geen|dat|dit|hem|haar|ze|je|u|dan|nog|wel)$/i.test(w) ? m : ww + wie + " meer " + w; });
    t = t.replace(/\b(samen )?ontbijt hebben\b/g, "$1ontbijten").replace(/\blunch hebben\b/g, "lunchen");
    t = t.replace(/\b(ik|Ik) ben (niet )?zeker\b(?! van| dat)/g, function (m, ik, niet) { return ik + " weet het " + (niet || "") + "zeker"; });
    t = t.replace(/\b(Ben|ben) je zeker\?/g, function (m, b) { return (b === "Ben" ? "Weet" : "weet") + " je het zeker?"; });
    return t;
  }
  // 5. Foto's: "take a photo" (niet "do a photo"); plaats en tijd voor het voorwerp: "hier ein Foto machen", "hacer una foto aquí"
  function nzVolgorde(t, naar) {
    if (naar === "en") t = t.replace(/\b(do|does|did|doing|done)( a| an| some| the| this| that)? (photos?|pictures?|selfies?)\b/gi, function (m, w, d, f) { return { do: "take", does: "takes", did: "took", doing: "taking", done: "taken" }[w.toLowerCase()] + (d || "") + " " + f; });
    if (naar === "de") t = t.replace(/\b(ein|eine|einen) (\p{Lu}\p{L}*) (hier|da|dort|heute|morgen|jetzt)\b/gu, "$3 $1 $2");
    if (naar === "es") t = t.replace(/\b(hacer|sacar|tomar|hacerme|sacarme) (aquí|allí|ahí) (una|un|unas|unos) (\p{L}+)/gu, "$1 $3 $4 $2");
    return t;
  }
  function nazorg(r, naar, bron, van) {
    if (!r || !r.text || r.bank || r.whole || r.learned) return r;
    var t = nzMeer(nzWerken(r.text, naar), naar, bron, van);
    if (naar === "nl") t = nzNl(t);
    t = nzVolgorde(t, naar);
    // Engels "left" zonder voorwerp ("I left at eight") is vertrekken, niet gaan
    if (van === "en" && naar === "nl" && /\b(left|leaves|leave)\b(?! (my|your|his|her|our|their|the|a|an|it|him|me|them|us)\b)/i.test(bron || "")) t = t.replace(/\bgegaan\b/, "vertrokken").replace(/\bging\b/, "vertrok").replace(/\bgingen\b/, "vertrokken").replace(/\bga\b/, "vertrek").replace(/\bgaat\b/, "vertrekt");
    // de veiligheidscheck (terugvertalen) loopt op de zin van vóór de vervanging: die vertaler kent "funcionar" enz. niet altijd terug
    if (t !== r.text) { r.nzOrig = r.text; r.text = t; }
    return r;
  }
  // 2. Valt er een stuk van de zin weg ("een kaartje voor twee volwassenen" → "een kaartje")? Dan een waarschuwing.
  //    Een getal dat verdwijnt telt altijd; anders drie of meer inhoudswoorden achter elkaar die in de terugvertaling ontbreken.
  var NZ_GETAL = /^(\d+|een|twee|drie|vier|vijf|zes|zeven|acht|negen|tien|elf|twaalf|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|eins|zwei|drei|vier|fuenf|funf|sechs|sieben|acht|neun|zehn|elf|zwoelf|zwolf|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|doce)$/;
  var NZ_KLEINWOORD = /^(de|het|een|een|the|a|an|der|die|das|den|dem|des|ein|eine|einen|le|la|les|un|une|des|el|los|las|uno|una|en|and|und|et|y|of|or|oder|ou|o|is|ben|bent|zijn|am|are|is|bin|bist|ist|sind|suis|es|est|sommes|soy|eres|es|somos|ik|je|jij|u|hij|zij|ze|we|wij|i|you|he|she|it|we|they|ich|du|er|sie|es|wir|ihr|je|tu|il|elle|on|nous|vous|ils|elles|yo|tu|el|ella|nosotros|ustedes|me|mij|mi|mich|mir|moi|te|toi|dich|dir|ti|er|ook|too|also|auch|aussi|tambien|niet|not|nicht|pas|no|wel|toch|even|mal|nog|noch|encore|todavia|al|schon|deja|ya|dan|then|dann|alors|entonces|maar|but|aber|mais|pero|graag|please|bitte|plait|favor|alstublieft|alsjeblieft|hier|here|ici|aqui|daar|there|da|dort|la|alli|er|het|it|es|y|en)$/;
  function nzWeg(bronWoorden, terugWoorden) {
    var tel = {}; terugWoorden.forEach(function (w) { tel[w] = (tel[w] || 0) + 1; });
    var ontbreekt = bronWoorden.map(function (w) { if (tel[w]) { tel[w]--; return false; } return true; });
    var getal = bronWoorden.filter(function (w, i) { return ontbreekt[i] && NZ_GETAL.test(w) && w !== "een"; });
    if (getal.length) return getal;
    // drie of meer inhoudswoorden achter elkaar (gemeten: bij twee gaf dit te vaak een waarschuwing bij een goede vertaling)
    var run = [], beste = [];
    bronWoorden.forEach(function (w, i) {
      if (ontbreekt[i]) { if (!NZ_KLEINWOORD.test(w) || run.length) run.push(w); }
      else { if (run.filter(function (x) { return !NZ_KLEINWOORD.test(x); }).length >= 3 && run.length > beste.length) beste = run; run = []; }
    });
    if (run.filter(function (x) { return !NZ_KLEINWOORD.test(x); }).length >= 3 && run.length > beste.length) beste = run;
    while (beste.length && NZ_KLEINWOORD.test(beste[beste.length - 1])) beste.pop();
    return beste;
  }
  // Vooraf: "laten liggen/staan" (iets vergeten mee te nemen) en Engels "left my bag on the bus" zijn voor de vertaler "vergeten"
  function vooraf(t, van) {
    if (van === "nl") t = t.replace(/\b(heb|hebt|heeft|hebben|had|hadden)\b(.*?)\blaten (liggen|staan|hangen)\b/i, "$1$2vergeten");
    if (van === "en") t = t.replace(/\b(I|you|he|she|we|they|I've|I have|we've|we have)\s+left\s+(my|your|his|her|our|their|the|a)\s+/i, function (m, w, d) { return w + " forgot " + d + " "; });
    return t;
  }
  // "Ze komt" is zij (enkelvoud), "ze komen" is meervoud; de vertaler las "ze" altijd als meervoud
  var ZE_WH = /^(waar|wanneer|waarom|hoe|wat|wie|hoe laat|hoe lang|hoe oud)$/i, ZE_MV = /(en|aan|oen|ien|zijn)$/i;
  function zeEnkel(t) {
    var m = /^(\s*(?:(?:ja|nee|sorry|oké),?\s+)?)ze\s+([a-zë]+)/i.exec(t);
    if (m) return ZE_MV.test(m[2]) ? t : t.replace(/\b(z)e\b/i, "$1ij");
    m = /^\s*(?:(\S+(?: laat| lang| oud)?)\s+)?([a-zë]+)\s+ze\b/i.exec(t);
    if (m && /\?\s*$/.test(t) && (!m[1] || ZE_WH.test(m[1])) && !ZE_MV.test(m[2]) && (/t$/i.test(m[2]) || /^(is|kan|wil|mag|zal|zou|was|had|kwam|ging)$/i.test(m[2]))) return t.replace(/\bze\b/i, "zij");
    return t;
  }
  var NZ_TEL = "(dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|quince|veinte|treinta|[2-9]|[1-9][0-9]+)";
  // Fouten die in elke zin kunnen zitten; geeft null als de zin niet te redden is (liever geen vertaling dan een foute)
  function nazorgSoort(r, naar, bron, van) {
    if (!r || !r.text || r.whole || r.bouw) return r;
    var t = r.text;
    if (van === "nl") {
      if (/\b(mijn|je|jouw|haar|uw) man\b/i.test(bron)) t = naar === "es" ? t.replace(/\b(mi|tu|su) hombre\b/gi, "$1 marido") : naar === "fr" ? t.replace(/\b(mon|ton|son|votre) homme\b/gi, "$1 mari") : naar === "en" ? t.replace(/\b(my|your|her) man\b/gi, "$1 husband") : t;
      if (/\b(mijn|je|jouw|zijn|uw) vrouw\b/i.test(bron) && naar === "en") t = t.replace(/\b(my|your|his) woman\b/gi, "$1 wife");
    }
    if (naar === "es") t = t.replace(new RegExp("\\b" + NZ_TEL + " (año|mes|hora|día|semana|minuto)(?![\\wáéíóúñ])", "gi"), function (h, n, w) { return n + " " + (w === "mes" ? "meses" : w + "s"); });
    if (naar === "de") t = t.replace(/\bauf ((?:zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|\d+) (?:Minuten|Stunden|Tage|Wochen|Monate|Jahre)) gewartet/, "$1 gewartet");
    if (van === "nl" && naar === "es" && !r.bank) {
      var b = " " + String(bron).toLowerCase().replace(/[^a-zëéï ]/g, " ").replace(/\s+/g, " ").trim() + " ", uit = " " + t.toLowerCase().replace(/[¿¡?!.,;]/g, " ").replace(/\s+/g, " ").trim() + " ", kapot = false;
      // "Pago mañana usted": u is hier voorwerp, geen onderwerp
      if (/ (ik|we|wij|hij|jullie) (\S+ )*u /.test(b) && / usted /.test(uit) && !/ (a|con|de|para|por|en|sin|que|como|y) usted /.test(uit)) kapot = true;
      // het losse deel van een scheidbaar werkwoord letterlijk vertaald
      if (/ terug /.test(b) && / espalda /.test(uit) || / toe /.test(b) && / cerrad[oa] /.test(uit) || / mee /.test(b) && / usad[oa] /.test(uit) || / af /.test(b) && / apagad[oa] /.test(uit) || / weg /.test(b) && / camino /.test(uit) || / laten /.test(b) && / reglas /.test(uit)) kapot = true;
      // twee voornaamwoorden als losse woorden: "el me", "me digos"
      if (/ (el|la) (me|te|le|nos) (?!(han|ha|he) )/.test(uit) && !/ (en|a|de|por) (el|la) /.test(uit) || / (el|luego|mañana) tú $/.test(uit) || / me \S+[aeo]gos /.test(uit)) kapot = true;
      // ronde 18: "staat", "ligt" en "zit" zijn in het Spaans gewoon estar of hay, geen lichaamshouding
      if (/ (sta|staat|staan|lig|ligt|liggen|zit|zitten) /.test(b)) t = t.replace(/^(¿?)(No )?all[íi] est[áa]n? (?:de pie|sentad[oa]s?|tumbad[oa]s?) (?:a (?=nadie|alguien))?/i, function (h, c, no) { return c + (no ? "No hay " : "Hay "); }).replace(/(est(?:oy|ás|á|amos|án)) (?:de pie|sentad[oa]s?|tumbad[oa]s?)(?= )/i, "$1");
      if (kapot) return { text: null, parts: r.parts || [], missing: r.missing || [], unsupported: true };
    }
    if (t !== r.text) { r = Object.assign({}, r); r.text = t; }
    return r;
  }
  function translateOne(text) {
    var tz = lang === "nl" ? zeEnkel(text) : text;
    if (tz !== text) {   // een vaste zin met "ze" is al goed vertaald
      var r0 = vertaalEen(text), enk = { es: /^¿?ella /i, de: /^sie (?!sind )\S+[^n](?: |$)/i, fr: /^elle /i, en: /^she /i }[sitDoel()];
      if (r0 && r0.text && (r0.whole || r0.bank && !r0.bouw || enk && enk.test(r0.text))) return r0;
    }
    // "Waar woont ze?": de vraag met "zij" lukt vaak niet, met "hij" wel; daarna wordt hij weer zij
    if (tz !== text && /\?\s*$/.test(text) && /\bzij\b/i.test(tz)) {
      var rh = vertaalEen(tz.replace(/\bzij\b/i, "hij"));
      if (rh && rh.text) {
        var d = sitDoel(), t = rh.text, zo = { de: [/\ber\b/, "sie", /\bEr\b/, "Sie"], fr: [/\bil\b/, "elle", /\bIl\b/, "Elle"], en: [/\bhe\b/, "she", /\bHe\b/, "She"] }[d];
        if (zo) t = t.replace(zo[0], zo[1]).replace(zo[2], zo[3]); else if (d === "es") t = t.replace(/\bél\b/, "ella").replace(/(está \S+)o(\s*\??)$/i, "$1a$2");
        if (t !== rh.text || d === "es") { rh = Object.assign({}, rh); rh.text = t; return rh; }
      }
    }
    return vertaalEen(tz);
  }
  function vertaalEen(tz) { return nazorgSoort(nazorg(translateOneRuw(vooraf(tz, lang)), sitDoel(), tz, lang), sitDoel(), tz, lang); }
  // Zinnen die de app zelf kan ontleden en opbouwen (zinbouw.js): "Ik stuur ze u nu toe", "Ik heb haast"
  function bouwVertaal(text, van, naar) {
    if (typeof ZINBOUW === "undefined") return null;
    // een vaste zin van de zinsmodule gaat voor ("Hij belt zijn moeder op zondag" = los domingos)
    try { if (van === "nl" && typeof ZINC !== "undefined" && ZINC.NLIDX && ZINC.NLIDX[ZINC.normKey(text)]) return null; } catch (e) {}
    var t = ZINBOUW.vertaal(text, van, naar, { formeel: van !== "en" });
    return t ? { text: t, bank: true, bouw: true, grammar: true, parts: [], missing: [] } : null;
  }
  function translateOneRuw(text) {
    var r = translateOneSit(text);
    if (r && r.whole) return r;
    // Betekenisbank alleen voor hele zinnen, niet voor delen van een samengestelde zin
    var bk = bankVertaal(text, lang, sitDoel());
    if (bk) return bk;
    var zb = bouwVertaal(text, lang, sitDoel()); if (zb) return zb;
    var from = lang, to = "es";
    if (ZIN_FIRST(from, to)) { var d0 = viaDelen(text, from, to, translateOneSit); if (d0) return d0; }
    if (r && r.text) return r;
    return viaDelen(text, from, to, translateOneSit) || r;
  }
  // Woorden van meer dan één woord (post office, centro comercial) gaan als één woord door de vertaler
  function mwUit(r) {
    if (!r || typeof ALLEDAAGS_MW === "undefined") return r;
    if (r.text) r.text = ALLEDAAGS_MW.los(r.text);
    if (r.parts) r.parts.forEach(function (p) { if (p && typeof p === "object") Object.keys(p).forEach(function (k) { p[k] = ALLEDAAGS_MW.los(p[k]); }); });
    return r;
  }
  // Namen van winkels en ketens (McDonald's, Albert Heijn): eerst gewoon vertalen; staat de naam er dan niet goed in,
  // dan vertalen met een gewoon woord op de plaats van de naam en de naam daarna terugzetten (zie namen.js)
  function metNamen(fn, text, van, naar) {
    var r = fn(text);
    if (typeof NAMEN === "undefined") return r;
    var heel = !!(r && r.text && !r.unsupported);
    var info = NAMEN.zoek(text, van, !heel);
    if (!info) return r;
    if (heel && info.namen.every(function (x) { return r.text.toLowerCase().indexOf(x.naam.toLowerCase()) >= 0; })) return r;
    // een "naam" die in de zin met een kleine letter staat ("plus" in "Parle plus lentement") is een gewoon woord, geen merk:
    // dan blijft de gewone vertaling staan
    if (heel && info.namen.every(function (x) { var i = text.toLowerCase().indexOf(String(x.naam).toLowerCase()); return i >= 0 && text.charAt(i) === text.charAt(i).toLowerCase() && text.charAt(i) !== text.charAt(i).toUpperCase(); })) return r;
    var r2 = fn(info.text);
    if (r2 && r2.text && !r2.unsupported) {
      var t = NAMEN.terug(r2.text, info, naar);
      if (t) { r2.text = t; r2.whole = false; return r2; }
    }
    return r;
  }
  // Betekenisbank (betekenis.js): alledaagse zinnen met al hun gangbare vormen, in alle richtingen
  function bankVertaal(text, van, naar) {
    if (typeof BETEKENIS === "undefined") return null;
    var b = null;
    try { b = BETEKENIS.vertaal(text, van, naar, store.get("eigenGeslacht", "m") === "f" ? "f" : "m"); } catch (e) { b = null; }
    return b ? { text: b, bank: true, grammar: true, parts: [], missing: [] } : null;
  }
  function translateOneBase(text) {
    return metNamen(function (t) {
      if (typeof ALLEDAAGS_MW === "undefined") return translateOneKern(t);
      return mwUit(translateOneKern(ALLEDAAGS_MW.samen(t, lang)));
    }, text, lang, sitDoel());
  }
  function translateOneKern(text) {
    var t = clean(text);
    if (!t) return null;
    var hit = null;
    allItems().forEach(function (it) { if (!hit && clean(L(it.m)) === t) hit = it; });
    if (hit) return { text: hit.es, whole: true };
    // Zinnen: eerst de grammatica-module (Nederlands), daarna de vaste woordgroepen uit het woordenboek
    if (lang === "nl" && typeof NL_ES !== "undefined" && DICTS.nl) {
      var nes = NL_ES.translate(text, DICTS.nl, store.get("eigenGeslacht", "m") === "f" ? "f" : "m");
      if (nes) return { text: capSent(nes), grammar: true, parts: [], missing: [] };
    }
    // Engels, Duits, Frans: de zinsmodule (zin-*.js)
    if ((lang === "en" || lang === "de" || lang === "fr") && typeof ZIN !== "undefined") {
      var zes = null;
      try { zes = ZIN.toEs(text, lang, store.get("eigenGeslacht", "m") === "f" ? "f" : "m"); } catch (e) { zes = null; }
      if (zes) return { text: capSent(zes), grammar: true, parts: [], missing: [] };
    }
    var ph = PHRASES_BY_LANG[lang];
    if (ph[t] !== undefined) return { text: capSent(ph[t]), whole: true };
    // Lukt dat niet, dan alleen woord voor woord, geen zin
    var wb = wordByWord(t);
    return { text: null, parts: wb.parts, missing: wb.missing, unsupported: true };
  }

  // Meerdere zinnen in één vak: elke zin apart vertalen en de uitkomst op volgorde samenvoegen.
  function translateText(text) {
    var raw = String(text || "").trim();
    var sv = sitVertaal(raw, lang, sitDoel());
    if (sv) return sv;
    var reis = function (z) { var x = sitDoel() === "es" ? (typeof REISZIN !== "undefined" ? REISZIN.vertaal(z, lang) : null) : typeof OPENTAAL !== "undefined" ? OPENTAAL.vertaal(z, lang, sitDoel()) : null; return x ? { text: x, bank: true, reis: true, grammar: true, parts: [], missing: [] } : null; };
    var rz = reis(raw); if (rz) return rz;
    var parts = raw.replace(/([.!?…]+)\s+/g, "$1\u0001").split("\u0001").map(function (x) { return x.trim(); }).filter(function (x) { return clean(x); });
    if (parts.length < 2) return translateOne(text);
    var res = parts.map(function (p) { var r = reis(p) || translateOne(p); return r ? { src: p, text: r.text || null, reis: !!r.reis, vast: !!(r.whole || r.bank || r.learned), parts: r.parts || [], missing: r.missing || [] } : { src: p, text: null, parts: [], missing: [] }; });
    var ok = res.every(function (r) { return r.text; });
    return { text: ok ? res.map(function (r) { return r.text; }).join(" ") : null, grammar: ok, sentences: res, parts: [], missing: ok ? [] : [].concat.apply([], res.map(function (r) { return r.missing; })) };
  }

  // Hoofdletter aan het begin van een zin (ook na een ¿ of ¡)
  function capSent(s) { return String(s).replace(/^([¿¡]?)(\S)/, function (m, q, c) { return q + c.toUpperCase(); }); }

  // Onbekend woord in de eigen taal: vervoegde vorm (huurde -> huren) of samenstelling (keelpijn -> keel + pijn = dolor de garganta).
  function afgeleid(w, l, d) {
    if (typeof LEMMA === "undefined") return null;
    var bekend = function (x) { return d[x] !== undefined; };
    var lem = LEMMA.zoek(w, l, bekend);
    if (lem) return { v: d[lem], uitleg: lem };
    if (typeof SPLITS === "undefined") return null;
    var delen = SPLITS.splits(w, l, bekend);
    if (!delen) return null;
    var vert = delen.map(function (x) { return String(d[x]).split(/[;,\/]/)[0].trim(); });
    var kern = vert[vert.length - 1], rest = vert.slice(0, -1);
    return { v: kern + " de " + rest.reverse().join(" de "), uitleg: delen.join(" + ") };
  }
  function wordByWord(t) {
    var ph = PHRASES_BY_LANG[lang];
    var d = DICTS[lang];
    var words = t.split(" ");
    var out = [], parts = [], missing = [];
    var i = 0;
    while (i < words.length) {
      var matched = false;
      for (var n = 3; n >= 2 && !matched; n--) {
        if (i + n <= words.length) {
          var phrase = words.slice(i, i + n).join(" ");
          if (ph[phrase] !== undefined) {
            out.push(ph[phrase]); parts.push(phrase + " = " + ph[phrase]);
            i += n; matched = true;
          }
        }
      }
      if (matched) continue;
      var w = words[i];
      if (d[w] !== undefined) { out.push(d[w]); parts.push(w + " = " + d[w]); }
      else {
        var afg = afgeleid(w, lang, d);
        if (afg) { out.push(afg.v); parts.push(w + " = " + afg.v + " (" + afg.uitleg + ")"); }
        else { out.push("?"); parts.push(w + " = ?"); missing.push(w); }
      }
      i++;
    }
    fixSpanishArticles(out);
    return { parts: parts, missing: missing };
  }

  // Het lidwoord volgt het geslacht van het Spaanse woord erna (el película -> la película).
  // Een vuistregel: woorden op -a, -ción, -dad zijn vrouwelijk, behalve een paar uitzonderingen.
  function fixSpanishArticles(arr) {
    var masc = /(ma|pa|eta|ista)$/, exc = ["agua", "hambre", "alma", "arma", "aula", "águila", "hacha", "área", "día", "ancla"];
    function fem(w) {
      if (!w) return false;
      if (exc.indexOf(w) >= 0) return false;
      if (/^[aá]/.test(w) && exc.indexOf(w) >= 0) return false;
      return /(a|ción|sión|dad|tad|umbre|itud)$/.test(w) && !masc.test(w);
    }
    for (var i = 0; i < arr.length - 1; i++) {
      var nx = arr[i + 1], head = nx.split(" ")[0];
      if (arr[i] === "el" && fem(head)) arr[i] = "la";
      else if (arr[i] === "un" && fem(head)) arr[i] = "una";
      else if (arr[i] === "los" && /as$/.test(head)) arr[i] = "las";
    }
  }

  // Op het Gesprek-tabblad start de vertaalbox een nieuwe beurt van de gesprekspartner.
  // De zin is jouw eigen beurt (rechts). Daarna kan de gesprekspartner opnemen, met de andere manieren eronder.
  function startChatFromTop() {
    var vt = document.getElementById("vtxt");
    var raw = vt.value.trim();
    if (!raw) { S.note = T("Typ eerst iets."); render(); return; }
    if (samenKan() && gIkZegt(raw)) {
      S.chatStartTurn = S.convo[S.convo.length - 1]; vt.value = ""; document.getElementById("transOut").hidden = true; render(); scrollGesprekEnd(); return;
    }
    var r = translateText(raw);
    if (!r || !r.text) {
      S.note = (r && r.missing && r.missing.length)
        ? T("Niet in de lijst:") + " " + r.missing.join(", ")
        : T("Deze zin kan ik nog niet grammaticaal vertalen. Probeer een eenvoudiger zin.");
      render();
      return;
    }
    var t = { me: true, es: r.text, missing: (r.missing || []) };
    S.convo.push(t);
    S.chatStartTurn = t;
    S.note = "";
    vt.value = "";
    document.getElementById("transOut").hidden = true;
    render();
    scrollGesprekEnd();
  }

  // Valse vrienden: een korte, wegklikbare hint onder de vertaling, alleen als het lijkwoord in de taal van deze app zit
  function valseHint(box, bronTekst) {
    if (typeof valseVriendenInTekst !== "function") return;
    var doel = typeof DOEL !== "undefined" ? DOEL : "es";
    valseVriendenInTekst(bronTekst, lang, doel).forEach(function (v) {
      box.appendChild(el("div", "note", T("Let op: {w} betekent {b}, niet {l} ({bl}).").replace("{w}", v.woord).replace("{b}", v.betekenis).replace("{l}", v.lijkt_op).replace("{bl}", v.betekenis_lijkt_op)));
    });
    // Woorden met meer betekenissen (glasses = bril of glazen): toon de andere vertalingen
    if (typeof dubbelzinnigInTekst === "function") dubbelzinnigInTekst(bronTekst, lang, doel, lang).forEach(function (d) {
      box.appendChild(el("div", "note", T("Let op: {w} kan meer betekenen: {o}.").replace("{w}", d.woord).replace("{o}", d.opties)));
    });
  }

  // Veiligheidscheck: de vertaling teruggevertaald naar de taal van de gebruiker moet op de eigen zin lijken.
  // Geeft een getal van 0 (lijkt er niet op) tot 1 (gelijk); null als er niets te controleren valt.
  function zekerheid(bron, uit) {
    if (!uit || typeof BETEKENIS === "undefined") return null;
    var terug = null;
    // de controle blijft even streng als voorheen: zonder de nieuwe Nederlandse terugval (die maakt van een
    // verkeerde vertaling vaak een terugvertaling die er toch op lijkt)
    var nlAan = typeof ZINO !== "undefined" ? ZINO.nlAan : undefined;
    if (typeof ZINO !== "undefined") ZINO.nlAan = false;
    try { var rt = esToLang(uit); terug = rt && rt.text; } catch (e) { terug = null; }
    if (typeof ZINO !== "undefined") ZINO.nlAan = nlAan;
    if (!terug) return { score: 0, terug: null };
    var a = BETEKENIS.woorden(bron, lang), b = BETEKENIS.woorden(terug, lang);
    if (!a.length || !b.length) return { score: 0, terug: terug };
    var tel = {}, gelijk = 0;
    a.forEach(function (w) { tel[w] = (tel[w] || 0) + 1; });
    b.forEach(function (w) { if (tel[w]) { tel[w]--; gelijk++; } });
    return { score: Math.round(200 * gelijk / (a.length + b.length)) / 100, terug: terug };
  }
  // Gemeten op 952 beoordeelde vertalingen (tests/controleset.json): onder 0,5 is een vertaling vaak fout,
  // maar 1 op de 10 goede vertalingen scoort ook zo laag. Daarom tonen we de vertaling wel, met een waarschuwing.
  var ZEKER_GRENS = 0.5;
  function zekerNoot(box, bron, uit) {
    var z = zekerheid(bron, uit);
    if (!z) return null;
    if (z.score < ZEKER_GRENS) box.appendChild(el("div", "note onzeker", z.terug ? T("Let op: deze vertaling is misschien niet goed. Terugvertaald staat er: {t}").replace("{t}", "“" + z.terug + "”") : T("Let op: de app kon deze vertaling niet controleren. Lees hem extra goed na.")));
    var kwijt = samenMist(bron, uit);
    if (kwijt.length) { box.appendChild(samenMistNoot(kwijt)); z.score = Math.min(z.score, 0.4); }
    if (z.terug && !kwijt.length) {
      // komt een stuk van de zin in de terugvertaling niet terug (een getal, of drie of meer woorden)? Dan noemen we dat stuk
      var weg = nzWeg(BETEKENIS.woorden(bron, lang), BETEKENIS.woorden(z.terug, lang));
      if (weg.length) { box.appendChild(el("div", "note onzeker weg", T("Let op: dit deel van je zin staat misschien niet in de vertaling: {w}").replace("{w}", "“" + weg.join(" ") + "”"))); z.score = Math.min(z.score, ZEKER_GRENS - 0.01); }
    }
    return z.score;
  }
  // ---- Automatische vertaling op het toestel (js/berg.js) ----
  // Valt alleen in als de eigen vertaler geen vertaling heeft. Resultaten komen in beeld zonder de pagina opnieuw
  // te tekenen, zodat een half getypte zin in een tekstvak blijft staan.
  // Keuze bij Instellingen (bergOk): null = nog niet gekozen (de app biedt de download aan bij zo'n zin),
  // true = aan, false = uitgezet (dan biedt de app hem ook niet meer aan).
  var BERG_DOEL = "es";
  function bergKeuze() { return store.get("bergOk", null); }
  function bergAan() { return typeof BERG !== "undefined" && BERG.aan(lang, BERG_DOEL) && bergKeuze() !== false; }
  var bergWacht = [];
  function bergStatusTekst() {
    var st = BERG.staat();
    if (st.status === "bezig") return T("Downloaden… {a} van {b} MB").replace("{a}", BERG.mb(st.klaar)).replace("{b}", BERG.mb(st.totaal));
    if (st.status === "klaar") return T("Vertaalmodel staat op je telefoon. Werkt ook offline.");
    if (st.status === "fout") return T("Download mislukt. Controleer je internet en probeer opnieuw.");
    return "";
  }
  function bergKnopTekst() {
    var st = BERG.staat();
    if (st.status === "bezig" || st.status === "klaar") return bergStatusTekst();
    return T("Download vertaalmodel ({mb} MB, eenmalig)").replace("{mb}", st.totaal ? BERG.mb(st.totaal) : "50–100");
  }
  function bergDownload() {
    store.set("bergOk", true);
    var c = document.getElementById("bergOk"); if (c) c.checked = true;
    BERG.download().catch(function () {});
  }
  function bergNoot(res) {
    return res && res.vorm ? T("Let op: in de oorspronkelijke zin staat „{v}”. De automatische vertaling gebruikt misschien een andere aanspreekvorm (jij, u of jullie).").replace("{v}", res.vorm) : null;
  }
  function bergLabel(res) { return el("div", "note berg-label", T(res && res.viaEn === false ? "Automatische vertaling. Kan fouten bevatten." : "Automatische vertaling (via het Engels). Kan fouten bevatten.")); }
  // Wacht op het model of de vertaling en vult dan het blok; is het blok intussen weg, dan gebeurt er niets.
  function bergVraag(d, tekst, van, naar, vul, wacht) {
    var k = BERG.bekend(tekst, van, naar);
    if (k) { vul(k); return; }
    if (BERG.staat().status !== "klaar") { if (wacht) wacht(); bergWacht.push(function () { if (d.isConnected) bergVraag(d, tekst, van, naar, vul, wacht); }); return; }
    d.innerHTML = "";
    d.appendChild(el("div", "note", T("Automatische vertaling wordt gemaakt…")));
    BERG.vertaal(tekst, van, naar).then(function (res) { if (d.isConnected) vul(res); }, function () {
      if (!d.isConnected) return;
      d.innerHTML = ""; d.appendChild(el("div", "bad", T("Automatische vertaling mislukt.")));
    });
  }
  // ---- Samen vertalen: eigen vertaler en vertaalmodel vergelijken (js/samen.js) ----
  function samenKan() { return typeof SAMEN !== "undefined" && bergAan() && BERG.staat().status === "klaar"; }
  function samenNodig(r) { return !!(r && r.text && !r.whole && !r.bank && !r.learned && !r.sit && !(r.sentences && gVast(r))); }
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
  function samenDelen(t) { return String(t || "").trim().replace(/([.!?…]+)\s+/g, "$1\u0001").split("\u0001").map(function (x) { return x.trim(); }).filter(function (x) { return clean(x); }); }
  function samenVraag(bron, eigen, warn) {
    var dl = samenDelen(bron); if (dl.length < 2 || dl.length > 6) return samenVraag1(bron, eigen, warn);
    return dl.reduce(function (p, z) {
      return p.then(function (l) {
        var r = translateText(z), e = r && r.text ? r.text : "";
        if (e && gVast(r)) { l.push({ staat: "vast", eerst: "eigen", tekst: e, terug: z, onzeker: false, vreemd: [], mist: [], andere: null }); return l; }
        return samenVraag1(z, e, !!(e && samenWarn(z, r))).then(function (k) { l.push(k); return l; });
      });
    }, Promise.resolve([])).then(function (l) {
      var een = function (f) { return l.map(f).join(" "); }, heeft = function (s) { return l.some(function (k) { return k.staat === s; }); }, plat = function (n) { return [].concat.apply([], l.map(function (k) { return k[n] || []; })); };
      var ander = l.some(function (k) { return k.andere; });
      return { staat: heeft("verschil") ? "verschil" : heeft("zelfde") ? "zelfde" : heeft("alleen") ? "alleen" : "eens", eerst: l.some(function (k) { return k.eerst === "model"; }) ? "model" : "eigen",
        tekst: een(function (k) { return k.tekst; }), terug: een(function (k) { return k.terug; }), onzeker: l.some(function (k) { return k.onzeker; }), vreemd: plat("vreemd"), mist: plat("mist"), res: (l.filter(function (k) { return k.res; })[0] || {}).res,
        andere: ander ? { tekst: een(function (k) { return (k.andere || k).tekst; }), terug: een(function (k) { return (k.andere || k).terug; }), vreemd: [], mist: [] } : null };
    });
  }
  function samenVraag1(bron, eigen, warn) {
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
  function bergBlok(tekst, van, naar) {
    var d = el("div", "berg");
    bergVraag(d, tekst, van, naar, function (res) {
      d.innerHTML = "";
      d.appendChild(el("div", naar === BERG_DOEL ? "es" : "sentence-tr", res.text));
      d.appendChild(bergLabel(res));
      var n = bergNoot(res); if (n) d.appendChild(el("div", "note onzeker", n));
      if (naar === BERG_DOEL && samenKan()) samenVraag(tekst, "", false).then(function (k) {
        var na = d.querySelector(".berg-label") || d.firstChild; if (!d.isConnected || !na) return;
        var t = samenTerug(k.terug); na.parentNode.insertBefore(t, na.nextSibling);
        if (k.mist.length) t.parentNode.insertBefore(samenMistNoot(k.mist), t.nextSibling);
        if (k.vreemd.length || k.onzeker) t.parentNode.insertBefore(k.vreemd.length ? samenVreemdNoot(k.vreemd) : el("div", "note onzeker", samenLet()), t.nextSibling);
      }, function () {});
      var row = el("div", "row"); if (naar === BERG_DOEL) row.appendChild(toonKnop(res.text, tekst, true)); row.appendChild(naar === BERG_DOEL ? speakBtn(res.text) : speakEigenBtn(res.text));
      row.appendChild(naar === BERG_DOEL ? sterKnop(res.text, tekst) : sterKnop(tekst, res.text)); d.appendChild(row);
      d.appendChild(meldBlok({ zin: tekst, vert: res.text, van: van, naar: naar, bron: "automatisch" }));
    }, function () {
      d.innerHTML = "";
      d.appendChild(el("div", "note", T("De app heeft hier zelf geen vertaling voor. Een vertaalmodel op je telefoon kan dat wel.")));
      var b = btn(bergKnopTekst(), "small berg-dl", bergDownload);
      b.disabled = BERG.staat().status === "bezig";
      d.appendChild(b);
    });
    return d;
  }
  // Instellingen: vinkje en status
  function bergInst() {
    var c = document.getElementById("bergOk"), p = document.getElementById("bergStatus");
    if (!c) return;
    var rij = c.closest(".setrow");
    if (rij) rij.hidden = typeof BERG === "undefined" || !BERG.aan(lang, BERG_DOEL);
    c.checked = bergKeuze() === true;
    if (p) { var t = c.checked ? bergStatusTekst() : ""; p.textContent = t; p.hidden = !t; }
  }
  if (typeof BERG !== "undefined") BERG.opWijziging(function (st) {
    bergInst();
    var t = bergKnopTekst();
    Array.prototype.forEach.call(document.querySelectorAll(".berg-dl"), function (b) { b.textContent = t; b.disabled = st.status === "bezig"; });
    if (st.status === "klaar") { var w = bergWacht; bergWacht = []; w.forEach(function (f) { f(); }); }
    // Aangezet, maar voor deze taal nog niet gedownload (bijv. na een taalwissel): meteen ophalen
    if (st.status === "geen" && bergKeuze() === true) BERG.download().catch(function () {});
  });

  // ---- Foutmeldingen: verkeerd vertaalde zinnen verzamelen en zelf mailen ----
  // De app bewaart meldingen op het toestel (opslag "meldingen"). Staan er meldingen klaar, dan volgt elke dag om
  // 18:50 (klok van het toestel) een herinnering zodra de app open is. Versturen gaat met de eigen mailapp
  // (mailto), zodat de gebruiker ziet wat er verstuurd wordt. Geen server, geen kosten.
  var MELD_ADRES = "speechpartner404@gmail.com", MELD_TIJD = 18 * 60 + 50;
  var MELD_REDENEN = [["betekenis", m("De betekenis klopt niet", "The meaning is wrong", "Die Bedeutung stimmt nicht", "Le sens est faux")], ["aanspreek", "Jij, u of jullie"],
    ["onnatuurlijk", m("Klinkt onnatuurlijk", "Sounds unnatural", "Klingt unnatürlich", "Ça ne sonne pas naturel")], ["grammatica", "Grammatica of spelling"], ["anders", "Iets anders"]];
  // 5.6: bij een foute vertaling: zit de fout in de zin in de doeltaal of in de vertaling?
  var MELD_KANT = [["zin", m("In de zin", "In the sentence", "Im Satz", "Dans la phrase")], ["vertaling", m("In de vertaling", "In the translation", "In der Übersetzung", "Dans la traduction")], ["weet", m("Weet ik niet", "Not sure", "Weiß ich nicht", "Je ne sais pas")]];
  // 5.5: melden kan ook in elk les-, leer- en gespreksonderdeel. Dan gaat het om de inhoud van de oefening.
  var MELD_REDENEN_LES = [["vertaling", m("De vertaling", "The translation", "Die Übersetzung", "La traduction")], ["uitleg", m("De uitleg", "The explanation", "Die Erklärung", "L'explication")],
    ["antwoord", m("Het goede antwoord", "The correct answer", "Die richtige Antwort", "La bonne réponse")], ["anders", m("Iets anders", "Something else", "Etwas anderes", "Autre chose")]];
  function meldLijst() { var l = store.get("meldingen", []); return Array.isArray(l) ? l : []; }
  function meldBewaar(m) {
    var l = meldLijst().filter(function (x) { return m.les || !(x.zin === m.zin && x.vert === m.vert); });
    m.d = new Date().toISOString().slice(0, 10); m.v = APP_VERSION;
    l.push(m);
    store.set("meldingen", l.slice(-200));
    meldInst();
  }
  // Knop "Meld fout" die zich bij een tik ontvouwt tot een klein formulier. info: { zin, vert, van, naar, bron }
  // Een open meldformulier blijft open als de pagina opnieuw getekend wordt (bijv. door een download op de achtergrond):
  // de app onthoudt welk formulier open stond, de gekozen reden en wat je al had getypt.
  var meldOpenNu = null;
  function meldBlok(info, goed, les, opts) {
    opts = opts || {};
    var d = el("div", "meld" + (les ? " meld-les" : "")), sleutel = (les ? "les|" : "") + info.bron + "|" + info.zin + "|" + info.vert;
    function knop() { if (meldOpenNu && meldOpenNu.k === sleutel) meldOpenNu = null; if (opts.open && opts.dicht) { opts.dicht(); return; } d.innerHTML = ""; d.appendChild(btn(les ? "⚑ " + (document.querySelector("#view .btn.vlag") ? L(m("Iets anders melden", "Report something else", "Etwas anderes melden", "Signaler autre chose")) : L(m("Meld een fout", "Report a mistake", "Fehler melden", "Signaler une erreur"))) : "⚑ " + T("Meld fout"), "small meld-knop", formulier)); }
    function formulier() {
      d.innerHTML = "";
      if (!meldOpenNu || meldOpenNu.k !== sleutel) meldOpenNu = { k: sleutel, keuze: null, kant: null, tekst: goed || "" };
      var mo = meldOpenNu;
      var f = el("div", "meld-form");
      if (!les && !opts.zonderWat) {
        // wat je meldt: de zin en de vertaling, zodat je ziet waar het over gaat (in het venster met meer zinnen staat dat er al)
        var wat = el("div", "meld-wat");
        var zDoel = info.naar === BERG_DOEL ? info.vert : info.zin, zEigen = info.naar === BERG_DOEL ? info.zin : info.vert;
        wat.appendChild(el("div", "es", zDoel));
        wat.appendChild(el("div", "nl", zEigen));
        f.appendChild(wat);
      }
      f.appendChild(el("div", "nl meld-vraag", (les ? "" : "1. ") + T("Wat klopt er niet?")));
      var keuze = mo.keuze, ch = el("div", "chips");
      (les ? MELD_REDENEN_LES : MELD_REDENEN).forEach(function (r) {
        var b = btn(typeof r[1] === "string" ? T(r[1]) : L(r[1]), "small" + (keuze === r[0] ? " primary" : ""), function () {
          keuze = r[0]; mo.keuze = keuze;
          Array.prototype.forEach.call(ch.children, function (x) { x.classList.remove("primary"); });
          b.classList.add("primary");
        });
        b.setAttribute("data-reden", r[0]);
        ch.appendChild(b);
      });
      f.appendChild(ch);
      var kant = mo.kant;
      if (!les) {
        f.appendChild(el("div", "nl meld-vraag", "2. " + L(m("Waar zit de fout?", "Where is the mistake?", "Wo ist der Fehler?", "Où est l'erreur ?"))));
        var kch = el("div", "chips");
        MELD_KANT.forEach(function (r) {
          var b = btn(L(r[1]), "small" + (kant === r[0] ? " primary" : ""), function () {
            kant = r[0]; mo.kant = kant;
            Array.prototype.forEach.call(kch.children, function (x) { x.classList.remove("primary"); });
            b.classList.add("primary");
          });
          b.setAttribute("data-kant", r[0]);
          kch.appendChild(b);
        });
        f.appendChild(kch);
        f.appendChild(el("div", "nl meld-vraag", "3. " + L(m("Hoe moet het wel? (als je het weet)", "What should it be? (if you know)", "Wie sollte es sein? (wenn du es weißt)", "Que faudrait-il ? (si tu le sais)"))));
      }
      var inp = el("input", "meld-goed");
      inp.type = "text"; inp.value = mo.tekst;
      inp.addEventListener("input", function () { mo.tekst = inp.value; });
      inp.placeholder = les ? L(m("Wat klopt er niet? Wat moet het zijn?", "What's wrong? What should it be?", "Was stimmt nicht? Wie sollte es sein?", "Qu'est-ce qui ne va pas ? Que faudrait-il ?")) : T("Goede vertaling (als je die weet)");
      f.appendChild(inp);
      var rij = el("div", "chips");
      rij.appendChild(btn(T("Bewaar melding"), "small primary meld-bewaar", function () {
        meldBewaar({ zin: info.zin, vert: info.vert, van: info.van, naar: info.naar, bron: info.bron, reden: keuze || "anders", goed: inp.value.trim(), les: les ? 1 : 0, kant: les ? undefined : (kant || "weet") });
        window.SP_MELD_BEWAARD = (window.SP_MELD_BEWAARD || 0) + 1;   // voor de test
        meldOpenNu = null;
        d.innerHTML = "";
        d.appendChild(el("div", "note meld-klaar", T("Melding bewaard. Om 18:50 krijg je een herinnering om je meldingen te versturen.")));
        if (opts.naBewaar) opts.naBewaar(d);
      }));
      rij.appendChild(btn(T("Annuleer"), "small", knop));
      f.appendChild(rij);
      d.appendChild(f);
    }
    if (opts.open || (meldOpenNu && meldOpenNu.k === sleutel)) formulier(); else knop();
    return d;
  }
  // De mail: leesbaar voor de gebruiker, met per melding een vaste regel [van>naar · bron · reden · datum · versie]
  function meldMail(lijst) {
    var kop = document.title + " " + APP_VERSION, regels = [kop, ""], n = 0;
    for (var i = 0; i < lijst.length; i++) {
      var m = lijst[i];
      var blok = [(i + 1) + ". [" + m.van + ">" + m.naar + " · " + m.bron + " · " + m.reden + " · " + m.d + " · " + m.v + "]",
        T("Zin") + ": " + m.zin, (m.les ? "Waar" : T("Vertaling")) + ": " + m.vert];
      if (m.kant) blok.push("Fout in: " + ({ zin: "de zin", vertaling: "de vertaling", weet: "weet niet" }[m.kant] || m.kant));
      if (m.goed) blok.push((m.les ? "Opmerking" : T("Goede vertaling")) + ": " + m.goed);
      var proef = regels.concat(blok, [""]);
      if (n && encodeURIComponent(proef.join("\n")).length > 6000) break;   // lange mails: de rest in een volgende
      regels = proef; n++;
    }
    var onderwerp = T("Foutmeldingen") + " – " + kop + " (" + n + ")";
    return { n: n, href: "mailto:" + MELD_ADRES + "?subject=" + encodeURIComponent(onderwerp) + "&body=" + encodeURIComponent(regels.join("\n")) };
  }
  function meldKaart(tekst, knoppen) {
    var oud = document.getElementById("meldKaart"); if (oud) oud.parentNode.removeChild(oud);
    var k = el("div", "meld-kaart"); k.id = "meldKaart"; k.setAttribute("role", "dialog");
    k.appendChild(el("div", "meld-tekst", tekst));
    var r = el("div", "chips");
    knoppen.forEach(function (x) {
      r.appendChild(btn(x[0], "small" + (x[2] ? " primary" : ""), function () { if (k.parentNode) k.parentNode.removeChild(k); x[1](); }));
    });
    k.appendChild(r);
    document.body.appendChild(k);
  }
  function meldVerstuur() {
    var lijst = meldLijst(); if (!lijst.length) return;
    var m = meldMail(lijst);
    window.SP_MELD_LAATSTE = m.href;   // voor de test
    var a = document.createElement("a"); a.href = m.href; a.style.display = "none";
    document.body.appendChild(a); a.click(); a.parentNode.removeChild(a);
    store.set("meldHerinnerd", meldDag());
    meldKaart(T("Je mailapp opent met je meldingen. Is de mail verstuurd?"), [
      [T("Ja, verstuurd"), function () {
        store.set("meldingen", meldLijst().slice(m.n)); meldInst();
        var rest = meldLijst().length;
        if (rest) meldKaart(T("Er staan er nog {n} klaar voor een volgende mail.").replace("{n}", rest), [[T("Verstuur"), meldVerstuur, true], [T("Later"), function () {}]]);
      }, true],
      [T("Nog niet"), function () {}]
    ]);
  }
  function meldDag() { var d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
  function meldNaTijd() { var d = new Date(); return d.getHours() * 60 + d.getMinutes() >= MELD_TIJD; }
  // Herinnering: één keer per dag, na 18:50, alleen als er meldingen klaarstaan
  function meldHerinner() {
    var n = meldLijst().length;
    if (!n || !meldNaTijd() || store.get("meldHerinnerd", "") === meldDag() || document.getElementById("meldKaart")) return;
    if (document.getElementById("spSplash")) { setTimeout(meldHerinner, 1500); return; }
    store.set("meldHerinnerd", meldDag());
    meldKaart(n === 1 ? T("Je hebt 1 foutmelding klaarstaan. Wil je die nu versturen?") : T("Je hebt {n} foutmeldingen klaarstaan. Wil je ze nu versturen?").replace("{n}", n),
      [[T("Verstuur"), meldVerstuur, true], [T("Later"), function () {}]]);
  }
  var meldTimer = null;
  function meldPlan() {
    clearTimeout(meldTimer);
    var nu = new Date(), t = new Date(nu.getTime());
    t.setHours(Math.floor(MELD_TIJD / 60), MELD_TIJD % 60, 0, 0);
    if (t <= nu) t.setDate(t.getDate() + 1);
    meldTimer = setTimeout(function () { meldHerinner(); meldPlan(); }, t - nu + 1000);
  }
  // Instellingen: aantal, versturen en wissen
  function meldInst() {
    var st = document.getElementById("meldStatus"); if (!st) return;
    var n = meldLijst().length;
    st.textContent = T("Foutmeldingen klaar om te versturen: {n}").replace("{n}", n);
    ["meldVerstuur", "meldWis"].forEach(function (id) { var b = document.getElementById(id); if (b) b.hidden = !n; });
    meldLijstInst(st);
  }
  // 5.6: op elke kaart met een vertaling rechtsboven een vlaggetje. Tik erop: een venster om precies die vertaling te
  // melden (bij meer zinnen op de kaart kies je eerst welke). Een gemelde vertaling heeft een rood vlaggetje.
  function vlagGemeld(regels) { var l = meldLijst(); return regels.some(function (r) { return l.some(function (x) { return x.zin === r[0] && x.vert === r[1]; }); }); }
  function vlagOp(card, regels, bron) {
    regels = (regels || []).filter(function (r) { return r && r[0] && r[1]; });
    if (!regels.length) return null;
    card.classList.add("heeft-vlag");
    card._vlagRegels = regels;
    // dezelfde knop als "⚑ Meld een fout" onderaan de pagina (gewone kleine knop van de app), alleen met het vlaggetje
    var b = el("button", "btn small vlag" + (vlagGemeld(regels) ? " gemeld primary" : ""));
    b.type = "button";
    b.textContent = "⚑";
    b.title = L(m("Vertaling klopt niet", "Translation is wrong", "Übersetzung stimmt nicht", "La traduction est fausse"));
    b.setAttribute("aria-label", b.title);
    b.addEventListener("click", function (e) { e.stopPropagation(); e.preventDefault(); S.vlag = { regels: card._vlagRegels, bron: bron, i: card._vlagRegels.length > 1 ? -1 : 0 }; meldOpenNu = null; render(); });
    b.addEventListener("keydown", function (e) { e.stopPropagation(); });
    // in de kop van de kaart (naast "Jij" of "De ander"), anders in een eigen regel bovenaan
    var kop = card.querySelector(":scope > .sit-wie");
    if (kop) { kop.classList.add("met-vlag"); kop.appendChild(b); }
    else { var rij = el("div", "vlag-rij"); rij.appendChild(b); card.insertBefore(rij, card.firstChild); }
    return b;
  }
  function vlagSheet() {
    var v = S.vlag, bg = el("div", "sheet-bg vlag-bg");
    function dicht() { S.vlag = null; meldOpenNu = null; render(); }
    bg.addEventListener("click", function (e) { if (e.target === bg) dicht(); });
    var sh = el("div", "sheet card vlag-sheet");
    sh.setAttribute("role", "dialog"); sh.setAttribute("aria-modal", "true");
    var kop = el("div", "sheet-kop");
    kop.appendChild(el("div", "sec-title", "⚑ " + L(m("Foute vertaling melden", "Report a wrong translation", "Falsche Übersetzung melden", "Signaler une traduction fausse"))));
    var x = btn("✕", "small sheet-dicht", dicht); x.setAttribute("aria-label", T("Sluiten"));
    kop.appendChild(x);
    sh.appendChild(kop);
    if (v.regels.length > 1) {
      sh.appendChild(el("div", "nl meld-vraag", L(m("Welke zin wil je melden?", "Which sentence do you want to report?", "Welchen Satz willst du melden?", "Quelle phrase veux-tu signaler ?"))));
      v.regels.forEach(function (r, i) {
        var k = el("button", "vlag-keus" + (v.i === i ? " gekozen" : ""));
        k.type = "button";
        k.appendChild(el("div", "es", (i ? T("Of:") + " " : "") + r[0]));
        k.appendChild(el("div", "nl", r[1]));
        k.setAttribute("data-vlag-i", i);
        k.addEventListener("click", function () { v.i = i; meldOpenNu = null; render(); });
        sh.appendChild(k);
      });
    }
    if (v.i >= 0) {
      var r = v.regels[v.i];
      sh.appendChild(meldBlok({ zin: r[0], vert: r[1], van: BERG_DOEL, naar: lang, bron: v.bron }, "", false, {
        open: true, dicht: dicht, zonderWat: v.regels.length > 1,
        naBewaar: function (d) { d.appendChild(btn(L(m("Klaar", "Done", "Fertig", "Terminé")), "primary small vlag-klaar", dicht)); }
      }));
    }
    bg.appendChild(sh);
    return bg;
  }
  function meldLes(bron, zin, waar) { return meldBlok({ zin: zin || "", vert: waar || "", van: lang, naar: BERG_DOEL, bron: bron }, "", true); }
  // Waar ben je? Een korte beschrijving van het onderdeel op het scherm, voor bij de melding
  function meldWaar() {
    var d = [S.tab];
    if (S.build) d = ["bouwen", "builder"];
    if (S.tab === "leren") {
      d.push(S.lMode || "");
      if (S.lMode === "opdrachten" && S.opd && S.opd.scene) d.push(S.opd.scene, "stap " + (S.opd.stap + 1) + " " + (OPD_STAPPEN[S.opd.stap] || ""), "keer " + (S.opd.n + 1));
    }
    if (S.tab === "gesprek") { d.push(S.gMode || ""); if (S.gMode === "oefen" && S.oefen && S.oefen.scene) d.push(S.oefen.scene, "niveau " + S.oefen.versie, "beurt " + (S.oefen.beurt + 1)); }
    return d.filter(Boolean).join(" · ");
  }
  // De eerste zin in de doeltaal die op het scherm staat (zo weten we welke oefening het is)
  function meldZinOpScherm() {
    var v = document.getElementById("view"), e = v && v.querySelector(".chat-b.partner .chat-es, .opd .chat-es, .big-es, .card .es, .chat-es");
    return e ? e.textContent.trim().slice(0, 200) : "";
  }
  var MELD_GEEN = { info: 1, shop: 1, nood: 1, noodbel: 1, mijnzinnen: 1 };
  function meldPagina() {
    if (MELD_GEEN[S.tab] || (S.tab === "gesprek" && S.gMode !== "oefen")) return null;
    var k = el("div", "meld-pagina");
    k.appendChild(meldLes(S.build ? "bouwen" : S.tab, "", ""));
    // de beschrijving pas bij het bewaren invullen: dan staat de juiste oefening op het scherm
    var b = k.querySelector(".meld-knop");
    k.addEventListener("click", function (e) {
      var bw = e.target.closest && e.target.closest(".meld-bewaar");
      if (bw) { var l = meldLijst(); if (l.length && !l[l.length - 1].vert) { l[l.length - 1].vert = meldWaar(); l[l.length - 1].zin = l[l.length - 1].zin || meldZinOpScherm(); store.set("meldingen", l); } }
    });
    return k;
  }
  // 5.5: bij Instellingen de meldingen zelf zien: per melding wat, waar en wanneer, en er één verwijderen
  var meldOpen = false, meldWeg = -1;
  function meldLijstInst(st) {
    var box = document.getElementById("meldLijst");
    if (!box) { box = el("div", "meld-lijst"); box.id = "meldLijst"; var na = st.parentNode; na.parentNode.insertBefore(box, na.nextSibling); }
    box.innerHTML = "";
    var l = meldLijst(); if (!l.length) { meldOpen = false; return; }
    box.appendChild(btn((meldOpen ? "▴ " : "▾ ") + L(m("Bekijk je meldingen", "View your reports", "Deine Meldungen ansehen", "Voir tes signalements")) + " (" + l.length + ")", "small meld-toon", function () { meldOpen = !meldOpen; meldWeg = -1; meldInst(); }));
    if (!meldOpen) return;
    l.forEach(function (x, i) {
      var r = el("div", "meld-item");
      r.appendChild(el("div", "meld-item-kop", (i + 1) + ". " + x.d + " · " + x.bron + " · " + x.reden));
      if (x.zin) r.appendChild(el("div", "meld-item-zin", x.zin));
      if (x.vert) r.appendChild(el("div", "meld-item-vert", (x.les ? L(m("Waar", "Where", "Wo", "Où")) : T("Vertaling")) + ": " + x.vert));
      if (x.kant) { var kk = MELD_KANT.filter(function (q) { return q[0] === x.kant; })[0]; r.appendChild(el("div", "meld-item-kant", L(m("Fout in", "Mistake in", "Fehler in", "Erreur dans")) + ": " + (kk ? L(kk[1]).replace(/^(In de|In the|Im|In der|Dans la) /i, "") : x.kant))); }
      if (x.goed) r.appendChild(el("div", "meld-item-goed", (x.les ? L(m("Opmerking", "Comment", "Anmerkung", "Remarque")) : T("Goede vertaling")) + ": " + x.goed));
      var weg = btn(meldWeg === i ? L(m("Zeker? Tik nog eens", "Sure? Tap again", "Sicher? Noch einmal tippen", "Sûr ? Touche encore")) : "🗑 " + L(m("Verwijder", "Delete", "Löschen", "Supprimer")), "small meld-weg" + (meldWeg === i ? " zeker" : ""), function () {
        if (meldWeg !== i) { meldWeg = i; meldInst(); return; }
        var nu = meldLijst(); nu.splice(i, 1); store.set("meldingen", nu); meldWeg = -1; meldInst();
      });
      r.appendChild(weg);
      box.appendChild(r);
    });
  }
  window.SP_MELD = { lijst: meldLijst, herinner: meldHerinner, mail: function () { return meldMail(meldLijst()); } };

  // ======== Indeling in drie delen, introductie, Mijn zinnen, Herhalen en Vandaag (dagdoel, reeks, reisplan) ========
  // ---- Drie hoofddelen in plaats van een lange rij tabbladen: Zeggen, Oefenen en Begrijpen ----
  // Indeling 6.0: vier delen, elk met één doel. Leren, Vandaag en Naslag hebben één beginpagina (hub); wat je daar
  // opent, krijgt bovenaan een knop terug naar die beginpagina in plaats van een rij tabjes.
  var DELEN = [
    { id: "praten", icoon: "🗣️", naam: m("Praten", "Talk", "Sprechen", "Parler"), tabs: ["gesprek", "zinnen"], extra: ["reageren", "camera"] },
    { id: "leren", icoon: "🎓", naam: m("Leren", "Learn", "Lernen", "Apprendre"), tabs: ["leerpad"], hub: "leerpad", extra: ["uitspraak", "leren"] },
    { id: "vandaag", icoon: "📅", naam: m("Vandaag", "Today", "Heute", "Aujourd'hui"), tabs: ["vandaag"], hub: "vandaag" },
    { id: "naslag", icoon: "📖", naam: m("Naslag", "Look up", "Nachschlagen", "Référence"), tabs: ["naslag"], hub: "naslag", extra: ["regels", "bouwen", "onderwerpen", "mijnzinnen"] }
  ];
  function deelVan(tab) {
    // oefengesprekken en opdrachten horen bij Leren, ook als je ze via een andere knop opent
    if ((tab === "leren" && S.lMode === "opdrachten") || (tab === "gesprek" && S.gMode === "oefen")) return DELEN[1];
    if (tab === "leren" && (S.lMode === "grammatica" || S.lMode === "patronen")) return DELEN[3];
    if (tab === "onderwerpen" && S.onTab === "oefenen") return DELEN[1];
    for (var i = 0; i < DELEN.length; i++) if (DELEN[i].tabs.indexOf(tab) >= 0) return DELEN[i];
    for (var k = 0; k < DELEN.length; k++) if ((DELEN[k].extra || []).indexOf(tab) >= 0) return DELEN[k];
    return null;
  }
  // Een deel opent op zijn beginpagina; Praten op de pagina waar je de vorige keer was
  function naarDeel(d) {
    if (d.hub) { if (d.id === "leren" && S.tab === "leerpad") S.lpOpen = null; S.ex = null; S.ov = null; S.oj = null; S.opv = null; S.gMode = S.gMode === "oefen" ? "chat" : S.gMode; go(d.hub); return; }
    if (S.gMode === "oefen") S.gMode = "chat";
    var laatst = store.get("deelLaatst", {}) || {};
    go(laatst[d.id] && d.tabs.indexOf(laatst[d.id]) >= 0 ? laatst[d.id] : d.tabs[0]);
  }
  function onthoudDeel() {
    var d = deelVan(S.tab); if (!d || d.hub) return;
    var l = store.get("deelLaatst", {}) || {};
    if (l[d.id] !== S.tab) { l[d.id] = S.tab; store.set("deelLaatst", l); }
  }
  function tabNaam(t) { var x = TABS.filter(function (y) { return y[0] === t; })[0]; return x ? T(x[1]) : t; }
  // De pagina's van het huidige deel, als tabjes bovenaan de pagina
  function deelTabs() {
    var d = deelVan(S.tab); if (!d) return null;
    if (d.hub) {
      if (S.tab === d.hub) return null;
      // terug naar de beginpagina van dit deel (bij Leren: naar het onderwerp waar je mee bezig bent)
      // los oefenen (kaarten, quiz, uitspraak, situaties, voortgang) hoort niet bij één onderwerp: terug naar Leren zelf
      var los = S.tab === "uitspraak" || S.tab === "onderwerpen" || (S.tab === "leren" && S.lMode !== "opdrachten");
      var lpSc = d.id === "leren" && S.lp && !los ? OEFEN.scene(S.lp) : null;
      var vgp = S.tab === "leren" && S.lMode === "voortgang";
      var terug = btn("← " + (vgp ? L(m("Mijn voortgang", "My progress", "Mein Fortschritt", "Mes progrès")) : lpSc ? L(lpSc.naam) : L(d.naam)), "small terug-hub", function () {
        if (vgp) { vhOpen(); return; }
        if (S.listening) stopMic();
        if (d.id === "leren") { S.lpOpen = los ? null : (S.lp || null); S.oefen = null; S.lpBasis = null; }
        go(d.hub);
      });
      var rij = el("div", "terug-rij"); rij.appendChild(terug);
      return rij;
    }
    var seg = el("div", "sub-seg deel-tabs");
    seg.setAttribute("role", "tablist");
    d.tabs.forEach(function (t) {
      var aan = S.tab === t && !(t === "zinnen" && S.zinVast);
      var b = btn(tabNaam(t), "sub-tab" + (aan ? " active" : ""), function () { if (t === "zinnen") S.zinVast = false; go(t); });
      b.setAttribute("role", "tab"); b.setAttribute("aria-selected", aan ? "true" : "false"); b.setAttribute("data-tab", t);
      seg.appendChild(b);
    });
    if (d.id === "praten") {
      var vast = btn("🤔 " + L(m("Ik loop vast", "I'm stuck", "Ich hänge fest", "Je bloque")), "sub-tab vast-knop" + (S.zinVast && S.tab === "zinnen" ? " active" : ""), function () { if (S.listening) stopMic(); S.zinVast = true; if (S.tab === "zinnen") render(); else go("zinnen"); window.scrollTo(0, 0); });
      vast.setAttribute("data-tab", "vastlopen");
      seg.appendChild(vast);
    }
    return seg;
  }

  // ---- Dagdoel en reeks: elke oefening telt één punt; dagen waarop je het doel haalt, vormen de reeks ----
  var DAGDOEL = 10;
  function vandaagDag(d) { d = d || new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function dagStand() {
    var s = store.get("dag", null) || {};
    if (s.dag !== vandaagDag()) s = { dag: vandaagDag(), punten: 0, gehaald: false, reeks: s.reeks || 0, laatst: s.laatst || null };
    return s;
  }
  // Reeks: aantal dagen achter elkaar met het doel gehaald (vandaag telt mee zodra het gehaald is)
  function reeksNu(s) {
    var gisteren = vandaagDag(new Date(Date.now() - 864e5));
    if (s.laatst === vandaagDag() || s.laatst === gisteren) return s.reeks || 0;
    return 0;
  }
  function dagPunt() {
    var s = dagStand();
    s.punten++;
    if (!s.gehaald && s.punten >= DAGDOEL) {
      s.gehaald = true;
      var gisteren = vandaagDag(new Date(Date.now() - 864e5));
      s.reeks = (s.laatst === gisteren ? (s.reeks || 0) : 0) + 1; s.laatst = vandaagDag();
      store.set("dag", s); prTel("dagen");
      mascotte(true);
      dagMelding(L(m("Dagdoel gehaald! Reeks: {n} dag(en).", "Daily goal reached! Streak: {n} day(s).", "Tagesziel erreicht! Serie: {n} Tag(e).", "Objectif du jour atteint ! Série : {n} jour(s).")).replace("{n}", s.reeks));
      return;
    }
    store.set("dag", s);
  }
  function dagMelding(tekst) {
    var oud = document.getElementById("dagMelding"); if (oud) oud.parentNode.removeChild(oud);
    var d = el("div", "dag-melding", "🎉 " + tekst); d.id = "dagMelding"; d.setAttribute("role", "status");
    document.body.appendChild(d);
    setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 3500);
  }
  function dagKaart() {
    var s = dagStand(), r = reeksNu(s), c = el("div", "card dag-kaart");
    c.appendChild(el("div", "sec-title", "🎯 " + L(m("Vandaag", "Today", "Heute", "Aujourd'hui"))));
    c.appendChild(el("div", "dag-tal", Math.min(s.punten, DAGDOEL) + " / " + DAGDOEL + " " + L(m("oefeningen", "exercises", "Übungen", "exercices")) + (r ? "  ·  🔥 " + L(m("{n} dag(en) op rij", "{n} day(s) in a row", "{n} Tag(e) in Folge", "{n} jour(s) d'affilée")).replace("{n}", r) : "")));
    var balk = el("div", "oef-balk"), vul = el("div", "oef-balk-vul");
    vul.style.width = Math.round(Math.min(1, s.punten / DAGDOEL) * 100) + "%";
    balk.appendChild(vul); c.appendChild(balk);
    if (s.gehaald) c.appendChild(el("div", "note", L(m("Doel gehaald. Alles wat je nu nog doet, is extra.", "Goal reached. Anything you do now is a bonus.", "Ziel erreicht. Alles, was du jetzt noch machst, ist ein Extra.", "Objectif atteint. Tout ce que tu fais maintenant est en bonus."))));
    else {
      var tm = document.createElement("details"); tm.className = "uitleg-meer";
      var tk = document.createElement("summary"); tk.textContent = L(m("Wat telt mee?", "What counts?", "Was zählt?", "Qu'est-ce qui compte ?")); tm.appendChild(tk);
      tm.appendChild(el("div", "", L(m("Telt mee: elke stap in een opdracht, beurt in een oefengesprek, kaart, quizvraag of herhaalde zin. Voorbeeld: Woorden, Begrijpen en Fouten van één onderwerp zijn samen al 12.", "Counts: every step in a task, turn in a practice conversation, card, quiz question or repeated sentence. Example: Words, Understanding and Mistakes of one topic together already make 12.", "Zählt: jeder Schritt in einer Aufgabe, jede Runde im Übungsgespräch, Karte, Quizfrage oder wiederholter Satz. Beispiel: Wörter, Verstehen und Fehler eines Themas ergeben zusammen schon 12.", "Compte : chaque étape d'exercice, tour de conversation d'entraînement, carte, question de quiz ou phrase répétée. Exemple : Mots, Compréhension et Erreurs d'un thème font déjà 12.")) || L(m("Elke herhaalde zin, kaart, quizvraag, opdracht of beurt in een oefengesprek telt mee.", "Every repeated sentence, card, quiz question, task or turn in a practice conversation counts.", "Jeder wiederholte Satz, jede Karte, Quizfrage, Aufgabe oder Runde im Übungsgespräch zählt.", "Chaque phrase répétée, carte, question de quiz, exercice ou tour dans une conversation d'entraînement compte.")))); c.appendChild(tm);
    }
    c.appendChild(prRegel());
    return c;
  }

  // ---- Mijn zinnen: zinnen bewaren met een ster, offline terugvinden en herhalen ----
  function mijnZinnen() { var l = store.get("mijnZinnen", []); return Array.isArray(l) ? l : []; }
  function isBewaard(doelTekst) { return mijnZinnen().some(function (z) { return z.es === doelTekst; }); }
  // es: de zin in de taal die je leert; eigen: de betekenis in je eigen taal
  function sterKnop(es, eigen, bron) {
    var b = el("button", "speak ster");
    b.type = "button";
    function zet() {
      var aan = isBewaard(es);
      b.textContent = aan ? "★" : "☆";
      b.classList.toggle("aan", aan);
      var t = aan ? L(m("Uit Mijn zinnen halen", "Remove from My sentences", "Aus Meine Sätze entfernen", "Retirer de Mes phrases")) : L(m("Bewaar in Mijn zinnen", "Save to My sentences", "In Meine Sätze speichern", "Enregistrer dans Mes phrases"));
      b.title = t; b.setAttribute("aria-label", t); b.setAttribute("aria-pressed", aan ? "true" : "false");
    }
    b.onclick = function (e) {
      e.stopPropagation();
      var l = mijnZinnen();
      if (isBewaard(es)) l = l.filter(function (z) { return z.es !== es; });
      else { var nz = { es: es, eigen: eigen || "", d: vandaagDag(), box: 0, due: vandaagDag() }; if (bron) nz.bron = bron; l.push(nz); mascotte(true); }
      store.set("mijnZinnen", l.slice(-500));
      zet();
    };
    zet();
    return b;
  }
  function viewMijnZinnen() {
    var w = viewMijnZinnenLijst();
    // eigen woorden (de vroegere Notities) staan op dezelfde pagina
    var sec = el("div", "mz-eigen");
    sec.appendChild(el("h3", "", "✍️ " + L(m("Eigen woorden en zinnen", "Your own words and sentences", "Eigene Wörter und Sätze", "Tes propres mots et phrases"))));
    sec.appendChild(viewNotities());
    w.appendChild(sec);
    return w;
  }
  function mzNotitieZet(es, tekst) {
    var l = mijnZinnen(); l.forEach(function (z) { if (z.es === es) { if (tekst) z.notitie = tekst; else delete z.notitie; } }); store.set("mijnZinnen", l);
  }
  function viewMijnZinnenLijst() {
    var w = el("div"), l = mijnZinnen();
    if (!l.length) {
      var c = el("div", "card");
      c.appendChild(el("div", "sec-title", "☆ " + L(m("Mijn woorden en zinnen", "My words and sentences", "Meine Wörter und Sätze", "Mes mots et phrases"))));
      c.appendChild(el("div", "", L(m("Tik op het sterretje ☆ naast een zin om hem hier te bewaren: bij Zinnen, bij Zin bouwen, bij een vertaling of in een gesprek. Je vindt je zinnen hier altijd terug, ook zonder internet. Zinnen uit de app zelf komen ook terug bij Vandaag > Herhalen.", "Tap the star ☆ next to a sentence to keep it here: in Sentences, in Build a sentence, at a translation or in a conversation. You can always find your sentences here, even offline. Sentences from the app itself also come back in Today > Review.", "Tippe auf das Sternchen ☆ neben einem Satz, um ihn hier zu speichern: bei Sätze, bei Satz bauen, bei einer Übersetzung oder im Gespräch. Du findest deine Sätze hier immer wieder, auch ohne Internet. Sätze aus der App selbst kommen auch unter Heute > Wiederholen zurück.", "Touche l'étoile ☆ à côté d'une phrase pour la garder ici : dans Phrases, dans Construire une phrase, à côté d'une traduction ou dans une conversation. Tu retrouves toujours tes phrases ici, même sans internet. Les phrases de l'application reviennent aussi dans Aujourd'hui > Réviser."))));
      w.appendChild(c);
      return w;
    }
    var kop = el("div", "card");
    kop.appendChild(el("div", "sec-title", "★ " + L(m("Bewaarde zinnen", "Saved sentences", "Gespeicherte Sätze", "Phrases gardées")) + " (" + l.length + ")"));
    if (l.some(function (z) { return !hhGoedgekeurd(z); })) kop.appendChild(el("div", "nl mz-noot", L(m("Zinnen die je zelf typte of die automatisch vertaald zijn, blijven hier staan. Ze komen niet terug bij Herhalen, want een automatische vertaling kan fout zijn.", "Sentences you typed yourself or that were translated automatically stay here. They don't come back in Review, because an automatic translation can be wrong.", "Sätze, die du selbst getippt hast oder die automatisch übersetzt wurden, bleiben hier stehen. Sie kommen nicht unter Wiederholen zurück, weil eine automatische Übersetzung falsch sein kann.", "Les phrases que tu as tapées ou qui ont été traduites automatiquement restent ici. Elles ne reviennent pas dans Réviser, car une traduction automatique peut être fausse."))));
    w.appendChild(kop);
    l.slice().reverse().forEach(function (z) {
      var c = el("div", "card mz-kaart");
      var line = el("div", "line-row"), tx = el("div", "txt");
      tx.appendChild(el("div", "es", z.es));
      if (z.eigen) tx.appendChild(el("div", "nl", z.eigen));
      if (z.notitie && S.mzNot !== z.es) tx.appendChild(el("div", "mz-notitie", "📝 " + z.notitie));
      line.appendChild(tx); line.appendChild(speakBtn(z.es)); line.appendChild(sterKnop(z.es, z.eigen, z.bron));
      c.appendChild(line);
      if (S.mzNot === z.es) {
        var ta = notInvoer("mz-not-in", z.notitie || "", L(m("Jouw notitie bij deze zin", "Your note on this sentence", "Deine Notiz zu diesem Satz", "Ta note sur cette phrase")), true);
        c.appendChild(ta);
        var rr = el("div", "row");
        rr.appendChild(btn(T("Bewaren"), "primary small mz-not-bewaar", function () { mzNotitieZet(z.es, ta.value.trim()); S.mzNot = null; render(); }));
        rr.appendChild(btn(L(m("Annuleren", "Cancel", "Abbrechen", "Annuler")), "small", function () { S.mzNot = null; render(); }));
        c.appendChild(rr);
      } else c.appendChild(btn("📝 " + (z.notitie ? L(m("Notitie wijzigen", "Edit note", "Notiz ändern", "Modifier la note")) : L(m("Notitie", "Note", "Notiz", "Note"))), "small mz-not-knop", function () { S.mzNot = z.es; render(); }));
      w.appendChild(c);
    });
    return w;
  }

  // ---- Herhalen (ronde 16): woorden en zinnen uit je eigen voortgang, na 1, 2, 4, 8 en 16 dagen opnieuw ----
  // Alleen nagekeken inhoud van de app: wat je bij Leren gehad hebt, plus zinnen uit de app die je met ☆ bewaarde.
  // Automatisch vertaalde of zelf getypte zinnen blijven bij Mijn woorden en zinnen staan, maar komen hier niet.
  // Opslag "herhaal": { i: { tekst: { b: vakje, d: dag } }, dag, n: gedaan vandaag, nw: nieuw vandaag }
  var HERHAAL_DAGEN = [0, 1, 2, 4, 8, 16], HH_DAG = 10, HH_NIEUW = 5, HH_LANG = 12, hhBank = null;
  function hhKaal(t) { return String(t).toLowerCase().replace(/[¿¡?!.,;:…"“”«»]/g, " ").replace(/\s+/g, " ").trim(); }
  // Alle nagekeken zinnen en woorden van de app: tekst -> functie die de betekenis in je eigen taal geeft
  function hhNagekeken(tekst) {
    if (!hhBank) {
      hhBank = {};
      var d = opdDoel(), T5 = ["es", "nl", "en", "de", "fr"], zet = function (t, f) { var k = t && hhKaal(t); if (k && !Object.prototype.hasOwnProperty.call(hhBank, k)) hhBank[k] = f; };
      var taal = function (o) { return o && typeof o === "object" && typeof o.nl === "string" && typeof o.en === "string"; };
      var loop = function (o, diep) {
        if (!o || typeof o !== "object" || diep > 8) return;
        if (typeof o.es === "string" && taal(o.m)) zet(o.es, function () { return L(o.m); });
        if (Array.isArray(o) && typeof o[0] === "string" && taal(o[1])) zet(o[0], function () { return L(o[1]); });
        Object.keys(o).forEach(function (k) { loop(o[k], diep + 1); });
      };
      [typeof PHRASES !== "undefined" && PHRASES, typeof OPENERS !== "undefined" && OPENERS, typeof OPENER_REPLY !== "undefined" && OPENER_REPLY, typeof HELP_OPTIONS !== "undefined" && HELP_OPTIONS, typeof STUCK !== "undefined" && STUCK, typeof PATTERNS !== "undefined" && PATTERNS,
        typeof TALK !== "undefined" && TALK, typeof RULES !== "undefined" && RULES, typeof LP_BASIS !== "undefined" && LP_BASIS].forEach(function (x) { loop(x, 0); });
      var rij = function (r) { zet(sitDoelTx(r), function () { return sitEigenTx(r); }); };
      if (typeof SITUATIES !== "undefined") SITUATIES.forEach(function (s) { (s.r || []).forEach(rij); Object.keys(s.v || {}).forEach(function (i) { s.v[i].forEach(function (v) { rij([""].concat(v)); }); }); });
      if (typeof WERKWOORDEN !== "undefined") WERKWOORDEN.forEach(function (w) { w.z.forEach(rij); });
      if (typeof GESPREKHULP !== "undefined" && GESPREKHULP.data) GESPREKHULP.data.forEach(function (x) { x.z.forEach(function (r) { if (typeof r[T5.indexOf(d)] === "string") zet(r[T5.indexOf(d)], function () { return r[T5.indexOf(lang)] || r[2]; }); }); });
      VAST.forEach(function (g) { g.z.forEach(function (z) { if (typeof z !== "string") [false, true].forEach(function (u) { zet(VASTLOPEN.tekst(z, d, d, lang, u), function () { return VASTLOPEN.tekst(z, lang, d, lang, u); }); }); }); });
      OEFEN.SCENES.forEach(function (sc) { Object.keys(sc.versies).forEach(function (v) { sc.versies[v].forEach(function (b) {
        if (b.p) zet(b.p, function () { return L(OEFEN.vertaling(b.p) || {}); });
        if (b.opts) { var g = opdGoed(b); if (g) zet(g.es, function () { return L(g.gl); }); }
      }); }); });
      if (typeof WOORDEN_VOORAF !== "undefined") Object.keys(WOORDEN_VOORAF).forEach(function (id) { Object.keys(WOORDEN_VOORAF[id]).forEach(function (v) { WOORDEN_VOORAF[id][v].forEach(function (w) { zet(w[d], function () { return L(w); }); }); }); });
      if (SB) for (var les = 0; les < SB.aantal; les++) SB.zinnen(les).forEach(function (z) { zet(z[d], function () { return L(z); }); });
    }
    var k = hhKaal(tekst);
    return Object.prototype.hasOwnProperty.call(hhBank, k) ? hhBank[k] : null;
  }
  // Mag een bewaarde zin bij Herhalen? Zinnen uit Zin bouwen krijgen bij het bewaren een merkje (bron "bouw")
  function hhGoedgekeurd(z) { return z.bron === "bouw" || !!hhNagekeken(z.es); }
  function hhStand() { var s = store.get("herhaal", null); s = s && typeof s === "object" ? s : {}; if (!s.i) s.i = {}; if (s.dag !== vandaagDag()) { s.dag = vandaagDag(); s.n = 0; s.nw = 0; } return s; }
  function hhNaam(t) { var G = OEFEN.GEBRUIKER; return [G.voor, G.achter].some(function (n) { return n && String(t).indexOf(n) >= 0; }); }   // zinnen met een voorbeeldnaam overslaan
  // Woorden en zinnen van één onderwerp op één niveau
  function hhWoorden(sc, v, wat) { return (wvLijst(sc.id, v) || []).map(function (w) { return { es: w[opdDoel()], eigen: L(w), wat: wat, id: sc.id, v: v }; }).filter(function (x) { return x.es && x.eigen; }); }
  function hhZinnen(sc, v) {
    return opdBeurten(sc, v).map(function (b) { var g = opdGoed(b); return { es: g.es, eigen: L(g.gl), p: b.p, wat: "zin", id: sc.id, v: v }; })
      .filter(function (x) { return x.eigen && x.es.split(/\s+/).length <= HH_LANG && !hhNaam(x.es) && !hhNaam(x.p); });
  }
  function hhBasis(sc) { return lpHeeftBasis(sc.id) ? LP_BASIS[sc.id].z.filter(function (z) { return !hhNaam(z[0]); }).map(function (z) { return { es: z[0], eigen: L(z[1]), wat: "basis", id: sc.id, v: 1 }; }) : []; }
  // Wat je al gehad hebt: het onderwerp waar je het laatst mee bezig was eerst, het hoogste niveau eerst, woorden en zinnen om en om
  function hhGehad() {
    var uit = [], laatst = store.get("lpLaatst", null), gezien = store.get("woordenGezien", {}) || {};
    OEFEN.SCENES.slice().sort(function (a, b) { return (b.id === laatst) - (a.id === laatst); }).forEach(function (sc) {
      for (var v = OEFEN.aantal(sc); v >= 1; v--) {
        var st = LP_STAPPEN.map(function (x) { return lpStand(sc.id, x, v).st; }), w = st[0] || (gezien[sc.id] && gezien[sc.id][v]) ? hhWoorden(sc, v, "woord") : [], z = st.slice(1).some(Boolean) ? hhZinnen(sc, v) : [];
        for (var i = 0; i < Math.max(w.length, z.length); i++) { if (w[i]) uit.push(w[i]); if (z[i]) uit.push(z[i]); }
      }
      if (lpBasisKlaar(sc.id)) uit = uit.concat(hhBasis(sc));
    });
    return uit;
  }
  // Nog weinig gehad: de woorden van de onderwerpen waar je nu aan toe bent, op je eigen niveau
  function hhVolgende(n, heb) {
    var uit = [], vlg = lpVolgende(), v = vlg ? vlg.v : nivStart(), ids = OEFEN.SCENES.map(function (x) { return x.id; });
    if (vlg) ids = [vlg.id].concat(ids.filter(function (x) { return x !== vlg.id; }));
    for (var i = 0; i < ids.length && uit.length < n; i++) {
      var sc = OEFEN.scene(ids[i]); if (v > OEFEN.aantal(sc)) continue;
      (nivKeuze() === 0 ? hhBasis(sc) : []).concat(hhWoorden(sc, v, "nieuw")).forEach(function (x) { if (uit.length < n && !heb[x.es]) { heb[x.es] = 1; x.nieuw = true; uit.push(x); } });
    }
    return uit;
  }
  // De lijst van vandaag: eerst wat terugkomt, dan je bewaarde zinnen uit de app, dan nieuw uit je voortgang
  function herhaalTeDoen() {
    var s = hhStand(), dag = vandaagDag(), rest = HH_DAG - (s.n || 0), heb = {}, terug = [], ster = [], nieuw = [], zelf = {};
    if (rest <= 0) return [];
    zinnenLijst().forEach(function (y) { zelf[y.id] = 1; });   // die komen al terug bij Lukt het nog?
    mijnZinnen().forEach(function (z) {
      var f = z.bron === "bouw" ? null : hhNagekeken(z.es); if (!f && z.bron !== "bouw") return;
      heb[z.es] = 1; if ((z.due || dag) > dag) return;
      var x = { es: z.es, eigen: (f && f()) || z.eigen, wat: "ster", ster: true, due: z.due || dag };
      if (z.box || z.keer) terug.push(x); else ster.push(x);
    });
    var gehad = hhGehad();
    gehad.forEach(function (x) {
      if (heb[x.es] || zelf[x.es]) return; heb[x.es] = 1;
      var r = s.i[x.es]; if (!r) nieuw.push(x); else if (r.d <= dag) { x.due = r.d; terug.push(x); }
    });
    // eerder als nieuw woord gezien, maar het onderwerp is nog niet begonnen
    var los = Object.keys(s.i).filter(function (es) { return !heb[es] && !zelf[es]; });
    los.forEach(function (es) { heb[es] = 1; var f = s.i[es].d <= dag && hhNagekeken(es); if (f) terug.push({ es: es, eigen: f(), wat: "", due: s.i[es].d }); });
    terug.sort(function (a, b) { return a.due < b.due ? -1 : a.due > b.due ? 1 : 0; });
    var ruimte = Math.max(0, HH_NIEUW - (s.nw || 0)); nieuw = nieuw.slice(0, ruimte);
    if (nieuw.length < ruimte) nieuw = nieuw.concat(hhVolgende(ruimte - nieuw.length, heb));
    return terug.concat(ster, nieuw).filter(function (x) { return x.eigen && x.eigen !== x.es; }).slice(0, rest);
  }
  // Wist je het: een stap verder. Nog niet: morgen weer.
  function herhaalAntwoord(x, wist) {
    if (wist) prTel("herhalen");
    var s = hhStand();
    if (x.ster) {
      var l = mijnZinnen();
      l.forEach(function (z) { if (z.es !== x.es) return; z.box = wist ? Math.min(HERHAAL_DAGEN.length - 1, (z.box || 0) + 1) : 0; z.keer = 1; z.due = dagOver(HERHAAL_DAGEN[z.box] || 1); });
      store.set("mijnZinnen", l);
    } else {
      var r = s.i[x.es]; if (!r) { r = s.i[x.es] = { b: 0 }; s.nw = (s.nw || 0) + 1; }
      r.b = wist ? Math.min(HERHAAL_DAGEN.length - 1, r.b + 1) : 0; r.d = dagOver(HERHAAL_DAGEN[r.b] || 1);
    }
    s.n = (s.n || 0) + 1; store.set("herhaal", s);
    dagPunt();
  }
  function hhHerkomst(x) {
    var sc = x.id && OEFEN.scene(x.id), naam = sc ? L(sc.naam) : "";
    if (x.ster) return "★ " + L(m("Bewaard door jou", "Saved by you", "Von dir gespeichert", "Gardé par toi"));
    if (!naam) return L(m("Eerder geoefend", "Practised before", "Schon geübt", "Déjà pratiqué"));
    return (x.nieuw ? "✨ " + L(m("Nieuw", "New", "Neu", "Nouveau")) + ": " : "🎓 ") + naam + " · " + L(m("niveau", "level", "Niveau", "niveau")) + " " + x.v;
  }
  function herhaalKaart() {
    var c = el("div", "card herhaal"), h = S.herhaal || (S.herhaal = { toon: false }), lijst = herhaalTeDoen(), z = h.z || lijst[0];
    c.appendChild(el("div", "sec-title", "🔁 " + L(m("Herhalen", "Review", "Wiederholen", "Réviser")) + (lijst.length ? " (" + lijst.length + ")" : "")));
    if (!z) { c.appendChild(el("div", "note", L(m("Klaar voor vandaag. Morgen komen er weer woorden en zinnen.", "Done for today. More words and sentences come tomorrow.", "Fertig für heute. Morgen kommen wieder Wörter und Sätze.", "Terminé pour aujourd'hui. D'autres mots et phrases arrivent demain.")))); return c; }
    c.appendChild(el("div", "oef-niv hh-uit", hhHerkomst(z)));
    c.appendChild(el("div", "nl", L(m("Hoe zeg je dit? Zeg het eerst hardop.", "How do you say this? Say it out loud first.", "Wie sagt man das? Sag es zuerst laut.", "Comment dit-on ? Dis-le d'abord à voix haute."))));
    if (z.p) c.appendChild(el("div", "hh-vraag", "👤 " + z.p));
    c.appendChild(el("div", "big-nl", z.eigen));
    if (h.toon) {
      c.appendChild(el("div", "big-es", z.es));
      var r = el("div", "row"), klaar = function (wist) { herhaalAntwoord(z, wist); if (wist) mascotte(true); S.herhaal = { toon: false }; render(); };
      r.appendChild(speakBtn(z.es));
      r.appendChild(btn(L(m("Nog niet", "Not yet", "Noch nicht", "Pas encore")), "hh-niet", function () { klaar(false); }));
      r.appendChild(btn(L(m("Wist ik ✓", "Knew it ✓", "Wusste ich ✓", "Je savais ✓")), "primary hh-wist", function () { klaar(true); }));
      c.appendChild(r);
    } else {
      c.appendChild(btn(L(m("Toon het antwoord", "Show the answer", "Antwort zeigen", "Voir la réponse")), "primary hh-toon", function () { h.toon = true; h.z = z; render(); }));
    }
    return c;
  }

  window.SP_HH = { S: function () { return S; }, render: function () { render(); }, gids: function () { return TAB_GUIDE; }, L: function (x) { return L(x); }, lijst: herhaalTeDoen, goed: function (z) { return !!hhNagekeken(z); }, aantal: function () { hhNagekeken(""); return Object.keys(hhBank).length; } };   // voor de tests

  // ---- Reisplan: "ik ga over N dagen", dan elke dag een paar situaties uit het situatieboek, de belangrijkste eerst ----
  var REIS_VOLGORDE = ["Begroeten en afscheid nemen", "Kennismaken", "De weg vragen", "Café: iets bestellen", "Restaurant: eten bestellen en rekening vragen",
    "Hotel: inchecken en reserveren", "Betalen: pinnen, kassa en korting", "Station: kaartje kopen en perron vinden", "Trein en bus: plaats, instappen en vertraging",
    "Taxi: rit regelen en betalen", "Toerist in de stad", "Winkel: boodschappen en vragen naar producten", "Restaurant: allergie en dieet",
    "Apotheek: vragen over een medicijn", "Je niet goed voelen onderweg", "Noodgeval: hulp roepen en eerste hulp", "Spullen kwijt of kapot", "Politie en verloren spullen"];
  function reisSituaties() {
    if (typeof SITUATIES === "undefined") return [];
    var r = [];
    REIS_VOLGORDE.forEach(function (t) { for (var i = 0; i < SITUATIES.length; i++) if (SITUATIES[i].t === t) { r.push(i); return; } });
    return r;
  }
  // Plan per dag: alle situaties verdeeld over de dagen tot vertrek (minstens één per dag)
  function reisPlan(vertrek) {
    var sits = reisSituaties(), dagen = Math.round((new Date(vertrek + "T12:00") - new Date(vandaagDag() + "T12:00")) / 864e5);
    if (!(dagen > 0) || !sits.length) return { dagen: dagen, vandaag: [] };
    var start = store.get("reisStart", vandaagDag()), totaal = Math.max(1, Math.round((new Date(vertrek + "T12:00") - new Date(start + "T12:00")) / 864e5));
    var per = Math.max(1, Math.ceil(sits.length / totaal)), dagNr = totaal - dagen;   // 0 = eerste dag
    return { dagen: dagen, vandaag: sits.slice(dagNr * per, dagNr * per + per), eerder: sits.slice(0, dagNr * per), per: per };
  }
  // Bestemming kiezen (landen waar de taal van de app gesproken wordt); de pagina Nood toont dan de nummers van dat land
  function reisBestemming(c) {
    var d = noodDoel(), landen = (typeof NOOD !== "undefined" && NOOD.reisLanden[d]) || [];
    if (landen.length < 2) return;
    var w = el("div", "reis-bestemming");
    var lab = el("label", "", NU("bestemming"));
    var sel = el("select", "reis-land");
    sel.id = "reisLand"; lab.htmlFor = "reisLand";
    var nu = noodLandCode();
    landen.forEach(function (code) { var o = el("option", "", L(NOOD.land[code].naam)); o.value = code; if (code === nu) o.selected = true; sel.appendChild(o); });
    sel.addEventListener("change", function () { store.set("reisBestemming", sel.value === d ? "" : sel.value); });
    w.appendChild(lab); w.appendChild(sel);
    c.appendChild(w);
    c.appendChild(el("p", "note reis-uitleg", noodVul(NU("bestemmingUitleg"), { land: L(NOOD.land[d].naam) })));
  }
  function reisKaart() {
    var c = el("div", "card reis");
    c.appendChild(el("div", "sec-title", "✈️ " + L(m("Op reis", "Travelling", "Auf Reisen", "En voyage"))));
    var vertrek = store.get("reisVertrek", "");
    var dagen = vertrek ? Math.round((new Date(vertrek + "T12:00") - new Date(vandaagDag() + "T12:00")) / 864e5) : null;
    if (!vertrek || dagen < 0) {
      c.appendChild(el("div", "", L(m("Ga je op reis? Vul je vertrekdatum in. Dan krijg je elke dag een paar situaties om te oefenen, de belangrijkste eerst: begroeten, de weg vragen, eten bestellen, hotel, betalen en noodgevallen.",
        "Going on a trip? Enter your departure date. Every day you then get a few situations to practise, the most important first: greeting, asking the way, ordering food, hotel, paying and emergencies.",
        "Gehst du auf Reisen? Gib dein Abreisedatum ein. Dann bekommst du jeden Tag ein paar Situationen zum Üben, die wichtigsten zuerst: Begrüßen, nach dem Weg fragen, Essen bestellen, Hotel, Bezahlen und Notfälle.",
        "Tu pars en voyage ? Indique ta date de départ. Tu recevras chaque jour quelques situations à pratiquer, les plus importantes d'abord : saluer, demander son chemin, commander à manger, l'hôtel, payer et les urgences."))));
      var inp = el("input", "reis-datum"); inp.type = "date"; inp.min = vandaagDag();
      inp.setAttribute("aria-label", L(m("Vertrekdatum", "Departure date", "Abreisedatum", "Date de départ")));
      c.appendChild(inp);
      c.appendChild(btn(L(m("Maak mijn reisplan", "Make my travel plan", "Meinen Reiseplan erstellen", "Créer mon plan de voyage")), "primary small", function () {
        if (!inp.value || inp.value <= vandaagDag()) { inp.focus(); return; }
        store.set("reisVertrek", inp.value); store.set("reisStart", vandaagDag()); store.set("reisGedaan", {}); render();
      }));
      reisBestemming(c);
      return c;
    }
    if (dagen === 0) {
      c.appendChild(el("div", "", L(m("Vandaag vertrek je. Goede reis! Bij Nood en Zinnen staat alles klaar, ook zonder internet.", "You leave today. Have a good trip! Emergency and Sentences are ready, even without internet.", "Heute geht's los. Gute Reise! Notfall und Sätze sind bereit, auch ohne Internet.", "Tu pars aujourd'hui. Bon voyage ! Urgence et Phrases sont prêts, même sans internet."))));
    } else {
      var plan = reisPlan(vertrek), gedaan = store.get("reisGedaan", {}) || {};
      c.appendChild(el("div", "nl", L(m("Nog {n} dag(en) tot vertrek. Vandaag oefen je:", "{n} day(s) until departure. Today you practise:", "Noch {n} Tag(e) bis zur Abreise. Heute übst du:", "Encore {n} jour(s) avant le départ. Aujourd'hui, tu pratiques :")).replace("{n}", dagen)));
      var gemist = (plan.eerder || []).filter(function (i) { return !gedaan[SITUATIES[i].t]; });
      if (!plan.vandaag.length && !gemist.length) c.appendChild(el("div", "note", L(m("Alle situaties gehad. Herhaal je zinnen of oefen een gesprek.", "All situations done. Review your sentences or practise a conversation.", "Alle Situationen erledigt. Wiederhole deine Sätze oder übe ein Gespräch.", "Toutes les situations sont faites. Révise tes phrases ou entraîne-toi à une conversation."))));
      function reisRij(i) {
        var s = SITUATIES[i], klaar = !!gedaan[s.t];
        var rij = el("div", "row reis-rij");
        rij.appendChild(btn((klaar ? "✓ " : "") + sitTitel(s), klaar ? "small" : "primary small", function () {
          var g = store.get("reisGedaan", {}) || {}; if (!g[s.t]) { g[s.t] = vandaagDag(); store.set("reisGedaan", g); dagPunt(); }
          S.onTab = "situaties"; S.sitSel = i; S.wwVerb = null; S.oef = null; go("onderwerpen");
        }));
        c.appendChild(rij);
      }
      plan.vandaag.forEach(reisRij);
      if (gemist.length) { c.appendChild(el("div", "note reis-gemist", L(m("Nog in te halen:", "Still to catch up on:", "Noch nachzuholen:", "Encore à rattraper :")))); gemist.forEach(reisRij); }
    }
    c.appendChild(btn(L(m("Andere datum", "Change date", "Anderes Datum", "Changer la date")), "small", function () { store.set("reisVertrek", ""); render(); }));
    reisBestemming(c);
    return c;
  }
  function viewVandaag() {
    var w = el("div");
    var vv = vandaagVerder(); if (vv) w.appendChild(vv);
    w.appendChild(dagKaart());
    var zk = zinnenKaart(); if (zk) w.appendChild(zk);
    w.appendChild(herhaalKaart());
    var pk = patroonKaart(); if (pk) w.appendChild(pk);
    var fk = foutenKaart(); if (fk) w.appendChild(fk);
    w.appendChild(reisKaart());
    return w;
  }

  // ---- Klaar voor offline: alle downloads in één stap (spraak verstaan, vertaalmodel, natuurlijke stem) ----
  function heeftSpraakmodelNodig() { var SR = window.SpeechRecognition || window.webkitSpeechRecognition; return !SR || isIOS(); }
  function offlineDelen(zonderStem) {
    var d = [];
    if (heeftSpraakmodelNodig()) d.push({ id: "spraak", naam: L(m("Spraak verstaan", "Speech recognition", "Spracherkennung", "Reconnaissance vocale")), mb: 40, aan: true,
      klaar: function () { return !!WH.ready; }, start: function () { if (!store.get("whModel", null)) store.set("whModel", this.model || "tiny"); return whLoad(); } });
    if (typeof BERG !== "undefined" && BERG.aan(lang, BERG_DOEL)) d.push({ id: "vertaal", naam: L(m("Automatische vertaling", "Automatic translation", "Automatische Übersetzung", "Traduction automatique")), mb: BERG.staat().totaal ? BERG.mb(BERG.staat().totaal) : 90, aan: true,
      klaar: function () { return BERG.staat().status === "klaar"; }, start: function () { store.set("bergOk", true); var c = document.getElementById("bergOk"); if (c) c.checked = true; return BERG.download(); } });
    if (!zonderStem && window.PiperTTS && PiperTTS.prepare) d.push({ id: "stem", naam: L(m("Natuurlijke stem", "Natural voice", "Natürliche Stimme", "Voix naturelle")), mb: 60, aan: false,
      klaar: function () { return PiperTTS.isReady && PiperTTS.isReady("es"); },
      start: function () {
        store.set("piperOk", true); if (PiperTTS.setAllowed) PiperTTS.setAllowed(true); var c = document.getElementById("piperOk"); if (c) c.checked = true;
        return new Promise(function (ok, fout) { PiperTTS.prepare("es", function () {}, function (g) { if (g) ok(); else fout(new Error("stem")); }); });
      } });
    return d;
  }
  // Blok met vinkjes per onderdeel, de totale grootte en één knop; werkt in de introductie en bij Instellingen
  function offlineBlok(naKlaar, inIntro) {
    var w = el("div", "offline-blok"), delen = offlineDelen(!inIntro), keuze = {};   // bij Instellingen staat de stem al als eigen vinkje
    if (!delen.length) { w.appendChild(el("div", "note", L(m("Alles staat al klaar.", "Everything is ready.", "Alles ist bereit.", "Tout est prêt.")))); return w; }
    var lijst = el("div", "offline-lijst"), status = {};
    function totaal() { return delen.reduce(function (s, d) { return s + (keuze[d.id] && !d.klaar() ? d.mb : 0); }, 0); }
    // Eén voor één, spraak eerst: drie grote modellen tegelijk laden is op een telefoon te zwaar voor het geheugen.
    // Wat mislukt, wordt na een korte pauze nog één keer geprobeerd. Lukt het dan nog niet, dan staat er geen "Klaar"
    // maar "Opnieuw proberen", met de reden en (bij spraak) een foutrapport.
    var hulp = el("div", "offline-hulp");
    function startDownload() {
      knop.disabled = true; hulp.innerHTML = "";
      var werk = delen.filter(function (d) { return keuze[d.id] && !d.klaar(); });
      if (!werk.length) { if (naKlaar) naKlaar(); return; }
      var mislukt = [];
      werk.forEach(function (d) { status[d.id].textContent = "… " + L(m("wacht", "waiting", "wartet", "en attente")); });
      function poging(d, keer) {
        status[d.id].textContent = "⏳ " + (keer ? L(m("nog een poging…", "trying again…", "neuer Versuch…", "nouvel essai…")) : L(m("bezig…", "downloading…", "lädt…", "en cours…")));
        return Promise.resolve().then(function () { return d.start(); }).then(function () { status[d.id].textContent = "✓ " + L(m("klaar", "ready", "fertig", "prêt")); },
          function (e) {
            if (!keer) {
              if (d.id === "spraak") whReset();
              return new Promise(function (r) { setTimeout(r, 1500); }).then(function () { return poging(d, 1); });
            }
            mislukt.push(d);
            var reden = e && (e.message || e.name) ? String(e.message || e.name).slice(0, 60) : "";
            status[d.id].textContent = "✗ " + L(m("mislukt", "failed", "fehlgeschlagen", "échec")) + (reden ? " (" + reden + ")" : "");
          });
      }
      werk.reduce(function (p, d) { return p.then(function () { return poging(d, 0); }); }, Promise.resolve()).then(function () {
        knop.disabled = false;
        if (!mislukt.length) { knop.textContent = L(m("Klaar", "Done", "Fertig", "Terminé")); knop.onclick = function () { if (naKlaar) naKlaar(); }; return; }
        knop.textContent = L(m("Opnieuw proberen", "Try again", "Erneut versuchen", "Réessayer"));
        knop.onclick = startDownload;
        hulp.appendChild(el("div", "note", L(m("Lukt het niet? Sluit de app helemaal af, open hem opnieuw en probeer het via wifi. Je kunt het ook later doen bij Instellingen.", "Not working? Close the app completely, open it again and try over wifi. You can also do it later in Settings.", "Klappt es nicht? Schließ die App ganz, öffne sie wieder und versuch es über WLAN. Du kannst es auch später in den Einstellungen machen.", "Ça ne marche pas ? Ferme complètement l'appli, rouvre-la et réessaie en wifi. Tu peux aussi le faire plus tard dans les Réglages."))));
        if (mislukt.some(function (d) { return d.id === "spraak"; })) hulp.appendChild(whRapportKnop());
        if (naKlaar && inIntro) hulp.appendChild(btn(L(m("Verder zonder", "Continue without", "Ohne weitermachen", "Continuer sans")) + " →", "small offline-verder", function () { naKlaar(); }));
      });
      knop.textContent = L(m("Bezig met downloaden… je kunt al verder", "Downloading… you can carry on", "Lädt… du kannst schon weitermachen", "Téléchargement… tu peux déjà continuer"));
    }
    var knop = btn("", "primary", startDownload);
    function zetKnop() { var t = totaal(); knop.textContent = t ? L(m("Download ({n} MB)", "Download ({n} MB)", "Herunterladen ({n} MB)", "Télécharger ({n} Mo)")).replace("{n}", t) : L(m("Klaar", "Done", "Fertig", "Terminé")); }
    delen.forEach(function (d) {
      keuze[d.id] = d.aan;
      var rij = el("label", "chk offline-rij");
      var cb = document.createElement("input"); cb.type = "checkbox"; cb.checked = d.aan || d.klaar(); cb.disabled = d.klaar(); cb.setAttribute("data-deel", d.id);
      cb.onchange = function () { keuze[d.id] = cb.checked; zetKnop(); };
      rij.appendChild(cb);
      var nm13 = el("span", ""), zet13 = function () { nm13.textContent = " " + d.naam + " · " + (d.id === "vertaal" ? "≈" : "") + d.mb + " MB "; }; zet13();
      rij.appendChild(nm13);
      status[d.id] = el("span", "offline-st", d.klaar() ? "✓ " + L(m("klaar", "ready", "fertig", "prêt")) : "");
      rij.appendChild(status[d.id]);
      lijst.appendChild(rij);
      if (d.id === "spraak" && !d.klaar() && !store.get("whModel", null)) lijst.appendChild(whKeuzeRij(d, function () { zet13(); zetKnop(); }));
    });
    w.appendChild(lijst);
    w.appendChild(el("div", "note", L(m("Liefst via wifi. Het blijft daarna op je telefoon en werkt zonder internet.", "Preferably over wifi. It then stays on your phone and works without internet.", "Am besten über WLAN. Danach bleibt es auf deinem Telefon und funktioniert ohne Internet.", "De préférence en wifi. Ensuite, tout reste sur ton téléphone et fonctionne sans internet."))));
    zetKnop();
    w.appendChild(knop);
    w.appendChild(hulp);
    return w;
  }

  // ---- Introductie bij de eerste opening: vier korte stappen waarin je zelf iets doet ----
  var INTRO_VOORBEELD = {
    nl: ["Waar is het station?", "Hoeveel kost dit?", "Ik heb een dokter nodig."],
    en: ["Where is the station?", "How much is this?", "I need a doctor."],
    de: ["Wo ist der Bahnhof?", "Wie viel kostet das?", "Ich brauche einen Arzt."],
    fr: ["Où est la gare ?", "Combien ça coûte ?", "J'ai besoin d'un médecin."]
  };
  var INTRO_DOELEN = [
    ["reis", "✈️", m("Op reis en in nood", "Travel and emergencies", "Reisen und Notfälle", "Voyage et urgences"), m("Snel de juiste zin, ook zonder internet", "The right sentence fast, even offline", "Schnell den richtigen Satz, auch offline", "La bonne phrase vite, même hors ligne"), "zinnen"],
    ["gesprek", "💬", m("Gesprekken voeren", "Having conversations", "Gespräche führen", "Avoir des conversations"), m("Een echt gesprek vertalen, en oefengesprekken", "Translate a real conversation, and practice conversations", "Ein echtes Gespräch übersetzen, und Übungsgespräche", "Traduire une vraie conversation, et des conversations d'entraînement"), "gesprek"],
    ["leren", "🎓", m("De taal leren", "Learning the language", "Die Sprache lernen", "Apprendre la langue"), m("Elke dag een beetje: herhalen, kaarten en opdrachten", "A little every day: review, cards and tasks", "Jeden Tag ein bisschen: Wiederholen, Karten und Aufgaben", "Un peu chaque jour : révisions, cartes et exercices"), "leerpad"]
  ];
  // Vanuit de hoofdpagina (alle talen) zijn taal en doel al gekozen: de introductie gaat dan verder bij "Probeer het meteen",
  // en Terug op die eerste stap gaat terug naar de hoofdpagina.
  var HUB_URL = "/Spanish/hubtest/";
  function introStart(opts) {
    if (document.getElementById("intro")) return;
    opts = opts || {};
    var introAra = null, vanHub = !!opts.hub, eerste = vanHub ? 2 : 0;
    function stappen() { return [stap0, stap1].concat(nivDoel() && OEFEN.SCENES.length ? [stapNiv] : [], [stap2, stap3, stap4]); }
    function totaal() { return stappen().length + (vanHub ? 1 : 0); }
    var stap = eerste, o = el("div", "intro"); o.id = "intro"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true");
    document.body.appendChild(o);
    document.body.classList.add("intro-open");
    function sluit(doelTab) {
      if (introAra) { try { introAra.stop(); } catch (e) {} introAra = null; }
      store.set("introKlaar", true);
      document.body.classList.remove("intro-open");
      if (o.parentNode) o.parentNode.removeChild(o);
      var naarTab = doelTab || (INTRO_DOELEN.filter(function (d) { return d[0] === store.get("doel", ""); })[0] || [])[4] || "zinnen";
      if (naarTab === "leerpad" && OEFEN.SCENES.length) { S.lpOpen = S.lp = OEFEN.SCENES[0].id; if (nivKeuze() === 0 && lpHeeftBasis(S.lp)) { S.lpBasis = S.lp; S.lpBasisQ = null; } }
      go(naarTab);
      mascotte(true);
    }
    function teken() {
      if (introAra) { try { introAra.stop(); } catch (e) {} introAra = null; }
      o.innerHTML = "";
      var k = el("div", "intro-kaart");
      var bovenaan = el("div", "intro-top");
      var terug = btn("← " + L(m("Terug", "Back", "Zurück", "Retour")), "small intro-terug", function () {
        if (stap > eerste) { stap--; teken(); }
        else if (vanHub) { try { introAra && introAra.stop(); } catch (e) {} location.href = HUB_URL + "#doel"; }
      });
      if (stap === eerste && !vanHub) terug.style.visibility = "hidden";
      bovenaan.appendChild(terug);
      bovenaan.appendChild(el("div", "intro-stap", (stap + 1 + (vanHub ? 1 : 0)) + " / " + totaal()));
      var over = btn(L(m("Overslaan", "Skip", "Überspringen", "Passer")), "small intro-over", function () { sluit(); });
      bovenaan.appendChild(over);
      k.appendChild(bovenaan);
      var dots = el("div", "intro-dots");
      for (var i = 0, tot = totaal(); i < tot; i++) dots.appendChild(el("span", "dot" + (i === stap + (vanHub ? 1 : 0) ? " on" : "")));
      stappen()[stap](k);
      k.appendChild(dots);
      o.appendChild(k);
      var f = k.querySelector("h2"); if (f) { f.setAttribute("tabindex", "-1"); f.focus(); }
    }
    function verder() { stap++; teken(); }
    // 1. Welkom en taal
    function stap0(k) {
      // De ara zelf (3D) zwaait je welkom; lukt 3D niet, dan zijn plaatje
      var av = el("div", "intro-ara3d");
      k.appendChild(av);
      setTimeout(function () {
        var k3 = null;
        try { k3 = window.ARA3D && window.ARA3D.kloon ? window.ARA3D.kloon(av, { yaw: 0, flap: false, tak: true, pixels: 260 }) : null; } catch (e) { k3 = null; }
        if (!k3) av.innerHTML = '<img src="icons/ara.png" alt="">';
        else { introAra = k3; setTimeout(function () { try { if (k3.vleugels) { k3.vleugels(0.8); setTimeout(function () { k3.vleugels(0); }, 700); } } catch (e) {} }, 500); }
      }, 0);
      k.appendChild(el("h2", "", L(m("Welkom bij Speech Partner!", "Welcome to Speech Partner!", "Willkommen bei Speech Partner!", "Bienvenue dans Speech Partner !"))));
      k.appendChild(el("div", "", L(m("Spreek Spaans, ook als je het nog niet goed kent. Gratis, zonder account, en je gegevens blijven op je telefoon.", "Speak Spanish, even if you don't know it well yet. Free, no account, and your data stays on your phone.", "Sprich Spanisch, auch wenn du es noch nicht gut kannst. Kostenlos, ohne Konto, und deine Daten bleiben auf deinem Telefon.", "Parle espagnol, même si tu ne le connais pas encore bien. Gratuit, sans compte, et tes données restent sur ton téléphone."))));
      k.appendChild(el("div", "nl intro-vraag", L(m("Welke taal spreek je zelf?", "Which language do you speak?", "Welche Sprache sprichst du?", "Quelle langue parles-tu ?"))));
      var r = el("div", "chips");
      [["nl", "Nederlands"], ["en", "English"], ["de", "Deutsch"], ["fr", "Français"]].forEach(function (x) {
        var b = btn(x[1], "small" + (lang === x[0] ? " primary" : ""), function () {
          var sel = document.getElementById("langSel");
          if (sel && lang !== x[0]) { sel.value = x[0]; sel.dispatchEvent(new Event("change")); }
          teken();
        });
        b.setAttribute("data-taal", x[0]); b.setAttribute("aria-pressed", lang === x[0] ? "true" : "false");
        r.appendChild(b);
      });
      k.appendChild(r);
      k.appendChild(btn(L(m("Verder", "Next", "Weiter", "Suivant")) + " →", "primary intro-verder", verder));
    }
    // 2. Doel: bepaalt de startpagina
    function stap1(k) {
      k.appendChild(el("h2", "", L(m("Waarvoor wil je de app vooral gebruiken?", "What do you mainly want to use the app for?", "Wofür möchtest du die App vor allem nutzen?", "Pour quoi veux-tu surtout utiliser l'appli ?"))));
      INTRO_DOELEN.forEach(function (d) {
        var b = el("button", "intro-keuze" + (store.get("doel", "") === d[0] ? " on" : ""));
        b.type = "button"; b.setAttribute("data-doel", d[0]);
        b.appendChild(el("span", "intro-ico", d[1]));
        var t = el("span", "intro-kt"); t.appendChild(el("b", "", L(d[2]))); t.appendChild(el("span", "", L(d[3]))); b.appendChild(t);
        b.onclick = function () { store.set("doel", d[0]); verder(); };
        k.appendChild(b);
      });
      k.appendChild(el("div", "note", L(m("Je kunt later alles gebruiken; dit bepaalt alleen waar de app begint.", "You can use everything later; this only decides where the app starts.", "Du kannst später alles nutzen; das bestimmt nur, wo die App startet.", "Tu pourras tout utiliser ensuite ; cela décide seulement où l'appli commence."))));
    }
    // Je niveau (alleen bij leren en gesprekken)
    function stapNiv(k) {
      k.appendChild(el("h2", "", nivVraag()));
      k.appendChild(nivKnoppen(function () { verder(); }));
      k.appendChild(btn(L(m("Weet ik niet", "I don't know", "Weiß ich nicht", "Je ne sais pas")), "small niv-weetniet", function () { nivZet(1); verder(); }));
      k.appendChild(el("div", "note", L(m("Je kunt dit later wijzigen bij Leren of Instellingen.", "You can change this later in Learn or Settings.", "Du kannst das später unter Lernen oder Einstellungen ändern.", "Tu pourras le modifier plus tard dans Apprendre ou Réglages."))));
    }
    // 3. Meteen proberen: een zin intypen of kiezen en horen in het Spaans
    function stap2(k) {
      k.appendChild(el("h2", "", L(m("Probeer het meteen", "Try it right away", "Probier es gleich aus", "Essaie tout de suite"))));
      k.appendChild(el("div", "", L(m("Typ een zin in je eigen taal of kies een voorbeeld. Je hoort hem meteen in het Spaans.", "Type a sentence in your own language or pick an example. You hear it in Spanish right away.", "Tippe einen Satz in deiner Sprache oder wähle ein Beispiel. Du hörst ihn sofort auf Spanisch.", "Tape une phrase dans ta langue ou choisis un exemple. Tu l'entends tout de suite en espagnol."))));
      var inp = el("input", "intro-inp"); inp.type = "text"; inp.placeholder = (INTRO_VOORBEELD[lang] || INTRO_VOORBEELD.nl)[0];
      var uit = el("div", "intro-uit");
      function probeer(z) {
        inp.value = z; uit.innerHTML = "";
        var r = null; try { r = translateText(z); } catch (e) { r = null; }
        if (r && r.text) {
          var line = el("div", "line-row"), tx = el("div", "txt");
          tx.appendChild(el("div", "es", r.text)); line.appendChild(tx); line.appendChild(speakBtn(r.text)); line.appendChild(sterKnop(r.text, z));
          uit.appendChild(line);
          uit.appendChild(el("div", "note", L(m("Tik op ☆ om de zin te bewaren in Mijn zinnen.", "Tap ☆ to keep the sentence in My sentences.", "Tippe auf ☆, um den Satz in Meine Sätze zu speichern.", "Touche ☆ pour garder la phrase dans Mes phrases."))));
          speak(r.text);
          volgende.hidden = false;
        } else {
          uit.appendChild(el("div", "note", L(m("Deze zin kent de app nog niet. Kies een voorbeeld, of zet in de volgende stap de automatische vertaling klaar.", "The app doesn't know this sentence yet. Pick an example, or set up automatic translation in the next step.", "Diesen Satz kennt die App noch nicht. Wähle ein Beispiel oder richte im nächsten Schritt die automatische Übersetzung ein.", "L'appli ne connaît pas encore cette phrase. Choisis un exemple, ou prépare la traduction automatique à l'étape suivante."))));
          volgende.hidden = false;
        }
      }
      var rij = el("div", "row");
      rij.appendChild(inp);
      rij.appendChild(btn(T("Vertaal"), "primary small", function () { if (inp.value.trim()) probeer(inp.value.trim()); }));
      inp.onkeydown = function (e) { if (e.key === "Enter" && inp.value.trim()) probeer(inp.value.trim()); };
      k.appendChild(rij);
      var ch = el("div", "chips");
      (INTRO_VOORBEELD[lang] || INTRO_VOORBEELD.nl).forEach(function (z) { ch.appendChild(btn(z, "small intro-vb", function () { probeer(z); })); });
      k.appendChild(ch);
      k.appendChild(uit);
      var volgende = btn(L(m("Verder", "Next", "Weiter", "Suivant")) + " →", "primary intro-verder", verder);
      volgende.hidden = true;
      k.appendChild(volgende);
      k.appendChild(btn(L(m("Sla over", "Skip this step", "Diesen Schritt überspringen", "Passer cette étape")), "small", verder));
    }
    // 4. Klaar voor offline (in de losse app) of eerst op het beginscherm zetten (in Safari op de iPhone)
    function stap3(k) {
      var safariIOS = isIOS() && !inApp;
      if (safariIOS) {
        k.appendChild(el("h2", "", L(m("Zet de app op je beginscherm", "Put the app on your home screen", "Lege die App auf deinen Home-Bildschirm", "Mets l'appli sur ton écran d'accueil"))));
        var tm = null; try { tm = window.THUIS_STAP ? window.THUIS_STAP() : null; } catch (e) { tm = null; }
        k.appendChild(el("div", "", tm && tm.tekst ? tm.tekst : L(m("Tik in Safari op Deel en kies 'Zet op beginscherm'.", "In Safari, tap Share and choose 'Add to Home Screen'.", "Tippe in Safari auf Teilen und wähle 'Zum Home-Bildschirm'.", "Dans Safari, touche Partager et choisis « Sur l'écran d'accueil »."))));
        k.appendChild(el("div", "note", L(m("Doe dit eerst. De app op het beginscherm heeft een eigen opslag: wat je hier in de browser downloadt, moet je daar opnieuw downloaden. De downloads voor offline gebruik doe je daarom straks in de app zelf.", "Do this first. The home-screen app has its own storage: anything you download here in the browser would have to be downloaded again there. So do the offline downloads in the app itself.", "Mach das zuerst. Die App auf dem Home-Bildschirm hat einen eigenen Speicher: Was du hier im Browser herunterlädst, müsstest du dort erneut laden. Die Downloads für die Offline-Nutzung machst du deshalb gleich in der App selbst.", "Fais-le d'abord. L'appli sur l'écran d'accueil a son propre stockage : ce que tu télécharges ici dans le navigateur devrait être retéléchargé là-bas. Fais donc les téléchargements hors ligne dans l'appli elle-même."))));
        k.appendChild(btn(L(m("Begrepen", "Got it", "Verstanden", "Compris")), "primary intro-verder", function () { sluit(); }));
        return;
      }
      k.appendChild(el("h2", "", L(m("Klaar voor offline", "Ready for offline", "Bereit für offline", "Prêt pour le hors-ligne"))));
      k.appendChild(el("div", "", L(m("Download alles in één keer, dan werkt de app ook zonder internet: op reis, in het vliegtuig of in de bergen.", "Download everything at once and the app also works without internet: travelling, on a plane or in the mountains.", "Lade alles auf einmal herunter, dann funktioniert die App auch ohne Internet: auf Reisen, im Flugzeug oder in den Bergen.", "Télécharge tout en une fois et l'appli fonctionne aussi sans internet : en voyage, en avion ou à la montagne."))));
      // Na het downloaden (of als alles al klaarstaat) volgt de microfoontest
      k.appendChild(offlineBlok(function () { verder(); }, true));
      k.appendChild(btn(L(m("Later (bij Instellingen)", "Later (in Settings)", "Später (in den Einstellungen)", "Plus tard (dans les Réglages)")), "small intro-later", function () { sluit(); }));
    }
    // 5. Microfoon testen: iets zeggen in je eigen taal, zien wat de app verstond en het meteen in het Spaans horen
    function stap4(k) {
      k.appendChild(el("h2", "", L(m("Test de microfoon", "Test the microphone", "Teste das Mikrofon", "Teste le micro"))));
      k.appendChild(el("div", "", L(m("Tik op de microfoon en zeg een korte zin in het Nederlands. Je ziet wat de app verstond en hoort het in het Spaans.", "Tap the microphone and say a short sentence in English. You see what the app understood and hear it in Spanish.", "Tippe auf das Mikrofon und sag einen kurzen Satz auf Deutsch. Du siehst, was die App verstanden hat, und hörst es auf Spanisch.", "Touche le micro et dis une phrase courte en français. Tu vois ce que l'appli a compris et tu l'entends en espagnol."))));
      var uit = el("div", "intro-uit"), stop = null;
      var mk = btn("🎤 " + L(m("Spreek in", "Speak", "Sprechen", "Parler")), "primary intro-mic", function () {
        if (stop) { stop(); return; }
        uit.innerHTML = "";
        stop = introLuister(function (status) {
          if (status === "luistert") { mk.textContent = "■ " + L(m("Stop", "Stop", "Stopp", "Stop")); mk.classList.add("rec"); uit.innerHTML = ""; uit.appendChild(el("div", "bad listen-msg", "● " + T("Luistert…"))); }
          else if (status === "verwerkt") { mk.textContent = "⏳"; uit.innerHTML = ""; uit.appendChild(el("div", "note", L(m("Even verwerken…", "Processing…", "Wird verarbeitet…", "Traitement…")))); }
          else if (status === "laadt") { uit.innerHTML = ""; uit.appendChild(el("div", "note", L(m("Het spraakmodel wordt nog geladen. Even geduld…", "The speech model is still loading. One moment…", "Das Sprachmodell wird noch geladen. Einen Moment…", "Le modèle vocal se charge encore. Un instant…")))); }
        }, function (tekst, fout, reden) {
          stop = null; mk.classList.remove("rec");
          mk.textContent = "🎤 " + L(m("Nog een keer", "Again", "Noch einmal", "Encore"));
          uit.innerHTML = "";
          if (!tekst) {
            if (fout === "laadfout") {
              uit.appendChild(el("div", "note", L(m("Het spraakmodel kon niet worden geladen{r}. Tik op Nog een keer. Lukt het dan nog niet, sluit de app helemaal af en open hem opnieuw, liefst met wifi.", "The speech model couldn't be loaded{r}. Tap Again. If it still fails, close the app completely and open it again, preferably on wifi.", "Das Sprachmodell konnte nicht geladen werden{r}. Tippe auf Noch einmal. Klappt es dann immer noch nicht, schließ die App ganz und öffne sie wieder, am besten mit WLAN.", "Le modèle vocal n'a pas pu être chargé{r}. Touche Encore. Si ça ne marche toujours pas, ferme complètement l'appli et rouvre-la, de préférence en wifi.")).replace("{r}", reden ? " (" + reden + ")" : "")));
              uit.appendChild(whRapportKnop());
              return;
            }
            uit.appendChild(el("div", "note", fout === "geen-model"
              ? L(m("Het spraakmodel is nog niet gedownload. Ga terug en kies Download, of probeer het later via de microfoon bovenin.", "The speech model hasn't been downloaded yet. Go back and choose Download, or try later with the microphone at the top.", "Das Sprachmodell ist noch nicht heruntergeladen. Geh zurück und wähle Herunterladen, oder versuch es später mit dem Mikrofon oben.", "Le modèle vocal n'est pas encore téléchargé. Reviens en arrière et choisis Télécharger, ou essaie plus tard avec le micro en haut."))
              : fout === "geen-toegang"
              ? L(m("De app mag de microfoon niet gebruiken. Geef toestemming in de instellingen van je telefoon of browser.", "The app isn't allowed to use the microphone. Allow it in your phone or browser settings.", "Die App darf das Mikrofon nicht benutzen. Erlaube es in den Einstellungen deines Telefons oder Browsers.", "L'appli n'a pas accès au micro. Autorise-le dans les réglages de ton téléphone ou de ton navigateur."))
              : L(m("Geen spraak gehoord. Probeer het opnieuw, iets dichter bij de telefoon.", "No speech heard. Try again, a bit closer to the phone.", "Keine Sprache gehört. Versuch es noch einmal, etwas näher am Telefon.", "Aucune parole entendue. Réessaie, un peu plus près du téléphone."))));
            return;
          }
          uit.appendChild(el("div", "heard", T("Herkend") + ": " + tekst));
          var r = null; try { r = translateText(tekst); } catch (e) { r = null; }
          if (r && r.text) {
            var line = el("div", "line-row"), tx = el("div", "txt");
            tx.appendChild(el("div", "es", r.text)); line.appendChild(tx); line.appendChild(speakBtn(r.text)); line.appendChild(sterKnop(r.text, tekst));
            uit.appendChild(line); speak(r.text);
          } else if (bergAan()) {
            uit.appendChild(bergBlok(tekst, lang, BERG_DOEL));
          } else {
            uit.appendChild(el("div", "note", L(m("De microfoon werkt. Deze zin kent de app nog niet; met de automatische vertaling (Instellingen) lukt dat wel.", "The microphone works. The app doesn't know this sentence yet; automatic translation (Settings) can handle it.", "Das Mikrofon funktioniert. Diesen Satz kennt die App noch nicht; mit der automatischen Übersetzung (Einstellungen) klappt es.", "Le micro fonctionne. L'appli ne connaît pas encore cette phrase ; la traduction automatique (Réglages) peut s'en charger."))));
          }
        });
      });
      k.appendChild(mk);
      k.appendChild(uit);
      k.appendChild(btn(L(m("Klaar, naar de app", "Done, open the app", "Fertig, zur App", "Terminé, vers l'appli")) + " →", "primary intro-verder intro-klaar", function () { if (stop) stop(); sluit(); }));
    }
    teken();
  }
  // Eén opname in de eigen taal voor de microfoontest. melding("luistert" | "verwerkt" | "laadt"), klaar(tekst, fout).
  // Geeft een stopfunctie terug. Chrome/Edge: spraakherkenning van de browser; iPhone of zonder herkenning: Whisper op het toestel.
  function introLuister(melding, klaar) {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition, gedaan = false;
    function eind(t, f, r) { if (gedaan) return; gedaan = true; klaar(t, f, r); }
    stilVoorOpname();
    if (SR && !isIOS()) {
      var rec = null, gehoord = [];
      try { rec = new SR(); } catch (e) { rec = null; }
      if (!rec) { setTimeout(function () { eind(null, "fout"); }, 0); return function () {}; }
      rec.lang = G_BCP[lang] || "nl-NL"; rec.continuous = false; rec.interimResults = false; rec.maxAlternatives = 1;
      rec.onresult = function (ev) { for (var i = ev.resultIndex; i < ev.results.length; i++) if (ev.results[i].isFinal) { var t = (ev.results[i][0].transcript || "").trim(); if (t) gehoord.push(t); } };
      rec.onerror = function (ev) { var c = ev && ev.error; if (c === "not-allowed" || c === "service-not-allowed") eind(null, "geen-toegang"); };
      rec.onend = function () { eind(gehoord.join(" ") || null, "stil"); };
      try { rec.start(); melding("luistert"); } catch (e) { setTimeout(function () { eind(null, "fout"); }, 0); }
      return function () { try { rec.stop(); } catch (e) {} };
    }
    if (!store.get("whModel", null)) { setTimeout(function () { eind(null, "geen-model"); }, 0); return function () {}; }
    var gestopt = false, opnemen = false;
    if (!WH.ready) melding("laadt");
    whLoad().then(function () {
      if (gestopt) { eind(null, "stil"); return; }
      return prStartRecording(function (url, blob) {
        melding("verwerkt");
        whDecode(blob).then(function (pcm) {
          var peak = 0, i;
          for (i = 0; i < pcm.length; i++) { var a = Math.abs(pcm[i]); if (a > peak) peak = a; }
          if (peak > 0 && peak < 0.9) { var f = 0.9 / peak; for (i = 0; i < pcm.length; i++) pcm[i] *= f; }
          var oud = micDoel; micDoel = { wh: G_WH[lang] || "dutch" };
          var p = whRun(pcm); micDoel = oud; return p;
        }).then(function (t) {
          t = String(t || "").trim();
          eind(!t || /^[\[(*]|^m[uú]si[ck]a?\W*$|musique|subt[ií]tulo/i.test(t) ? null : t, "stil");
        }).catch(function () { eind(null, "fout"); });
      }).then(function (ok) {
        if (!ok) { eind(null, "geen-toegang"); return; }
        opnemen = true; melding("luistert");
        if (gestopt) prStopRecording();
      });
    }, function (e) { eind(null, "laadfout", e && (e.message || e.name) ? String(e.message || e.name).slice(0, 60) : ""); });
    return function () { gestopt = true; if (opnemen) prStopRecording(); };
  }
  window.SP_INTRO = { start: introStart };

  // Laat groot zien: de zin schermvullend, om de telefoon aan iemand te laten zien of te geven. ↻ draait de tekst om
  // voor iemand die tegenover je staat. Eigen laag boven de pagina, dus de pagina eronder blijft zoals hij was.
  function toonGroot(es, eigen, onzeker) {
    var oud = document.getElementById("toonGroot"); if (oud) oud.remove();
    var vorig = document.activeElement, d = el("div", "toon-groot"); d.id = "toonGroot";
    d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-label", L(m("Laat groot zien", "Show large", "Groß zeigen", "Afficher en grand")));
    function dicht() { document.removeEventListener("keydown", toets); d.remove(); if (vorig && vorig.focus) vorig.focus(); }
    function toets(e) { if (e.key === "Escape") dicht(); }
    var t = el("div", "toon-groot-tekst"), z = el("div", "toon-groot-es" + (es.length > 60 ? " lang" : ""), es);
    z.lang = gDoelCode(); t.appendChild(z);
    if (eigen) t.appendChild(el("div", "toon-groot-nl", eigen));
    if (onzeker) t.appendChild(el("div", "toon-groot-nl onzeker", "⚠ " + L(m("Deze vertaling is niet gecontroleerd en kan fout zijn.", "This translation has not been checked and may be wrong.", "Diese Übersetzung ist nicht geprüft und kann falsch sein.", "Cette traduction n'est pas vérifiée et peut être fausse."))));
    d.appendChild(t);
    var r = el("div", "toon-groot-knoppen");
    r.appendChild(btn("🔊 " + T("Luister"), "", function () { speak(es); }));
    r.appendChild(btn("↻ " + L(m("Draai om", "Turn around", "Umdrehen", "Retourner")), "", function () { t.classList.toggle("om"); }));
    var s = btn("✕ " + T("Sluiten"), "", dicht); r.appendChild(s);
    d.appendChild(r); document.body.appendChild(d); document.addEventListener("keydown", toets); s.focus();
  }
  function toonKnop(es, eigen, onzeker) {
    var b = el("button", "speak toon-knop", "⤢"); b.type = "button";
    b.title = L(m("Laat groot zien", "Show large", "Groß zeigen", "Afficher en grand")); b.setAttribute("aria-label", b.title);
    b.onclick = function (e) { e.stopPropagation(); toonGroot(es, eigen || "", typeof onzeker === "function" ? onzeker() : onzeker); };
    return b;
  }
  function showTranslation() {
    if (S.tab === "gesprek") { startChatFromTop(); return; }
    var box = document.getElementById("transOut");
    var r = translateText(document.getElementById("vtxt").value); if (r) wkTel(document.getElementById("vtxt").value, lang);
    box.hidden = false;
    box.innerHTML = "";
    var close = el("button", "close", "×");
    close.type = "button";
    close.setAttribute("aria-label", T("Sluit"));
    close.onclick = function () { box.hidden = true; };
    box.appendChild(close);
    if (!r) {
      box.appendChild(el("div", "bad", T("Typ eerst iets.")));
      return;
    }
    var invoerT = document.getElementById("vtxt").value;
    if (r.sentences) {
      r.sentences.forEach(function (x) {
        if (x.text) {
          var zw = el("div", "zin-blok"); box.appendChild(zw); zw.appendChild(el("div", "es", x.text));
          if (!x.vast) zekerNoot(zw, x.src, x.text); if (!x.reis) valseHint(box, x.src);
          if (!x.vast) samenIn(zw, x.src, x.text, function (t) { x.text = t; vulZinnen(); });
          return;
        }
        box.appendChild(el("div", "nl", "“" + x.src + "”: " + T("Deze zin kan ik nog niet grammaticaal vertalen. Woord voor woord:")));
        if (bergAan()) box.appendChild(bergBlok(x.src, lang, BERG_DOEL));
        if (x.parts.length) box.appendChild(el("div", "nl", x.parts.join(" · ")));
        if (x.missing.length) box.appendChild(el("div", "bad", T("Niet in de lijst:") + " " + x.missing.join(", ")));
      });
      var onderZ = el("div"); box.appendChild(onderZ); vulZinnen();
      function vulZinnen() {
        if (!onderZ) return;
        var ok = r.sentences.filter(function (x) { return x.text; }), okt = ok.map(function (x) { return x.text; }).join(" ");
        onderZ.innerHTML = ""; if (!okt) return;
        var rw = el("div", "row"); rw.appendChild(speakBtn(okt)); rw.appendChild(toonKnop(okt, invoerT, function () { return !!box.querySelector(".onzeker"); })); rw.appendChild(sterKnop(okt, invoerT)); onderZ.appendChild(rw);
        onderZ.appendChild(meldBlok({ zin: ok.map(function (x) { return x.src; }).join(" "), vert: okt, van: lang, naar: BERG_DOEL, bron: "app" }));
      }
      return;
    }
    if (r.text) {
      delete box.dataset.zeker;
      var zw = el("div", "zin-blok"), nu = r.text; box.appendChild(zw);
      zw.appendChild(el("div", "es", r.text));
      if (!r.whole && !r.bank && !r.learned) { var zs = zekerNoot(zw, invoerT, r.nzOrig || r.text); if (zs !== null) box.dataset.zeker = String(zs); }
      if (r.whole) box.appendChild(el("div", "nl", T("Dit is een vaste zin uit de gids.")));
      if (!r.reis) valseHint(box, invoerT);
      var onder = el("div"); box.appendChild(onder);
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
      });
    } else {
      // Geen grammaticaal correcte zin: alleen de woorden, met de betekenis per woord
      var bd0 = el("div", "samen-andere bedoel boven"); box.appendChild(bd0); bedoelIn(bd0, invoerT, "", true);
      box.appendChild(el("div", "nl", T("Deze zin kan ik nog niet grammaticaal vertalen. Woord voor woord:")));
      if (bergAan()) box.appendChild(bergBlok(invoerT, lang, BERG_DOEL));
      if (r.parts.length) box.appendChild(el("div", "nl", r.parts.join(" · ")));
      if (r.missing.length) box.appendChild(el("div", "bad", T("Niet in de lijst:") + " " + r.missing.join(", ")));
    }
  }

  // ---------- Gesprek (microfoon en typvak) ----------
  // ---- Zinnen herkennen en bijleren ----
  // Vergelijken gebeurt zonder accenten en leestekens, zodat kleine verschillen niet uitmaken.
  function norm(s) { return clean(s).normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  function lev(a, b) {
    var m = a.length, n = b.length, prev = [], cur = [], i, j;
    for (j = 0; j <= n; j++) prev[j] = j;
    for (i = 1; i <= m; i++) {
      cur = [i];
      for (j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1));
      prev = cur;
    }
    return prev[n];
  }
  function near(a, b) {
    if (a === b) return true;
    var L2 = Math.max(a.length, b.length);
    if (L2 < 6 || Math.abs(a.length - b.length) > 3) return false;
    return lev(a, b) / L2 <= 0.18;
  }
  var TALK_RE = [];
  TALK.forEach(function (t, i) {
    // ^ en $ in een patroon gelden voor de hele zin
    var alts = [], depth = 0, cur = "";
    t.re.split("").forEach(function (ch) {
      if (ch === "(" || ch === "[") depth++;
      if (ch === ")" || ch === "]") depth--;
      if (ch === "|" && depth === 0) { alts.push(cur); cur = ""; } else cur += ch;
    });
    alts.push(cur);
    var anchored = alts.map(function (alt) {
      var st = alt.charAt(0) === "^", en = alt.charAt(alt.length - 1) === "$";
      var core = alt.replace(/^\^/, "").replace(/\$$/, "");
      return (st ? "^" : "(?:^| )") + "(?:" + core + ")" + (en ? "$" : "");
    }).join("|");
    try { TALK_RE[i] = new RegExp(anchored); } catch (e) { TALK_RE[i] = /$^/; }
  });
  function findTalk(n) {
    for (var i = 0; i < TALK.length; i++) { if (TALK_RE[i].test(n)) return TALK[i]; }
    return null;
  }
  function findReact(n) {
    var hit = null;
    var n2 = n.replace(/^(hola|oye|bueno|pues) /, "");
    REACT.forEach(function (r) { var k = norm(r.es); if (!hit && (k === n || k === n2)) hit = r; });
    if (!hit) REACT.forEach(function (r) { var k = norm(r.es); if (!hit && (near(k, n) || near(k, n2))) hit = r; });
    return hit;
  }
  // Wat de gebruiker de app zelf heeft geleerd (blijft op het toestel staan)
  function learned(kind) { var o = store.get(kind, {}); return (o && typeof o === "object") ? o : {}; }
  function learnSentence(es, meaning) { var o = learned("geleerdZin"); var k = norm(es); o[k] = o[k] || {}; o[k][lang] = meaning; store.set("geleerdZin", o); }
  function learnWord(w, meaning) { var o = learned("geleerdWoord"); o[lang] = o[lang] || {}; o[lang][norm(w)] = meaning; store.set("geleerdWoord", o); }
  function learnReply(es, reply) { var o = learned("geleerdAntwoord"); var k = norm(es); o[k] = o[k] || []; if (o[k].indexOf(reply) < 0) o[k].push(reply); store.set("geleerdAntwoord", o); }

  var REV_NORM = {};
  var VERB_ENDS = ["ieron", "iendo", "aron", "amos", "emos", "imos", "aste", "iste", "ando", "aba", "ado", "ido", "ais", "eis", "an", "as", "en", "es", "io", "a", "e", "o", "i"];
  function revNorm(rev) {
    if (!REV_NORM[lang]) {
      var o = nullProto({}), k;
      for (k in rev) { var nk = norm(k); if (o[nk] === undefined) o[nk] = rev[k]; }
      REV_NORM[lang] = o;
    }
    return REV_NORM[lang];
  }
  function esToLang(text) {
    var r = esToLangSit(text);
    if (r && r.text && (r.learned || r.hulp || (r.whole && !r.about))) return r;
    var bk = bankVertaal(text, sitDoel(), lang);
    if (bk) return bk;
    var zb = bouwVertaal(text, sitDoel(), lang); if (zb) return zb;
    var from = "es", to = lang;
    if (ZIN_FIRST(from, to)) { var d0 = viaDelen(text, from, to, esToLangSit); if (d0) return d0; }
    if (r && r.text && !r.about) return r;
    return viaDelen(text, from, to, esToLangSit) || r;
  }
  function esToLangBase(text) {
    var hz = learned("geleerdZin")[norm(text)] ? null : GESPREKHULP.vertaal(text, sitDoel(), lang);
    if (hz) return { text: hz, whole: true, hulp: true, parts: [], missing: [] };
    return metNamen(function (t) {
      if (typeof ALLEDAAGS_MW === "undefined") return esToLangKern(t);
      return mwUit(esToLangKern(ALLEDAAGS_MW.samen(t, sitDoel())));
    }, text, sitDoel(), lang);
  }
  function esToLangKern(text) {
    var t = clean(text), n = norm(text);
    var ls = learned("geleerdZin")[n];
    if (ls && ls[lang]) return { text: ls[lang], whole: true, learned: true };
    var hit = null;
    allItems().forEach(function (it) { if (!hit && clean(it.es) === t) hit = it; });
    if (!hit) allItems().forEach(function (it) { if (!hit && norm(it.es) === n) hit = it; });
    // De noodzinnen (nood.js) staan ook in de vertaling van het gesprek, zodat dezelfde zin overal hetzelfde vertaalt
    if (!hit && typeof NOOD !== "undefined" && NOOD.zinnen) NOOD.zinnen.forEach(function (g) { if (!hit && g.z && g.z.es && (clean(g.z.es) === t || norm(g.z.es) === n)) hit = { m: g.z, es: g.z.es }; });
    if (hit) return { text: L(hit.m), whole: true, es: hit.es };
    var r = findReact(n);
    if (r) return { text: L(r.m), whole: true, es: r.es };
    var tk = findTalk(n);
    // Alleen een precieze zin telt meteen; een zin die er maar op lijkt ("Lo siento, está cerrado") gaat eerst langs de zinsmodule
    if (tk && !tk.gen && norm(tk.es) === n) return { text: L(tk.m), whole: true, es: tk.es };
    // Grammatica-motor (NL, EN, DE, FR): eerst de zin ontleden en opbouwen.
    // Lukt dat niet, dan valt de app terug op woord-voor-woord.
    // Nederlands: de zinsmodule (es-nl.js). Lukt die niet, dan alleen de woorden, geen ongrammaticale zin.
    if (lang === "nl" && typeof ES_NL !== "undefined" && typeof REVS !== "undefined" && REVS.nl) {
      var genNl = function (w) { return (typeof GRAM !== "undefined") ? GRAM.gen(w, "nl") : null; };
      var enl = null;
      try { enl = ES_NL.translate(text, REVS.nl, genNl); } catch (e) { enl = null; }
      if (!enl && typeof ZIN !== "undefined") { try { enl = ZIN.translate(text, "es", "nl", "m") || null; } catch (e) { enl = null; } }
      if (enl) return { text: enl, grammar: true, parts: [], missing: [] };
    }
    // Engels, Duits, Frans: de zinsmodule (zin-*.js). Lukt die niet, dan alleen de woorden.
    if ((lang === "en" || lang === "de" || lang === "fr") && typeof ZIN !== "undefined") {
      var zx = null;
      try { zx = ZIN.fromEs(text, lang); } catch (e) { zx = null; }
      if (zx) return { text: zx, grammar: true, parts: [], missing: [] };
    }
    // Pas als de zinsmodule niets vindt: de dichtstbijzijnde bekende zin (typefout), zodat "Trabajo" niet naar "Trabajé" springt
    allItems().forEach(function (it) { if (!hit && near(norm(it.es), n)) hit = it; });
    if (hit) return { text: L(hit.m), whole: true, es: hit.es, about: true };
    // De oude grammatica-motor (GRAM) maakte fouten in het Engels, Duits en Frans; die wordt hier niet meer gebruikt.
    if (false && typeof GRAM !== "undefined" && lang !== "nl") {
      var gw = function (s) {
        var lwx = learned("geleerdWoord")[lang] || {};
        if (lwx[norm(s)] !== undefined) return lwx[norm(s)];
        var PHX = (typeof PHRASES_ES !== "undefined" && PHRASES_ES[lang]) || {};
        if (PHX[s] !== undefined) return PHX[s];
        if (s.indexOf(" ") >= 0) return undefined;
        var rvx = REVS[lang];
        return rvx[s] !== undefined ? rvx[s] : revNorm(rvx)[norm(s)];
      };
      var gr = GRAM.translate(text, gw, lang);
      if (gr) return { text: gr.text, parts: gr.parts, missing: [], grammar: true };
    }
    var rev = REVS[lang], lw = learned("geleerdWoord")[lang] || {};
    var out = [], parts = [], missing = [];
    // Eerst meerwoordige uitdrukkingen (bijv. "fin de semana") als één geheel
    var PHE = (typeof PHRASES_ES !== "undefined" && PHRASES_ES[lang]) || {};
    var tw = t.split(" "), tokens = [];
    for (var ti = 0; ti < tw.length; ti++) {
      var hitP = null;
      for (var sz = 3; sz >= 2 && !hitP; sz--) {
        var cand = tw.slice(ti, ti + sz).join(" ");
        if (ti + sz <= tw.length && PHE[cand] !== undefined) hitP = { n: sz, w: cand, v: PHE[cand] };
      }
      if (hitP) { tokens.push({ w: hitP.w, v: hitP.v }); ti += hitP.n - 1; }
      else tokens.push({ w: tw[ti], v: undefined });
    }
    tokens.forEach(function (tok) {
      var w = tok.w;
      if (!w) return;
      if (tok.v !== undefined) { out.push(tok.v); parts.push(w + " = " + tok.v); return; }
      var v = lw[norm(w)] !== undefined ? lw[norm(w)] : rev[w];
      if (v === undefined) v = revNorm(rev)[norm(w)]; // ook zonder accenten getypt (rapido = rápido)
      var inf = null;
      if (v === undefined && typeof ES_LEMMA !== "undefined") { // eerst met de vormleer van de app (pidió -> pedir)
        var rnl = revNorm(rev), lh = ES_LEMMA.herken(w, function (x) { return rev[x] !== undefined || rnl[norm(x)] !== undefined; });
        if (lh) { inf = lh[0].v; v = rev[inf] !== undefined ? rev[inf] : rnl[norm(inf)]; }
      }
      if (v === undefined) { // vervoegde vorm: zoek het hele werkwoord op (trabaja -> trabajar)
        var rn = revNorm(rev), nw = norm(w);
        VERB_ENDS.some(function (e) {
          if (nw.length - e.length < 2 || nw.slice(-e.length) !== e) return false;
          return ["ar", "er", "ir"].some(function (x) {
            var c = nw.slice(0, nw.length - e.length) + x;
            if (rn[c] !== undefined) { v = rn[c]; inf = c; return true; }
            return false;
          });
        });
      }
      if (inf) { out.push(v); parts.push(w + " = " + v + " (" + inf + ")"); }
      else if (v !== undefined) { out.push(v); parts.push(w + " = " + v); }
      else { out.push("?"); parts.push(w + " = ?"); missing.push(w); }
    });
    // Geen grammaticaal correcte zin: de app toont dan alleen de woorden met hun betekenis
    return { text: "", parts: parts, missing: missing, unsupported: true };
  }

  // ---------- Geslacht van de gesprekspartner ----------
  // Instelling: "auto" (uit de zin van de partner, anders neutraal), "neutraal", "hij" of "zij".
  // We raden nooit uit de stem: alleen als de partner zelf een bijvoeglijk naamwoord met -o of -a gebruikt.
  var GEN_ADJ = ["cansad", "preocupad", "nervios", "emocionad", "preparad", "content", "list", "ocupad", "sorprendid", "enfadad", "perdid"];
  function partnerGenderSetting() { return store.get("partnerGender", "auto"); }
  function partnerGenderEffective() {
    var s0 = partnerGenderSetting();
    if (s0 === "hij" || s0 === "zij") return s0;
    if (s0 === "neutraal") return "neutraal";
    return store.get("partnerGenderAuto", null) || "neutraal";
  }
  // Uit een mededeling van de partner over zichzelf (estoy/soy/me siento + bijvoeglijk naamwoord)
  function detectPartnerGender(text) {
    if (/[¿?]/.test(text)) return null; // vragen gaan over de gebruiker, niet over de partner
    var m0 = text.toLowerCase().match(new RegExp("\\b(estoy|soy|me siento|estuve|estaba)\\s+(?:un poco |muy |bastante |algo |tan |)?(" + GEN_ADJ.join("|") + ")(o|a)\\b"));
    if (!m0) return null;
    return m0[3] === "a" ? "zij" : "hij";
  }
  // Maakt de Spaanse vorm passend bij het geslacht van de partner (hij: -o, zij: -a, neutraal: o/a)
  function genderEs(es) {
    if (!es) return es;
    var g = partnerGenderEffective();
    return es.replace(new RegExp("\\b(" + GEN_ADJ.join("|") + ")(o|a)(\\/a)?\\b", "g"), function (all, stem) {
      if (g === "hij") return stem + "o";
      if (g === "zij") return stem + "a";
      return stem + "o/a";
    });
  }

  // Reactie op een mededeling over een toestand, gevoel of drukte. De reactie gaat over precies dat
  // wat er gezegd is, niet over een algemene "wat leuk" of een onderwerp dat in de zin ontbreekt.
  var QWAT = { es: "¿Qué pasa?", m: { nl: "Wat is er aan de hand?", en: "What's going on?", de: "Was ist los?", fr: "Qu'est-ce qui se passe ?" } };
  var STATE_REACT = [
    { rx: /\b(cansad[oa]s?)\b/, a: { es: "Vaya, qué pena. Espero que descanses pronto.", m: { nl: "Wat jammer. Ik hoop dat je snel rust krijgt.", en: "Oh no, I hope you get some rest soon.", de: "Oh, das tut mir leid. Ich hoffe, du kannst dich bald ausruhen.", fr: "Oh, c'est dommage. J'espère que tu pourras bientôt te reposer." } }, q: QWAT },
    { rx: /\b(preocupad[oa]s?)\b/, a: { es: "Lo siento. Espero que todo se arregle pronto.", m: { nl: "Wat vervelend. Ik hoop dat het snel goed komt.", en: "I'm sorry. I hope it gets sorted soon.", de: "Das tut mir leid. Ich hoffe, es wird bald alles gut.", fr: "Je suis désolé. J'espère que ça s'arrangera vite." } }, q: QWAT },
    { rx: /\b(enferm[oa]s?)\b/, a: { es: "Lo siento mucho. Espero que te mejores pronto.", m: { nl: "Wat vervelend. Ik hoop dat je snel beter wordt.", en: "I'm sorry to hear that. I hope you feel better soon.", de: "Das tut mir leid. Ich hoffe, du wirst bald wieder gesund.", fr: "Je suis désolé. J'espère que tu vas vite aller mieux." } }, q: QWAT },
    { rx: /\b(tristes?)\b/, a: { es: "Lo siento. Espero que las cosas mejoren.", m: { nl: "Wat jammer. Ik hoop dat het beter gaat.", en: "I'm sorry. I hope things get better.", de: "Das tut mir leid. Ich hoffe, es wird besser.", fr: "Je suis désolé. J'espère que ça ira mieux." } }, q: QWAT },
    { rx: /\btengo (mucho|demasiado) (trabajo|que hacer)\b/, a: { es: "Uf, qué pesado. Espero que tengas tiempo para descansar.", m: { nl: "Wat zwaar. Ik hoop dat je tijd hebt om even uit te rusten.", en: "Oh, that's a lot. I hope you get time to rest.", de: "Oje, das ist viel. Ich hoffe, du hast Zeit zum Ausruhen.", fr: "Oh là là, c'est beaucoup. J'espère que tu auras le temps de te reposer." } }, q: { es: "¿Te gusta tu trabajo?", m: { nl: "Vind je je werk leuk?", en: "Do you like your work?", de: "Magst du deine Arbeit?", fr: "Tu aimes ton travail ?" } } },
    { rx: /\b(estoy|estamos|estás|está|están) (muy |bastante )?bien\b/, a: { es: "¡Me alegro! Qué bueno.", m: { nl: "Fijn om te horen!", en: "Good to hear!", de: "Schön zu hören!", fr: "Tant mieux !" } }, q: { es: "¿Qué has hecho hoy?", m: { nl: "Wat heb je vandaag gedaan?", en: "What have you done today?", de: "Was hast du heute gemacht?", fr: "Qu'est-ce que tu as fait aujourd'hui ?" } } }
  ];
  function stateReplies(text) {
    var t = text.toLowerCase();
    if (/\bno (estoy|está|estás|estamos|están) bien\b/.test(t)) {
      return { answer: { es: "Lo siento. ¿Qué pasa?", m: { nl: "Wat vervelend. Wat is er aan de hand?", en: "I'm sorry. What's going on?", de: "Das tut mir leid. Was ist los?", fr: "Je suis désolé. Qu'est-ce qui se passe ?" } }, questions: [{ es: "¿Quieres hablar de ello?", m: { nl: "Wil je erover praten?", en: "Do you want to talk about it?", de: "Willst du darüber reden?", fr: "Tu veux en parler ?" } }] };
    }
    if (/\b(no|ni)\b/.test(t)) return null; // ontkenningen: liever geen reactie dan een verkeerde
    for (var i = 0; i < STATE_REACT.length; i++) {
      var s = STATE_REACT[i];
      if (s.rx.test(t)) return { answer: s.a, questions: [{ es: s.q.es, m: s.q.m }] };
    }
    return null;
  }

  // Woord voor woord: elk Spaans woord met zijn betekenis in de gekozen taal (uit de woordenlijsten)
  // Woord voor woord onder een zin: elk Spaans woord met zijn betekenis
  function glossBlock(es) {
    var gl = wordGloss(es);
    if (!gl.length) return null;
    var gr = el("div", "gloss");
    gr.appendChild(el("div", "nl", T("Woord voor woord")));
    var gw = el("div", "gloss-words");
    gl.forEach(function (g) {
      var gi = el("span", "gloss-w");
      gi.appendChild(el("span", "gloss-es", g.es));
      gi.appendChild(el("span", "gloss-nl", g.m));
      gw.appendChild(gi);
    });
    gr.appendChild(gw);
    return gr;
  }
  // Werkwoorden in de zin (per zinsdeel ontleed): "bajo" en "camino" zijn dan "ik stap uit" en "lopen", niet "laag" en "weg"
  var GLOSS_UIT = { nl: "uitstappen", en: "get off", de: "aussteigen", fr: "descendre", es: "bajar" };
  var GLOSS_IN = { nl: "instappen", en: "get on", de: "einsteigen", fr: "monter", es: "subir" };
  function glossLemmas(es) {
    var out = [];
    if (typeof ZINI === "undefined" || !ZINI.es) return out;
    String(es).replace(/[¿¡]/g, "").split(/\s*(?:[,;]|\by\b|\be\b|\bpero\b|\bporque\b|\bque\b|\bo\b|\bcuando\b|\baunque\b|\bsi\b)\s*/i).forEach(function (part) {
      part = part.replace(/[.?!…]+\s*$/, "").trim();
      if (!part) return;
      try { var pz = ZINI.es(part.charAt(0).toUpperCase() + part.slice(1) + "."); if (pz && pz.v) out.push(pz.v); } catch (e) {}
    });
    return out;
  }
  function wordGloss(es) {
    var rev = REVS[lang] || {}, out = [];
    var lemmas = glossLemmas(es);
    var woorden = String(es).split(/\s+/);
    woorden.forEach(function (raw, wi) {
      var c = clean(raw).trim();
      if (!c) return;
      var g = rev[c];
      if (g === undefined) g = revNorm(rev)[norm(c)];
      if (typeof ZINC !== "undefined" && ZINC.ESF) {
        var alle = ZINC.ESF[c] || ZINC.ESFF[ZINC.fold(c)] || [];
        var hits = alle.filter(function (h) { return lemmas.indexOf(h.v) >= 0 || h.v === "bajar" || h.v === "subir"; });
        if (hits.length) {
          var v = hits[0].v, verder = woorden.slice(wi + 1, wi + 4).join(" ").toLowerCase();
          var voertuig = /(autobús|tren|coche|taxi|metro|tranvía|avión|barco)/.test(verder);
          if (v === "bajar" && /^(del|de la|de un)\b/.test(verder) && voertuig) g = GLOSS_UIT[lang] || g;
          else if (v === "subir" && /^(al|a la|a un)\b/.test(verder) && voertuig) g = GLOSS_IN[lang] || g;
          else if (lemmas.indexOf(v) >= 0 && (g === undefined || (hits[0].tense === "pres" && hits[0].p === 0) || c === "como")) g = rev[v] !== undefined ? rev[v] : g;
        }
      }
      if (g === undefined && typeof WOORDUITLEG !== "undefined") { var wu = WOORDUITLEG.woord(raw, lang, GLOSS); if (wu) g = wu; }
      out.push({ es: raw.replace(/[¿?¡!.,;:…"“”()]+/g, ""), m: g === undefined ? "?" : g });
    });
    return out;
  }
  // Vraagwoorden (ook zonder ¿ als spraakherkenning die weglaat)
  function isWhText(text) {
    return /(^|[\s¿¡,;:])(qu[ée]|cu[aá]l|cu[aá]les|c[oó]mo|d[oó]nde|cu[aá]ndo|cu[aá]nto|cu[aá]ntos|cu[aá]ntas|por qu[ée]|qui[ée]n|qui[ée]nes|para qu[ée])(?=[\s?¿.,!;:]|$)/i.test(text);
  }
  // Antwoorden die op de vraag passen. Ja/nee-vragen krijgen ja of nee; vraagwoordvragen een invulling.
  function questionReplies(text, tp, wh) {
    var x = tp ? tp.es : null, art = tp ? tp.art : null;
    var nlN = tp ? topicGloss("nl", x) : null;
    var followYou = { es: "¿Y tú?", m: { nl: "En jij?", en: "And you?", de: "Und du?", fr: "Et toi ?" } };
    if (!wh) {
      return {
        answers: [
          { es: "Sí, claro.", m: { nl: "Ja, natuurlijk.", en: "Yes, of course.", de: "Ja, klar.", fr: "Oui, bien sûr." } },
          { es: "No, gracias.", m: { nl: "Nee, dank je.", en: "No, thanks.", de: "Nein, danke.", fr: "Non, merci." } }
        ],
        questions: [{ es: "¿Por qué?", m: { nl: "Waarom?", en: "Why?", de: "Warum?", fr: "Pourquoi ?" } }]
      };
    }
    if (/\b(qu[ée]|cu[aá]l(es)?)\s+(es|son|era|fue)\b/i.test(text) && x) {
      // "¿Qué es tu tarea?": het antwoord is een invulling van wat er gevraagd wordt
      return {
        answers: [
          { es: "Mi " + x + " es de …", m: { nl: "Mijn " + nlN + " is voor …", en: "My " + topicGloss("en", x) + " is for …", de: "Meine " + topicGloss("de", x) + " ist für …", fr: "Mon " + topicGloss("fr", x) + " est pour …" } },
          { es: "Es de …", m: { nl: "Het gaat over …", en: "It's about …", de: "Es geht um …", fr: "C'est sur …" } }
        ],
        questions: [followYou, { es: "¿Para cuándo es?", m: { nl: "Wanneer moet het af zijn?", en: "When is it due?", de: "Wann ist es fällig?", fr: "C'est pour quand ?" } }]
      };
    }
    return {
      answers: [
        { es: "Es …", m: { nl: "Het is …", en: "It's …", de: "Es ist …", fr: "C'est …" } },
        { es: "No lo sé.", m: { nl: "Dat weet ik niet.", en: "I don't know.", de: "Das weiß ich nicht.", fr: "Je ne sais pas." } }
      ],
      questions: [followYou]
    };
  }

  // Foutmarge voor spraak en typefouten: een woord dat niet in de woordenlijst van de doeltaal staat,
  // wordt vervangen door het dichtstbijzijnde bekende woord (1 letter fout bij 4+ letters, 2 bij 8+ letters).
  // Woorden die wel bekend zijn, blijven ongewijzigd, dus "twaalf" wordt nooit "twee".
  var HEARD_VOCAB = {};
  function heardVocab(lang) {
    if (!HEARD_VOCAB[lang]) {
      var src = REVS[lang] || {};   // sleutels = woorden in de taal van de gesprekspartner
      var byLen = {};
      Object.keys(src).forEach(function (w) {
        var n = norm(w).toLowerCase();
        if (n.indexOf(" ") >= 0 || n.length < 4) return;
        (byLen[n.length] = byLen[n.length] || []).push(n);
      });
      HEARD_VOCAB[lang] = { known: Object.create(null), byLen: byLen };
      Object.keys(byLen).forEach(function (k) { byLen[k].forEach(function (n) { HEARD_VOCAB[lang].known[n] = 1; }); });
    }
    return HEARD_VOCAB[lang];
  }
  // Uitgeschakeld: gemeten op echte video's en 1400 opnames maakte deze correctie het Spaans slechter
  // (goede woorden werden vervangen; video: 13,9% -> 18,7% woordfouten). De zincorrectie (zin-herstel.js) blijft wel werken.
  var HEARD_FIX_AAN = false;
  function heardFix(text) {
    if (!HEARD_FIX_AAN) return text;
    var v = heardVocab(lang), out = [];
    String(text).split(/(\s+|[.,;:!?¿¡])/).forEach(function (tok) {
      var n = norm(tok).toLowerCase();
      if (!n || /^\s+$|^[.,;:!?¿¡]$/.test(tok) || n.length < 4 || v.known[n]) { out.push(tok); return; }
      var thr = n.length >= 8 ? 2 : 1, best = null, bestD = thr + 1, ties = 0;
      for (var L = n.length - thr; L <= n.length + thr; L++) {
        (v.byLen[L] || []).forEach(function (c) {
          var d = lev(n, c);
          if (d < bestD) { bestD = d; best = c; ties = 1; }
          else if (d === bestD && c !== best) ties++;
        });
      }
      out.push(best !== null && ties === 1 ? best : tok);
    });
    return out.join("");
  }
  // Keuzevraag ("¿Efectivo o tarjeta?", "Bar oder mit Karte?"): beide keuzes als antwoord
  var KEUZE = { es: [/^(.+?)\s+(?:o|u)\s+(.+)$/i, "por favor"], de: [/^(.+?)\s+oder\s+(.+)$/i, "bitte"], fr: [/^(.+?)\s+ou\s+(.+)$/i, "s'il vous plaît"],
    en: [/^(.+?)\s+or\s+(.+)$/i, "please"], nl: [/^(.+?)\s+of\s+(.+)$/i, "graag"] };
  function keuzeAntwoorden(text) {
    var t = String(text || "").trim();
    if (!/\?\s*$/.test(t)) return [];
    var k = KEUZE[sitDoel()];
    if (!k) return [];
    var m = k[0].exec(t.replace(/^[¿¡]\s*/, "").replace(/\s*\?\s*$/, ""));
    if (!m) return [];
    var a = m[1].trim(), b = m[2].trim();
    // Alleen korte keuzes (geen hele zinnen) en geen vraagwoord ervoor
    if (a.split(/\s+/).length > 4 || b.split(/\s+/).length > 4) return [];
    if (/^(wo|was|wie|wann|welche|where|what|how|which|when|où|que|quel|quelle|comment|quand|dónde|qué|cómo|cuál|cuándo|waar|wat|hoe|welke|wanneer)\b/i.test(a)) return [];
    function cap(x) { return x.charAt(0).toUpperCase() + x.slice(1); }
    return [cap(a) + ", " + k[1] + ".", cap(b) + ", " + k[1] + "."];
  }
  function makeTurn(text) {
    var text0 = text;
    text = heardFix(text);
    // Een zin die precies zo in het situatieboek staat, niet 'verbeteren' als herkenningsfout ("klantnummer")
    if (typeof SIT !== "undefined" && text !== text0 && SIT.vertaal(text0, sitDoel(), sitDoel() === "nl" ? "en" : "nl") && !SIT.vertaal(text, sitDoel(), sitDoel() === "nl" ? "en" : "nl")) text = String(text0).trim();
    var inBoek = false; if (typeof SIT !== "undefined") { SIT.zet(text, sitDoel()); inBoek = SIT.bezig(); }
    var n = norm(text);
    var genDetected = detectPartnerGender(text);
    if (genDetected) store.set("partnerGenderAuto", genDetected);
    var ANS = UI["Antwoord"];
    var replies = [];
    (learned("geleerdAntwoord")[n] || []).forEach(function (r) { replies.push({ label: UI["Mijn antwoord"], es: r, m: null }); });
    var react = findReact(n), tk = react ? null : findTalk(n);
    if (react) react.styles.forEach(function (s) { replies.push({ label: LBL[s[0]], es: s[1], m: s[2] }); });
    else if (tk) tk.a.forEach(function (x) { replies.push({ label: ANS, es: x.es, m: x.m }); });
    var fu = [], sr = null, tr = null;
    if (!react && !tk) {
      // Vragen (met vraagwoord of ¿) krijgen antwoorden die op de vraag passen, nooit een mededeling als "¡Qué bien!"
      var tp = topicOf(text), wh = isWhText(text), isQ = wh || /[¿?]/.test(text);
      if (isQ) {
        var qr = questionReplies(text, tp, wh);
        qr.answers.forEach(function (a) { replies.push({ label: ANS, es: a.es, m: a.m }); });
        fu = qr.questions.map(function (x) { return { label: UI["Vraag door"], es: x.es, m: x.m }; });
      } else {
        sr = /\b(estoy|me siento|tengo|estamos)\b/i.test(text) ? stateReplies(text) : null;
        // Een onderwerp-reactie ("¡Qué bien! Me gusta …") alleen als de ander zegt wat hij leuk vindt
        tr = sr || (tp && /\b(me gusta|me gustan|me encanta|me encantan|me interesa|prefiero|soy fan)\b/i.test(text) ? topicReplies(tp, false) : null);
        if (tr) {
          replies.push({ label: ANS, es: tr.answer.es, m: tr.answer.m });
          fu = tr.questions.map(function (x) { return { label: UI["Vraag door"], es: x.es, m: x.m }; });
        } else {
          // Geen onderwerp te vinden: vraag om herhaling of uitleg van wat er gezegd is
          [
            { es: "¿Puedes repetirlo, por favor?", m: { nl: "Kun je dat herhalen, alsjeblieft?", en: "Can you repeat that, please?", de: "Kannst du das bitte wiederholen?", fr: "Tu peux répéter, s'il te plaît ?" } },
            { es: "¿Qué quieres decir?", m: { nl: "Wat bedoel je?", en: "What do you mean?", de: "Was meinst du?", fr: "Qu'est-ce que tu veux dire ?" } }
          ].forEach(function (x) { fu.push({ label: UI["Vraag door"], es: x.es, m: x.m }); });
        }
      }
    }
    // Volgorde: je eigen opgeslagen antwoord, dan wat past bij de soort zin (js/hulp.js) of het situatieboek, dan de rest
    var sitA = (typeof SIT !== "undefined") ? SIT.antwoorden(text, sitDoel()) : [];
    var sitOpts = sitA.map(function (a) { return { label: ANS, es: a.doel, m: a.m, sit: true }; });
    var eigenA = replies.filter(function (o) { return o.label === UI["Mijn antwoord"]; });
    // De oude antwoorden tellen alleen als de zin bekend is, of als de ander iets over zichzelf zegt
    var oud = (react || tk || sr || tr) ? replies.concat(fu).filter(function (o) { return o.label !== UI["Mijn antwoord"]; }).map(function (o) { return { label: o.label, es: genderEs(o.es), m: o.m }; }) : [];
    if (tk && norm(tk.es) !== n) oud = [];
    var opts = eigenA.concat(gAntwoorden(text, sitOpts, inBoek, oud));
    opts = gondNaBeurt(text, opts);
    return { es: text.trim(), tr: esToLang(text), options: opts, gen: genDetected };
  }

  // Zoekt het onderwerp van een zin: het zelfstandig naamwoord na een lidwoord of bezittelijk voornaamwoord
  var TOPIC_STOP = ["el", "la", "los", "las", "un", "una", "unos", "unas", "tu", "tus", "mi", "mis", "su", "sus",
    "de", "del", "que", "como", "qué", "por", "para", "y", "o", "a", "en", "con", "es", "son", "esta", "está", "estás",
    "estoy", "estamos", "tiene", "tienes", "tengo", "hay", "muy", "bien", "hoy", "ya", "no", "sí", "si", "te", "me", "se",
    "lo", "le", "al", "yo", "tú", "usted", "fin", "cuando", "donde", "dónde", "cuándo", "cuánto", "cuántos", "también"];
  var TOPIC_M = ["mapa", "día", "problema", "sistema", "programa", "idioma", "planeta", "tema", "clima", "sofá"];

  function topicOf(text) {
    var ws = text.toLowerCase().replace(/[^a-záéíóúüñ\s]/g, " ").split(/\s+/).filter(Boolean);
    var DET = ["el", "la", "los", "las", "un", "una", "tu", "tus", "mi", "mis", "su", "sus"];
    var mk = function (det, noun) {
      var art = (det === "la" || det === "las") ? "la" : (det === "el" || det === "los") ? "el" : null;
      if (!art) art = (/a$/.test(noun) && TOPIC_M.indexOf(noun) < 0) ? "la" : "el";
      return { es: noun, art: art, det: det };
    };
    for (var i = 0; i < ws.length - 1; i++) {
      if (DET.indexOf(ws[i]) >= 0 && TOPIC_STOP.indexOf(ws[i + 1]) < 0 && ws[i + 1].length > 2) return mk(ws[i], ws[i + 1]);
    }
    return null; // zonder lidwoord of bezittelijk voornaamwoord geen onderwerp (bijv. "hace frío")
  }

  // Vertaling van het onderwerp in een taal, zonder lidwoord (voor de Nederlandse, Engelse, Duitse en Franse zinnen)
  function topicGloss(l, es) {
    var r = REVS[l], v = r && r[es];
    if (!v) return es;
    v = String(v).split(/\s*[\/;,]\s*/)[0];
    if (l === "de" || l === "fr") v = v.replace(/^(der|die|das|ein|eine|le|la|les|un|une|l')\s*/i, "");
    return v;
  }

  // Antwoorden over het onderwerp van de zin. Het geslacht komt uit de tabel van de grammatica.
  // Staat het woord niet in de tabel, dan blijven de antwoorden zonder naam ("Ich mag es.") en
  // blijft het antwoord over het onderwerp, nooit een willekeurige vraag.
  function topicReplies(tp, isQ) {
    var x = tp.es, art = tp.art, dk = tp.det;
    var dSpec = (dk === "un" || dk === "una") ? "un" : (dk === "tu" || dk === "tus") ? "tu" : (dk === "mi" || dk === "mis") ? "mi" : "el";
    // Bezittelijk voornaamwoord volgt wie met wie praat: zegt de gesprekspartner "mi hermano", dan is dat zijn broer en vraag jij naar "tu hermano".
    var famUn = /^(un|una|unos|unas)$/.test(dk) && /^(hermano|hermana|hermanos|hermanas|padre|madre|padres|hijo|hija|hijos|hijas|perro|perra|gato|gata|amigo|amiga|amigos|amigas|novio|novia|marido|esposa|esposo|abuelo|abuela|tío|tía|primo|prima|sobrino|sobrina|jefe|jefa|compañero|compañera)$/.test(x);
    var poss = /^(mi|mis|tu|tus|su|sus)$/.test(dk) || famUn, plD = /s$/.test(dk);
    var dSpecQ = poss ? "tu" : dSpec;
    var dSpecA = /^(mi|mis|su|sus)$/.test(dk) || famUn ? "tu" : /^(tu|tus)$/.test(dk) ? "mi" : dSpec;
    var artQ = poss ? (plD ? "tus" : "tu") : art;
    var artA = dSpecA === "tu" ? (plD ? "tus" : "tu") : dSpecA === "mi" ? (plD ? "mis" : "mi") : art;
    var gD = (typeof GRAM !== "undefined") ? GRAM.gen(x, "de") : null;
    var gF = (typeof GRAM !== "undefined") ? GRAM.gen(x, "fr") : null;
    var known = !!(gD && gF);
    var g = gD || "m", gfr = gF || "m";
    var np = function (l, det, role) { return known ? GRAM.np(l, det, x, role, null) : null; };
    var capDE = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
    var nlN = topicGloss("nl", x), enBare = topicGloss("en", x), enN = "the " + enBare;
    // Nederlands geslacht uit de woordtabel: de/het. Staat het woord er niet in, dan "dat" zonder lidwoord.
    var gN = (typeof GRAM !== "undefined") ? GRAM.gen(x, "nl") : null;
    var nlNoun = gN === "n" ? "het " + nlN : gN === "c" ? "de " + nlN : "dat";
    var nlPron = gN === "n" ? "dat" : gN === "c" ? "die" : "dat";
    var pDE = { m: "er", f: "sie", n: "es" }[g], pFR = gfr === "f" ? "elle" : "il";
    var deAcc = np("de", dSpecA, "acc"), frAcc = np("fr", dSpecA, "acc");
    var deAccQ = np("de", dSpecQ, "acc"), frAccQ = np("fr", dSpecQ, "acc");
    var deNom = np("de", "el", "nom"), deNomQ = np("de", dSpecQ, "nom");
    if (!isQ) { // mededeling: reageer enthousiast en vraag door over hetzelfde onderwerp
      return {
        answer: { es: "¡Qué bien! Me gusta " + artA + " " + x + ".",
          m: { nl: "Wat leuk! Ik vind " + nlNoun + " ook leuk.", en: "How nice! I like " + enN + ".",
            de: "Wie schön! Ich mag " + (deAcc || "es") + ".",
            fr: "Super ! " + (frAcc ? "J'aime " + frAcc : "Je l'aime bien") + "." } },
        questions: [
          { es: "¿Cómo se llama " + artQ + " " + x + "?",
            m: { nl: "Hoe heet " + nlPron + "?", en: "What is its name?",
              de: "Wie heißt " + (known ? pDE : "es") + "?", fr: "Comment s'appelle-t-" + (known ? pFR : "il") + " ?" } },
          { es: "¿Cómo es " + artQ + " " + x + "?",
            m: { nl: "Hoe is " + nlNoun + "?", en: "What is " + enN + " like?",
              de: "Wie ist " + (deNomQ || deNom || "es") + "?", fr: "Comment est-" + (known ? pFR : "il") + " ?" } }
        ]
      };
    }
    return {
      answer: { es: "Mi " + x + " está muy bien, gracias.",
        m: { nl: "Met mijn " + nlN + " gaat het goed, dank je.", en: "My " + enBare + " is doing very well, thanks.",
          de: (known ? capDE(np("de", "mi", "dat")) + " geht es" : "Es geht ihm") + " sehr gut, danke.",
          fr: known ? "Ça va très bien pour " + np("fr", "mi", "acc") + ", merci." : "Ça va très bien, merci." } },
      questions: [
        { es: "¿Te gusta " + artQ + " " + x + "?",
          m: { nl: "Vind je " + nlNoun + " leuk?", en: "Do you like " + enN + "?",
            de: "Magst du " + (deAccQ || deAcc || "es") + "?", fr: "Tu aimes " + (frAccQ || frAcc || "ça") + " ?" } },
        { es: "¿Cómo es " + artQ + " " + x + "?",
          m: { nl: "Hoe is " + nlNoun + "?", en: "What is " + enN + " like?",
            de: "Wie ist " + (deNomQ || deNom || "es") + "?", fr: "Comment est-" + (known ? pFR : "il") + " ?" } }
      ]
    };
  }

  function isIOS() {
    return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  }
  function errorText(code) {
    if (code === "not-allowed" || code === "service-not-allowed") return T("Microfoon is niet toegestaan op deze pagina. Typ hieronder wat je gesprekspartner zei.");
    if (code === "no-speech") return T("Geen spraak gehoord. Probeer het opnieuw.");
    if (code === "audio-capture" && isIOS()) return T("Op iPhone werkt spraakherkenning in Safari vaak niet. Typ hieronder wat je gesprekspartner zei.");
    if (code === "audio-capture") return T("De microfoon kan niet worden gebruikt. Sluit andere apps of tabbladen die de microfoon gebruiken, controleer de microfoon-toegang van je browser, of typ hieronder.");
    return T("Spraakherkenning gaf een fout") + " (" + code + "). " + T("Typ hieronder wat je gesprekspartner zei.");
  }

  // ---- Spraak op iPhone: Whisper draait in de browser (gratis, zonder server) ----
  // De gebruiker kiest zelf of en welk spraakmodel wordt gedownload; daarna blijft het op het toestel staan.
  var WH = { rec: null, chunks: [], stream: null, worker: null, ready: false, pending: null, jobs: {}, jobId: 0 };
  var WH_MODELS = { tiny: "onnx-community/whisper-tiny", base: "onnx-community/whisper-base" };

  // Diagnose: elke stap van de spraakroute wordt genoteerd, zodat een fout precies aan te wijzen is.
  var APP_VERSION = "6.10";
  // Versies waarvoor gebruikers de app opnieuw op hun beginscherm moeten zetten (oude icoon weg, nieuwe erop).
  // Bij zo'n update verschijnt eenmalig een melding met uitleg.
  var REINSTALL_VERSIONS = ["1.8"];
  var WH_LOG = [];
  function whLog(msg) {
    var d = new Date();
    WH_LOG.push(("0" + d.getMinutes()).slice(-2) + ":" + ("0" + d.getSeconds()).slice(-2) + " " + msg);
    if (WH_LOG.length > 40) WH_LOG.shift();
    if (MERK && Object.keys(MERK).length) merkSchrijf();
  }
  function whReport() {
    return "SpeechPartner v" + APP_VERSION + "\n" + navigator.userAgent + "\n" +
      "standalone: " + (!!navigator.standalone) + " | model: " + store.get("whModel", "-") + " | ready: " + WH.ready + " | zuinig: " + ZUINIG + "\n" +
      (WH_LOG.length ? WH_LOG.join("\n") : "(nog geen stappen)");
  }
  // Knop onder "Geen spraak gehoord (opname 0 s)": het stappenverslag van de opname kopiëren, om mee te sturen
  function whRapportKnop() {
    var b = btn(T("Foutrapport kopiëren"), "small", function () {
      var tekst = whReport();
      var ok = function () { b.textContent = T("Gekopieerd. Plak het in een bericht, dan kan de fout worden opgezocht."); };
      try { navigator.clipboard.writeText(tekst).then(ok, function () { window.prompt("", tekst); }); } catch (e) { window.prompt("", tekst); }
    });
    return b;
  }
  window.addEventListener("error", function (e) { whLog("JS-fout: " + (e && e.message)); });
  window.addEventListener("unhandledrejection", function (e) { whLog("Promise-fout: " + (e && e.reason && (e.reason.message || e.reason))); });

  // ---- Geheugen op de iPhone ----
  // Raakt het werkgeheugen vol, dan sluit de iPhone de pagina en opent hem opnieuw. Tijdens zwaar werk (opnemen, laden,
  // vertalen) staat er daarom een merkteken op het toestel. Staat het er nog bij het openen, dan is de app onderbroken:
  // het gesprek komt terug en de app gaat over op de zuinige stand.
  var MERK = {}, ZUINIG = !!store.get("zuinig", false), MERK_OUD = null;
  function merkSchrijf() {
    if (!isIOS()) return;
    var k = Object.keys(MERK);
    if (!k.length || document.visibilityState === "hidden") { if (store.get("whBezig", null)) store.set("whBezig", null); return; }
    var b = { t: Date.now(), wat: k.join("+"), z: ZUINIG, tab: S.tab, mode: S.gMode || "", log: WH_LOG.slice(-25) };
    try { store.set("whBezig", Object.assign({ c: S.convo.slice(-20) }, b)); } catch (e) { try { store.set("whBezig", b); } catch (x) {} }
  }
  function merk(k, aan) { if (!isIOS() || !!MERK[k] === !!aan) return; if (aan) MERK[k] = 1; else delete MERK[k]; merkSchrijf(); }
  window.addEventListener("pagehide", function () { if (isIOS() && store.get("whBezig", null)) store.set("whBezig", null); });
  document.addEventListener("visibilitychange", merkSchrijf);
  (function () {
    var b = isIOS() ? store.get("whBezig", null) : null;
    if (b) store.set("whBezig", null);
    if (b && Date.now() - b.t < 15 * 60000) { MERK_OUD = b; ZUINIG = true; store.set("zuinig", true); if (/laden/.test(b.wat) && /opname/.test(b.wat)) store.set("whEerst", true); }
    window.SP_ZUINIG = ZUINIG;
  })();
  // De vertaler (berg.js) meldt wanneer hij begint en klaar is. In de zuinige stand staat er maar één zwaar onderdeel tegelijk klaar.
  window.SP_GEHEUGEN = {
    iphone: isIOS,
    voor: function () { clearTimeout(WH.straks); merk("vertalen", true); if (ZUINIG && !S.listening && !MERK.opname && (!S.whLoading || WH.voorlaad)) whReset(); },
    na: function () { merk("vertalen", false); whVoorladen(); }
  };
  // Zuinige stand, midden in een gesprek met de microfoon: na de vertaling het spraakmodel alvast weer klaarzetten,
  // zodat je bij de volgende zin niet hoeft te wachten. Pas nadat de vertaler uit het geheugen is.
  function whVoorladen() {
    clearTimeout(WH.straks); if (!ZUINIG || !WH.gebruikt || !whGehad()) return;
    WH.straks = setTimeout(function () {
      if (WH.ready || WH.pending || S.tab !== "gesprek" || document.hidden || Object.keys(MERK).length) return;
      WH.voorlaad = true; whLoad().catch(function () {}).then(function () { WH.voorlaad = false; });
    }, 1200);
  }
  // Is dit spraakmodel al eens helemaal geladen op dit toestel? Zo niet, dan eerst downloaden en dan pas opnemen.
  function whGehad() { var k = store.get("whModel", null); return !!k && store.get("whGehad", "") === k; }
  // Is het spraakmodel echt op de telefoon bewaard? Bij een volle opslag lukt dat niet en zou het telkens opnieuw downloaden.
  function whBewaard() {
    var mod14 = store.get("whModel", "tiny"); if (typeof caches === "undefined") { store.set("whGehad", mod14); return; }
    caches.open("transformers-cache").then(function (c) { return c.keys(); }).then(function (l) {
      if (l.some(function (r) { return r.url.indexOf("whisper-" + mod14) >= 0; })) { store.set("whGehad", mod14); return; }
      store.set("whGehad", ""); if (WH.volGezegd) return;
      if (MERK.opname || S.listening) { setTimeout(whBewaard, 3000); return; }
      WH.volGezegd = true;
      whLog("spraakmodel niet bewaard (opslag vol?)");
      S.note = L(m("Het spraakmodel is niet op je telefoon bewaard. Waarschijnlijk is de opslag vol. Maak ruimte vrij, anders downloadt de app het elke keer opnieuw.", "The speech model was not saved on your phone. The storage is probably full. Free up some space, otherwise the app downloads it again every time.", "Das Sprachmodell wurde nicht auf deinem Handy gespeichert. Wahrscheinlich ist der Speicher voll. Mach Platz frei, sonst lädt die App es jedes Mal neu herunter.", "Le modèle vocal n'a pas été enregistré sur ton téléphone. Le stockage est sans doute plein. Libère de la place, sinon l'application le retélécharge à chaque fois."));
      if (S.tab === "gesprek") render();
    }).catch(function () {});
  }
  function merkHerstel() {
    var b = MERK_OUD; if (!b) return; MERK_OUD = null;
    WH_LOG = (b.log || []).concat(["--- app opnieuw gestart door het toestel, tijdens: " + b.wat + (b.z ? " (zuinige stand)" : "")]);
    var gsp = b.tab === "gesprek" && b.mode !== "oefen";
    if (gsp) { S.convo = b.c || []; S.gMode = "chat"; }
    try { go(gsp ? "gesprek" : (b.mode === "oefen" || b.tab === "leerpad" ? "leerpad" : b.tab)); } catch (e) {}
    var box = el("div", "card reinstall-note geheugen-kaart");
    box.setAttribute("role", "status");
    box.appendChild(el("b", "", L(m("Je iPhone heeft de app opnieuw gestart", "Your iPhone restarted the app", "Dein iPhone hat die App neu gestartet", "Ton iPhone a redémarré l'application"))));
    box.appendChild(el("div", "", L(gsp ? m("Waarschijnlijk was het werkgeheugen vol. Je gesprek staat er nog, maar je laatste opname niet.", "The memory was probably full. Your conversation is still here, but your last recording is not.", "Wahrscheinlich war der Arbeitsspeicher voll. Dein Gespräch ist noch da, deine letzte Aufnahme aber nicht.", "La mémoire était sans doute pleine. Ta conversation est toujours là, mais pas ton dernier enregistrement.") : m("Waarschijnlijk was het werkgeheugen vol. Je laatste opname is niet bewaard.", "The memory was probably full. Your last recording was not saved.", "Wahrscheinlich war der Arbeitsspeicher voll. Deine letzte Aufnahme wurde nicht gespeichert.", "La mémoire était sans doute pleine. Ton dernier enregistrement n'a pas été gardé."))));
    box.appendChild(el("div", "", L(b.z ? m("Sluit andere apps en probeer het nog eens. Gebeurt het weer, kopieer dan het foutrapport en stuur het op.", "Close other apps and try again. If it happens again, copy the error report and send it.", "Schließe andere Apps und versuche es noch einmal. Passiert es wieder, kopiere den Fehlerbericht und schick ihn.", "Ferme les autres applications et réessaie. Si cela se reproduit, copie le rapport d'erreur et envoie-le.") : m("De app gebruikt vanaf nu minder geheugen. Probeer het nog eens. Je kunt dit wijzigen bij Instellingen > Geluid en stem.", "From now on the app uses less memory. Try again. You can change this in Settings > Sound and voice.", "Die App braucht ab jetzt weniger Speicher. Versuche es noch einmal. Du kannst das unter Einstellungen > Ton und Stimme ändern.", "L'application utilise maintenant moins de mémoire. Réessaie. Tu peux changer cela dans Réglages > Son et voix."))));
    var rij = el("div", "chips"), weg = function () { if (box.parentNode) box.parentNode.removeChild(box); };
    rij.appendChild(btn(L(m("Begrepen", "Got it", "Verstanden", "Compris")), "primary small", weg));
    if (b.z && store.get("whModel", "") === "base") rij.appendChild(btn(L(m("Kies het kleine spraakmodel (40 MB)", "Choose the small speech model (40 MB)", "Kleines Sprachmodell wählen (40 MB)", "Choisir le petit modèle vocal (40 Mo)")), "small", function () { store.set("whModel", "tiny"); whReset(); weg(); render(); }));
    rij.appendChild(whRapportKnop());
    box.appendChild(rij); document.body.appendChild(box);
  }
  // Instellingen > Geluid en stem (alleen op de iPhone)
  function zuinigInstelling() {
    whInstelling();
    var rij = document.getElementById("zuinigRij"), c = document.getElementById("zuinigOk"); if (!rij || !c) return;
    rij.hidden = !isIOS(); c.checked = ZUINIG;
    c.onchange = function () {
      ZUINIG = window.SP_ZUINIG = c.checked; store.set("zuinig", ZUINIG);
      if (window.PiperTTS && PiperTTS.setAllowed) PiperTTS.setAllowed(!ZUINIG && !!store.get("piperOk", false));
      var n = document.getElementById("zuinigNote"); n.hidden = false; n.textContent = L(m("Sluit de app en open hem opnieuw. Dan geldt het helemaal.", "Close the app and open it again. Then it fully applies.", "Schließe die App und öffne sie neu. Dann gilt es ganz.", "Ferme l'application et rouvre-la. Ce sera alors entièrement actif."));
    };
  }
  // ---- Ronde 13: in Gesprek kiest Whisper (iPhone) uit zinnen die de app kent ----
  // Eerst zoekt de app op klank de zinnen die het meest lijken op wat er verstaan is; daarna rekent hetzelfde spraakmodel uit
  // welke het best bij het geluid past. Duidelijk: die zin. Twijfel: "Bedoelde de ander…?". Anders blijft staan wat er verstaan is.
  // Grenzen geijkt op 60 opnames in vijf talen (28-12-2026), g = gemiddelde logkans per teken.
  var GKIES = { zeker: -1.65, zekerLaat: -1.4, voor: 0.6, onder: 0.75, vraag: -2.35, eerste: 10, meer: 24, traag: 4500, lijst: null };
  var GK_NEE = { es: /\b(no|nunca|nada|nadie|tampoco|sin)\b/, de: /\b(nicht|kein\w*|nie|nichts)\b/, fr: /\b(ne|n|pas|jamais|rien|sans)\b/, en: /\b(not|no|never|nothing|don t|can t|doesn t|didn t|isn t|won t)\b/, nl: /\b(niet|geen|nooit|niets|niks|zonder)\b/ };
  function gkKaal(s) { return ZIN_HERSTEL.sleutel(String(s).replace(/['’]/g, " ")); }
  // Alles wat een gesprekspartner in de app zegt: situatieboek, Per werkwoord en de hulp in Gesprek
  function gkLijst() {
    if (GKIES.lijst) return GKIES.lijst;
    var d = opdDoel(), al = {}, uit = [], kol = { de: 1, nl: 2, en: 3, fr: 4, es: 5 }[d], hk = ["es", "nl", "en", "de", "fr"].indexOf(d);
    function erbij(z) { var k; if (!z || /…|\b(Anna|Tom)\b/.test(z) || z.length > 90 || al[k = gkKaal(z)]) return; al[k] = 1; uit.push({ z: z, k: ZIN_HERSTEL.klank(z, d) }); }
    if (typeof SITUATIES !== "undefined") SITUATIES.forEach(function (s) { (s.r || []).forEach(function (b, i) { if (b[0] !== "a") return; erbij(b[kol]); ((s.v || {})[i] || []).forEach(function (v) { erbij(v[kol - 1]); }); }); });
    if (typeof WERKWOORDEN !== "undefined") WERKWOORDEN.forEach(function (w) { w.z.forEach(function (r) { if (r[0] === "a") erbij(r[kol]); }); });
    if (typeof GESPREKHULP !== "undefined" && GESPREKHULP.data) GESPREKHULP.data.forEach(function (x) { x.z.forEach(function (r) { erbij(r[hk]); }); });
    return GKIES.lijst = uit;
  }
  // Een zin die de ander in de app precies zo zegt, niet 'herstellen' naar een andere bekende zin ("Hast du Kinder?" werd "Hast du Hunger?")
  function gkBekend(t) { var k = gkKaal(t); if (!GKIES.set) { GKIES.set = {}; gkLijst().forEach(function (x) { GKIES.set[gkKaal(x.z)] = 1; }); } return GKIES.set[k] === 1; }
  // l: [{ z, g }], raw: g van wat er verstaan is. Uitkomst: { s: "zeker" | "vraag" | "niets", z, l }
  function gkOordeel(l, raw, t, grens) {
    var o = l.slice().sort(function (a, b) { return b.g - a.g; }), a = o[0], b = o[1] || { g: -9 }; if (!a) return { s: "niets" };
    var re = GK_NEE[opdDoel()], nee = re.test(gkKaal(a.z)) !== re.test(gkKaal(t));
    if (a.g >= grens && a.g - b.g >= GKIES.voor && a.g >= raw - GKIES.onder && !(nee && raw > -1.2) && !(raw > -0.45 && a.g < raw - 0.3)) return { s: "zeker", z: a.z };
    if (raw < -0.75 && a.g >= GKIES.vraag && a.g >= raw - 1.3) return { s: "vraag", l: o.filter(function (x) { return x.g >= a.g - 0.9 && x.g >= -2.8; }).slice(0, 3).map(function (x) { return x.z; }) };
    return { s: "niets" };
  }
  // Voor de microfoon (alleen wat de ander zegt): geeft de zin terug, of null (dan blijft de verstane tekst staan)
  function gesprekKies(audio, t, duur) {
    S.bedoel = null;
    var k = gkKaal(t), d = opdDoel(); if (!ZIN_HERSTEL || k.length < 2 || audio.length > 12 * 16000 || k.split(" ").length > 14 && !/(\b\S+\b)( \1){2}/.test(k)) return Promise.resolve(null);
    var l = gkLijst(), q = ZIN_HERSTEL.klank(t, d).slice(0, 80);
    var al = l.filter(function (x) { return gkKaal(x.z) === k; })[0]; if (al) return Promise.resolve(al.z);   // al goed verstaan
    var top = l.map(function (x) { return { z: x.z, s: ZIN_HERSTEL.gelijkenis(q, x.k) }; }).sort(function (a, b) { return b.s - a.s; }), traag = duur > GKIES.traag;
    var n1 = traag ? 5 : GKIES.eerste, ruw = String(t).slice(0, 120);
    function past(u, van) { return u.map(function (x, i) { return { z: top[van + i].z, g: x.g }; }); }
    return whKies(audio.slice(), [ruw].concat(top.slice(0, n1).map(function (x) { return x.z; }))).then(function (u) {
      var raw = u[0].g, a = past(u.slice(1), 0), r = gkOordeel(a, raw, t, GKIES.zeker);
      if (r.s === "zeker" || raw >= -0.9 || traag) return r;
      return whKies(audio.slice(), top.slice(n1, GKIES.meer).map(function (x) { return x.z; })).then(function (v) { return gkOordeel(a.concat(past(v, n1)), raw, t, GKIES.zekerLaat); }, function () { return r; });
    }).then(function (r) {
      whLog("bekende zinnen: " + r.s);
      if (r.s === "vraag") S.bedoel = { l: r.l, t: String(t).trim(), doel: micDoel, toon: WH.toon };
      return r.s === "zeker" ? r.z : null;
    });
  }
  // Kaart boven de invoer: wat bedoelde de ander?
  function gkKaart() {
    var b = S.bedoel; if (!b || S.listening) return null;
    var c = el("div", "card bedoel-kaart"); c.setAttribute("role", "group");
    c.appendChild(el("div", "sec-title", L(m("Bedoelde de ander…?", "Did the other person mean…?", "Meinte die andere Person…?", "L'autre personne voulait dire… ?"))));
    function neem(z) { S.bedoel = null; S.note = ""; micDoel = b.doel; WH.vast = z; WH.toon = b.toon; micResult(z); naarMic(); }
    var rij = el("div", "bedoel-rij");
    b.l.forEach(function (z) {
      var k = el("button", "snel bedoel-zin"), tr = ""; k.type = "button"; try { tr = gVertAnder(z).text || ""; } catch (e) {}
      k.appendChild(el("span", "snel-es", z)); if (tr) k.appendChild(el("span", "snel-tr", tr)); k.onclick = function () { neem(z); }; rij.appendChild(k);
    });
    c.appendChild(rij);
    var kn = el("div", "chips");
    kn.appendChild(btn(L(m("Nee, dit is gezegd:", "No, this was said:", "Nein, das wurde gesagt:", "Non, on a dit :")) + " " + b.t.slice(0, 60), "small bedoel-ruw", function () { neem(b.t); }));
    kn.appendChild(btn(L(m("Opnieuw inspreken", "Record again", "Neu aufnehmen", "Réenregistrer")), "small bedoel-weg", function () { S.bedoel = null; S.note = ""; render(); }));
    c.appendChild(kn); return c;
  }
  // Keuze van het spraakmodel bij Klaar voor offline: niet meer ongevraagd het kleine
  var WH_KEUS = [["tiny", 40, m("Snel, ongeveer 40 MB", "Fast, about 40 MB", "Schnell, etwa 40 MB", "Rapide, environ 40 Mo")], ["base", 80, m("Nauwkeuriger, ongeveer 80 MB. Langzamer en vraagt meer geheugen.", "More accurate, about 80 MB. Slower and needs more memory.", "Genauer, etwa 80 MB. Langsamer und braucht mehr Speicher.", "Plus précis, environ 80 Mo. Plus lent et demande plus de mémoire.")]];
  function whKeuzeRij(d, na) {
    var w = el("div", "wh-keuze"); w.setAttribute("role", "radiogroup"); w.setAttribute("aria-label", L(m("Spraakmodel", "Speech model", "Sprachmodell", "Modèle vocal")));
    WH_KEUS.forEach(function (x) {
      var l = el("label", "chk"), r = document.createElement("input"); r.type = "radio"; r.name = "whKeuze"; r.value = x[0]; r.checked = (d.model || "tiny") === x[0];
      r.onchange = function () { d.model = x[0]; d.mb = x[1]; na(); };
      l.appendChild(r); l.appendChild(el("span", "", " " + L(x[2]))); w.appendChild(l);
    });
    return w;
  }
  window.SP_KIES = { herstel: herstelZin, oordeel: gkOordeel, lijst: gkLijst, kies: gesprekKies, offline: function () { return offlineBlok(function () {}); }, rapport: whReport };   // alleen voor de tests
  function whSetStatus(text) {
    if (text && (WH.voorlaad || S.listening || MERK.opname)) text = "";   // stil op de achtergrond
    S.whStatus = text;
    var n = document.getElementById("whStatus");
    if (n) { n.textContent = text; n.style.display = text ? "" : "none"; }
  }
  // Het model draait in een aparte werker. Is het al eens geladen, dan mag het laden naast het opnemen lopen (zie whStart).
  function whLoad() {
    if (WH.ready) return Promise.resolve(true);
    if (WH.pending) return WH.pending;
    var model = WH_MODELS[store.get("whModel", "tiny")] || WH_MODELS.tiny;
    S.whLoading = true;
    if (window.BERG && BERG.loslaten) BERG.loslaten();
    var beurt = WH.beurt = (WH.beurt || 0) + 1, nooit = new Promise(function () {});
    merk("laden", true);
    try { if (isIOS() && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {}); } catch (e) {}
    whLog("model laden: " + model);
    whSetStatus(T("Spraakmodel laden…"));
    // eerst een lopende vertaling laten eindigen: samen vragen ze te veel geheugen
    WH.pending = (isIOS() && window.BERG && BERG.rustig ? BERG.rustig() : Promise.resolve()).then(function () { return beurt !== WH.beurt ? nooit : new Promise(function (resolve, reject) {
      var w;
      try { w = new Worker("js/whisper-worker.js", { type: "module" }); } catch (e) { reject(e); return; }
      WH.worker = w; WH.jobs = {}; WH.jobId = 0;
      w.onmessage = function (ev) {
        var d = ev.data || {};
        if (d.type === "progress") {
          whSetStatus(T("Spraakmodel laden…") + " " + Math.round(d.loaded / 1048576) + " / " + Math.round(d.total / 1048576) + " MB");
        } else if (d.type === "ready") {
          resolve(true);
        } else if (d.type === "result") {
          if (WH.jobs[d.id]) { WH.jobs[d.id][0](d.text); delete WH.jobs[d.id]; }
        } else if (d.type === "keus") {
          if (WH.jobs[d.id]) { WH.jobs[d.id][0](d.uit); delete WH.jobs[d.id]; }
        } else if (d.type === "error") {
          if (d.phase === "load") reject(new Error(d.message));
          else if (WH.jobs[d.id]) { WH.jobs[d.id][1](new Error(d.message)); delete WH.jobs[d.id]; }
        }
      };
      w.onerror = function (e) { reject(new Error((e && e.message) || "worker")); };
      w.postMessage({ type: "load", model: model });
    }); }).then(function () {
      WH.ready = true; S.whLoading = false; whSetStatus("");
      merk("laden", false); setTimeout(whBewaard, 400);
      whLog("model klaar");
      return true;
    }, function (e) {
      WH.pending = null; WH.ready = false; S.whLoading = false; whSetStatus("");
      merk("laden", false);
      whLog("model FOUT: " + (e && e.message));
      if (WH.worker) { try { WH.worker.terminate(); } catch (x) {} WH.worker = null; }
      throw e;
    });
    return WH.pending;
  }
  function whReset() {
    if (WH.worker) { try { WH.worker.terminate(); } catch (x) {} }
    WH.beurt = (WH.beurt || 0) + 1; WH.voorlaad = false; if (S.whLoading) { merk("laden", false); whSetStatus(""); }
    WH.worker = null; WH.pending = null; WH.ready = false; S.whLoading = false;
  }
  function whRun(audio) {
    return new Promise(function (resolve, reject) {
      var id = ++WH.jobId;
      WH.jobs[id] = [resolve, reject];
      WH.worker.postMessage({ type: "run", id: id, audio: audio, language: micDoel && micDoel.wh ? micDoel.wh : "spanish" }, [audio.buffer]);
    });
  }
  function whLoadWithNote() {
    return whLoad().then(function () {
      S.note = T("Het spraakmodel is klaar. Tik op Opnemen.");
      if (S.tab === "gesprek") render();
    }).catch(function (e) {
      S.note = whErr(e);
      if (S.tab === "gesprek") render();
    });
  }

  // Geluid decoderen en zelf naar 16 kHz mono omrekenen (werkt ook op oudere iPhones).
  function whDecode(blob) {
    return blob.arrayBuffer().then(function (buf) {
      var AC = window.AudioContext || window.webkitAudioContext;
      var ac = new AC();
      return new Promise(function (res, rej) { ac.decodeAudioData(buf, res, rej); }).then(function (audio) {
        try { if (ac.state !== "closed") ac.close().catch(function () {}); } catch (e) {}
        var ch = audio.numberOfChannels, len = audio.length, mono = new Float32Array(len), c, i;
        for (c = 0; c < ch; c++) {
          var d = audio.getChannelData(c);
          for (i = 0; i < len; i++) mono[i] += d[i] / ch;
        }
        var ratio = audio.sampleRate / 16000;
        var n = Math.max(1, Math.floor(len / ratio)), out = new Float32Array(n);
        for (i = 0; i < n; i++) {
          var pos = i * ratio, i0 = Math.floor(pos), i1 = Math.min(i0 + 1, len - 1), f = pos - i0;
          out[i] = mono[i0] * (1 - f) + mono[i1] * f;
        }
        return out;
      });
    });
  }

  function whErr(e) {
    var msg = e && (e.message || e.name) ? String(e.message || e.name).slice(0, 120) : "";
    return T("Spraakherkenning gaf een fout") + (msg ? " (" + msg + ")" : "") + ". " + T("Typ hieronder wat je gesprekspartner zei.");
  }

  // Keuzekaart: toestemming voor het downloaden van het spraakmodel
  function whConsentCard() {
    var c = el("div", "card panel");
    c.appendChild(el("div", "sec-title", T("Spraakmodel downloaden?")));
    c.appendChild(el("div", "", T("Om Spaans te verstaan op de iPhone downloadt de app eenmalig een spraakmodel. Het blijft daarna op je toestel staan en werkt ook zonder internet. Gebruik bij voorkeur wifi.")));
    var row = el("div", "chips");
    function choose(kind) {
      store.set("whModel", kind);
      whReset();
      S.whAsk = false; S.note = "";
      render();
      whLoadWithNote();
    }
    row.appendChild(btn(T("Snel (ongeveer 40 MB)"), "primary small", function () { choose("tiny"); }));
    row.appendChild(btn(T("Nauwkeuriger (ongeveer 80 MB, trager)"), "small", function () { choose("base"); }));
    row.appendChild(btn(T("Niet nu"), "small", function () { S.whAsk = false; render(); }));
    c.appendChild(row);
    return c;
  }

  // Opnemen op iPhone: het geluid wordt rechtstreeks als ruwe samples opgevangen (geen bestand
  // dat achteraf gedecodeerd moet worden), daarna naar 16 kHz gebracht en op volume gebracht.
  // Volgorde: eerst de microfoon, daarna pas de audio-motor. Een audio-motor die vóór de microfoon
  // start, kan op de iPhone niet meer opstarten ("Failed to start the audio device") en het systeem
  // sluit dan de microfoon. Gaat de microfoon toch dicht voordat er geluid binnenkomt, dan begint de
  // app één keer helemaal opnieuw met een verse microfoon en audio-motor.
  function whSessie() {
    var s = navigator.audioSession;
    return s ? "; geluidssessie: " + s.type + "/" + (s.state || "?") : "";
  }
  function whOpruimen() {
    clearTimeout(WH.watch);
    try { WH.proc.onaudioprocess = null; WH.src.disconnect(); WH.proc.disconnect(); } catch (e) {}
    if (WH.rec) { try { WH.rec.ondataavailable = null; WH.rec.stop(); } catch (e) {} WH.rec = null; }
    WH.chunks = [];
    if (WH.stream) { WH.stream.getTracks().forEach(function (t) { t.onended = null; t.stop(); }); WH.stream = null; }
    if (WH.ac) { var oud = WH.ac; WH.ac = null; oud.onstatechange = null; try { oud.close().catch(function () {}); } catch (e) {} }
  }
  function whOpnieuw(reden) {
    if (WH.opnieuw || !S.wrec || (WH.pcm && WH.pcm.length)) return false;
    WH.opnieuw = true;
    whLog(reden + "; opnieuw beginnen met een verse microfoon");
    whOpruimen();
    setTimeout(function () { if (S.wrec) whVang(); }, 400);
    return true;
  }
  function whStart() {
    if (!store.get("whModel", null)) { S.whAsk = true; S.note = ""; naarMic(); return; }
    WH.gebruikt = true; clearTimeout(WH.straks);
    if (!WH.ready && (!whGehad() || store.get("whEerst", false))) {
      // De eerste keer: eerst het model laden (downloaden), pas daarna opnemen.
      S.note = T("Het spraakmodel wordt nog geladen. Wacht even.");
      naarMic();
      whLoadWithNote();
      return;
    }
    if (WH.starting) return;
    WH.opnieuw = false; WH.pcm = [];
    if (window.BERG && BERG.loslaten) BERG.loslaten();
    merk("opname", true);
    whLog("opname gevraagd" + (WH.ready ? "" : " (spraakmodel laadt ernaast)") + whSessie());
    WH.voorlaad = false; whSetStatus("");
    if (!WH.ready) whLoad().catch(function () {});   // een fout komt terug bij het verwerken
    whVang();
  }
  function whVang() {
    WH.starting = true;
    var AC = window.AudioContext || window.webkitAudioContext;
    navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: true } }).then(function (stream) {
      WH.starting = false;
      if (WH.opnieuw && !S.wrec) { stream.getTracks().forEach(function (t) { t.stop(); }); return; }   // intussen gestopt
      WH.stream = stream; WH.pcm = [];
      var trk = stream.getAudioTracks()[0];
      whLog("microfoon ok: " + (trk ? trk.label + " (" + trk.readyState + ")" : "geen spoor") + whSessie());
      if (trk && trk.readyState !== "live" && !WH.opnieuw) {
        S.wrec = true; S.listening = true;
        if (whOpnieuw("microfoon was al dicht")) return;
      }
      if (trk) {
        trk.onended = function () { whLog("microfoonspoor BEEINDIGD door het systeem"); whOpnieuw("microfoon gesloten voor er geluid was"); };
        trk.onmute = function () { whLog("microfoon gedempt door het systeem"); };
      }

      // Route 1: ruwe samples via de audio-motor, pas aangemaakt nu de microfoon loopt.
      function wire(ctx) {
        WH.ac = ctx; WH.rate = ctx.sampleRate;
        var src = ctx.createMediaStreamSource(stream);
        var proc = ctx.createScriptProcessor(4096, 1, 1);
        var mute = ctx.createGain(); mute.gain.value = 0;
        proc.onaudioprocess = function (e) { WH.pcm.push(new Float32Array(e.inputBuffer.getChannelData(0))); };
        src.connect(proc); proc.connect(mute); mute.connect(ctx.destination);
        WH.src = src; WH.proc = proc;
        ctx.onstatechange = function () { whLog("audio-status: " + ctx.state); };
        try { var r = ctx.resume(); if (r && r.catch) r.catch(function (e) { whLog("audio-motor start FOUT: " + (e && e.message)); }); } catch (e) {}
        whLog("audio-motor gekoppeld: " + ctx.state + " " + ctx.sampleRate + " Hz");
      }
      try { wire(new AC()); } catch (e) { whLog("audio-motor FOUT: " + e.message); }
      WH.watch = setTimeout(function () {
        if (!S.wrec || WH.pcm.length) return;
        var live = WH.stream && WH.stream.getAudioTracks()[0] && WH.stream.getAudioTracks()[0].readyState === "live";
        whLog("geen samples na 0,8 s (audio " + (WH.ac ? WH.ac.state : "-") + ", microfoon " + (live ? "open" : "dicht") + ")");
        if (!live && whOpnieuw("microfoon dicht")) return;
        try { WH.proc.onaudioprocess = null; WH.src.disconnect(); WH.proc.disconnect(); var oud = WH.ac; oud.onstatechange = null; oud.close().catch(function () {}); } catch (e) {}
        try { wire(new AC()); } catch (e) { whLog("nieuwe audio-motor FOUT: " + e.message); }
      }, 800);

      // Route 2 (reserve): gewone opname als bestand, voor als route 1 niets oplevert.
      WH.rec = null; WH.chunks = [];
      if (window.MediaRecorder) {
        try {
          var rec = new MediaRecorder(stream);
          rec.ondataavailable = function (e) { if (e.data && e.data.size) WH.chunks.push(e.data); };
          rec.start();
          WH.rec = rec;
          whLog("reserve-opname gestart (" + (rec.mimeType || "?") + ")");
        } catch (e) { whLog("reserve-opname FOUT: " + e.message); }
      }
      S.listening = true; S.wrec = true; S.note = "";
      updateMic(); render();
    }).catch(function (e) {
      WH.starting = false;
      merk("opname", false);
      whLog("microfoon FOUT: " + (e && (e.name + " " + e.message)));
      if (WH.opnieuw) {
        // de tweede poging mislukte: netjes stoppen zodat de gebruiker het opnieuw kan proberen
        S.listening = false; S.wrec = false; S.whRapport = true;
        S.note = T("Geen spraak gehoord. Probeer het opnieuw.");
        updateMic(); naarMic();
        return;
      }
      S.note = e && e.name && !/NotAllowed|Security|Permission/.test(e.name) ? L(m("De microfoon startte niet. Probeer het nog eens of typ de zin.", "The microphone didn't start. Try again or type the sentence.", "Das Mikrofon ist nicht gestartet. Versuch es noch einmal oder tippe den Satz.", "Le micro n'a pas démarré. Réessaie ou écris la phrase.")) : errorText("not-allowed");
      naarMic();
    });
  }

  // Samples naar 16 kHz brengen
  function whTo16k(flat, rate) {
    var ratio = rate / 16000, len = flat.length, n = Math.floor(len / ratio), out = new Float32Array(n), i;
    for (i = 0; i < n; i++) {
      var pos = i * ratio, i0 = Math.floor(pos), i1 = Math.min(i0 + 1, len - 1), f = pos - i0;
      out[i] = flat[i0] * (1 - f) + flat[i1] * f;
    }
    return out;
  }

  function whStop() {
    clearTimeout(WH.watch);
    try { WH.proc.onaudioprocess = null; WH.src.disconnect(); WH.proc.disconnect(); } catch (e) {}
    var rate = WH.rate || 48000;
    var chunks = WH.pcm || []; WH.pcm = [];
    var len = 0, i;
    for (i = 0; i < chunks.length; i++) len += chunks[i].length;
    whLog("opname gestopt: route 1 gaf " + chunks.length + " blokken, " + (Math.round(len / rate * 10) / 10) + " s, " + rate + " Hz");
    S.listening = false; S.wrec = false;
    S.note = T("Bezig met verwerken…");
    updateMic(); naarMic();

    function release() {
      naOpname();
      if (WH.stream) { WH.stream.getTracks().forEach(function (t) { t.stop(); }); WH.stream = null; }
      if (WH.ac) { try { WH.ac.close().catch(function () {}); } catch (e) {} WH.ac = null; }
    }
    // Reserve-opname afsluiten en als samples teruggeven (of null)
    function backup() {
      var rec = WH.rec; WH.rec = null;
      if (!rec || rec.state === "inactive") return Promise.resolve(null);
      return new Promise(function (resolve) {
        var done = false;
        function fin() {
          if (done) return; done = true;
          var blob = new Blob(WH.chunks, { type: rec.mimeType || "audio/mp4" });
          WH.chunks = [];
          whLog("reserve-opname: " + blob.size + " bytes");
          if (!blob.size) { resolve(null); return; }
          whDecode(blob).then(resolve, function (e) { whLog("reserve decoderen FOUT: " + (e && e.message)); resolve(null); });
        }
        rec.onstop = fin;
        try { rec.stop(); } catch (e) { fin(); }
        setTimeout(fin, 2500);
      });
    }

    var p;
    if (len >= rate * 0.3) {
      var flat = new Float32Array(len), o = 0;
      for (i = 0; i < chunks.length; i++) { flat.set(chunks[i], o); o += chunks[i].length; }
      var peak1 = 0;
      for (i = 0; i < len; i += 7) { var a = flat[i] < 0 ? -flat[i] : flat[i]; if (a > peak1) peak1 = a; }
      if (peak1 > 0.002) { if (WH.rec) { try { WH.rec.stop(); } catch (e) {} WH.rec = null; } p = Promise.resolve(whTo16k(flat, rate)); }
      else { whLog("route 1 is stil (volume 0%); reserve gebruiken"); p = backup(); }
    } else {
      p = backup();
    }
    p.then(function (out) {
      release();
      if (!out || out.length < 16000 * 0.3) {
        whLog("geen bruikbaar geluid uit beide routes");
        S.note = T("Geen spraak gehoord. Probeer het opnieuw.") + " (" + T("opname") + " 0 s)";
        S.whRapport = true; merk("opname", false);
        naarMic(); return null;
      }
      // Eerst achtergrondgeluid dempen (brom, ruis), daarna pas het volume gelijkmaken.
      if (window.SpraakSchoon) out = SpraakSchoon.clean(out, 16000);
      var n = out.length, peak = 0, k;
      for (k = 0; k < n; k++) { var v = out[k] < 0 ? -out[k] : out[k]; if (v > peak) peak = v; }
      // Zachte opnames (partner op afstand) versterken tot een normaal niveau.
      if (peak > 0.002) { var g = Math.min(0.9 / peak, 40); for (k = 0; k < n; k++) out[k] *= g; }
      var secs = Math.round(n / 1600) / 10;
      whLog(secs + " s, volume " + Math.round(peak * 100) + "%; naar model");
      var info = " (" + T("opname") + " " + secs + " s, " + T("volume") + " " + Math.round(peak * 100) + "%";
      try { WH.toon = window.ZINSOORT ? ZINSOORT.toon(out, 16000) : null; } catch (e) { WH.toon = null; }
      var kies6 = micDoel && micDoel.kies, t13 = Date.now();   // Zeg het zelf; in Gesprek: wat de ander zegt
      if (!kies6 && (!micDoel || micDoel.zin === "doel")) kies6 = function (a, t) { return gesprekKies(a, t, Date.now() - t13); };
      var kopie6 = kies6 ? out.slice() : null; S.bedoel = null; WH.vast = null;
      return whLoad().catch(function () { return whLoad(); }).then(function () { t13 = Date.now(); return whRun(out); }).then(function (res) {
        if (!kies6) return res;
        return kies6(kopie6, String(res || "").trim()).then(function (t) { if (t) WH.vast = t; return t || res; }, function (e) { whLog("kiezen overgeslagen: " + (e && e.message)); return res; });
      }).then(function (res) {
        var text = String(res || "").trim();
        whLog("model antwoord: \"" + text.slice(0, 60) + "\"");
        S.note = ""; merk("opname", false);
        if (S.bedoel) { naarMic(); setTimeout(function () { var k = document.querySelector(".bedoel-kaart"); if (k) k.scrollIntoView({ block: "center" }); }, 450); return; }
        // Whisper zet stilte of ruis soms om in (música) of [Music]: dat telt niet als zin.
        var junk = /^[\(\[\{].*[\)\]\}]$/.test(text) || /^[\W_]+$/.test(text);
        if (text.length >= 2 && !junk) micResult(text);
        else S.note = T("Geen spraak gehoord. Probeer het opnieuw.") + info + (text ? ", " + T("gehoord") + ": " + text.slice(0, 40) : "") + ")";
        naarMic();
      });
    }).catch(function (e) {
      release();
      whLog("verwerken FOUT: " + (e && e.message)); merk("opname", false);
      S.note = whErr(e);
      naarMic();
    });
  }

  // Opname via de spraakherkenning van de browser. Stopt de herkenning zelf (dat gebeurt na een stilte),
  // dan start de app hem opnieuw, tot de gebruiker op Stop tikt. Alles wat gehoord is, blijft bewaard.
  var micStop = null;
  // Herkende zin naar de bekende zin uit de app (zin-herstel.js). Staat uit tot de steekproef van zinnen is gekeurd.
  // Niet toegepast in de uitspraaktrainer: daar zou een verkeerde uitspraak dan goed lijken.
  var ZINHERSTEL_AAN = true;
  function herstelZin(t) {
    if (t && (WH.vast === t || gkBekend(t))) return t;   // gekozen of al bekend
    try {
      if (ZINHERSTEL_AAN && window.ZIN_HERSTEL && window.ZINNEN_ES) return ZIN_HERSTEL.corrigeer(t, ZINNEN_ES).tekst;
    } catch (e) {}
    return t;
  }

  // Bestemming van de huidige opname: standaard een beurt van de gesprekspartner (doeltaal); de chat (Ik zeg)
  // en Gesprek geven een andere taal en een eigen verwerking mee.
  var micDoel = null;
  function naarMic() { if (micDoel && micDoel.blijf) { micDoel.blijf(); return; } go("gesprek"); scrollGesprekEnd(); }
  function micResult(t) {
    if (WH.vast !== t) t = zinLeestekens(t);
    if (micDoel && micDoel.onText) micDoel.onText(t);
    else gAnderZegt(herstelZin(t));
  }
  // Leestekens afleiden (zinsoort.js): bekende zin, de woorden, de toon en het gesprek. Alleen in Gesprek.
  function zinLeestekens(t) {
    var zt = micDoel ? micDoel.zin : "doel";
    if (!zt || typeof ZINSOORT === "undefined") return t;
    var doel = zt === "doel", l = doel ? gDoelCode() : lang, vorige = null, i;
    for (i = S.convo.length - 1; i >= 0; i--) if (!!S.convo[i].me === doel) { vorige = S.convo[i].es; break; }
    var toon = WH.toon || null; WH.toon = null;
    try { return ZINSOORT.zet(doel ? herstelZin(t) : t, l, { toon: toon, vorigeVraag: !!(vorige && /[?¿]/.test(vorige)) }); } catch (e) { return t; }
  }
  // Voorlezen stoppen voordat de microfoon aangaat (op de iPhone verstoort geluid dat nog speelt de opname)
  function stilVoorOpname() {
    try { if (window.PiperTTS) { if (PiperTTS.loslaten) PiperTTS.loslaten(); else PiperTTS.stop(); } } catch (e) {}
    try { if (window.speechSynthesis && (speechSynthesis.speaking || speechSynthesis.pending)) speechSynthesis.cancel(); } catch (e) {}
    // De geluidssessie blijft op "auto": de iPhone schakelt zelf over op opnemen zodra de microfoon aangaat.
  }
  function naOpname() {}
  function startMic(opts) {
    if (S.listening) return;
    stilVoorOpname();
    S.whRapport = false; S.bedoel = null; WH.vast = null;
    micDoel = opts && opts.onText ? opts : null;
    WH.toon = null;
    if (typeof prRelease === "function") prRelease();
    if (isIOS() && (window.AudioContext || window.webkitAudioContext) && navigator.mediaDevices && navigator.mediaDevices.getUserMedia) { whStart(); return; }
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      S.note = T("Spraakherkenning werkt niet in deze browser. Gebruik Chrome of Edge, of typ hieronder.");
      naarMic();
      return;
    }
    var heard = [], errored = false, ended = false, userStop = false, cur = null, restarts = 0, lastStart = 0, tijden = [], toonOpn = null;
    function finish() {
      if (ended) return; ended = true;
      S.listening = false; S.rec = null; micStop = null;
      // niets gehoord terwijl de eigen opname liep: misschien hinderde die de herkenning, dus voortaan zonder
      if (toonOpn && !heard.length && !errored) store.set("toonUit", true);
      if (heard.length) {
        heard.forEach(function (t, hi) { if (toonOpn) WH.toon = toonOpn.toon(hi ? tijden[hi - 1] : 0, tijden[hi]); micResult(t); });
        S.note = "";
      }
      if (toonOpn) { toonOpn.stop(); toonOpn = null; }
      if (heard.length) {
      } else if (!errored) {
        S.note = T("Geen spraak gehoord. Probeer het opnieuw.");
      }
      naarMic();
    }
    function begin() {
      var rec = null;
      try { rec = new SR(); } catch (e) { rec = null; }
      if (!rec) { errored = true; S.note = T("Spraakherkenning werkt niet in deze browser. Gebruik Chrome of Edge, of typ hieronder."); finish(); return; }
      rec.lang = micDoel && micDoel.bcp ? micDoel.bcp : "es-ES";
      rec.continuous = true;
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onresult = function (ev) {
        for (var i = ev.resultIndex; i < ev.results.length; i++) {
          if (ev.results[i].isFinal) {
            var t = (ev.results[i][0].transcript || "").trim();
            if (t) { heard.push(t); tijden.push(Date.now()); }
          }
        }
      };
      rec.onerror = function (ev) {
        var code = ev && ev.error;
        // "no-speech" en "aborted" zijn geen fouten: de herkenning start dan gewoon opnieuw
        if (code === "aborted" || code === "no-speech") return;
        // de microfoon is bezet door de eigen opname voor de toon: die stoppen, voortaan zonder, en gewoon doorgaan
        if (code === "audio-capture" && toonOpn) { toonOpn.stop(); toonOpn = null; store.set("toonUit", true); return; }
        errored = true; S.note = errorText(code);
      };
      rec.onend = function () {
        if (cur !== rec || ended) return;
        var snel = Date.now() - lastStart < 400;
        restarts = snel ? restarts + 1 : 0;
        if (!userStop && !errored && restarts < 20) { begin(); return; }
        finish();
      };
      cur = rec; S.rec = rec;
      lastStart = Date.now();
      try { rec.start(); } catch (e) { errored = true; S.note = T("Spraakherkenning werkt niet in deze browser. Gebruik Chrome of Edge, of typ hieronder."); finish(); }
    }
    S.listening = true; S.note = "";
    updateMic();
    micStop = function () {
      // Stoppen op verzoek: de herkenning verwerkt eerst de laatste zin; blijft het eindsignaal uit, dan rond de app zelf af.
      userStop = true;
      try { if (cur) cur.stop(); } catch (e) {}
      setTimeout(function () { if (!ended) finish(); }, 3000);
    };
    begin();
    if (isAndroid() && !store.get("toonUit", false) && window.ZINSOORT && navigator.mediaDevices && navigator.mediaDevices.getUserMedia) toonOpn = toonOpname();
  }
  function isAndroid() { return /Android/i.test(navigator.userAgent || ""); }
  // Android: eigen opname naast de herkenning van de browser (die geeft zelf geen geluid door), alleen om de toon te meten.
  // Geeft { toon(van, tot), stop() }; van en tot zijn tijdstippen (Date.now()) waarop zinnen klaar waren; 0 = vanaf het begin.
  function toonOpname() {
    var o = { stukken: [], rate: 48000, uit: false, stream: null, ac: null, proc: null };
    o.stop = function () {
      o.uit = true;
      try { if (o.proc) { o.proc.onaudioprocess = null; o.proc.disconnect(); } } catch (e) {}
      try { if (o.stream) o.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
      try { if (o.ac) o.ac.close(); } catch (e) {}
    };
    o.toon = function (van, tot) {
      var sel = o.stukken.filter(function (s) { return (!van || s.t > van) && s.t <= tot + 300; });
      if (!sel.length) return null;
      var len = 0; sel.forEach(function (s) { len += s.d.length; });
      var flat = new Float32Array(len), p = 0; sel.forEach(function (s) { flat.set(s.d, p); p += s.d.length; });
      try { return ZINSOORT.toon(whTo16k(flat, o.rate), 16000); } catch (e) { return null; }
    };
    try {
      navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: true } }).then(function (st) {
        if (o.uit || !S.listening) { st.getTracks().forEach(function (t) { t.stop(); }); return; }
        var AC = window.AudioContext || window.webkitAudioContext;
        o.stream = st; o.ac = new AC(); o.rate = o.ac.sampleRate;
        var src = o.ac.createMediaStreamSource(st);
        o.proc = o.ac.createScriptProcessor(4096, 1, 1);
        o.proc.onaudioprocess = function (ev) {
          if (o.uit) return;
          o.stukken.push({ t: Date.now(), d: new Float32Array(ev.inputBuffer.getChannelData(0)) });
          if (o.stukken.length > Math.ceil(60 * o.rate / 4096)) o.stukken.shift();
        };
        src.connect(o.proc); o.proc.connect(o.ac.destination);
      }, function () { o.uit = true; });
    } catch (e) { o.uit = true; }
    return o;
  }

  function stopMic() {
    if (S.wrec) { whStop(); return; }
    if (micStop) micStop();
  }

  // ---------- Info: uitleg over de app, de maker en de bronnen ----------
  var INFO_SECTIONS = [
    { t: m("Wat is SpeechPartner.Spanish?", "What is SpeechPartner.Spanish?", "Was ist SpeechPartner.Spanish?", "Qu'est-ce que SpeechPartner.Spanish ?"),
      b: m("Een gratis hulpmiddel om Spaans te spreken, ook als je de taal nog niet goed kent. Je vindt er kant-en-klare zinnen, uitleg over de grammatica en een gesprekstrainer. De app werkt op je telefoon, zonder account en zonder server.",
           "A free tool to speak Spanish, even if you don't know the language well yet. It has ready-made sentences, grammar explanations and a conversation trainer. The app runs on your phone, without an account and without a server.",
           "Ein kostenloses Hilfsmittel, um Spanisch zu sprechen, auch wenn du die Sprache noch nicht gut kennst. Es gibt fertige Sätze, Grammatikerklärungen und einen Gesprächstrainer. Die App läuft auf deinem Telefon, ohne Konto und ohne Server.",
           "Un outil gratuit pour parler espagnol, même si tu ne le maîtrises pas encore. Il contient des phrases toutes prêtes, des explications de grammaire et un entraîneur de conversation. L'application fonctionne sur ton téléphone, sans compte et sans serveur.") },
    { t: m("Spreken op de iPhone", "Speaking on iPhone", "Sprechen auf dem iPhone", "Parler sur iPhone"),
      b: m("Op de iPhone herkent de app spraak met een spraakmodel dat op je telefoon draait. Het model wordt één keer gedownload (ongeveer 40 of 80 MB; bij voorkeur via wifi). Daarna werkt het ook zonder internet. Tik op de microfoon, spreek de Spaanse zin en tik op Stop. Werkt de spraakherkenning niet goed, typ de zin dan in het typvak. Bij Ik herkent hetzelfde model ook je eigen taal.",
           "On iPhone the app recognises speech with a speech model that runs on your phone. The model is downloaded once (about 40 or 80 MB; preferably over Wi-Fi). After that it also works without internet. Tap the microphone, say the Spanish sentence and tap Stop. If speech recognition doesn't work well, type the sentence in the text box. With Me, the same model also recognises your own language.",
           "Auf dem iPhone erkennt die App Sprache mit einem Sprachmodell, das auf deinem Telefon läuft. Das Modell wird einmal heruntergeladen (etwa 40 oder 80 MB; am besten über WLAN). Danach funktioniert es auch ohne Internet. Tippe auf das Mikrofon, sprich den spanischen Satz und tippe auf Stopp. Funktioniert die Spracherkennung nicht gut, tippe den Satz in das Eingabefeld. Bei Ich erkennt dasselbe Modell auch deine eigene Sprache.",
           "Sur iPhone, l'application reconnaît la voix grâce à un modèle vocal qui tourne sur ton téléphone. Le modèle se télécharge une fois (environ 40 ou 80 Mo ; de préférence en Wi-Fi). Ensuite il fonctionne aussi hors ligne. Appuie sur le micro, dis la phrase espagnole puis appuie sur « Arrêter ». Si la reconnaissance vocale ne marche pas bien, tape la phrase dans la zone de saisie. Avec Moi, le même modèle reconnaît aussi ta propre langue.") },
    { t: m("Aanleren", "Teaching the app", "Der App etwas beibringen", "Enseigner à l'application"),
      b: m("Herkent de app een zin of woord niet? Dan kun je het zelf aanleren. Doe dat alleen als je de betekenis zeker weet; de app geeft je daarvoor een controleknop (vraag het na of controleer online). Wat je aanleert, blijft op je eigen toestel.",
           "If the app doesn't recognise a sentence or word, you can teach it yourself. Only do this if you are sure of the meaning; the app gives you a check button for that (ask or check online). What you teach stays on your own device.",
           "Erkennt die App einen Satz oder ein Wort nicht, kannst du es ihr selbst beibringen. Tu das nur, wenn du die Bedeutung sicher kennst; dafür gibt es einen Prüfknopf (nachfragen oder online prüfen). Was du beibringst, bleibt auf deinem eigenen Gerät.",
           "Si l'application ne reconnaît pas une phrase ou un mot, tu peux le lui apprendre. Fais-le seulement si tu es sûr du sens ; un bouton de vérification t'aide (demander ou vérifier en ligne). Ce que tu enseignes reste sur ton propre appareil.") },
    { t: m("Over de maker", "About the maker", "Über den Entwickler", "À propos de l'auteur"),
      b: m("SpeechPartner.Spanish is ontworpen en gemaakt door SpeechPartner™, in samenwerking met Claude (Anthropic). SpeechPartner™ bedacht de opzet, de inhoud en de werkwijze; Claude heeft de code en de teksten uitgewerkt en getest.",
           "SpeechPartner.Spanish was designed and created by SpeechPartner™, in collaboration with Claude (Anthropic). SpeechPartner™ devised the concept, content and approach; Claude developed and tested the code and texts.",
           "SpeechPartner.Spanish wurde von SpeechPartner™ entworfen und erstellt, in Zusammenarbeit mit Claude (Anthropic). SpeechPartner™ hat das Konzept, den Inhalt und die Herangehensweise entwickelt; Claude hat den Code und die Texte ausgearbeitet und getestet.",
           "SpeechPartner.Spanish a été conçu et créé par SpeechPartner™, en collaboration avec Claude (Anthropic). SpeechPartner™ a imaginé le concept, le contenu et la démarche ; Claude a développé et testé le code et les textes.") },
    { t: m("Bronnen en licenties", "Sources and licences", "Quellen und Lizenzen", "Sources et licences"),
      b: m("Woordenlijst: Wiktionary, CC BY-SA 4.0, via kaikki.org. Spraakherkenning: Whisper (OpenAI, MIT-licentie) via Hugging Face en Transformers.js (Apache 2.0). Natuurlijke stem: Piper (MIT). Automatische vertaling: Bergamot (MPL 2.0) met vertaalmodellen van Mozilla. 3D-ara: three.js (MIT).",
           "Word list: Wiktionary, CC BY-SA 4.0, via kaikki.org. Speech recognition: Whisper (OpenAI, MIT licence) via Hugging Face and Transformers.js (Apache 2.0). Natural voice: Piper (MIT). Automatic translation: Bergamot (MPL 2.0) with Mozilla's translation models. 3D macaw: three.js (MIT).",
           "Wortliste: Wiktionary, CC BY-SA 4.0, über kaikki.org. Spracherkennung: Whisper (OpenAI, MIT-Lizenz) über Hugging Face und Transformers.js (Apache 2.0). Natürliche Stimme: Piper (MIT). Automatische Übersetzung: Bergamot (MPL 2.0) mit den Übersetzungsmodellen von Mozilla. 3D-Ara: three.js (MIT).",
           "Liste de mots : Wiktionary, CC BY-SA 4.0, via kaikki.org. Reconnaissance vocale : Whisper (OpenAI, licence MIT) via Hugging Face et Transformers.js (Apache 2.0). Voix naturelle : Piper (MIT). Traduction automatique : Bergamot (MPL 2.0) avec les modèles de traduction de Mozilla. Ara en 3D : three.js (MIT).") }
  ];
  // ---------- Overzicht van de tabbladen, instellingen en extra's (Info-pagina) ----------
  var TAB_GUIDE = [
    { n: m("Leerpad", "Learning path", "Lernpfad", "Parcours"),
      w: m("Leren per onderwerp: alles voor één gesprek op één plek, in zes stappen.", "Learning by topic: everything for one conversation in one place, in six steps.", "Lernen nach Thema: alles für ein Gespräch an einem Ort, in sechs Schritten.", "Apprendre par thème : tout pour une conversation au même endroit, en six étapes."),
      k: [m("Kies een onderwerp. Je ziet de zes stappen en hoe ver je bent.", "Choose a topic. You see the six steps and how far you are.", "Wähle ein Thema. Du siehst die sechs Schritte und wie weit du bist.", "Choisis un thème. Tu vois les six étapes et où tu en es."),
          m("Kies bovenaan je niveau, van nog nooit gesproken tot gevorderd. Dat bepaalt waar je begint; alles blijft beschikbaar. Wijzigen kan altijd, ook bij Instellingen.", "Choose your level at the top, from never spoken to advanced. It decides where you start; everything stays available. You can always change it, also in Settings.", "Wähle oben dein Niveau, von noch nie gesprochen bis fortgeschritten. Es bestimmt, wo du anfängst; alles bleibt verfügbar. Ändern geht immer, auch in den Einstellungen.", "Choisis ton niveau en haut, de jamais parlé à avancé. Il décide où tu commences ; tout reste disponible. Tu peux toujours le modifier, aussi dans les Réglages."),
          m("Het leerpad gaat in rondes: eerst alle onderwerpen op niveau 1, daarna op niveau 2, 3 en soms 4. Elke stap gebruikt zinnen van dat niveau. Met de knoppen 1, 2, 3 boven de stappen kies je zelf een ander niveau.", "The learning path goes in rounds: first all topics at level 1, then at level 2, 3 and sometimes 4. Each step uses sentences of that level. With the buttons 1, 2, 3 above the steps you can choose another level yourself.", "Der Lernpfad geht in Runden: zuerst alle Themen auf Stufe 1, dann auf Stufe 2, 3 und manchmal 4. Jeder Schritt nutzt Sätze dieser Stufe. Mit den Tasten 1, 2, 3 über den Schritten wählst du selbst eine andere Stufe.", "Le parcours avance par tours : d'abord tous les thèmes au niveau 1, puis au niveau 2, 3 et parfois 4. Chaque étape utilise des phrases de ce niveau. Avec les boutons 1, 2, 3 au-dessus des étapes, tu choisis toi-même un autre niveau."),
          m("Bij Getallen, dagen en tijd leer je in vijf korte lessen tellen, prijzen verstaan, de dagen, de klok en de maanden. Een les is klaar met zes van de acht vragen goed; de vragen zijn elke keer anders.", "In Numbers, days and time you learn in five short lessons to count, understand prices, the days, the clock and the months. A lesson is done with six of eight questions correct; the questions are different every time.", "Unter Zahlen, Tage und Uhrzeit lernst du in fünf kurzen Lektionen zählen, Preise verstehen, die Tage, die Uhr und die Monate. Eine Lektion ist mit sechs von acht richtigen Antworten geschafft; die Fragen sind jedes Mal anders.", "Dans Nombres, jours et heure, tu apprends en cinq courtes leçons à compter, à comprendre les prix, les jours, l'heure et les mois. Une leçon est terminée avec six bonnes réponses sur huit ; les questions changent à chaque fois."),
          m("Zeg het zelf: je ziet wat je wilt zeggen, spreekt of typt de zin en vergelijkt hem met het voorbeeld. Groen is goed, oranje bijna, rood nog niet. Hulp gaat in drie treden: een tip, het begin van de zin, en dan de hele zin. Verstond de app je verkeerd, tik dan op Ik zei het goed.", "Say it yourself: you see what you want to say, say or type the sentence and compare it with the example. Green is right, orange almost, red not yet. Help comes in three steps: a hint, the beginning of the sentence, then the whole sentence. If the app misheard you, tap I said it right.", "Sag es selbst: Du siehst, was du sagen willst, sprichst oder tippst den Satz und vergleichst ihn mit dem Beispiel. Grün ist richtig, Orange fast, Rot noch nicht. Hilfe kommt in drei Stufen: ein Tipp, der Anfang des Satzes und dann der ganze Satz. Hat die App dich falsch verstanden, tippe auf Ich habe es richtig gesagt.", "Dis-le toi-même : tu vois ce que tu veux dire, tu dis ou écris la phrase et tu la compares avec l'exemple. Vert : juste, orange : presque, rouge : pas encore. L'aide vient en trois étapes : un indice, le début de la phrase, puis la phrase entière. Si l'application t'a mal compris, touche Je l'ai bien dit."),
          m("Een stap bij Leren krijgt een vinkje als je hoogstens één fout maakt. Anders staat er ↻ Nog oefenen. Je mag altijd doorgaan en het later nog eens doen. Wat je al gedaan had, blijft staan.", "A step in Learn gets a tick when you make at most one mistake. Otherwise it says ↻ Keep practising. You can always go on and do it again later. What you had already done stays.", "Ein Schritt bei Lernen bekommt ein Häkchen, wenn du höchstens einen Fehler machst. Sonst steht dort ↻ Noch üben. Du kannst immer weitermachen und es später wiederholen. Was du schon geschafft hattest, bleibt.", "Une étape dans Apprendre est cochée si tu fais une erreur au maximum. Sinon, elle indique ↻ À retravailler. Tu peux toujours continuer et y revenir plus tard. Ce que tu avais déjà fait est conservé."),
          m("Lukt het nog? (bij Vandaag): zinnen uit Zeg het zelf komen vanzelf terug na 1, 2, 4, 8 en 16 dagen, hoogstens acht per dag. Goed: een stap verder. Met hulp goed: nog eens met dezelfde tussentijd. Fout: morgen weer.", "Can you still do it? (in Today): sentences from Say it yourself come back on their own after 1, 2, 4, 8 and 16 days, at most eight a day. Right: one step further. Right with help: once more after the same interval. Wrong: again tomorrow.", "Klappt es noch? (bei Heute): Sätze aus Sag es selbst kommen von allein nach 1, 2, 4, 8 und 16 Tagen zurück, höchstens acht pro Tag. Richtig: eine Stufe weiter. Mit Hilfe richtig: noch einmal im selben Abstand. Falsch: morgen wieder.", "Tu sais encore ? (dans Aujourd'hui) : les phrases de Dis-le toi-même reviennent toutes seules après 1, 2, 4, 8 et 16 jours, huit par jour au maximum. Juste : une étape de plus. Juste avec aide : encore une fois après le même délai. Faux : de nouveau demain."),
          m("Wat zou jij zeggen?: voordat je aan een onderwerp begint, probeer je één situatie zelf. Goed of fout maakt niet uit. Na de les doe je dezelfde situatie nog eens en zie je beide antwoorden onder elkaar.", "What would you say?: before you start a topic, you try one situation yourself. Right or wrong doesn't matter. After the lesson you do the same situation again and see both answers together.", "Was würdest du sagen?: Bevor du mit einem Thema beginnst, probierst du eine Situation selbst. Richtig oder falsch ist egal. Nach der Lektion machst du die gleiche Situation noch einmal und siehst beide Antworten untereinander.", "Que dirais-tu ? : avant de commencer un thème, tu essaies une situation toi-même. Juste ou faux, peu importe. Après la leçon, tu refais la même situation et tu vois les deux réponses."),
          m("Bij een onderwerp staat bovenaan een grote knop voor je volgende stap. Dit kan ik nu en Let op staan eronder; tik erop om ze open te klappen.", "In a topic there is a big button at the top for your next step. What I can do now and Watch out are below it; tap to open them.", "Bei einem Thema steht oben eine große Schaltfläche für deinen nächsten Schritt. Das kann ich jetzt und Achtung stehen darunter; tippe darauf, um sie zu öffnen.", "Dans un thème, un grand bouton en haut ouvre ton étape suivante. Ce que je sais faire et Attention sont en dessous ; touche-les pour les ouvrir."),
          m("Dit kan ik nu: per onderwerp drie doelen. 🌱 is geoefend, 🌿 is zelf gezegd zonder hulp, 🌳 lukte na een week nog steeds. Lukt het later niet meer, dan staat er: tijd om op te frissen.", "What I can do now: three goals per topic. 🌱 means practised, 🌿 means said without help, 🌳 means it still worked a week later. If it no longer works later, it says: time to refresh.", "Das kann ich jetzt: drei Ziele pro Thema. 🌱 heißt geübt, 🌿 heißt ohne Hilfe selbst gesagt, 🌳 heißt, es klappt auch nach einer Woche. Klappt es später nicht mehr, steht dort: Zeit zum Auffrischen.", "Ce que je sais faire : trois objectifs par thème. 🌱 : travaillé, 🌿 : dit sans aide, 🌳 : toujours réussi une semaine après. Si cela ne marche plus ensuite, il est indiqué : à rafraîchir."),
          m("Dit gaat vaker mis (bij Vandaag): maak je drie keer een fout met dezelfde taalregel, dan stelt de app voor om die regel twee minuten te oefenen. Met Later verdwijnt de kaart tot je de fout weer maakt.", "This keeps going wrong (in Today): if you make three mistakes with the same language rule, the app suggests practising that rule for two minutes. Later hides the card until you make the mistake again.", "Das geht öfter schief (bei Heute): Machst du drei Fehler mit derselben Sprachregel, schlägt die App vor, diese Regel zwei Minuten zu üben. Mit Später verschwindet die Karte, bis du den Fehler wieder machst.", "Cela revient souvent (dans Aujourd'hui) : si tu fais trois erreurs sur la même règle, l'application te propose de la travailler deux minutes. Avec Plus tard, la carte disparaît jusqu'à la prochaine erreur."),
          m("Nieuwe situatie: na het oefengesprek van een onderwerp kun je dezelfde woorden gebruiken in een ander gesprek, bijvoorbeeld bij een vriendin thuis. Je kiest twee antwoorden en zegt er twee zelf. Met drie van de vier goed heb je het gehaald.", "New situation: after a topic's practice conversation, you can use the same words in a different conversation, for example at a friend's home. You choose two answers and say two yourself. Three out of four right is a pass.", "Neue Situation: Nach dem Übungsgespräch eines Themas kannst du dieselben Wörter in einem anderen Gespräch benutzen, zum Beispiel bei einer Freundin zu Hause. Zwei Antworten wählst du, zwei sagst du selbst. Mit drei von vier richtigen hast du es geschafft.", "Nouvelle situation : après la conversation d'entraînement d'un thème, tu peux utiliser les mêmes mots dans une autre conversation, par exemple chez une amie. Tu choisis deux réponses et tu en dis deux toi-même. Avec trois bonnes réponses sur quatre, c'est réussi."),
          m("Onverwachte wending: heb je het oefengesprek van een onderwerp gehaald, dan kun je het nog eens doen terwijl er iets anders loopt: je kamer is niet klaar of je kaart wordt geweigerd. Je kiest eerst een antwoord en zegt daarna zelf iets.", "Unexpected twist: once you've passed a topic's practice conversation, you can do it again while something goes differently: your room isn't ready or your card is declined. First you choose an answer, then you say something yourself.", "Unerwartete Wendung: Hast du das Übungsgespräch eines Themas geschafft, kannst du es noch einmal machen, während etwas anders läuft: Dein Zimmer ist nicht fertig oder deine Karte wird abgelehnt. Erst wählst du eine Antwort, dann sagst du selbst etwas.", "Imprévu : quand tu as réussi la conversation d'un thème, tu peux la refaire avec un changement : ta chambre n'est pas prête ou ta carte est refusée. Tu choisis d'abord une réponse, puis tu dis quelque chose toi-même."),
          m("Echt lezen: bij elk onderwerp een bord, menukaart, bericht of etiket met twee vragen. Na de vragen zie je de vertaling.", "Real-life reading: each topic has a sign, menu, message or label with two questions. After the questions you see the translation.", "Echte Texte lesen: Bei jedem Thema gibt es ein Schild, eine Karte, eine Nachricht oder ein Etikett mit zwei Fragen. Nach den Fragen siehst du die Übersetzung.", "Lire pour de vrai : chaque thème propose un panneau, une carte, un message ou une étiquette avec deux questions. Après les questions, tu vois la traduction."),
          m("Prestaties (bij Leren > Mijn voortgang): badges in brons, zilver en goud voor wat je doet, zoals dagen op rij, bewaarde zinnen of een volledig reisplan, en per onderwerp voor wat je kunt. Tik op een badge om te zien wat ervoor nodig is. Je raakt nooit een badge kwijt.", "Achievements (in Learn > My progress): bronze, silver and gold badges for what you do, such as days in a row, saved sentences or a completed travel plan, and for what you can do in each topic. Tap a badge to see what it takes. You never lose a badge.", "Erfolge (unter Lernen > Mein Fortschritt): Abzeichen in Bronze, Silber und Gold für das, was du tust, zum Beispiel Tage in Folge, gespeicherte Sätze oder ein vollständiger Reiseplan, und pro Thema für das, was du kannst. Tippe auf ein Abzeichen, um zu sehen, was dafür nötig ist. Du verlierst nie ein Abzeichen.", "Réussites (dans Apprendre > Mes progrès) : des badges de bronze, d'argent et d'or pour ce que tu fais, comme les jours d'affilée, les phrases gardées ou un plan de voyage terminé, et pour ce que tu sais faire dans chaque thème. Touche un badge pour voir ce qu'il faut. Tu ne perds jamais un badge."),
          m("Mijn taaloverzicht (bij Leren > Mijn voortgang): een pagina met wat je zelf zonder hulp zei en wat je haalde, met de datum. Je bewaart of deelt hem als pdf. De app maakt de pdf op je toestel en stuurt niets op.", "My language overview (in Learn > My progress): a page with what you said without help and what you passed, with dates. You save or share it as a PDF. The app makes the PDF on your device and sends nothing.", "Meine Sprachübersicht (bei Lernen > Mein Fortschritt): eine Seite mit dem, was du ohne Hilfe gesagt und geschafft hast, mit Datum. Du speicherst oder teilst sie als PDF. Die App erstellt die PDF auf deinem Gerät und verschickt nichts.", "Mon bilan de langue (dans Apprendre > Mes progrès) : une page avec ce que tu as dit sans aide et ce que tu as réussi, avec les dates. Tu l'enregistres ou la partages en PDF. L'application crée le PDF sur ton appareil et n'envoie rien."),
          m("Zo kan het ook: bij Zeg het zelf telt ook een andere goede zin. Onder Zo kan het ook staan voorbeelden. De app kent niet elke goede zin; zei je het goed, dan mag je dat zelf aangeven.", "You can also say: in Say it yourself, a different correct sentence counts too. Under You can also say you see examples. The app doesn't know every correct sentence; if you said it right, you can say so yourself.", "So geht es auch: Bei Sag es selbst zählt auch ein anderer richtiger Satz. Unter So geht es auch stehen Beispiele. Die App kennt nicht jeden richtigen Satz; war deiner richtig, kannst du das selbst angeben.", "On peut aussi dire : dans Dis-le toi-même, une autre phrase correcte compte aussi. Tu trouves des exemples sous On peut aussi dire. L'application ne connaît pas toutes les phrases correctes ; si la tienne était bonne, tu peux l'indiquer."),
          m("Beter luisteren op de iPhone: bij Zeg het zelf vergelijkt de app je opname met de goede zin en met een bekende fout. Bij twijfel vraagt de app je de zin nog eens te zeggen. Dat gebeurt op je toestel, zonder extra download. De app kan zich nog steeds vergissen; zei je het goed, dan mag je dat aangeven.", "Better listening on the iPhone: in Say it yourself, the app compares your recording with the correct sentence and with a common mistake. If in doubt, it asks you to say the sentence again. This happens on your device, with no extra download. The app can still be wrong; if you said it right, you can say so.", "Besseres Zuhören auf dem iPhone: Bei Sag es selbst vergleicht die App deine Aufnahme mit dem richtigen Satz und mit einem bekannten Fehler. Im Zweifel bittet sie dich, den Satz noch einmal zu sagen. Das passiert auf deinem Gerät, ohne zusätzlichen Download. Die App kann sich trotzdem irren; war es richtig, kannst du das angeben.", "Meilleure écoute sur l'iPhone : dans Dis-le toi-même, l'application compare ton enregistrement avec la phrase correcte et avec une erreur fréquente. En cas de doute, elle te demande de redire la phrase. Tout se passe sur ton appareil, sans téléchargement en plus. L'application peut encore se tromper ; si c'était juste, tu peux l'indiquer."),
          m("Streng op kleine fouten: typ je bij Zeg het zelf een zin, dan moet elk woord kloppen. Is er iets anders dan in de goede zinnen, dan staat er Bijna goed en komt de zin terug. Bij inspreken vraagt de app je een bekende fout eerst nog eens te zeggen, want de herkenning kan zich vergissen.", "Strict on small mistakes: if you type a sentence in Say it yourself, every word has to be right. If something differs from the correct sentences, you see Almost right and the sentence comes back. When you speak, the app first asks you to repeat a common mistake, because the recognition can be wrong.", "Genau bei kleinen Fehlern: Tippst du bei Sag es selbst einen Satz, muss jedes Wort stimmen. Weicht etwas von den richtigen Sätzen ab, steht dort Fast richtig und der Satz kommt zurück. Beim Sprechen bittet dich die App, einen bekannten Fehler erst noch einmal zu sagen, denn die Erkennung kann sich irren.", "Précis sur les petites fautes : si tu écris une phrase dans Dis-le toi-même, chaque mot doit être juste. Si quelque chose diffère des phrases correctes, tu vois Presque juste et la phrase revient. À l'oral, l'application te demande d'abord de répéter une erreur fréquente, car la reconnaissance peut se tromper."),
          m("Over jezelf (bij Leren): maak drie zinnen over je naam, je werk en je reis. Je naam komt terug in de oefengesprekken en je zinnen staan daar als extra antwoord.", "About you (in Learn): make three sentences about your name, your work and your trip. Your name appears in the practice conversations and your sentences are an extra answer there.", "Über dich (bei Lernen): Bilde drei Sätze über deinen Namen, deine Arbeit und deine Reise. Dein Name kommt in den Übungsgesprächen vor und deine Sätze stehen dort als zusätzliche Antwort.", "À propos de toi (dans Apprendre) : fais trois phrases sur ton prénom, ton travail et ton voyage. Ton prénom revient dans les conversations et tes phrases y sont une réponse en plus."),
          m("Meebewegend niveau: gaat Zeg het zelf twee keer heel makkelijk of twee keer moeilijk, dan stelt de app iets anders voor. Jij beslist. Je kiest het ook zelf bij Instellingen, Leren en gesprekken.", "Level that adapts: if Say it yourself goes very easily twice or is hard twice, the app suggests a change. You decide. You can also choose it in Settings, Learning and conversations.", "Mitwachsendes Niveau: Geht Sag es selbst zweimal sehr leicht oder zweimal schwer, schlägt die App etwas anderes vor. Du entscheidest. Du kannst es auch bei Einstellungen, Lernen und Gespräche wählen.", "Niveau qui s'adapte : si Dis-le toi-même est deux fois très facile ou deux fois difficile, l'application propose un changement. C'est toi qui décides. Tu peux aussi le choisir dans Réglages, Apprentissage et conversations."),
          m("Hoor je vooruitgang (bij Leren > Mijn voortgang): zet je dit aan, dan kun je een zin opnemen nadat je hem zei. Je hoort later je eerste en je laatste opname naast elkaar. De opnames blijven op je toestel en zitten niet in de export van je gegevens.", "Hear your progress (in Learn > My progress): turn this on and you can record a sentence after you've said it. Later you hear your first and your latest recording side by side. The recordings stay on your device and aren't part of your data export.", "Hör deinen Fortschritt (bei Lernen > Mein Fortschritt): Schaltest du das ein, kannst du einen Satz aufnehmen, nachdem du ihn gesagt hast. Später hörst du deine erste und deine letzte Aufnahme nebeneinander. Die Aufnahmen bleiben auf deinem Gerät und sind nicht im Datenexport enthalten.", "Écoute tes progrès (dans Apprendre > Mes progrès) : si tu l'actives, tu peux enregistrer une phrase après l'avoir dite. Plus tard, tu compares ton premier et ton dernier enregistrement. Ils restent sur ton appareil et ne font pas partie de l'export de tes données."),
          m("Uitspraaktip: wordt een woord bij het spreken drie keer niet herkend, dan stelt de app een klankoefening voor. Het kan ook aan geluid om je heen of aan de herkenning liggen.", "Pronunciation tip: if a word isn't recognised three times when you speak, the app suggests a sound exercise. It may also be background noise or the recognition.", "Aussprachetipp: Wird ein Wort beim Sprechen dreimal nicht erkannt, schlägt die App eine Lautübung vor. Es kann auch an Geräuschen oder an der Erkennung liegen.", "Conseil de prononciation : si un mot n'est pas reconnu trois fois quand tu parles, l'application propose un exercice de son. Cela peut aussi venir du bruit ou de la reconnaissance."),
          m("Lastige punten: per taalregel een korte uitleg en acht zinnen met een open plek. Met zes goed is het punt klaar. Bij elk onderwerp staat ook een kaart Let op met woorden die in jouw taal iets anders lijken te betekenen.", "Tricky points: for each language rule a short explanation and eight sentences with a gap. Six correct completes the point. Each topic also has a Watch out card with words that seem to mean something else in your language.", "Schwierige Punkte: pro Sprachregel eine kurze Erklärung und acht Sätze mit einer Lücke. Mit sechs richtigen ist der Punkt geschafft. Bei jedem Thema steht auch eine Karte Achtung mit Wörtern, die in deiner Sprache etwas anderes zu bedeuten scheinen.", "Points difficiles : pour chaque règle, une courte explication et huit phrases à trou. Avec six bonnes réponses, le point est terminé. Chaque thème a aussi une carte Attention avec des mots qui semblent vouloir dire autre chose dans ta langue."),
          m("Jouw fouten: een fout uit een gesprek of opdracht komt bij Vandaag terug na 1, 2, 4, 8 en 16 dagen, zo mogelijk met een andere zin over dezelfde regel. Vijf keer goed, dan is hij weg.", "Your mistakes: a mistake from a conversation or exercise comes back in Today after 1, 2, 4, 8 and 16 days, where possible with another sentence for the same rule. Five times right and it's gone.", "Deine Fehler: Ein Fehler aus einem Gespräch oder einer Aufgabe kommt bei Heute nach 1, 2, 4, 8 und 16 Tagen zurück, wenn möglich mit einem anderen Satz zur selben Regel. Fünfmal richtig, dann ist er weg.", "Tes erreurs : une erreur d'une conversation ou d'un exercice revient dans Aujourd'hui après 1, 2, 4, 8 et 16 jours, si possible avec une autre phrase sur la même règle. Cinq fois juste et elle disparaît."),
          m("De stap met de gekleurde rand is de volgende. Tik op Start.", "The step with the coloured border is next. Tap Start.", "Der Schritt mit dem farbigen Rand ist der nächste. Tippe auf Start.", "L'étape au bord coloré est la suivante. Touche Commencer."),
          m("Met de knop linksboven ga je terug naar het onderwerp.", "Use the button at the top left to go back to the topic.", "Mit der Taste oben links gehst du zurück zum Thema.", "Le bouton en haut à gauche te ramène au thème."),
          m("Is een onderwerp nog te moeilijk? Kies boven stap 1 de stap 0 Eerst de basis: korte zinnen zoals ¡Hola! en Soy..., woord voor woord uitgelegd, met de taalregels voor dat gesprek en een korte check.", "Is a topic still too hard? Above step 1, choose step 0 The basics first: short sentences like ¡Hola! and Soy..., explained word by word, with the language rules for that conversation and a quick check.", "Ist ein Thema noch zu schwer? Wähle über Schritt 1 den Schritt 0 Erst die Grundlagen: kurze Sätze wie ¡Hola! und Soy..., Wort für Wort erklärt, mit den Sprachregeln für dieses Gespräch und einer kurzen Prüfung.", "Un thème est encore trop difficile ? Au-dessus de l'étape 1, choisis l'étape 0 D'abord les bases : des phrases courtes comme ¡Hola! et Soy..., expliquées mot à mot, avec les règles pour cette conversation et une petite vérification.")] },
    { n: m("Foto vertalen", "Translate a photo", "Foto übersetzen", "Traduire une photo"),
      w: m("Maak een foto van een menukaart, bord of etiket: de app leest de tekst en vertaalt elke regel.", "Take a photo of a menu, sign or label: the app reads the text and translates every line.", "Mach ein Foto von einer Speisekarte, einem Schild oder Etikett: Die App liest den Text und übersetzt jede Zeile.", "Prends en photo un menu, un panneau ou une étiquette : l'application lit le texte et traduit chaque ligne."),
      k: [m("Tik bovenaan op 📷 naast de microfoon. De eerste keer download je de leesmotor (eenmalig, ongeveer 28 MB voor alle talen); daarna werkt het offline.", "Tap 📷 next to the microphone at the top. The first time you download the reading engine (once, about 28 MB for all languages); after that it works offline.", "Tippe oben auf 📷 neben dem Mikrofon. Beim ersten Mal lädst du die Lese-Engine herunter (einmalig, etwa 28 MB für alle Sprachen); danach geht es offline.", "Touche 📷 à côté du micro en haut. La première fois, tu télécharges le moteur de lecture (une fois, environ 28 Mo pour toutes les langues) ; ensuite, ça marche hors ligne."),
          m("Tik op Lees tekst. Wil je maar een deel, sleep dan eerst een kader om die tekst.", "Tap Read text. For just one part, first drag a frame around that text.", "Tippe auf Text lesen. Für nur einen Teil zieh zuerst einen Rahmen um diesen Text.", "Touche Lire le texte. Pour une partie seulement, trace d'abord un cadre autour de ce texte."),
          m("Je krijgt een vertaalde lijst: kopjes met hun vertaling, en per regel de tekst met de prijs ernaast en de vertaling eronder. Tik op een regel voor 🔊, ☆ en ✏️. Met Op de foto zie je de vertaling op de plek van de tekst; zoom in met 2× of 3×.", "You get a translated list: headings with their translation, and for each line the text with the price beside it and the translation below. Tap a line for 🔊, ☆ and ✏️. On the photo shows the translation where the text is; zoom in with 2× or 3×.", "Du bekommst eine übersetzte Liste: Überschriften mit Übersetzung und pro Zeile den Text mit dem Preis daneben und der Übersetzung darunter. Tippe auf eine Zeile für 🔊, ☆ und ✏️. Mit Auf dem Foto siehst du die Übersetzung an der Stelle des Textes; zoome mit 2× oder 3×.", "Tu obtiens une liste traduite : les titres avec leur traduction, et pour chaque ligne le texte avec le prix à côté et la traduction dessous. Touche une ligne pour 🔊, ☆ et ✏️. Sur la photo montre la traduction à la place du texte ; zoome avec 2× ou 3×."),
          m("Elke regel krijgt een vertaling, 🔊 om hem te horen en ☆ om hem te bewaren. Met ✏️ verbeter je een verkeerd gelezen regel.", "Each line gets a translation, 🔊 to hear it and ☆ to save it. Use ✏️ to correct a misread line.", "Jede Zeile bekommt eine Übersetzung, 🔊 zum Anhören und ☆ zum Speichern. Mit ✏️ korrigierst du eine falsch gelesene Zeile.", "Chaque ligne a une traduction, 🔊 pour l'écouter et ☆ pour la garder. Avec ✏️, tu corriges une ligne mal lue."),
          m("Gedrukte tekst lukt het best. Handschrift en kleine of sierlijke letters lukken vaak niet.", "Printed text works best. Handwriting and small or decorative letters often don't work.", "Gedruckter Text klappt am besten. Handschrift und kleine oder verzierte Buchstaben klappen oft nicht.", "Le texte imprimé marche le mieux. L'écriture manuscrite et les lettres petites ou décoratives marchent souvent mal.")] },
    { n: m("Naslag", "Look up", "Nachschlagen", "Référence"),
      w: m("Alles opzoeken op één plek: zinnen, situaties, regels en onderwerpen.", "Look everything up in one place: phrases, situations, rules and topics.", "Alles an einem Ort nachschlagen: Sätze, Situationen, Regeln und Themen.", "Tout chercher au même endroit : phrases, situations, règles et thèmes."),
      k: [m("Typ een woord in het Spaans of in je eigen taal.", "Type a word in Spanish or in your own language.", "Tippe ein Wort auf Spanisch oder in deiner Sprache.", "Tape un mot en espagnol ou dans ta langue."),
          m("Of kies een tegel: Regels en grammatica, Zin bouwen, Gespreksvragen of Mijn woorden en zinnen.", "Or choose a tile: Rules and grammar, Build a sentence, Conversation questions or My words and sentences.", "Oder wähle eine Kachel: Regeln und Grammatik, Satz bauen, Gesprächsfragen oder Meine Wörter und Sätze.", "Ou choisis une tuile : Règles et grammaire, Construire une phrase, Questions de conversation ou Mes mots et phrases.")] },
    { n: m("Zinnen", "Sentences", "Sätze", "Phrases"),
      w: m("Kant-en-klare zinnen per situatie, zoals begroeten, eten, werk en vakantie, met vertaling en uitleg.",
           "Ready-made sentences per situation, such as greeting, eating, work and holidays, with translation and explanation.",
           "Fertige Sätze pro Situation, zum Beispiel Begrüßen, Essen, Arbeit und Urlaub, mit Übersetzung und Erklärung.",
           "Phrases toutes prêtes par situation, comme saluer, manger, le travail et les vacances, avec traduction et explication."),
      k: [m("Kies bovenaan: Per situatie, Per doel of Per werkwoord.", "Choose at the top: By situation, By goal or By verb.", "Wähle oben: Nach Situation, Nach Ziel oder Nach Verb.", "Choisis en haut : Par situation, Par but ou Par verbe."),
          m("Weet je even niets? Tik op 🤔 Ik loop vast, naast de tabjes van Praten.", "Lost for words? Tap 🤔 I'm stuck, next to the Talk tabs.", "Fällt dir nichts ein? Tippe auf 🤔 Ich hänge fest, neben den Tabs von Sprechen.", "Plus d'idée ? Touche 🤔 Je bloque, à côté des onglets de Parler."),
          m("Bij Per doel kies je wat je wilt doen, zoals een gesprek openen, doorvragen of bedanken.", "With By goal you choose what you want to do, such as opening a conversation, asking further or saying thanks.", "Bei Nach Ziel wählst du, was du tun willst, zum Beispiel ein Gespräch beginnen, nachfragen oder dich bedanken.", "Avec Par but, tu choisis ce que tu veux faire, par exemple commencer une conversation, poser d'autres questions ou remercier."),
          m("Tik op het luidsprekertje om een zin te horen.", "Tap the speaker icon to hear a sentence.", "Tippe auf das Lautsprechersymbol, um einen Satz zu hören.", "Touche le haut-parleur pour entendre une phrase."),
          m("Zinnen die je al kent, kun je verbergen. Zet ze terug via Instellingen.", "You can hide sentences you already know. Bring them back in Settings.", "Sätze, die du schon kennst, kannst du ausblenden. Hol sie in den Einstellungen zurück.", "Tu peux masquer les phrases que tu connais déjà. Remets-les dans les Réglages."),
          m("Tik op ⚑ als een vertaling niet klopt. Iets anders melden doe je onderaan de pagina.", "Tap ⚑ if a translation is wrong. Report anything else at the bottom of the page.", "Tippe auf ⚑, wenn eine Übersetzung nicht stimmt. Anderes meldest du unten auf der Seite.", "Touche ⚑ si une traduction est fausse. Pour autre chose, signale-le en bas de la page.")] },
    { n: m("Gespreksvragen", "Conversation questions", "Gesprächsfragen", "Questions de conversation"),
      w: m("Vragen per onderwerp om een gesprek te beginnen of gaande te houden.",
           "Questions per topic to start or keep a conversation going.",
           "Fragen pro Thema, um ein Gespräch zu beginnen oder am Laufen zu halten.",
           "Questions par sujet pour lancer ou entretenir une conversation."),
      k: [m("Lees de vraag hardop en luister naar het voorbeeld.", "Read the question aloud and listen to the example.", "Lies die Frage laut vor und höre das Beispiel an.", "Lis la question à voix haute et écoute l'exemple."),
          m("Gebruik ze als het gesprek stilvalt.", "Use them when the conversation stalls.", "Nutze sie, wenn das Gespräch stockt.", "Utilise-les quand la conversation s'arrête."),
          m("Per situatie (bij Praten > Zinnen): lees en beluister een heel gesprek uit 96 situaties, per thema, zoals station, restaurant en dokter.", "By situation (in Talk > Sentences): read and listen to a whole conversation from 96 situations, by theme, such as the station, a restaurant and the doctor.", "Nach Situation (unter Sprechen > Sätze): Lies und hör ein ganzes Gespräch aus 96 Situationen, nach Thema, zum Beispiel Bahnhof, Restaurant und Arzt.", "Par situation (dans Parler > Phrases) : lis et écoute une conversation entière parmi 96 situations, par thème, comme la gare, le restaurant et le médecin."),
          m("Situaties oefenen (bij Leren): de ander zegt iets en jij kiest wat je terugzegt.", "Practise situations (in Learn): the other person says something and you choose what to say back.", "Situationen üben (unter Lernen): Die andere Person sagt etwas und du wählst, was du antwortest.", "S'entraîner aux situations (dans Apprendre) : l'autre personne dit quelque chose et tu choisis ce que tu réponds.")] },
    { n: m("Vastlopen", "Stuck", "Hänger", "Bloqué"),
      w: m("Wat je zegt als je de ander niet begrijpt, een woord mist of het je even te veel wordt.", "What to say when you don't understand, can't find a word or it all gets too much.", "Was du sagst, wenn du die andere Person nicht verstehst, dir ein Wort fehlt oder es dir zu viel wird.", "Que dire quand tu ne comprends pas, qu'un mot te manque ou que c'est trop pour toi."),
      k: [m("Kies wat er aan de hand is, bijvoorbeeld Ik begrijp het niet of Het wordt me te veel. Eronder staan zinnen die dan passen.", "Choose what's going on, for example I don't understand or It's too much for me. Suitable sentences appear below.", "Wähle, was los ist, zum Beispiel Ich verstehe es nicht oder Es wird mir zu viel. Darunter stehen passende Sätze.", "Choisis ce qui se passe, par exemple Je ne comprends pas ou C'est trop pour moi. Des phrases adaptées s'affichent en dessous."),
          m("Je vindt 🤔 Ik loop vast als vaste knop bij Praten, naast de tabjes.", "You'll find 🤔 I'm stuck as a fixed button in Talk, next to the tabs.", "Du findest 🤔 Ich hänge fest als festen Knopf bei Sprechen, neben den Reitern.", "Tu trouves 🤔 Je bloque comme bouton fixe dans Parler, à côté des onglets."),
          m("Tik op een zin om hem groot te laten zien, of op 🔊 om hem te laten horen.", "Tap a sentence to show it large, or 🔊 to play it.", "Tippe auf einen Satz, um ihn groß zu zeigen, oder auf 🔊, um ihn abzuspielen.", "Touche une phrase pour l'afficher en grand, ou 🔊 pour l'écouter."),
          m("Kies of je met een bekende of een onbekende praat. Bij een onbekende zijn de zinnen beleefd.", "Choose whether you're talking to someone you know or a stranger. With a stranger, the sentences are polite.", "Wähle, ob du mit einer bekannten oder fremden Person sprichst. Bei Fremden sind die Sätze höflich.", "Choisis si tu parles à quelqu'un que tu connais ou à un inconnu. Avec un inconnu, les phrases sont polies.")] },
    { n: m("Nood", "Emergency", "Notfall", "Urgence"),
      w: m("Zinnen en nummers voor een noodgeval, met een toonstand en de volgorde van een gesprek met de meldkamer.", "Sentences and numbers for an emergency, with a show mode and the order of a call with the emergency services.", "Sätze und Nummern für einen Notfall, mit einem Zeigemodus und dem Ablauf eines Notrufs.", "Des phrases et des numéros pour une urgence, avec un mode affichage et le déroulement d'un appel aux secours."),
      k: [m("De knop Nood staat altijd bovenaan. Op de pagina staan de spoednummers als eerste.", "The Emergency button is always at the top. The emergency numbers come first on the page.", "Der Knopf Notfall steht immer oben. Auf der Seite stehen die Notrufnummern zuerst.", "Le bouton Urgence est toujours en haut. Sur la page, les numéros d'urgence sont en premier."),
          m("Op de pagina Nood zie je alleen wat je in nood nodig hebt: een rustig scherm zonder thema, banner en andere knoppen. Met 'Terug naar de app (Info)' bovenaan ga je naar Info, en vandaar gebruik je de app weer gewoon.", "On the Emergency page you only see what you need in an emergency: a calm screen without theme, banner or other buttons. 'Back to the app (Info)' at the top takes you to Info, and from there you use the app as usual.", "Auf der Seite Notfall siehst du nur, was du im Notfall brauchst: einen ruhigen Bildschirm ohne Thema, Banner und andere Knöpfe. Mit 'Zurück zur App (Info)' oben kommst du zu Info, und von dort benutzt du die App wieder wie gewohnt.", "Sur la page Urgence, tu ne vois que ce dont tu as besoin en cas d'urgence : un écran calme, sans thème, bannière ni autres boutons. « Retour à l'application (Info) » en haut t'emmène à Info, et de là tu utilises l'application comme d'habitude."),
          m("Zinnen: noodzinnen per situatie. Onder elke zin staat een extra zin die je erna kunt zeggen.", "Sentences: emergency sentences per situation. Under each sentence is an extra sentence you can say next.", "Sätze: Notfallsätze pro Situation. Unter jedem Satz steht ein weiterer Satz, den du danach sagen kannst.", "Phrases : des phrases d'urgence par situation. Sous chaque phrase, il y a une phrase en plus à dire ensuite."),
          m("Toonstand: grote letters om je telefoon aan iemand te laten zien. Je wisselt bovenaan de pagina tussen Zinnen en Toonstand.", "Show mode: large letters to show your phone to someone. At the top of the page you switch between Sentences and Show mode.", "Zeigemodus: große Schrift, um dein Handy jemandem zu zeigen. Oben auf der Seite wechselst du zwischen Sätze und Zeigemodus.", "Mode affichage : de grandes lettres pour montrer ton téléphone à quelqu'un. En haut de la page, tu passes de Phrases à Mode affichage."),
          m("Noodkaart: de nummers van het land, voor spoed, zonder spoed en om anoniem te melden. Met Kopieer kopieer je een nummer. Heb je bij Vandaag > Op reis een ander land als bestemming gekozen, dan staan hier de nummers van dat land.", "Emergency card: the numbers of the country, for emergencies, for non-urgent matters and for anonymous reports. Copy copies a number. If you chose another country as your destination under Today > Travelling, the numbers of that country are shown here.", "Notfallkarte: die Nummern des Landes, für Notfälle, für nicht dringende Fälle und für anonyme Meldungen. Mit Kopieren kopierst du eine Nummer. Hast du unter Heute > Auf Reisen ein anderes Land als Reiseziel gewählt, stehen hier die Nummern dieses Landes.", "Carte d'urgence : les numéros du pays, pour les urgences, pour les cas non urgents et pour signaler anonymement. Copier copie un numéro. Si tu as choisi un autre pays comme destination dans Aujourd'hui > En voyage, ce sont les numéros de ce pays qui s'affichent ici."),
          m("Tik op een nummer en bevestig twee keer. Je ziet dan hoe het gesprek gaat, in het Engels en in de taal van het land. Deze versie belt nog niet zelf.", "Tap a number and confirm twice. You then see how the call goes, in English and in the language of the country. This version does not make the call yet.", "Tippe auf eine Nummer und bestätige zweimal. Dann siehst du, wie das Gespräch abläuft, auf Englisch und in der Sprache des Landes. Diese Version ruft noch nicht selbst an.", "Touche un numéro et confirme deux fois. Tu vois alors comment se passe l'appel, en anglais et dans la langue du pays. Cette version n'appelle pas encore elle-même.")] },
    { n: m("Zin bouwen", "Build a sentence", "Satz bauen", "Construire une phrase"),
      w: m("Bouw zelf zinnen vanuit een startzin, met het juiste werkwoord bij de gekozen persoon.", "Build your own sentences from a starter sentence, with the right verb form for the person you choose.", "Baue eigene Sätze aus einem Startsatz, mit der richtigen Verbform für die gewählte Person.", "Construis tes propres phrases à partir d'une phrase de départ, avec la bonne forme du verbe pour la personne choisie."),
      k: [m("Kies een startzin en tik op 'Bouw verder →'.", "Choose a starter sentence and tap 'Continue →'.", "Wähle einen Startsatz und tippe auf 'Weiter →'.", "Choisis une phrase de départ et touche « Continuer → »."),
          m("Kies een verbindingswoord, wie het doet en wat die persoon doet.", "Choose a connecting word, who does it and what that person does.", "Wähle ein Bindewort, wer es tut und was die Person tut.", "Choisis un mot de liaison, qui le fait et ce que fait cette personne."),
          m("Werkwoorden: kies een situatie en een werkwoord, en zie de zinnen uit dat gesprek waarin het staat.", "Verbs: choose a situation and a verb, and see the sentences from that conversation that use it.", "Verben: Wähle eine Situation und ein Verb und sieh dir die Sätze aus dem Gespräch an, in denen es vorkommt.", "Verbes : choisis une situation et un verbe, et vois les phrases de la conversation où il apparaît."),
          m("Tik op het sterretje ☆ bij een gebouwde zin om hem te bewaren in Mijn zinnen.", "Tap the star ☆ next to a built sentence to keep it in My sentences.", "Tippe auf das Sternchen ☆ neben einem gebauten Satz, um ihn in Meine Sätze zu speichern.", "Touche l'étoile ☆ à côté d'une phrase construite pour la garder dans Mes phrases.")] },
    { n: m("Per werkwoord", "By verb", "Nach Verb", "Par verbe"),
      w: m("Zinnen met een werkwoord dat je vaak nodig hebt.", "Sentences with a verb you often need.", "Sätze mit einem Verb, das du oft brauchst.", "Des phrases avec un verbe dont tu as souvent besoin."),
      k: [m("Bij Praten > Zinnen kies je Per werkwoord. Je kiest uit 50 werkwoorden die je vaak nodig hebt.", "In Talk > Sentences, choose By verb. You choose from 50 verbs you often need.", "Unter Sprechen > Sätze wählst du Nach Verb. Du wählst aus 50 Verben, die du oft brauchst.", "Dans Parler > Phrases, choisis Par verbe. Tu choisis parmi 50 verbes dont tu as souvent besoin."),
          m("Werkwoorden die je zelf vaak zegt of vertaalt, komen bovenaan bij Jouw werkwoorden. De app telt dit alleen op je telefoon en bewaart alleen aantallen, geen zinnen.", "Verbs you often say or translate yourself appear at the top under Your verbs. The app only counts this on your phone and only keeps numbers, not sentences.", "Verben, die du selbst oft sagst oder übersetzt, stehen oben unter Deine Verben. Die App zählt das nur auf deinem Handy und speichert dafür nur Zahlen, keine Sätze.", "Les verbes que tu dis ou traduis souvent apparaissent en haut, sous Tes verbes. L'application compte cela uniquement sur ton téléphone et ne garde que des nombres, pas de phrases."),
          m("Zegt de ander in Gesprek een zin uit Per werkwoord, dan stelt de app een passende reactie voor. Staat er een open plek (…), vul die dan eerst zelf in.", "If the other person says a sentence from By verb in Conversation, the app suggests a suitable response. If there is a gap (…), fill it in yourself first.", "Sagt die andere Person im Gespräch einen Satz aus Nach Verb, schlägt die App eine passende Reaktion vor. Steht dort eine Lücke (…), fülle sie zuerst selbst aus.", "Si l'autre personne dit une phrase de Par verbe dans Conversation, l'application propose une réaction adaptée. S'il y a un blanc (…), complète-le d'abord."),
          m("Eerst zie je wat jij kunt vertellen of vragen. Daaronder staat telkens een zin van de ander, met jouw reactie eronder.", "First you see what you can tell or ask. Below that, each time a sentence from the other person, with your response under it.", "Zuerst siehst du, was du erzählen oder fragen kannst. Darunter steht jeweils ein Satz der anderen Person, mit deiner Reaktion darunter.", "D'abord, tu vois ce que tu peux raconter ou demander. En dessous, chaque fois une phrase de l'autre personne, avec ta réaction."),
          m("Tik op het luidsprekertje om te luisteren, op ☆ om een zin te bewaren en op ⚑ als een vertaling niet klopt.", "Tap the speaker to listen, ☆ to save a sentence and ⚑ if a translation is wrong.", "Tippe auf den Lautsprecher zum Anhören, auf ☆ zum Speichern und auf ⚑, wenn eine Übersetzung nicht stimmt.", "Touche le haut-parleur pour écouter, ☆ pour garder une phrase et ⚑ si une traduction est fausse.")] },
    { n: m("Leren", "Learn", "Lernen", "Apprendre"),
      w: m("Oefenen met kaarten, een quiz, grammatica en patronen.", "Practise with flashcards, a quiz, grammar and patterns.", "Üben mit Karteikarten, einem Quiz, Grammatik und Mustern.", "S'entraîner avec des cartes, un quiz, la grammaire et des modèles."),
      k: [m("Kaarten (bij Leren): markeer wat je al kent als 'gekend'.", "Flashcards (in Learn): mark what you already know with 'Known'.", "Karten (unter Lernen): markiere, was du schon kannst, mit 'Gekonnt'.", "Cartes (dans Apprendre) : marque ce que tu connais déjà avec « Acquis »."),
          m("Quiz: je krijgt de betekenis en kiest uit drie zinnen: één is goed, één bevat een grammaticafout en één betekent iets anders. Bij elk fout antwoord krijg je uitleg.", "Quiz: you see the meaning and choose from three sentences: one is correct, one contains a grammar mistake and one means something else. Every wrong answer comes with an explanation.", "Quiz: Du siehst die Bedeutung und wählst aus drei Sätzen: einer ist richtig, einer enthält einen Grammatikfehler und einer bedeutet etwas anderes. Zu jeder falschen Antwort gibt es eine Erklärung.", "Quiz : tu vois le sens et tu choisis parmi trois phrases : une est correcte, une contient une faute de grammaire et une veut dire autre chose. Chaque mauvaise réponse est expliquée."),
          m("Grammatica: korte regels met voorbeelden en het waarom.", "Grammar: short rules with examples and the reason.", "Grammatik: kurze Regeln mit Beispielen und dem Warum.", "Grammaire : courtes règles avec exemples et explication."),
          m("Patronen: kies een patroon, vul het in met woorden die je al kent en lees je zin hardop voor.", "Patterns: pick a pattern, fill it in with words you already know and read your sentence aloud.", "Muster: wähle ein Muster, fülle es mit Wörtern, die du schon kennst, und lies deinen Satz laut vor.", "Modèles : choisis un modèle, complète-le avec des mots que tu connais déjà et lis ta phrase à voix haute."), m("Eigen woorden (bij Naslag > Mijn woorden en zinnen): schrijf woorden en zinnen op met je eigen vertaling en een korte notitie. Je kunt ze beluisteren, bewerken, zoeken en verwijderen (tik twee keer). Ze blijven alleen op dit toestel.", "Own words (in Look up > My words and sentences): write down words and sentences with your own translation and a short note. You can listen to them, edit, search and delete them (tap twice). They stay on this device only.", "Eigene Wörter (unter Nachschlagen > Meine Wörter und Sätze): Schreib Wörter und Sätze mit deiner eigenen Übersetzung und einer kurzen Notiz auf. Du kannst sie anhören, bearbeiten, durchsuchen und löschen (zweimal tippen). Sie bleiben nur auf diesem Gerät.", "Mes mots (dans Référence > Mes mots et phrases) : note des mots et des phrases avec ta propre traduction et une petite note. Tu peux les écouter, les modifier, les chercher et les supprimer (touche deux fois). Elles restent uniquement sur cet appareil."), m("Oefengesprekken (bij Leren > Mijn voortgang): hier zie je hoe ver je bent met de oefengesprekken: per gesprek je niveau, je beste score en hoe vaak je hebt geoefend. Je kunt een gesprek hier ook resetten.", "Practice conversations (in Learn > My progress): here you see how far you are with the practice conversations: for each conversation your level, your best score and how often you practised. You can also reset a conversation here.", "Übungsgespräche (unter Lernen > Mein Fortschritt): Hier siehst du, wie weit du mit den Übungsgesprächen bist: pro Gespräch deine Stufe, dein bestes Ergebnis und wie oft du geübt hast. Du kannst ein Gespräch hier auch zurücksetzen.", "Conversations d'entraînement (dans Apprendre > Mes progrès) : ici, tu vois où tu en es avec les conversations d'entraînement : pour chaque conversation ton niveau, ton meilleur score et combien de fois tu t'es entraîné. Tu peux aussi réinitialiser une conversation ici."), m("Leren: kies een onderwerp. Per onderwerp leer je in zes stappen: Woorden, Begrijpen en antwoorden, Fouten, Woordvolgorde, Zeg het zelf en het Oefengesprek. Eerst de nieuwe woorden van het gesprek (met een voorbeeldzin uit het gesprek, daarna invullen). Dan volgen uitleg en opdrachten, van makkelijk naar moeilijk: wat betekent een zin, wat zeg je terug, fouten herkennen (van opvallend tot verstopt), het foute woord aanwijzen en de woorden in de goede volgorde zetten. Na elke stap kies je zelf: verder, of nog eens met een ander voorbeeld.", "Learn: choose a topic. Each topic has five steps: Words, Understand and answer, Mistakes, Word order, Say it yourself and the Practice conversation. First the new words of the conversation (with an example sentence from it, then filling them in). Then come explanations and tasks, from easy to hard: what a sentence means, what you say back, spotting mistakes (from obvious to hidden), pointing out the wrong word and putting the words in the right order. After each step you choose: move on, or try again with another example.", "Lernen: Wähle ein Thema. Jedes Thema hat fünf Schritte: Wörter, Verstehen und antworten, Fehler, Wortstellung, Sag es selbst und das Übungsgespräch. Zuerst die neuen Wörter des Gesprächs (mit einem Beispielsatz daraus, danach einsetzen). Dann folgen Erklärungen und Aufgaben, von leicht bis schwer: was ein Satz bedeutet, was du antwortest, Fehler erkennen (von auffällig bis versteckt), das falsche Wort zeigen und die Wörter in die richtige Reihenfolge bringen. Nach jedem Schritt entscheidest du selbst: weiter oder noch einmal mit einem anderen Beispiel.", "Apprendre : choisis un thème. Chaque thème a cinq étapes : Mots, Comprendre et répondre, Erreurs, Ordre des mots, Dis-le toi-même et la Conversation d'entraînement. D'abord les nouveaux mots de la conversation (avec une phrase d'exemple, puis à compléter). Ensuite viennent des explications et des exercices, du plus facile au plus difficile : ce que veut dire une phrase, ce que tu réponds, repérer les erreurs (des plus évidentes aux plus cachées), montrer le mot faux et remettre les mots dans le bon ordre. Après chaque étape, tu choisis : continuer, ou recommencer avec un autre exemple.")] },
    { n: m("Regels", "Rules", "Regeln", "Règles"),
      w: m("Grammatica in het kort, met voorbeelden en een korte test.", "Grammar in brief, with examples and a short test.", "Grammatik kurz gefasst, mit Beispielen und einem kurzen Test.", "La grammaire en bref, avec exemples et un court test."),
      k: [m("Tik op het luidsprekertje om een voorbeeld te horen.", "Tap the speaker icon to hear an example.", "Tippe auf das Lautsprechersymbol, um ein Beispiel zu hören.", "Touche le haut-parleur pour entendre un exemple."),
          m("Doe de test om te zien wat je onthoudt.", "Take the test to see what you remember.", "Mach den Test, um zu sehen, was du behältst.", "Fais le test pour voir ce que tu retiens.")] },
    { n: m("Gesprek", "Conversation", "Gespräch", "Conversation"),
      w: m("Vertaal wat de ander zegt, kies een antwoord en laat de app het uitspreken. De oefengesprekken staan bij Leren.", "Translate what the other person says, choose an answer and let the app say it. The practice conversations are in Learn.", "Übersetze, was die andere Person sagt, wähle eine Antwort und lass die App sie sprechen. Die Übungsgespräche stehen bei Lernen.", "Traduis ce que dit l'autre personne, choisis une réponse et laisse l'application la dire. Les conversations d'entraînement sont dans Apprendre."),
      k: [m("Onderaan staan twee microfoons: De ander en Ik. Tik op wie er praat en tik op Stop als die klaar is. Ieder spreekt in de eigen taal.", "At the bottom are two microphones: The other person and Me. Tap who is speaking and tap Stop when they are done. Each speaks in their own language.", "Unten stehen zwei Mikrofone: Die andere Person und Ich. Tippe auf die Person, die spricht, und auf Stopp, wenn sie fertig ist. Jeder spricht in seiner eigenen Sprache.", "En bas, il y a deux micros : L'autre personne et Moi. Touche la personne qui parle, puis Stop quand elle a fini. Chacun parle dans sa langue."), m("Typen kan ook. Kies daarna Dit zegt de ander of Dit zeg ik; de app kleurt alvast de knop die waarschijnlijk klopt.", "You can also type. Then choose The other person says this or I'm saying this; the app already highlights the button that is probably right.", "Tippen geht auch. Wähle danach Das sagt die andere Person oder Das sage ich; die App hebt schon den Knopf hervor, der wahrscheinlich stimmt.", "Tu peux aussi écrire. Choisis ensuite C'est l'autre qui le dit ou C'est moi qui le dis ; l'application met déjà en couleur le bouton probablement juste."),
          m("Wat jij zegt, vertaalt de app en leest hij voor. Twijfelt de app, dan zie je een waarschuwing en leest hij de zin niet vanzelf voor. Lukt het niet, dan blijft je zin staan, zodat je hem korter kunt maken.", "The app translates what you say and reads it aloud. If the app isn't sure, you see a warning and it doesn't read the sentence aloud by itself. If it doesn't work, your sentence stays so you can shorten it.", "Was du sagst, übersetzt die App und liest es vor. Ist die App nicht sicher, siehst du eine Warnung und sie liest den Satz nicht von selbst vor. Klappt es nicht, bleibt dein Satz stehen, damit du ihn kürzen kannst.", "L'application traduit ce que tu dis et le lit. Si elle n'est pas sûre, tu vois un avertissement et elle ne lit pas la phrase d'elle-même. Si ça ne marche pas, ta phrase reste pour que tu puisses la raccourcir."),
          m("De ander staat links, jij rechts. Elk bericht toont de zin en de vertaling.", "The other person is on the left, you are on the right. Each message shows the sentence and the translation.", "Die andere Person steht links, du rechts. Jede Nachricht zeigt den Satz und die Übersetzung.", "L'autre personne est à gauche, toi à droite. Chaque message montre la phrase et la traduction."),
          m("Onder Jij kunt zeggen staan antwoorden die passen bij wat de ander zei. Tik erop: het antwoord wordt jouw bericht en wordt voorgelezen. Staat er een open plek (…), dan komt de zin eerst in het tekstvak en vul je hem aan.", "Under You can say are answers that fit what the other person said. Tap one: it becomes your message and is read aloud. If there is a gap (…), the sentence first goes into the text box and you complete it.", "Unter Du kannst sagen stehen Antworten, die zu dem passen, was die andere Person gesagt hat. Tippe darauf: Die Antwort wird deine Nachricht und wird vorgelesen. Gibt es eine Lücke (…), kommt der Satz zuerst ins Textfeld und du ergänzt ihn.", "Sous Tu peux dire, il y a des réponses qui vont avec ce que l'autre personne a dit. Touche-en une : elle devient ton message et est lue. S'il y a un trou (…), la phrase va d'abord dans la zone de texte et tu la complètes."),
          m("Verkeerd verstaan? Tik op de zin. Bovenaan kun je hem verbeteren, opnieuw inspreken of verwijderen. Daaronder staan de uitleg per woord, andere manieren om het te zeggen, Verbeter vertaling en Meld fout.", "Heard it wrong? Tap the sentence. At the top you can correct it, record it again or delete it. Below are the word-by-word explanation, other ways to say it, Correct translation and Report mistake.", "Falsch verstanden? Tippe auf den Satz. Oben kannst du ihn verbessern, neu aufnehmen oder löschen. Darunter stehen die Erklärung Wort für Wort, andere Möglichkeiten, es zu sagen, Übersetzung verbessern und Fehler melden.", "Mal compris ? Touche la phrase. En haut, tu peux la corriger, la réenregistrer ou la supprimer. En dessous, il y a l'explication mot à mot, d'autres façons de le dire, Corriger la traduction et Signaler une erreur."),
          m("Met 🔊 Voorlezen leest de app ook voor wat de ander zei, in jouw taal. Met 🔄 Omdraaien staat bovenaan de laatste zin op zijn kop, met een eigen microfoon: handig als de telefoon tussen jullie in ligt.", "With 🔊 Read aloud the app also reads what the other person said, in your language. With 🔄 Turn the last sentence appears upside down at the top, with its own microphone: handy when the phone lies between you.", "Mit 🔊 Vorlesen liest die App auch vor, was die andere Person gesagt hat, in deiner Sprache. Mit 🔄 Drehen steht oben der letzte Satz auf dem Kopf, mit eigenem Mikrofon: praktisch, wenn das Handy zwischen euch liegt.", "Avec 🔊 Lire, l'application lit aussi ce que l'autre a dit, dans ta langue. Avec 🔄 Retourner, la dernière phrase s'affiche à l'envers en haut, avec son propre micro : pratique quand le téléphone est posé entre vous."),
          m("Heeft de app zelf geen vertaling, dan kan een vertaalmodel op je telefoon er een maken. Je downloadt het met de knop onder het gesprek of bij Instellingen. Staat er 'automatisch', dan heeft de app de zin zelf gemaakt en is hij niet nagekeken. Staat er Let op, controleer dan of de vertaling past.", "If the app has no translation of its own, a translation model on your phone can make one. You download it with the button under the conversation or in Settings. If it says 'automatic', the app made the sentence itself and nobody has checked it. If it says Note, check whether the translation fits.", "Hat die App selbst keine Übersetzung, kann ein Übersetzungsmodell auf deinem Telefon eine erstellen. Du lädst es mit dem Knopf unter dem Gespräch oder in den Einstellungen herunter. Steht dort 'automatisch', hat die App den Satz selbst gebildet und niemand hat ihn geprüft. Steht dort Achtung, prüfe, ob die Übersetzung passt.", "Si l'application n'a pas de traduction, un modèle de traduction sur ton téléphone peut en faire une. Tu le télécharges avec le bouton sous la conversation ou dans les Réglages. S'il est écrit « automatique », l'application a fait la phrase elle-même et personne ne l'a vérifiée. S'il est écrit Attention, vérifie que la traduction convient."),
          m("Oefengesprek (de zesde stap bij Leren): antwoord telkens met een van drie Spaanse zinnen. Elk gesprek heeft 3 of 4 niveaus, van Basis (met vertaling) tot Vlot. Je niveau en je voortgang zie je bij Leren > Mijn voortgang; daar kun je een gesprek ook resetten.", "Practice conversation (the sixth step in Learn): answer each time with one of three Spanish sentences. Each conversation has 3 or 4 levels, from Basic (with translation) to Confident. Your level and progress are under Learn > My progress; you can also reset a conversation there.", "Übungsgespräch (der sechste Schritt unter Lernen): Antworte jedes Mal mit einem von drei spanischen Sätzen. Jedes Gespräch hat 3 oder 4 Stufen, von der Grundstufe (mit Übersetzung) bis Sicher. Deine Stufe und deinen Fortschritt findest du unter Lernen > Mein Fortschritt; dort kannst du ein Gespräch auch zurücksetzen.", "Conversation d'entraînement (la sixième étape dans Apprendre) : réponds à chaque fois avec l'une des trois phrases en espagnol. Chaque conversation a 3 ou 4 niveaux, de Base (avec traduction) à À l'aise. Ton niveau et ta progression sont dans Apprendre > Mes progrès ; tu peux aussi y réinitialiser une conversation."),
          m("Onderaan staat na een gesprek Oefen dit gesprek: je ziet alle zinnen, bewaart ze met ☆ of in één keer bij Mijn woorden en zinnen, en gaat met één tik naar het passende onderwerp bij Leren. Zinnen die je opzocht door erop te tikken, staan daar al.", "After a conversation, Practise this conversation is at the bottom: you see all the sentences, save them with ☆ or all at once to My words and sentences, and go to the matching topic in Learn with one tap. Sentences you looked up by tapping them are already there.", "Nach einem Gespräch steht unten Dieses Gespräch üben: Du siehst alle Sätze, speicherst sie mit ☆ oder alle auf einmal unter Meine Wörter und Sätze und gehst mit einem Tipp zum passenden Thema unter Lernen. Sätze, die du durch Antippen nachgeschlagen hast, stehen schon dort.", "Après une conversation, S'entraîner sur cette conversation est en bas : tu vois toutes les phrases, tu les gardes avec ☆ ou toutes d'un coup dans Mes mots et phrases, et tu vas d'un geste au thème correspondant dans Apprendre. Les phrases que tu as cherchées en les touchant y sont déjà."),
          m("Weet je niet wat je moet zeggen? Tik op Onderwerp kiezen (Jij, Wonen, Werk, Familie, Hobby, Reizen, Eten, Hier, Bedanken, Afscheid). Je krijgt drie zinnen om door te praten: een vraag, iets over jezelf en een doorvraag. Na het antwoord van de ander stelt de app een reactie met de volgende vraag voor. Zinnen passen zich aan: u of je, net als de ander.", "Don't know what to say? Tap Choose a topic (You, Home, Work, Family, Hobbies, Travel, Food, Here, Thanks, Goodbye). You get three sentences to keep talking: a question, something about yourself and a follow-up. After the other person answers, the app suggests a reaction with the next question. Sentences adapt to formal or informal, like the other person.", "Weißt du nicht, was du sagen sollst? Tippe auf Thema wählen (Du, Wohnen, Arbeit, Familie, Hobbys, Reisen, Essen, Hier, Danken, Abschied). Du bekommst drei Sätze zum Weiterreden: eine Frage, etwas über dich und eine Nachfrage. Nach der Antwort des anderen schlägt die App eine Reaktion mit der nächsten Frage vor. Die Sätze passen sich an: Sie oder du, wie der andere.", "Tu ne sais pas quoi dire ? Touche Choisir un sujet (Toi, Logement, Travail, Famille, Loisirs, Voyages, Cuisine, Ici, Merci, Au revoir). Tu reçois trois phrases pour continuer : une question, quelque chose sur toi et une relance. Après la réponse de l'autre, l'application propose une réaction avec la question suivante. Les phrases s'adaptent : vous ou tu, comme l'autre."),
          m("Leestekens bij wat de microfoon hoort: de app leidt ze af uit de zin (een vraagwoord of werkwoord vooraan maakt een vraag), uit bekende zinnen en uit het gesprek. Op de iPhone en Android luistert de app ook naar de toon: stijgt je stem aan het eind, dan wordt het een vraag (ook in het Spaans: ¿Tienes un perro?).", "Punctuation for what the microphone hears: the app works it out from the sentence (a question word or verb at the start makes a question), from known sentences and from the conversation. On iPhone and Android the app also listens to your tone: if your voice goes up at the end, it becomes a question (also in Spanish: ¿Tienes un perro?).", "Satzzeichen bei dem, was das Mikrofon hört: Die App leitet sie aus dem Satz ab (ein Fragewort oder Verb am Anfang macht eine Frage), aus bekannten Sätzen und aus dem Gespräch. Auf dem iPhone und Android hört die App auch auf den Ton: Steigt deine Stimme am Ende, wird es eine Frage (auch im Spanischen: ¿Tienes un perro?).", "La ponctuation de ce que le micro entend : l'app la déduit de la phrase (un mot interrogatif ou un verbe au début fait une question), des phrases connues et de la conversation. Sur iPhone et Android, l'app écoute aussi le ton : si ta voix monte à la fin, ça devient une question (aussi en espagnol : ¿Tienes un perro?)."),
          m("Met 'Wis gesprek' begin je opnieuw. Op de iPhone wordt spraak herkend met een model dat je eenmalig downloadt, met jouw toestemming.", "With 'Clear conversation' you start again. On iPhone, speech is recognised with a model you download once, with your permission.", "Mit 'Gespräch leeren' fängst du neu an. Auf dem iPhone wird Sprache mit einem Modell erkannt, das du einmalig mit deiner Zustimmung herunterlädst.", "Avec « Effacer la conversation », tu recommences. Sur iPhone, la parole est reconnue par un modèle que tu télécharges une fois, avec ton accord."),
          m("Verstaan op de iPhone: spreekt de ander in Gesprek, dan vergelijkt de app de opname met zinnen die hij kent. Weet hij het zeker, dan staat die zin er meteen. Twijfelt hij, dan vraagt hij Bedoelde de ander…? en tik je de juiste zin aan. Dat gebeurt op je toestel en duurt een paar seconden langer. De app kan zich vergissen. Verstaat hij te weinig, kies dan bij Instellingen > Geluid en stem het nauwkeurigere spraakmodel.", "Understanding on iPhone: when the other person speaks in Talk, the app compares the recording with sentences it knows. If it is sure, that sentence appears straight away. If in doubt, it asks Did the other person mean…? and you tap the right sentence. This happens on your device and takes a few seconds longer. The app can be wrong. If it understands too little, choose the more accurate speech model in Settings > Sound and voice.", "Verstehen auf dem iPhone: Spricht die andere Person im Gespräch, vergleicht die App die Aufnahme mit Sätzen, die sie kennt. Ist sie sicher, steht der Satz sofort da. Im Zweifel fragt sie Meinte die andere Person…? und du tippst den richtigen Satz an. Das passiert auf deinem Gerät und dauert ein paar Sekunden länger. Die App kann sich irren. Versteht sie zu wenig, wähle unter Einstellungen > Ton und Stimme das genauere Sprachmodell.", "Compréhension sur iPhone : quand l'autre personne parle dans Conversation, l'application compare l'enregistrement aux phrases qu'elle connaît. Si elle est sûre, la phrase s'affiche tout de suite. En cas de doute, elle demande L'autre personne voulait dire… ? et tu touches la bonne phrase. Cela se passe sur ton appareil et prend quelques secondes de plus. L'application peut se tromper. Si elle comprend trop peu, choisis le modèle vocal plus précis dans Réglages > Son et voix."),
          m("Inspreken op de iPhone: je kunt meteen praten zodra de opname loopt, ook als het spraakmodel nog laadt. De app bewaart je opname en verwerkt hem daarna. In een gesprek zet de app het spraakmodel na elke vertaling alvast klaar. Alleen de eerste keer moet het model eerst helemaal geladen zijn.", "Speaking on iPhone: you can talk as soon as recording starts, even while the speech model is still loading. The app keeps your recording and processes it afterwards. During a conversation the app gets the speech model ready again after each translation. Only the first time does the model have to load completely first.", "Sprechen auf dem iPhone: Du kannst reden, sobald die Aufnahme läuft, auch wenn das Sprachmodell noch lädt. Die App behält deine Aufnahme und verarbeitet sie danach. In einem Gespräch stellt die App das Sprachmodell nach jeder Übersetzung schon wieder bereit. Nur beim ersten Mal muss das Modell zuerst ganz geladen sein.", "Parler sur iPhone : tu peux parler dès que l'enregistrement commence, même si le modèle vocal se charge encore. L'application garde ton enregistrement et le traite ensuite. Pendant une conversation, l'application prépare de nouveau le modèle vocal après chaque traduction. La première fois seulement, le modèle doit d'abord être entièrement chargé."),
          m("Start de app op de iPhone opnieuw tijdens het inspreken, dan is meestal het werkgeheugen vol. De app gaat dan vanzelf over op Minder geheugen gebruiken. Je vindt dit bij Instellingen > Geluid en stem.", "If the app restarts on your iPhone while you are speaking, the memory is usually full. The app then switches to Use less memory by itself. You can find this in Settings > Sound and voice.", "Startet die App auf dem iPhone beim Sprechen neu, ist meist der Arbeitsspeicher voll. Die App wechselt dann von selbst zu Weniger Speicher verwenden. Du findest das unter Einstellungen > Ton und Stimme.", "Si l'application redémarre sur ton iPhone pendant que tu parles, la mémoire est en général pleine. L'application passe alors d'elle-même à Utiliser moins de mémoire. Tu trouves cela dans Réglages > Son et voix.")] },
    { n: m("Uitspraak", "Pronunciation", "Aussprache", "Prononciation"),
      w: m("Oefen je uitspraak met opnemen en vergelijken, met woorden die bijna gelijk klinken en met nazeggen.", "Practise your pronunciation by recording and comparing, with words that sound alike and by repeating along.", "Übe deine Aussprache mit Aufnehmen und Vergleichen, mit ähnlich klingenden Wörtern und mit Nachsprechen.", "Entraîne ta prononciation en enregistrant et en comparant, avec des mots aux sons proches et en répétant."),
      k: [m("Luister, herhaal en neem jezelf op.", "Listen, repeat and record yourself.", "Hör zu, wiederhole und nimm dich auf.", "Écoute, répète et enregistre-toi."),
          m("Na het opnemen zie je per woord en per klank wat afweek van het voorbeeld, met een tip.", "After recording you see, per word and per sound, what differed from the example, with a tip.", "Nach der Aufnahme siehst du pro Wort und pro Laut, was vom Beispiel abwich, mit einem Tipp.", "Après l'enregistrement, tu vois pour chaque mot et chaque son ce qui différait de l'exemple, avec un conseil."),
          m("Vergelijk jezelf met het voorbeeld en beoordeel jezelf.", "Compare yourself with the example and assess yourself.", "Vergleiche dich mit dem Beispiel und bewerte dich selbst.", "Compare-toi à l'exemple et évalue-toi."),
          m("Het tempo stel je in bij Instellingen.", "Set the speed in Settings.", "Das Tempo stellst du in den Einstellungen ein.", "Règle la vitesse dans les réglages.")] },
    { n: m("Mijn woorden en zinnen", "My words and sentences", "Meine Wörter und Sätze", "Mes mots et phrases"),
      w: m("Je eigen zinnenboek: alles wat je met het sterretje bewaart, met je eigen notities, en daaronder je eigen woorden.", "Your own phrasebook: everything you keep with the star, with your own notes, and below it your own words.", "Dein eigenes Satzbuch: alles, was du mit dem Sternchen speicherst, mit eigenen Notizen, und darunter deine eigenen Wörter.", "Ton propre carnet : tout ce que tu gardes avec l'étoile, avec tes notes, et en dessous tes propres mots."),
      k: [m("Tik op ☆ naast een zin om hem te bewaren; nog eens tikken haalt hem weg.", "Tap ☆ next to a sentence to keep it; tap again to remove it.", "Tippe auf ☆ neben einem Satz, um ihn zu speichern; noch einmal tippen entfernt ihn.", "Touche ☆ à côté d'une phrase pour la garder ; touche encore pour la retirer."),
          m("Tik op 📝 Notitie om iets bij een zin te schrijven.", "Tap 📝 Note to write something with a sentence.", "Tippe auf 📝 Notiz, um etwas zu einem Satz zu schreiben.", "Touche 📝 Note pour écrire quelque chose sur une phrase."),
          m("Onderaan zet je eigen woorden met je eigen vertaling.", "At the bottom you add your own words with your own translation.", "Unten trägst du eigene Wörter mit eigener Übersetzung ein.", "En bas, tu ajoutes tes propres mots avec ta traduction."),
          m("Bewaarde zinnen uit de app zelf komen terug bij Vandaag > Herhalen. Automatisch vertaalde zinnen niet, want die kunnen fout zijn.", "Saved sentences from the app itself come back in Today > Review. Automatically translated ones don't, because they can be wrong.", "Gespeicherte Sätze aus der App selbst kommen unter Heute > Wiederholen zurück. Automatisch übersetzte nicht, denn die können falsch sein.", "Les phrases gardées qui viennent de l'application reviennent dans Aujourd'hui > Réviser. Pas celles traduites automatiquement, car elles peuvent être fausses.")] },
    { n: m("Vandaag", "Today", "Heute", "Aujourd'hui"),
      w: m("Je dagdoel, je reeks, herhalen en je reisplan.", "Your daily goal, your streak, reviewing and your travel plan.", "Dein Tagesziel, deine Serie, Wiederholen und dein Reiseplan.", "Ton objectif du jour, ta série, les révisions et ton plan de voyage."),
      k: [m("Dagdoel: 10 oefeningen per dag. Haal je het doel, dan groeit je reeks met een dag.", "Daily goal: 10 exercises a day. Reach it and your streak grows by a day.", "Tagesziel: 10 Übungen pro Tag. Erreichst du es, wächst deine Serie um einen Tag.", "Objectif du jour : 10 exercices par jour. Atteins-le et ta série augmente d'un jour."),
          m("Herhalen: woorden en zinnen uit de onderwerpen die je bij Leren gehad hebt, op jouw niveau. Ze komen terug na 1, 2, 4, 8 en 16 dagen. Weet je het niet, dan komt het morgen weer.", "Review: words and sentences from the topics you have done in Learn, at your level. They come back after 1, 2, 4, 8 and 16 days. If you don't know one, it comes back tomorrow.", "Wiederholen: Wörter und Sätze aus den Themen, die du unter Lernen gemacht hast, auf deinem Niveau. Sie kommen nach 1, 2, 4, 8 und 16 Tagen wieder. Weißt du etwas nicht, kommt es morgen wieder.", "Réviser : des mots et des phrases des thèmes que tu as faits dans Apprendre, à ton niveau. Ils reviennent après 1, 2, 4, 8 et 16 jours. Si tu ne sais pas, ils reviennent demain."),
          m("Situaties die je op een dag mist, blijven bij je reisplan staan. Zo kun je ze voor je vertrek nog inhalen.", "Situations you miss on a day stay in your travel plan, so you can still catch up before you leave.", "Situationen, die du an einem Tag verpasst, bleiben in deinem Reiseplan. So kannst du sie vor der Abreise noch nachholen.", "Les situations manquées un jour restent dans ton plan de voyage. Tu peux ainsi les rattraper avant ton départ."),
          m("Op reis: vul je vertrekdatum in; je krijgt elke dag een paar situaties, de belangrijkste eerst. Kies ook je bestemming: dan toont Nood de noodnummers van dat land.", "Travelling: enter your departure date; you get a few situations each day, the most important first. Also choose your destination: Emergency then shows that country's numbers.", "Auf Reisen: Gib dein Abreisedatum ein; du bekommst jeden Tag ein paar Situationen, die wichtigsten zuerst. Wähle auch dein Reiseziel: Notfall zeigt dann die Nummern dieses Landes.", "En voyage : indique ta date de départ ; tu reçois chaque jour quelques situations, les plus importantes d'abord. Choisis aussi ta destination : Urgence affiche alors les numéros de ce pays.")] },
    { n: m("Info", "Info", "Info", "Info"),
      w: m("Deze pagina: uitleg over de app en de tabbladen.", "This page: an explanation of the app and the tabs.", "Diese Seite: Erklärung der App und der Reiter.", "Cette page : explication de l'application et des onglets."),
      k: [] }
  ];
  // Instellingen en extra's, in groepen (Info-boekje). Nieuwe instelling? Zet hem in de juiste groep.
  var EXTRA_GUIDE = { n: m("Instellingen en extra's", "Settings and extras", "Einstellungen und Extras", "Réglages et extras"),
    g: [
      { h: m("Taal en weergave", "Language and display", "Sprache und Anzeige", "Langue et affichage"),
        k: [m("Taal: via het logo of het tandwiel (Nederlands, Engels, Duits, Frans).", "Language: via the logo or the gear icon (Dutch, English, German, French).", "Sprache: über das Logo oder das Zahnrad (Niederländisch, Englisch, Deutsch, Französisch).", "Langue : via le logo ou la roue crantée (néerlandais, anglais, allemand, français)."),
            m("Andere taal leren: tik bij Info op 🌍 Alle talen. Op de hoofdpagina tik je op het logo van de taal die je wilt spreken; je eigen taal gaat mee. Elke taal is een eigen app met een eigen voortgang.", "Learn another language: in Info, tap 🌍 All languages. On the main page, tap the logo of the language you want to speak; your own language comes along. Each language is a separate app with its own progress.", "Eine andere Sprache lernen: Tippe in Info auf 🌍 Alle Sprachen. Tippe auf der Startseite auf das Logo der Sprache, die du sprechen möchtest; deine eigene Sprache wird übernommen. Jede Sprache ist eine eigene App mit eigenem Fortschritt.", "Apprendre une autre langue : dans Info, touche 🌍 Toutes les langues. Sur la page d'accueil, touche le logo de la langue que tu veux parler ; ta propre langue est conservée. Chaque langue est une appli à part, avec sa propre progression."),
            m("Thema: Standaard, Systeem (donker als je telefoon dat is), Café, IJs, Jungle of Ruimte.", "Theme: Standard, System (dark when your phone is), Café, Ice, Jungle or Outer space.", "Design: Standard, System (dunkel, wenn dein Telefon es ist), Café, Eis, Dschungel oder Weltraum.", "Thème : Standard, Système (sombre si ton téléphone l'est), Café, Glace, Jungle ou Espace."),
            m("Vertaalbalk bovenaan: typ Nederlands en druk op Enter (de blauwe toets op je toetsenbord). Met ⤢ laat je de vertaling groot zien, om je telefoon aan iemand te geven. Heb je de automatische vertaling gedownload (Instellingen), dan vergelijkt de app twee vertalingen. Verschillen ze, dan zie je ze allebei, met wat er terugvertaald staat. Staat er een Spaans woord in dat de app niet kent, dan waarschuwt hij: het vertaalmodel verzint soms een woord. Twijfelt de app, dan vraagt hij bij Vertalen: Bedoel je deze zin? Dat is een vaste zin die lijkt op wat je typte.", "Translation bar at the top: type English and press Enter (the blue key on your keyboard). ⤢ shows the translation large, to hand your phone to someone. If you have downloaded automatic translation (Settings), the app compares two translations. If they differ you see both, with what they say translated back. If a Spanish word is unknown to the app, it warns you: the translation model sometimes makes up a word. If the app is unsure, it asks in Translate: Do you mean this sentence? That is a fixed sentence similar to yours.", "Übersetzungsleiste oben: Gib einen deutschen Satz ein und drücke Enter (die blaue Taste auf deiner Tastatur). ⤢ zeigt die Übersetzung groß, um jemandem dein Handy zu geben. Hast du die automatische Übersetzung heruntergeladen (Einstellungen), vergleicht die App zwei Übersetzungen. Sind sie verschieden, siehst du beide, mit der Rückübersetzung. Kennt die App ein spanisches Wort nicht, warnt sie dich: Das Übersetzungsmodell erfindet manchmal ein Wort. Ist die App unsicher, fragt sie beim Übersetzen: Meinst du diesen Satz? Das ist ein fester Satz, der deinem ähnelt.", "Barre de traduction en haut : écris en français et appuie sur Entrée (la touche bleue du clavier). ⤢ affiche la traduction en grand, pour tendre ton téléphone à quelqu'un. Si tu as téléchargé la traduction automatique (Réglages), l'application compare deux traductions. Si elles diffèrent, tu vois les deux, avec leur retraduction. Si l'application ne connaît pas un mot espagnol, elle te prévient : le modèle invente parfois un mot. Si l'application hésite, elle demande dans Traduire : Tu veux dire cette phrase ? C'est une phrase fixe qui ressemble à la tienne."),
            m("Automatische vertaling: een vertaalmodel op je telefoon vertaalt zinnen waar de app zelf geen vertaling voor heeft. Eenmalig 50 tot 100 MB van de eigen site, daarna ook offline. De andere Speech Partner-apps gebruiken hetzelfde model.", "Automatic translation: a translation model on your phone translates sentences the app has no translation for. Once 50 to 100 MB from our own site, then also offline. The other Speech Partner apps use the same model.", "Automatische Übersetzung: Ein Übersetzungsmodell auf deinem Telefon übersetzt Sätze, für die die App selbst keine Übersetzung hat. Einmalig 50 bis 100 MB von der eigenen Website, danach auch offline. Die anderen Speech-Partner-Apps nutzen dasselbe Modell.", "Traduction automatique : un modèle de traduction sur ton téléphone traduit les phrases que l'application ne sait pas traduire. Une fois 50 à 100 Mo depuis notre propre site, ensuite aussi hors ligne. Les autres applications Speech Partner utilisent le même modèle.")] },
      { h: m("Voorlezen en spreken", "Reading aloud and speaking", "Vorlesen und Sprechen", "Lecture et parole"),
        k: [m("De ander: automatisch, neutraal (o/a), man (hij) of vrouw (zij). Automatisch leidt het alleen af uit een zin die de ander over zichzelf zegt.", "The other person: automatic, neutral (o/a), man (he) or woman (she). Automatic only works it out from a sentence they say about themselves.", "Die andere Person: automatisch, neutral (o/a), Mann (er) oder Frau (sie). Automatisch wird es nur aus einem Satz abgeleitet, den sie über sich selbst sagt.", "L'autre personne : automatique, neutre (o/a), homme (il) ou femme (elle). En automatique, l'application le déduit seulement d'une phrase où elle parle d'elle-même."),
            m("Mijn geslacht: man (Estoy cansado) of vrouw (Estoy cansada). Zo krijgen zinnen over jezelf de juiste Spaanse vorm, bij het vertalen en in de vaste zinnen.", "My gender: male (Estoy cansado) or female (Estoy cansada). This gives sentences about yourself the right Spanish form, in translations and in the ready-made sentences.", "Mein Geschlecht: männlich (Estoy cansado) oder weiblich (Estoy cansada). So bekommen Sätze über dich die richtige spanische Form, beim Übersetzen und in den fertigen Sätzen.", "Mon genre : masculin (Estoy cansado) ou féminin (Estoy cansada). Ainsi, les phrases sur toi ont la bonne forme en espagnol, dans les traductions et dans les phrases toutes faites."),
            m("Snelheid van voorlezen: stel het tempo in.", "Reading speed: set the tempo.", "Vorlesegeschwindigkeit: stelle das Tempo ein.", "Vitesse de lecture : règle le rythme."),
            m("Stem van voorlezen: Automatisch kiest de beste stem van je telefoon; je kunt ook zelf een stem kiezen.", "Reading voice: Automatic picks the best voice on your phone; you can also choose one yourself.", "Vorlesestimme: Automatisch wählt die beste Stimme deines Telefons; du kannst auch selbst eine wählen.", "Voix de lecture : Automatique choisit la meilleure voix de ton téléphone ; tu peux aussi en choisir une."),
            m("Natuurlijke stem gebruiken: een stem die echter klinkt. Hij wordt pas gedownload als je dit aanzet (eenmalig ongeveer 60 MB, van Hugging Face).", "Use the natural voice: a voice that sounds more natural. It is only downloaded when you turn this on (once, about 60 MB, from Hugging Face).", "Natürliche Stimme verwenden: eine Stimme, die natürlicher klingt. Sie wird erst heruntergeladen, wenn du das einschaltest (einmalig etwa 60 MB, von Hugging Face).", "Utiliser la voix naturelle : une voix plus naturelle. Elle n'est téléchargée que si tu l'actives (une seule fois, environ 60 Mo, depuis Hugging Face)."),
            m("Papegaai vliegt uit zichzelf: gebruik je de app een paar minuten niet terwijl hij open is, dan maakt de papegaai een vluchtje. Zet het vinkje uit als je dat niet wilt.", "Parrot flies by itself: if you leave the app open without using it for a few minutes, the parrot takes a little flight. Untick it if you don't want that.", "Papagei fliegt von selbst: Lässt du die App ein paar Minuten offen, ohne sie zu benutzen, macht der Papagei einen kleinen Flug. Entferne das Häkchen, wenn du das nicht möchtest.", "Le perroquet s'envole tout seul : si tu laisses l'application ouverte quelques minutes sans l'utiliser, il fait un petit vol. Décoche la case si tu ne le veux pas.")] },
      { h: m("Je gegevens", "Your data", "Deine Daten", "Tes données"),
        k: [m("Exporteer mijn gegevens: bewaar alles wat de app over jou opslaat in een bestand.", "Export my data: save everything the app stores about you in a file.", "Meine Daten exportieren: speichere alles, was die App über dich speichert, in einer Datei.", "Exporter mes données : enregistre dans un fichier tout ce que l'application garde sur toi."),
            m("Wis alle gegevens: wist alles van deze app op je toestel. Tik twee keer om het te bevestigen.", "Delete all data: erases everything from this app on your device. Tap twice to confirm.", "Alle Daten löschen: löscht alles von dieser App auf deinem Gerät. Zweimal tippen zum Bestätigen.", "Effacer toutes les données : efface tout de cette application sur ton appareil. Touche deux fois pour confirmer."),
            m("Klaar voor offline: zet in één keer alles klaar om zonder internet te werken (spraak verstaan en automatische vertaling). De natuurlijke stem zet je aan met het eigen vinkje erboven. Je ziet per onderdeel de grootte. De onderdelen komen één voor één binnen; mislukt er een, dan probeert de app het nog een keer en anders zie je Opnieuw proberen.", "Ready for offline: set up everything at once to work without internet (speech recognition and automatic translation). You turn on the natural voice with its own checkbox above. You see the size of each part. The parts come in one by one; if one fails, the app tries again, and otherwise you see Try again.", "Bereit für offline: Richte alles auf einmal ein, um ohne Internet zu arbeiten (Spracherkennung und automatische Übersetzung). Die natürliche Stimme schaltest du mit ihrem eigenen Häkchen darüber ein. Du siehst die Größe jedes Teils. Die Teile kommen nacheinander; klappt einer nicht, versucht die App es noch einmal, sonst siehst du Erneut versuchen.", "Prêt pour le hors-ligne : prépare tout en une fois pour travailler sans internet (reconnaissance vocale et traduction automatique). Tu actives la voix naturelle avec sa propre case juste au-dessus. Tu vois la taille de chaque partie. Les parties arrivent une par une ; si l'une échoue, l'appli réessaie, sinon tu vois Réessayer."),
            m("Foutmeldingen: zie hoeveel meldingen klaarstaan, verstuur ze of wis ze.", "Error reports: see how many reports are waiting, send them or delete them.", "Fehlermeldungen: sieh, wie viele Meldungen bereitliegen, verschicke oder lösche sie.", "Signalements d'erreur : vois combien sont en attente, envoie-les ou efface-les."),
            m("'Begrepen items resetten' zet de begrepen items terug. 'Voortgang resetten' wist je voortgang.", "'Reset understood items' brings back the understood items. 'Reset progress' clears your progress.", "'Verstandene zurücksetzen' holt die verstandenen Elemente zurück. 'Fortschritt zurücksetzen' löscht deinen Fortschritt.", "« Réinitialiser les éléments compris » remet les éléments compris. « Réinitialiser la progression » efface ta progression.")] },
      { h: m("Handig om te weten", "Good to know", "Gut zu wissen", "Bon à savoir"),
        k: [m("De papegaai in de koptekst reageert op wat je doet. Tik erop, dan vliegt hij even weg en komt terug.", "The parrot in the header reacts to what you do. Tap it and it flies off for a moment and comes back.", "Der Papagei in der Kopfzeile reagiert auf das, was du tust. Tippe ihn an, dann fliegt er kurz weg und kommt zurück.", "Le perroquet dans l'en-tête réagit à ce que tu fais. Touche-le : il s'envole un instant puis revient."),
            m("De onderste balk met de vier delen blijft altijd in beeld.", "The bottom bar with the four parts always stays visible.", "Die untere Leiste mit den vier Teilen bleibt immer sichtbar.", "La barre du bas avec les quatre parties reste toujours visible.")] }
    ] };
  // Info als boekje: vaste bladgrootte, lange onderdelen verdeeld over meerdere bladen.
  // Over de maker, bronnen en licenties en de versie blijven onderaan als vaste kaarten staan.
  function infoSec(title, body) {
    var b = el("div", "leafsec");
    b.appendChild(el("h4", "sec-title", title));
    b.appendChild(typeof body === "string" ? el("p", "", body) : body);
    return b;
  }
  function goLeaf(i) {
    var bk = document.querySelector("#view .booklet");
    if (!bk) return;
    var cur = +bk.dataset.cur;
    if (i === cur) return;
    flipTo(bk.querySelector(".leaf-card"), i > cur ? 1 : -1, function () { S.infoLeaf = i; render(); });
  }
  // Verdeelt onderdelen over bladen op basis van hun lengte, zodat een blad niet te vol wordt
  var TAB_BUDGET = 460;
  function pack(items, weight, budget) {
    var out = [], cur = [], sum = 0;
    items.forEach(function (it) {
      var wgt = weight(it);
      if (cur.length && sum + wgt > budget) { out.push(cur); cur = []; sum = 0; }
      cur.push(it);
      sum += wgt;
    });
    if (cur.length) out.push(cur);
    return out;
  }
  function viewInfo() {
    var w = el("div");
    var ir = el("div", "tegels info-tegels");
    ir.appendChild(btn("🛍 " + T("Webshop"), "tegel", function () { go("shop"); }));
    ir.appendChild(btn("⚙ " + L(m("Instellingen", "Settings", "Einstellungen", "Réglages")), "tegel", function (e) { e.stopPropagation(); var sb = document.getElementById("setBtn"); if (sb) sb.click(); }));
    ir.appendChild(btn("🌍 " + L(m("Alle talen", "All languages", "Alle Sprachen", "Toutes les langues")), "tegel hub-terug info-alletalen", function () { location.href = HUB_URL; }));
    w.appendChild(ir);
    w.appendChild(el("div", "note", L(m("Hier staat alles over de app: uitleg per onderdeel, spraak, offline en privacy. Wat je zelf instelt (taal, thema, stem) staat bij ⚙ Instellingen.", "Everything about the app is here: help per part, speech, offline and privacy. What you set yourself (language, theme, voice) is under ⚙ Settings.", "Hier steht alles über die App: Hilfe pro Teil, Sprache, offline und Datenschutz. Was du selbst einstellst (Sprache, Thema, Stimme), findest du unter ⚙ Einstellungen.", "Tout sur l'appli est ici : aide par partie, voix, hors ligne et confidentialité. Ce que tu règles toi-même (langue, thème, voix) est dans ⚙ Réglages."))));
    // 1. Buiten de losse app (bijv. in Safari): eerst de stappen om de pagina op het beginscherm te zetten.
    var slot = el("div");
    slot.id = "installSlot";
    w.appendChild(slot);

    // De bladen van het boekje
    var pages = [];
    function page(title, blocks) {
      var p = el("div", "leafpage");
      p.appendChild(el("h3", "leafhead", title));
      blocks.forEach(function (b) { p.appendChild(b); });
      pages.push(p);
    }

    // Opbouw (efficiënter): 1 inhoud met snelkoppelingen · stap voor stap per onderdeel (inklapbaar, zes per blad)
    // · instellingen in groepen · spraak, offline en privacy op één blad · aanleren. Geen dubbele uitleg meer.
    var vervalt = function (x) { return typeof DOELTAAL !== "undefined" && DOELTAAL.vervalt ? DOELTAAL.vervalt(x) : false; };
    var inhoud = el("div", "chips leaf-index");
    page(L(m("Inhoud", "Contents", "Inhalt", "Sommaire")), [el("p", "", L(INFO_SECTIONS[0].b)), inhoud]);

    // Stap voor stap: elk onderdeel inklapbaar, met de korte omschrijving van het tabblad erbij
    var korte = {};
    TAB_GUIDE.forEach(function (tb) { korte[L(tb.n)] = L(tb.w); });
    var EIGEN = ["Instellingen en extra's", "Spraak en offline gebruik"];   // die hebben een eigen blad
    var stappen = HELP_GUIDE.filter(function (sec) { return EIGEN.indexOf(sec.t.nl) < 0 && !vervalt(sec.t); });
    pack(stappen, function () { return 1; }, 6).forEach(function (group, gi) {
      var blocks = [];
      group.forEach(function (sec) {
        var d = el("details", "help-sec");
        d.appendChild(el("summary", "", L(sec.t)));
        if (korte[L(sec.t)]) d.appendChild(el("p", "note", korte[L(sec.t)]));
        var ol = el("ol", "help-steps");
        sec.s.forEach(function (x) { if (!vervalt(x)) ol.appendChild(el("li", "", L(x))); });
        d.appendChild(ol);
        blocks.push(d);
      });
      page(L(m("Stap voor stap", "Step by step", "Schritt für Schritt", "Pas à pas")), blocks);
    });

    // Instellingen en extra's: vier inklapbare groepen op één blad
    page(L(EXTRA_GUIDE.n), EXTRA_GUIDE.g.map(function (gr) {
      var d = el("details", "help-sec");
      d.appendChild(el("summary", "", L(gr.h)));
      var ul = el("ul", "guide-list");
      gr.k.forEach(function (k) { if (!vervalt(k)) ul.appendChild(el("li", "", L(k))); });
      d.appendChild(ul);
      return d;
    }));

    // Spraak, offline en privacy op één blad (de iPhone-tekst noemt het offline gebruik al)
    var privA = el("a", "", L(m("Lees de privacyverklaring", "Read the privacy statement", "Zur Datenschutzerklärung", "Lire la déclaration de confidentialité")));
    privA.href = "privacy.html#" + lang;
    // Inklapbaar, net als de andere bladen, zodat alles op één blad past
    function klap(titel, tekst) { var d = el("details", "help-sec"); d.appendChild(el("summary", "", titel)); d.appendChild(el("p", "", tekst)); return d; }
    var priv = klap(L(m("Privacy", "Privacy", "Datenschutz", "Confidentialité")), L(m(
      "De app heeft geen account, geen advertenties en geen gebruiksstatistieken. Je voortgang blijft op je eigen toestel. Alleen bij een download (spraakmodel, natuurlijke stem, vertaalmodel), als je zelf op Controleer online tikt of als je foutmeldingen mailt, is er contact met een andere dienst.",
      "The app has no account, no ads and no analytics. Your progress stays on your own device. Only a download (speech model, natural voice, translation model), tapping Check online yourself or emailing error reports contacts another service.",
      "Die App hat kein Konto, keine Werbung und keine Nutzungsanalyse. Dein Fortschritt bleibt auf deinem Gerät. Nur bei einem Download (Sprachmodell, natürliche Stimme, Übersetzungsmodell), wenn du selbst auf Online prüfen tippst oder Fehlermeldungen mailst, gibt es Kontakt mit einem anderen Dienst.",
      "L'application n'a ni compte, ni publicité, ni statistiques d'utilisation. Ta progression reste sur ton appareil. Seul un téléchargement (modèle vocal, voix naturelle, modèle de traduction), un appui sur Vérifier en ligne ou l'envoi de signalements par e-mail contacte un autre service.")));
    priv.appendChild(privA);
    page(L(m("Spraak, offline en privacy", "Speech, offline and privacy", "Sprache, offline und Datenschutz", "Parole, hors ligne et confidentialité")), [
      klap(L(INFO_SECTIONS[1].t), L(INFO_SECTIONS[1].b)),
      priv
    ]);

    // Blad: aanleren
    page(L(INFO_SECTIONS[2].t), [el("p", "", L(INFO_SECTIONS[2].b))]);

    // Inhoud: een knop per blad (zelfde titel komt één keer voor)
    var gezien = {};
    pages.forEach(function (pg, i) {
      if (i === 0) return;
      var t = pg.firstChild.textContent;
      if (gezien[t] !== undefined) return;
      gezien[t] = i;
      var bt = btn(t, "small", function (e) { if (e) e.stopPropagation(); goLeaf(i); });
      inhoud.appendChild(bt);
    });

    // Het boekje zelf: één blad tegelijk, een vaste grootte, stipjes onderaan
    var n = pages.length;
    var cur = Math.min(S.infoLeaf || 0, n - 1);
    var bk = el("div", "booklet");
    bk.dataset.n = String(n);
    bk.dataset.cur = String(cur);
    var card = el("div", "card leaf-card");
    card.addEventListener("click", function (e) {
      if (e.target.closest && e.target.closest("button, a, input, textarea, select, details, .leafdots")) return;
      var r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width;
      var next = x > 0.7 ? cur + 1 : (x < 0.3 ? cur - 1 : cur);
      if (next !== cur && next >= 0 && next < n) goLeaf(next);
    });
    card.appendChild(pages[cur]);
    // Eerste blad: laat zien dat je verder kunt bladeren
    if (cur === 0 && n > 1) {
      var hint = el("button", "leafhint", L(m(
        "Tik rechts op de kaart om verder te bladeren. Links tikken gaat een blad terug.",
        "Tap the right side of the card to go to the next page. Tap the left side to go back.",
        "Tippe rechts auf die Karte, um weiterzublättern. Links tippen blättert zurück.",
        "Touche le côté droit de la carte pour passer à la page suivante. Touche le côté gauche pour revenir en arrière.")) + " →");
      hint.type = "button";
      hint.onclick = function (e) { e.stopPropagation(); goLeaf(1); };
      card.appendChild(hint);
    }
    card.appendChild(el("div", "leafnum", (cur + 1) + " / " + n));
    bk.appendChild(card);
    var dots = el("div", "leafdots");
    pages.forEach(function (_, i) {
      var d = el("button", "leafdot" + (i === cur ? " on" : ""));
      d.type = "button";
      d.setAttribute("aria-label", String(i + 1));
      d.onclick = function () { goLeaf(i); };
      dots.appendChild(d);
    });
    bk.appendChild(dots);
    w.appendChild(bk);

    // Introductie opnieuw (webshop en Alle talen staan bovenaan)
    var ex = el("div", "card");
    ex.appendChild(btn(L(m("Introductie opnieuw bekijken", "Watch the introduction again", "Einführung noch einmal ansehen", "Revoir l'introduction")), "small", function () { introStart(); }));
    w.appendChild(ex);
    // Noodgegevens: het formulier en de overdrachtskaart (alleen op dit toestel bewaard), ingeklapt
    var nd = document.createElement("details"); nd.className = "card nood-details"; nd.id = "noodDetails";
    nd.appendChild(el("summary", "sec-title", NU("formTitel")));
    nd.appendChild(noodFormKaart());
    nd.appendChild(noodOverdrachtKaart());
    w.appendChild(nd);

    // Vaste kaarten onderaan: over de maker, bronnen en licenties, en de versie
    [3, 4].forEach(function (i) {
      var c = el("div", "card");
      c.appendChild(el("div", "sec-title", L(INFO_SECTIONS[i].t)));
      c.appendChild(el("div", "", L(INFO_SECTIONS[i].b)));
      w.appendChild(c);
    });
    var head = el("div", "card");
    head.appendChild(el("div", "sec-title", "SpeechPartner.Spanish"));
    head.appendChild(el("div", "nl", T("Versie") + " " + APP_VERSION + " · " + T("Gemaakt door SpeechPartner™, met Claude")));
    w.appendChild(head);
    return w;
  }

  // ---------- Gesprek: links de ander, rechts jij ----------
  var G_BCP = { nl: "nl-NL", en: "en-GB", de: "de-DE", fr: "fr-FR", es: "es-ES" };
  var G_WH = { nl: "dutch", en: "english", de: "german", fr: "french", es: "spanish" };
  // Korte aanwijzing voor de gesprekspartner, in de taal die die spreekt (de doeltaal van de app)
  var G_PARTNER_TIK = { es: "Toca y habla", de: "Tippen und sprechen", fr: "Touche et parle", en: "Tap and speak", nl: "Tik en spreek" };
  var G_PARTNER_WIE = { es: "Tú", de: "Du", fr: "Toi", en: "You", nl: "Jij" };
  function gDoelCode() { return (typeof DOELC !== "undefined" && DOELC) ? DOELC : "es"; }
  function gMode() { return S.gMode === "oefen" ? "oefen" : "chat"; }
  // Voorlezen in je eigen taal (ingebouwde stem van het toestel)
  function speakEigen(text) {
    if (!text || !("speechSynthesis" in window)) return;
    if (window.PiperTTS) PiperTTS.stop();   // nooit twee stemmen tegelijk
    try {
      var bezig = speechSynthesis.speaking || speechSynthesis.pending;
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = G_BCP[lang] || "nl-NL";
      u.rate = rate;
      var vs = speechSynthesis.getVoices().filter(function (v) { return new RegExp("^" + lang, "i").test(v.lang); });
      if (vs.length) u.voice = vs[0];
      sysSpreek(u, bezig);
    } catch (e) {}
  }
  function speakEigenBtn(text) {
    var b = el("button", "speak", "🔊");
    b.type = "button";
    b.title = T("Luister");
    b.setAttribute("aria-label", T("Luister"));
    b.onclick = function (e) { e.stopPropagation(); speakEigen(text); };
    return b;
  }
  // Wat jij zegt (in je eigen taal) wordt naar de doeltaal vertaald en is jouw beurt rechts
  function samenWarn(bron, r) { var z = zekerheid(bron, r.nzOrig || r.text); return !!z && z.score < ZEKER_GRENS; }
  // Regel onder een vertaling in Gesprek: vergelijken, terugvertaling en de andere mogelijkheid
  function samenRegel(x, bron) {
    var d = el("div", "samen-regel");
    if (x.wacht) d.appendChild(el("div", "nl", L(m("Vertalingen vergelijken…", "Comparing translations…", "Übersetzungen werden verglichen…", "Comparaison des traductions…"))));
    else if (x.onzeker || (x.mist && x.mist.length) || (x.terug && (x.andere || x.auto || (x.vreemd && x.vreemd.length)))) {
      if (x.terug) d.appendChild(samenTerug(x.terug));
      if (x.mist && x.mist.length) d.appendChild(samenMistNoot(x.mist));
      if (x.vreemd && x.vreemd.length) d.appendChild(samenVreemdNoot(x.vreemd));
      else if (x.onzeker) d.appendChild(el("div", "note onzeker", x.terug ? samenLet() : gLetAnder()));
      if (x.andere) d.appendChild(samenAndere(x.andere, bron));
    }
    d.onclick = function (e) { e.stopPropagation(); };
    return d;
  }
  function gIkZegt(raw) {
    raw = String(raw || "").trim();
    if (!raw) return false;
    wkTel(raw, lang);
    // Komt de getypte zin overeen met een snel antwoord bij de laatste beurt? Dan dat antwoord ("Heel goed, en met jou?" = "Muy bien, ¿y tú?")
    var lastP = null;
    for (var li = S.convo.length - 1; li >= 0; li--) { if (!S.convo[li].me) { lastP = S.convo[li]; break; } }
    // Eerst de voorstellen uit het situatieboek, dan het boek zelf, dan de overige voorstellen
    var bijOptie = function (alleenBoek) {
      if (!lastP || !lastP.options) return false;
      for (var oi = 0; oi < lastP.options.length; oi++) {
        var o = lastP.options[oi];
        if (alleenBoek && !o.sit) continue;
        if (o.m && clean(L(o.m)) === clean(raw)) { if (typeof SIT !== "undefined") SIT.zet(o.es, sitDoel()); S.convo.push({ me: true, es: o.es, src: raw }); S.note = ""; speak(o.es); return true; }
      }
      return false;
    };
    if (bijOptie(true)) return true;
    if (typeof SIT !== "undefined" && SIT.zet(raw, lang)) {
      var sv = sitVertaal(raw, lang, sitDoel());
      if (sv) { S.convo.push({ me: true, es: sv.text, src: raw, missing: [] }); S.note = ""; speak(sv.text); return true; }
    }
    if (bijOptie(false)) return true;
    var iv = gIngevuld(raw), r = iv ? { text: iv, whole: true, missing: [] } : gVertaalIk(raw); S.gVul = null; S.gMis = null;
    if (samenKan() && (!r || !r.text || !gVast(r))) {
      var beurt = { me: true, es: r && r.text ? r.text : "…", src: raw, missing: [], wacht: true };
      S.convo.push(beurt); S.note = "";
      var klaar = function () { beurt.wacht = false; render(); scrollGesprekEnd(); };
      metTijd(samenVraag(raw, r && r.text ? r.text : "", !!(r && r.text && samenWarn(raw, r))), r && r.text ? 5000 : 15000).then(function (k) {
        if (S.convo.indexOf(beurt) < 0) return;
        beurt.es = k.tekst; beurt.terug = k.terug; beurt.auto = k.eerst === "model"; beurt.onzeker = k.onzeker; beurt.vreemd = k.vreemd; beurt.mist = k.mist; if (k.staat === "verschil") beurt.andere = k.andere;
        beurt.maak = true; if (beurt.andere && GESPREKHULP.brij(beurt.andere.tekst, gDoelCode())) beurt.andere = null; if (!gTwijfelIk(beurt)) speak(beurt.es); klaar();
      }, function () {
        if (S.convo.indexOf(beurt) < 0) return;
        if (r && r.text) { Object.assign(beurt, gKeurIk(raw, r)); if (!gTwijfelIk(beurt)) speak(beurt.es); }
        else { S.convo.splice(S.convo.indexOf(beurt), 1); gMislukt(raw); }
        klaar();
      });
      return true;
    }
    if (!r || !r.text) { gMislukt(raw); return false; }
    var nb = Object.assign({ me: true, es: r.text, src: raw, missing: r.missing || [] }, gKeurIk(raw, r));
    S.convo.push(nb);
    S.note = "";
    if (!gTwijfelIk(nb)) speak(r.text);
    return true;
  }
  // Een snel antwoord kiezen: het wordt jouw beurt en wordt uitgesproken
  function gZeg(t, o) {
    if (t && t.help) { pickHelp(t, o); return; }
    if (gOpen(o)) return;
    wkTel(o.es, sitDoel());
    if (typeof SIT !== "undefined") SIT.zet(o.es, sitDoel());
    S.convo.push({ me: true, es: o.es, m: o.m });
    if (o.gond) gondGezegd(o.gond);
    S.note = "";
    speak(o.es);
    render();
    scrollGesprekEnd();
  }
  // Vertaling van een beurt in jouw taal
  function gVertaling(t) {
    if (t.me) {
      if (t.src) return t.src;
      if (t.m) return L(t.m);
      var rm = esToLang(t.es);
      return rm && rm.text ? rm.text : "";
    }
    if (t.fixedM) return L(t.fixedM);
    var gm = G_ANDER[lang + "|" + t.es]; if (gm) return gm.tekst;
    return (t.tr && t.tr.sit && t.tr.text) || gVertAnder(t.es).text || "";
  }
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
    var r = translateText(raw), d = gDoelCode(), ez = r && r.learned ? null : GESPREKHULP.vertaalEigen(raw, lang, d) || WKREACT.eigen(raw, lang, d);
    if (ez && !(r && r.text && gVast(r) && !r.bouw)) return { text: ez, whole: true, hulp: true, missing: [] };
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
    var r = esToLang(es), wv = r && r.text && !r.about && !r.unsupported && gVast(r) && !r.bouw ? null : WKREACT.vertaal(es, sitDoel(), lang);
    if (wv) return { text: wv, soort: "vast" };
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
  function gMislukt(raw) { S.gMis = raw; S.note = T("Deze zin kan ik nog niet grammaticaal vertalen. Probeer een eenvoudiger zin."); S.gTekst = raw;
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
    var tekst = L(o.m); S.gVul = { es: o.es, m: tekst }; S.note = ""; S.gMis = null;
    S.gTekst = tekst; S.gOndOpen = false;
    render(); var i = document.getElementById("gIn"); if (i) { i.focus(); var p = tekst.indexOf("…"); try { i.setSelectionRange(p, p + 1); } catch (e) {} if (i.scrollIntoView) i.scrollIntoView({ block: "nearest" }); }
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
  // Bij een reactie uit Per werkwoord: ook het tegenovergestelde (ja of nee) en om herhaling vragen
  function gAanvul(text, d, wk) {
    var begint = function (re) { return wk.some(function (o) { return re.test(o.m.nl); }); }, v = WKREACT.zoek(text, d);
    return GESPREKHULP.algemeen(text, d, v && v.u ? "u" : gondVorm()).filter(function (o) { return !(o.m.nl === "Ja." && begint(/^(Ja|Natuurlijk|Graag)\b/)) && !(o.m.nl === "Nee." && begint(/^Nee\b/)); });
  }
  // Voorstellen voor een antwoord. zeker: de soort zin is herkend; anders antwoorden die altijd kunnen
  function gAntwoorden(text, boek, inGesprek, oud) {
    var d = sitDoel(), z = GESPREKHULP.zeker(text, d), b = boek.filter(function (o) { return !GESPREKHULP.persoonlijk(o.m); }), nr = function (l) { var g = {}; return l.filter(function (o) { var k = norm(o.es); if (g[k]) return false; g[k] = 1; return true; }).slice(0, 4); };
    var A = UI["Antwoord"], lab = function (o) { return { label: A, es: o.es, m: o.m, hulp: true }; };
    var wk = WKREACT.antwoorden(text, d), wl = wk.map(function (o) { return Object.assign(lab(o), { wk: true }); });
    if (inGesprek && b.length) return nr((wk.length ? b.slice(0, 2) : b).concat(wl, z.map(lab)));
    if (wk.length) return nr(wl.concat((z.length ? z : gAanvul(text, d, wk)).map(lab)));
    if (z.length) return nr(z.map(lab));
    if (b.length) return nr(b);
    if (oud.length && !GESPREKHULP.ontkent(text, d)) return nr(oud);
    var kz = keuzeAntwoorden(GESPREKHULP.keuzeKaal(text, d)); if (kz.length && gKeuzeKan(kz[0])) return kz.map(function (x) { return { label: A, es: x, m: null }; });
    return nr(GESPREKHULP.algemeen(text, d, gondVorm()).map(lab));
  }

  function viewGesprek() {
    if (S.gLeer && gMode() !== "oefen") return gLeerView();
    var out = el("div", "gsp");
    // De volledige uitleg staat achter het ?-knopje; hier één regel, alleen zolang het gesprek nog leeg is
    if (gMode() === "oefen") out.appendChild(el("div", "gsp-uitleg", T("Oefenen: je kiest een gesprek en reageert zoals je dat in het echt zou doen. Kies de reactie die het gesprek vooruit helpt.")));
    else if (!S.convo.length) out.appendChild(el("div", "gsp-uitleg", L(m("Tik op wie er praat. De app vertaalt en stelt antwoorden voor.", "Tap who is speaking. The app translates and suggests answers.", "Tippe auf die Person, die spricht. Die App übersetzt und schlägt Antworten vor.", "Touche la personne qui parle. L'application traduit et propose des réponses."))));
    out.appendChild(gMode() === "oefen" ? viewOefen() : viewChat());
    return out;
  }

  // ---------- Oefenen: chatgesprekken met een vooraf geschreven gesprekspartner (zie js/oefenen.js) ----------
  // Geen taalmodel: de partner zegt wat er in het gesprek staat. Na elke reactie komt "is aan het typen…" en daarna de tekst.
  function oefStore() { return store.get("oefen", {}); }
  function oefTok() { return S.oefen ? S.oefen.tok : 0; }
  function oefScroll() { setTimeout(function () { var l = document.querySelector(".oef-chat .chat-list"); if (l) l.scrollTop = l.scrollHeight; }, 30); }
  // Start een gesprek: de versie volgt je resultaat (gehaald = dieper). De partner begint.
  function oefStart(id, niv) {
    var tok = oefTok() + 1;
    var vers = niv ? Math.min(Math.max(niv, 1), OEFEN.aantal(id)) : OEFEN.versie(oefStore(), id);
    S.oefen = { scene: id, versie: vers, beurt: 0, shown: [], typing: false, opts: null, goed: 0, totaal: 0, fouten: 0, matigen: 0, klaar: false, afgerond: false, res: null, tok: tok, ik: oefKiesIk() };
    // 5.4: eerst de woorden van dit gesprek verbinden met hun vertaling (één keer per gesprek en niveau; later via 📚)
    var wl = wvLijst(id, vers), gezien = store.get("woordenGezien", {}) || {};
    if (wl && !(gezien[id] && gezien[id][vers])) { oefWoordenOpen(); render(); return; }
    oefPartner(OEFEN.scene(id).versies[vers][0].p, "p", oefOpties);
  }
  function oefWoordenOpen() {
    var st = S.oefen, wl = wvLijst(st.scene, st.versie) || [], idx = wl.map(function (x, i) { return i; });
    st.woorden = { links: OEFEN.schud(idx), rechts: OEFEN.schud(idx), kies: null, paren: [], fout: null, mis: [] };
  }
  // Klaar met de woorden (of overgeslagen): onthouden, en het gesprek begint (of gaat verder als het al bezig was)
  // Een woord uit het verbindspel naar Herhalen: het komt in Mijn zinnen en is vandaag aan de beurt
  function wvNaarHerhalen(w) {
    var es = w[opdDoel()], l = mijnZinnen();
    if (!es || l.some(function (z) { return z.es === es; })) return;
    l.push({ es: es, eigen: L(w), d: vandaagDag(), box: 0, due: vandaagDag(), bron: "woorden" });
    store.set("mijnZinnen", l.slice(-500));
  }
  // Foutloos verbonden: de twee woordstappen bij Opdrachten (uitleg0 en woordinvul) tellen als gedaan
  function wvFoutloos(id, v) {
    var i = OPD_STAPPEN.indexOf("uitleg1");
    if (i > 0) { opdSchrijf(id, v, "woordinvul", 1, 1); opdBewaar(id, i, false, v); }
  }
  function oefWoordenKlaar() {
    var st = S.oefen, g = store.get("woordenGezien", {}) || {}, nw = {};
    Object.keys(g).forEach(function (k) { nw[k] = g[k]; });
    nw[st.scene] = Object.assign({}, nw[st.scene] || {}); nw[st.scene][st.versie] = 1;
    store.set("woordenGezien", nw);
    var begin = !st.shown.length && !st.typing;
    st.woorden = null; render();
    if (begin) oefPartner(OEFEN.scene(st.scene).versies[st.versie][0].p, "p", oefOpties);
  }
  function oefWoordenSpel() {
    var st = S.oefen, ws = st.woorden, wl = wvLijst(st.scene, st.versie) || [], d = opdDoel();
    var k = el("div", "card wv-spel");
    k.appendChild(el("div", "sec-title", "📚 " + L(m("Deze woorden kom je tegen", "You'll come across these words", "Diese Wörter kommen vor", "Tu vas rencontrer ces mots"))));
    k.appendChild(el("div", "note", L(m("Tik een woord en dan de vertaling.", "Tap a word, then its translation.", "Tippe auf ein Wort und dann auf die Übersetzung.", "Touche un mot, puis sa traduction."))));
    var rooster = el("div", "wv-rooster"), kol1 = el("div", "wv-kol"), kol2 = el("div", "wv-kol");
    ws.links.forEach(function (i) {
      var af = ws.paren.indexOf(i) >= 0, b = btn((af ? "✓ " : "") + wl[i][d], "wv-knop" + (af ? " wv-af" : "") + (ws.kies === i ? " wv-kies" : ""), function () {
        if (af) return; ws.kies = i; ws.fout = null; speak(wl[i][d]); render();
      });
      b.setAttribute("data-wv", i); b.disabled = af; kol1.appendChild(b);
    });
    ws.rechts.forEach(function (i) {
      var af = ws.paren.indexOf(i) >= 0, b = btn((af ? "✓ " : "") + L(wl[i]), "wv-knop" + (af ? " wv-af" : "") + (ws.fout === i ? " wv-mis" : ""), function () {
        if (af || ws.kies === null) return;
        if (ws.kies === i) {
          ws.paren.push(i); ws.kies = null; ws.fout = null;
          if (ws.paren.length === wl.length) { mascotte(true); if (!ws.mis.length) wvFoutloos(st.scene, st.versie); }
        } else {
          // 5.5: dit woord ken je nog niet goed: het komt terug bij Herhalen (en staat in Mijn zinnen)
          ws.fout = i;
          if (ws.mis.indexOf(ws.kies) < 0) { ws.mis.push(ws.kies); wvNaarHerhalen(wl[ws.kies]); }
        }
        render();
      });
      b.setAttribute("data-wv", i); b.disabled = af; kol2.appendChild(b);
    });
    rooster.appendChild(kol1); rooster.appendChild(kol2); k.appendChild(rooster);
    var klaar = ws.paren.length === wl.length, begin = !st.shown.length;
    if (ws.mis.length) k.appendChild(el("div", "note wv-herhaal-noot", "🔁 " + L(m("Woorden die je nog niet kende, komen terug bij Vandaag > Herhalen.", "Words you didn't know yet come back in Today > Review.", "Wörter, die du noch nicht kanntest, kommen bei Heute > Wiederholen wieder.", "Les mots que tu ne connaissais pas encore reviennent dans Aujourd'hui > Réviser.")) + " " + ws.mis.map(function (x) { return wl[x][d]; }).join(", ")));
    if (klaar && !ws.mis.length) k.appendChild(el("div", "note wv-foutloos", "✓ " + L(m("Foutloos! De woordstappen bij Opdrachten tellen als gedaan.", "No mistakes! The word steps in Tasks count as done.", "Fehlerfrei! Die Wortschritte bei den Aufgaben zählen als erledigt.", "Sans faute ! Les étapes de mots dans Exercices comptent comme faites."))));
    var rij = el("div", "chips wv-knoppen");
    if (klaar) rij.appendChild(btn((begin ? L(m("Start het gesprek", "Start the conversation", "Gespräch starten", "Commencer la conversation")) : L(m("Terug naar het gesprek", "Back to the conversation", "Zurück zum Gespräch", "Retour à la conversation"))) + " →", "primary small wv-start", oefWoordenKlaar));
    else rij.appendChild(btn(L(m("Ik ken ze al", "I know them already", "Die kenne ich schon", "Je les connais déjà")) + " →", "small wv-over", oefWoordenKlaar));
    k.appendChild(rij);
    // Ken je ze nog niet? Dan leer je ze bij Leren > Opdrachten: met een voorbeeldzin uit dit gesprek en daarna invullen
    var leer = el("div", "wv-leer");
    leer.appendChild(el("div", "note", L(m("Ken je deze woorden nog niet? Leer ze eerst, met een zin uit dit gesprek.", "Don't know these words yet? Learn them first, with a sentence from this conversation.", "Kennst du diese Wörter noch nicht? Lerne sie zuerst, mit einem Satz aus diesem Gespräch.", "Tu ne connais pas encore ces mots ? Apprends-les d'abord, avec une phrase de cette conversation."))));
    leer.appendChild(btn("📘 " + L(m("Leer deze woorden", "Learn these words", "Diese Wörter lernen", "Apprendre ces mots")), "small wv-leer-knop", function () { naarOpdrachtWoorden(st.scene, st.versie); }));
    k.appendChild(leer);
    return k;
  }
  // ---------- Jouw naam in de oefengesprekken ----------
  // Heb je bij Nood je naam ingevuld, dan gebruiken de gesprekken die (voornaam en achternaam). Anders kiest de app per
  // gesprek een willekeurige naam. De naam blijft op het toestel. Ook het uitgespelde e-mailadres (anna punto jansen ...)
  // wordt met jouw naam gemaakt.
  function oefMailDeel(s) { return String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, ""); }
  function oefKiesIk() {
    var G = OEFEN.GEBRUIKER, ngn = String(noodG().naam || "").trim(), naam = (ojNaam() && ngn.split(" ")[0].toLowerCase() !== ojNaam().toLowerCase() ? ojNaam() : ngn).replace(/\s+/g, " ");
    var bezet = OEFEN.SCENES.map(function (s) { return s.partner.naam; });
    function willekeurig(lijst) { var l = lijst.filter(function (n) { return bezet.indexOf(n) < 0; }); return l[Math.floor(Math.random() * l.length)] || lijst[0]; }
    var voor, achter;
    if (naam) {
      var d = naam.split(" ");
      voor = d[0]; achter = d.slice(1).join(" ") || willekeurig(G.achternamen);
    } else { voor = willekeurig(G.voornamen); achter = willekeurig(G.achternamen); }
    return { voor: voor, achter: achter, mailVoor: oefMailDeel(voor) || G.mailVoor, mailAchter: oefMailDeel(achter) || G.mailAchter, eigen: !!naam };
  }
  function oefNaam(t) { return oefNaamIk(S.oefen && S.oefen.ik, t); }
  function oefNaamIk(ik, t) {
    var G = OEFEN.GEBRUIKER;
    if (!ik || t == null) return t;
    var s = String(t);
    function vv(van, naar) { s = s.replace(new RegExp("(?<!\\p{L})" + van + "(?!\\p{L})", "gu"), function () { return naar; }); }
    vv(G.voor + " " + G.achter, ik.voor + " " + ik.achter);
    vv(G.achter, ik.achter); vv(G.voor, ik.voor);
    vv(G.mailVoor, ik.mailVoor); vv(G.mailAchter, ik.mailAchter);
    // Frans: "d'Anna" wordt "de Pieter" als de nieuwe voornaam niet met een klinker of h begint.
    if (!/^[aeiouyhàâäéèêëîïôöûüÿæœ]/i.test(ik.voor)) {
      var esc = ik.voor.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      s = s.replace(new RegExp("(?<!\\p{L})([dD]|[qQ]u)['’](?=" + esc + "(?!\\p{L}))", "gu"), function (m, w) { return w + "e "; });
    }
    return s;
  }
  function oefNaamL(o) { return oefNaam(L(o)); }
  window.OEF_NAAM = { kies: oefKiesIk, naam: oefNaam, L: L, st: function () { return S.oefen; }, zeg: function (t) { oefSpraakVerwerk(t); }, lijkt: function (a, b) { return oefLijkt(a, b); },
    markeer: function (t, id, v) { return Array.prototype.map.call(wvMarkeer(t, wvLijst(id, v)).querySelectorAll(".wv-in"), function (e) { return e.textContent; }); },   // voor de test
    zet: function (v, b) { var st = S.oefen; st.versie = v; st.beurt = b; st.shown = []; st.fouten = 0; st.matigen = 0; st.beurtFout = false; st.klaar = false; oefOpties(); } };
  // Partner "is aan het typen…", daarna verschijnt de tekst. Verlopen timers na een nieuwe start doen niets.
  function oefPartner(tekst, k, dan) {
    var st0 = S.oefen, bt = k === "p" && st0.versie === 2 ? OEFEN.scene(st0.scene).versies[2][st0.beurt] : null;
    if (bt && bt.stuk && bt.p === tekst) { oefLijnen(bt.stuk, 0, "q", dan || function () {}); return; }   // niveau 2: zin voor zin
    var tok = oefTok();
    S.oefen.typing = true; render(); oefScroll();
    setTimeout(function () {
      if (!S.oefen || S.oefen.tok !== tok) return;
      S.oefen.typing = false; S.oefen.shown.push({ p: true, es: tekst });
      render(); oefScroll();
      if (dan) dan();
    }, OEFEN.vertraging(tekst, k));
  }
  function oefLijnen(lijnen, i, k, dan) {
    if (i >= lijnen.length) return dan();
    oefPartner(lijnen[i], k, function () { oefLijnen(lijnen, i + 1, k, dan); });
  }
  function oefOpties() {
    var st = S.oefen, b = OEFEN.scene(st.scene).versies[st.versie][st.beurt];
    st.opts = OEFEN.schud(b.opts).concat(ojOptie(st)); render(); oefScroll();
  }
  function oefKies(opt) {
    var st = S.oefen, sc = OEFEN.scene(st.scene);
    st.opts = null; st.totaal++; if (opt.k === "goed" || opt.ok) st.goed++;
    if (opt.k !== "matig" || opt.ok) mascotte(opt.k === "goed" || !!opt.ok);   // ara: sprongetje of ondersteboven
    st.shown.push({ me: true, es: opt.es, gl: opt.gl, langer: opt.ok ? opdGoed(sc.versies[st.versie][st.beurt]) : null, gehoord: st.gehoord || null }); st.gehoord = null; st.spraakNoot = null;
    if (opt.k === "fout") { st.fouten = (st.fouten || 0) + 1; mijnFout(opt.echt, opt.gl); }
    if (opt.k === "matig" && !opt.ok) st.matigen = (st.matigen || 0) + 1;
    dagPunt();
    // 5.4: op hogere niveaus (vanaf "middel") mag je bij de eerste fout in een beurt eerst zelf zoeken
    var hint = !!(opt.k === "fout" && opt.echt && opt.echt.soort !== "mis" && !st.beurtFout && OEFEN.venster && OEFEN.vraagNog &&
      OEFEN.venster(st.versie, OEFEN.aantal(st.scene))[0] >= 2.9);
    if (opt.k === "fout") st.beurtFout = true;
    var r = OEFEN.reactie(sc, st.versie, st.beurt, opt, st.fouten, st.matigen, hint);
    render(); oefScroll();
    oefLijnen(r.lijnen, 0, opt.k, function () {
      // echte fout: eerst reageert de partner, daarna de foutkaart (in je eigen taal)
      if (r.uitleg) { st.shown.push({ uitleg: r.uitleg, echt: opt.echt || null, hint: !!r.hint, zin: opt.es }); render(); oefScroll(); }
      if (r.verder) { st.beurt++; st.matigen = 0; st.beurtFout = false; oefPartner(sc.versies[st.versie][st.beurt].p, "p", oefOpties); }
      else if (r.opnieuw) oefOpties();   // fout of kort antwoord: nieuwe kans in dezelfde beurt
      else oefEindig(opt.k === "goed" || !!opt.ok);
    });
  }
  // Gesprek klaar: het resultaat wordt op het toestel bewaard en bepaalt de versie van de volgende keer
  function oefEindig(afgerond) {
    var st = S.oefen, res = OEFEN.resultaat(st.goed, st.totaal, afgerond);
    st.klaar = true; st.afgerond = afgerond; st.res = res;
    store.set("oefen", OEFEN.bijwerken(oefStore(), st.scene, res, st.versie));
    render(); oefScroll();
  }
  // Keuzevak: duidelijk anders dan de chatberichten (eigen kopje, kleur en letters A/B/C)
  // 5.5: spreektaal. Bij elk antwoord een 🔊 om het te horen, en je kunt je antwoord ook hardop zeggen:
  // de app kiest dan het antwoord dat het meest lijkt op wat hij hoorde (met de spraakherkenning van de app).
  function oefKeuzes(opts) {
    var st = S.oefen, box = el("div", "oef-keuzes");
    box.setAttribute("role", "group");
    box.appendChild(el("div", "oef-keuzes-kop", "👇 " + T("Kies je antwoord")));
    var zeg = el("div", "chips oef-zeg");
    if (S.listening && st.zegt) zeg.appendChild(btn("⏹ " + L(m("Stop", "Stop", "Stopp", "Arrêter")), "primary small oef-zeg-stop", function () { stopMic(); }));
    else zeg.appendChild(btn("🎤 " + L(m("Zeg je antwoord hardop", "Say your answer out loud", "Sag deine Antwort laut", "Dis ta réponse à voix haute")), "small oef-zeg-knop", function () {
      st.zegt = true; st.spraakNoot = null;
      startMic({ onText: oefSpraakVerwerk });
      render();
    }));
    box.appendChild(zeg);
    if (st.spraakNoot) box.appendChild(el("div", "note oef-spraak-noot", st.spraakNoot));
    opts.forEach(function (opt, i) {
      var rij = el("div", "oef-keuze-rij");
      var b = el("button", "oef-keuze");
      b.type = "button";
      b.appendChild(el("span", "oef-letter", opt.eigen ? "🙋" : "ABC".charAt(i)));
      b.appendChild(el("div", "oef-es", oefNaam(opt.es)));
      b.appendChild(el("div", "oef-gl", oefNaamL(opt.gl)));
      b.addEventListener("click", function () { oefKies(opt); });
      rij.appendChild(b);
      var sp = speakBtn(oefNaam(opt.es)); sp.classList.add("oef-keuze-luister"); rij.appendChild(sp);
      box.appendChild(rij);
    });
    return box;
  }
  // Wat lijkt het meest op wat je zei? Woorden vergelijken zonder hoofdletters, leestekens en accenten.
  function oefWoordenVan(t) { return String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^\p{L}\p{N}' ]+/gu, " ").split(/\s+/).filter(Boolean); }
  function oefLijkt(a, b) {
    var A = oefWoordenVan(a), B = oefWoordenVan(b); if (!A.length || !B.length) return 0;
    var rest = B.slice(), gelijk = 0;
    A.forEach(function (x) { var i = rest.indexOf(x); if (i >= 0) { gelijk++; rest.splice(i, 1); } });
    return 2 * gelijk / (A.length + B.length);
  }
  function oefSpraakVerwerk(t) {
    var st = S.oefen; if (!st || !st.opts) return;
    st.zegt = false;
    var scores = st.opts.map(function (o) { return { o: o, s: oefLijkt(t, oefNaam(o.es)) }; }).sort(function (a, b) { return b.s - a.s; });
    var hoorde = L(m("Ik hoorde", "I heard", "Ich habe gehört", "J'ai entendu")) + ": «" + t + "»";
    if (scores[0].s >= 0.5 && scores[0].s - (scores[1] ? scores[1].s : 0) >= 0.08) {
      st.spraakNoot = null;
      st.gehoord = hoorde;
      oefKies(scores[0].o);
      return;
    }
    st.spraakNoot = hoorde + ". " + L(m("Dat lijkt niet genoeg op een van de antwoorden. Zeg het nog eens, of tik je antwoord aan.", "That isn't close enough to one of the answers. Say it again, or tap your answer.", "Das passt zu keiner Antwort. Sag es noch einmal oder tippe deine Antwort an.", "Ça ne ressemble pas assez à une des réponses. Redis-le ou touche ta réponse."));
    render();
  }
  function oefKlaar(sc) {
    var st = S.oefen, card = el("div", "card oef-klaar");
    card.appendChild(el("h2", "", st.afgerond ? T("Gesprek afgerond") : T("Gesprek afgesloten")));
    card.appendChild(el("div", "", st.goed + " " + T("van") + " " + st.totaal + " " + T("reacties goed.")));
    var maxN = OEFEN.aantal(st.scene);
    if (st.afgerond && st.res && st.res.behaald) card.appendChild(el("div", "gsp-uitleg", st.versie < maxN ? T("Gehaald! De volgende keer oefen je op") + " " + oefNivTekst(st.versie + 1, maxN) + "." : T("Gesprek voltooid! Je hebt het hoogste niveau gehaald.")));
    else if (st.versie > 1) card.appendChild(el("div", "gsp-uitleg", T("Niet gehaald. De volgende keer oefen je op") + " " + oefNivTekst(st.versie - 1, maxN) + "."));
    else if (st.afgerond) card.appendChild(el("div", "gsp-uitleg", T("Bijna! Haal je 75% goed, dan krijg je de volgende keer Verdieping.")));
    if (!st.afgerond) card.appendChild(el("div", "gsp-uitleg", T("Je gesprekspartner heeft het gesprek respectvol afgesloten. Probeer het nog eens en kies een andere reactie.")));
    var gemaakt = [];
    st.shown.forEach(function (x) { if (x.echt && x.echt.soort && gemaakt.indexOf(x.echt.soort) < 0) gemaakt.push(x.echt.soort); });
    if (gemaakt.length && OEFEN.FOUTSOORT) {
      var fk = el("div", "oef-fouten-eind");
      fk.appendChild(el("div", "", L(m("Fouten in dit gesprek:", "Mistakes in this conversation:", "Fehler in diesem Gespräch:", "Erreurs dans cette conversation :")) + " " + gemaakt.map(function (k) { return L(OEFEN.FOUTSOORT[k]); }).join(", ") + "."));
      var eerste = null; st.shown.forEach(function (x) { if (!eerste && x.echt) eerste = x.echt; });
      fk.appendChild(btn("📘 " + L(m("Oefen deze fouten bij Leren", "Practise these mistakes in Learn", "Übe diese Fehler unter Lernen", "Entraîne-toi sur ces erreurs dans Apprendre")), "small oef-naar-opd", function () { naarOpdrachtFout(sc.id, eerste); }));
      card.appendChild(fk);
    }
    if (EX && EX.nieuw[sc.id] && st.afgerond && st.res && st.res.behaald && !exKlaar("nieuw", sc.id)) card.appendChild(btn(nieuwNaam() + " →", "small oef-nieuw", function () { exOpen("nieuw", sc.id); }));
    if (EX && st.afgerond && st.res && st.res.behaald && !exKlaar("wending", sc.id)) card.appendChild(btn(wendNaam() + " →", "small oef-wending", function () { exOpen("wending", sc.id); }));
    var row = el("div", "chips");
    row.appendChild(btn(T("Opnieuw"), "small", function () { oefStart(sc.id); }));
    row.appendChild(btn(T("Volgend gesprek"), "primary small", function () { oefStart(OEFEN.volgendeScene(sc.id).id); }));
    row.appendChild(btn(T("Terug naar de lijst"), "small", function () { S.oefen = null; render(); }));
    card.appendChild(row);
    return card;
  }
  // 5.5: de woorden van dit gesprek staan gemarkeerd in wat de ander zegt. Een tik toont de vertaling eronder.
  function wvMarkeer(tekst, wl) {
    var d = el("div", "chat-es");
    if (!wl || !wl.length) { d.textContent = tekst; return d; }
    var plekken = [];
    wl.forEach(function (w) {
      var vormen = wvVormen(w).slice().sort(function (a, b) { return b.length - a.length; }), hit = null;
      for (var j = 0; j < vormen.length && !hit; j++) hit = new RegExp("(?<!\\p{L})" + wvEsc(vormen[j]) + "(?!\\p{L})", "iu").exec(tekst);
      // alleen de woordvormen zelf, niet op de stam: anders zou "tardar" (duren) ook "Buenas tardes" markeren
      if (hit && !plekken.some(function (p2) { return hit.index < p2.i + p2.n && p2.i < hit.index + hit[0].length; })) plekken.push({ i: hit.index, n: hit[0].length, w: w });
    });
    plekken.sort(function (a, b) { return a.i - b.i; });
    var pos = 0;
    plekken.forEach(function (p2) {
      d.appendChild(document.createTextNode(tekst.slice(pos, p2.i)));
      var s2 = el("span", "wv-in", tekst.substr(p2.i, p2.n)), gl = el("span", "wv-gloss", " (" + L(p2.w) + ")");
      s2.setAttribute("role", "button"); s2.tabIndex = 0; s2.title = L(p2.w); gl.hidden = true;
      function wissel(e) { if (e) e.stopPropagation(); gl.hidden = !gl.hidden; s2.setAttribute("aria-expanded", gl.hidden ? "false" : "true"); }
      s2.addEventListener("click", wissel);
      s2.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); wissel(); } });
      d.appendChild(s2); d.appendChild(gl);
      pos = p2.i + p2.n;
    });
    d.appendChild(document.createTextNode(tekst.slice(pos)));
    return d;
  }
  function oefChat() {
    var st = S.oefen, sc = OEFEN.scene(st.scene);
    var w = el("div", "chat oef-chat");
    var top = el("div", "chips chat-top");
    top.appendChild(btn(T("Terug naar de lijst"), "small", function () { S.oefen = null; render(); }));
    w.appendChild(top);
    if (st.woorden) { w.appendChild(el("div", "oef-kop", sc.partner.naam + " · " + L(sc.naam))); w.appendChild(el("div", "oef-niv", oefNivTekst(st.versie, OEFEN.aantal(st.scene)))); w.appendChild(oefWoordenSpel()); return w; }
    if (wvLijst(st.scene, st.versie)) top.appendChild(btn("📚 " + L(m("Woorden", "Words", "Wörter", "Mots")), "small oef-woorden-knop", function () { oefWoordenOpen(); render(); window.scrollTo(0, 0); }));
    w.appendChild(el("div", "oef-kop", sc.partner.naam + " · " + L(sc.naam)));
    w.appendChild(el("div", "oef-niv", oefNivTekst(st.versie, OEFEN.aantal(st.scene))));
    if (OEFEN.venster) w.appendChild(el("div", "oef-niv oef-graad", oefGraadBereik(st.versie, OEFEN.aantal(st.scene))));
    var list = el("div", "chat-list");
    st.shown.forEach(function (x) {
      if (x.uitleg) { list.appendChild(oefFoutKaart(x, sc)); return; }
      var b = el("div", "chat-b " + (x.me ? "me" : "partner"));
      var line = el("div", "chat-line");
      if (x.p && nivKeuze() === 3 && !x.lees && !st.klaar && st.shown.slice(st.shown.indexOf(x)).every(function (y) { return !y.me; })) {
        line.appendChild(el("div", "chat-es oef-luister", "👂 " + L(m("Luister eerst", "Listen first", "Hör zuerst zu", "Écoute d'abord"))));
        line.appendChild(speakBtn(oefNaam(x.es))); b.appendChild(line);
        b.appendChild(btn(L(m("Toon tekst", "Show text", "Text zeigen", "Afficher le texte")), "small oef-lees", function () { x.lees = true; render(); }));
        list.appendChild(b); return;
      }
      line.appendChild(x.me ? el("div", "chat-es", oefNaam(x.es)) : wvMarkeer(oefNaam(x.es), wvLijst(st.scene, st.versie)));
      line.appendChild(speakBtn(oefNaam(x.es)));
      b.appendChild(line);
      if (x.me && x.gl) b.appendChild(el("div", "chat-tr", oefNaamL(x.gl)));
      if (x.me && x.langer) {
        var lg = el("div", "chat-tr oef-langer", "👍 " + L(m("Kort mag hier. Langer kan ook:", "Short is fine here. A longer answer:", "Kurz ist hier in Ordnung. Länger geht auch:", "Court, ça va ici. Plus long :")) + " " + oefNaam(x.langer.es));
        b.appendChild(lg);
      }
      if (x.me && x.gehoord) b.appendChild(el("div", "chat-tr oef-gehoord", "🎤 " + x.gehoord));
      var vtr = x.me ? x.gl : OEFEN.vertaling(x.es);
      if (vtr) vlagOp(b, [[oefNaam(x.es), oefNaamL(vtr)]], "oefenen");
      // Vertaling van de partner: op Basis altijd zichtbaar, op Verdieping na een tik
      var vt = x.p ? OEFEN.vertaling(x.es) : null;
      if (vt && (st.versie === 1 || x.open || nivKeuze() === 0)) b.appendChild(el("div", "chat-tr", oefNaamL(vt)));
      else if (vt) b.appendChild(btn(T("Toon vertaling"), "small oef-vt", function () { x.open = true; render(); }));
      list.appendChild(b);
    });
    if (st.typing) list.appendChild(el("div", "chat-b partner oef-typ", sc.partner.naam + " " + T("is aan het typen…")));
    w.appendChild(list);
    if (st.opts && !st.klaar) w.appendChild(oefKeuzes(st.opts));
    if (st.klaar) w.appendChild(oefKlaar(sc));
    return w;
  }
  // "Niveau 1 van 2 · Basis"
  function oefNivTekst(n, max) {
    var nv = OEFEN.NIVEAUS[n - 1];
    return T("Niveau") + " " + n + " " + T("van") + " " + max + " · " + L(nv.naam);
  }
  // Moeilijkheid van een fout (1-5) als tekst: "moeilijkheid 2 van 5 (makkelijk)"
  function foutGraadTekst(g) {
    g = Math.min(Math.max(Math.round(g || 1), 1), 5);
    return L(m("moeilijkheid", "difficulty", "Schwierigkeit", "difficulté")) + " " + g + "/5 (" + L(OEFEN.GRADEN[g - 1]) + ")";
  }
  function foutKop(e) { return L(OEFEN.FOUTSOORT[e.soort] || OEFEN.FOUTSOORT.mis) + " · " + foutGraadTekst(e.graad); }
  // Welke fouten je op dit niveau tegenkomt: "Fouten op dit niveau: van opvallend tot makkelijk"
  function oefGraadBereik(v, max) {
    var r = OEFEN.venster(v, max), a = Math.min(Math.max(Math.round(r[0]), 1), 5), b = Math.min(Math.max(Math.round(r[1]), 1), 5);
    var na = L(OEFEN.GRADEN[a - 1]), nb = L(OEFEN.GRADEN[b - 1]);
    return a === b ? L(m("Fouten op dit niveau: {a}", "Mistakes at this level: {a}", "Fehler auf dieser Stufe: {a}", "Erreurs à ce niveau : {a}")).replace("{a}", na)
      : L(m("Fouten op dit niveau: van {a} tot {b}", "Mistakes at this level: from {a} to {b}", "Fehler auf dieser Stufe: von {a} bis {b}", "Erreurs à ce niveau : entre {a} et {b}")).replace("{a}", na).replace("{b}", nb);
  }
  // 5.4: foutkaart bij een foute reactie in het gesprek. Vaste opbouw: ✗ jouw zin (het verschil gemarkeerd),
  // ✓ de goede zin met 🔊, 💡 de regel in één zin (meer uitleg op een tik), en de knoppen 📘 Oefen dit en 📖 Regel.
  // Hint (hogere niveaus, eerste fout in een beurt): alleen jouw zin met het verschil en een tip, je zoekt zelf.
  function oefVerschil(a, b) {
    var A = String(a).split(/(\s+)/), B = String(b).split(/(\s+)/), p = 0, q = 0;
    while (p < A.length && p < B.length && A[p] === B[p]) p++;
    while (q < A.length - p && q < B.length - p && A[A.length - 1 - q] === B[B.length - 1 - q]) q++;
    function drie(X) { return [X.slice(0, p).join(""), X.slice(p, X.length - q).join(""), X.slice(X.length - q).join("")]; }
    return { a: drie(A), b: drie(B) };
  }
  function oefZinMet(delen, cls) {
    var d = el("span", "oef-kaart-zin");
    d.appendChild(document.createTextNode(oefNaam(delen[0])));
    if (delen[1]) d.appendChild(el("mark", cls, oefNaam(delen[1])));
    d.appendChild(document.createTextNode(oefNaam(delen[2])));
    return d;
  }
  function oefGraadStip(g) {
    g = Math.min(Math.max(Math.round(g || 1), 1), 5);
    var s = el("span", "oef-stippen", "●●●●●".slice(0, g) + "○○○○○".slice(0, 5 - g));
    s.setAttribute("aria-label", foutGraadTekst(g)); s.title = foutGraadTekst(g);
    return s;
  }
  function oefFoutKaart(x, sc) {
    var e = x.echt, k = el("div", "note oef-uitleg oef-kaart" + (x.hint ? " oef-hint" : ""));
    var kop = el("div", "oef-fout-kop", "✗ " + L((e && OEFEN.FOUTSOORT && OEFEN.FOUTSOORT[e.soort]) || (OEFEN.FOUTSOORT && OEFEN.FOUTSOORT.mis) || x.uitleg));
    if (e && e.soort !== "mis") { kop.appendChild(document.createTextNode(" ")); kop.appendChild(oefGraadStip(e.graad)); }
    k.appendChild(kop);
    if (!e || e.soort === "mis" || !e.goed) {
      k.appendChild(el("div", "", L(x.uitleg)));
    } else {
      var v = oefVerschil(x.zin || e.goed, e.goed), r1 = el("div", "oef-kaart-r oef-kaart-fout");
      r1.appendChild(el("span", "oef-kaart-teken", "✗")); r1.appendChild(oefZinMet(v.a, "oef-weg"));
      k.appendChild(r1);
      if (x.hint) {
        var tip = OEFEN.FOUT_TIP && OEFEN.FOUT_TIP[e.soort];
        k.appendChild(el("div", "oef-kaart-r oef-kaart-tip", "💡 " + (tip ? L(tip) + " " : "") + L(m("Kies nog eens.", "Choose again.", "Wähle noch einmal.", "Choisis encore une fois."))));
      } else {
        var r2 = el("div", "oef-kaart-r oef-kaart-goed");
        r2.appendChild(el("span", "oef-kaart-teken", "✓")); r2.appendChild(oefZinMet(v.b, "oef-erbij")); r2.appendChild(speakBtn(oefNaam(e.goed)));
        k.appendChild(r2);
        var rg = OEFEN.foutRegel && OEFEN.foutRegel(e);
        if (rg) {
          var tekst = L(rg), delen = tekst.split(/(?<=[.!?…])\s+(?=[A-ZÀ-ÝÄÖÜ¿¡])/), eerst = delen[0], rest = delen.slice(1).join(" ");
          var r3 = el("div", "oef-kaart-r oef-kaart-regel", "💡 " + eerst);
          k.appendChild(r3);
          if (rest) {
            if (x.meer) k.appendChild(el("div", "oef-kaart-meer", rest));
            var mb = btn(x.meer ? L(m("Minder uitleg ▴", "Less ▴", "Weniger ▴", "Moins ▴")) : L(m("Meer uitleg ▾", "More ▾", "Mehr dazu ▾", "Plus d'explications ▾")), "small oef-meer", function () { x.meer = !x.meer; render(); });
            mb.setAttribute("aria-expanded", x.meer ? "true" : "false");
            k.appendChild(mb);
          }
        }
      }
    }
    var knoppen = el("div", "chips oef-kaart-knoppen");
    if (e && OEFEN.fouten) knoppen.appendChild(btn("📘 " + L(m("Oefen dit", "Practise this", "Übe das", "Entraîne-toi")), "small oef-naar-opd", function () { naarOpdrachtFout(sc.id, e); }));
    var ri = !x.hint && OEFEN.regelLink ? OEFEN.regelLink(e) : null;
    if (ri != null && RULES[ri]) knoppen.appendChild(btn("📖 " + L(m("Regel", "Rule", "Regel", "Règle")), "small oef-naar-regel", function () { naarRegel(ri); }));
    if (knoppen.childNodes.length) k.appendChild(knoppen);
    if (e && e.goed) k.appendChild(meldLes("oefenen-fout", oefNaam(x.zin || "") + " → " + oefNaam(e.goed), meldWaar() + " · " + (e.regel || e.soort)));
    return k;
  }
  // Van een fout in Oefenen naar de regel (tabblad Regels), die regel in beeld en even oplichtend. Het gesprek blijft staan.
  function naarRegel(i) {
    S.regelFocus = i;
    go("regels");
    setTimeout(function () {
      var c = document.getElementById("regel-" + i);
      if (c) { c.scrollIntoView({ block: "start" }); c.classList.add("regel-licht"); setTimeout(function () { c.classList.remove("regel-licht"); }, 1800); }
    }, 450);
  }
  // Van een fout in Oefenen naar de uitleg van de fouten bij Leren > Opdrachten (die fout bovenaan). Het gesprek blijft staan.
  function naarOpdrachtFout(id, e) {
    S.lMode = "opdrachten";
    opdStart(id, OPD_STAPPEN.indexOf("fouten"), S.oefen && S.oefen.scene === id ? S.oefen.versie : null);
    if (S.opd) { S.opd.focus = e ? e.regel || e.soort : null; S.opd.vanOefen = true; }
    go("leren");
  }
  // 5.5: van de woorden vóór een gesprek naar de opdracht "Nieuwe woorden in dit gesprek", op hetzelfde niveau.
  // Met "← Terug naar het gesprek" kom je weer bij de woorden; het gesprek is dan nog niet begonnen.
  function naarOpdrachtWoorden(id, niv) {
    S.lMode = "opdrachten";
    opdStart(id, OPD_STAPPEN.indexOf("uitleg0"), niv);
    if (S.opd) { S.opd.vanOefen = true; S.opd.focus = null; }
    go("leren");
    window.scrollTo(0, 0);
  }
  // Van de opdrachten naar een oefengesprek over hetzelfde onderwerp (op het niveau van de opdrachten)
  function naarOefenen(id) {
    S.gMode = "oefen";
    oefStart(id, S.opd && S.opd.scene === id ? S.opd.niv : null);
    go("gesprek");
  }
  // Eén gesprek resetten, met een tweede tik ter bevestiging
  function oefResetKnop(id) {
    var zeker = S.oefReset === id;
    var b = btn(zeker ? T("Zeker? Tik om te resetten") : "↺ " + T("Reset"), "small oef-reset" + (zeker ? " zeker" : ""), function () {
      if (S.oefReset === id) { store.set("oefen", OEFEN.reset(oefStore(), id)); S.oefReset = null; }
      else S.oefReset = id;
      render();
    });
    b.setAttribute("aria-label", T("Reset") + ": " + L(OEFEN.scene(id).naam));
    return b;
  }
  // De lijst met gesprekken, als een chatoverzicht: naam, onderwerp, niveau en een resetknop
  function viewOefen() {
    if (S.oefen && S.oefen.scene) return oefChat();
    var w = el("div", "oef-lijst");
    var opsl = oefStore();
    w.appendChild(el("div", "note", T("Kies een gesprek. Je gesprekspartner stuurt de eerste zin; jij kiest hoe je reageert.")));
    w.appendChild(el("div", "gsp-uitleg", L(m("Je voortgang per gesprek zie je bij Leren > Mijn voortgang.", "See your progress per conversation under Learn > My progress.", "Deinen Fortschritt pro Gespräch siehst du unter Lernen > Mein Fortschritt.", "Tu vois ta progression par conversation dans Apprendre > Mes progrès."))));
    OEFEN.SCENES.forEach(function (sc) {
      var st = OEFEN.stand(opsl, sc.id);
      var rij = el("div", "oef-rij" + (st.voltooid ? " voltooid" : ""));
      var open = el("button", "oef-open");
      open.type = "button";
      open.appendChild(el("div", "oef-av", sc.partner.naam.charAt(0)));
      var tx = el("div", "oef-tekst");
      tx.appendChild(el("div", "oef-naam", sc.partner.naam + " · " + L(sc.naam)));
      tx.appendChild(el("div", "oef-niv", oefNivTekst(st.niveau, st.max) + (st.voltooid ? " · " + T("Voltooid") + " ✓" : "")));
      if (!st.keer) tx.appendChild(el("div", "oef-stat", T("Nieuw")));
      open.appendChild(tx);
      open.addEventListener("click", function () { S.oefReset = null; oefStart(sc.id); });
      rij.appendChild(open);
      if (st.keer) rij.appendChild(oefResetKnop(sc.id));
      w.appendChild(rij);
    });
    return w;
  }

  // ---------- Leren > Opdrachten: uitleg en opdrachten per gespreksonderwerp, van makkelijk naar moeilijk ----------
  // Gemaakt uit de gesprekken van Gesprek > Oefenen (dezelfde zinnen en dezelfde, met de hand geschreven vertalingen).
  // Per onderwerp 11 stappen: 3 keer uitleg en 8 opdrachten. Na elke stap kies je zelf: begrepen (verder) of nog eens
  // (een ander voorbeeld). De fouten lopen op zoals in Gesprek > Oefenen: eerst opvallende fouten, dan verstopte.
  // Opslag "opdr": { sceneId: { stap: verste stap (0..13), klaar: true/false, v: 3 } }.
  // 5.4: twee nieuwe eerste stappen: de nieuwe woorden van het gesprek (uitleg0) en woorden invullen (woordinvul)
  var OPD_STAPPEN = ["uitleg0", "woordinvul", "uitleg1", "betekenis", "antwoord1", "uitleg2", "antwoord2", "fouten", "foutzoek1", "antwoord3", "foutzoek2", "verbeter", "volgorde", "zelf"];
  var OPD_V2 = ["uitleg1", "betekenis", "antwoord1", "uitleg2", "antwoord2", "fouten", "foutzoek1", "antwoord3", "foutzoek2", "verbeter", "volgorde"];
  // De stappen van vóór 5.3 (7 stappen): bewaarde voortgang wordt omgezet; wie verder was, begint bij de nieuwe foutstappen
  var OPD_OUD = ["uitleg1", "betekenis", "antwoord1", "uitleg2", "antwoord2", "antwoord3", "volgorde"];
  var OPD_VORM = { es: ["usted", "tú"], de: ["Sie", "du"], fr: ["vous", "tu"], nl: ["u", "je / jij"], en: [null, null] };
  function opdStore() {
    var o = store.get("opdr", {});
    if (!o || typeof o !== "object") return {};
    var nw = {}, om = false;
    Object.keys(o).forEach(function (k) {
      var r = o[k] || {};
      if (r.v === 3) { nw[k] = r; return; }
      om = true;
      // 5.4 (v3): de stappen van 5.3 (v2) schuiven twee plaatsen op; nog oudere voortgang (7 stappen) eerst naar v2
      if (r.v !== 2) { var st0 = r.stap || 0, i0 = st0 >= OPD_OUD.length ? OPD_V2.length : OPD_V2.indexOf(OPD_OUD[st0]); r = { stap: r.klaar ? OPD_V2.length : Math.min(i0, OPD_V2.indexOf("fouten")), klaar: !!r.klaar }; }
      var st = r.stap || 0, i = st >= OPD_V2.length ? OPD_STAPPEN.length : OPD_STAPPEN.indexOf(OPD_V2[st]);
      nw[k] = { stap: r.klaar ? OPD_STAPPEN.length : i, klaar: !!r.klaar, v: 3 };
    });
    if (om) store.set("opdr", nw);
    return nw;
  }
  // Voortgang op één niveau (niveau 1 = het oude record, hogere niveaus onder n)
  function opdVan(id, v) { var r = opdStore()[id] || {}; return (v > 1 ? (r.n && r.n[v]) : r) || {}; }
  function opdNiv() { return (S.opd && S.opd.niv) || 1; }
  function opdDoel() { var isEs = (typeof IS_ES !== "undefined") ? IS_ES : true; return isEs ? "es" : DOELC; }
  function opdNaam(t) { return oefNaamIk(S.opd && S.opd.ik, t); }
  function opdNaamL(o) { return opdNaam(L(o)); }
  // Elke soort opdracht schuift op, zodat je binnen een onderwerp niet steeds dezelfde beurt krijgt
  var OPD_PLUS = { betekenis: 1, antwoord1: 0, antwoord2: 1, antwoord3: 2, uitleg2: 3, verbeter: 1 };
  function opdKies(lijst) { return lijst.length ? lijst[(S.opd.o + S.opd.n + (OPD_PLUS[OPD_STAPPEN[S.opd.stap]] || 0)) % lijst.length] : null; }
  function opdBeurten(sc, v) { return (sc.versies[Math.min(Math.max(v, 1), OEFEN.aantal(sc))] || []).filter(function (b) { return b && b.opts && b.opts.length === 3; }); }
  // Beurten waar een kort antwoord echt te kort is (voor de uitleg); zijn die er niet, dan alle beurten
  function opdTeKort(sc, v) { var l = opdBeurten(sc, v), k = l.filter(function (b) { return !b.opts.some(function (o) { return o.ok; }); }); return k.length ? k : l; }
  function opdGoed(b) { for (var i = 0; i < b.opts.length; i++) if (b.opts[i].k === "goed") return b.opts[i]; return b.opts[0]; }
  // Zinnen voor de volgorde-opdracht: goede antwoorden van het niveau zelf, vanaf 3 woorden (anders van een niveau lager)
  function opdVolgordeZinnen(sc, niv) {
    var uit = [];
    for (var v = Math.min(niv || 1, OEFEN.aantal(sc)); v >= 1 && !uit.length; v--) opdBeurten(sc, v).forEach(function (b) {
      var z = opdGoed(b);
      if (String(z.es).trim().split(/\s+/).length >= 3) uit.push({ b: b, z: z });
    });
    return uit;
  }
  // Van een lange zin staat het begin er al: je legt de laatste 8 woorden
  function opdVast(woorden) { return woorden.length > 10 ? woorden.length - 8 : 0; }
  function opdStart(id, stap, niv) {
    var nv = Math.min(niv || lpNiv(id), OEFEN.aantal(id)), st = opdVan(id, nv);
    S.opd = { scene: id, niv: nv, stap: stap != null ? stap : (st.klaar ? 0 : (st.stap || 0) < OPD_STAPPEN.length ? st.stap || 0 : opdEerste(id, nv)), n: 0, o: Math.floor(Math.random() * 97), ik: oefKiesIk() };
    opdNieuw();
  }
  function opdEerste(id, v) { var l = opdStappenLp().filter(function (x) { return !lpKlaar(id, x, v); }); return l.length ? OPD_STAPPEN.indexOf(l[0].van) : 0; }
  function opdNieuw() { var o = S.opd; o.keuze = null; o.opts = null; o.open = false; o.gelegd = []; o.chips = null; o.item = null; o.zelf = null; render(); }
  function opdBewaar(id, stap, klaar, v) {
    var a = opdStore(), nw = {}; Object.keys(a).forEach(function (k) { nw[k] = a[k]; });
    v = v || opdNiv();
    var rec = Object.assign({ stap: 0, klaar: false }, nw[id] || {}, { v: 3 }), oud = v > 1 ? ((rec.n || {})[v] || {}) : rec;
    var r = Object.assign({}, oud, { stap: Math.max(oud.stap || 0, stap), klaar: !!(oud.klaar || klaar) });   // met de resultaten per opdracht (s, o)
    if (v > 1) { rec.n = Object.assign({}, rec.n || {}); rec.n[v] = r; } else { rec.stap = r.stap; rec.klaar = r.klaar; }
    nw[id] = rec;
    store.set("opdr", nw);
  }
  // Begrepen of nog eens: na het lezen van de uitleg of na het beantwoorden van een opdracht
  function opdRegel(cls, tekst, vertaling, luister) {
    var b = el("div", "chat-b " + cls);
    var line = el("div", "chat-line");
    line.appendChild(el("div", "chat-es", tekst));
    if (luister) line.appendChild(speakBtn(tekst));
    b.appendChild(line);
    if (vertaling) b.appendChild(el("div", "chat-tr", vertaling));
    return b;
  }
  function opdPartner(sc, b, metVertaling) {
    var vt = OEFEN.vertaling(b.p);
    var w = opdRegel("partner", opdNaam(b.p), metVertaling && vt ? opdNaamL(vt) : null, true);
    w.insertBefore(el("div", "opd-wie", sc.partner.naam), w.firstChild);
    return w;
  }
  function opdRol(k, opt) { return opt && opt.ok ? L(m("Kort, maar goed", "Short, but fine", "Kurz, aber gut", "Court, mais bien")) : k === "goed" ? T("Goed antwoord") : (k === "matig" ? T("Te kort") : T("Past niet")); }
  function opdWaarom(k, opt) {
    if (k === "fout" && opt && opt.echt && typeof OEFEN.foutUitleg === "function") { var u = OEFEN.foutUitleg(opt.echt); if (u) return L(u); }
    if (opt && opt.ok) return L(m("Op deze vraag is een kort antwoord heel gewoon. Met het langere antwoord oefen je meer.", "A short answer is quite normal for this question. With the longer answer you practise more.", "Auf diese Frage ist eine kurze Antwort ganz normal. Mit der längeren Antwort übst du mehr.", "À cette question, une réponse courte est tout à fait normale. Avec la réponse plus longue, tu t'entraînes davantage."));
    return k === "goed" ? T("Dit antwoord past bij de vraag en houdt het gesprek gaande.")
      : (k === "matig" ? L(m("De ander denkt dat je geen zin hebt om te praten.", "The other person thinks you don't feel like talking.", "Der andere denkt, dass du keine Lust hast zu reden.", "L'autre pense que tu n'as pas envie de parler.")) : T("Dit past niet bij wat de ander zegt."));
  }
  function opdVormTip(sc) {
    var v = OPD_VORM[opdDoel()] || [null, null], vorm = sc.u ? v[0] : v[1];
    return (sc.u ? T("Formeel gesprek: antwoord beleefd, net als de ander.") : T("Informeel gesprek: jullie spreken elkaar vrij aan.")) + (vorm ? " (" + vorm + ")" : "");
  }
  // Opdracht: kies het beste antwoord op wat de ander zegt. vt: "altijd" (vertaling erbij), "tik" (na een tik), "geen"
  function opdAntwoord(sc, niveau, vt, titel) {
    var o = S.opd, b = opdKies(opdBeurten(sc, niveau)), w = el("div");
    if (!b) return w;
    if (!o.opts) o.opts = OEFEN.schud(b.opts);
    w.appendChild(el("div", "note", titel));
    var p = opdPartner(sc, b, vt === "altijd" || (vt === "tik" && o.open) || o.keuze !== null);
    if (vt === "tik" && !o.open && o.keuze === null && OEFEN.vertaling(b.p)) p.appendChild(btn(T("Toon vertaling"), "small oef-vt", function () { o.open = true; render(); }));
    w.appendChild(p);
    var lijst = el("div", "quiz-list");
    o.opts.forEach(function (opt, i) {
      var cls = o.keuze === null ? "" : (opt.k === "goed" ? "primary" : "");
      var knop = btn(opdNaam(opt.es), cls, function () {
        if (o.keuze !== null) return;
        o.keuze = i; mascotte(opt.k === "goed" || !!opt.ok); opdUitslag(opt.k === "goed" || !!opt.ok); if (opt.k === "fout") mijnFout(opt.echt, opt.gl); render();
      });
      if (vt === "altijd" && o.keuze === null) { knop.appendChild(el("div", "opd-tr", opdNaamL(opt.gl))); }
      knop.disabled = o.keuze !== null;
      lijst.appendChild(knop);
    });
    w.appendChild(lijst);
    if (o.keuze !== null) {
      var gek = o.opts[o.keuze], fb = el("div", "card");
      fb.appendChild(el("div", gek.k === "goed" || gek.ok ? "ok" : "bad", gek.k === "goed" ? T("Goed!") : gek.ok ? L(m("Goed! Kort mag hier.", "Good! Short is fine here.", "Gut! Kurz ist hier in Ordnung.", "Bien ! Court, ça va ici.")) : T("Niet helemaal. Kijk naar de uitleg.")));
      o.opts.forEach(function (opt, i) {
        var rij = el("div", "quiz-expl"), kop = el("div", "line-row"), tx = el("div", "txt");
        tx.appendChild(el("div", "es", opdNaam(opt.es)));
        tx.appendChild(el("div", "nl", opdNaamL(opt.gl)));
        tx.appendChild(el("div", "nl", (i === o.keuze ? "👉 " + L(m("Jouw keuze", "Your choice", "Deine Wahl", "Ton choix")) + " · " : "") + opdRol(opt.k, opt) + ": " + opdWaarom(opt.k, opt)));
        kop.appendChild(tx);
        if (opt.k === "goed") kop.appendChild(speakBtn(opdNaam(opt.es)));
        rij.appendChild(kop); fb.appendChild(rij);
      });
      w.appendChild(fb);
      w.appendChild(opdKeuzeKnoppen());
    }
    return w;
  }
  // ---- Fouten (zoals in Oefenen): uitleg, het goede antwoord kiezen, het foute woord aanwijzen ----
  // De echte fouten van dit gesprek op dit niveau (geen "past niet bij de vraag"), van opvallend naar verstopt.
  // Zijn dat er minder dan twee, dan vult de app aan met de makkelijkste fouten van het dichtstbijzijnde niveau.
  // deel: "licht" = de opvallendste helft, "zwaar" = de best verstopte helft
  function opdFouten(sc, deel) {
    var nv = opdNiv(), alle = (OEFEN.fouten ? OEFEN.fouten(sc) : []).filter(function (x) { return x.echt.soort !== "mis"; });
    var l = alle.filter(function (x) { return x.niveau === nv; }), g = function (x) { return x.echt.graad || 1; };
    if (l.length < 2) l = l.concat(alle.filter(function (x) { return x.niveau !== nv; }).sort(function (a, b) { return Math.abs(a.niveau - nv) - Math.abs(b.niveau - nv) || a.niveau - b.niveau || g(a) - g(b); }).slice(0, 2 - l.length));
    l.sort(function (a, b) { return g(a) - g(b); });
    return deel === "licht" ? l.slice(0, Math.ceil(l.length / 2)) : (deel === "zwaar" ? l.slice(Math.floor(l.length / 2)) : l);
  }
  // Knop naar een oefengesprek over hetzelfde onderwerp
  function opdNaarOefenKnop(sc, tekst) {
    var r = el("div", "row opd-naar-oef");
    r.appendChild(btn("🎯 " + (tekst || L(m("Oefen dit in een gesprek (Leren > Oefengesprek)", "Practise this in a conversation (Learn > Practice conversation)", "Übe das in einem Gespräch (Lernen > Übungsgespräch)", "Entraîne-toi dans une conversation (Apprendre > Conversation d'entraînement)"))), "small", function () { naarOefenen(sc.id); }));
    return r;
  }
  function opdNiveauTekst(n) { return L(m("In Oefenen kom je deze fout tegen op niveau {n}.", "In Practise you meet this mistake at level {n}.", "Unter Üben begegnet dir dieser Fehler auf Stufe {n}.", "Dans S'entraîner, tu rencontres cette erreur au niveau {n}.")).replace("{n}", n); }
  // De woorden van de foute zin die anders zijn dan in de goede zin (voor "tik op het foute woord")
  function opdFoutPlek(goed, fout) {
    var a = String(goed).split(/\s+/), b = String(fout).split(/\s+/), i = 0;
    while (i < a.length && i < b.length && a[i] === b[i]) i++;
    var ea = a.length - 1, eb = b.length - 1;
    while (ea >= i && eb >= i && a[ea] === b[eb]) { ea--; eb--; }
    if (eb < i) return [Math.max(0, i - 1), Math.min(b.length - 1, i)];
    return [i, eb];
  }
  // Uitleg: de fouten van dit gesprek, per moeilijkheid één voorbeeld (de fout uit Oefenen bovenaan)
  function opdFoutenUitleg(sc) {
    var o = S.opd, w = el("div"), kaart = el("div", "card");
    kaart.appendChild(el("div", "sec-title", L(m("Fouten in dit gesprek: van opvallend naar verstopt", "Mistakes in this conversation: from obvious to hidden", "Fehler in diesem Gespräch: von auffällig bis versteckt", "Erreurs dans cette conversation : de la plus évidente à la plus cachée"))));
    kaart.appendChild(el("div", "note", L(m("In een oefengesprek zit in elke beurt één antwoord met een fout. Op een hoger niveau zijn die fouten beter verstopt. Zo herken je ze:", "In a practice conversation every turn has one answer with a mistake. At higher levels the mistakes are better hidden. This is how you recognise them:", "Im Übungsgespräch hat jede Runde eine Antwort mit einem Fehler. Auf höheren Stufen sind die Fehler besser versteckt. So erkennst du sie:", "Dans une conversation d'entraînement, chaque tour contient une réponse avec une erreur. Plus le niveau est élevé, mieux elle est cachée. Voici comment les reconnaître :"))));
    var alle = opdFouten(sc), gekozen = [], per = {};
    alle.forEach(function (x) { var g = x.echt.graad || 1; (per[g] = per[g] || []).push(x); });
    if (o.focus) alle.forEach(function (x) { if (!gekozen.length && (x.echt.regel === o.focus || x.echt.soort === o.focus)) gekozen.push(x); });
    [1, 2, 3, 4, 5].forEach(function (g) {
      var l = (per[g] || []).filter(function (x) { return gekozen.every(function (y) { return y.echt.regel !== x.echt.regel; }); });
      if (l.length) gekozen.push(l[(o.o + o.n) % l.length]);
    });
    alle.forEach(function (x) { if (gekozen.length < 3 && gekozen.every(function (y) { return y.echt.regel !== x.echt.regel; })) gekozen.push(x); });
    var vast = o.focus && gekozen.length && (gekozen[0].echt.regel === o.focus || gekozen[0].echt.soort === o.focus) ? [gekozen.shift()] : [];   // de fout uit het gesprek blijft bovenaan
    gekozen = vast.concat(gekozen.sort(function (a, b) { return (a.echt.graad || 1) - (b.echt.graad || 1); }));
    gekozen.forEach(function (x, i) {
      var e = x.echt, blok = el("div", "quiz-expl opd-fout" + (i === 0 && o.focus && (e.regel === o.focus || e.soort === o.focus) ? " opd-focus" : ""));
      if (i === 0 && o.vanOefen && o.focus && (e.regel === o.focus || e.soort === o.focus)) blok.appendChild(el("div", "opd-focus-kop", L(m("Deze fout maakte je net in Oefenen", "You just made this mistake in Practise", "Diesen Fehler hast du gerade beim Üben gemacht", "Tu viens de faire cette erreur dans S'entraîner"))));
      blok.appendChild(el("div", "oef-fout-kop", foutKop(e)));
      var r1 = el("div", "line-row"), t1 = el("div", "txt");
      t1.appendChild(el("div", "es bad", "✗ " + opdNaam(x.fout.es)));
      r1.appendChild(t1); blok.appendChild(r1);
      var r2 = el("div", "line-row"), t2 = el("div", "txt");
      t2.appendChild(el("div", "es ok", "✓ " + opdNaam(x.goed.es)));
      t2.appendChild(el("div", "nl", opdNaamL(x.goed.gl)));
      r2.appendChild(t2); r2.appendChild(speakBtn(opdNaam(x.goed.es))); blok.appendChild(r2);
      var rg = OEFEN.foutRegel ? OEFEN.foutRegel(e) : null;
      blok.appendChild(el("div", "nl", L(OEFEN.foutUitleg(e)) || (rg ? L(rg) : "")));
      blok.appendChild(el("div", "nl opd-tip", opdNiveauTekst(x.niveau)));
      kaart.appendChild(blok);
    });
    if (!gekozen.length) kaart.appendChild(el("div", "", L(m("In dit gesprek zijn de foute antwoorden antwoorden die niet bij de vraag passen. Lees dus goed wat de ander zegt.", "In this conversation the wrong answers are answers that don't fit the question. So read carefully what the other person says.", "In diesem Gespräch sind die falschen Antworten solche, die nicht zur Frage passen. Lies also genau, was der andere sagt.", "Dans cette conversation, les mauvaises réponses ne correspondent pas à la question. Lis donc bien ce que dit l'autre."))));
    w.appendChild(kaart);
    w.appendChild(opdNaarOefenKnop(sc));
    w.appendChild(opdKeuzeKnoppen());
    return w;
  }
  // Opdracht: één van twee antwoorden heeft een fout; kies het goede. zwaar = moeilijke fouten (graad 3 tot 5), zonder vertaling
  function opdFoutZoek(sc, zwaar) {
    var o = S.opd, w = el("div");
    var pool = opdFouten(sc, zwaar ? "zwaar" : "licht");
    if (!pool.length) { w.appendChild(el("div", "note", L(m("Geen fouten om te zoeken in dit gesprek.", "No mistakes to find in this conversation.", "Keine Fehler zu finden in diesem Gespräch.", "Pas d'erreurs à trouver dans cette conversation.")))); w.appendChild(opdKeuzeKnoppen()); return w; }
    if (!o.item) o.item = opdKies(pool);
    var x = o.item;
    if (!o.opts) o.opts = OEFEN.schud([{ t: x.goed.es, k: "goed" }, { t: x.fout.es, k: "fout" }]);
    w.appendChild(el("div", "note", zwaar && (x.echt.graad || 1) >= 3 ? L(m("Nu moeilijker: de fout is goed verstopt. Welk antwoord is helemaal goed?", "Harder now: the mistake is well hidden. Which answer is completely correct?", "Jetzt schwieriger: Der Fehler ist gut versteckt. Welche Antwort ist ganz richtig?", "Plus difficile : l'erreur est bien cachée. Quelle réponse est tout à fait correcte ?"))
      : L(m("Eén van deze antwoorden heeft een fout. Welk antwoord is goed?", "One of these answers has a mistake. Which answer is correct?", "Eine dieser Antworten hat einen Fehler. Welche Antwort ist richtig?", "Une de ces réponses contient une erreur. Laquelle est correcte ?"))));
    w.appendChild(opdPartner(sc, { p: x.p }, !zwaar));
    w.appendChild(el("div", "nl opd-betekenis", T("Betekenis:") + " " + opdNaamL(x.goed.gl)));
    var lijst = el("div", "quiz-list");
    o.opts.forEach(function (opt, i) {
      var knop = btn(opdNaam(opt.t), o.keuze === null ? "" : (opt.k === "goed" ? "primary" : ""), function () {
        if (o.keuze !== null) return; o.keuze = i; mascotte(opt.k === "goed"); opdUitslag(opt.k === "goed"); if (opt.k === "fout") mijnFout(x.echt, x.goed.gl); render();
      });
      knop.disabled = o.keuze !== null;
      lijst.appendChild(knop);
    });
    w.appendChild(lijst);
    if (o.keuze !== null) {
      var ok = o.opts[o.keuze].k === "goed", fb = el("div", "card");
      fb.appendChild(el("div", ok ? "ok" : "bad", ok ? T("Goed!") : T("Niet helemaal. Kijk naar de uitleg.")));
      fb.appendChild(el("div", "oef-fout-kop", foutKop(x.echt)));
      fb.appendChild(el("div", "es bad", "✗ " + opdNaam(x.fout.es)));
      var r = el("div", "line-row"), t = el("div", "txt");
      t.appendChild(el("div", "es ok", "✓ " + opdNaam(x.goed.es))); r.appendChild(t); r.appendChild(speakBtn(opdNaam(x.goed.es))); fb.appendChild(r);
      fb.appendChild(el("div", "nl", L(OEFEN.foutUitleg(x.echt))));
      fb.appendChild(el("div", "nl opd-tip", opdNiveauTekst(x.niveau)));
      w.appendChild(fb);
      w.appendChild(opdNaarOefenKnop(sc));
      w.appendChild(opdKeuzeKnoppen());
    }
    return w;
  }
  // Opdracht: tik op het woord met de fout (moeilijke fouten)
  function opdVerbeter(sc) {
    var o = S.opd, w = el("div");
    var pool = opdFouten(sc, "zwaar");
    if (!pool.length) { w.appendChild(el("div", "note", L(m("Geen fouten om te zoeken in dit gesprek.", "No mistakes to find in this conversation.", "Keine Fehler zu finden in diesem Gespräch.", "Pas d'erreurs à trouver dans cette conversation.")))); w.appendChild(opdKeuzeKnoppen()); return w; }
    if (!o.item) o.item = opdKies(pool);
    var x = o.item, zin = opdNaam(x.fout.es), woorden = zin.split(/\s+/), plek = opdFoutPlek(opdNaam(x.goed.es), zin);
    w.appendChild(el("div", "note", L(m("In dit antwoord zit één fout. Tik op het woord dat fout is.", "This answer has one mistake. Tap the word that is wrong.", "In dieser Antwort steckt ein Fehler. Tippe auf das falsche Wort.", "Cette réponse contient une erreur. Touche le mot qui est faux."))));
    w.appendChild(opdPartner(sc, { p: x.p }, false));
    var kaart = el("div", "chat-b me opd-lees");
    kaart.appendChild(el("div", "opd-wie", L(m("Jouw antwoord", "Your answer", "Deine Antwort", "Ta réponse"))));
    var regel = el("div", "chat-es opd-verbeter");
    woorden.forEach(function (wd, i) {
      var fout = i >= plek[0] && i <= plek[1];
      var b = el("button", "opd-w" + (o.keuze === null ? "" : (fout ? " opd-woord-fout" : (i === o.keuze ? " opd-woord-mis" : ""))), wd);
      b.type = "button";
      b.onclick = function () {
        if (o.keuze !== null) return; o.keuze = i; mascotte(fout); opdUitslag(fout); render();
      };
      b.disabled = o.keuze !== null;
      if (i) regel.appendChild(document.createTextNode(" "));
      regel.appendChild(b);
    });
    kaart.appendChild(regel);
    kaart.appendChild(el("div", "chat-tr opd-bedoelt", L(m("Je bedoelt:", "You mean:", "Du meinst:", "Tu veux dire :")) + " " + opdNaamL(x.goed.gl)));
    w.appendChild(kaart);
    if (o.keuze !== null) {
      var ok = o.keuze >= plek[0] && o.keuze <= plek[1], fb = el("div", "card");
      fb.appendChild(el("div", ok ? "ok" : "bad", ok ? T("Goed!") : T("Niet helemaal. Kijk naar de uitleg.")));
      fb.appendChild(el("div", "oef-fout-kop", foutKop(x.echt)));
      var r = el("div", "line-row"), t = el("div", "txt");
      t.appendChild(el("div", "nl", T("Het goede antwoord:")));
      t.appendChild(el("div", "es ok", opdNaam(x.goed.es))); r.appendChild(t); r.appendChild(speakBtn(opdNaam(x.goed.es))); fb.appendChild(r);
      fb.appendChild(el("div", "nl", L(OEFEN.foutUitleg(x.echt))));
      fb.appendChild(el("div", "nl opd-tip", opdNiveauTekst(x.niveau)));
      w.appendChild(fb);
      w.appendChild(opdNaarOefenKnop(sc));
      w.appendChild(opdKeuzeKnoppen());
    }
    return w;
  }
  // ---------- 5.4: woorden vooraf ----------
  // Per gesprek en niveau vijf woorden die nieuw of lastig zijn (js/woorden-vooraf.js). Je leert ze bij Leren > Opdrachten
  // (stap 1: de woorden met een voorbeeldzin uit het gesprek, stap 2: invullen) en verbindt ze kort vóór een oefengesprek.
  function wvLijst(id, niv) { var W = typeof WOORDEN_VOORAF !== "undefined" ? WOORDEN_VOORAF : null, l = W && W[id] && W[id][niv]; return l && l.length ? l : null; }
  function wvNiveaus(sc) { var uit = []; for (var v = 1; v <= OEFEN.aantal(sc); v++) if (wvLijst(sc.id, v)) uit.push(v); return uit; }
  function wvKaal(t) { return String(t).replace(/^(el|la|los|las|un|una|de|het|een|der|die|das|le|les|the|to|a|an|zu)\s+/i, "").replace(/^l['’]/i, "").replace(/\s*\(.*\)$/, "").trim(); }
  function wvVormen(w) { var d = opdDoel(), l = [w[d]].concat(w[d + "~"] || []).filter(Boolean); if (w[d] && wvKaal(w[d]) !== w[d]) l.push(wvKaal(w[d])); return l; }
  function wvEsc(t) { return String(t).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
  // Een voorbeeldzin uit het gesprek op dit niveau (eerst wat de ander zegt, dan jouw goede antwoord), met waar het woord staat
  function wvVoorbeeld(sc, niv, w) {
    var vormen = wvVormen(w).slice().sort(function (a, b) { return b.length - a.length; }), zinnen = [];
    (sc.versies[niv] || []).forEach(function (b) {
      if (b.p) zinnen.push({ t: b.p, gl: OEFEN.vertaling(b.p) });
      if (b.opts) { var g = opdGoed(b); if (g) zinnen.push({ t: g.es, gl: g.gl }); }
    });
    // daarna wat de ander terugzegt en de vragen die het gesprek weer op gang brengen
    (sc.versies[niv] || []).forEach(function (b) {
      if (b.opts) b.opts.forEach(function (op) { if (op.k === "goed") (op.r || []).forEach(function (z) { zinnen.push({ t: z, gl: OEFEN.vertaling(z) }); }); });
      if (b.h) zinnen.push({ t: b.h, gl: OEFEN.vertaling(b.h) });
    });
    function zoek(re) { for (var i = 0; i < zinnen.length; i++) { var m2 = re.exec(zinnen[i].t); if (m2) return { t: zinnen[i].t, gl: zinnen[i].gl, i: m2.index, n: m2[0].length }; } return null; }
    for (var j = 0; j < vormen.length; j++) { var r = zoek(new RegExp("(?<!\\p{L})" + wvEsc(vormen[j]) + "(?!\\p{L})", "iu")); if (r) return r; }
    // anders op de stam (zoals de controle in tests/maak_woorden_vooraf.js)
    for (var k = 0; k < vormen.length; k++) {
      var lang = vormen[k].split(/\s+/).sort(function (a, b) { return b.length - a.length; })[0] || "", stam = lang.length >= 5 ? lang.slice(0, Math.max(4, lang.length - 2)) : "";
      if (stam.length >= 4) { var r2 = zoek(new RegExp("(?<!\\p{L})" + wvEsc(stam) + "\\p{L}*", "iu")); if (r2) return r2; }
    }
    return null;
  }
  // De voorbeeldzin met het woord gemarkeerd (of met een open plek: ___)
  function wvZin(vb, naamFn, gat) {
    var d = el("div", "chat-es"), t = vb.t;
    d.appendChild(document.createTextNode(naamFn(t.slice(0, vb.i))));
    d.appendChild(el("mark", "wv-mark", gat ? (gat === true ? "_____" : gat) : t.substr(vb.i, vb.n)));
    d.appendChild(document.createTextNode(naamFn(t.slice(vb.i + vb.n))));
    return d;
  }
  function wvWoordRij(w, vb) {
    var rij = el("div", "wv-rij"), kop = el("div", "line-row"), tx = el("div", "txt");
    tx.appendChild(el("div", "es wv-woord", w[opdDoel()]));
    tx.appendChild(el("div", "nl", L(w)));
    kop.appendChild(tx); kop.appendChild(speakBtn(w[opdDoel()]));
    rij.appendChild(kop);
    if (vb) {
      var z = el("div", "wv-vb");
      var regel = el("div", "chat-line"); regel.appendChild(wvZin(vb, opdNaam)); regel.appendChild(speakBtn(opdNaam(vb.t)));
      z.appendChild(regel);
      if (vb.gl) z.appendChild(el("div", "chat-tr", opdNaamL(vb.gl)));
      rij.appendChild(z);
    }
    vlagOp(rij, [[w[opdDoel()], L(w)]].concat(vb && vb.gl ? [[opdNaam(vb.t), opdNaamL(vb.gl)]] : []), "woorden");
    return rij;
  }
  function opdStapView(sc) {
    var o = S.opd, soort = OPD_STAPPEN[o.stap], w = el("div"), max = OEFEN.aantal(sc);
    if (soort !== "zelf") o.rt = 1;
    function vraagNr() { if (o.rt < 2) return; var a = o.r && o.r.st === soort ? o.r.n + (o.keuze === null ? 1 : 0) : 1; w.appendChild(el("div", "oef-niv opd-vraagnr", L(m("Vraag", "Question", "Frage", "Question")) + " " + (a > o.rt ? 1 : a) + " " + T("van") + " " + o.rt)); }
    if (soort === "uitleg0") {
      // Nieuwe woorden in dit gesprek, met een voorbeeldzin uit het gesprek op het niveau waarop je bezig bent
      var nv = opdNiv(), wl = wvLijst(sc.id, nv) || [], kw = el("div", "card wv-kaart");
      kw.appendChild(el("div", "sec-title", L(m("Nieuwe woorden in dit gesprek", "New words in this conversation", "Neue Wörter in diesem Gespräch", "Nouveaux mots de cette conversation"))));
      kw.appendChild(el("div", "oef-niv", oefNivTekst(nv, max)));
      kw.appendChild(el("div", "note", L(m("Lees en luister: het woord, wat het betekent en hoe het in het gesprek klinkt.", "Read and listen: the word, what it means and how it sounds in the conversation.", "Lies und hör zu: das Wort, was es bedeutet und wie es im Gespräch klingt.", "Lis et écoute : le mot, ce qu'il veut dire et comment il sonne dans la conversation."))));
      wl.forEach(function (x) { kw.appendChild(wvWoordRij(x, wvVoorbeeld(sc, nv, x))); });
      w.appendChild(kw);
      var kr = el("div", "row opd-knoppen"); kr.appendChild(btn(T("Begrepen, verder →"), "primary", opdVerder)); w.appendChild(kr);   // "Nog eens" zou dezelfde woorden geven
    } else if (soort === "woordinvul") {
      // Vul het woord in: een zin uit het gesprek met een open plek, drie woorden uit dezelfde lijst
      var nv2 = opdNiv(), items = [];
      (wvLijst(sc.id, nv2) || []).forEach(function (x) { var vb = wvVoorbeeld(sc, nv2, x); if (vb) items.push({ w: x, vb: vb, vorm: vb.t.substr(vb.i, vb.n) }); });
      if (!items.length) { w.appendChild(opdKeuzeKnoppen()); return w; }
      o.rt = Math.min(4, items.length); vraagNr();
      var it = items[(o.o + o.n) % items.length];
      if (!o.opts) {
        var ander = items.filter(function (x) { return x.vorm.toLowerCase() !== it.vorm.toLowerCase(); }).map(function (x) { return x.vorm; });
        var gk = (o.o + o.n) % Math.max(ander.length, 1), lijst2 = [{ t: it.vorm, k: "goed" }];
        for (var a2 = 0; a2 < ander.length && lijst2.length < 3; a2++) { var t2 = ander[(gk + a2) % ander.length]; if (!lijst2.some(function (y) { return y.t.toLowerCase() === t2.toLowerCase(); })) lijst2.push({ t: t2, k: "fout" }); }
        o.opts = OEFEN.schud(lijst2); o.item = it;
      }
      it = o.item || it;
      w.appendChild(el("div", "note", L(m("Welk woord past op de open plek?", "Which word fits in the gap?", "Welches Wort passt in die Lücke?", "Quel mot va dans le trou ?"))));
      var zk = el("div", "chat-b partner"); zk.appendChild(wvZin(it.vb, opdNaam, o.keuze === null ? true : it.vorm));
      if (it.vb.gl) zk.appendChild(el("div", "chat-tr", opdNaamL(it.vb.gl)));
      w.appendChild(zk);
      var ql = el("div", "quiz-list");
      o.opts.forEach(function (opt, i) {
        var knop = btn(opt.t, o.keuze === null ? "" : (opt.k === "goed" ? "primary" : ""), function () { if (o.keuze !== null) return; o.keuze = i; mascotte(opt.k === "goed"); opdUitslag(opt.k === "goed"); render(); });
        knop.disabled = o.keuze !== null; ql.appendChild(knop);
      });
      w.appendChild(ql);
      if (o.keuze !== null) {
        var ok2 = o.opts[o.keuze].k === "goed", fb2 = el("div", "card");
        fb2.appendChild(el("div", ok2 ? "ok" : "bad", ok2 ? T("Goed!") : L(m("Niet helemaal. Het goede woord is:", "Not quite. The right word is:", "Nicht ganz. Das richtige Wort ist:", "Pas tout à fait. Le bon mot est :")) + " " + it.vorm));
        fb2.appendChild(wvWoordRij(it.w, it.vb));
        w.appendChild(fb2);
        w.appendChild(opdKeuzeKnoppen());
      }
    } else if (soort === "uitleg1") {
      // Zo begint het gesprek: de eerste beurten met het goede antwoord (nog eens = hoe het verdergaat)
      var bl = opdBeurten(sc, opdNiv()), verderop = o.n % 2 === 1 && bl.length > 3, kaart = el("div", "card");
      kaart.appendChild(el("div", "sec-title", verderop ? L(m("Zo gaat het gesprek verder", "This is how the conversation continues", "So geht das Gespräch weiter", "La conversation continue ainsi")) : T("Zo begint het gesprek")));
      kaart.appendChild(el("div", "note", T("Lees en luister: wat zegt de ander, en wat zeg jij terug?")));
      (verderop ? bl.slice(-2) : bl.slice(0, 3)).forEach(function (b) {
        kaart.appendChild(opdPartner(sc, b, true));
        var g = opdGoed(b);
        kaart.appendChild(opdRegel("me", opdNaam(g.es), opdNaamL(g.gl), true));
      });
      kaart.appendChild(el("div", "nl opd-tip", opdVormTip(sc)));
      w.appendChild(kaart);
      w.appendChild(opdKeuzeKnoppen());
    } else if (soort === "betekenis") {
      // Wat betekent deze zin? Eén goede vertaling en twee vertalingen van zinnen uit andere gesprekken
      var beurten = opdBeurten(sc, opdNiv()).filter(function (b) { return OEFEN.vertaling(b.p); }), b = opdKies(beurten);
      if (!b) { w.appendChild(opdKeuzeKnoppen()); return w; }
      if (!o.opts) {
        var goed = opdNaamL(OEFEN.vertaling(b.p)), andere = [];
        OEFEN.SCENES.forEach(function (x) { if (x.id !== sc.id) opdBeurten(x, opdNiv()).forEach(function (y) { var t = OEFEN.vertaling(y.p); if (t) andere.push(opdNaamL(t)); }); });
        andere = andere.filter(function (t, i) { return t !== goed && andere.indexOf(t) === i; });
        var a = (o.o * 7 + o.n * 13) % Math.max(andere.length, 1), c = (a + 1 + Math.floor(andere.length / 2)) % Math.max(andere.length, 1);
        if (c === a) c = (a + 1) % Math.max(andere.length, 1);
        o.opts = OEFEN.schud([{ t: goed, k: "goed" }, { t: andere[a], k: "fout" }, { t: andere[c], k: "fout" }].filter(function (x) { return x.t; }));
      }
      w.appendChild(el("div", "note", T("Wat betekent deze zin?")));
      w.appendChild(opdPartner(sc, b, false));
      var lijst = el("div", "quiz-list");
      o.opts.forEach(function (opt, i) {
        var knop = btn(opt.t, o.keuze === null ? "" : (opt.k === "goed" ? "primary" : ""), function () {
          if (o.keuze !== null) return; o.keuze = i; mascotte(opt.k === "goed"); opdUitslag(opt.k === "goed"); render();
        });
        knop.disabled = o.keuze !== null;
        lijst.appendChild(knop);
      });
      w.appendChild(lijst);
      if (o.keuze !== null) {
        var ok = o.opts[o.keuze].k === "goed", fb = el("div", "card");
        fb.appendChild(el("div", ok ? "ok" : "bad", ok ? T("Goed!") : T("Niet helemaal. Kijk naar de uitleg.")));
        fb.appendChild(el("div", "es", opdNaam(b.p)));
        fb.appendChild(el("div", "nl", opdNaamL(OEFEN.vertaling(b.p))));
        w.appendChild(fb);
        w.appendChild(opdKeuzeKnoppen());
      }
    } else if (soort === "antwoord1") {
      w.appendChild(opdAntwoord(sc, opdNiv(), "altijd", T("Wat zeg je terug? Kies het beste antwoord.")));
    } else if (soort === "uitleg2") {
      // Goed, te kort of past niet: één beurt met alle drie de antwoorden en de uitleg
      var b2 = opdKies(opdTeKort(sc, opdNiv())), k2 = el("div", "card");
      k2.appendChild(el("div", "sec-title", T("Goed, te kort of past niet?")));
      k2.appendChild(el("div", "", L(m("Een goed antwoord past bij de vraag en vertelt liefst iets meer. Op een duidelijke vraag (hoeveel personen, contant of met de kaart) mag het kort: Dos, por favor. Een antwoord is te kort als de ander nog niet weet wat je bedoelt of het gesprek stilvalt. Een antwoord dat niet past, begrijpt de ander niet.", "A good answer fits the question and preferably says a bit more. To a clear question (how many people, cash or card) short is fine: Dos, por favor. An answer is too short if the other person still doesn't know what you mean or the conversation stops. An answer that doesn't fit confuses the other person.", "Eine gute Antwort passt zur Frage und erzählt am besten etwas mehr. Auf eine klare Frage (wie viele Personen, bar oder mit Karte) darf sie kurz sein: Dos, por favor. Zu kurz ist sie, wenn der andere noch nicht weiß, was du meinst, oder das Gespräch stockt. Eine Antwort, die nicht passt, versteht der andere nicht.", "Une bonne réponse correspond à la question et en dit de préférence un peu plus. À une question claire (combien de personnes, espèces ou carte), une réponse courte suffit : Dos, por favor. Elle est trop courte si l'autre ne sait pas encore ce que tu veux dire ou si la conversation s'arrête. Une réponse hors sujet n'est pas comprise."))));
      if (b2) {
        k2.appendChild(opdPartner(sc, b2, true));
        ["goed", "matig", "fout"].forEach(function (k) {
          b2.opts.forEach(function (opt) {
            if (opt.k !== k) return;
            var rij = el("div", "quiz-expl"), kop = el("div", "line-row"), tx = el("div", "txt");
            tx.appendChild(el("div", "es", opdNaam(opt.es)));
            tx.appendChild(el("div", "nl", opdNaamL(opt.gl)));
            tx.appendChild(el("div", "nl " + (k === "goed" ? "ok" : "bad"), opdRol(k) + ": " + opdWaarom(k, opt)));
            kop.appendChild(tx);
            if (k === "goed") kop.appendChild(speakBtn(opdNaam(opt.es)));
            rij.appendChild(kop); k2.appendChild(rij);
          });
        });
      }
      k2.appendChild(el("div", "nl opd-tip", opdVormTip(sc)));
      w.appendChild(k2);
      w.appendChild(opdKeuzeKnoppen());
    } else if (soort === "antwoord2") {
      w.appendChild(opdAntwoord(sc, opdNiv(), "tik", T("Wat zeg je terug? Kies het beste antwoord.")));
    } else if (soort === "antwoord3") {
      w.appendChild(opdAntwoord(sc, opdNiv(), "geen", T("Nu zonder vertaling. Kies het beste antwoord.")));
    } else if (soort === "fouten") {
      w.appendChild(opdFoutenUitleg(sc));
    } else if (soort === "foutzoek1") {
      w.appendChild(opdFoutZoek(sc, false));
    } else if (soort === "foutzoek2") {
      w.appendChild(opdFoutZoek(sc, true));
    } else if (soort === "zelf") {
      w.appendChild(opdZelf(sc));
    } else if (soort === "verbeter") {
      w.appendChild(opdVerbeter(sc));
    } else {
      // Zet de woorden van het goede antwoord in de goede volgorde
      var vz = opdVolgordeZinnen(sc, opdNiv()), item = opdKies(vz);
      if (!item) { w.appendChild(opdKeuzeKnoppen()); return w; }
      o.rt = Math.min(3, vz.length); vraagNr();
      var zin = opdNaam(item.z.es), woorden = zin.trim().split(/\s+/), vast = opdVast(woorden), begin = woorden.slice(0, vast);
      woorden = woorden.slice(vast);
      if (!o.chips) {
        var idx = woorden.map(function (x, i) { return i; }), pog = 0;
        do { idx = OEFEN.schud(idx); pog++; } while (pog < 6 && idx.every(function (x, i) { return x === i; }));
        o.chips = idx;
      }
      w.appendChild(el("div", "note", T("Zet de woorden in de goede volgorde.")));
      w.appendChild(opdPartner(sc, item.b, false));
      var doel = el("div", "card big opd-zin");
      doel.appendChild(el("div", "nl", T("Betekenis:") + " " + opdNaamL(item.z.gl)));
      if (vast) doel.appendChild(el("div", "es opd-begin", begin.join(" ") + " …"));
      var gelegd = el("div", "chips opd-gelegd");
      o.gelegd.forEach(function (ci, pos) {
        gelegd.appendChild(btn(woorden[ci], "small primary", function () {
          if (o.keuze !== null) return; o.gelegd.splice(pos, 1); render();
        }));
      });
      doel.appendChild(gelegd);
      w.appendChild(doel);
      var over = el("div", "chips opd-woorden");
      o.chips.forEach(function (ci) {
        if (o.gelegd.indexOf(ci) >= 0) return;
        over.appendChild(btn(woorden[ci], "small", function () {
          if (o.keuze !== null) return;
          o.gelegd.push(ci);
          if (o.gelegd.length === woorden.length) {
            var goedGelegd = o.gelegd.map(function (x) { return woorden[x]; }).join(" ") === woorden.join(" ");
            o.keuze = goedGelegd ? 1 : 0; mascotte(goedGelegd); opdUitslag(goedGelegd);
          }
          render();
        }));
      });
      w.appendChild(over);
      if (o.keuze === null && o.gelegd.length) w.appendChild(btn(T("Wis"), "small", function () { o.gelegd = []; render(); }));
      if (o.keuze !== null) {
        var fb2 = el("div", "card");
        fb2.appendChild(el("div", o.keuze ? "ok" : "bad", o.keuze ? T("Goed!") : T("Niet helemaal. Kijk naar de uitleg.")));
        var rij2 = el("div", "line-row"), tx2 = el("div", "txt");
        tx2.appendChild(el("div", "nl", T("Het goede antwoord:")));
        tx2.appendChild(el("div", "es", zin));
        tx2.appendChild(el("div", "nl", opdNaamL(item.z.gl)));
        rij2.appendChild(tx2); rij2.appendChild(speakBtn(zin));
        fb2.appendChild(rij2);
        w.appendChild(fb2);
        w.appendChild(opdKeuzeKnoppen());
      }
    }
    return w;
  }
  // 5.5: de 13 stappen in vier delen die je apart kunt kiezen, met per stap en per deel ongeveer hoe lang het duurt
  var OPD_MIN = { uitleg0: 2, woordinvul: 3, uitleg1: 1, betekenis: 2, antwoord1: 2, uitleg2: 1, antwoord2: 2, fouten: 2, foutzoek1: 2, antwoord3: 2, foutzoek2: 2, verbeter: 2, volgorde: 3, zelf: 3 };
  var OPD_DELEN = [
    { id: "woorden", icoon: "📚", naam: m("Woorden", "Words", "Wörter", "Mots"), van: "uitleg0", tot: "woordinvul" },
    { id: "begrijpen", icoon: "💬", naam: m("Begrijpen en antwoorden", "Understand and answer", "Verstehen und antworten", "Comprendre et répondre"), van: "uitleg1", tot: "antwoord2" },
    { id: "fouten", icoon: "🔍", naam: m("Fouten", "Mistakes", "Fehler", "Erreurs"), van: "fouten", tot: "verbeter" },
    { id: "volgorde", icoon: "🧩", naam: m("Woordvolgorde", "Word order", "Wortstellung", "Ordre des mots"), van: "volgorde", tot: "volgorde" },
    { id: "zelf", icoon: "🎤", naam: m("Zeg het zelf", "Say it yourself", "Sag es selbst", "Dis-le toi-même"), van: "zelf", tot: "zelf" }
  ];
  function opdDeelVan(stap) { var n = OPD_STAPPEN[stap]; for (var i = 0; i < OPD_DELEN.length; i++) { var a = OPD_STAPPEN.indexOf(OPD_DELEN[i].van), b = OPD_STAPPEN.indexOf(OPD_DELEN[i].tot); if (stap >= a && stap <= b) return OPD_DELEN[i]; } return null; }
  function opdDeelMin(d) { var a = OPD_STAPPEN.indexOf(d.van), b = OPD_STAPPEN.indexOf(d.tot), t = 0; for (var i = a; i <= b; i++) t += OPD_MIN[OPD_STAPPEN[i]] || 2; return t; }
  function opdMinTekst(n) { return "± " + n + " " + L(m("min", "min", "Min.", "min")); }
  // Een rij knoppen: spring naar het begin van een deel (het deel waarin je nu bent is gemarkeerd)
  function opdDeelKnoppen(sc, stap) {
    var rij = el("div", "chips opd-delen"), nu = opdDeelVan(stap);
    OPD_DELEN.forEach(function (d) {
      var b = btn(d.icoon + " " + L(d.naam) + " · " + opdMinTekst(opdDeelMin(d)), "small opd-deel" + (nu === d ? " primary" : ""), function () {
        var v = S.opd && S.opd.vanOefen; opdStart(sc.id, OPD_STAPPEN.indexOf(d.van), opdNiv()); if (S.opd) S.opd.vanOefen = v; window.scrollTo(0, 0);
      });
      b.setAttribute("data-deel", d.id);
      rij.appendChild(b);
    });
    return rij;
  }
  function viewOpdrachten() {
    var w = el("div", "opd" + (S.opd && S.opd.scene ? "" : " oef-lijst"));
    if (S.opd && S.opd.scene) {
      if (!S.opd.niv) S.opd.niv = lpNiv(S.opd.scene);
      var o = S.opd, sc = OEFEN.scene(o.scene), top = el("div", "chips chat-top");
      top.appendChild(btn(T("Terug naar de lijst"), "small", function () { S.opd = null; render(); }));
      if (o.vanOefen && S.oefen && S.oefen.scene) top.appendChild(btn("← " + L(m("Terug naar het gesprek", "Back to the conversation", "Zurück zum Gespräch", "Retour à la conversation")), "small", function () { o.vanOefen = false; S.gMode = "oefen"; go("gesprek"); }));
      if (o.stap > 0 && !o.klaar) top.appendChild(btn(T("← Vorige stap"), "small", function () { o.stap--; o.n = 0; opdNieuw(); }));
      w.appendChild(top);
      w.appendChild(el("div", "oef-kop", L(sc.naam)));
      w.appendChild(el("div", "oef-niv opd-niv", oefNivTekst(o.niv, OEFEN.aantal(sc))));
      if (o.proef) { w.appendChild(proefVoor(sc)); return w; }
      if (o.klaar) {
        var pn = proefNa(sc); if (pn) w.appendChild(pn);
        var k = el("div", "card");
        var open = opdStappenLp().filter(function (x) { return !lpKlaar(sc.id, x, opdNiv()); });
        k.appendChild(el("div", open.length ? "" : "ok", open.length ? L(m("Dit kun je nog oefenen. Doorgaan naar het gesprek mag ook.", "You can still practise this. You may also go on to the conversation.", "Das kannst du noch üben. Du darfst auch zum Gespräch weitergehen.", "Tu peux encore travailler ceci. Tu peux aussi passer à la conversation.")) : T("Klaar met dit onderwerp! Oefen het nu in een echt gesprek: de stap Oefengesprek.")));
        open.forEach(function (x) { k.appendChild(opdMeld(sc, x)); });
        k.appendChild(opdNaarOefenKnop(sc, L(m("Naar het oefengesprek", "Go to the practice conversation", "Zum Übungsgespräch", "Vers la conversation d'entraînement"))));
        w.appendChild(k);
        var dk = doelenKaart(sc.id); if (dk) w.appendChild(dk);
        var pk = patroonKaart(); if (pk) w.appendChild(pk);
        var r = el("div", "row");
        r.appendChild(btn(T("Terug naar de lijst"), "", function () { S.opd = null; render(); }));
        r.appendChild(btn(T("Volgend onderwerp"), "primary", function () { opdStart(OEFEN.volgendeScene(sc.id).id, 0); }));
        w.appendChild(r);
        return w;
      }
      var soort = OPD_STAPPEN[o.stap], nr = OPD_STAPPEN.slice(0, o.stap + 1).filter(function (x) { return x.indexOf("uitleg") !== 0; }).length;
      w.appendChild(opdDeelKnoppen(sc, o.stap));
      var dl = opdDeelVan(o.stap);
      w.appendChild(el("div", "oef-niv opd-stapkop", T("Stap") + " " + (o.stap + 1) + " " + T("van") + " " + OPD_STAPPEN.length + " · " + (soort.indexOf("uitleg") === 0 ? T("Uitleg") : T("Opdracht") + " " + nr) + " · " + opdMinTekst(OPD_MIN[soort] || 2) + (dl ? " · " + dl.icoon + " " + L(dl.naam) : "")));
      var balk = el("div", "opd-balk");
      OPD_STAPPEN.forEach(function (x, i) { balk.appendChild(el("span", i < o.stap ? "af" : (i === o.stap ? "nu" : ""))); });
      w.appendChild(balk);
      if (o.meld) w.appendChild(opdMeld(sc, o.meld));
      w.appendChild(opdStapView(sc));
      return w;
    }
    w.appendChild(el("div", "note", T("Per gespreksonderwerp: uitleg en opdrachten, van makkelijk naar moeilijk. Na elke stap kies je zelf: verder, of nog eens met een ander voorbeeld.")));
    w.appendChild(el("div", "gsp-uitleg", L(m("De opdrachten horen bij het oefengesprek van hetzelfde onderwerp. Je leert er dezelfde fouten herkennen, van opvallend tot verstopt. Maak je in een gesprek een fout, dan brengt de knop 📘 je naar de uitleg hier.", "The tasks go with the practice conversation of the same topic. You learn to spot the same mistakes, from obvious to hidden. If you make a mistake in a conversation, the 📘 button brings you to the explanation here.", "Die Aufgaben gehören zum Übungsgespräch desselben Themas. Du lernst dieselben Fehler erkennen, von auffällig bis versteckt. Machst du im Gespräch einen Fehler, bringt dich der Knopf 📘 zur Erklärung hier.", "Les exercices vont avec la conversation d'entraînement du même thème. Tu apprends à repérer les mêmes erreurs, des plus évidentes aux plus cachées. Si tu fais une erreur dans une conversation, le bouton 📘 t'amène à l'explication ici."))));
    OEFEN.SCENES.forEach(function (sc) {
      var nv = lpNiv(sc.id), st = opdVan(sc.id, nv);
      var rij = el("div", "oef-rij" + (st.klaar ? " voltooid" : ""));
      var open = el("button", "oef-open"); open.type = "button";
      open.appendChild(el("div", "oef-av", sc.partner.naam.charAt(0)));
      var tx = el("div", "oef-tekst");
      tx.appendChild(el("div", "oef-naam", L(sc.naam)));
      tx.appendChild(el("div", "oef-niv", (st.klaar ? T("Voltooid") + " ✓" : (st.stap ? T("Stap") + " " + (Math.min(st.stap, OPD_STAPPEN.length - 1) + 1) + " " + T("van") + " " + OPD_STAPPEN.length : T("Nieuw"))) + " · " + T("Niveau") + " " + nv + " · " + opdMinTekst(OPD_STAPPEN.reduce(function (t, x) { return t + (OPD_MIN[x] || 2); }, 0))));
      open.appendChild(tx);
      open.addEventListener("click", function () { opdStart(sc.id); });
      rij.appendChild(open);
      w.appendChild(rij);
    });
    return w;
  }
  window.OPD_TEST = { zelfKies: zelfKies, zsFouten: zsFouten, whLoad: whLoad, KIES: KIES, oordeel: function (id, d, t, sp, kort) { var z = { spraak: !!sp, tip: 0 }, x = { id: id, doel: d, kort: kort || "", wie: "Anna Jansen" }; zelfOordeel(z, x, t); return { goed: z.goed, bijna: z.bijna, fk: !!z.fk, wacht: z.wacht, kort: z.kort, ander: !!z.ander }; }, alt: altDelen, altZin: altZin, S: function () { return S; }, anders: function (d, t, w) { return zelfAnders({ id: d, doel: d, wie: w || "" }, t); }, score: function (d, t, w) { return zelfScore(d, t, w || "").score; }, voorbeelden: altVoorbeelden, opnBewaar: opnBewaar, opnAlles: opnAlles, klankPaar: klankPaar, zeg: function (z, x, t) { z.spraak = true; z.score = zelfScore(x.doel, t, ""); misTel(z, x); return z.tipw; }, pdf: function () { var o = ovRegels(); return Array.from(pdfMaak(o.r, o.r[0][1])); }, doelStand: doelStand, foutErbij: function (e, gl) { mijnFout(e, gl); }, refVan: refVan, render: function () { render(); }, tab: function () { return S.tab; }, naam: opdNaam, naamL: opdNaamL, stappen: OPD_STAPPEN, volgorde: opdVolgordeZinnen, beurten: opdBeurten, st: function () { return S.opd; },
    plekNu: function () { var x = S.opd && S.opd.item; return x ? opdFoutPlek(opdNaam(x.goed.es), opdNaam(x.fout.es)) : null; },
    open: function () { S.opd = null; S.tab = "leren"; S.lMode = "opdrachten"; render(); },
    ga: function (naam) { if (S.opd) { opdStart(S.opd.scene, OPD_STAPPEN.indexOf(naam), S.opd.niv); render(); } }, start: opdStart, fouten: opdFouten, vast: opdVast };   // voor de test

  // Leren > Mijn voortgang: totaal en per gesprek, met per niveau de beste score
  function viewLeerVoortgang() {
    var w = el("div");
    var opsl = oefStore(), vg = OEFEN.voortgang(opsl);
    var kaart = el("div", "card oef-voortgang");
    kaart.appendChild(el("div", "sec-title", "🎯 " + T("Oefengesprekken")));
    kaart.appendChild(el("div", "oef-vg-kop", vg.stappen + " " + T("van") + " " + vg.totaal + " " + T("niveaus gehaald") + " · " + vg.voltooid + " " + T("van") + " " + OEFEN.SCENES.length + " " + T("gesprekken voltooid")));
    var balk = el("div", "oef-balk"), vul = el("div", "oef-balk-vul");
    vul.style.width = Math.round(vg.stappen / vg.totaal * 100) + "%";
    balk.appendChild(vul); kaart.appendChild(balk);
    kaart.appendChild(el("div", "gsp-uitleg", T("Elk gesprek heeft 3 of 4 niveaus: Basis (korte zinnen, met de vertaling eronder), Verdieping (persoonlijker, de ander praat zin voor zin), Gevorderd (langer, met een kleine complicatie) en Vlot (diep en persoonlijk). Vanaf Verdieping zie je de vertaling als je erop tikt. Gehaald (75% goed en tot het eind): de volgende keer een niveau hoger. Niet gehaald: een niveau terug.")));
    w.appendChild(kaart);
    var nogNiet = [];
    OEFEN.SCENES.forEach(function (sc) {
      var st = OEFEN.stand(opsl, sc.id);
      var c = el("div", "card oef-vg-rij");
      c.appendChild(el("div", "oef-naam", sc.partner.naam + " · " + L(sc.naam)));
      c.appendChild(el("div", "oef-niv", T("Nu") + ": " + oefNivTekst(st.niveau, st.max) + (st.voltooid ? " · " + T("Voltooid") + " ✓" : "")));
      if (!st.keer) { c.appendChild(el("div", "oef-stat", T("Nog niet geoefend"))); nogNiet.push(c); return; }
      else {
        OEFEN.NIVEAUS.slice(0, st.max).forEach(function (nv) {
          var n = st["n" + nv.n];
          var tekst = L(nv.naam) + ": " + (n.keer ? (n.gehaald ? T("gehaald") + " ✓" : T("nog niet gehaald")) + " · " + T("Beste score") + " " + n.beste + "% · " + n.keer + "× " + T("geoefend") : T("nog niet geoefend"));
          c.appendChild(el("div", "oef-stat", tekst));
        });
        c.appendChild(oefResetKnop(sc.id));
      }
      w.appendChild(c);
    });
    if (nogNiet.length) {
      var nd = document.createElement("details"); nd.className = "uitleg-meer vg-rest";
      var ns = document.createElement("summary"); ns.textContent = T("Nog niet geoefend") + " (" + nogNiet.length + ")"; nd.appendChild(ns);
      nogNiet.forEach(function (c) { nd.appendChild(c); }); w.appendChild(nd);
    }
    return w;
  }

  // ---------- Ronde 15: één gespreksscherm ----------
  // Twee microfoons (De ander, Ik), één typvak, en elke zin is te verbeteren, opnieuw in te spreken of te verwijderen.
  // De vertaling van wat de ander zegt voorlezen, als dat aanstaat: wacht op het vertaalmodel en leest niets voor bij twijfel
  function gLeesAnder(zin) {
    if (!store.get("gVoorlees", false)) return;
    var v = gVertAnder(zin), sl = lang + "|" + zin, t0 = Date.now(), goed = function (t, mist, onz) { if (t && !onz && !(mist && mist.length) && !S.listening) speakEigen(t); };
    if (v.soort === "vast" || !samenKan()) { var mi = []; if (v.soort === "eigen") try { mi = KERNWOORD.mist(zin, sitDoel(), v.text, lang); } catch (e) {} goed(v.text, mi); return; }
    (function kijk() {
      var k = G_ANDER[sl]; if (k) { goed(k.tekst, k.mist, k.onzeker); return; }
      if (Date.now() - t0 < 20000 && S.convo.some(function (t) { return !t.me && t.es === zin; })) setTimeout(kijk, 250);
    })();
  }
  // Een zin van de ander: nieuw, of in de plaats van een beurt die verkeerd verstaan was
  function gAnderZegt(t, oud) {
    var i = oud ? S.convo.indexOf(oud) : -1, nb = makeTurn(t); S.note = "";
    if (i >= 0) S.convo[i] = nb; else S.convo.push(nb);
    gLeesAnder(nb.es);
  }
  // Jouw zin opnieuw, op dezelfde plek. Lukt het vertalen niet, dan blijft de oude staan.
  function gIkOpnieuw(raw, oud) {
    var i = S.convo.indexOf(oud); if (i < 0) return gIkZegt(raw);
    S.convo.splice(i, 1); var n = S.convo.length, ok = gIkZegt(raw);
    S.convo.splice(i, 0, S.convo.length > n ? S.convo.pop() : oud);
    return ok;
  }
  function gMicStart(wie, oud) {
    S.gMicWie = wie; S.gDetail = null; S.gWijzig = null; S.teach = null;
    if (wie === "ik") startMic({ zin: "eigen", bcp: G_BCP[lang], wh: G_WH[lang], onText: function (t) { if (oud) gIkOpnieuw(t, oud); else gIkZegt(t); } });
    else startMic({ zin: "doel", bcp: typeof DOELTAAL !== "undefined" ? DOELTAAL.cfg.bcp : "es-ES", wh: G_WH[gDoelCode()], onText: function (t) { gAnderZegt(herstelZin(t), oud); } });
  }
  function gMicKnop(wie, tekst) {
    var bezig = S.listening && (S.gMicWie || "partner") === wie, code = (wie === "ik" ? lang : gDoelCode()).toUpperCase();
    var b = btn(bezig ? "⏹ " + T("Stop") : "🎤 " + (tekst || (wie === "ik" ? T("Ik") : T("Gesprekspartner")) + " · " + code), "g-mic " + wie + (bezig ? " rec" : ""), function () {
      if (S.listening) { stopMic(); return; }
      gMicStart(wie);
    });
    b.disabled = !!S.listening && !bezig;
    return b;
  }
  // Wie heeft dit getypt? Woorden die alleen in één van de twee talen bestaan, geven de doorslag; anders wie er aan de beurt is.
  function gRaadWie(v) {
    if (S.gVul) return "ik";
    var p = 0; GESPREKHULP.sleutel(v).split(" ").forEach(function (w) { if (!w) return; var d = gBekend(w), e = gEigenWoord(w); if (e && !d) p++; else if (d && !e) p--; });
    if (/[¿¡]/.test(v)) p -= 3;
    if (p) return p > 0 ? "ik" : "partner";
    var l = S.convo[S.convo.length - 1]; return l && !l.me ? "ik" : "partner";
  }
  function gVerstuur(wie, v) {
    v = String(v || "").trim(); if (!v) return;
    if (/…/.test(v)) { S.note = L(m("Vul eerst de open plek (…) in.", "Fill in the gap (…) first.", "Fülle zuerst die Lücke (…) aus.", "Complète d'abord le trou (…).")); S.gTekst = v; render(); return; }
    S.note = ""; S.gTekst = "";
    if (wie === "ik") { if (!gIkZegt(v)) { render(); return; } } else { S.gVul = null; S.gMis = null; gAnderZegt(v); }
    render(); scrollGesprekEnd();
  }
  function viewChat() {
    var w = el("div", "chat"), leeg = !S.convo.length, laatste = leeg ? null : S.convo[S.convo.length - 1];
    var balk = el("div", "chips g-balk"), vl = !!store.get("gVoorlees", false);
    var b1 = btn((vl ? "✓ " : "") + "🔊 " + L(m("Voorlezen", "Read aloud", "Vorlesen", "Lire")), "small g-voorlees" + (vl ? " active" : ""), function () { store.set("gVoorlees", !vl); render(); });
    b1.setAttribute("aria-label", L(m("Vertaling van de ander voorlezen", "Read the other person's translation aloud", "Übersetzung der anderen Person vorlesen", "Lire la traduction de l'autre"))); b1.setAttribute("aria-pressed", vl ? "true" : "false"); balk.appendChild(b1);
    var b2 = btn((S.gFlip ? "✓ " : "") + "🔄 " + L(m("Omdraaien", "Turn", "Drehen", "Retourner")), "small g-flip" + (S.gFlip ? " active" : ""), function () { S.gFlip = !S.gFlip; render(); });
    b2.setAttribute("aria-label", L(m("Omdraaien voor de ander", "Turn for the other person", "Für die andere Person drehen", "Retourner pour l'autre"))); b2.setAttribute("aria-pressed", S.gFlip ? "true" : "false"); balk.appendChild(b2);
    w.appendChild(balk);
    // Ligt de telefoon tussen jullie in: de laatste zin en een eigen knop, op zijn kop
    if (S.gFlip) {
      var boven = el("div", "g-boven"), dc = gDoelCode(); boven.appendChild(el("div", "g-boven-wie", G_PARTNER_WIE[dc] || ""));
      boven.appendChild(el("div", "g-boven-zin", laatste ? laatste.es : "…")); boven.appendChild(gMicKnop("partner", G_PARTNER_TIK[dc])); w.appendChild(boven);
    }

    var list = el("div", "chat-list");
    S.convo.forEach(function (t, ti) {
      var mine = !!t.me, b = el("div", "chat-b " + (mine ? "me" : "partner"));
      b.setAttribute("role", "button"); b.tabIndex = 0;
      b.setAttribute("aria-label", (mine ? T("Jij zei") : T("Gesprekspartner zei")) + ": " + t.es);
      var head = el("div", "chat-line");
      head.appendChild(el("div", "chat-es", t.es)); head.appendChild(speakBtn(t.es));
      if (mine) head.appendChild(toonKnop(t.es, gVertaling(t) || "", !!(t.andere || t.auto)));
      b.appendChild(head);
      if (mine && t.maak && !t.wacht) { var au = gAuto(); au.textContent = T("automatisch"); au.className = "g-auto"; b.appendChild(au); }
      if (mine && (t.wacht || t.terug || gTwijfelIk(t))) b.appendChild(samenRegel(t, t.src));
      var tr = gVertaling(t);
      if (!mine && !t.fixedM) { var bt = el("div", "chat-tr"); b.appendChild(bt); gVulAnder(bt, t.es, "chat-tr"); }
      else if (tr) b.appendChild(el("div", "chat-tr", tr));
      var open = function () { gOpgezocht(t); store.set("gTipGezien", true); S.gDetail = ti; S.gWijzig = null; S.teach = null; render(); };
      b.addEventListener("click", function (e) { if (e.target.closest && e.target.closest(".speak")) return; open(); });
      b.addEventListener("keydown", function (e) { if (e.target === b && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); open(); } });
      list.appendChild(b);
    });
    w.appendChild(list);
    if (!leeg && !store.get("gTipGezien", false)) w.appendChild(el("div", "gsp-uitleg g-tip", L(m("Verkeerd verstaan? Tik op de zin om hem te verbeteren of te verwijderen.", "Heard it wrong? Tap the sentence to correct or delete it.", "Falsch verstanden? Tippe auf den Satz, um ihn zu verbessern oder zu löschen.", "Mal compris ? Touche la phrase pour la corriger ou la supprimer."))));

    // Antwoorden op de laatste zin van de ander
    if (laatste && !laatste.me && laatste.options && laatste.options.length) {
      var qa = el("div", "chat-snel");
      qa.appendChild(el("div", "sec-title", laatste.help ? T("Kies wat je wilt vragen:") : T("Jij kunt zeggen")));
      var rij = el("div", "snel-rij");
      laatste.options.forEach(function (o) {
        var c = el("button", "snel"); c.type = "button";
        c.appendChild(el("span", "snel-es", o.es));
        var otr = o.m ? L(o.m) : ((esToLang(o.es) || {}).text || ""); if (otr) c.appendChild(el("span", "snel-tr", otr));
        c.onclick = function () { gZeg(laatste, o); };
        rij.appendChild(c);
      });
      qa.appendChild(rij); w.appendChild(qa);
    }
    if (laatste && !laatste.me && !laatste.fixedM && !gVertaling(laatste)) { var gdl = gDownload(); if (gdl) w.appendChild(gdl); }
    // Weet je niet wat je moet zeggen: onderwerpen om over door te praten
    var ond = el("div", "g-ond"), ok = btn("💡 " + L(m("Onderwerp kiezen", "Choose a topic", "Thema wählen", "Choisir un sujet")), "small g-ond-knop" + (S.gOndOpen ? " active" : ""), function () { S.gOndOpen = !S.gOndOpen; if (!S.gOndOpen) gondState().open = null; render(); var p = document.querySelector(".g-ond"); if (p && p.scrollIntoView) p.scrollIntoView({ block: "center" }); });
    ok.setAttribute("aria-expanded", S.gOndOpen ? "true" : "false"); ond.appendChild(ok);
    if (S.gOndOpen) { ond.appendChild(gondStrook()); var gPan = gondPaneel(); if (gPan) ond.appendChild(gPan); }
    w.appendChild(ond);

    if (isIOS()) {
      if (S.whAsk) w.appendChild(whConsentCard());
      else if (store.get("whModel", null) && !WH.ready && !WH.pending && !ZUINIG) whLoadWithNote();
      var ws = el("div", "note", S.whStatus || ""); ws.id = "whStatus"; if (!S.whStatus) ws.style.display = "none";
      w.appendChild(ws);
    }
    if (S.note) w.appendChild(el("div", "bad", S.note));
    if (S.note && S.whRapport) w.appendChild(whRapportKnop());
    var gkk = gkKaart(); if (gkk) w.appendChild(gkk);
    var gmb = gMisBlok(); if (gmb) w.appendChild(gmb);
    if (!(window.SpeechRecognition || window.webkitSpeechRecognition) && !isIOS()) w.appendChild(el("div", "note", T("Spraak hangt af van je browser. Het typvak werkt altijd.")));

    // Invoer: altijd onderaan in beeld
    var comp = el("div", "chat-comp"), mics = el("div", "g-mics");
    if (!S.gFlip) mics.appendChild(gMicKnop("partner"));
    mics.appendChild(gMicKnop("ik")); comp.appendChild(mics);
    var inp = document.createElement("textarea");
    inp.id = "gIn"; inp.rows = 1; inp.className = "chat-in"; inp.placeholder = T("Of typ een zin"); inp.setAttribute("aria-label", inp.placeholder);
    var irij = el("div", "in-rij"); irij.appendChild(inp); comp.appendChild(irij);
    var wr = el("div", "g-stuur"), kn = {};
    [["partner", "👤 " + T("Verstuur als gesprekspartner")], ["ik", "🙋 " + T("Verstuur als ik")]].forEach(function (x) {
      kn[x[0]] = btn(x[1], "wie-knop " + x[0], function () { gVerstuur(x[0], inp.value); }); wr.appendChild(kn[x[0]]);
    });
    comp.appendChild(wr);
    var maat = function () {
      S.gTekst = inp.value; inp.style.height = "auto"; inp.style.height = Math.min(inp.scrollHeight, 120) + "px";
      var v = inp.value.trim(); wr.hidden = !v; if (!v) return;
      var g = gRaadWie(v); kn.ik.classList.toggle("active", g === "ik"); kn.partner.classList.toggle("active", g !== "ik");
    };
    inp.value = S.gTekst || ""; wr.hidden = !inp.value.trim(); setTimeout(function () { if (inp.isConnected && inp.value) maat(); }, 0);
    inp.addEventListener("input", maat);
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); gVerstuur(gRaadWie(inp.value), inp.value); } });
    w.appendChild(comp);
    if (!leeg) {
      var einde = el("div", "chips g-einde");
      if (S.convo.length >= 2) einde.appendChild(gLeerKnop());
      einde.appendChild(btn(T("Wis gesprek"), "small g-wis", function () { S.convo = []; if (typeof SIT !== "undefined") SIT.wis(); S.chatStartTurn = null; S.note = ""; S.gDetail = null; S.gVul = null; S.gMis = null; S.gOndOpen = false; render(); }));
      w.appendChild(einde);
    }

    if (S.gDetail !== null && S.gDetail !== undefined && S.convo[S.gDetail]) w.appendChild(gDetailSheet(S.convo[S.gDetail], S.gDetail));
    return w;
  }
  // Bovenaan de uitleg van een zin: verbeteren, opnieuw inspreken of verwijderen
  function gActies(sh, t, ti) {
    var dicht = function () { S.gDetail = null; S.gWijzig = null; S.teach = null; };
    if (S.gWijzig === ti) {
      var f = el("div", "g-wijzig"), i = document.createElement("textarea"); i.className = "chat-in"; i.rows = 2; i.value = t.me ? gVertaling(t) || t.es : t.es;
      i.setAttribute("aria-label", L(m("Verbeter de zin", "Correct the sentence", "Satz verbessern", "Corriger la phrase"))); f.appendChild(i);
      var r = el("div", "chips");
      r.appendChild(btn(T("Opslaan"), "primary small g-opslaan", function () { var v = i.value.trim(); if (!v) return; dicht(); if (t.me) gIkOpnieuw(v, t); else gAnderZegt(v, t); render(); }));
      r.appendChild(btn(T("Annuleer"), "small", function () { S.gWijzig = null; render(); })); f.appendChild(r); sh.appendChild(f);
      setTimeout(function () { if (i.isConnected) { i.focus(); try { i.setSelectionRange(i.value.length, i.value.length); } catch (e) {} } }, 50);
      return;
    }
    var a = el("div", "chips g-acties");
    a.appendChild(btn("✏️ " + L(m("Verbeteren", "Correct", "Verbessern", "Corriger")), "small g-verbeter", function () { S.gWijzig = ti; render(); }));
    a.appendChild(btn("🎤 " + L(m("Opnieuw inspreken", "Record again", "Neu aufnehmen", "Réenregistrer")), "small g-opnieuw", function () { gMicStart(t.me ? "ik" : "partner", t); if (!S.listening) render(); }));
    a.appendChild(btn("🗑️ " + L(m("Verwijderen", "Delete", "Löschen", "Supprimer")), "small g-weg", function () { S.convo.splice(ti, 1); dicht(); S.note = ""; if (!S.convo.length && typeof SIT !== "undefined") SIT.wis(); render(); }));
    sh.appendChild(a);
  }
  // Instellingen > Geluid en stem (alleen op de iPhone): welk spraakmodel
  function whInstelling() {
    var r = document.getElementById("whKeusRij"); if (!r) return; r.hidden = !isIOS(); if (r.hidden) return;
    r.innerHTML = ""; r.appendChild(el("div", "wh-kop", L(m("Spraakmodel: wat de app verstaat in Gesprek", "Speech model: what the app understands in Conversation", "Sprachmodell: was die App im Gespräch versteht", "Modèle vocal : ce que l'application comprend dans Conversation"))));
    var n = el("p", "note"); n.hidden = true; n.setAttribute("role", "status");
    var g = whKeuzeRij({ model: store.get("whModel", null) || "geen" }, function () {
      store.set("whModel", g.querySelector("input:checked").value); if (!S.listening) whReset(); n.hidden = false;
      n.textContent = L(m("Staat dit model nog niet op je telefoon, dan downloadt de app het bij de volgende opname. Gebruik bij voorkeur wifi.", "If this model isn't on your phone yet, the app downloads it at the next recording. Preferably use Wi-Fi.", "Ist dieses Modell noch nicht auf deinem Handy, lädt die App es bei der nächsten Aufnahme herunter. Am besten über WLAN.", "Si ce modèle n'est pas encore sur ton téléphone, l'application le télécharge au prochain enregistrement. De préférence en Wi-Fi."));
    });
    r.appendChild(g); r.appendChild(n);
  }

  // Paneel met alles over één bericht: vertaling, woord voor woord, andere manieren, aanleren
  function gDetailSheet(t, ti) {
    var bg = el("div", "sheet-bg");
    bg.addEventListener("click", function (e) { if (e.target === bg) { S.gDetail = null; S.teach = null; render(); } });
    var sh = el("div", "sheet card");
    sh.setAttribute("role", "dialog");
    sh.setAttribute("aria-modal", "true");
    var kop = el("div", "sheet-kop");
    kop.appendChild(el("div", "nl", t.me ? T("Jij zei") : T("Gesprekspartner zei")));
    var x = btn("✕", "small sheet-dicht", function () { S.gDetail = null; S.teach = null; render(); });
    x.setAttribute("aria-label", T("Sluiten"));
    kop.appendChild(x);
    sh.appendChild(kop);
    var line = el("div", "line-row");
    var tx = el("div", "txt");
    tx.appendChild(el("div", "es", t.es));
    line.appendChild(tx);
    line.appendChild(speakBtn(t.es));
    sh.appendChild(line);
    gActies(sh, t, ti);
    sh.appendChild(el("div", "nl", T("Vertaling")));
    var trr = t.me ? { text: gVertaling(t) } : { text: gVertaling(t) };
    if (trr.text) sh.appendChild(el("div", "sentence-tr", trr.text));
    else if (!t.me && bergAan()) sh.appendChild(bergBlok(t.es, BERG_DOEL, lang));
    else sh.appendChild(el("div", "note", T("Nog geen volledige zinsvertaling. Tik op Verbeter vertaling om er een toe te voegen.")));
    var pgl = glossBlock(t.es); if (pgl) sh.appendChild(pgl);
    if (altsFor(t.es).length) sh.appendChild(altBlock(altsFor(t.es)));
    if (t.me) {
      if (t.missing && t.missing.length) sh.appendChild(el("div", "bad", T("Niet in de lijst:") + " " + t.missing.join(", ")));
      var mopts = t.flow ? [] : makeTurn(t.es).options;
      if (mopts.length) {
        sh.appendChild(el("div", "sec-title", T("Wat je gesprekspartner kan antwoorden")));
        mopts.forEach(function (o) {
          var l = el("div", "line-row opt");
          var ox = el("div", "txt");
          ox.appendChild(el("div", "nl", L(o.label)));
          ox.appendChild(el("div", "es", o.es));
          if (o.m) ox.appendChild(el("div", "nl", L(o.m)));
          l.appendChild(ox);
          l.appendChild(speakBtn(o.es));
          sh.appendChild(l);
        });
      }
      if (trr.text) { var sr2 = el("div", "row"); sr2.appendChild(sterKnop(t.es, trr.text)); sh.appendChild(sr2); }
      if (trr.text) sh.appendChild(meldBlok({ zin: trr.text, vert: t.es, van: lang, naar: BERG_DOEL, bron: "app" }));
      bg.appendChild(sh);
      return bg;
    }
    if (t.gen) sh.appendChild(el("div", "nl", T("Uit de zin afgeleid: vorm voor de gesprekspartner") + " (" + (t.gen === "zij" ? "zij" : "hij") + ")"));
    if (trr.about && trr.es) sh.appendChild(el("div", "nl", T("Herkend als:") + " " + trr.es));
    if (trr.learned) sh.appendChild(el("div", "nl", T("Door jou aangeleerd")));
    var teach = (S.teach && S.teach.i === ti) ? S.teach : null;
    if (trr.missing && trr.missing.length) {
      sh.appendChild(el("div", "bad", T("Niet in de lijst. Tik op een woord om het de app te leren:")));
      var mr = el("div", "chips");
      trr.missing.forEach(function (wd) {
        mr.appendChild(btn(wd + " = ?", teach && teach.word === wd ? "primary small" : "small", function () { S.teach = { i: ti, kind: "word", word: wd }; render(); }));
      });
      sh.appendChild(mr);
    }
    if (t.options && t.options.length) {
      sh.appendChild(el("div", "sec-title", T("Jij kunt zeggen")));
      t.options.forEach(function (o) {
        var l = el("div", "line-row opt pick");
        l.setAttribute("role", "button");
        var ox = el("div", "txt");
        ox.appendChild(el("div", "nl", L(o.label)));
        ox.appendChild(el("div", "es", o.es));
        if (o.m) ox.appendChild(el("div", "nl", L(o.m)));
        l.appendChild(ox);
        l.appendChild(speakBtn(o.es));
        l.onclick = function (e) { if (e.target.closest && e.target.closest(".speak")) return; S.gDetail = null; gZeg(t, o); };
        sh.appendChild(l);
      });
    }
    var tr2 = el("div", "chips");
    tr2.appendChild(btn(T("Verbeter vertaling"), "small", function () { S.teach = { i: ti, kind: "zin" }; render(); }));
    tr2.appendChild(btn(T("Eigen antwoord toevoegen"), "small", function () { S.teach = { i: ti, kind: "antwoord" }; render(); }));
    sh.appendChild(tr2);
    if (trr.text) { var sr = el("div", "row"); sr.appendChild(sterKnop(t.es, trr.text)); sh.appendChild(sr); }
    if (trr.text) sh.appendChild(meldBlok({ zin: t.es, vert: trr.text, van: BERG_DOEL, naar: lang, bron: "app" }));
    // Net een betere vertaling aangeleerd: die ook als fout melden?
    if (S.meldAanbod && S.meldAanbod.i === ti) {
      sh.appendChild(el("div", "nl", T("Jouw verbetering ook als fout melden?")));
      sh.appendChild(meldBlok({ zin: t.es, vert: S.meldAanbod.vert, van: BERG_DOEL, naar: lang, bron: S.meldAanbod.bron }, S.meldAanbod.goed));
    }
    function refresh() { var nt = makeTurn(t.es); t.tr = nt.tr; t.options = nt.options; S.teach = null; render(); }
    if (teach && teach.kind === "word") gTeachForm(sh, teach.word + " = …", function (v) { learnWord(teach.word, v); refresh(); }, { kind: "word", text: teach.word });
    if (teach && teach.kind === "zin") gTeachForm(sh, T("Wat betekent deze zin?"), function (v) {
      var oudB = typeof BERG !== "undefined" ? BERG.bekend(t.es, BERG_DOEL, lang) : null;
      S.meldAanbod = { i: ti, vert: trr.text || (oudB && oudB.text) || "", bron: trr.text ? "app" : "automatisch", goed: v };
      learnSentence(t.es, v); refresh();
    }, { kind: "zin", text: t.es.replace(/[¿?¡!.]+/g, "").trim() });
    if (teach && teach.kind === "antwoord") gTeachForm(sh, T("Jouw antwoord in het Spaans"), function (v) { learnReply(t.es, v); refresh(); }, { kind: "antwoord", text: t.es });
    bg.appendChild(sh);
    return bg;
  }

  // Aanleren: eerst uitleg en twee manieren om het na te gaan (vraag het na in de doeltaal, of controleer online)
  var G_VRAAG = { es: function (x) { return "¿Qué significa " + x + "?"; }, de: function (x) { return "Was bedeutet " + x + "?"; },
    fr: function (x) { return "Que veut dire " + x + " ?"; }, en: function (x) { return "What does " + x + " mean?"; }, nl: function (x) { return "Wat betekent " + x + "?"; } };
  function gTeachForm(card, ph, onSave, ctx) {
    var doel = gDoelCode();
    var info = el("div", "card panel");
    info.appendChild(el("div", "sec-title", T("Eerst controleren, dan aanleren")));
    info.appendChild(el("div", "", ctx.kind === "antwoord"
      ? T("Voeg alleen een antwoord toe waarvan je zeker weet dat het goed Spaans is. De app toont het daarna zonder controle.")
      : T("Leer de app alleen iets aan als je de betekenis zeker weet. De app toont jouw vertaling daarna als juist. Weet je het niet zeker? Vraag het na of controleer het online, of sla niets op.")));
    var hr = el("div", "chips");
    if (ctx.kind !== "antwoord") {
      var q = (G_VRAAG[doel] || G_VRAAG.es)(ctx.text);
      hr.appendChild(btn("🔊 " + T("Vraag het na") + ": " + q, "small", function () { speak(q); }));
    }
    var a = document.createElement("a");
    a.className = "btn small"; a.target = "_blank"; a.rel = "noopener";
    a.textContent = T("Controleer online");
    a.href = "https://translate.google.com/?sl=" + doel + "&tl=" + lang + "&text=" + encodeURIComponent(ctx.text) + "&op=translate";
    hr.appendChild(a);
    info.appendChild(hr);
    card.appendChild(info);
    var f = el("div", "row");
    var inp = document.createElement("input");
    inp.type = "text"; inp.className = "teach-input"; inp.placeholder = ph;
    f.appendChild(inp);
    f.appendChild(btn(T("Opslaan"), "primary small", function () { var v = inp.value.trim(); if (v) onSave(v); }));
    f.appendChild(btn(T("Annuleer"), "small", function () { S.teach = null; render(); }));
    card.appendChild(f);
  }

  // ---------- Uitspraaktrainer ----------
  var PR = { sub: "pairs", pair: 0, side: "a", shadow: 0, rr: 0, ds: 0, dt: 0 };
  var prRec = null, prChunks = [], prUrl = null, prStream = null, prCtx = null;

  function prStartRecording(onStop) {
    if (!navigator.mediaDevices || !window.MediaRecorder) return Promise.resolve(false);
    stilVoorOpname();
    // Geen ruis- of echo-onderdrukking (die dempen een gesprekspartner op afstand),
    // en het signaal wordt versterkt en begrensd zodat de partner goed hoorbaar is.
    var constraints = { audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: true } };
    return navigator.mediaDevices.getUserMedia(constraints).then(function (stream) {
      var AC = window.AudioContext || window.webkitAudioContext;
      var ctx = null, rawStream = stream, recStream = stream;
      prStream = stream;
      try {
        ctx = new AC(); prCtx = ctx;
        var src = ctx.createMediaStreamSource(stream);
        var gain = ctx.createGain(); gain.gain.value = 3.0;
        var comp = ctx.createDynamicsCompressor();
        var dest = ctx.createMediaStreamDestination();
        src.connect(gain); gain.connect(comp); comp.connect(dest);
        recStream = dest.stream;
        if (ctx.state === "suspended") ctx.resume();
      } catch (e) { recStream = stream; }
      prChunks = [];
      prRec = new MediaRecorder(recStream);
      prRec.ondataavailable = function (e) { prChunks.push(e.data); };
      prRec.onstop = function () {
        rawStream.getTracks().forEach(function (t) { t.stop(); });
        naOpname();
        if (ctx && ctx.state !== "closed") { try { ctx.close().catch(function () {}); } catch (e) {} }
        if (prUrl) URL.revokeObjectURL(prUrl);
        var prBlob = new Blob(prChunks, { type: prRec.mimeType || "audio/webm" });
        prUrl = URL.createObjectURL(prBlob);
        onStop && onStop(prUrl, prBlob);
      };
      prRec.start();
      return true;
    }).catch(function () { return false; });
  }
  function prStopRecording() { if (prRec && prRec.state !== "inactive") prRec.stop(); }
  // Laat de microfoon volledig los (opname, audio en herkenning), zodat andere
  // onderdelen van de app hem weer kunnen gebruiken.
  function prRelease() {
    if (prRec && prRec.state !== "inactive") { try { prRec.stop(); } catch (e) {} }
    if (prRecog) { try { prRecog.abort(); } catch (e) {} prRecog = null; }
    if (prStream) { prStream.getTracks().forEach(function (t) { t.stop(); }); prStream = null; }
    if (prCtx) { if (prCtx.state !== "closed") { try { prCtx.close().catch(function () {}); } catch (e) {} } prCtx = null; }
  }

  // Eén zin herkennen; geeft tekst of null (niet ondersteund / mislukt)
  var prRecog = null;
  function prHear(cb) {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { cb(null); return; }
    var done = false;
    function finish(v) { if (!done) { done = true; cb(v); } }
    try {
      prRecog = new SR();
      prRecog.lang = "es-ES";
      prRecog.interimResults = false;
      prRecog.maxAlternatives = 1;
      prRecog.onresult = function (e) { finish(e.results[0][0].transcript); };
      prRecog.onerror = function () { finish(null); };
      prRecog.onend = function () { finish(null); };
      prRecog.start();
    } catch (e) { finish(null); }
  }
  function prNorm(s) {
    return String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/[^a-zñ\s]/g, " ").replace(/\s+/g, " ").trim();
  }
  function prSimilar(target, heard) {
    var t = prNorm(target).split(" ");
    var h = {};
    prNorm(heard).split(" ").forEach(function (w) { h[w] = true; });
    if (!t.length || !t[0]) return 0;
    var hit = t.filter(function (w) { return h[w]; }).length;
    return Math.round(hit / t.length * 100);
  }

  function prLog(kind, item, stars) {
    var entries = store.get("uitspraakLog", []);
    entries.push({ t: new Date().toISOString(), kind: kind, item: item, stars: stars });
    store.set("uitspraakLog", entries.slice(-500));
  }
  function prStars(kind, item) {
    var wrap = el("div", "chips");
    wrap.appendChild(el("span", "note", T("Hoe ging het?")));
    for (var i = 1; i <= 5; i++) (function (n) {
      wrap.appendChild(btn("★", "small", function () {
        prLog(kind, item, n);
        wrap.innerHTML = "";
        wrap.appendChild(el("span", "good", T("Opgeslagen") + ": " + n + "/5"));
      }));
    })(i);
    return wrap;
  }

  // De zin met een kleur per woord (groen goed, oranje bijna, rood nog niet); tik op een woord om het te horen
  function prWoordKleuren(lijst) {
    var wl = el("div", "klank-words");
    lijst.forEach(function (x) {
      var sp = el("span", "ws-" + x.s, x.w);
      sp.setAttribute("role", "button");
      sp.onclick = function () { speak(x.w); };
      wl.appendChild(sp);
    });
    return wl;
  }
  // Opneemblok: opnemen, herkennen, de klanken vergelijken met het voorbeeld en de eigen opname afspelen.
  // Herkenning: de spraakherkenning van de browser; op de iPhone (of zonder browserherkenning) het Whisper-model.
  function prRecordBlock(target) {
    var box = el("div");
    var row = el("div", "chips");
    var recB = btn("● " + T("Opnemen"), "primary small opname-knop", null);
    var stopB = btn("■ " + T("Stop"), "small", null);
    var playB = btn("▶ " + T("Mijn opname"), "small", null);
    stopB.disabled = true; playB.disabled = true;
    var status = el("span", "note", "");
    row.appendChild(recB); row.appendChild(stopB); row.appendChild(playB); row.appendChild(status);
    var result = el("div");
    var audio = new Audio();
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    var useWhisper = !SR || isIOS();
    var srState = "idle", blob = null, stopped = false;
    playB.onclick = function () { if (prUrl) { audio.src = prUrl; audio.play().catch(function () {}); } };
    var col = lang === "fr" ? " : " : ": ";
    function showResult(text) {
      result.innerHTML = "";
      var k = KLANK.compare(target, text, lang);
      mascotte(k.score >= 85);
      // Kleur per woord: woordvergelijking, aangevuld met de klankregels (een klankfout maakt een goed woord oranje)
      var wsE = WOORDSCORE.vergelijk(target, text, "es");
      if (wsE.woorden.length === k.words.length) wsE.woorden.forEach(function (x, i) { if (x.s === "goed" && !k.words[i].ok) x.s = "bijna"; });
      result.appendChild(prWoordKleuren(wsE.woorden));
      result.appendChild(el("div", k.score >= 85 ? "good" : "bad", T("Klankovereenkomst") + col + k.score + "%"));
      result.appendChild(el("div", "heard", T("Herkend") + col + text));
      result.appendChild(el("div", "note", T("Groen = goed, oranje = bijna, rood = nog niet. Tik op een woord om het te horen.")));
      k.msgs.forEach(function (msg) { result.appendChild(el("div", "nl", msg)); });
      if (k.tip) result.appendChild(el("div", "note", T("Tip") + col + k.tip));
      result.appendChild(el("div", "note", T("De app vergelijkt de opname met het voorbeeld. Speech Partner maakt van je klanken altijd een bestaand woord; luister daarom ook altijd je eigen opname terug.")));
    }
    // Whisper op de eigen opname (alleen als het model gedownload is)
    function checkWithWhisper() {
      if (!blob) return;
      if (!store.get("whModel", null)) {
        result.innerHTML = "";
        result.appendChild(el("div", "note", T("Download het spraakmodel om je uitspraak per klank te laten controleren. Je kunt jezelf ook met de sterren beoordelen.")));
        result.appendChild(whConsentCard());
        return;
      }
      result.innerHTML = "";
      result.appendChild(el("div", "note", T("Bezig met controleren…")));
      whLoad().then(function () { return whDecode(blob); }).then(function (pcm) {
        var peak = 0, i;
        for (i = 0; i < pcm.length; i++) { var a = Math.abs(pcm[i]); if (a > peak) peak = a; }
        if (peak > 0 && peak < 0.9) { var f = 0.9 / peak; for (i = 0; i < pcm.length; i++) pcm[i] *= f; }
        return whRun(pcm);
      }).then(function (text) {
        text = String(text || "").trim();
        if (!text || /^[\[(*]|^m[uú]si[ck]a?\W*$|musique|subt[ií]tulo/i.test(text)) { result.innerHTML = ""; result.appendChild(el("div", "bad", T("Niets verstaan. Probeer het opnieuw."))); return; }
        showResult(text);
      }).catch(function (e) {
        result.innerHTML = "";
        result.appendChild(el("div", "note", whErr(e).split(". ")[0] + ". " + T("Beoordeel jezelf met de sterren.")));
      });
    }
    recB.onclick = function () {
      srState = useWhisper ? "none" : "pending"; blob = null; stopped = false;
      result.innerHTML = "";
      prStartRecording(function (url, b) {
        blob = b; stopped = true;
        playB.disabled = false; status.textContent = T("Opname klaar.");
        recB.disabled = false; stopB.disabled = true;
        if (useWhisper) checkWithWhisper();
        else if (srState === "pending") result.appendChild(el("div", "note", T("Bezig met controleren…")));
      }).then(function (ok) {
        if (!ok) { result.appendChild(el("div", "bad", T("Microfoon is niet beschikbaar. Geef toegang of beoordeel jezelf met de sterren."))); return; }
        recB.disabled = true; stopB.disabled = false;
        status.textContent = T("● Opname loopt") + (useWhisper ? " · " + T("tik op Stop als je klaar bent") : "");
        if (useWhisper) return;
        prHear(function (text) {
          srState = text === null ? "failed" : "done";
          if (text === null) {
            result.innerHTML = "";
            result.appendChild(el("div", "bad", T("Niets verstaan. Probeer het opnieuw.")));
            return;
          }
          showResult(text);
          if (!stopped) prStopRecording();
        });
      });
    };
    stopB.onclick = function () {
      prStopRecording();
      if (prRecog) { try { prRecog.stop(); } catch (e) {} }
      recB.disabled = false; stopB.disabled = true;
    };
    box.appendChild(row); box.appendChild(result);
    return box;
  }

  function prSubTabs() {
    var row = el("div", "chips");
    [["pairs", "Minimale paren"], ["shadow", "Shadowing"], ["rr", "Getrilde r"], ["dlg", "Gesprek"], ["log", "Voortgang"]].forEach(function (t) {
      row.appendChild(btn(T(t[1]), PR.sub === t[0] ? "primary small" : "small", function () { PR.sub = t[0]; render(); }));
    });
    return row;
  }

  function prPairs() {
    var w = el("div");
    var p = PRON.PAIRS[PR.pair];
    var target = PR.side === "a" ? p.a : p.b;
    var card = el("div", "card big");
    card.appendChild(el("div", "nl", T("Minimaal paar") + " " + (PR.pair + 1) + " / " + PRON.PAIRS.length));
    card.appendChild(el("div", "es", p.a + "  /  " + p.b));
    card.appendChild(el("div", "nl", L(p.tip)));
    var lr = el("div", "chips");
    lr.appendChild(btn("🔊 " + T("Luister"), "primary small", function () { speak(target); }));
    lr.appendChild(btn(p.a, "small" + (PR.side === "a" ? " active" : ""), function () { PR.side = "a"; render(); }));
    lr.appendChild(btn(p.b, "small" + (PR.side === "b" ? " active" : ""), function () { PR.side = "b"; render(); }));
    card.appendChild(lr);
    w.appendChild(card);
    var rc = el("div", "card");
    rc.appendChild(el("div", "nl", T("Oefen dit woord:") + " " + target));
    rc.appendChild(prRecordBlock(target));
    w.appendChild(rc);
    w.appendChild(prStars("paar", target));
    w.appendChild(prNav(function (d) { PR.pair = (PR.pair + d + PRON.PAIRS.length) % PRON.PAIRS.length; PR.side = "a"; }));
    return w;
  }

  function prNav(move) {
    var row = el("div", "chips");
    row.appendChild(btn("← " + T("Vorige"), "small", function () { move(-1); render(); }));
    row.appendChild(btn(T("Volgende") + " →", "small", function () { move(1); render(); }));
    return row;
  }

  function prShadow() {
    var w = el("div");
    var text = PRON.SHADOW[PR.shadow];
    var card = el("div", "card big");
    card.appendChild(el("div", "nl", T("Luister en herhaal direct daarna.") + " " + (PR.shadow + 1) + " / " + PRON.SHADOW.length));
    card.appendChild(el("div", "es", text));
    var lr = el("div", "chips");
    lr.appendChild(btn("🔊 " + T("Luister"), "primary small", function () { speak(text); }));
    card.appendChild(lr);
    w.appendChild(card);
    var rc = el("div", "card");
    rc.appendChild(el("div", "nl", T("Herhaal hardop en neem op:")));
    rc.appendChild(prRecordBlock(text));
    w.appendChild(rc);
    w.appendChild(prStars("shadow", text.slice(0, 40)));
    w.appendChild(prNav(function (d) { PR.shadow = (PR.shadow + d + PRON.SHADOW.length) % PRON.SHADOW.length; }));
    return w;
  }

  function prRR() {
    var w = el("div");
    var item = PRON.RR[PR.rr];
    var card = el("div", "card big");
    card.appendChild(el("div", "nl", T("Trap") + " " + (PR.rr + 1) + " / " + PRON.RR.length + " · " + T("van makkelijk naar moeilijk")));
    card.appendChild(el("div", "es", item.t));
    card.appendChild(el("div", "nl", L(item.note)));
    var lr = el("div", "chips");
    lr.appendChild(btn("🔊 " + T("Luister"), "primary small", function () { speak(item.t); }));
    card.appendChild(lr);
    w.appendChild(card);
    var rc = el("div", "card");
    rc.appendChild(el("div", "nl", T("Oefen en neem op:")));
    rc.appendChild(prRecordBlock(item.t));
    w.appendChild(rc);
    w.appendChild(prStars("rr", item.t));
    w.appendChild(prNav(function (d) { PR.rr = Math.max(0, Math.min(PRON.RR.length - 1, PR.rr + d)); }));
    return w;
  }

  function prDialog() {
    var w = el("div");
    var d = PRON.DIALOGS[PR.ds];
    if (PR.dt >= d.turns.length) {
      var done = el("div", "card big");
      done.appendChild(el("div", "good", T("Gesprek klaar ✓")));
      done.appendChild(el("div", "nl", L(d.title)));
      var r = el("div", "chips");
      r.appendChild(btn(T("Opnieuw"), "primary small", function () { PR.dt = 0; render(); }));
      r.appendChild(btn(T("Volgend gesprek") + " →", "small", function () { PR.ds = (PR.ds + 1) % PRON.DIALOGS.length; PR.dt = 0; render(); }));
      done.appendChild(r);
      w.appendChild(done);
      return w;
    }
    var turn = d.turns[PR.dt];
    var card = el("div", "card");
    card.appendChild(el("div", "nl", L(d.title) + " · " + T("beurt") + " " + (PR.dt + 1) + " / " + d.turns.length));
    card.appendChild(el("div", "nl", T("Partner zegt:")));
    card.appendChild(el("div", "es", turn.say));
    var lr = el("div", "chips");
    lr.appendChild(btn("🔊 " + T("Luister"), "primary small", function () { speak(turn.say); }));
    card.appendChild(lr);
    w.appendChild(card);

    var rc = el("div", "card");
    rc.appendChild(el("div", "nl", T("Jouw antwoord:")));
    var fb = el("div");
    var mic = btn("🎤 " + T("Spreek"), "primary small opname-knop", null);
    var pass = btn(T("Ik heb het gezegd"), "small", function () { PR.dt++; render(); });
    pass.style.display = "none";
    var status = el("span", "note", "");
    var mrow = el("div", "chips");
    mrow.appendChild(mic); mrow.appendChild(status); mrow.appendChild(pass);
    rc.appendChild(mrow);
    mic.onclick = function () {
      // Op de iPhone (en zonder spraakherkenning in de browser) luistert Whisper op het toestel zelf:
      // er gaat dan geen geluid naar Apple of een andere dienst.
      var hoor = (!(window.SpeechRecognition || window.webkitSpeechRecognition) || isIOS()) ? prHearWhisper : prHear;
      if (hoor === prHearWhisper && prWhRec) { prWhRec(); return; }
      mic.disabled = hoor !== prHearWhisper;
      status.textContent = T("Luistert…");
      hoor(function (text) {
        mic.disabled = false; status.textContent = ""; mic.textContent = "🎤 " + T("Spreek");
        fb.innerHTML = "";
        if (text === "geen-model") {
          fb.appendChild(el("div", "note", T("Download het spraakmodel om je antwoord te laten controleren. Je kunt ook 'Ik heb het gezegd' kiezen.")));
          fb.appendChild(whConsentCard());
          pass.style.display = "inline-block";
          return;
        }
        if (text === null) {
          fb.appendChild(el("div", "note", T("Spraakherkenning werkt niet in deze browser. Zeg het hardop en klik op 'Ik heb het gezegd'.")));
          pass.style.display = "inline-block";
          return;
        }
        var score = Math.max.apply(null, turn.ok.map(function (o) { return prSimilar(o, text); }));
        mascotte(score >= 70);
        if (score >= 70) {
          fb.appendChild(el("div", "good", T("Goed gezegd ✓")));
          fb.appendChild(el("div", "heard", T("Herkend") + ": " + text));
          fb.appendChild(btn(T("Volgende beurt") + " →", "primary small", function () { PR.dt++; render(); }));
        } else {
          fb.appendChild(el("div", "bad", T("Nog niet helemaal. Probeer opnieuw of kijk naar het voorbeeld.")));
          fb.appendChild(el("div", "heard", T("Herkend") + ": " + text));
        }
      }, mic);
    };
    rc.appendChild(fb);
    var ex = el("div", "chips");
    ex.appendChild(btn(T("Toon voorbeeld"), "small", function () { fb.innerHTML = ""; fb.appendChild(el("div", "nl", T("Voorbeeld") + ": " + turn.model)); }));
    ex.appendChild(btn(T("Overslaan"), "small", function () { PR.dt++; render(); }));
    ex.appendChild(btn(T("Ander gesprek"), "small", function () { PR.ds = (PR.ds + 1) % PRON.DIALOGS.length; PR.dt = 0; render(); }));
    rc.appendChild(ex);
    w.appendChild(rc);
    return w;
  }

  // Luisteren met Whisper op het toestel: eerste tik start de opname, tweede tik (Stop) zet hem om in tekst.
  // cb(tekst), cb(null) als het niet lukt, cb("geen-model") als het spraakmodel nog niet gedownload is.
  var prWhRec = null;
  function prHearWhisper(cb, micBtn) {
    prStartRecording(function (url, blob) {
      prWhRec = null;
      if (!store.get("whModel", null)) { cb("geen-model"); return; }
      whLoad().then(function () { return whDecode(blob); }).then(function (pcm) {
        var peak = 0, i;
        for (i = 0; i < pcm.length; i++) { var a = Math.abs(pcm[i]); if (a > peak) peak = a; }
        if (peak > 0 && peak < 0.9) { var f = 0.9 / peak; for (i = 0; i < pcm.length; i++) pcm[i] *= f; }
        return whRun(pcm);
      }).then(function (text) {
        text = String(text || "").trim();
        cb(!text || /^[\[(*]|^m[uú]si[ck]a?\W*$|musique|subt[ií]tulo/i.test(text) ? null : text);
      }).catch(function () { cb(null); });
    }).then(function (ok) {
      if (!ok) { prWhRec = null; cb(null); return; }
      prWhRec = function () { prStopRecording(); };
      if (micBtn) micBtn.textContent = "■ " + T("Stop");
    });
  }

  function prLogView() {
    var w = el("div");
    var entries = store.get("uitspraakLog", []);
    if (!entries.length) { w.appendChild(el("div", "card", T("Nog geen oefeningen opgeslagen. Sterren geven na een oefening vult dit overzicht."))); return w; }
    var byKind = {};
    entries.forEach(function (e) { (byKind[e.kind] = byKind[e.kind] || []).push(e.stars); });
    var card = el("div", "card");
    Object.keys(byKind).forEach(function (k) {
      var arr = byKind[k];
      var avg = (arr.reduce(function (a, b) { return a + b; }, 0) / arr.length).toFixed(1);
      card.appendChild(el("div", "", k + ": " + arr.length + "×, " + T("gemiddeld") + " " + avg + "/5"));
    });
    w.appendChild(card);
    var recent = el("div", "card");
    entries.slice(-15).reverse().forEach(function (e) {
      recent.appendChild(el("div", "nl", new Date(e.t).toLocaleDateString() + " · " + e.kind + " · " + e.item + " · " + e.stars + "/5"));
    });
    w.appendChild(recent);
    w.appendChild(btn(T("Wis voortgang uitspraak"), "small", function () { store.set("uitspraakLog", []); render(); }));
    return w;
  }

  function viewUitspraak() {
    var w = el("div");
    w.appendChild(el("div", "note", T("Luister, herhaal, neem op, vergelijk en beoordeel jezelf. Het tempo stel je in bij Instellingen.")));
    w.appendChild(prSubTabs());
    var views = { pairs: prPairs, shadow: prShadow, rr: prRR, dlg: prDialog, log: prLogView };
    w.appendChild(views[PR.sub]());
    return w;
  }

  // ---------- Opbouw van de pagina ----------
  // ---------- Webshop: eigen pagina (vrijwillige donatie), laatste knop in de onderste balk ----------
  function viewShop() {
    var w = el("div", "shop-page");
    // Terug naar Info: de webshop hoort bij geen tab, dus zonder deze knop zit je vast.
    var terug = btn("← Info", "small shop-terug", function () { go("info"); });
    terug.id = "shopTerug";
    w.appendChild(terug);
    var img = el("img", "shop-cup");
    img.src = "img/koffiekopje.png";
    img.alt = L(m("Een kopje koffie", "A cup of coffee", "Eine Tasse Kaffee", "Une tasse de café"));
    w.appendChild(img);
    w.appendChild(el("p", "", L(m(
      "Vind je de app nuttig? Dan kun je de ontwikkelaar een kop koffie aanbieden voor 1,99 euro. Dat is vrijwillig.",
      "Do you find the app useful? You can buy the developer a coffee for 1.99 euro. This is voluntary.",
      "Findest du die App nützlich? Du kannst dem Entwickler einen Kaffee für 1,99 Euro spendieren. Das ist freiwillig.",
      "Vous trouvez l'application utile ? Vous pouvez offrir un café au développeur pour 1,99 euro. C'est facultatif."))));
    var shopA = el("a", "btn primary", L(m("Open de webshop", "Open the shop", "Zum Webshop", "Ouvrir la boutique")));
    shopA.href = "webshop.html";
    w.appendChild(shopA);
    return w;
  }

  var VIEWS = {
    zinnen: viewZinnen, onderwerpen: viewOnderwerpen, vastlopen: viewVastlopen, nood: viewNood,
    bouwen: viewBouwen, reageren: viewPerWerkwoord, leren: viewLeren,
    regels: viewRegels, gesprek: viewGesprek, uitspraak: viewUitspraak, info: viewInfo, shop: viewShop,
    mijnzinnen: viewMijnZinnen, vandaag: viewVandaag, leerpad: viewLeerpad, naslag: viewNaslag, camera: viewCamera
  };

  // Vlaggen als SVG (overal gelijk; geen emoji nodig). Spaans is altijd rood-geel-rood.
  var FLAG_BANDS = {
    nl: { dir: "h", c: ["#AE1C28", "#FFFFFF", "#21468B"] },
    de: { dir: "h", c: ["#000000", "#DD0000", "#FFCE00"] },
    fr: { dir: "v", c: ["#002395", "#FFFFFF", "#ED2939"] },
    es: { dir: "h", c: ["#AA151B", "#F1BF00", "#AA151B"] }
  };
  function flagInner(code, w, h) {
    if (code === "en") {
      return '<rect width="' + w + '" height="' + h + '" fill="#012169"/>' +
        '<path d="M0,0 L' + w + ',' + h + ' M' + w + ',0 L0,' + h + '" stroke="#FFFFFF" stroke-width="' + (h * 0.2) + '"/>' +
        '<path d="M0,0 L' + w + ',' + h + ' M' + w + ',0 L0,' + h + '" stroke="#C8102E" stroke-width="' + (h * 0.07) + '"/>' +
        '<path d="M' + (w / 2) + ',0 V' + h + ' M0,' + (h / 2) + ' H' + w + '" stroke="#FFFFFF" stroke-width="' + (h * 0.33) + '"/>' +
        '<path d="M' + (w / 2) + ',0 V' + h + ' M0,' + (h / 2) + ' H' + w + '" stroke="#C8102E" stroke-width="' + (h * 0.2) + '"/>';
    }
    var f = FLAG_BANDS[code] || FLAG_BANDS.nl, out = "", i;
    for (i = 0; i < 3; i++) {
      if (f.dir === "h") out += '<rect x="0" y="' + (i * h / 3) + '" width="' + w + '" height="' + (h / 3 + 0.5) + '" fill="' + f.c[i] + '"/>';
      else out += '<rect x="' + (i * w / 3) + '" y="0" width="' + (w / 3 + 0.5) + '" height="' + h + '" fill="' + f.c[i] + '"/>';
    }
    if (code === "es") { // Spanje: geel midden is breder
      out = '<rect width="' + w + '" height="' + h + '" fill="#AA151B"/><rect y="' + h * 0.25 + '" width="' + w + '" height="' + h * 0.5 + '" fill="#F1BF00"/>';
    }
    return out;
  }
  function flagSVG(code, w, h) {
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" aria-hidden="true">' + flagInner(code, w, h) + '</svg>';
  }

  // Logo: ring in de kleuren van alle talen met SP in schrijfletters (als pad, dus overal gelijk).
  // Het kleine label rechtsonder toont de gekozen taal; een tik opent het taalmenu.
  var LOGO_INNER = '<path d="M54.19,13.24 A37,37 0 0 1 83.67,34.66" fill="none" stroke="#D52B1E" stroke-width="6.5" stroke-linecap="round"/><path d="M86.26,42.62 A37,37 0 0 1 75.00,77.28" fill="none" stroke="#FCD116" stroke-width="6.5" stroke-linecap="round"/><path d="M68.22,82.20 A37,37 0 0 1 31.78,82.20" fill="none" stroke="#009E49" stroke-width="6.5" stroke-linecap="round"/><path d="M25.00,77.28 A37,37 0 0 1 13.74,42.62" fill="none" stroke="#0052B4" stroke-width="6.5" stroke-linecap="round"/><path d="M16.33,34.66 A37,37 0 0 1 45.81,13.24" fill="none" stroke="#1a1a1a" stroke-width="6.5" stroke-linecap="round"/><path d="M21.54 81.79Q17.08 81.79 12.89 80.27Q8.7 78.74 5.81 75.62Q2.92 72.51 2.37 67.83Q1.86 63.68 3.41 61.37Q4.97 59.05 7.61 58.14Q10.24 57.22 12.84 57.22Q10.71 59.81 9.78 62.56Q8.85 65.31 9.15 67.8Q9.46 70.42 11.07 72.67Q12.67 74.93 15.51 76.34Q18.35 77.75 22.37 77.75Q25.73 77.75 28.86 76.59Q31.98 75.44 33.8 73.16Q35.62 70.88 35.2 67.41Q34.83 64.3 32.77 62.06Q30.7 59.81 27.66 58.02Q24.62 56.23 21.3 54.59Q17.97 52.95 14.92 51.03Q11.87 49.11 9.78 46.61Q7.68 44.1 7.25 40.58Q6.88 37.45 8.02 33.9Q9.16 30.36 11.68 27.23Q14.21 24.1 18.09 22.15Q21.98 20.21 27.02 20.21Q32.28 20.21 34.69 22.42Q37.09 24.63 37.52 28.22Q37.85 31.01 37.25 34.23Q36.66 37.44 35.59 40.35Q34.52 43.25 33.47 45.31Q31.74 44.93 30.79 43.98Q29.83 43.02 29.64 41.42Q29.45 39.82 29.87 37.83Q30.3 35.85 30.89 33.71Q31.48 31.58 31.9 29.56Q32.37 27.53 32.14 26.01Q31.98 24.63 31.08 23.87Q30.19 23.11 27.72 23.11Q24.08 23.11 21.22 24.71Q18.36 26.31 16.42 28.76Q14.47 31.22 13.56 33.92Q12.66 36.62 12.92 38.83Q13.25 41.57 15.24 43.53Q17.24 45.49 20.21 47.08Q23.18 48.67 26.47 50.27Q29.75 51.88 32.77 53.88Q35.79 55.88 37.88 58.61Q39.97 61.35 40.44 65.27Q40.92 69.28 39.49 72.37Q38.07 75.38 35.27 77.48Q32.46 79.58 28.9 80.69Q25.33 81.79 21.54 81.79ZM52.9 81.79Q50.61 81.79 48.44 80.57Q46.27 79.35 46.04 77.44Q45.93 76.45 46.13 75.31Q46.34 74.16 46.52 73.17Q48.02 65.92 49.33 59.62Q50.63 53.33 52.03 47.49Q53.43 41.65 55.05 35.77Q56.67 29.9 58.8 23.49Q55.98 24.1 54.03 25.05Q52.08 26.01 50.87 26.73Q49.66 27.46 49.05 27.46Q48.67 27.46 47.88 26.92Q47.09 26.39 46.48 25.7Q45.86 25.01 45.79 24.48Q47.82 23.56 50.56 22.57Q53.31 21.58 56.58 20.89Q59.86 20.21 63.22 20.21Q66.8 20.21 70.66 21.16Q74.51 22.11 77.9 23.98Q81.29 25.85 83.58 28.64Q85.86 31.42 86.3 35.16Q86.79 39.21 85.31 42.11Q83.82 45.01 81.05 46.99Q78.27 48.98 74.91 50.2Q71.54 51.42 68.14 52.03Q64.74 52.64 62.02 52.87Q59.3 53.1 57.93 53.1H57.47Q56.24 60.65 55.08 68.17Q53.92 75.69 52.9 81.79ZM57.87 50.73Q62.11 50.43 66.25 49.28Q70.38 48.14 73.61 46.12Q76.84 44.09 78.58 41.04Q80.31 37.99 79.82 33.94Q79.37 30.13 77.06 27.76Q74.75 25.4 71.44 24.17Q68.13 22.95 64.61 22.88Q62.5 28.22 60.86 35.51Q59.21 42.8 57.87 50.73Z" fill="#1b1b1b" stroke="#ffffff" stroke-width="3.2" stroke-linejoin="round" paint-order="stroke"/>';
  function renderLogo() {
    document.getElementById("logo").innerHTML =
      '<img class="logo-img" src="icons/logo.png" alt="" width="52" height="52">' +
      '<span class="logolang">' + lang.toUpperCase() + '</span>';
  }

  // Systeem: volgt de donkere modus van de telefoon (dan het subtiele donkere thema, zonder neonbuis)
  function effectiveTheme() {
    if (theme !== "systeem") return theme;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "donker" : "standaard";
  }

  function applyStatic() {
    document.documentElement.lang = lang;
    // Nood-stand: op de Nood-pagina valt de app terug op de kale basisvorm (geen thema, landskleuren,
    // banner of andere knoppen), zodat niets kan afleiden. Terug via de knop bovenaan naar Info.
    var noodStand = S.tab === "nood" && !S.build;
    document.body.classList.toggle("nood-modus", noodStand);
    document.body.classList.toggle("speels", !noodStand);
    document.body.setAttribute("data-taal", lang);
    if (noodStand) document.body.removeAttribute("data-lang"); else document.body.setAttribute("data-lang", lang);
    document.querySelectorAll("[data-i18n]").forEach(function (n) { n.textContent = T(n.getAttribute("data-i18n")); });
    document.querySelectorAll("[data-i18n-aria]").forEach(function (n) { n.setAttribute("aria-label", T(n.getAttribute("data-i18n-aria"))); });
    document.querySelectorAll("[data-ph]").forEach(function (n) { n.placeholder = T(n.getAttribute("data-ph")); });
    document.getElementById("langSel").value = lang;
    document.getElementById("themeSel").value = theme;
    setTeken();
    nivInst();
    if (document.getElementById("genSel")) document.getElementById("genSel").value = partnerGenderSetting();
    if (document.getElementById("ownGenSel")) document.getElementById("ownGenSel").value = store.get("eigenGeslacht", "m") === "f" ? "f" : "m";
    var eff = effectiveTheme();
    document.body.classList.toggle("cafe", eff === "cafe" && !noodStand);
    // Het café-thema heet in de banner "Business Café"
    var ttlEl = document.querySelector("header.top h1");
    if (ttlEl) { var ttlTxt = T("SpeechPartner.Spanish"); if (eff === "cafe") ttlEl.textContent = "Business Café"; else if (/^\w+\.\w+$/.test(ttlTxt)) { ttlEl.innerHTML = '<span class="t-naam">' + ttlTxt.split(".")[0] + '</span> <span class="t-taal">' + ttlTxt.split(".")[1] + "</span>"; } else ttlEl.textContent = ttlTxt; }
    ["ijs", "jungle", "ruimte", "donker"].forEach(function (t) { document.body.classList.toggle("th-" + t, eff === t && !noodStand); });
    if (typeof ACHTERGROND !== "undefined" && !window.SP_ZUINIG) ACHTERGROND.set(eff === "standaard" ? "standaard-" + lang : eff);
    renderLogo();
  }

  function updateMic() {
    var b = document.getElementById("mbtn");
    var label = S.listening ? T("Stop") : L(m("Laat de ander iets in het Spaans zeggen: het komt in Gesprek, met de vertaling", "Let the other person say something in Spanish: it goes to Conversation, with the translation", "Lass die andere Person etwas auf Spanisch sagen: es kommt ins Gespräch, mit Übersetzung", "Laisse l'autre dire quelque chose en espagnol : ça va dans Conversation, avec la traduction"));
    if (S.listening) b.textContent = "⏹"; else b.innerHTML = "🎤<span class=\"mic-taal\">" + (typeof DOELC !== "undefined" ? DOELC : "es").toUpperCase() + "</span>";
    b.classList.toggle("rec", S.listening);
    b.title = label;
    b.setAttribute("aria-label", label);
    var out = document.getElementById("transOut");
    if (S.listening && S.tab !== "gesprek") {
      out.hidden = false;
      out.innerHTML = "";
      var lm = el("div", "bad listen-msg", "● " + L(m("Luistert naar Spaans… Daarna zie je het in Gesprek, met de vertaling.", "Listening for Spanish… Then you'll see it in Conversation, with the translation.", "Hört auf Spanisch… Danach siehst du es im Gespräch, mit Übersetzung.", "Écoute l'espagnol… Ensuite tu le vois dans Conversation, avec la traduction.")));
      out.appendChild(lm);
    } else if (out.querySelector && out.querySelector(".listen-msg")) {
      out.innerHTML = "";
      out.hidden = true;
    }
  }

  function render() {
    document.body.classList.toggle("op-gesprek", S.tab === "gesprek" && gMode() !== "oefen");
    applyStatic();
    renderNav();
    var view = document.getElementById("view");
    view.innerHTML = "";
    if (S.tab === "vastlopen") { S.tab = "zinnen"; S.zinVast = true; }
    var dt = S.build ? null : deelTabs();
    if (dt) view.appendChild(dt);
    onthoudDeel();
    view.appendChild(S.build ? viewBuilder() : VIEWS[S.tab]());
    prAan = true; prStraks();
    if (/[?&]rustig=1/.test(location.search)) document.body.classList.add("rustig");   // voorbeeld van een rustiger ontwerp
    var mp = meldPagina(); if (mp) view.appendChild(mp);   // 5.5: overal een fout kunnen melden
    if (mp && view.querySelector(".btn.vlag")) { var mk = mp.querySelector(".meld-knop"); if (mk) mk.textContent = "⚑ " + L(m("Iets anders melden", "Report something else", "Etwas anderes melden", "Signaler autre chose")); }
    if (S.vlag) view.appendChild(vlagSheet());   // 5.6: een foute vertaling melden via het vlaggetje
    paginaVraagteken(view);
    updateMic();
    if (typeof BERG !== "undefined") { BERG.zet(lang, BERG_DOEL); bergInst(); }
    meldInst();
  }

  // ---------- Uitleg per pagina: "?" rechtsboven op de pagina ----------
  // Een tik op het vraagteken opent een kaart met wat je op deze pagina kunt doen (de korte omschrijving en de punten
  // uit het overzicht van de Info-pagina) en stap voor stap hoe het werkt (de hulptekst van die pagina). Sluiten met het
  // kruisje, met Esc of met een tik naast de kaart.
  function paginaGids(tab) {
    var cur = TABS.filter(function (t) { return t[0] === tab; })[0];
    if (!cur) return null;
    var naam = cur[1];
    var g = TAB_GUIDE.filter(function (x) { return x.n.nl === naam; })[0];
    var stappen = (typeof HELP_GUIDE !== "undefined" ? HELP_GUIDE : []).filter(function (sec) {
      var t = sec.t.nl;
      if (typeof DOELTAAL !== "undefined" && DOELTAAL.vervalt && DOELTAAL.vervalt(sec.t)) return false;
      return t === naam || t.indexOf(naam + ": ") === 0;
    });
    if (!g && !stappen.length) return null;
    return { naam: naam, g: g, stappen: stappen };
  }
  function sluitPaginaGids() {
    var o = document.getElementById("paginaGids");
    if (o) o.parentNode.removeChild(o);
    document.removeEventListener("keydown", gidsEsc);
  }
  function gidsEsc(e) { if (e.key === "Escape") sluitPaginaGids(); }
  // Laat punten weg die (bijna) hetzelfde zeggen als een eerder punt: vergelijkt de belangrijke woorden van de Nederlandse tekst
  var GIDS_STOP = " de het een en of je jij u op in om te van met als dan die dat dit is zijn wordt naar bij voor ook nog er aan je kunt kun tik tikt hier daar alle elke";
  function gidsWoorden(t) {
    return String(t || "").toLowerCase().replace(/[^a-zà-ÿ0-9 ]+/g, " ").split(/\s+/).filter(function (w) { return w.length > 2 && GIDS_STOP.indexOf(" " + w + " ") < 0; });
  }
  function gidsUniek(lijst) {
    var uit = [], sets = [];
    lijst.forEach(function (st) {
      var w = gidsWoorden(st.nl);
      var dubbel = sets.some(function (o) {
        var n = w.filter(function (x) { return o.indexOf(x) >= 0; }).length;
        return w.length && o.length && n / Math.min(w.length, o.length) >= 0.6;
      });
      if (!dubbel) { uit.push(st); sets.push(w); }
    });
    return uit;
  }
  function toonPaginaGids(tab) {
    sluitPaginaGids();
    var pg = paginaGids(tab);
    if (!pg) return;
    var ov = el("div", "gids-achter");
    ov.id = "paginaGids";
    ov.onclick = function (e) { if (e.target === ov) sluitPaginaGids(); };
    var k = el("div", "gids-kaart");
    k.setAttribute("role", "dialog"); k.setAttribute("aria-modal", "true");
    var kop = el("div", "gids-kop");
    var titel = el("h2", "", T(pg.naam));
    titel.id = "gidsTitel"; k.setAttribute("aria-labelledby", "gidsTitel");
    kop.appendChild(titel);
    var x = el("button", "gids-sluit", "✕");
    x.type = "button"; x.setAttribute("aria-label", T("Sluiten"));
    x.onclick = sluitPaginaGids;
    kop.appendChild(x);
    k.appendChild(kop);
    // Kort en zonder dubbele uitleg: wat de pagina is, de vaste punten uit de tabbladuitleg (of anders de stappen),
    // en op Gesprek alleen de stappen van het onderdeel dat open staat (Chat, Tolkmodus of Oefenen).
    // De volledige handleiding staat in Info.
    var mag = function (st) { return !(typeof DOELTAAL !== "undefined" && DOELTAAL.vervalt && DOELTAAL.vervalt(st)); };
    if (pg.g) k.appendChild(el("p", "gids-wat", L(pg.g.w)));
    var hoofd = pg.stappen.filter(function (sec) { return sec.t.nl === pg.naam; })[0];
    var punten = gidsUniek(((pg.g && pg.g.k && pg.g.k.length) ? pg.g.k : (hoofd ? hoofd.s : [])).filter(mag));
    if (punten.length) {
      k.appendChild(el("h3", "", T("Zo gebruik je deze pagina")));
      var ol = el("ol", "help-steps gids-lijst");
      punten.forEach(function (st) { ol.appendChild(el("li", "", L(st))); });
      k.appendChild(ol);
    }
    var deelNaam = tab === "gesprek" ? { chat: "Gesprek: een gesprek voeren", oefen: "Gesprek: oefenen" }[gMode()] : null;
    var deel = deelNaam ? pg.stappen.filter(function (sec) { return sec.t.nl === deelNaam; })[0] : null;
    if (deel) {
      var eigen = gidsUniek(punten.concat(deel.s.filter(mag))).slice(punten.length);
      if (eigen.length) {
        k.appendChild(el("h3", "", L(deel.t).replace(/^[^:]+:\s*/, "").replace(/^./, function (c) { return c.toUpperCase(); })));
        var ol2 = el("ol", "help-steps gids-deel");
        eigen.forEach(function (st) { ol2.appendChild(el("li", "", L(st))); });
        k.appendChild(ol2);
      }
    }
    var meer = btn(T("Meer uitleg in Info"), "small gids-meer", function () { sluitPaginaGids(); go("info"); });
    k.appendChild(meer);
    ov.appendChild(k);
    document.body.appendChild(ov);
    document.addEventListener("keydown", gidsEsc);
    x.focus();
  }
  function paginaVraagteken(view) {
    var tab = S.build ? "bouwen" : (S.tab === "zinnen" && S.zinVast ? "vastlopen" : S.tab);
    if (!paginaGids(tab)) return;
    var b = el("button", "pagina-hulp", "?");
    b.type = "button";
    b.setAttribute("aria-label", T("Uitleg over deze pagina"));
    b.onclick = function () { toonPaginaGids(tab); };
    view.insertBefore(b, view.firstChild);
  }

  // ---------- Instellingen als menu: zes groepen, elk op een eigen pagina ----------
  // Nieuwe instelling? Zet de rij in index.html in de juiste <section class="set-blad">.
  var SET_GROEP = {
    taal: ["🌐", m("Taal en weergave", "Language and display", "Sprache und Anzeige", "Langue et affichage")],
    leren: ["🎓", m("Leren en gesprekken", "Learning and conversations", "Lernen und Gespräche", "Apprentissage et conversations")],
    stem: ["🔊", m("Geluid en stem", "Sound and voice", "Ton und Stimme", "Son et voix")],
    toegang: ["♿", m("Toegankelijkheid", "Accessibility", "Bedienungshilfen", "Accessibilité")],
    offline: ["📥", m("Offline en downloads", "Offline and downloads", "Offline und Downloads", "Hors ligne et téléchargements")],
    gegevens: ["🔒", m("Gegevens en privacy", "Data and privacy", "Daten und Datenschutz", "Données et confidentialité")]
  };
  var SET_SUB = { meld: m("Foutmeldingen", "Error reports", "Fehlermeldungen", "Signalements"), mijn: m("Mijn gegevens", "My data", "Meine Daten", "Mes données"), opnieuw: m("Opnieuw beginnen", "Start over", "Neu anfangen", "Recommencer") };
  // Onder elke groep: wat er nu gekozen is, of wat je er vindt
  function setNu(id) {
    function gekozen(x) { var s = document.getElementById(x), o = s && s.options[s.selectedIndex]; return o ? o.textContent : ""; }
    function aan(x) { var c = document.getElementById(x); return !!(c && c.checked); }
    var ja = L(m("aan", "on", "an", "activé")), nee = L(m("uit", "off", "aus", "désactivé"));
    if (id === "taal") return gekozen("langSel") + " · " + gekozen("themeSel");
    if (id === "leren") return L(m("Niveau, jij en de ander", "Level, you and the other person", "Niveau, du und die andere Person", "Niveau, toi et l'autre personne"));
    if (id === "stem") return L(m("Snelheid", "Speed", "Tempo", "Vitesse")) + " " + document.getElementById("rate").value + "x · " + L(m("natuurlijke stem", "natural voice", "natürliche Stimme", "voix naturelle")) + " " + (aan("piperOk") ? ja : nee);
    if (id === "toegang") return L(m("Gebaren", "Gestures", "Gesten", "Gestes")) + " " + (aan("tikGebaren") ? ja : nee) + " · " + L(m("papegaai", "parrot", "Papagei", "perroquet")) + " " + (aan("papRust") || aan("papPraat") ? ja : nee);
    if (id === "offline") return L(m("Alles downloaden, automatische vertaling", "Download everything, automatic translation", "Alles herunterladen, automatische Übersetzung", "Tout télécharger, traduction automatique"));
    var n = meldLijst().length;
    return L(m("Foutmeldingen", "Error reports", "Fehlermeldungen", "Signalements")) + (n ? " (" + n + ")" : "") + ", " + L(m("exporteren, wissen", "export, delete", "exportieren, löschen", "exporter, effacer"));
  }
  function setTeken() {
    var l = document.getElementById("setLijst"); if (!l) return;
    l.innerHTML = "";
    Object.keys(SET_GROEP).forEach(function (id) {
      var g = SET_GROEP[id], blad = document.querySelector('.set-blad[data-set="' + id + '"]'), b = el("button", "set-item"); b.type = "button"; b.setAttribute("data-naar", id);
      var ic = el("span", "set-ico", g[0]); ic.setAttribute("aria-hidden", "true"); b.appendChild(ic);
      var t = el("span", "set-tx"); t.appendChild(el("b", "", L(g[1]))); t.appendChild(el("span", "set-nu", setNu(id))); b.appendChild(t);
      var p = el("span", "set-pijl", "›"); p.setAttribute("aria-hidden", "true"); b.appendChild(p);
      b.onclick = function () { setNaar(id, true); };
      l.appendChild(b);
      blad.querySelector(".set-titel").textContent = g[0] + " " + L(g[1]);
      var tr = blad.querySelector(".set-terug"); tr.textContent = "← " + T("Instellingen"); tr.onclick = function () { setTeken(); setNaar(null, id); };
    });
    document.querySelectorAll(".set-sub").forEach(function (s) { s.textContent = L(SET_SUB[s.getAttribute("data-sub")]); });
  }
  // Naar een groep, of terug naar het menu (null). focus: na een tik gaat de focus mee (schermlezer en toetsenbord)
  function setNaar(id, focus) {
    var p = document.getElementById("settings"), menu = document.getElementById("setMenu"); if (!menu) return;
    menu.hidden = !!id;
    document.querySelectorAll(".set-blad").forEach(function (b) { b.hidden = b.getAttribute("data-set") !== id; });
    p.scrollTop = 0;
    var f = !focus ? null : id ? p.querySelector('.set-blad[data-set="' + id + '"] .set-titel') : p.querySelector('[data-naar="' + focus + '"]');
    if (f) f.focus({ preventScroll: true });
  }

  // ---------- Instellingen en vertaalvak koppelen ----------
  function setup() {
    applyStatic();

    var rateEl = document.getElementById("rate");
    var rateVal = document.getElementById("rateVal");
    rateEl.value = String(rate);
    rateVal.textContent = String(rate);
    rateEl.addEventListener("input", function () {
      rate = parseFloat(rateEl.value);
      rateVal.textContent = rateEl.value;
      store.set("rate", rate);
    });

    // Stem van voorlezen: 'Automatisch' kiest de beste beschikbare, of je kiest zelf een Spaanse stem
    var vSel = document.getElementById("voiceSel");
    if (vSel) {
      var fillVoices = function () {
        var cur = store.get("stem", "");
        vSel.innerHTML = "";
        vSel.appendChild(el("option", "", T("Automatisch (beste stem)")));
        vSel.firstChild.value = "";
        spanishVoices().forEach(function (v) {
          var o = el("option", "", v.name + " (" + v.lang + ")");
          o.value = v.name;
          vSel.appendChild(o);
        });
        vSel.value = cur;
      };
      vSel.addEventListener("change", function () { store.set("stem", vSel.value); });
      fillVoices();
      if (window.speechSynthesis) speechSynthesis.onvoiceschanged = fillVoices;
    }

    document.getElementById("langSel").addEventListener("change", function (e) {
      lang = e.target.value;
      store.set("lang", lang);
      S.lShow = false;
      render();
      if (!document.getElementById("transOut").hidden) showTranslation();
    });
    if (document.getElementById("ownGenSel")) document.getElementById("ownGenSel").addEventListener("change", function (e) {
      store.set("eigenGeslacht", e.target.value === "f" ? "f" : "m");
      if (typeof ZELF !== "undefined") { ZELF.zet(e.target.value === "f"); render(); }
      if (!document.getElementById("transOut").hidden) showTranslation();
    });
    if (document.getElementById("genSel")) document.getElementById("genSel").addEventListener("change", function (e) {
      store.set("partnerGender", e.target.value);
      render();
    });
    if (window.matchMedia) {
      var darkQ = window.matchMedia("(prefers-color-scheme: dark)");
      var onScheme = function () { if (theme === "systeem") applyStatic(); };
      if (darkQ.addEventListener) darkQ.addEventListener("change", onScheme); else if (darkQ.addListener) darkQ.addListener(onScheme);
    }
    document.getElementById("themeSel").addEventListener("change", function (e) {
      theme = e.target.value;
      store.set("theme", theme);
      applyStatic();
    });
    // Taalopties schuiven onder de koptekst uit: via het logo, de vlag of het instellingenwiel.
    setTeken(); setNaar(null);
    function toggleSettings() {
      var p = document.getElementById("settings");
      var open = !p.classList.contains("open");
      if (open) { setTeken(); setNaar(null); }          // altijd beginnen bij het menu
      p.classList.toggle("open", open);
      p.setAttribute("aria-hidden", open ? "false" : "true");
      document.getElementById("setBtn").classList.toggle("on", open);
    }
    document.getElementById("setBtn").onclick = toggleSettings;
    // Klik of tik je ergens anders (ook op een andere knop), dan sluiten de instellingen weer
    document.addEventListener("click", function (e) {
      var p = document.getElementById("settings");
      if (!p.classList.contains("open")) return;
      if (p.contains(e.target) || document.getElementById("setBtn").contains(e.target)) return;
      p.classList.remove("open");
      p.setAttribute("aria-hidden", "true");
      document.getElementById("setBtn").classList.remove("on");
    }, true);
    // Het ?-knopje in de banner opent Info; nog eens tikken brengt je terug naar de vorige pagina
    document.getElementById("infoBtn").onclick = function () { go("info"); };
    // Tik op de titel: terug naar het begin (Zinnen, met de hoofdcategorie open).
    var ttl = document.querySelector("header.top h1");
    if (ttl) {
      ttl.style.cursor = "pointer";
      ttl.onclick = function (e) {
        if (!onTitleText(e)) return;
        S.build = null; S.teach = null; S.listening = false;
        document.getElementById("settings").classList.remove("open");
        go("zinnen");
        window.scrollTo(0, 0);
      };
    }
    // Tik op het logo: klein lijstje met alleen de taalafkortingen.
    var lm = document.getElementById("langMenu"), lg = document.getElementById("logo");
    function closeLangMenu() { lm.hidden = true; lg.setAttribute("aria-expanded", "false"); }
    lg.onclick = function (e) {
      e.stopPropagation();
      if (!lm.hidden) { closeLangMenu(); return; }
      lm.innerHTML = "";
      ["nl", "en", "de", "fr"].forEach(function (code) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "langopt" + (code === lang ? " on" : "");
        b.textContent = code.toUpperCase();
        b.onclick = function (ev) {
          ev.stopPropagation();
          closeLangMenu();
          var sel = document.getElementById("langSel");
          sel.value = code;
          sel.dispatchEvent(new Event("change"));
        };
        lm.appendChild(b);
      });
      lm.hidden = false; lg.setAttribute("aria-expanded", "true");
    };
    document.addEventListener("click", closeLangMenu);
    tweeTik(document.getElementById("resetUnd"), function () { store.set("begrepen", []); render(); });
    // Papegaai vliegt uit zichzelf als de app een tijdje niet wordt gebruikt (standaard aan); speels.js leest data-pap-rust
    var tikG = document.getElementById("tikGebaren");
    if (tikG) { tikG.checked = !!store.get("tikGebaren", false); tikG.onchange = function () { store.set("tikGebaren", tikG.checked); }; }
    var papRust = document.getElementById("papRust");
    document.body.setAttribute("data-pap-rust", store.get("papRust", true) ? "1" : "0");
    if (papRust) {
      papRust.checked = !!store.get("papRust", true);
      papRust.onchange = function () { store.set("papRust", papRust.checked); document.body.setAttribute("data-pap-rust", papRust.checked ? "1" : "0"); };
    }
    // Papegaai zegt iets in een tekstwolkje (lang weg, lang niet geoefend, op reis); standaard aan; speels.js leest data-pap-praat
    var papPraat = document.getElementById("papPraat");
    document.body.setAttribute("data-pap-praat", store.get("papPraat", true) ? "1" : "0");
    if (papPraat) {
      papPraat.checked = !!store.get("papPraat", true);
      papPraat.onchange = function () { store.set("papPraat", papPraat.checked); document.body.setAttribute("data-pap-praat", papPraat.checked ? "1" : "0"); };
    }
    // Natuurlijke stem (Piper): alleen na toestemming
    var pOk = document.getElementById("piperOk");
    if (window.PiperTTS && PiperTTS.setAllowed) PiperTTS.setAllowed(!ZUINIG && !!store.get("piperOk", false));
    zuinigInstelling();
    if (pOk) {
      pOk.checked = !!store.get("piperOk", false);
      pOk.onchange = function () { store.set("piperOk", pOk.checked); if (window.PiperTTS && PiperTTS.setAllowed) PiperTTS.setAllowed(pOk.checked); if (pOk.checked) piperDownload(); else piperStatus(""); };
    }
    // Download van de natuurlijke stem zichtbaar maken: voortgang in procenten, daarna klaar of mislukt
    function piperStatus(t) { var st = document.getElementById("piperStatus"); if (!st) return; st.textContent = t; st.hidden = !t; }
    function piperDownload() {
      if (!window.PiperTTS || !PiperTTS.prepare) return;
      if (PiperTTS.isReady("es")) { piperStatus(T("De natuurlijke stem is klaar.")); return; }
      piperStatus(T("Natuurlijke stem downloaden…") + " 0%");
      PiperTTS.prepare("es", function (f) {
        piperStatus(T("Natuurlijke stem downloaden…") + " " + Math.round(f * 100) + "%");
      }, function (ok) {
        piperStatus(ok ? T("De natuurlijke stem is klaar.") : T("Downloaden is mislukt. Controleer je internet en zet het vinkje opnieuw aan."));
        if (!ok && pOk) { pOk.checked = false; store.set("piperOk", false); PiperTTS.setAllowed(false); }
      });
    }
    if (store.get("piperOk", false) && !ZUINIG) piperDownload();
    // Automatische vertaling (vertaalmodel op het toestel): alleen na toestemming
    var bOk = document.getElementById("bergOk");
    if (bOk) bOk.onchange = function () {
      store.set("bergOk", bOk.checked);
      if (bOk.checked) bergDownload();
      bergInst();
    };
    // Klaar voor offline: alle downloads in één stap
    var kvo = document.getElementById("offlineAlles");
    if (kvo) kvo.onclick = function () {
      var oud = document.getElementById("offlineKaart"); if (oud) { oud.parentNode.removeChild(oud); return; }
      var kk = el("div", "offline-inst"); kk.id = "offlineKaart";
      kk.appendChild(offlineBlok(function () { if (kk.parentNode) kk.parentNode.removeChild(kk); }));
      kvo.parentNode.insertBefore(kk, kvo.nextSibling);
    };
    // Introductie bij de eerste opening (na het openingsbeeld)
    // ?hub=1: geopend vanuit de hoofdpagina; de introductie gaat daar verder, ook als hij eerder al gedaan is
    var vanHub = /[?&]hub=1\b/.test(location.search);
    if (vanHub) { try { history.replaceState(null, "", location.pathname + location.hash); } catch (e) {} }
    (function wachtIntro() {
      if (!vanHub && (store.get("introKlaar", false) || !firstVisit)) return;
      if (document.getElementById("spSplash")) { setTimeout(wachtIntro, 250); return; }
      introStart(vanHub ? { hub: true } : null);
    })();
    // Foutmeldingen: versturen en wissen bij Instellingen, herinnering om 18:50
    var mV = document.getElementById("meldVerstuur"), mW = document.getElementById("meldWis"), mWArm = 0;
    if (mV) mV.onclick = meldVerstuur;
    if (mW) mW.onclick = function () {
      if (Date.now() - mWArm > 5000) { mWArm = Date.now(); mW.textContent = T("Tik nogmaals om de foutmeldingen te wissen"); return; }
      store.set("meldingen", []); mW.textContent = T("Wis foutmeldingen"); meldInst();
    };
    meldInst(); meldPlan(); setTimeout(meldHerinner, 3000);
    document.addEventListener("visibilitychange", function () { if (!document.hidden) { meldPlan(); meldHerinner(); } });
    // Eigen gegevens exporteren (JSON-bestand) of allemaal wissen. Alleen de gegevens van deze app:
    // de vijf apps delen één website, maar elk heeft een eigen voorvoegsel in de opslag.
    var MYPFX = typeof PFX !== "undefined" ? PFX : "ti_";
    function eigenSleutels() {
      var ks = [];
      for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf(MYPFX) === 0) ks.push(k); }
      return ks;
    }
    if (document.getElementById("exportData")) document.getElementById("exportData").onclick = function () {
      var data = {};
      eigenSleutels().forEach(function (k) { var v = localStorage.getItem(k); try { v = JSON.parse(v); } catch (e) {} data[k.slice(MYPFX.length)] = v; });
      var blob = new Blob([JSON.stringify({ app: document.title, versie: APP_VERSION, datum: new Date().toISOString(), gegevens: data }, null, 2)], { type: "application/json" });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob); a.download = "speechpartner-gegevens.json";
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    };
    var wipeB = document.getElementById("wipeAll"), wipeArm = 0;
    if (wipeB) wipeB.onclick = function () {
      if (Date.now() - wipeArm > 5000) { wipeArm = Date.now(); wipeB.textContent = T("Tik nogmaals om alles te wissen"); return; }
      eigenSleutels().forEach(function (k) { localStorage.removeItem(k); });
      var her = function () { location.reload(); }; opnWis().then(her, her);
    };
    tweeTik(document.getElementById("resetProg"), function () {
      store.set("gekend", []); S.lIdx = 0; S.lShow = false; S.score = [0, 0]; S.quiz = null; S.rAns = {}; render();
    });

    document.getElementById("vbtn").onclick = showTranslation;
    document.getElementById("vtxt").addEventListener("keydown", function (e) {
      if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); showTranslation(); }
    });
    document.getElementById("mbtn").onclick = function () {
      if (S.listening) stopMic(); else { S.gMicWie = "partner"; startMic(); }
    };
    var cb = document.getElementById("cbtn");
    if (cb) cb.onclick = function () { if (S.listening) stopMic(); if (S.tab === "camera" && camKlaar()) camKies(); else go("camera"); };
    var ci = document.getElementById("camIn");
    if (ci) ci.addEventListener("change", function () { if (ci.files && ci.files[0]) camBestand(ci.files[0]); });

    render();
    showReinstallNotice();
  }

  // Eenmalige melding bij een update waarvoor de app opnieuw op het beginscherm moet
  // Versie waarin de app opnieuw op het beginscherm moet (icoon of naam veranderd)
  function verNum(v) { var p = String(v).split("."); return parseInt(p[0], 10) * 1000 + (parseInt(p[1] || "0", 10)); }
  // Melding alleen voor kopieën die ouder zijn dan een versie waarvoor opnieuw toevoegen nodig is; eenmalig per versie
  function showReinstallNotice() {
    var added = store.get("toegevoegd", null);
    if (added === null) {
      if (!FRESH_COPY) added = "0.0";               // oude kopie zonder vastgelegde versie
      else { store.set("toegevoegd", APP_VERSION); return; }
    }
    var pending = REINSTALL_VERSIONS.filter(function (v) { return verNum(v) > verNum(added) && !store.get("nieuw-" + v, false); });
    if (!pending.length) return;
    var box = el("div", "card reinstall-note");
    box.setAttribute("role", "dialog");
    // Tekst in de taal van de telefoon, met de stap voor de browser die de gebruiker heeft (speels.js); anders de vaste tekst
    var tm = null; try { tm = window.THUIS_MELDING ? window.THUIS_MELDING() : null; } catch (e) { tm = null; }
    if (tm && tm.titel && tm.tekst) {
      box.appendChild(el("div", "sec-title", tm.titel));
      box.appendChild(el("div", "", tm.tekst));
      var ok = el("button", "btn primary", tm.ok);
    } else {
      box.appendChild(el("div", "sec-title", L(m("Nieuwe versie: zet de app opnieuw op je beginscherm", "New version: put the app on your home screen again", "Neue Version: lege die App erneut auf deinen Home-Bildschirm", "Nouvelle version : remets l'app sur ton écran d'accueil"))));
      box.appendChild(el("div", "", L(m(
        "Verwijder het oude icoon: houd het ingedrukt en kies 'App verwijderen'. Open daarna deze pagina in Safari, tik op Deel en kies 'Zet op beginscherm'. Zo heb je de nieuwste versie.",
        "Remove the old icon: press and hold it and choose 'Remove App'. Then open this page in Safari, tap Share and choose 'Add to Home Screen'. That gives you the latest version.",
        "Entferne das alte Symbol: halte es gedrückt und wähle 'App entfernen'. Öffne dann diese Seite in Safari, tippe auf Teilen und wähle 'Zum Home-Bildschirm'. So hast du die neueste Version.",
        "Supprime l'ancienne icône : maintiens-la appuyée et choisis « Supprimer l'app ». Ouvre ensuite cette page dans Safari, touche Partager et choisis « Sur l'écran d'accueil ». Tu auras ainsi la dernière version."))));
      var ok = el("button", "btn primary", L(m("Begrepen", "Got it", "Verstanden", "Compris")));
    }
    ok.type = "button";
    ok.onclick = function () { pending.forEach(function (v) { store.set("nieuw-" + v, true); }); box.parentNode && box.parentNode.removeChild(box); };
    box.appendChild(ok);
    document.body.appendChild(box);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setup(); merkHerstel(); });
  else { setup(); merkHerstel(); }

  // Offline werken via de service worker
  // Automatisch bijwerken: zodra er een nieuwe versie is, wordt die actief en ververst de pagina zelf.
  // Het vinkje in sessionStorage voorkomt een eindeloze herlaadlus.
  if ("serviceWorker" in navigator) {
    var hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener("controllerchange", function () {
      if (!hadController) { hadController = true; return; }
      try {
        if (sessionStorage.getItem("sp-reloaded") === APP_VERSION) return;
        sessionStorage.setItem("sp-reloaded", APP_VERSION);
      } catch (e) {}
      (function ververs() {
        if (S.listening || S.whLoading || Object.keys(MERK).length || S.convo.length || S.ex || S.tab === "gesprek") { setTimeout(ververs, 5000); return; }
        window.location.reload();
      })();
    });
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").then(function (reg) {
        reg.update().catch(function () {});
        document.addEventListener("visibilitychange", function () {
          if (document.visibilityState === "visible") reg.update().catch(function () {});
        });
      }).catch(function () {});
    });
  }
})();
