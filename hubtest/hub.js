// SpeechPartner hoofdpagina (testversie): één beginpunt voor alle talen.
// Eerste keer: introductie (eigen taal → taal die je wilt leren → doel), daarna opent de gekozen app,
// die de introductie voortzet. Daarna: de ara met de logo's van alle talen; tik op een logo om die app te openen.
(function () {
  "use strict";
  var TALEN = ["nl", "en", "de", "fr", "es"];
  var EIGEN_NAAM = { nl: "Nederlands", en: "English", de: "Deutsch", fr: "Français", es: "Español" };
  // De apps: doeltaal → adres, opslagprefix en of de nieuwe introductie er al in zit
  var APPS = {
    es: { url: "../testversie/", pfx: "gt_", intro: true },
    de: { url: "/German/", pfx: "spde_" },
    fr: { url: "/French/", pfx: "spfr_" },
    en: { url: "/English/", pfx: "spen_" },
    nl: { url: "/Dutch/", pfx: "spnl_" }
  };
  var VOLGORDE = ["es", "de", "fr", "en", "nl"];
  // Naam van elke doeltaal in elke eigen taal
  var DOEL_NAAM = {
    nl: { es: "Spaans", de: "Duits", fr: "Frans", en: "Engels", nl: "Nederlands" },
    en: { es: "Spanish", de: "German", fr: "French", en: "English", nl: "Dutch" },
    de: { es: "Spanisch", de: "Deutsch", fr: "Französisch", en: "Englisch", nl: "Niederländisch" },
    fr: { es: "Espagnol", de: "Allemand", fr: "Français", en: "Anglais", nl: "Néerlandais" },
    es: { es: "Español", de: "Alemán", fr: "Francés", en: "Inglés", nl: "Neerlandés" }
  };
  var TX = {
    welkom: { nl: "Welkom bij SpeechPartner!", en: "Welcome to SpeechPartner!", de: "Willkommen bei SpeechPartner!", fr: "Bienvenue dans SpeechPartner !", es: "¡Bienvenido a SpeechPartner!" },
    welkomTekst: { nl: "Spreek een andere taal, ook als je die nog niet goed kent. Gratis, zonder account, en je gegevens blijven op je telefoon.", en: "Speak another language, even if you don't know it well yet. Free, no account, and your data stays on your phone.", de: "Sprich eine andere Sprache, auch wenn du sie noch nicht gut kannst. Kostenlos, ohne Konto, und deine Daten bleiben auf deinem Telefon.", fr: "Parle une autre langue, même si tu ne la connais pas encore bien. Gratuit, sans compte, et tes données restent sur ton téléphone.", es: "Habla otro idioma, aunque todavía no lo domines. Gratis, sin cuenta, y tus datos se quedan en tu teléfono." },
    eigenVraag: { nl: "Welke taal spreek je zelf?", en: "Which language do you speak?", de: "Welche Sprache sprichst du?", fr: "Quelle langue parles-tu ?", es: "¿Qué idioma hablas?" },
    leerVraag: { nl: "Welke taal wil je spreken?", en: "Which language do you want to speak?", de: "Welche Sprache möchtest du sprechen?", fr: "Quelle langue veux-tu parler ?", es: "¿Qué idioma quieres hablar?" },
    leerNoot: { nl: "Je kunt later altijd een andere taal kiezen op de hoofdpagina.", en: "You can always pick another language later on the main page.", de: "Du kannst später jederzeit auf der Startseite eine andere Sprache wählen.", fr: "Tu pourras toujours choisir une autre langue plus tard sur la page d'accueil.", es: "Más tarde puedes elegir otro idioma en la página principal." },
    doelVraag: { nl: "Waarvoor wil je de app vooral gebruiken?", en: "What do you mainly want to use the app for?", de: "Wofür möchtest du die App vor allem nutzen?", fr: "Pour quoi veux-tu surtout utiliser l'appli ?", es: "¿Para qué quieres usar sobre todo la app?" },
    doelNoot: { nl: "Je kunt later alles gebruiken; dit bepaalt alleen waar de app begint.", en: "You can use everything later; this only decides where the app starts.", de: "Du kannst später alles nutzen; das bestimmt nur, wo die App startet.", fr: "Tu pourras tout utiliser ensuite ; cela décide seulement où l'appli commence.", es: "Después puedes usarlo todo; esto solo decide dónde empieza la app." },
    verder: { nl: "Verder", en: "Next", de: "Weiter", fr: "Suivant", es: "Siguiente" },
    terug: { nl: "Terug", en: "Back", de: "Zurück", fr: "Retour", es: "Atrás" },
    overslaan: { nl: "Overslaan", en: "Skip", de: "Überspringen", fr: "Passer", es: "Omitir" },
    uitleg: { nl: "Tik op een taal om die app te openen.", en: "Tap a language to open that app.", de: "Tippe auf eine Sprache, um diese App zu öffnen.", fr: "Touche une langue pour ouvrir cette appli.", es: "Toca un idioma para abrir esa app." },
    eigenLabel: { nl: "jouw taal", en: "your language", de: "deine Sprache", fr: "ta langue", es: "tu idioma" },
    laatst: { nl: "laatst", en: "last used", de: "zuletzt", fr: "dernière", es: "última" },
    introOpnieuw: { nl: "Introductie opnieuw", en: "Introduction again", de: "Einführung noch einmal", fr: "Revoir l'introduction", es: "Ver la introducción otra vez" },
    noot: { nl: "Testversie: alleen Spaans heeft de nieuwe introductie al. De andere logo's openen de huidige apps.", en: "Test version: only Spanish has the new introduction so far. The other logos open the current apps.", de: "Testversion: Nur Spanisch hat schon die neue Einführung. Die anderen Logos öffnen die aktuellen Apps.", fr: "Version de test : seul l'espagnol a déjà la nouvelle introduction. Les autres logos ouvrent les applis actuelles.", es: "Versión de prueba: por ahora solo el español tiene la nueva introducción. Los demás logotipos abren las apps actuales." },
    eigenNiet: { nl: "Dit is je eigen taal. Kies een andere taal, of wissel bovenaan je eigen taal.", en: "This is your own language. Pick another one, or change your own language at the top.", de: "Das ist deine eigene Sprache. Wähle eine andere oder ändere oben deine Sprache.", fr: "C'est ta propre langue. Choisis-en une autre, ou change ta langue en haut.", es: "Este es tu propio idioma. Elige otro o cambia tu idioma arriba." }
  };
  var DOELEN = [
    ["reis", "✈️", { nl: "Op reis en in nood", en: "Travel and emergencies", de: "Reisen und Notfälle", fr: "Voyage et urgences", es: "Viajes y emergencias" },
      { nl: "Snel de juiste zin, ook zonder internet", en: "The right sentence fast, even offline", de: "Schnell den richtigen Satz, auch offline", fr: "La bonne phrase vite, même hors ligne", es: "La frase correcta enseguida, también sin internet" }],
    ["gesprek", "💬", { nl: "Gesprekken voeren", en: "Having conversations", de: "Gespräche führen", fr: "Avoir des conversations", es: "Mantener conversaciones" },
      { nl: "Chat, tolkmodus en oefengesprekken", en: "Chat, interpreter mode and practice conversations", de: "Chat, Dolmetschmodus und Übungsgespräche", fr: "Chat, mode interprète et conversations d'entraînement", es: "Chat, modo intérprete y conversaciones de práctica" }],
    ["leren", "🎓", { nl: "De taal leren", en: "Learning the language", de: "Die Sprache lernen", fr: "Apprendre la langue", es: "Aprender el idioma" },
      { nl: "Elke dag een beetje: herhalen, kaarten en opdrachten", en: "A little every day: review, cards and tasks", de: "Jeden Tag ein bisschen: Wiederholen, Karten und Aufgaben", fr: "Un peu chaque jour : révisions, cartes et exercices", es: "Un poco cada día: repasar, tarjetas y ejercicios" }]
  ];

  // ---- opslag (gedeeld met de apps: zelfde adres) ----
  function lees(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
  function schrijf(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var H = lees("sphub", null) || {};
  function bewaar() { schrijf("sphub", H); }
  function systeemTaal() {
    var l = (navigator.languages && navigator.languages[0]) || navigator.language || "nl";
    l = String(l).slice(0, 2).toLowerCase();
    return TALEN.indexOf(l) >= 0 ? l : "nl";
  }
  if (!H.eigen) H.eigen = systeemTaal();
  function t(k) { var x = TX[k]; return (x && (x[H.eigen] || x.nl)) || k; }
  function L(o) { return o[H.eigen] || o.nl; }
  function el(tag, cls, tekst) { var e = document.createElement(tag); if (cls) e.className = cls; if (tekst != null) e.textContent = tekst; return e; }
  function knop(tekst, cls, fn) { var b = el("button", cls, tekst); b.type = "button"; b.onclick = fn; return b; }
  function logoKnop(code, cls, fn) {
    var b = el("button", "logo " + (cls || "")); b.type = "button"; b.setAttribute("data-taal", code);
    var i = el("img"); i.src = "img/logo-" + code + ".png"; i.alt = ""; i.width = 72; i.height = 72;
    b.appendChild(i); b.appendChild(el("span", "logo-naam", DOEL_NAAM[H.eigen][code]));
    b.setAttribute("aria-label", "SpeechPartner " + DOEL_NAAM[H.eigen][code]);
    b.onclick = fn; return b;
  }

  // ---- openen van een taalapp ----
  // Eigen taal en doel gaan mee via de gedeelde opslag; de Spaanse testversie zet de introductie voort (?hub=1)
  function open(code, naIntro) {
    var a = APPS[code]; if (!a || code === H.eigen) return;
    H.laatst = code; bewaar();
    schrijf(a.pfx + "lang", H.eigen);
    if (H.doel) schrijf(a.pfx + "doel", H.doel);
    var verder = a.intro && (naIntro || lees(a.pfx + "introKlaar", false) !== true);
    location.href = a.url + (verder ? "?hub=1" : "");
  }

  // ---- introductie ----
  var io = document.getElementById("intro"), stap = 0, AANTAL = 6;
  function introOpen(begin) {
    stap = begin || 0;
    io.hidden = false; document.body.classList.add("intro-open");
    teken();
  }
  function introDicht() {
    io.hidden = true; document.body.classList.remove("intro-open");
    H.introKlaar = true; bewaar(); hoofd();
  }
  function teken() {
    document.documentElement.lang = H.eigen;
    io.innerHTML = "";
    var k = el("div", "intro-kaart");
    var top = el("div", "intro-top");
    var tg = knop("← " + t("terug"), "klein intro-terug", function () { if (stap > 0) { stap--; teken(); } });
    if (stap === 0) tg.style.visibility = "hidden";
    top.appendChild(tg);
    top.appendChild(el("div", "intro-stap", (stap + 1) + " / " + AANTAL));
    top.appendChild(knop(t("overslaan"), "klein intro-over", introDicht));
    k.appendChild(top);
    [stap0, stap1, stap2][stap](k);
    var dots = el("div", "intro-dots");
    for (var i = 0; i < AANTAL; i++) dots.appendChild(el("span", "dot" + (i === stap ? " on" : "")));
    k.appendChild(dots);
    io.appendChild(k);
    var h = k.querySelector("h2"); if (h) { h.setAttribute("tabindex", "-1"); h.focus(); }
  }
  // 1. Welkom en eigen taal
  function stap0(k) {
    var a = el("img", "intro-ara"); a.src = "img/ara.webp"; a.alt = ""; k.appendChild(a);
    k.appendChild(el("h2", "", t("welkom")));
    k.appendChild(el("p", "", t("welkomTekst")));
    k.appendChild(el("p", "vraag", t("eigenVraag")));
    var r = el("div", "chips");
    TALEN.forEach(function (c) {
      var b = knop(EIGEN_NAAM[c], "chip" + (H.eigen === c ? " aan" : ""), function () { H.eigen = c; bewaar(); teken(); });
      b.setAttribute("data-eigen", c); b.setAttribute("aria-pressed", H.eigen === c ? "true" : "false");
      r.appendChild(b);
    });
    k.appendChild(r);
    k.appendChild(knop(t("verder") + " →", "knop primair intro-verder", function () { stap = 1; teken(); }));
  }
  // 2. Welke taal wil je spreken (de logo's)
  function stap1(k) {
    k.appendChild(el("h2", "", t("leerVraag")));
    var g = el("div", "logo-keuze");
    VOLGORDE.forEach(function (c) {
      if (c === H.eigen) return;
      g.appendChild(logoKnop(c, H.leer === c ? "aan" : "", function () { H.leer = c; bewaar(); stap = 2; teken(); }));
    });
    k.appendChild(g);
    k.appendChild(el("p", "noot", t("leerNoot")));
  }
  // 3. Doel; daarna gaat de gekozen app verder met de introductie
  function stap2(k) {
    k.appendChild(el("h2", "", t("doelVraag")));
    DOELEN.forEach(function (d) {
      var b = el("button", "intro-keuze" + (H.doel === d[0] ? " aan" : "")); b.type = "button"; b.setAttribute("data-doel", d[0]);
      b.appendChild(el("span", "intro-ico", d[1]));
      var tt = el("span", "intro-kt"); tt.appendChild(el("b", "", L(d[2]))); tt.appendChild(el("span", "", L(d[3]))); b.appendChild(tt);
      b.onclick = function () {
        H.doel = d[0]; H.introKlaar = true; bewaar();
        if (H.leer && H.leer !== H.eigen) open(H.leer, true); else { stap = 1; teken(); }
      };
      k.appendChild(b);
    });
    k.appendChild(el("p", "noot", t("doelNoot")));
  }

  // ---- hoofdpagina: de ara met de logo's op een rij ----
  function hoofd() {
    document.documentElement.lang = H.eigen;
    document.getElementById("hub").hidden = false;
    var sel = document.getElementById("eigenTaal");
    sel.innerHTML = "";
    TALEN.forEach(function (c) { var o = el("option", "", EIGEN_NAAM[c]); o.value = c; if (c === H.eigen) o.selected = true; sel.appendChild(o); });
    sel.onchange = function () { H.eigen = sel.value; bewaar(); hoofd(); };
    var rij = document.getElementById("logos"); rij.innerHTML = "";
    VOLGORDE.forEach(function (c) {
      var eigen = c === H.eigen;
      var b = logoKnop(c, (eigen ? "eigen" : "") + (H.laatst === c && !eigen ? " laatst" : ""), function () {
        if (eigen) { melding(t("eigenNiet")); return; }
        open(c);
      });
      if (eigen) { b.setAttribute("aria-disabled", "true"); b.querySelector(".logo-naam").textContent = t("eigenLabel"); }
      else if (H.laatst === c) b.appendChild(el("span", "logo-laatst", t("laatst")));
      rij.appendChild(b);
    });
    document.getElementById("hubUitleg").textContent = t("uitleg");
    var io2 = document.getElementById("introOpnieuw"); io2.textContent = "↺ " + t("introOpnieuw"); io2.onclick = function () { introOpen(0); };
    document.getElementById("hubNoot").textContent = t("noot");
  }
  var mt = null;
  function melding(tekst) {
    var m = document.getElementById("hubMelding");
    if (!m) { m = el("div", "hub-melding"); m.id = "hubMelding"; m.setAttribute("role", "status"); document.body.appendChild(m); }
    m.textContent = tekst; m.classList.add("zicht");
    clearTimeout(mt); mt = setTimeout(function () { m.classList.remove("zicht"); }, 3500);
  }

  // ---- start ----
  // #doel: terug uit de app (Terug op de eerste stap daar) → verder bij de doelkeuze
  if (location.hash === "#doel") {
    try { history.replaceState(null, "", location.pathname); } catch (e) {}
    hoofd(); introOpen(2);
  } else if (!H.introKlaar) { hoofd(); introOpen(0); }
  else hoofd();
  window.SP_HUB = { H: H, open: open, introOpen: introOpen };

  if ("serviceWorker" in navigator) { window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js").catch(function () {}); }); }
})();
