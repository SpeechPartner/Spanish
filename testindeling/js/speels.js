/* Speels gedrag: de onderste balk verdwijnt en komt terug met een veeg omhoog, en de mascotte
   reageert op het gesprek. Raakt de logica van de app niet aan. */
(function () {
  var nav = document.getElementById("nav");
  if (!nav) return;

  // ---------- Mascotte (papegaai, een ara op een tak) in de koptekst ----------
  var brand = document.querySelector("header.top .brand");
  var owl = document.createElement("div");
  owl.id = "owl";
  owl.setAttribute("aria-hidden", "true");
  // Ara van opzij. De tak (class tak) blijft op de vaste plek als hij wegvliegt. Andere ontwerpen: project-doc mascotte-ontwerpen.
  owl.innerHTML =
    '<svg viewBox="0 0 64 64" width="52" height="52">' +
    '<g class="vogel">' +
    '<g class="pose-zij">' +
    '<path d="M24 44 L5 62 L11 63.5 L29 48 Z" fill="#1d6fd1" stroke="var(--ink-k)" stroke-width="2.2" stroke-linejoin="round"/>' +
    '<path d="M25 46 L11 61 L15 61.5 L28 49 Z" fill="#ffb703"/>' +
    '<path class="wing-r" d="M30 34 Q40 36 38 48 L33 46 Z" fill="#1d6fd1" stroke="var(--ink-k)" stroke-width="2.2" stroke-linejoin="round"/>' +
    '<path d="M26 28 Q16 44 25 53 Q37 58 42 44 Q44 33 37 27 Z" fill="#e63946" stroke="var(--ink-k)" stroke-width="2.2" stroke-linejoin="round"/>' +
    '<path class="wing-l" d="M27 33 Q18 44 22 55 L27 51 L28 55 L32 49 Q35 41 33 33 Z" fill="#ffb703" stroke="var(--ink-k)" stroke-width="2.2" stroke-linejoin="round"/>' +
    '<path d="M22 55 L27 51 L28 55" fill="none" stroke="#1d6fd1" stroke-width="2.6" stroke-linecap="round"/>' +
    '<g class="kop">' +
    '<circle cx="37" cy="21" r="11" fill="#e63946" stroke="var(--ink-k)" stroke-width="2.2" stroke-linejoin="round"/>' +
    '<ellipse cx="40" cy="21" rx="6.5" ry="5.2" fill="#fff" stroke="var(--ink-k)" stroke-width="1.4"/>' +
    '<g class="eyes-open eye-blink">' +
    '<circle cx="40.5" cy="20.5" r="2.8" fill="var(--ink-k)"/>' +
    '<circle cx="41.4" cy="19.6" r="0.98" fill="#fff"/>' +
    '</g>' +
    '<g class="eyes-happy">' +
    '<path d="M37.3 21.5 Q40.5 17.1 43.7 21.5" fill="none" stroke="var(--ink-k)" stroke-width="2.2" stroke-linecap="round"/>' +
    '</g>' +
    '<g class="eyes-dicht">' +
    '<path d="M37.3 20.2 Q40.5 23.4 43.7 20.2" fill="none" stroke="var(--ink-k)" stroke-width="2.2" stroke-linecap="round"/>' +
    '</g>' +
    '<g class="eyes-oops">' +
    '<circle cx="40.5" cy="20.5" r="3.7" fill="#fff" stroke="var(--ink-k)" stroke-width="1.4"/>' +
    '<circle cx="40.5" cy="20.9" r="1.68" fill="var(--ink-k)"/>' +
    '<path d="M36.5 14.5 L43.5 16.3" stroke="var(--ink-k)" stroke-width="2" stroke-linecap="round"/>' +
    '</g>' +
    '<path d="M45 15 Q58 13 57 26 Q55.5 31 52 29 Q54 22.5 46.5 24.5 Z" fill="#f4ead5" stroke="var(--ink-k)" stroke-width="2.2" stroke-linejoin="round"/>' +
    '<path d="M46.5 24.5 Q52 25 50.5 30 Q47 30.5 45.5 27 Z" fill="#3a3a3a" stroke="var(--ink-k)" stroke-width="2.2" stroke-linejoin="round"/>' +
    '</g>' +
    '</g>' +
    '<g class="pose-34">' +
    '<path d="M26 45 L13 62 L19 63 L31 49 Z" fill="#1d6fd1" stroke="var(--ink-k)" stroke-width="2.2" stroke-linejoin="round"/>' +
    '<path d="M27 47 L17 61 L20 61.5 L29 50 Z" fill="#ffb703"/>' +
    '<path d="M32 27 Q21 29 22 42 Q24 54 33 54 Q42 52 42 40 Q41 28 32 27 Z" fill="#e63946" stroke="var(--ink-k)" stroke-width="2.2" stroke-linejoin="round"/>' +
    '<path d="M25 32 Q17 43 22 54 L26 50 L27 54 L31 48 Q32 40 30 32 Z" fill="#ffb703" stroke="var(--ink-k)" stroke-width="2.2" stroke-linejoin="round"/>' +
    '<path d="M22 54 L26 50 L27 54" fill="none" stroke="#1d6fd1" stroke-width="2.4" stroke-linecap="round"/>' +
    '<g class="kop">' +
    '<circle cx="34" cy="20" r="11" fill="#e63946" stroke="var(--ink-k)" stroke-width="2.2"/>' +
    '<ellipse cx="37.8" cy="20" rx="5.6" ry="5.2" fill="#fff" stroke="var(--ink-k)" stroke-width="1.3"/>' +
    '<g class="eyes-open">' +
    '<circle cx="38.6" cy="19.6" r="2.6" fill="var(--ink-k)"/><circle cx="39.46" cy="18.74" r="0.91" fill="#fff"/>' +
    '</g>' +
    '<g class="eyes-happy">' +
    '<path d="M35.48 20.6 Q38.6 16.6 41.72 20.6" fill="none" stroke="var(--ink-k)" stroke-width="2" stroke-linecap="round"/>' +
    '</g>' +
    '<g class="eyes-dicht">' +
    '<path d="M35.48 19.3 Q38.6 22.2 41.72 19.3" fill="none" stroke="var(--ink-k)" stroke-width="2" stroke-linecap="round"/>' +
    '</g>' +
    '<g class="eyes-oops">' +
    '<circle cx="38.6" cy="19.6" r="3.38" fill="#fff" stroke="var(--ink-k)" stroke-width="1.3"/><circle cx="38.6" cy="20.0" r="1.56" fill="var(--ink-k)"/>' +
    '</g>' +
    '<path d="M41.5 14 Q53 12 52 24.5 Q50.5 29.5 48 28 Q49.5 21.5 43 23.5 Z" fill="#f4ead5" stroke="var(--ink-k)" stroke-width="2.2" stroke-linejoin="round"/>' +
    '<path d="M43 23.5 Q48.5 24 47 29 Q44 29.5 42.5 26 Z" fill="#3a3a3a" stroke="var(--ink-k)" stroke-width="2" stroke-linejoin="round"/>' +
    '</g>' +
    '</g>' +
    '<g class="pose-voor">' +
    '<path d="M28 46 L25 63 L31 61 L32 64 L33 61 L39 63 L36 46 Z" fill="#1d6fd1" stroke="var(--ink-k)" stroke-width="2.2" stroke-linejoin="round"/>' +
    '<path d="M30.5 48 L29 61 L32 62 L35 61 L33.5 48 Z" fill="#ffb703"/>' +
    '<path d="M23 31 Q14 42 19 53 L23 50 L24 54 L28 47 Q28 38 26 31 Z" fill="#ffb703" stroke="var(--ink-k)" stroke-width="2.2" stroke-linejoin="round"/>' +
    '<path d="M41 31 Q50 42 45 53 L41 50 L40 54 L36 47 Q36 38 38 31 Z" fill="#ffb703" stroke="var(--ink-k)" stroke-width="2.2" stroke-linejoin="round"/>' +
    '<path d="M19 53 L23 50 L24 54 M45 53 L41 50 L40 54" fill="none" stroke="#1d6fd1" stroke-width="2.4" stroke-linecap="round"/>' +
    '<path d="M32 27 Q21 28 22 41 Q23 53 32 54 Q41 53 42 41 Q43 28 32 27 Z" fill="#e63946" stroke="var(--ink-k)" stroke-width="2.2" stroke-linejoin="round"/>' +
    '<g class="kop">' +
    '<circle cx="32" cy="20" r="11" fill="#e63946" stroke="var(--ink-k)" stroke-width="2.2"/>' +
    '<path d="M29 15 Q20 13.5 21 21 Q22 27.5 29 27 Z" fill="#fff" stroke="var(--ink-k)" stroke-width="1.3" stroke-linejoin="round"/>' +
    '<path d="M35 15 Q44 13.5 43 21 Q42 27.5 35 27 Z" fill="#fff" stroke="var(--ink-k)" stroke-width="1.3" stroke-linejoin="round"/>' +
    '<path d="M23 23.5 L26.5 23 M23.5 25.5 L27 25 M41 23.5 L37.5 23 M40.5 25.5 L37 25" stroke="#e63946" stroke-width="0.9" stroke-linecap="round"/>' +
    '<g class="eyes-open">' +
    '<circle cx="25.2" cy="19.2" r="2.3" fill="var(--ink-k)"/><circle cx="27.56" cy="18.84" r="0.8" fill="#fff"/>' +
    '<circle cx="38.8" cy="19.2" r="2.3" fill="var(--ink-k)"/><circle cx="37.96" cy="18.84" r="0.8" fill="#fff"/>' +
    '</g>' +
    '<g class="eyes-happy">' +
    '<path d="M22.44 20.6 Q25.2 16.6 27.96 20.6" fill="none" stroke="var(--ink-k)" stroke-width="2" stroke-linecap="round"/>' +
    '<path d="M36.04 20.6 Q38.8 16.6 41.56 20.6" fill="none" stroke="var(--ink-k)" stroke-width="2" stroke-linecap="round"/>' +
    '</g>' +
    '<g class="eyes-dicht">' +
    '<path d="M22.44 19.3 Q25.2 22.2 27.96 19.3" fill="none" stroke="var(--ink-k)" stroke-width="2" stroke-linecap="round"/>' +
    '<path d="M36.04 19.3 Q38.8 22.2 41.56 19.3" fill="none" stroke="var(--ink-k)" stroke-width="2" stroke-linecap="round"/>' +
    '</g>' +
    '<g class="eyes-oops">' +
    '<circle cx="25.2" cy="19.2" r="2.99" fill="#fff" stroke="var(--ink-k)" stroke-width="1.3"/><circle cx="26.8" cy="20.0" r="1.38" fill="var(--ink-k)"/>' +
    '<circle cx="38.8" cy="19.2" r="2.99" fill="#fff" stroke="var(--ink-k)" stroke-width="1.3"/><circle cx="37.2" cy="20.0" r="1.38" fill="var(--ink-k)"/>' +
    '</g>' +
    '<path d="M28.5 26 Q32 30 35.5 26 Q35.5 31.5 32 33.5 Q28.5 31.5 28.5 26 Z" fill="#3a3a3a" stroke="var(--ink-k)" stroke-width="1.8" stroke-linejoin="round"/>' +
    '<path d="M28 18.5 Q32 15.5 36 18.5 Q38 26 32 34.5 Q26 26 28 18.5 Z" fill="#f4ead5" stroke="var(--ink-k)" stroke-width="2" stroke-linejoin="round"/>' +
    '<path d="M32 30 L32 34" stroke="#3a3a3a" stroke-width="1.2" stroke-linecap="round"/>' +
    '</g>' +
    '</g>' +
    '</g>' +
    '<g class="zzz" fill="var(--ink-k)" font-family="sans-serif" font-weight="700"><text class="z1" x="50" y="10" font-size="8">z</text><text class="z2" x="56" y="3" font-size="10">z</text></g>' +
    '<path class="tak" d="M6 55 Q30 51 60 54" fill="none" stroke="#7a4b2a" stroke-width="4" stroke-linecap="round"/>' +
    '<g class="vogel">' +
    '<path class="pose-zij" d="M30 52 q-1 3 1 4 M34 52 q0 3 2 4" stroke="#5c6470" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
    '<path class="pose-34" d="M29 52 q-1 3 1 4 M35 52 q0 3 2 4" stroke="#5c6470" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
    '<path class="pose-voor" d="M28.5 52 q-1 3 0 4 M35.5 52 q1 3 0 4" stroke="#5c6470" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
    '</g>' +
    '</svg>';
  // Bij het openen eerst onzichtbaar (lege stok), tot het aanvliegen begint; zie aanvliegen() hieronder
  owl.setAttribute("data-weg", "1");   // alleen de vogel verbergen; de lege stok is al te zien
  setTimeout(function () { owl.removeAttribute("data-weg"); }, 8000);   // vangnet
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
  // Voor de introductie (eerste keer): alleen de stap voor deze browser, zonder "verwijder het oude icoon" (er is nog geen icoon)
  window.THUIS_STAP = function () {
    var t = HOME_TXT[meldingTaal()], soort = browserSoort();
    return { tekst: t[soort] || (isIOSDevice() ? t.safari : t.chromeAndroid) };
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

  // ---------- Vliegen ----------
  // Tik: de papegaai kiest een van vijf routes: links of rechts het scherm uit (en aan de andere kant terug), omhoog het
  // scherm uit, een rondje over het scherm, of ergens anders op het scherm gaan zitten (na een tijdje of bij een nieuwe
  // tik vliegt hij terug). Gebruik je de app een tijdje niet, dan vliegt hij uit zichzelf (uit te zetten bij Instellingen).
  // Het vliegen is expres wat klungelig: wiebelen, een struikeling in de lucht, inkrimpen bij opstijgen en landen, en soms
  // verliest hij een veer. Wie op de telefoon "minder beweging" heeft gekozen, krijgt alleen blije ogen.
  var UIL = { stand: "thuis", bezig: false, plek: null, ZIT: 8000, RUST: 120000, RUSTGEDRAG: 20000, VEERKANS: 0.6 };
  window.UIL = UIL;   // voor de test
  var zitTimer = null, rustTimer = null;
  function minderBeweging() { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); }
  function kan() { return !minderBeweging() && typeof owl.animate === "function"; }

  // Route: punten (verschuiving t.o.v. het begin) op tijdstip t (0..1). "sprong": hier verdwijnt hij aan de ene kant
  // van het scherm en komt hij aan de andere kant terug.
  function route(soort, r, vw, vh, doel) {
    var W = r.width || 56, H = r.height || 56, uit = 90;
    if (soort === "links" || soort === "rechts") {
      var L = soort === "links", weg = L ? -(r.left + W + uit) : (vw - r.left + uit), terug = L ? (vw - r.left + uit) : -(r.left + W + uit);
      return { duur: 2600, p: [[0, 0, 0], [0.16, weg * 0.22, -34], [0.3, weg * 0.6, -12], [0.44, weg, -26, 1], [0.4401, terug, -18], [0.68, terug * 0.42, -40], [0.86, terug * 0.08, -14], [1, 0, 0]] };
    }
    if (soort === "badge") {   // met een badge naar rechts, laag genoeg om hem goed te zien; daarna gewoon van links terug
      var br = vw - r.left + uit, bl = -(r.left + W + uit);
      return { duur: 3400, p: [[0, 0, 0], [0.12, br * 0.1, 4], [0.32, br * 0.42, 34], [0.56, br, 8, 1], [0.5601, bl, -10], [0.78, bl * 0.42, -14], [0.9, bl * 0.08, -8], [1, 0, 0]] };
    }
    if (soort === "omhoog") {
      var op = -(r.top + H + uit);
      return { duur: 2400, p: [[0, 0, 0], [0.18, -16, op * 0.35], [0.42, 14, op, 1], [0.4201, -18, op], [0.75, 10, -36], [0.9, -4, -8], [1, 0, 0]] };
    }
    if (soort === "aanvlieg") {
      // Van boven het scherm naar de stok
      var boven = -(r.top + H + 60);
      return { duur: 2000, p: [[0, 18, boven], [0.45, -16, Math.round(boven * 0.35) - 20], [0.78, 10, -18], [1, 0, 0]] };
    }
    if (soort === "rondje") {
      var R = Math.round(Math.max(80, Math.min(vw, vh) * 0.3)), cx = Math.round(vw / 2 - r.left - W / 2), pr = [[0, 0, 0]];
      for (var i = 0; i <= 12; i++) {
        var h = -Math.PI / 2 + (i / 12) * 2 * Math.PI;
        pr.push([0.12 + 0.74 * (i / 12), Math.round(cx + R * Math.cos(h)), Math.round(R + R * Math.sin(h))]);
      }
      pr.push([1, 0, 0]);
      return { duur: 3000, p: pr };
    }
    // Naar een plek (doel = linksboven van de vogel op die plek)
    var dx = Math.round(doel.x - r.left), dy = Math.round(doel.y - r.top), boog = -Math.max(40, Math.min(110, Math.abs(dx) * 0.3));
    return { duur: 1500, p: [[0, 0, 0], [0.5, Math.round(dx * 0.5), Math.round(Math.min(0, dy) * 0.5 + boog)], [1, dx, dy]] };
  }
  // Punt op tijdstip t: vloeiende kromme (Catmull-Rom) door de punten, niet door een sprong heen
  function puntOp(p, t) {
    var i = 0;
    while (i < p.length - 2 && t > p[i + 1][0]) i++;
    var a = p[i], b = p[i + 1];
    if (a[3]) return [b[1], b[2]];
    var u = (t - a[0]) / Math.max(1e-6, b[0] - a[0]);
    var v0 = i > 0 && !p[i - 1][3] ? p[i - 1] : a, v3 = i + 2 < p.length && !b[3] ? p[i + 2] : b;
    function cr(k) { var P0 = v0[k], P1 = a[k], P2 = b[k], P3 = v3[k]; return 0.5 * ((2 * P1) + (-P0 + P2) * u + (2 * P0 - 5 * P1 + 4 * P2 - P3) * u * u + (-P0 + 3 * P1 - 3 * P2 + P3) * u * u * u); }
    return [cr(1), cr(2)];
  }
  // Plan van een vlucht: keyframes en duur. Los te testen. rnd: willekeur (voor de struikeling).
  function vluchtPlan(soort, r, vw, vh, doel, rnd) {
    rnd = rnd || Math.random;
    var ro = route(soort, r, vw, vh, doel), p = ro.p, n = Math.max(30, Math.round(ro.duur / 35));
    var tijden = [];
    for (var k = 0; k <= n; k++) tijden.push(k / n);
    p.forEach(function (q, j) { if (q[3]) { tijden.push(q[0]); tijden.push(p[j + 1][0]); } });   // precies op de sprong
    tijden.sort(function (x, y) { return x - y; });
    var struikel = soort === "plek" ? -1 : 0.25 + rnd() * 0.35, kijk = 1, richting = 1, frames = [], vorige = null;
    tijden.forEach(function (t) {
      var q = puntOp(p, t), x = q[0], y = q[1];
      var omhul = Math.sin(Math.PI * Math.min(1, Math.max(0, t)));
      y += Math.sin(t * Math.PI * 2 * 5) * 3.5 * omhul;                                   // op en neer bij elke vleugelslag
      var rot = Math.sin(t * Math.PI * 2 * 3) * 7 * omhul;                                 // wiebelen
      if (struikel >= 0 && t > struikel && t < struikel + 0.09) {                          // klungelig: even zakken en kantelen
        var s = Math.sin(Math.PI * (t - struikel) / 0.09); y += 16 * s; rot += 28 * s;
      }
      // Kijkt de kant op waar hij heen vliegt; omdraaien gaat in een paar stapjes (even smal, als een tekenfilm)
      var doelKijk = richting;
      if (vorige !== null && Math.abs(q[0] - vorige) > 0.6 && Math.abs(q[0] - vorige) < 300) doelKijk = richting = q[0] < vorige ? -1 : 1;
      if (t > 0.94) doelKijk = 1;
      kijk += (doelKijk - kijk) * 0.45;
      var sx = 1, sy = 1;
      if (t < 0.07 && soort !== "aanvlieg") { var a1 = Math.sin(Math.PI * t / 0.07); sy = 1 - 0.28 * a1; sx = 1 + 0.18 * a1; y += 4 * a1; }       // inkrimpen voor de sprong
      if (t > 0.92) { var a2 = Math.sin(Math.PI * (t - 0.92) / 0.08); sy = 1 - 0.22 * a2; sx = 1 + 0.15 * a2; y += 3 * a2; } // landen
      if ((t === 0 && soort !== "aanvlieg") || t === 1) { x = q[0]; y = q[1]; rot = 0; sx = 1; sy = 1; kijk = 1; }   // begin en eind precies op de route (bij "plek" is het eind de nieuwe plek, niet het begin)
      vorige = q[0];
      frames.push({ transform: "translate(" + x.toFixed(1) + "px, " + y.toFixed(1) + "px) rotate(" + rot.toFixed(1) + "deg) scale(" + (sx * kijk).toFixed(3) + ", " + sy.toFixed(3) + ")", offset: t });
    });
    return { duur: ro.duur, frames: frames, struikel: struikel };
  }
  // Een plek om te gaan zitten: binnen het scherm, onder de koptekst en boven de onderste balk
  function kiesPlek(r, vw, vh, kopOnder, rnd) {
    var W = r.width || 56, H = r.height || 56, marge = 12;
    var minY = Math.max(kopOnder + 16, 80), maxY = Math.max(minY, vh - H - 130);
    return { x: Math.round(marge + rnd() * Math.max(0, vw - W - 2 * marge)), y: Math.round(minY + rnd() * (maxY - minY)) };
  }
  UIL.vluchtPlan = vluchtPlan; UIL.kiesPlek = kiesPlek;

  // Een veer die uitvalt en dwarrelend naar beneden valt
  var VEERKLEUR = ["#e63946", "#ffb703", "#1d6fd1"];
  function veer(px, py) {
    var r = owl.getBoundingClientRect(), x = px != null ? px : r.left + r.width / 2, y = py != null ? py : r.top + r.height / 2;
    if (x < 0 || x > window.innerWidth || y < -40 || y > window.innerHeight) return null;
    var v = document.createElement("div"), kl = VEERKLEUR[Math.floor(Math.random() * 3)];
    v.className = "pap-veer"; v.setAttribute("aria-hidden", "true");
    // zachte veer in de stijl van de 3D-ara: licht verloop, lichte schacht, geen zwarte rand
    var gid = "vg" + (UIL.veren || 0) + "_" + Math.floor(Math.random() * 1e6);
    v.innerHTML = '<svg viewBox="0 0 20 40" width="12" height="24"><defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient></defs>'
      + '<path d="M10 2 Q19 12 13 29 Q11 34 10 38 Q9 34 7 29 Q1 12 10 2 Z" fill="' + kl + '"/><path d="M10 2 Q19 12 13 29 Q11 34 10 38 Q9 34 7 29 Q1 12 10 2 Z" fill="url(#' + gid + ')"/>'
      + '<path d="M10 5 Q10.6 20 10 38" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width=".9"/></svg>';
    v.style.left = x + "px"; v.style.top = y + "px";
    document.body.appendChild(v);
    var val = 170 + Math.random() * 80, zw = 18 + Math.random() * 14, fr = [];
    for (var i = 0; i <= 24; i++) {
      var t = i / 24, z = Math.sin(t * Math.PI * 3) * zw;
      fr.push({ transform: "translate(" + z.toFixed(1) + "px, " + (val * t).toFixed(1) + "px) rotate(" + (Math.sin(t * Math.PI * 3 + 1) * 40).toFixed(1) + "deg)", opacity: t > 0.75 ? (1 - (t - 0.75) / 0.25).toFixed(2) : 1, offset: t });
    }
    var a = null;
    try { a = v.animate(fr, { duration: 2400, easing: "linear" }); } catch (e) {}
    var weg = function () { if (v.parentNode) v.parentNode.removeChild(v); };
    if (a && a.finished) a.finished.then(weg, weg); else setTimeout(weg, 2400);
    UIL.veren = (UIL.veren || 0) + 1;
    return v;
  }

  var plekhouder = null;
  var TAK_SVG = '<svg viewBox="0 0 64 64" width="52" height="52"><path d="M6 55 Q30 51 60 54" fill="none" stroke="#7a4b2a" stroke-width="4" stroke-linecap="round"/></svg>';
  function losmaken() {
    var r = owl.getBoundingClientRect();
    if (!plekhouder) {
      // De tak blijft op de vaste plek in de koptekst staan
      plekhouder = document.createElement("div");
      plekhouder.id = "owlThuis";
      plekhouder.setAttribute("aria-hidden", "true");
      plekhouder.style.width = r.width + "px"; plekhouder.style.height = r.height + "px";
      plekhouder.innerHTML = TAK_SVG;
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
  // Iets doen op een vast moment van een animatie, gemeten met de klok van die animatie zelf (niet met een losse timer).
  // Een timer kan op een drukke telefoon (bij het laden, of met de 3D-ara) te laat afgaan; dan zou de ara zonder vleugelslag
  // zweven, of na het landen blijven klapperen. ms telt vanaf het begin van de animatie, de wachttijd (delay) meegeteld.
  // Is de animatie klaar of weg (of is er geen), dan gebeurt het meteen.
  function bijTijd(anim, ms, fn) {
    var gedaan = false;
    function doe() { if (!gedaan) { gedaan = true; fn(); } }
    if (!anim) { setTimeout(doe, ms); return; }
    (function kijk() {
      if (gedaan) return;
      var t = null, st = "";
      try { t = anim.currentTime; st = anim.playState; } catch (e) { doe(); return; }
      if (st === "finished" || st === "idle" || (t != null && t >= ms)) { doe(); return; }
      requestAnimationFrame(kijk);
    })();
    setTimeout(doe, ms + 6000);   // vangnet als er geen beeldjes komen
  }
  UIL.bijTijd = bijTijd;
  function vlieg(plan, klaar) {
    UIL.bezig = true;
    owl.setAttribute("data-vliegt", "1");
    var a = null, veerTimer = null;
    // fill "forwards": de laatste stand blijft staan tot de nieuwe plek is gezet; pas daarna gaat de animatie weg.
    // Zo staat hij nooit één beeldje op de oude plek (geen verspringen aan het eind van een vlucht).
    try { a = owl.animate(plan.frames, { duration: plan.duur, easing: "linear", fill: "forwards" }); } catch (e) {}
    // Soms valt er een veer uit; is hij op dat moment buiten beeld, dan even later opnieuw proberen
    var veerTot = Date.now() + plan.duur * 0.9;
    function probeerVeer() { if (veer()) setMood("oops", 700); else if (Date.now() < veerTot) veerTimer = setTimeout(probeerVeer, 150); }
    if (Math.random() < UIL.VEERKANS) veerTimer = setTimeout(probeerVeer, plan.duur * (0.25 + Math.random() * 0.4));
    var einde = function () {
      clearTimeout(veerTimer); owl.removeAttribute("data-vliegt"); UIL.bezig = false; klaar();
      if (a) { try { a.cancel(); } catch (e) {} }
      rustOpnieuw();
    };
    if (a && a.finished) a.finished.then(einde, einde); else setTimeout(einde, plan.duur);
  }
  function kopOnder() { var h = document.querySelector("header.top"); return h ? h.getBoundingClientRect().bottom : 0; }
  function naarHuis() {
    clearTimeout(zitTimer); zitTimer = null;
    if (UIL.stand !== "elders" || UIL.bezig) return;
    var r0 = owl.getBoundingClientRect(), t = plekhouder ? plekhouder.getBoundingClientRect() : r0;
    if (!kan()) { thuiskomen(); return; }
    vlieg(vluchtPlan("plek", r0, window.innerWidth, window.innerHeight, { x: t.left, y: t.top }), thuiskomen);
  }
  UIL.naarHuis = naarHuis;
  // Vijf routes: links uit, rechts uit, omhoog uit, een rondje over het scherm, of ergens anders gaan zitten
  function vertrek(k) {
    kijkReset(); wolkWeg();
    var vw = window.innerWidth, vh = window.innerHeight, r = losmaken();
    setMood("happy", 1400);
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
  }
  owl.addEventListener("click", function () {
    if (nood()) return;
    wolkWeg(); kijkReset();
    // Slaapt hij ('s nachts), dan maakt een tik hem eerst wakker
    // en schrikt hij eerst (sprongetje, een of twee veertjes), daarna rekt hij zich uit of kijkt blij
    if (owl.hasAttribute("data-slaapt")) { wakker(); schrik(); setTimeout(function () { if (!rekken()) setMood("happy", 1400); }, UIL.SCHRIKWAKKER); return; }
    if (isNacht()) wakker();
    setMood("happy", 1400);
    if (UIL.bezig || !kan()) return;
    if (UIL.stand === "elders") { naarHuis(); return; }
    vertrek(Math.random());
  });

  // Uit zichzelf vliegen als de app een tijdje niet wordt gebruikt (alleen als de app open en zichtbaar is)
  function rustAan() { return document.body.getAttribute("data-pap-rust") !== "0"; }
  function rustOpnieuw() {
    clearTimeout(rustTimer);
    if (document.visibilityState === "hidden") return;
    rustTimer = setTimeout(function () {
      if (document.visibilityState !== "hidden" && rustAan() && !UIL.bezig && UIL.stand === "thuis" && kan() && owl.isConnected && !nood() && !owl.hasAttribute("data-slaapt")) { UIL.rustVluchten = (UIL.rustVluchten || 0) + 1; vertrek(Math.random()); }
      else rustOpnieuw();
    }, UIL.RUST);
  }
  UIL.rustOpnieuw = rustOpnieuw;

  // Als hij niets doet: af en toe zich poetsen (vleugel of borst), of zich strekken en even met de vleugels wapperen.
  // Alleen thuis op zijn stok, als de app zichtbaar is en hij niet slaapt, vliegt of al iets anders doet.
  var gedragTimer = null, gedragKeer = 0;
  function doetIets() {
    return ["data-vliegt", "data-dans", "data-rekt", "data-verveelt", "data-kop", "data-schrik", "data-poetst", "data-wappert", "data-slaapt"].some(function (n) { return owl.hasAttribute(n); }) ||
      owl.classList.contains("mood-happy") || owl.classList.contains("mood-oops");
  }
  function rustGedrag(soort) {
    if (document.visibilityState === "hidden" || UIL.bezig || UIL.stand !== "thuis" || !kan() || !owl.isConnected || nood() || doetIets()) return false;
    soort = soort || (gedragKeer % 3 === 2 ? "wapper" : "poets");
    gedragKeer++;
    if (soort === "wapper") {
      owl.setAttribute("data-wappert", "1"); UIL.gewapperd = (UIL.gewapperd || 0) + 1;
      setTimeout(function () { owl.removeAttribute("data-wappert"); }, 1600);
    } else {
      owl.setAttribute("data-poetst", Math.random() < 0.6 ? "schouder" : "borst"); UIL.gepoetst = (UIL.gepoetst || 0) + 1;
      setTimeout(function () { owl.removeAttribute("data-poetst"); }, 2600);
    }
    return true;
  }
  function gedragPlan() {
    clearTimeout(gedragTimer);
    if (document.visibilityState === "hidden") return;
    gedragTimer = setTimeout(function () { rustGedrag(); gedragPlan(); }, UIL.RUSTGEDRAG * (1 + Math.random() * 0.6));
  }
  UIL.rustGedrag = rustGedrag;
  ["pointerdown", "touchstart", "keydown", "wheel", "scroll"].forEach(function (t) { document.addEventListener(t, gedragPlan, { capture: true, passive: true }); });
  document.addEventListener("visibilitychange", gedragPlan);
  gedragPlan();
  ["pointerdown", "touchstart", "keydown", "wheel", "scroll"].forEach(function (t) { document.addEventListener(t, function (e) { if (e.target && e.target.closest && e.target.closest("#owl")) return; rustOpnieuw(); }, { capture: true, passive: true }); });
  document.addEventListener("visibilitychange", rustOpnieuw);
  rustOpnieuw();

  // Draait het scherm of verandert de grootte terwijl de papegaai ergens anders zit: binnen het scherm houden
  window.addEventListener("resize", function () {
    if (UIL.stand !== "elders" || UIL.bezig) return;
    var r = owl.getBoundingClientRect();
    owl.style.left = Math.max(8, Math.min(window.innerWidth - r.width - 8, r.left)) + "px";
    owl.style.top = Math.max(8, Math.min(window.innerHeight - r.height - 8, r.top)) + "px";
  });

  // ---------- Aanvliegen bij het openen, en reageren op goede en foute antwoorden ----------
  // Bij het openen van de app (niet bij terugkomen uit de achtergrond) is de stok eerst leeg; na 3 seconden vliegt
  // de ara van boven aan en landt op zijn stok.
  UIL.AANVLIEG = 3000;
  function aanvliegen() {
    // Met openingsbeeld: pas aanvliegen als dat klaar is (de ara is daarin net omhoog weggevlogen)
    if (document.getElementById("spSplash") && UIL.splash !== "klaar") { UIL.aanvlieg = "wacht"; setTimeout(aanvliegen, 100); return; }
    if (UIL.splash === "klaar" && !UIL.naSplash) { UIL.naSplash = true; UIL.AANVLIEG = 300; }
    if (!kan() || UIL.bezig || UIL.stand !== "thuis" || !owl.isConnected) { owl.removeAttribute("data-weg"); UIL.aanvlieg = "klaar"; naLanden(); return; }
    var r = losmaken(), plan = vluchtPlan("aanvlieg", r, window.innerWidth, window.innerHeight);
    UIL.bezig = true; UIL.aanvlieg = "wacht";
    var a = null;
    // Met openingsbeeld: pas aanvliegen als dat klaar is (de ara is daarin net omhoog weggevlogen)
    var wacht = UIL.AANVLIEG;
    UIL.aanvliegWacht = wacht;
    try { a = owl.animate(plan.frames, { duration: plan.duur, delay: wacht, easing: "linear", fill: "backwards" }); } catch (e) {}
    owl.removeAttribute("data-weg");   // staat nu boven het scherm; de tak blijft zichtbaar in de koptekst
    var geland = false;
    bijTijd(a, Math.max(0, wacht - 50), function () { if (geland) return;   // één beeldje vóór hij beweegt (dan is hij nog buiten beeld)
      owl.setAttribute("data-vliegt", "1"); setMood("happy", 1800); UIL.aanvlieg = "vliegt"; });
    var einde = function () { if (geland) return; geland = true; owl.removeAttribute("data-vliegt"); UIL.bezig = false; UIL.aanvlieg = "klaar"; thuiskomen(); rustOpnieuw(); naLanden(); };
    if (a && a.finished) a.finished.then(einde, einde); else setTimeout(einde, wacht + plan.duur);
  }
  UIL.aanvliegen = aanvliegen;
  if (document.readyState === "complete") setTimeout(aanvliegen, 0);
  else window.addEventListener("load", function () { setTimeout(aanvliegen, 0); });

  // Goed antwoord (quiz, oefenen, uitspraak, kaarten ...): een sprongetje. Fout antwoord: ondersteboven aan de stok
  // hangen en na 2,5 seconden terug. app.js roept window.SP_MASCOTTE.antwoord(true/false) aan.
  var kopTot = 0;
  function antwoord(goed) {
    schrijf("papGeoefend", UIL.nu());
    UIL.reeks = goed ? UIL.reeks + 1 : 0;   // goede antwoorden op rij; een fout begint opnieuw
    if (nood()) return;
    if (owl.hasAttribute("data-slaapt")) wakker();
    if (UIL.bezig || UIL.stand !== "thuis") return;
    kijkReset(); wolkWeg();
    if (goed) {
      if (UIL.reeks % 5 === 0) { dansen(UIL.reeks % 10 === 0); return; }   // 5 op rij: dansje; 10 op rij: ook veren
      setMood("happy", 1500); return;
    }
    kopTot = Date.now() + 2900;
    setMood("oops", 2900);
    if (!kan()) return;
    owl.setAttribute("data-kop", "1");
    var g = owl.querySelectorAll(".vogel"), klaar = 0;
    var fr = [{ transform: "rotate(0deg)", offset: 0 }, { transform: "rotate(205deg)", offset: 0.1 }, { transform: "rotate(168deg)", offset: 0.2 },
      { transform: "rotate(190deg)", offset: 0.31 }, { transform: "rotate(174deg)", offset: 0.43 }, { transform: "rotate(184deg)", offset: 0.56 },
      { transform: "rotate(180deg)", offset: 0.7 }, { transform: "rotate(180deg)", offset: 0.86 }, { transform: "rotate(-14deg)", offset: 0.94 }, { transform: "rotate(0deg)", offset: 1 }];
    Array.prototype.forEach.call(g, function (x) {
      var a = null;
      try { a = x.animate(fr, { duration: 2900, easing: "ease-in-out" }); } catch (e) {}
      var af = function () { if (++klaar >= g.length) owl.removeAttribute("data-kop"); };
      if (a && a.finished) a.finished.then(af, af); else setTimeout(af, 2900);
    });
  }
  // ---------- Badge verdiend (ronde 22): hij valt van boven in zijn vleugels, een sprongetje, en dan brengt hij hem naar rechts weg ----------
  // Geeft false als het niet kan (minder beweging, Nood); de app toont dan alleen de melding. klaar() komt altijd één keer.
  UIL.BADGE = { groot: 1.55, val: 720, sprong: 760 };
  function badgeHalen(svg, klaar) {
    if (!kan() || nood() || !owl.isConnected) return false;
    var tot = Date.now() + 9000, b = null, gedaan = false;
    function groot(aan) { owl.style.transition = "scale .3s ease-out, translate .3s ease-out"; owl.style.scale = aan ? String(UIL.BADGE.groot) : ""; owl.style.translate = aan ? "0 24px" : ""; if (!aan) owl.style.transition = ""; }
    function weg() { if (b && b.parentNode) b.parentNode.removeChild(b); b = null; groot(false); owl.removeAttribute("data-vangt"); }
    function einde() { if (gedaan) return; gedaan = true; weg(); UIL.badges = (UIL.badges || 0) + 1; UIL.badgeStap = "klaar"; klaar(); }
    function stop() { UIL.bezig = false; owl.removeAttribute("data-vliegt"); if (UIL.stand === "thuis") thuiskomen(); einde(); }
    function na(a, ms, fn) { bijTijd(a, ms, function () { if (nood()) stop(); else fn(); }); }
    (function begin() {
      if (nood()) { einde(); return; }
      if (owl.hasAttribute("data-dans")) owl.removeAttribute("data-dans");   // de badge gaat voor een dansje met veren
      (UIL.regen || []).forEach(clearTimeout); UIL.regen = [];
      if (UIL.stand === "elders" && !UIL.bezig) naarHuis();
      if (UIL.bezig || UIL.stand !== "thuis" || UIL.aanvlieg !== "klaar" || ["data-kop", "data-dans", "data-rekt"].some(function (n) { return owl.hasAttribute(n); })) {
        if (Date.now() > tot) { einde(); return; }
        setTimeout(begin, 250); return;
      }
      if (owl.hasAttribute("data-slaapt")) wakker();
      kijkReset(); wolkWeg(); owl.removeAttribute("data-poetst"); owl.removeAttribute("data-wappert");
      var r = losmaken(); UIL.bezig = true; UIL.badgeStap = "valt"; groot(true); owl.setAttribute("data-vangt", "1"); setMood("happy", 1600);
      if (window.ARA3D) window.ARA3D.kijk(0, 0);
      b = document.createElement("div"); b.className = "ara-badge"; b.setAttribute("aria-hidden", "true"); b.innerHTML = svg; owl.appendChild(b);
      var hoog = -(r.bottom + 90) / UIL.BADGE.groot, val = null;
      try { val = b.animate([{ transform: "translate(-50%," + hoog.toFixed(0) + "px) rotate(-40deg)", easing: "cubic-bezier(.5,0,.9,.6)" }, { transform: "translate(-50%,4px) rotate(8deg)", offset: .86, easing: "ease-out" }, { transform: "translate(-50%,0) rotate(0deg)" }], { duration: UIL.BADGE.val, fill: "backwards" }); } catch (e) {}
      na(val, UIL.BADGE.val - 20, function () {
        UIL.badgeStap = "springt"; var sp = null;
        try { sp = owl.animate([{ transform: "scale(1,1)" }, { transform: "scale(1.14,.84) translateY(5px)", offset: .16, easing: "ease-out" }, { transform: "scale(.95,1.08) translateY(-13px)", offset: .48, easing: "ease-in" }, { transform: "scale(1.1,.88) translateY(3px)", offset: .8 }, { transform: "scale(1,1)" }], { duration: UIL.BADGE.sprong }); } catch (e) {}
        na(sp, UIL.BADGE.sprong - 20, function () {
          UIL.badgeStap = "brengt"; owl.removeAttribute("data-vangt"); var kans = UIL.VEERKANS; UIL.VEERKANS = 0;
          vlieg(vluchtPlan("badge", r, window.innerWidth, window.innerHeight), function () { thuiskomen(); einde(); }); UIL.VEERKANS = kans;
          // rechts uit beeld: de badge is bezorgd; hij komt gewoon en zonder badge terug
          (function kijk() {
            if (gedaan) return; var q = owl.getBoundingClientRect();
            if (b && q.left > window.innerWidth) { UIL.badgeStap = "bezorgd"; b.parentNode.removeChild(b); b = null; }
            if (!b && q.right < 0) { groot(false); return; }   // pas aan de linkerkant weer gewoon van grootte
            requestAnimationFrame(kijk);
          })();
        });
      });
    })();
    return true;
  }
  UIL.badgeHalen = badgeHalen;
  window.SP_MASCOTTE = { antwoord: antwoord, badge: badgeHalen };

  // ---------- Openingsbeeld: na het laden krimpt de vlag tot de kleurenbalk onder de banner ----------
  // (implosie; de balk heeft de kleuren van de taalinstelling), en het logo wordt groter tot buiten beeld en vervaagt.
  (function () {
    var sp = document.getElementById("spSplash");
    if (!sp) return;
    UIL.splash = "wacht"; UIL.SPLASHMIN = 900; UIL.SPLASHDUUR = 2500; UIL.SPLASHKORT = 1000; UIL.SCHUD = 450; UIL.RUST2 = 450; UIL.SPLASHARA = 2500; UIL.AANKOMST = 1400; UIL.VOORSCHUD = 1100; UIL.REACTIE = 650; UIL.SCHRIK = 550;
    function weg() { if (sp.parentNode) sp.parentNode.removeChild(sp); UIL.splash = "klaar"; }
    function start() {
      var vlag = sp.querySelector(".spl-vlag"), balk = sp.querySelector(".spl-balk"), logo = sp.querySelector(".spl-logo");
      // Duurde het laden lang (bijv. door de 3D-ara), dan is de animatie korter: 2,5 s bij snel laden, minimaal 1 s
      var nu0 = (window.performance && performance.now) ? performance.now() : 0;
      var vw = window.innerWidth, vh = window.innerHeight, D = Math.round(Math.max(UIL.SPLASHKORT, Math.min(UIL.SPLASHDUUR, UIL.SPLASHDUUR - (nu0 - UIL.SPLASHMIN))));
      UIL.splashD = D;
      // Het hele openingsbeeld één keer per dag; daarna een korte overgang, zodat de app snel klaar is (zeker bij Nood)
      var dag = new Date().toDateString(), kort = false;
      try { kort = localStorage.getItem((window.SP_PFX || "ti_") + "splashDag") === dag; localStorage.setItem((window.SP_PFX || "ti_") + "splashDag", dag); } catch (e) {}
      if (window.SP_SPLASH_VOL) kort = false;   // tests: altijd het hele openingsbeeld
      UIL.splashKort = kort;
      if (kort || !kan() || !vlag.animate) {
        try { sp.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "forwards" }); } catch (e) {}
        UIL.splash = "loopt"; setTimeout(weg, 320); return;
      }
      var head = document.querySelector("header.top"), hr = head ? head.getBoundingClientRect() : { left: 0, width: vw, bottom: 0 };
      var ps = head ? getComputedStyle(head, "::after") : null, zicht = !!ps && ps.display !== "none" && ps.content !== "none";
      var bh = zicht ? (parseFloat(ps.height) || 10) : 6, onder = zicht ? (parseFloat(ps.bottom) || 0) : 0;
      var top = hr.bottom - onder - bh;
      balk.style.background = zicht && ps.backgroundImage && ps.backgroundImage !== "none" ? ps.backgroundImage : getComputedStyle(vlag).background;
      var eind = "translate(" + hr.left.toFixed(1) + "px," + top.toFixed(1) + "px) scale(" + (hr.width / vw).toFixed(4) + "," + (bh / vh).toFixed(5) + ")";
      UIL.splashDoel = { left: hr.left, top: top, width: hr.width, height: bh };
      // Volgorde: de ara vliegt van rechts buiten beeld aan en landt op het (stilstaande) logo, en kijkt je aan.
      // Na een poosje schudt het logo één keer; iets minder dan een seconde later schrikt de ara en vliegt op.
      // Kort na het schudden vergroot en vervaagt het logo en krimpt de vlag in de kleurenbalk.
      // Na het schudden schrikt de ara (vleugels even half open, klein sprongetje), en vliegt daarna pas op;
      // het logo vergroot en vervaagt pas als hij opvliegt.
      var AAN = UIL.AANKOMST, VOOR = UIL.VOORSCHUD, S = UIL.SCHUD, REAG = UIL.REACTIE, SCHRIK = UIL.SCHRIK, Z = D + 1000;
      var tSchud = AAN + VOOR, tSchrik = tSchud + REAG, tOp = tSchrik + SCHRIK, tZoom = tOp;
      UIL.splashZ = Z; UIL.splashTijden = { aankomst: AAN, schud: tSchud, schrik: tSchrik, op: tOp, zoom: tZoom };
      var opt = { duration: Z, delay: tZoom, easing: "cubic-bezier(.6,0,.3,1)", fill: "both" };
      var a0 = vlag.animate([{ transform: "none" }, { transform: eind }], opt);
      // Eén klok voor alles: de animaties beginnen pas bij het eerstvolgende beeldje, en dat kan op een trage telefoon
      // (of bij het opbouwen van de 3D-ara) even duren. De rest (landen, kijken, schrikken, opvliegen) wacht daarom tot
      // de animaties echt lopen en telt vanaf hetzelfde begin; anders lopen beeld en gedrag uit de pas.
      var wacht = [], begonnen = false;
      function na(ms, fn) { if (begonnen) setTimeout(fn, Math.max(0, ms - (performance.now() - UIL.splashStart))); else wacht.push([ms, fn]); }
      balk.animate([{ transform: "none", opacity: 0 }, { opacity: 0, offset: 0.5 }, { transform: eind, opacity: 1 }], opt);
      var T = "translate(-50%,-50%) ";
      logo.animate([{ transform: T + "rotate(0)" }, { transform: T + "rotate(-7deg) translateX(-6px)", offset: 0.2 }, { transform: T + "rotate(6deg) translateX(6px)", offset: 0.45 },
        { transform: T + "rotate(-3deg)", offset: 0.7 }, { transform: T + "rotate(0)" }], { duration: S, delay: tSchud, easing: "ease-in-out" });
      logo.animate([{ transform: T + "scale(1)", opacity: 1 }, { transform: T + "scale(7)", opacity: 0 }], { duration: Z, delay: tZoom, easing: "ease-in", fill: "forwards" });   // "forwards": tijdens het schudden niet in de weg
      var ara = sp.querySelector(".spl-ara");
      if (ara) {
        // 3D-ara (of het plaatje als 3D niet kan); hij vliegt naar links, dus kijkt eerst naar links
        var k3 = window.ARA3D && window.ARA3D.kloon ? window.ARA3D.kloon(ara, { yaw: -80, flap: true }) : null;
        if (!k3) ara.innerHTML = '<img src="icons/ara.png" alt="">';
        UIL.splashAra = k3;
        // Hij zit óp het logo: de bovenkant van de tak (waar zijn pootjes zitten) komt precies op de bovenrand van het
        // logo, en alles wat achter het logo hoort (staart, vleugelpunten) valt erachter weg; de pootjes blijven ervoor.
        var cv = k3 && ara.querySelector("canvas");
        // Matrix van een element (CSS-transform) en een punt in de eigen opmaak van een element terug naar dat van een ander
        var mtx = function (el) { var t = getComputedStyle(el).transform, m = t && t.match(/matrix\(([^)]+)\)/); return m ? m[1].split(",").map(parseFloat) : [1, 0, 0, 1, 0, 0]; };
        var oorsprong = function (el) { var o = getComputedStyle(el).transformOrigin.split(" ").map(parseFloat); return [o[0] || 0, o[1] || 0]; };
        var terug = function (M, O, x, y) { var dx = x - O[0] - M[4], dy = y - O[1] - M[5], det = M[0] * M[3] - M[1] * M[2] || 1; return [(M[3] * dx - M[2] * dy) / det + O[0], (-M[1] * dx + M[0] * dy) / det + O[1]]; };
        var heen = function (M, O, x, y) { var dx = x - O[0], dy = y - O[1]; return [O[0] + M[0] * dx + M[2] * dy + M[4], O[1] + M[1] * dx + M[3] * dy + M[5]]; };
        if (cv && k3.takPunt) {
          var tp = k3.takPunt(), C0 = mtx(cv), OC = oorsprong(cv);
          var pt = heen(C0, OC, tp.x * cv.offsetWidth, tp.y * cv.offsetHeight);   // in de opmaak van de ara (canvas is vergroot)
          ara.style.marginTop = ((logo.offsetTop - logo.offsetHeight / 2) - (ara.offsetTop + cv.offsetTop + pt[1])).toFixed(1) + "px";
        }
        // Het logo in pixels van het canvas: midden, maat, hoekstraal en draaiing (per beeldje, want alles beweegt)
        function logoInCanvas() {
          var L = mtx(logo), A = mtx(ara), C = mtx(cv), OA = oorsprong(ara), OC = oorsprong(cv);
          var sx = logo.offsetLeft + logo.offsetWidth / 2 + L[4], sy = logo.offsetTop + logo.offsetHeight / 2 + L[5];
          var pa = terug(A, OA, sx - ara.offsetLeft, sy - ara.offsetTop);
          var pc = terug(C, OC, pa[0] - cv.offsetLeft, pa[1] - cv.offsetTop);
          var sc = Math.hypot(L[0], L[1]) / ((Math.hypot(A[0], A[1]) || 1) * (Math.hypot(C[0], C[1]) || 1)), b = logo.offsetWidth * sc;
          return { x: pc[0], y: pc[1], b: b, h: logo.offsetHeight * sc, r: b * 0.22, hoek: (Math.atan2(L[1], L[0]) - Math.atan2(A[1], A[0]) - Math.atan2(C[1], C[0])) * 180 / Math.PI };
        }
        UIL.splashLogoInCanvas = cv ? logoInCanvas : null;   // voor de test
        ara.setAttribute("data-vliegt", "1");
        // Aanvliegen van rechts buiten beeld, met een bocht omlaag naar het logo; afremmen en landen (even inveren)
        var aAan = ara.animate([
          { transform: "translate(75vw,-30vh) rotate(8deg)", offset: 0 },
          { transform: "translate(45vw,-20vh) rotate(4deg)", offset: 0.35 },
          { transform: "translate(16vw,-8vh) rotate(-4deg)", offset: 0.7 },
          { transform: "translate(3vw,-14px) rotate(-8deg)", offset: 0.88 },
          { transform: "translate(0,3px) rotate(0)", offset: 0.95 },
          { transform: "translate(0,0) rotate(0)", offset: 1 }
        ], { duration: AAN, easing: "ease-out", fill: "both" });
        bijTijd(aAan, AAN * 0.93, function () { ara.removeAttribute("data-vliegt"); if (k3) { k3.flap(false); k3.yaw(0); } });   // geland: kijkt je aan (op de klok van de vlucht)
        if (cv && k3.achter) {
          na(AAN * 0.8, function () { k3.achter(logoInCanvas); UIL.splashAchter = true; });   // bijna geland: staart achter het logo
          na(tOp + 300, function () { k3.achter(null); UIL.splashAchter = false; });          // opgevlogen: weer helemaal vrij
        }
        // Als het logo schudt, beweegt de ara mee (hij zit erop), maar iets minder: de helft van de uitslag van de bovenrand
        // van het logo en de helft van de draaiing, met dezelfde timing
        var lw = logo.getBoundingClientRect().width || 260, bov = function (deg, dx) { return 0.5 * (dx + (lw / 2) * Math.sin(deg * Math.PI / 180)); };
        ara.animate([{ transform: "translate(0,0) rotate(0)" },
          { transform: "translate(" + bov(-7, -6).toFixed(1) + "px,0) rotate(-3.5deg)", offset: 0.2 },
          { transform: "translate(" + bov(6, 6).toFixed(1) + "px,0) rotate(3deg)", offset: 0.45 },
          { transform: "translate(" + bov(-3, 0).toFixed(1) + "px,0) rotate(-1.5deg)", offset: 0.7 },
          { transform: "translate(0,0) rotate(0)" }], { duration: S, delay: tSchud, easing: "ease-in-out" });
        // Opvliegen: schrikken, dan klapperend op gang komen. Bij elke vleugelslag gaat het lijf van links naar rechts,
        // stijgt hij en zakt hij daarna iets minder terug; zo komt hij steeds sneller hoger, en verdwijnt dan met een
        // flauwe bocht rechtsboven uit beeld.
        // Schrikken: klein sprongetje met de vleugels half open, even stil, dan weer neer
        ara.animate([{ transform: "translate(0,0)" }, { transform: "translate(0,-9px) rotate(-3deg)", offset: 0.25 },
          { transform: "translate(0,-7px) rotate(-2deg)", offset: 0.6 }, { transform: "translate(0,0)" }], { duration: SCHRIK, delay: tSchrik, easing: "ease-out" });
        na(tSchrik, function () {
          if (k3 && k3.vleugels) { k3.vleugels(0.85); setTimeout(function () { k3.vleugels(0.35); }, SCHRIK * 0.6); } UIL.splashSchrik = true;
          // bij het schrikken vallen er een of twee veertjes (boven het openingsbeeld)
          var ar = ara.getBoundingClientRect(), nv = Math.random() < 0.5 ? 1 : 2;
          for (var vi = 0; vi < nv; vi++) setTimeout(function () { var v = veer(ar.left + ar.width * (0.35 + Math.random() * 0.3), ar.top + ar.height * 0.55); if (v) v.style.zIndex = "10001"; UIL.splashVeren = (UIL.splashVeren || 0) + 1; }, 80 + vi * 200);
        });
        var fr = [], t = 0, x = 0, y = 0, kant = 1, per = 300, op = 16;
        function zet(tt, xx, yy, rot) { fr.push({ t: tt, transform: "translate(" + xx.toFixed(1) + "px," + yy.toFixed(1) + "px) rotate(" + rot.toFixed(1) + "deg)" }); }
        zet(0, 0, 0, 0);
        zet(140, 0, -12, 0);                                // afzetten
        t = 140; y = -12;
        for (var i = 0; i < 6; i++) {                       // vleugelslagen: omhoog, iets minder terug
          var omhoog = op + i * 9, zak = omhoog * 0.55, sway = (12 - i * 1.4) * kant;
          x += 4 + i * 5;
          t += per * 0.55; y -= omhoog; zet(t, x, y, sway);
          t += per * 0.45; y += zak; zet(t, x + 2, y, -sway * 0.4);
          kant = -kant; per *= 0.84;
        }
        zet(t + 320, x + 40, y - 90, -6);                   // flauwe bocht naar rechtsboven, steeds sneller
        zet(t + 620, x + vw * 0.35, y - vh * 0.45, -14);
        zet(t + 850, x + vw * 0.75, y - vh * 1.15, -20);
        var duur = t + 850;
        UIL.SPLASHARA = duur;
        var aOp = ara.animate(fr.map(function (f) { return { transform: f.transform, offset: f.t / duur }; }), { duration: duur, delay: tOp, easing: "linear", fill: "forwards" });
        bijTijd(aOp, Math.max(0, tOp - 50), function () {   // klapperen precies als hij echt opstijgt (op de klok van die animatie)
          ara.setAttribute("data-vliegt", "1");
          if (k3) { k3.flap(true); k3.yaw(0); setTimeout(function () { k3.yaw(55); }, 900); setTimeout(k3.stop, duur + 100); }
        });
      }
      na(tSchud, function () { if (UIL.splash === "aankomst") UIL.splash = "schudt"; });
      na(tZoom, function () { if (UIL.splash === "schudt") UIL.splash = "loopt"; });
      na(tZoom + Z + 80, weg);
      var gaan = function () {
        if (begonnen) return;
        // starttijd van de animaties (zelfde klok als performance.now); zonder die gegevens: nu
        UIL.splashStart = a0 && a0.startTime != null && document.timeline ? Math.min(performance.now(), a0.startTime) : performance.now();
        begonnen = true; UIL.splash = "aankomst";
        wacht.forEach(function (w) { na(w[0], w[1]); }); wacht = [];
      };
      if (a0 && a0.ready && a0.ready.then) { a0.ready.then(gaan, gaan); setTimeout(gaan, 1500); } else gaan();   // vangnet als ready uitblijft
    }
    // Starten als alles geladen is (ook de 3D-ara, of als die niet kan), en het beeld minstens even te zien was
    var t0 = (window.performance && performance.now) ? performance.now() : 0, gestart = false;
    function klaarOmTeStarten() {
      if (gestart) return;
      var nu = (window.performance && performance.now) ? performance.now() : 0;
      var lg = sp.querySelector(".spl-logo"), geladen = lg && lg.complete && lg.naturalWidth > 0;
      if ((!(window.ARA3D || window.ARA3D_FOUT) || !geladen) && nu - t0 < 5000) { setTimeout(klaarOmTeStarten, 40); return; }
      gestart = true; setTimeout(start, Math.max(0, UIL.SPLASHMIN - nu));
    }
    klaarOmTeStarten();
  })();
  function dansen(regen) {
    setMood("happy", 1900); UIL.dansen = (UIL.dansen || 0) + 1;
    if (!kan()) return;
    owl.setAttribute("data-dans", "1");
    setTimeout(function () { owl.removeAttribute("data-dans"); }, 1900);
    if (regen) verenregen();
  }
  function verenregen() {
    UIL.regens = (UIL.regens || 0) + 1;
    UIL.regen = []; for (var i = 0; i < 10; i++) UIL.regen[i] = setTimeout(function () { veer(20 + Math.random() * (window.innerWidth - 40), -20); }, i * 130);
  }

  // ---------- Meekijken, dag en nacht, tekstwolkjes en rustig op de Nood-pagina ----------
  // Alles wat hij onthoudt staat alleen op het toestel (met de opslagsleutel van deze app).
  var DAG = 86400000;
  UIL.reeks = 0; UIL.WEG = 3 * DAG; UIL.WOLKDUUR = 7000; UIL.WAKKER = 300000;
  UIL.nu = function () { return Date.now(); };                                  // de test kan de tijd verzetten
  UIL.uur = function () { return window.SP_TEST_UUR != null ? window.SP_TEST_UUR : new Date(UIL.nu()).getHours(); };   // SP_TEST_UUR: alleen voor de test
  UIL.tz = function () { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) { return ""; } };
  function pfx() { return window.SP_PFX || "ti_"; }
  function lees(k, d) { try { var v = localStorage.getItem(pfx() + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
  function schrijf(k, v) { try { localStorage.setItem(pfx() + k, JSON.stringify(v)); } catch (e) {} }
  function nood() { return document.body.classList.contains("nood-modus"); }
  function praatAan() { return document.body.getAttribute("data-pap-praat") !== "0"; }

  // Meekijken met vijf houdingen (2D, als een draaiend figuurtje): zij rechts (2), schuin rechts (1), voorkant (0),
  // schuin links (-1), zij links (-2). Tik je onder hem, dan draait hij voorlangs naar je toe en buigt zijn kop;
  // tik je achter hem, dan draait hij via de voorkant om. Daarna draait hij weer terug naar zijn gewone houding.
  var kijkTimer = null, stapTimer = null;
  UIL.pose = 2;
  function zetPose(i) {
    UIL.pose = i;
    var a = Math.abs(i);
    owl.setAttribute("data-pose", a === 2 ? "zij" : a === 1 ? "34" : "voor");
    owl.querySelector("svg").style.transform = i < 0 ? "scaleX(-1)" : "";
  }
  function kopVan() { var a = Math.abs(UIL.pose); return owl.querySelector(a === 2 ? ".pose-zij .kop" : a === 1 ? ".pose-34 .kop" : ".pose-voor .kop"); }
  function kopZet(hoek) {
    [].forEach.call(owl.querySelectorAll(".kop"), function (k) { k.style.transform = ""; });
    var k = kopVan(); if (!k || !hoek) return;
    if (Math.abs(UIL.pose) === 0) {
      // Van voren: omlaag kijken = kop iets zakken en korter (voorover), omhoog = iets omhoog
      var b = Math.max(-1, Math.min(1, hoek / 55));
      k.style.transform = b >= 0 ? "translateY(" + (b * 3.5).toFixed(2) + "px) scaleY(" + (1 - b * 0.13).toFixed(3) + ")" : "translateY(" + (b * 2).toFixed(2) + "px)";
    } else k.style.transform = "rotate(" + (Math.abs(UIL.pose) === 1 ? hoek * 0.8 : hoek).toFixed(1) + "deg)";
  }
  function draaiNaar(doel, hoek, klaar) {
    clearTimeout(stapTimer);
    var stap = function () {
      if (UIL.pose !== doel) zetPose(UIL.pose + (doel > UIL.pose ? 1 : -1));
      kopZet(UIL.pose === doel ? hoek : 0);
      if (UIL.pose !== doel) stapTimer = setTimeout(stap, UIL.STAP);
      else if (klaar) klaar();
    };
    stap();
  }
  UIL.STAP = 85;
  function kijkReset() {
    clearTimeout(kijkTimer); clearTimeout(stapTimer);
    if (window.ARA3D) { window.ARA3D.reset(true); UIL.yaw = 90; }
    zetPose(2);
    [].forEach.call(owl.querySelectorAll(".kop"), function (k) { k.style.transform = ""; });
    owl.removeAttribute("data-kijkt");
  }
  function terugDraaien() {
    owl.removeAttribute("data-kijkt");
    if (window.ARA3D) { window.ARA3D.reset(); UIL.pose = 2; UIL.yaw = 90; return; }
    draaiNaar(2, 0);
  }
  function meekijken(x, y) {
    if (UIL.bezig || UIL.stand !== "thuis" || owl.hasAttribute("data-kop") || owl.hasAttribute("data-slaapt") || owl.hasAttribute("data-dans") || nood() || !kan() || !owl.isConnected) return;
    var r = owl.getBoundingClientRect(); if (!r.width) return;
    var dx = x - (r.left + r.width / 2), dy = y - (r.top + r.height * 0.35);
    if (Math.abs(dx) < 12 && Math.abs(dy) < 12) return;
    var hoek = Math.max(-35, Math.min(55, Math.atan2(dy, Math.max(Math.abs(dx), 1)) * 180 / Math.PI));
    var ri = Math.atan2(dy, dx) * 180 / Math.PI, doel;   // 0 = rechts, 90 = recht omlaag, 180 = links
    if (dy <= 0) doel = dx < -12 ? -2 : 2;
    else doel = ri < 30 ? 2 : ri < 62 ? 1 : ri < 118 ? 0 : ri < 150 ? -1 : -2;
    owl.setAttribute("data-kijkt", doel > 0 ? "rechts" : doel < 0 ? "links" : "voor");
    UIL.kopHoek = Math.round(hoek); UIL.doelPose = doel;
    clearTimeout(kijkTimer); kijkTimer = setTimeout(terugDraaien, 2500);
    if (window.ARA3D) {
      // 3D: hij draait echt rond (voorlangs) naar de plek: 90 = rechts, 0 = naar je toe, -90 = links; kop omhoog/omlaag
      UIL.yaw = dy <= 0 ? (dx < -12 ? -90 : 90) : Math.max(-90, Math.min(90, Math.round(90 - ri)));
      UIL.pose = doel; window.ARA3D.kijk(UIL.yaw, hoek);
      return;
    }
    draaiNaar(doel, hoek);
  }
  UIL.meekijken = meekijken;
  document.addEventListener("pointerdown", function (e) { if (e.target && e.target.closest && e.target.closest("#owl, #papWolk")) return; meekijken(e.clientX, e.clientY); }, { capture: true, passive: true });

  // Dag en nacht: 's nachts (22-6 uur) slaapt hij en vliegt hij niet uit zichzelf; een tik of een antwoord maakt hem
  // wakker (dan blijft hij 5 minuten wakker). 's Ochtends (6-10 uur) rekt hij zich één keer per dag uit.
  var wakkerTot = 0, slaapTimer = null;
  function isNacht() { var u = UIL.uur(); return u >= 22 || u < 6; }
  function isOchtend() { var u = UIL.uur(); return u >= 6 && u < 10; }
  function slaap() { if (UIL.stand !== "thuis" || UIL.bezig || nood() || wolkEl) return; kijkReset(); owl.removeAttribute("data-vliegt"); owl.setAttribute("data-slaapt", "1"); }
  // Vangnet: vliegt hij volgens zijn houding terwijl er geen vlucht bezig is, dan stoppen de vleugels
  setInterval(function () { if (!UIL.bezig && owl.hasAttribute("data-vliegt")) { owl.removeAttribute("data-vliegt"); UIL.vliegHersteld = (UIL.vliegHersteld || 0) + 1; } }, 1500);
  function wakker() { wakkerTot = UIL.nu() + UIL.WAKKER; owl.removeAttribute("data-slaapt"); }
  function dagritme() {
    clearTimeout(slaapTimer);
    if (isNacht()) { if (UIL.nu() >= wakkerTot) slaap(); }
    else owl.removeAttribute("data-slaapt");
    slaapTimer = setTimeout(dagritme, 60000);
  }
  // Schrikken (wakker getikt): klein sprongetje omhoog en terug, en er vallen een of twee veertjes
  UIL.SCHRIKWAKKER = 600;
  function schrik() {
    UIL.geschrokken = (UIL.geschrokken || 0) + 1;
    if (!kan()) return;
    try { owl.animate([{ transform: "translate(0,0)" }, { transform: "translate(0,-12px) rotate(-4deg)", offset: 0.25 }, { transform: "translate(0,-9px) rotate(-2deg)", offset: 0.6 }, { transform: "translate(0,0)" }],
      { duration: 550, easing: "ease-out", composite: "add" }); } catch (e) {}
    // 3D-ara: veren zetten op en de vleugels gaan even half open
    owl.setAttribute("data-schrik", "1"); setTimeout(function () { owl.removeAttribute("data-schrik"); }, 650);
    var nv = Math.random() < 0.5 ? 1 : 2;
    for (var i = 0; i < nv; i++) setTimeout(function () { veer(); UIL.schrikVeren = (UIL.schrikVeren || 0) + 1; }, 120 + i * 220);
  }
  function rekken() {
    if (!kan() || UIL.bezig || UIL.stand !== "thuis" || nood()) return false;
    owl.setAttribute("data-rekt", "1"); setMood("happy", 1800); UIL.gerekt = (UIL.gerekt || 0) + 1;
    setTimeout(function () { owl.removeAttribute("data-rekt"); }, 1800);
    return true;
  }
  function ochtend() {
    var d = new Date(UIL.nu()).toDateString();
    if (isOchtend() && lees("papGerekt", "") !== d && rekken()) { schrijf("papGerekt", d); return true; }
    return false;
  }
  UIL.dagritme = dagritme; UIL.ochtend = ochtend;

  // Tekstwolkjes: na het openen zegt hij iets als je lang weg was, op reis bent (andere tijdzone op je telefoon),
  // of lang niet hebt geoefend (dan verveelt hij zich eerst: tikken tegen het scherm en hangen). Eén keer per opening.
  var WOLK_TXT = {
    nl: { terug: "Daar ben je weer! Ik heb je gemist.", oefenen: "Zullen we weer even oefenen?", reis: "Op reis? Ik ga met je mee!", doel: "Je bent nu waar ze {taal} spreken. Probeer eens een zin in het echt!" },
    en: { terug: "There you are again! I missed you.", oefenen: "Shall we practise a bit again?", reis: "Travelling? I'm coming with you!", doel: "You're now where they speak {taal}. Try a sentence for real!" },
    de: { terug: "Da bist du ja wieder! Ich habe dich vermisst.", oefenen: "Wollen wir wieder ein bisschen üben?", reis: "Auf Reisen? Ich komme mit!", doel: "Du bist jetzt da, wo man {taal} spricht. Probier mal einen Satz in echt!" },
    fr: { terug: "Te revoilà ! Tu m'as manqué.", oefenen: "On s'entraîne un peu ?", reis: "En voyage ? Je viens avec toi !", doel: "Tu es là où on parle {taal}. Essaie une phrase pour de vrai !" },
    es: { terug: "¡Ya estás aquí otra vez! Te he echado de menos.", oefenen: "¿Practicamos un poco otra vez?", reis: "¿De viaje? ¡Voy contigo!", doel: "Ahora estás donde se habla {taal}. ¡Prueba una frase de verdad!" }
  };
  var TAALNAAM = {
    es: { nl: "Spaans", en: "Spanish", de: "Spanisch", fr: "espagnol", es: "español" },
    de: { nl: "Duits", en: "German", de: "Deutsch", fr: "allemand", es: "alemán" },
    fr: { nl: "Frans", en: "French", de: "Französisch", fr: "français", es: "francés" },
    en: { nl: "Engels", en: "English", de: "Englisch", fr: "anglais", es: "inglés" },
    nl: { nl: "Nederlands", en: "Dutch", de: "Niederländisch", fr: "néerlandais", es: "neerlandés" }
  };
  var GROET = { es: "¡Hola!", de: "Hallo!", fr: "Bonjour !", en: "Hello!", nl: "Hoi!" };
  // Tijdzones van landen waar de doeltaal gesproken wordt
  var DOEL_TZ = {
    es: /^(Europe\/Madrid|Atlantic\/Canary|Africa\/Ceuta|America\/(Mexico_City|Cancun|Merida|Monterrey|Matamoros|Chihuahua|Mazatlan|Tijuana|Hermosillo|Bahia_Banderas|Ojinaga|Ciudad_Juarez|Guatemala|El_Salvador|Tegucigalpa|Managua|Costa_Rica|Panama|Havana|Santo_Domingo|Puerto_Rico|Bogota|Caracas|Guayaquil|Lima|La_Paz|Santiago|Punta_Arenas|Asuncion|Montevideo|Buenos_Aires|Argentina\/.+))$/,
    de: /^Europe\/(Berlin|Vienna|Zurich|Busingen|Vaduz)$/,
    fr: /^(Europe\/(Paris|Monaco|Brussels|Luxembourg)|Indian\/Reunion|America\/(Martinique|Guadeloupe|Cayenne)|Pacific\/(Noumea|Tahiti))$/,
    en: /^(Europe\/(London|Dublin)|America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Anchorage|Detroit|Boise|Indiana\/.+|Kentucky\/.+|Toronto|Vancouver|Edmonton|Winnipeg|Halifax|St_Johns)|Pacific\/(Honolulu|Auckland)|Australia\/.+)$/,
    nl: /^(Europe\/(Amsterdam|Brussels)|America\/(Paramaribo|Curacao|Aruba|Kralendijk|Lower_Princes))$/
  };
  function uiTaal() { var t = document.body.getAttribute("data-taal") || "nl"; return WOLK_TXT[t] ? t : "nl"; }
  var wolkEl = null, wolkTimer = null;
  function wolkWeg() { clearTimeout(wolkTimer); if (wolkEl && wolkEl.parentNode) wolkEl.parentNode.removeChild(wolkEl); wolkEl = null; }
  function wolk(tekst, soort) {
    wolkWeg();
    if (nood() || !owl.isConnected) return null;
    var r = owl.getBoundingClientRect(), w = document.createElement("div");
    w.id = "papWolk"; w.className = "pap-wolk pap-" + soort; w.setAttribute("role", "status");
    w.textContent = tekst;
    w.style.left = Math.max(8, Math.round(r.left)) + "px"; w.style.top = Math.round(Math.max(4, r.bottom) + 8) + "px";
    w.addEventListener("click", wolkWeg);
    document.body.appendChild(w); wolkEl = w;
    UIL.wolk = { soort: soort, tekst: tekst };
    wolkTimer = setTimeout(wolkWeg, UIL.WOLKDUUR);
    return w;
  }
  function vervelen() {
    UIL.verveeld = (UIL.verveeld || 0) + 1;
    if (!kan()) return;
    owl.setAttribute("data-verveelt", "1");
    setTimeout(function () { owl.removeAttribute("data-verveelt"); }, 4200);
  }
  function begroeten() {
    if (nood()) return null;
    var nu = UIL.nu(), gezien = lees("papGezien", 0), geoefend = lees("papGeoefend", 0), tz = UIL.tz();
    schrijf("papGezien", nu);
    if (!geoefend) { geoefend = nu; schrijf("papGeoefend", nu); }   // eerste keer: vanaf nu tellen
    var thuisTz = lees("papThuisTz", ""), reisTz = lees("papReisTz", ""), t = WOLK_TXT[uiTaal()], soort = null, tekst = "";
    if (!thuisTz && tz) { thuisTz = tz; schrijf("papThuisTz", tz); }
    if (tz && tz === thuisTz && reisTz) schrijf("papReisTz", "");
    else if (tz && tz !== thuisTz && tz !== reisTz) {
      schrijf("papReisTz", tz); soort = "reis";
      var doel = window.SP_DOEL || "es";
      if (DOEL_TZ[doel] && DOEL_TZ[doel].test(tz)) tekst = (GROET[doel] || "") + " " + t.doel.replace("{taal}", (TAALNAAM[doel] || {})[uiTaal()] || "");
    }
    if (!soort && gezien && nu - gezien >= UIL.WEG) soort = "terug";
    if (!soort && nu - geoefend >= UIL.WEG && nu - lees("papVerveeld", 0) >= UIL.WEG) soort = "oefenen";
    if (!soort || !praatAan()) return null;
    UIL.begroet = soort;
    if (soort === "oefenen") { schrijf("papVerveeld", nu); vervelen(); setTimeout(function () { wolk(t.oefenen, "denk"); }, kan() ? 1500 : 0); }
    else wolk(tekst || t[soort], "spreek");
    return soort;
  }
  UIL.begroeten = begroeten; UIL.wolkWeg = wolkWeg;
  function naLanden() {
    var s = begroeten();
    if (isNacht()) { clearTimeout(slaapTimer); slaapTimer = setTimeout(dagritme, s ? UIL.WOLKDUUR + 1700 : 2500); }
    else { if (s !== "oefenen") ochtend(); dagritme(); }
  }
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "hidden") { schrijf("papGezien", UIL.nu()); wolkWeg(); return; }
    if (UIL.aanvlieg !== "klaar") return;
    var s = begroeten(); if (!isNacht() && s !== "oefenen") ochtend(); dagritme();
  });

  // Op de Nood-pagina blijft hij rustig: geen wolkje, niet meekijken of uit zichzelf vliegen; vliegt hij net, dan
  // staat hij meteen weer op zijn stok.
  new MutationObserver(function () {
    if (!nood()) return;
    wolkWeg(); kijkReset(); clearTimeout(zitTimer);
    if (UIL.bezig && UIL.aanvlieg !== "wacht" && UIL.aanvlieg !== "vliegt") { try { owl.getAnimations().forEach(function (a) { a.cancel(); }); } catch (e) {} }
    else if (UIL.stand === "elders") thuiskomen();
  }).observe(document.body, { attributes: true, attributeFilter: ["class"] });

  // Reageer op nieuwe beurten (blij), fouten (verward) en opnemen (oplettend)
  var lastTurns = document.querySelectorAll(".turn").length;
  var lastBad = "";
  var obs = new MutationObserver(function () {
    var turns = document.querySelectorAll(".turn").length;
    if (turns > lastTurns) setMood("happy", 1600);
    lastTurns = turns;
    var bad = document.querySelector(".bad");
    var badTxt = bad ? bad.textContent : "";
    if (badTxt && badTxt !== lastBad && Date.now() > kopTot) setMood("oops", 2200);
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
  // Met de drie delen onderaan blijft de onderste balk altijd staan: het is de hoofdnavigatie (geen belletje meer nodig)
  var BALK_VAST = true;
  function hideChrome() { if (BALK_VAST) return; document.body.classList.remove("nav-end"); document.body.classList.add("nav-away"); }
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
    if (BALK_VAST) return;
    if (atEnd) showEnd(); else hideChrome();
  }, { passive: true });
  handle.addEventListener("click", showChrome);
})();
