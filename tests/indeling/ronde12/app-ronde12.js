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
    try { store.set("whBezig", Object.assign({ c: S.convo.slice(-20), tk: (S.tolk || []).slice(-20) }, b)); } catch (e) { try { store.set("whBezig", b); } catch (x) {} }
  }
  function merk(k, aan) { if (!isIOS() || !!MERK[k] === !!aan) return; if (aan) MERK[k] = 1; else delete MERK[k]; merkSchrijf(); }
  window.addEventListener("pagehide", function () { if (isIOS() && store.get("whBezig", null)) store.set("whBezig", null); });
  document.addEventListener("visibilitychange", merkSchrijf);
  (function () {
    var b = isIOS() ? store.get("whBezig", null) : null;
    if (b) store.set("whBezig", null);
    if (b && Date.now() - b.t < 15 * 60000) { MERK_OUD = b; ZUINIG = true; store.set("zuinig", true); }
    window.SP_ZUINIG = ZUINIG;
  })();
  // De vertaler (berg.js) meldt wanneer hij begint en klaar is. In de zuinige stand staat er maar één zwaar onderdeel tegelijk klaar.
  window.SP_GEHEUGEN = {
    iphone: isIOS,
    voor: function () { merk("vertalen", true); if (ZUINIG && !S.listening && !S.whLoading && !MERK.opname) whReset(); },
    na: function () { merk("vertalen", false); }
  };
  // Is het spraakmodel echt op de telefoon bewaard? Bij een volle opslag lukt dat niet en zou het telkens opnieuw downloaden.
  function whBewaard() {
    if (typeof caches === "undefined") return;
    caches.open("transformers-cache").then(function (c) { return c.keys(); }).then(function (l) {
      if (l.some(function (r) { return /whisper/.test(r.url); })) return;
      whLog("spraakmodel niet bewaard (opslag vol?)");
      S.note = L(m("Het spraakmodel is niet op je telefoon bewaard. Waarschijnlijk is de opslag vol. Maak ruimte vrij, anders downloadt de app het elke keer opnieuw.", "The speech model was not saved on your phone. The storage is probably full. Free up some space, otherwise the app downloads it again every time.", "Das Sprachmodell wurde nicht auf deinem Handy gespeichert. Wahrscheinlich ist der Speicher voll. Mach Platz frei, sonst lädt die App es jedes Mal neu herunter.", "Le modèle vocal n'a pas été enregistré sur ton téléphone. Le stockage est sans doute plein. Libère de la place, sinon l'application le retélécharge à chaque fois."));
      if (S.tab === "gesprek") render();
    }).catch(function () {});
  }
  function merkHerstel() {
    var b = MERK_OUD; if (!b) return; MERK_OUD = null;
    WH_LOG = (b.log || []).concat(["--- app opnieuw gestart door het toestel, tijdens: " + b.wat + (b.z ? " (zuinige stand)" : "")]);
    var gsp = b.tab === "gesprek" && b.mode !== "oefen";
    if (gsp) { S.convo = b.c || []; S.tolk = b.tk || []; S.gMode = b.mode; }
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
    var rij = document.getElementById("zuinigRij"), c = document.getElementById("zuinigOk"); if (!rij || !c) return;
    rij.hidden = !isIOS(); c.checked = ZUINIG;
    c.onchange = function () {
      ZUINIG = window.SP_ZUINIG = c.checked; store.set("zuinig", ZUINIG);
      if (window.PiperTTS && PiperTTS.setAllowed) PiperTTS.setAllowed(!ZUINIG && !!store.get("piperOk", false));
      var n = document.getElementById("zuinigNote"); n.hidden = false; n.textContent = L(m("Sluit de app en open hem opnieuw. Dan geldt het helemaal.", "Close the app and open it again. Then it fully applies.", "Schließe die App und öffne sie neu. Dann gilt es ganz.", "Ferme l'application et rouvre-la. Ce sera alors entièrement actif."));
    };
  }
