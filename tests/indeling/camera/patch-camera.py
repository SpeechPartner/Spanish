#!/usr/bin/env python3
# Testversie: Foto vertalen (camera). Tekst lezen uit een foto op de telefoon zelf (Tesseract.js) en vertalen.
# Gebruik: python3 patch-camera.py <map van de testversie>
import sys, os, shutil
D = sys.argv[1]
HIER = os.path.dirname(os.path.abspath(__file__))

def vervang(pad, oud, nieuw, n=1):
    t = open(pad, encoding="utf8").read()
    k = t.count(oud)
    if k != n:
        sys.exit("patch-camera: %s: %d keer gevonden (verwacht %d): %r" % (pad, k, n, oud[:70]))
    open(pad, "w", encoding="utf8").write(t.replace(oud, nieuw))

for f in ("ocr.js",):
    shutil.copy(os.path.join(HIER, f), os.path.join(D, "js", f))
I = os.path.join(D, "index.html")
vervang(I, '<script src="js/app.js"></script>', '<script src="js/ocr.js"></script>\n<script src="js/app.js"></script>')
vervang(I, '''🎤<span class="mic-taal">ES</span></button>''', '''🎤<span class="mic-taal">ES</span></button>
    <button id="cbtn" class="btn mic cam" type="button" aria-label="Foto vertalen" data-i18n-aria="Foto vertalen">📷</button>
    <input id="camIn" type="file" accept="image/*" hidden>''')
SW = os.path.join(D, "sw.js")
vervang(SW, '  "./js/app.js",', '  "./js/ocr.js",\n  "./js/app.js",')
# De motor en taalbestanden (map /Spanish/ocr/) staan in hun eigen cache: niet nog eens in de cache van de app
vervang(SW, '''  if (new URL(event.request.url).pathname.indexOf("/vertaaltest/") >= 0) {''',
'''  if (new URL(event.request.url).pathname.indexOf("/Spanish/ocr/") >= 0) { event.respondWith(caches.match(event.request).then((c) => c || fetch(event.request))); return; }
  if (new URL(event.request.url).pathname.indexOf("/vertaaltest/") >= 0) {''')

A = os.path.join(D, "js", "app.js")
vervang(A, '''["leerpad", "Leerpad"], ["naslag", "Naslag"]
  ];''', '''["leerpad", "Leerpad"], ["naslag", "Naslag"], ["camera", "Foto vertalen"]
  ];''')
vervang(A, '''tabs: ["gesprek", "zinnen"], extra: ["reageren"] },''', '''tabs: ["gesprek", "zinnen"], extra: ["reageren", "camera"] },''')
vervang(A, '''mijnzinnen: viewMijnZinnen, vandaag: viewVandaag, leerpad: viewLeerpad, naslag: viewNaslag
  };''', '''mijnzinnen: viewMijnZinnen, vandaag: viewVandaag, leerpad: viewLeerpad, naslag: viewNaslag, camera: viewCamera
  };''')
vervang(A, '''    document.getElementById("mbtn").onclick = function () {
      if (S.listening) stopMic(); else startMic();
    };
''', '''    document.getElementById("mbtn").onclick = function () {
      if (S.listening) stopMic(); else startMic();
    };
    var cb = document.getElementById("cbtn");
    if (cb) cb.onclick = function () { if (S.listening) stopMic(); if (S.tab === "camera" && camKlaar()) camKies(); else go("camera"); };
    var ci = document.getElementById("camIn");
    if (ci) ci.addEventListener("change", function () { if (ci.files && ci.files[0]) camBestand(ci.files[0]); });
''')

