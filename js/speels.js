/* Speels gedrag: de onderste balk verdwijnt en komt terug met een veeg omhoog, en de mascotte
   reageert op het gesprek. Raakt de logica van de app niet aan. */
(function () {
  var nav = document.getElementById("nav");
  if (!nav) return;

  // ---------- Mascotte (uil) in de koptekst ----------
  var brand = document.querySelector("header.top .brand");
  var owl = document.createElement("div");
  owl.id = "owl";
  owl.setAttribute("aria-hidden", "true");
  // Uil: puntige oorpluimen, vaste oogkringen, vleugels en pootjes, zodat hij ook bij een sprong een uil blijft
  owl.innerHTML =
    '<svg viewBox="0 0 64 64" width="52" height="52">' +
    '<path class="wing-l" d="M14 34 Q3 42 9 55 Q15 51 17 44 Z" fill="var(--p)" stroke="var(--ink-k)" stroke-width="2.5" stroke-linejoin="round"/>' +
    '<path class="wing-r" d="M50 34 Q61 42 55 55 Q49 51 47 44 Z" fill="var(--p)" stroke="var(--ink-k)" stroke-width="2.5" stroke-linejoin="round"/>' +
    '<path d="M15 22 L11 4 L27 15 Z M49 22 L53 4 L37 15 Z" fill="var(--p)" stroke="var(--ink-k)" stroke-width="3" stroke-linejoin="round"/>' +
    '<ellipse cx="32" cy="36" rx="22" ry="24" fill="var(--p)" stroke="var(--ink-k)" stroke-width="3"/>' +
    '<ellipse cx="32" cy="45" rx="12" ry="12" fill="var(--card)" stroke="var(--ink-k)" stroke-width="2.5"/>' +
    '<path d="M27 46 l2 2 l2 -2 M33 46 l2 2 l2 -2 M30 51 l2 2 l2 -2" fill="none" stroke="var(--ink-k)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<circle cx="23" cy="28" r="11" fill="var(--card)" stroke="var(--ink-k)" stroke-width="2"/>' +
    '<circle cx="41" cy="28" r="11" fill="var(--card)" stroke="var(--ink-k)" stroke-width="2"/>' +
    '<g class="eyes-open eye-blink">' +
    '<circle cx="23" cy="28" r="7.5" fill="#fff" stroke="var(--ink-k)" stroke-width="2"/>' +
    '<circle cx="41" cy="28" r="7.5" fill="#fff" stroke="var(--ink-k)" stroke-width="2"/>' +
    '<circle cx="24" cy="29" r="3.8" fill="var(--ink-k)"/>' +
    '<circle cx="42" cy="29" r="3.8" fill="var(--ink-k)"/>' +
    '<circle cx="25.2" cy="27.6" r="1.1" fill="#fff"/>' +
    '<circle cx="43.2" cy="27.6" r="1.1" fill="#fff"/>' +
    '</g>' +
    '<g class="eyes-happy">' +
    '<path d="M17.5 30 Q23 23 28.5 30" fill="none" stroke="var(--ink-k)" stroke-width="3" stroke-linecap="round"/>' +
    '<path d="M35.5 30 Q41 23 46.5 30" fill="none" stroke="var(--ink-k)" stroke-width="3" stroke-linecap="round"/>' +
    '</g>' +
    '<g class="eyes-oops">' +
    '<circle cx="23" cy="29" r="7.5" fill="#fff" stroke="var(--ink-k)" stroke-width="2"/>' +
    '<circle cx="41" cy="29" r="7.5" fill="#fff" stroke="var(--ink-k)" stroke-width="2"/>' +
    '<circle cx="23" cy="30" r="3.8" fill="var(--ink-k)"/>' +
    '<circle cx="41" cy="30" r="3.8" fill="var(--ink-k)"/>' +
    '<path d="M14 18 L27 21 M50 18 L37 21" stroke="var(--ink-k)" stroke-width="3" stroke-linecap="round"/>' +
    '</g>' +
    '<path d="M28.5 35 L35.5 35 L32 41.5 Z" fill="#ffb703" stroke="var(--ink-k)" stroke-width="2.3" stroke-linejoin="round"/>' +
    '<path d="M26 59 l-1.5 3.5 M27.5 59.5 l0 3.5 M29 59 l1.5 3.5 M35 59 l-1.5 3.5 M36.5 59.5 l0 3.5 M38 59 l1.5 3.5" stroke="#ffb703" stroke-width="2.2" stroke-linecap="round"/>' +
    '</svg>';
  if (brand) brand.insertBefore(owl, brand.querySelector("h1"));

  // ---------- Installeren: alleen op de Info-pagina, en alleen met toestemming van de gebruiker ----------
  var deferredPrompt = null;
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); deferredPrompt = e; fillInstall(); });
  window.addEventListener("appinstalled", function () { deferredPrompt = null; fillInstall(); });
  var INSTALL_TXT = {
    nl: { title: "Zet de app op je telefoon", android: "Installeer de app, dan staat hij als eigen app op je beginscherm.", button: "Installeer de app",
          ios: ["Open deze pagina in Safari.", "Tik onderin op het deelicoon.", "Kies 'Zet op beginscherm'."],
          android: ["Open deze pagina in Chrome.", "Tik rechtsboven op de drie puntjes.", "Kies 'App installeren' of 'Toevoegen aan startscherm'."] },
    en: { title: "Put the app on your phone", android: "Install the app so it sits on your home screen like its own app.", button: "Install the app",
          ios: ["Open this page in Safari.", "Tap the share icon at the bottom.", "Choose 'Add to Home Screen'."],
          android: ["Open this page in Chrome.", "Tap the three dots at the top right.", "Choose 'Install app' or 'Add to Home screen'."] },
    de: { title: "App auf dein Telefon legen", android: "Installiere die App, damit sie wie eine eigene App auf dem Startbildschirm liegt.", button: "App installieren",
          ios: ["Öffne diese Seite in Safari.", "Tippe unten auf das Teilen-Symbol.", "Wähle 'Zum Home-Bildschirm'."],
          android: ["Öffne diese Seite in Chrome.", "Tippe oben rechts auf die drei Punkte.", "Wähle 'App installieren' oder 'Zum Startbildschirm hinzufügen'."] },
    es: { title: "Pon la app en tu teléfono", android: "Instala la app para que aparezca en tu pantalla de inicio como una app propia.", button: "Instalar la app",
          ios: ["Abre esta página en Safari.", "Toca el icono de compartir, abajo.", "Elige «Añadir a pantalla de inicio»."],
          android: ["Abre esta página en Chrome.", "Toca los tres puntos, arriba a la derecha.", "Elige «Instalar aplicación» o «Añadir a pantalla de inicio»."] },
    fr: { title: "Installer l'application sur ton téléphone", android: "Installe l'application pour qu'elle apparaisse sur ton écran d'accueil comme une vraie application.", button: "Installer l'application",
          ios: ["Ouvre cette page dans Safari.", "Touche l'icône de partage en bas.", "Choisis « Sur l'écran d'accueil »."],
          android: ["Ouvre cette page dans Chrome.", "Touche les trois points en haut à droite.", "Choisis « Installer l'application » ou « Ajouter à l'écran d'accueil »."] }
  };
  function isStandalone() { return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true; }
  function isIOSDevice() { return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1); }
  function fillInstall() {
    var slot = document.getElementById("installSlot");
    if (!slot || slot.childElementCount) return;
    if (isStandalone()) return;
    // Op telefoons zorgt de melding (showHomeNotice) voor de uitleg; de kaart op de Info-pagina is dan overbodig
    if (isIOSDevice() || /Android/i.test(navigator.userAgent)) return;
    var t = INSTALL_TXT[(document.body.getAttribute("data-lang") || document.body.getAttribute("data-taal")) || "nl"] || INSTALL_TXT.nl;
    var card = document.createElement("div");
    card.className = "card install-card";
    var h = document.createElement("div"); h.className = "sec-title"; h.textContent = t.title; card.appendChild(h);
    if (deferredPrompt) {
      var p = document.createElement("div"); p.textContent = t.android; card.appendChild(p);
      var b = document.createElement("button");
      b.type = "button"; b.className = "btn primary"; b.textContent = t.button;
      b.addEventListener("click", function () {
        var ev = deferredPrompt; deferredPrompt = null;
        ev.prompt();
        ev.userChoice.then(function () { slot.innerHTML = ""; fillInstall(); });
      });
      card.appendChild(b);
    } else if (isIOSDevice() || /Android/i.test(navigator.userAgent)) {
      var steps = isIOSDevice() ? t.ios : t.android;
      var ol = document.createElement("ol"); ol.className = "guide-list";
      steps.forEach(function (s0) { var li = document.createElement("li"); li.textContent = s0; ol.appendChild(li); });
      card.appendChild(ol);
    } else {
      return; // computer zonder installatieaanbod: niets tonen
    }
    slot.appendChild(card);
  }

  // Eenmalige melding in de browser (Safari of Chrome): zet de app op het beginscherm.
  // Na 'Begrepen' komt de melding niet meer terug; de uitleg blijft staan op de Info-pagina.
  // Teksten per browser: Safari (iOS 26: deelknop achter de drie puntjes), Chrome op iPhone (deelicoon in de adresbalk),
  // Chrome op Android (drie puntjes rechtsboven) en andere browsers (daar kan het niet: open de pagina in Safari of Chrome).
  var HOME_TXT = {
    nl: { title: "Zet de app op je beginscherm", body: "Dan opent hij als eigen app.",
          safari: "Tik in Safari op de drie puntjes (•••) naast de adresbalk, kies 'Deel' en daarna 'Zet op beginscherm'. Zie je onderin al het deelicoon, tik daar dan meteen op.",
          chromeIOS: "Tik in Chrome in de adresbalk op het deelicoon en kies 'Zet op beginscherm'.",
          chromeAndroid: "Tik in Chrome rechtsboven op de drie puntjes en kies de optie om de app te installeren of aan je startscherm toe te voegen.",
          iosAnders: "In deze browser kan dat niet. Open deze pagina in Safari of Chrome en zet hem daar op je beginscherm.",
          androidAnders: "Open deze pagina in Chrome en zet hem daar op je startscherm.",
          install: "Installeer de app", ok: "Begrepen",
          opnieuw: "Nieuwe versie: zet de app opnieuw op je beginscherm", verwijder: "Houd het oude icoon ingedrukt en verwijder het. Daarna:" },
    en: { title: "Put the app on your home screen", body: "Then it opens like its own app.",
          safari: "In Safari, tap the three dots (•••) next to the address bar, choose 'Share' and then 'Add to Home Screen'. If you already see the share icon at the bottom, tap that instead.",
          chromeIOS: "In Chrome, tap the share icon in the address bar and choose 'Add to Home Screen'.",
          chromeAndroid: "In Chrome, tap the three dots at the top right and choose the option to install the app or add it to your home screen.",
          iosAnders: "This browser can't do that. Open this page in Safari or Chrome and add it to your home screen there.",
          androidAnders: "Open this page in Chrome and add it to your home screen there.",
          install: "Install the app", ok: "Got it",
          opnieuw: "New version: put the app on your home screen again", verwijder: "Press and hold the old icon and remove it. Then:" },
    de: { title: "Leg die App auf deinen Home-Bildschirm", body: "Dann öffnet sie sich wie eine eigene App.",
          safari: "Tippe in Safari auf die drei Punkte (•••) neben der Adressleiste, wähle 'Teilen' und dann 'Zum Home-Bildschirm'. Siehst du unten schon das Teilen-Symbol, tippe direkt darauf.",
          chromeIOS: "Tippe in Chrome in der Adressleiste auf das Teilen-Symbol und wähle 'Zum Home-Bildschirm'.",
          chromeAndroid: "Tippe in Chrome oben rechts auf die drei Punkte und wähle die Option, die App zu installieren oder zum Startbildschirm hinzuzufügen.",
          iosAnders: "In diesem Browser geht das nicht. Öffne diese Seite in Safari oder Chrome und lege sie dort auf den Home-Bildschirm.",
          androidAnders: "Öffne diese Seite in Chrome und lege sie dort auf den Startbildschirm.",
          install: "App installieren", ok: "Verstanden",
          opnieuw: "Neue Version: Lege die App erneut auf deinen Home-Bildschirm", verwijder: "Halte das alte Symbol gedrückt und entferne es. Danach:" },
    fr: { title: "Mets l'app sur ton écran d'accueil", body: "Elle s'ouvrira alors comme une vraie application.",
          safari: "Dans Safari, touche les trois points (•••) à côté de la barre d'adresse, choisis « Partager » puis « Sur l'écran d'accueil ». Si tu vois déjà l'icône de partage en bas, touche-la directement.",
          chromeIOS: "Dans Chrome, touche l'icône de partage dans la barre d'adresse et choisis « Sur l'écran d'accueil ».",
          chromeAndroid: "Dans Chrome, touche les trois points en haut à droite et choisis l'option pour installer l'application ou l'ajouter à l'écran d'accueil.",
          iosAnders: "Ce navigateur ne le permet pas. Ouvre cette page dans Safari ou Chrome et ajoute-la là à ton écran d'accueil.",
          androidAnders: "Ouvre cette page dans Chrome et ajoute-la là à ton écran d'accueil.",
          install: "Installer l'application", ok: "Compris",
          opnieuw: "Nouvelle version : remets l'app sur ton écran d'accueil", verwijder: "Maintiens l'ancienne icône appuyée et supprime-la. Ensuite :" },
    es: { title: "Pon la app en tu pantalla de inicio", body: "Así se abrirá como una app propia.",
          safari: "En Safari, toca los tres puntos (•••) junto a la barra de direcciones, elige «Compartir» y después «Añadir a pantalla de inicio». Si ya ves el icono de compartir abajo, tócalo directamente.",
          chromeIOS: "En Chrome, toca el icono de compartir en la barra de direcciones y elige «Añadir a pantalla de inicio».",
          chromeAndroid: "En Chrome, toca los tres puntos arriba a la derecha y elige la opción para instalar la app o añadirla a la pantalla de inicio.",
          iosAnders: "Este navegador no lo permite. Abre esta página en Safari o Chrome y añádela allí a tu pantalla de inicio.",
          androidAnders: "Abre esta página en Chrome y añádela allí a tu pantalla de inicio.",
          install: "Instalar la app", ok: "Entendido",
          opnieuw: "Nueva versión: vuelve a poner la app en tu pantalla de inicio", verwijder: "Mantén pulsado el icono antiguo y elimínalo. Después:" }
  };
  // Welke browser: alleen echte Safari en Chrome kunnen een pagina op het beginscherm zetten
  function browserSoort() {
    var ua = navigator.userAgent || "";
    if (isIOSDevice()) {
      if (/CriOS\//.test(ua)) return "chromeIOS";
      if (/Safari\//.test(ua) && !/FxiOS|EdgiOS|OPiOS|OPT\/|YaBrowser|GSA\/|FBAN|FBAV|Instagram|Line\/|DuckDuckGo|Brave|Snapchat|WhatsApp/i.test(ua)) return "safari";
      return "iosAnders";
    }
    if (/Android/i.test(ua)) {
      if (/Chrome\/\d/.test(ua) && !/; wv\)|SamsungBrowser|EdgA|OPR\/|Firefox|YaBrowser|Brave|UCBrowser|MiuiBrowser|DuckDuckGo|Instagram|FBAN|FBAV|Version\/\d/i.test(ua)) return "chromeAndroid";
      return "androidAnders";
    }
    return null;
  }
  // Taal van de melding: de taal van de telefoon; staat die er niet bij, dan de taal van de app
  function meldingTaal() {
    var ls = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || ""];
    for (var i = 0; i < ls.length; i++) { var c = String(ls[i] || "").slice(0, 2).toLowerCase(); if (HOME_TXT[c]) return c; }
    var d = (document.body.getAttribute("data-lang") || document.body.getAttribute("data-taal"));
    return HOME_TXT[d] ? d : "nl";
  }
  // Voor de melding bij een nieuwe versie (app.js): zelfde taal en dezelfde stap voor deze browser als de melding hieronder
  window.THUIS_MELDING = function () {
    var t = HOME_TXT[meldingTaal()], soort = browserSoort();
    return { titel: t.opnieuw, tekst: t.verwijder + " " + (t[soort] || (isIOSDevice() ? t.safari : t.chromeAndroid)), ok: t.ok };
  };
  var HOME_KEY = "thuisMeldingGezien";
  function showHomeNotice() {
    if (isStandalone()) return;
    try { if (localStorage.getItem(HOME_KEY)) return; } catch (e) {}
    if (document.querySelector(".thuis-note")) return;
    var ios = isIOSDevice(), android = /Android/i.test(navigator.userAgent);
    if (!ios && !android && !deferredPrompt) return;   // computer: geen melding
    var t = HOME_TXT[meldingTaal()], soort = browserSoort();
    var box = document.createElement("div");
    box.className = "card reinstall-note thuis-note";
    box.setAttribute("role", "dialog");
    var h = document.createElement("div"); h.className = "sec-title"; h.textContent = t.title; box.appendChild(h);
    var p = document.createElement("div"); p.textContent = t.body; box.appendChild(p);
    if (!deferredPrompt || ios) {
      var ol = document.createElement("ol"); ol.className = "guide-list";
      var li = document.createElement("li"); li.textContent = t[soort] || (ios ? t.safari : t.chromeAndroid); ol.appendChild(li);
      box.appendChild(ol);
    }
    function klaar() { try { localStorage.setItem(HOME_KEY, "1"); } catch (e) {} if (box.parentNode) box.parentNode.removeChild(box); }
    if (deferredPrompt && !ios) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "btn primary"; b.textContent = t.install;
      b.addEventListener("click", function () {
        var ev = deferredPrompt; deferredPrompt = null;
        ev.prompt();
        ev.userChoice.then(function () { klaar(); fillInstall(); });
      });
      box.appendChild(b);
    }
    var ok = document.createElement("button");
    ok.type = "button"; ok.className = "btn"; ok.textContent = t.ok; ok.addEventListener("click", klaar);
    box.appendChild(ok);
    document.body.appendChild(box);
  }
  setTimeout(showHomeNotice, 1200);
  window.addEventListener("beforeinstallprompt", function () { setTimeout(showHomeNotice, 300); });

  // Hoogte van koptekst en onderste balk, zodat de vaste tabbladen en de ruimte onderaan kloppen
  var header = document.querySelector("header.top");
  var root = document.documentElement;
  function measure() {
    if (header) root.style.setProperty("--hh", header.offsetHeight + "px");
    root.style.setProperty("--navh", nav.offsetHeight + "px");
  }
  measure();
  window.addEventListener("resize", measure);
  if (window.ResizeObserver) {
    var ro = new ResizeObserver(measure);
    if (header) ro.observe(header);
    ro.observe(nav);
  }

  var moodTimer = null;
  function setMood(m, ms) {
    owl.className = "mood-" + m;
    clearTimeout(moodTimer);
    if (ms) moodTimer = setTimeout(function () { owl.className = "mood-idle"; }, ms);
  }
  owl.className = "mood-idle";

  // ---------- Vliegen (alleen na een tik) ----------
  // Tik: de uil kiest een van vijf routes: links of rechts het scherm uit (en aan de andere kant terug), omhoog
  // het scherm uit, een rondje over het scherm, of ergens anders op het scherm gaan zitten. Daar vliegt hij na een tijdje (of bij een nieuwe tik) terug naar de koptekst.
  // Wie op de telefoon "minder beweging" heeft gekozen, krijgt alleen het sprongetje.
  var UIL = { stand: "thuis", bezig: false, plek: null, ZIT: 8000 };   // ZIT: zo lang blijft hij ergens anders zitten
  var zitTimer = null;
  window.UIL = UIL;   // voor de test
  function minderBeweging() { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); }
  // Plan van een vlucht: keyframes (verschuiving t.o.v. het begin) en duur. Los te testen.
  function vluchtPlan(soort, r, vw, vh, doel) {
    var W = r.width || 56, uit = 90;
    if (soort === "links" || soort === "rechts") {
      var weg = soort === "links" ? -(r.left + W + uit) : (vw - r.left + uit);   // het scherm uit
      var terug = soort === "links" ? (vw - r.left + uit) : -(r.left + W + uit); // aan de andere kant weer binnen
      return { duur: 2400, frames: [
        { transform: "translate(0px, 0px)", offset: 0 },
        { transform: "translate(" + Math.round(weg * 0.4) + "px, -26px) rotate(" + (soort === "links" ? -10 : 10) + "deg)", offset: 0.2 },
        { transform: "translate(" + Math.round(weg) + "px, 10px)", offset: 0.45 },
        { transform: "translate(" + Math.round(terug) + "px, 40px)", offset: 0.4501 },
        { transform: "translate(" + Math.round(terug * 0.35) + "px, -18px) rotate(" + (soort === "links" ? -8 : 8) + "deg)", offset: 0.8 },
        { transform: "translate(0px, 0px)", offset: 1 }
      ] };
    }
    if (soort === "omhoog") {
      // Recht omhoog het scherm uit en van boven weer naar beneden
      var op = -(r.top + (r.height || 56) + uit);
      return { duur: 2200, frames: [
        { transform: "translate(0px, 0px)", offset: 0 },
        { transform: "translate(-14px, " + Math.round(op * 0.45) + "px) rotate(-6deg)", offset: 0.2 },
        { transform: "translate(10px, " + Math.round(op) + "px)", offset: 0.45 },
        { transform: "translate(-10px, " + Math.round(op) + "px)", offset: 0.55 },
        { transform: "translate(8px, 18px) rotate(5deg)", offset: 0.88 },
        { transform: "translate(0px, 0px)", offset: 1 }
      ] };
    }
    if (soort === "rondje") {
      // Een grote cirkel over het scherm en terug naar de koptekst
      var R = Math.round(Math.max(80, Math.min(vw, vh) * 0.32)), cx = Math.round(vw / 2 - r.left - W / 2), fr = [];
      // Van de koptekst naar de bovenkant van de cirkel (midden van het scherm), de cirkel rond, en terug
      fr.push({ transform: "translate(0px, 0px)", offset: 0 });
      for (var i = 0; i <= 12; i++) {
        var hoek = -Math.PI / 2 + (i / 12) * 2 * Math.PI;
        fr.push({ transform: "translate(" + Math.round(cx + R * Math.cos(hoek)) + "px, " + Math.round(R + R * Math.sin(hoek)) + "px)", offset: 0.12 + 0.76 * (i / 12) });
      }
      fr.push({ transform: "translate(0px, 0px)", offset: 1 });
      return { duur: 2600, frames: fr };
    }
    // Naar een plek (doel = linksboven van de uil op die plek)
    var dx = Math.round(doel.x - r.left), dy = Math.round(doel.y - r.top);
    var boog = -Math.max(40, Math.min(120, Math.abs(dx) * 0.3));
    return { duur: 1300, frames: [
      { transform: "translate(0px, 0px)", offset: 0 },
      { transform: "translate(" + Math.round(dx * 0.5) + "px, " + Math.round(Math.min(0, dy) * 0.5 + boog) + "px)", offset: 0.5 },
      { transform: "translate(" + dx + "px, " + dy + "px)", offset: 1 }
    ] };
  }
  // Een plek om te gaan zitten: binnen het scherm, onder de koptekst en boven de onderste balk
  function kiesPlek(r, vw, vh, kopOnder, rnd) {
    var W = r.width || 56, H = r.height || 56, marge = 12;
    var minY = Math.max(kopOnder + 16, 80), maxY = Math.max(minY, vh - H - 130);
    return { x: Math.round(marge + rnd() * Math.max(0, vw - W - 2 * marge)), y: Math.round(minY + rnd() * (maxY - minY)) };
  }
  UIL.vluchtPlan = vluchtPlan; UIL.kiesPlek = kiesPlek;
  var plekhouder = null;
  function losmaken() {
    var r = owl.getBoundingClientRect();
    if (!plekhouder) {
      plekhouder = document.createElement("div");
      plekhouder.id = "owlThuis";
      plekhouder.setAttribute("aria-hidden", "true");
      plekhouder.style.width = r.width + "px"; plekhouder.style.height = r.height + "px"; plekhouder.style.flexShrink = "0";
      owl.parentNode.insertBefore(plekhouder, owl);
    }
    document.body.appendChild(owl);
    owl.setAttribute("data-los", "1");   // geen class: de stemming (className) zou die wissen
    owl.style.left = r.left + "px"; owl.style.top = r.top + "px";
    return r;
  }
  function thuiskomen() {
    if (plekhouder && plekhouder.parentNode) { plekhouder.parentNode.insertBefore(owl, plekhouder); plekhouder.parentNode.removeChild(plekhouder); }
    plekhouder = null;
    owl.removeAttribute("data-los");
    owl.style.left = ""; owl.style.top = ""; owl.style.transform = "";
    UIL.stand = "thuis"; UIL.plek = null;
  }
  function vlieg(plan, klaar) {
    UIL.bezig = true;
    owl.setAttribute("data-vliegt", "1");
    var a = null;
    try { a = owl.animate(plan.frames, { duration: plan.duur, easing: "ease-in-out" }); } catch (e) {}
    var einde = function () { owl.removeAttribute("data-vliegt"); UIL.bezig = false; klaar(); };
    if (a && a.finished) a.finished.then(einde, einde); else setTimeout(einde, plan.duur);
  }
  function naarHuis() {
    clearTimeout(zitTimer); zitTimer = null;
    if (UIL.stand !== "elders" || UIL.bezig) return;
    var r0 = owl.getBoundingClientRect(), t = plekhouder ? plekhouder.getBoundingClientRect() : r0;
    if (minderBeweging() || typeof owl.animate !== "function") { thuiskomen(); return; }
    vlieg(vluchtPlan("plek", r0, window.innerWidth, window.innerHeight, { x: t.left, y: t.top }), thuiskomen);
  }
  UIL.naarHuis = naarHuis;
  function kopOnder() { var h = document.querySelector("header.top"); return h ? h.getBoundingClientRect().bottom : 0; }
  owl.addEventListener("click", function () {
    setMood("happy", 1400);
    if (UIL.bezig || minderBeweging() || typeof owl.animate !== "function") return;
    var vw = window.innerWidth, vh = window.innerHeight;
    if (UIL.stand === "elders") { naarHuis(); return; }
    // Vijf routes: links uit, rechts uit, omhoog uit, een rondje over het scherm, of ergens anders gaan zitten
    var k = Math.random(), r = losmaken();
    if (k < 0.2) vlieg(vluchtPlan("links", r, vw, vh), thuiskomen);
    else if (k < 0.4) vlieg(vluchtPlan("rechts", r, vw, vh), thuiskomen);
    else if (k < 0.6) vlieg(vluchtPlan("omhoog", r, vw, vh), thuiskomen);
    else if (k < 0.8) vlieg(vluchtPlan("rondje", r, vw, vh), thuiskomen);
    else {
      var p = kiesPlek(r, vw, vh, kopOnder(), Math.random);
      vlieg(vluchtPlan("plek", r, vw, vh, p), function () {
        owl.style.left = p.x + "px"; owl.style.top = p.y + "px";
        UIL.stand = "elders"; UIL.plek = p;
        // Na een tijdje vliegt hij vanzelf terug naar zijn vaste plek
        clearTimeout(zitTimer); zitTimer = setTimeout(naarHuis, UIL.ZIT);
      });
    }
  });
  // Draait het scherm of verandert de grootte terwijl de uil ergens anders zit: binnen het scherm houden
  window.addEventListener("resize", function () {
    if (UIL.stand !== "elders" || UIL.bezig) return;
    var r = owl.getBoundingClientRect();
    owl.style.left = Math.max(8, Math.min(window.innerWidth - r.width - 8, r.left)) + "px";
    owl.style.top = Math.max(8, Math.min(window.innerHeight - r.height - 8, r.top)) + "px";
  });

  // Reageer op nieuwe beurten (blij), fouten (verward) en opnemen (oplettend)
  var lastTurns = document.querySelectorAll(".turn").length;
  var lastBad = "";
  var obs = new MutationObserver(function () {
    var turns = document.querySelectorAll(".turn").length;
    if (turns > lastTurns) setMood("happy", 1600);
    lastTurns = turns;
    var bad = document.querySelector(".bad");
    var badTxt = bad ? bad.textContent : "";
    if (badTxt && badTxt !== lastBad) setMood("oops", 2200);
    lastBad = badTxt;
    fillInstall();
    if (document.querySelector(".btn.mic.rec, .btn.rec")) { if (owl.className !== "mood-think") setMood("think"); }
  });
  obs.observe(document.body, { childList: true, subtree: true });

  // ---------- Onderste balk, Vastlopen, Zinnen en Gesprek ----------
  // Verdwijnen bij een paginawissel, bij een tik op een leeg stuk van de pagina en bij scrollen.
  // Komen terug als je onderaan de pagina bent, of met een tik op het belletje.
  // Het belletje blijft altijd zichtbaar, ook over de pagina's heen.
  // Het belletje is de knop van de geselecteerde pagina; app.js vult de tekst (renderNav) en maakt hem aan als hij ontbreekt
  var handle = document.getElementById("navHandle");
  if (!handle) {
    handle = document.createElement("button");
    handle.id = "navHandle";
    handle.type = "button";
    handle.setAttribute("aria-label", "Menu tonen");
    document.body.appendChild(handle);
  }

  // Drie standen: alles zichtbaar; alleen de onderste rij (aan het einde van de pagina); alles verborgen
  function hideChrome() { document.body.classList.remove("nav-end"); document.body.classList.add("nav-away"); }
  function showEnd() { document.body.classList.remove("nav-away"); document.body.classList.add("nav-end"); }
  function showChrome() { document.body.classList.remove("nav-away", "nav-end"); }
  window.speelsHideChrome = hideChrome;   // app.js roept dit aan bij paginawissel en bij een tik op de pagina
  // Scrollen verbergt de knoppen; alleen onderaan de pagina komen ze terug
  var lastScrollY = window.scrollY;
  window.addEventListener("scroll", function () {
    var y = window.scrollY;
    if (Math.abs(y - lastScrollY) < 4) return;
    lastScrollY = y;
    var atEnd = y + window.innerHeight >= document.documentElement.scrollHeight - 8;
    if (atEnd) showEnd(); else hideChrome();
  }, { passive: true });
  handle.addEventListener("click", showChrome);
})();
