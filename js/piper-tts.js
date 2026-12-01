// Natuurlijke stem met Piper (open source, gratis, draait in de browser op het toestel).
// Eerste keer per taal wordt het stemmodel (±60 MB) eenmalig gedownload en daarna bewaard.
// Zolang het model nog niet klaar is, of als Piper faalt, spreekt de app met de ingebouwde stem.
(function () {
  // Stemmen met een vrije licentie (CC0, CC BY 4.0 of public domain). Zie README voor de vermelding.
  var VOICES = {
    nl: "nl_NL-pim-medium",
    de: "de_DE-thorsten-medium",
    fr: "fr_FR-siwis-medium",
    en: "en_US-joe-medium",
    es: "es_ES-davefx-medium"
  };
  var ready = {}, warming = {}, failed = {}, chain = Promise.resolve(), cur = null;
  // Pas na toestemming (Instellingen > Natuurlijke stem) wordt het stemmodel gedownload. Zonder toestemming
  // gebruikt de app de ingebouwde stem van het toestel en maakt Piper geen contact met internet.
  var allowed = false;
  function setAllowed(b) { allowed = !!b; }
  // Elke nieuwe zin krijgt een volgnummer. Een zin die later klaar is dan een nieuwere, wordt niet meer
  // afgespeeld: zo lopen twee voorbeelden nooit door elkaar.
  var gen = 0;

  function available(voice) {
    return !failed[voice] && !!window.PIPER && typeof window.PIPER.predict === "function" && typeof WebAssembly !== "undefined";
  }

  // Alle synthese-aanvragen één voor één, zodat de werker niet door elkaar loopt.
  function synth(text, voice, progress) {
    chain = chain.then(function () { return window.PIPER.predict({ text: text, voiceId: voice }, progress); });
    return chain;
  }

  // Stemmodel downloaden en klaarzetten, met voortgang: onProgress(0..1), onDone(true/false)
  var luisteraars = {};
  function prepare(code, onProgress, onDone) {
    var voice = VOICES[code];
    if (!voice || !available(voice)) { if (onDone) onDone(false); return; }
    if (ready[voice]) { if (onDone) onDone(true); return; }
    (luisteraars[voice] = luisteraars[voice] || []).push({ p: onProgress, d: onDone });
    if (warming[voice]) return;
    warming[voice] = true;
    var files = {};
    function meld(type, waarde) { (luisteraars[voice] || []).forEach(function (l) { var f = l[type]; if (f) try { f(waarde); } catch (e) {} }); }
    synth("Hola.", voice, function (pr) {
      if (!pr || !pr.url || !pr.total) return;
      files[pr.url] = [pr.loaded || 0, pr.total];
      var l = 0, t = 0;
      for (var k in files) { l += files[k][0]; t += files[k][1]; }
      meld("p", t ? l / t : 0);
    }).then(function () {
      ready[voice] = true; warming[voice] = false; meld("d", true); luisteraars[voice] = [];
    }, function () {
      failed[voice] = true; warming[voice] = false; meld("d", false); luisteraars[voice] = [];
    });
  }
  function isReady(code) { return !!ready[VOICES[code]]; }

  // ---------- Geluid vrijgeven (iPhone) ----------
  // iOS speelt alleen geluid af als dat direct op een tik volgt. De natuurlijke stem rekent een zin eerst uit en speelt
  // hem pas daarna af; dan ziet iOS het afspelen niet meer als gevolg van de tik en houdt het tegen. Daarom gebruikt de
  // app één vaste speler die bij een tik (stil) wordt gestart: daarna mag die speler ook later afspelen. Om dezelfde
  // reden wordt de ingebouwde stem bij de eerste tik met een stille zin vrijgegeven, zodat de reservestem ook werkt.
  var STIL = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=";
  var speler = null, vrij = false, sysVrij = false, wacht = null, url = null;
  var WACHTTIJD = 2500;   // zo lang mag het duren voordat het afspelen echt begint; anders de ingebouwde stem
  function maakSpeler() {
    if (!speler && typeof Audio !== "undefined") {
      speler = new Audio();
      try { speler.setAttribute("playsinline", ""); speler.preload = "auto"; } catch (e) {}
    }
    return speler;
  }
  function ontgrendel() {
    var sp = maakSpeler();
    if (sp && !vrij && !cur) {
      try {
        sp.src = STIL; sp.volume = 0;
        var pr = sp.play();
        if (pr && pr.then) pr.then(function () { vrij = true; sp.volume = 1; }, function () { sp.volume = 1; });
        else { vrij = true; sp.volume = 1; }
      } catch (e) {}
    }
    if (!sysVrij && window.speechSynthesis && typeof SpeechSynthesisUtterance !== "undefined") {
      try { var u = new SpeechSynthesisUtterance(" "); u.volume = 0; speechSynthesis.speak(u); sysVrij = true; } catch (e) {}
    }
  }
  function opruimen() {
    if (wacht) { clearTimeout(wacht); wacht = null; }
    if (url) { try { URL.revokeObjectURL(url); } catch (e) {} url = null; }
  }

  function stop() {
    gen++;
    opruimen();
    if (cur) { try { cur.pause(); } catch (e) {} cur = null; }
  }

  if (typeof document !== "undefined" && document.addEventListener) {
    // De eerste tik ergens in de app geeft het geluid vrij
    ["touchend", "click", "keydown"].forEach(function (t) { document.addEventListener(t, ontgrendel, true); });
    // Naar de achtergrond: stoppen. Terug: de ingebouwde stem losmaken (die blijft op iOS soms hangen) en het geluid
    // bij de volgende tik opnieuw vrijgeven.
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "hidden") stop();
      try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {}
      vrij = false; sysVrij = false;
    });
  }

  // Geeft true terug als Piper de zin afspeelt. Anders false: de aanroeper gebruikt dan de ingebouwde stem.
  // De ingebouwde stem wordt ook gebruikt als het afspelen zelf mislukt (fallback).
  function speak(text, code, rate, fallback) {
    var voice = VOICES[code];
    if (!allowed || !voice || !available(voice)) return false;
    if (!ready[voice]) { prepare(code); return false; }
    ontgrendel();                      // nog binnen de tik: speler vrijgeven
    stop();
    try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {}
    var mijn = gen, klaar = false;
    function reserve() {
      if (klaar || mijn !== gen) return;
      klaar = true; stop();
      if (fallback) fallback();
    }
    synth(text, voice).then(function (blob) {
      if (mijn !== gen) return;        // intussen is er een andere zin gevraagd
      var sp = maakSpeler();
      if (!sp) { reserve(); return; }
      url = URL.createObjectURL(blob);
      cur = sp;
      sp.volume = 1;
      sp.onplaying = function () { if (mijn === gen) { klaar = true; if (wacht) { clearTimeout(wacht); wacht = null; } } };
      sp.onended = function () { if (mijn === gen) { opruimen(); cur = null; } };
      sp.onerror = function () { if (mijn === gen && !klaar) reserve(); };
      sp.src = url;
      sp.playbackRate = Math.min(1.5, Math.max(0.5, rate || 1));
      // Begint het afspelen niet op tijd (iOS houdt het tegen of de speler blijft hangen), dan de ingebouwde stem
      wacht = setTimeout(reserve, WACHTTIJD);
      var pr = sp.play();
      if (pr && pr.then) pr.then(function () { if (mijn === gen) { klaar = true; if (wacht) { clearTimeout(wacht); wacht = null; } } }, reserve);
    }).catch(reserve);
    return true;
  }

  window.PiperTTS = { speak: speak, stop: stop, voices: VOICES, setAllowed: setAllowed, prepare: prepare, isReady: isReady, ontgrendel: ontgrendel };
})();