CAM = r'''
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
  var CAM_VERWAR = { o: "dqc0", d: "o", c: "goe", g: "c", i: "lt1", l: "i1", e: "fc", f: "e", u: "v", v: "u", n: "mh", m: "n", h: "n", s: "5", b: "e", t: "i", "0": "o", "1": "il", "5": "s", "6": "g", "8": "b" };
  var CAM_WOORD = null;
  function camKaal(w) { return String(w).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); }
  function camWoorden() {
    if (CAM_WOORD) return CAM_WOORD;
    var V = {}, voeg = function (w) { if (!w || /\s/.test(w)) return; var k = camKaal(w); if (V[k] === undefined) V[k] = w; else if (V[k] !== w) V[k] = null; };
    Object.keys(REVS[lang] || {}).forEach(voeg);
    if (typeof ZINC !== "undefined" && ZINC.ESF) Object.keys(ZINC.ESF).forEach(voeg);
    return (CAM_WOORD = V);
  }
  function camVorm(orig, woord) {
    if (/[A-Za-zÀ-ÿ]/.test(orig) && orig === orig.toUpperCase()) return woord.toUpperCase();
    if (orig.charAt(0) === orig.charAt(0).toUpperCase()) return woord.charAt(0).toUpperCase() + woord.slice(1);
    return woord;
  }
  function camCorrigeer(tekst) {
    var V = camWoorden();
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
      return ks.length === 1 ? camVorm(w, ks[0]) : w;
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
  function camRegel(r, i) {
    var c = el("div", "card cam-regel" + (S.cam.gekozen === i ? " gekozen" : ""));
    c.setAttribute("data-i", String(i));
    var zin = camZin(r.tekst), tx = el("div", "txt");
    if (S.cam.bewerk === i) {
      var inp = document.createElement("input"); inp.type = "text"; inp.value = r.tekst; inp.className = "cam-edit";
      tx.appendChild(inp);
      var ok = btn(L(m("Klaar", "Done", "Fertig", "OK")), "small primary", function () { r.tekst = inp.value.trim() || r.tekst; S.cam.bewerk = null; render(); });
      tx.appendChild(ok);
      setTimeout(function () { inp.focus(); }, 0);
    } else tx.appendChild(el("div", "es", r.tekst));
    var trd = el("div", "nl cam-tr");
    var res = null;
    try { res = esToLang(zin); } catch (e) { res = null; }
    var tr = res && res.text && !res.unsupported && !res.about ? res.text : null;
    // Een hele, grammaticale vertaling als de app die heeft; anders de woorden los en, als die aan staat, de automatische vertaling
    if (tr) trd.textContent = tr;
    else {
      var gb = null; try { gb = glossBlock(zin); } catch (e) { gb = null; }
      if (bergAan() && BERG.staat().status === "klaar") {
        var bd = el("div", "cam-berg", "…"); trd.appendChild(bd);
        bergVraag(bd, zin, BERG_DOEL, lang, function (b) { bd.innerHTML = ""; bd.appendChild(document.createTextNode(b.text)); bd.appendChild(el("span", "berg-mini", " · " + T("automatisch"))); });
      }
      if (gb) trd.appendChild(gb);
      if (!gb && !(bergAan() && BERG.staat().status === "klaar")) trd.textContent = L(m("Geen vertaling. Tik op ✏️ om de tekst te verbeteren.", "No translation. Tap ✏️ to correct the text.", "Keine Übersetzung. Tippe auf ✏️, um den Text zu korrigieren.", "Pas de traduction. Touche ✏️ pour corriger le texte."));
    }
    tx.appendChild(trd);
    c.appendChild(tx);
    // knoppen onder de tekst, zodat lange regels de hele breedte houden
    var knoppen = el("div", "row cam-knoppen-regel");
    knoppen.appendChild(speakBtn(zin));
    knoppen.appendChild(sterKnop(zin, tr || ""));
    var ed = btn("✏️", "speak cam-bewerk", function (e) { e.stopPropagation(); S.cam.bewerk = i; render(); });
    ed.setAttribute("aria-label", L(m("Tekst verbeteren", "Correct the text", "Text korrigieren", "Corriger le texte")));
    knoppen.appendChild(ed);
    c.appendChild(knoppen);
    c.addEventListener("click", function (e) { if (e.target.closest && e.target.closest("button,input")) return; S.cam.gekozen = i; render(); });
    return c;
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
        lijst.appendChild(el("h3", "", L(m("Gevonden tekst", "Text found", "Gefundener Text", "Texte trouvé")) + " (" + c.regels.length + ")"));
        lijst.appendChild(el("div", "note", L(m("Klopt een regel niet helemaal? Tik op ✏️ en verbeter hem; de vertaling past zich aan.", "Is a line not quite right? Tap ✏️ and correct it; the translation updates.", "Stimmt eine Zeile nicht ganz? Tippe auf ✏️ und korrigiere sie; die Übersetzung passt sich an.", "Une ligne n'est pas tout à fait juste ? Touche ✏️ pour la corriger ; la traduction s'adapte."))));
        c.regels.forEach(function (r, i) { lijst.appendChild(camRegel(r, i)); });
      }
      w.appendChild(lijst);
    }
    w.appendChild(el("div", "note cam-tip", L(m("Tip voor de iPhone: lukt het lezen niet, open de foto dan in Foto's, houd je vinger op de tekst (Livetekst), kies Kopieer en plak de tekst in het vertaalvak bovenaan.", "Tip for iPhone: if reading doesn't work, open the photo in Photos, press and hold the text (Live Text), choose Copy and paste the text into the translation box at the top.", "Tipp für das iPhone: Klappt das Lesen nicht, öffne das Foto in Fotos, halte den Finger auf den Text (Live Text), wähle Kopieren und füge den Text oben ins Übersetzungsfeld ein.", "Astuce iPhone : si la lecture ne marche pas, ouvre la photo dans Photos, garde le doigt sur le texte (Texte en direct), choisis Copier et colle le texte dans la zone de traduction en haut."))));
    return w;
  }
'''
vervang(A, '''  // Vandaag: wat je vandaag doet, op één pagina''', CAM + '''  // Vandaag: wat je vandaag doet, op één pagina''')

