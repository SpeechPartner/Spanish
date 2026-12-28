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

  // ---------- Uitrekenen: één voor één, met voorrang en geheugen ----------
  // Een zin uitrekenen kost op een telefoon soms een paar seconden. Daarom:
  // - zinnen die op het scherm staan worden op de achtergrond alvast uitgerekend (voorbereid), zodat een tik direct klinkt;
  // - een uitgerekende zin wordt onthouden (de laatste 80), zodat herhalen direct klinkt;
  // - wat je zelf aantikt gaat voor op het voorbereiden.
  // Een mislukte zin blokkeert de rest niet meer (vroeger bleef de wachtrij na één fout op "mislukt" staan).
  var hoog = [], laag = [], bezig = false, geheugen = {}, volgorde = [], onderweg = {}, MAX_GEHEUGEN = 80, MAX_LAAG = 12;
  function sleutel(text, voice) { return voice + "|" + text; }
  function onthoud(k, blob) {
    if (!geheugen[k]) volgorde.push(k);
    geheugen[k] = blob;
    while (volgorde.length > MAX_GEHEUGEN) delete geheugen[volgorde.shift()];
  }
  function pomp() {
    if (bezig) return;
    var taak = hoog.shift() || laag.pop();   // eigen tik eerst; bij voorbereiden de nieuwste zin eerst
    if (!taak) return;
    bezig = true;
    var klaar = function () { bezig = false; pomp(); };
    var pr;
    try { pr = Promise.resolve(window.PIPER.predict({ text: taak.text, voiceId: taak.voice }, taak.progress)); }
    catch (e) { pr = Promise.reject(e); }
    pr.then(function (blob) { taak.ok(blob); klaar(); }, function (e) { taak.nee(e); klaar(); });
  }
  function synth(text, voice, progress, voorrang) {
    var k = sleutel(text, voice);
    if (geheugen[k]) return Promise.resolve(geheugen[k]);
    if (onderweg[k]) {
      // Staat al in de wachtrij: bij een eigen tik naar voren halen
      if (voorrang) { var i = laag.indexOf(onderweg[k].taak); if (i >= 0) { laag.splice(i, 1); hoog.push(onderweg[k].taak); } }
      return onderweg[k].p;
    }
    var taak = { text: text, voice: voice, progress: progress };
    var p = new Promise(function (ok, nee) { taak.ok = ok; taak.nee = nee; }).then(function (blob) {
      delete onderweg[k]; if (blob) onthoud(k, blob); return blob;
    }, function (e) { delete onderweg[k]; throw e; });
    onderweg[k] = { p: p, taak: taak };
    if (voorrang) hoog.push(taak);
    else {
      laag.push(taak);
      while (laag.length > MAX_LAAG) { var weg = laag.shift(); delete onderweg[sleutel(weg.text, weg.voice)]; weg.nee(new Error("overgeslagen")); }
    }
    p.catch(function () {});
    pomp();
    return p;
  }
  // Zin alvast uitrekenen (op de achtergrond), als de natuurlijke stem aan en klaar is
  function voorbereid(text, code) {
    var voice = VOICES[code];
    if (!text || !allowed || !voice || !ready[voice] || !available(voice)) return;
    synth(String(text), voice, null, false);
  }
  function inGeheugen(text, code) { return !!geheugen[sleutel(String(text), VOICES[code])]; }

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
    }, true).then(function () {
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
  // Knoppen die de microfoon aanzetten: daar géén stil geluid of stille stem starten. Op de iPhone kan dat
  // tegelijk met het aanzetten van de microfoon de opname verstoren (stilte of een afgebroken opname).
  var MIC_KNOP = "#mbtn, .mic-btn, .g-mic, .g-opnieuw, .opname-knop";
  function ontgrendel(e) {
    var doel = e && e.target;
    if (doel && doel.closest && doel.closest(MIC_KNOP)) return;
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
  // Vóór het opnemen: de vaste speler en de ingebouwde stem helemaal loslaten. Op de iPhone kan een speler die
  // (stil) heeft afgespeeld de microfoon blokkeren: de opname blijft dan leeg ("opname 0 s"). Bij de volgende tik
  // na het opnemen wordt het geluid weer vrijgegeven.
  function loslaten() {
    stop();
    if (speler) { try { speler.pause(); speler.removeAttribute("src"); speler.load(); } catch (e) {} }
    vrij = false; sysVrij = false;
    try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {}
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
  // Zo lang mag uitrekenen duren; daarna spreekt meteen de ingebouwde stem (de natuurlijke versie wordt wel
  // onthouden, zodat de volgende tik op dezelfde zin direct met de natuurlijke stem klinkt).
  var SNEL = 1000;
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
    function speel(blob) {
      if (mijn !== gen || klaar) return;   // intussen een andere zin, of de reservestem spreekt al
      var sp = maakSpeler();
      if (!sp) { reserve(); return; }
      if (wacht) { clearTimeout(wacht); wacht = null; }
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
    }
    var k = sleutel(String(text), voice);
    if (geheugen[k]) { speel(geheugen[k]); UIL_STEM.direct++; return true; }
    wacht = setTimeout(function () { UIL_STEM.reserveSnel++; reserve(); }, SNEL);   // te traag: meteen de ingebouwde stem
    synth(String(text), voice, null, true).then(speel, reserve);
    return true;
  }
  var UIL_STEM = { direct: 0, reserveSnel: 0 };   // tellers voor de test

  window.PiperTTS = { speak: speak, stop: stop, loslaten: loslaten, voices: VOICES, setAllowed: setAllowed, prepare: prepare, isReady: isReady, ontgrendel: ontgrendel, voorbereid: voorbereid, inGeheugen: inGeheugen, tellers: UIL_STEM, zetSnel: function (ms) { SNEL = ms; } };
})();