# Hulpteksten: TAB_GUIDE (het ?-knopje) en HELP_GUIDE
vervang(A, '''    { n: m("Naslag", "Look up", "Nachschlagen", "Référence"),''', '''    { n: m("Foto vertalen", "Translate a photo", "Foto übersetzen", "Traduire une photo"),
      w: m("Maak een foto van een menukaart, bord of etiket: de app leest de tekst en vertaalt elke regel.", "Take a photo of a menu, sign or label: the app reads the text and translates every line.", "Mach ein Foto von einer Speisekarte, einem Schild oder Etikett: Die App liest den Text und übersetzt jede Zeile.", "Prends en photo un menu, un panneau ou une étiquette : l'application lit le texte et traduit chaque ligne."),
      k: [m("Tik bovenaan op 📷 naast de microfoon. De eerste keer download je de leesmotor (eenmalig, ongeveer 28 MB voor alle talen); daarna werkt het offline.", "Tap 📷 next to the microphone at the top. The first time you download the reading engine (once, about 28 MB for all languages); after that it works offline.", "Tippe oben auf 📷 neben dem Mikrofon. Beim ersten Mal lädst du die Lese-Engine herunter (einmalig, etwa 28 MB für alle Sprachen); danach geht es offline.", "Touche 📷 à côté du micro en haut. La première fois, tu télécharges le moteur de lecture (une fois, environ 28 Mo pour toutes les langues) ; ensuite, ça marche hors ligne."),
          m("Tik op Lees tekst. Wil je maar een deel, sleep dan eerst een kader om die tekst.", "Tap Read text. For just one part, first drag a frame around that text.", "Tippe auf Text lesen. Für nur einen Teil zieh zuerst einen Rahmen um diesen Text.", "Touche Lire le texte. Pour une partie seulement, trace d'abord un cadre autour de ce texte."),
          m("Elke regel krijgt een vertaling, 🔊 om hem te horen en ☆ om hem te bewaren. Met ✏️ verbeter je een verkeerd gelezen regel.", "Each line gets a translation, 🔊 to hear it and ☆ to save it. Use ✏️ to correct a misread line.", "Jede Zeile bekommt eine Übersetzung, 🔊 zum Anhören und ☆ zum Speichern. Mit ✏️ korrigierst du eine falsch gelesene Zeile.", "Chaque ligne a une traduction, 🔊 pour l'écouter et ☆ pour la garder. Avec ✏️, tu corriges une ligne mal lue."),
          m("Gedrukte tekst lukt het best. Handschrift en kleine of sierlijke letters lukken vaak niet.", "Printed text works best. Handwriting and small or decorative letters often don't work.", "Gedruckter Text klappt am besten. Handschrift und kleine oder verzierte Buchstaben klappen oft nicht.", "Le texte imprimé marche le mieux. L'écriture manuscrite et les lettres petites ou décoratives marchent souvent mal.")] },
    { n: m("Naslag", "Look up", "Nachschlagen", "Référence"),''')
C = os.path.join(D, "js", "content.js")
vervang(C, '''  { t: m("Gesprek: tolkmodus", "Conversation: interpreter mode", "Gespräch: Dolmetschmodus", "Conversation : mode interprète"), s: [''', '''  { t: m("Foto vertalen", "Translate a photo", "Foto übersetzen", "Traduire une photo"), s: [
    m("Tik bovenaan op 📷, naast de microfoon. De eerste keer download je eenmalig de leesmotor (ongeveer 28 MB, voor alle talen). Daarna werkt het zonder internet en blijft de foto op je telefoon.", "Tap 📷 at the top, next to the microphone. The first time, you download the reading engine once (about 28 MB, for all languages). After that it works without internet and the photo stays on your phone.", "Tippe oben auf 📷 neben dem Mikrofon. Beim ersten Mal lädst du einmalig die Lese-Engine herunter (etwa 28 MB, für alle Sprachen). Danach geht es ohne Internet und das Foto bleibt auf deinem Telefon.", "Touche 📷 en haut, à côté du micro. La première fois, tu télécharges une fois le moteur de lecture (environ 28 Mo, pour toutes les langues). Ensuite, ça marche sans internet et la photo reste sur ton téléphone."),
    m("Maak of kies een foto van een menukaart, bord, bon of etiket. Tik op Lees tekst; voor een deel sleep je eerst een kader om die tekst.", "Take or choose a photo of a menu, sign, receipt or label. Tap Read text; for one part, first drag a frame around that text.", "Mach oder wähle ein Foto von einer Speisekarte, einem Schild, Bon oder Etikett. Tippe auf Text lesen; für einen Teil zieh zuerst einen Rahmen um diesen Text.", "Prends ou choisis une photo d'un menu, d'un panneau, d'un ticket ou d'une étiquette. Touche Lire le texte ; pour une partie, trace d'abord un cadre autour de ce texte."),
    m("Elke gevonden regel krijgt een vertaling, 🔊 en ☆. Klopt een regel niet, tik dan op ✏️ en verbeter hem.", "Every line found gets a translation, 🔊 and ☆. If a line is wrong, tap ✏️ and correct it.", "Jede gefundene Zeile bekommt eine Übersetzung, 🔊 und ☆. Stimmt eine Zeile nicht, tippe auf ✏️ und korrigiere sie.", "Chaque ligne trouvée a une traduction, 🔊 et ☆. Si une ligne est fausse, touche ✏️ et corrige-la."),
    m("Gedrukte tekst lukt het best, recht van voren en met genoeg licht. Handschrift en kleine of sierlijke letters lukken vaak niet. Op de iPhone kun je dan Livetekst gebruiken: houd in Foto's je vinger op de tekst, kies Kopieer en plak hem in het vertaalvak.", "Printed text works best, straight on and with enough light. Handwriting and small or decorative letters often don't work. On iPhone you can then use Live Text: in Photos, press and hold the text, choose Copy and paste it into the translation box.", "Gedruckter Text klappt am besten, gerade von vorn und mit genug Licht. Handschrift und kleine oder verzierte Buchstaben klappen oft nicht. Auf dem iPhone kannst du dann Live Text nutzen: Halte in Fotos den Finger auf den Text, wähle Kopieren und füge ihn ins Übersetzungsfeld ein.", "Le texte imprimé marche le mieux, bien en face et avec assez de lumière. L'écriture manuscrite et les lettres petites ou décoratives marchent souvent mal. Sur iPhone, utilise alors Texte en direct : dans Photos, garde le doigt sur le texte, choisis Copier et colle-le dans la zone de traduction.")] },
  { t: m("Gesprek: tolkmodus", "Conversation: interpreter mode", "Gespräch: Dolmetschmodus", "Conversation : mode interprète"), s: [''')
with open(os.path.join(D, "css", "app.css"), "a", encoding="utf8") as f:
    f.write(open(os.path.join(HIER, "camera.css"), encoding="utf8").read())

# Knoplabel (aria) via T(): UI-woordenboek
with open(os.path.join(D, "js", "i18n.js"), "a", encoding="utf8") as f:
    f.write('\nUI["Foto vertalen"] = m("Foto vertalen", "Translate a photo", "Foto übersetzen", "Traduire une photo");\n')
# Spaanse gebruikerstaal in de apps Duits, Frans, Engels en Nederlands (i18n-es.js, sleutel = Nederlandse tekst)
ES = os.path.join(D, "js", "i18n-es.js")
if os.path.exists(ES):
    import json
    bestaand = open(ES, encoding="utf8").read()
    regels = []
    for nl, es in json.load(open(os.path.join(HIER, "es-ui-camera.json"), encoding="utf8")).items():
        sleutel = "ES_UI[" + json.dumps(nl, ensure_ascii=False) + "]"
        if sleutel not in bestaand:
            regels.append(sleutel + " = " + json.dumps(es, ensure_ascii=False) + ";")
    with open(ES, "a", encoding="utf8") as f:
        f.write("\n// Foto vertalen\n" + "\n".join(regels) + "\n")
print("patch-camera: klaar")
