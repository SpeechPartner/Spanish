// Zinsoort: leestekens bij herkende spraak, logisch afgeleid in plaats van "gehoord".
// De spraakherkenning zet leestekens soms niet of verkeerd (geen ?, geen ¿, geen komma na een begroeting).
// Deze module leidt ze af, in deze volgorde:
//   1. een zin die de app kent (situatieboek, taalgids): die vorm, met zijn leestekens;
//   2. de zin zelf: vraagwoord vooraan, werkwoord vooraan (Duits, Nederlands, Engels), "est-ce que" en inversie
//      (Frans), staartvraag ("¿no?", "oder?", "toch?", "right?"), uitroep ("¡Qué bien!", "Wie schön!");
//   3. de toon: stijgt de stem aan het eind (gemeten in de opname), dan een vraag; daalt hij, dan een mededeling.
//      Alleen voor zinnen waar de woorden het niet zeggen ("Tienes hijos", "Tu viens samedi", "Je komt morgen");
//   4. het gesprek: volgt de zin op een vraag van de ander, dan is het meestal een antwoord.
// Een zin die al eindigt op ? of ! houdt die (de herkenning had het dan zelf). Getypte tekst verandert niet:
// alleen wat de microfoon hoorde gaat hierdoor. Offline, zonder taalmodel. Gedeeld door alle vijf apps.
var ZINSOORT = (function () {
  "use strict";
  var A = "[a-zà-ÿœæß']";
  // \b werkt niet na een letter met accent ("qué", "où"): een eigen woordgrens
  var GRENS = "(?=$|[^a-zà-ÿœæß])";
  function re(s) { return new RegExp(s.split("\\b").join(GRENS), "i"); }
  // Begroeting of tussenwerpsel vooraan: daarna een komma ("Hola, ¿qué tal?")
  var KOP = {
    es: re("^(hola|buenos días|buenas tardes|buenas noches|buenas|perdone|perdona|disculpe|disculpa|oye|oiga|mira|bueno|vale|sí|no|gracias|muchas gracias|vaya|claro|por cierto)\\b"),
    de: re("^(hallo|hi|hey|guten tag|guten morgen|guten abend|entschuldigung|entschuldigen sie|ja|nein|danke|vielen dank|also|na|ach so|übrigens)\\b"),
    fr: re("^(bonjour|bonsoir|salut|coucou|pardon|excusez-moi|excuse-moi|oui|non|merci|merci beaucoup|bon|alors|au fait|ah bon)\\b"),
    en: re("^(hello|hi|hey|good morning|good afternoon|good evening|excuse me|sorry|yes|no|thanks|thank you|well|okay|ok|oh|by the way)\\b"),
    nl: re("^(hallo|hoi|hé|goedendag|goedemorgen|goedemiddag|goedenavond|pardon|sorry|ja|nee|dank je|dank u|bedankt|nou|oké|o|trouwens)\\b")
  };
  // Een vraag door een vraagwoord vooraan
  var VRAAGWOORD = {
    es: re("^(y |pero |entonces )?(qu[eé]|qui[eé]n(es)?|c[oó]mo|d[oó]nde|ad[oó]nde|de d[oó]nde|cu[aá]ndo|cu[aá]nt[oa]s?|cu[aá]l(es)?|por qu[eé]|para qu[eé]|a qu[eé]|en qu[eé]|con qui[eé]n|de qu[eé])\\b"),
    de: re("^(und |aber |also )?(was|wer|wen|wem|wessen|wie|wo|wohin|woher|wann|warum|wieso|weshalb|welche[rsnm]?|wie viel(e)?|womit|worüber)\\b"),
    fr: re("^(et |mais |alors )?(qu'est-ce|est-ce que|est-ce qu'|où|quand|comment|pourquoi|combien|quel(le)?s?|qui|que|d'où|à quelle)\\b"),
    en: re("^(and |but |so )?(what|who|whom|whose|where|when|why|how|which)\\b"),
    nl: re("^(en |maar |dus )?(wat|wie|waar|wanneer|waarom|hoe|welke?|hoeveel|hoelang|waarmee|waarover)\\b")
  };
  // Werkwoord vooraan met een persoon erna: een vraag (Duits, Nederlands, Engels)
  var WW_VOOR = {
    en: re("^(do|does|did|is|are|was|were|can|could|will|would|shall|should|have|has|had|may|might|must|isn't|aren't|don't|doesn't|didn't|can't|won't)\\s+(i|you|we|they|he|she|it|there|this|that|these|those|the|your|my|his|her|our|their|anyone|someone|anything)\\b"),
    de: re("^" + A + "+\\s+(du|ihr|es|er|sie|man|wir|ich|das|dieser|diese|dieses|der|die|hier)\\b"),
    nl: re("^" + A + "+\\s+(je|jij|u|ik|het|er|we|wij|jullie|ze|zij|hij|dit|dat|deze)\\b")
  };
  // Voor Duits en Nederlands: het eerste woord moet een werkwoord zijn (geen lidwoord, voornaamwoord of bijwoord)
  var GEEN_WW = {
    de: re("^(ich|du|er|sie|es|wir|ihr|man|das|der|die|dem|den|ein|eine|einen|mein|dein|hier|da|dort|heute|morgen|gestern|jetzt|dann|so|nur|auch|noch|schon|sehr|gut|ja|nein|danke|bitte|und|aber|oder|weil|dass|wenn|als|nach|mit|bei|von|zu|in|im|am|um|für|auf|an)\\b"),
    nl: re("^(ik|jij|je|hij|zij|ze|het|we|wij|jullie|u|de|een|mijn|jouw|hier|daar|vandaag|morgen|gisteren|nu|dan|zo|alleen|ook|nog|al|heel|goed|ja|nee|dank|alsjeblieft|alstublieft|en|maar|of|omdat|dat|als|naar|met|bij|van|te|in|op|om|voor|aan|er)\\b")
  };
  // Gebiedende wijs met Sie ("Gehen Sie geradeaus"): geen vraag, tenzij de toon stijgt
  var DE_GEBOD = re("^(gehen|nehmen|kommen|warten|rufen|biegen|fahren|klopfen|trinken|ruhen|setzen|bleiben|machen|geben|sagen|schauen|sehen|lassen|folgen|halten|zeigen)\\s+sie\\b");
  // Frans: inversie met streepje of een vraagvorm
  var FR_INV = /\b[a-zàâçéèêëîïôûùüÿœ]+-(tu|vous|il|elle|on|nous|ils|elles|je|t-il|t-elle|t-on)\b/i;
  // Staartvraag aan het eind
  var STAART = {
    es: re("(,?\\s*(¿)?(no|verdad|vale|sí|eh)\\??)$"), de: re("(,?\\s*(oder|nicht wahr|ne|gell|oder nicht)\\??)$"),
    fr: re("(,?\\s*(non|n'est-ce pas|hein|d'accord)\\s*\\??)$"), en: re("(,?\\s*(right|isn't it|aren't you|don't you|okay|ok)\\??)$"),
    nl: re("(,?\\s*(toch|hè|of niet|oké|niet dan)\\??)$")
  };
  // Wedervraag aan het eind: "Bien gracias y tú" -> "Bien, gracias. ¿Y tú?"
  var WEDER = {
    es: re("^(.*?)[,.]?\\s+(y tú|y usted|y vosotros|y ustedes|y a ti|y a usted)$"), de: re("^(.*?)[,.]?\\s+(und du|und sie|und dir|und ihnen|und selbst|und bei dir)$"),
    fr: re("^(.*?)[,.]?\\s+(et toi|et vous|et pour toi|et pour vous)$"), en: re("^(.*?)[,.]?\\s+(and you|how about you|what about you)$"),
    nl: re("^(.*?)[,.]?\\s+(en jij|en u|en met jou|en met u|en jullie)$")
  };
  // Uitroep: korte uitroepen en "wat/qué/wie/how + bijvoeglijk naamwoord" zonder werkwoord
  var UITROEP = {
    es: re("^(hola|gracias|muchas gracias|adiós|hasta luego|hasta pronto|hasta mañana|genial|perfecto|estupendo|claro que sí|enhorabuena|felicidades|bienvenid[oa]s?|encantad[oa]|mucho gusto|vaya|qué (bien|bueno|buena|rico|rica|bonito|bonita|pena|suerte|alegría|interesante|guay|lástima|horror|frío|calor|maravilla|lindo|linda|raro|sorpresa|ilusión|chulo|precioso|preciosa|gusto|bueno verte|bueno verle|alegría verte))$"),
    de: re("^(hallo|danke|vielen dank|tschüss|bis bald|bis später|super|toll|prima|klasse|herzlichen glückwunsch|willkommen|wie (schön|toll|lecker|nett|schade|interessant|gut|spannend)|so ein glück|schade)$"),
    fr: re("^(salut|merci|merci beaucoup|au revoir|à bientôt|à plus tard|super|génial|parfait|bravo|félicitations|bienvenue|enchanté(e)?|que c'est (bon|beau|bien)|quel(le)? (dommage|chance|plaisir|surprise)|c'est (super|génial|top))$"),
    en: re("^(hello|hi|thanks|thank you|goodbye|bye|see you|great|perfect|awesome|congratulations|welcome|how (nice|lovely|great|interesting|sad)|what a (shame|pity|surprise)|nice to meet you)$"),
    nl: re("^(hallo|hoi|dank je|dank u|bedankt|dag|doei|tot ziens|tot straks|super|top|geweldig|perfect|gefeliciteerd|welkom|aangenaam|wat (leuk|fijn|lekker|mooi|jammer|interessant|goed|gezellig))$")
  };
  // Komma voor tegenstelling of "dank je" na een mededeling
  var VOEG = { es: /\s+(pero)\s+/i, de: /\s+(aber|sondern)\s+/i, fr: /\s+(mais)\s+/i, en: /\s+(but)\s+/i, nl: /\s+(maar)\s+/i };
  var DANK = { es: /\s+(gracias)$/i, de: /\s+(danke)$/i, fr: /\s+(merci)$/i, en: /\s+(thanks|thank you)$/i, nl: /\s+(dank je|dank u|bedankt)$/i };

  function kaal(t) { return String(t || "").replace(/^[\s¿¡"“]+/, "").replace(/[\s.!?…"”]+$/, "").trim(); }
  function hoofd(t) { return String(t || "").replace(/^([¿¡"“\s]*)(\S)/, function (m0, a, b) { return a + b.toUpperCase(); }); }
  function teken(l, zin, soort) {
    zin = zin.replace(/[\s.!?…]+$/, "");
    if (!zin) return zin;
    var eind = soort === "?" ? "?" : soort === "!" ? "!" : ".";
    if (l === "es" && soort === "?") zin = "¿" + zin.replace(/^¿/, "");
    if (l === "es" && soort === "!") zin = "¡" + zin.replace(/^¡/, "");
    return zin + (l === "fr" && eind !== "." ? " " : "") + eind;
  }
  // Welke soort is deze zin (zonder leestekens): "?", "!" of "." (null = de woorden zeggen het niet)
  function soortUitWoorden(l, k) {
    if (UITROEP[l] && UITROEP[l].test(k)) return "!";
    if (VRAAGWOORD[l] && VRAAGWOORD[l].test(k)) return "?";
    if (STAART[l] && STAART[l].test(k) && k.split(/\s+/).length > 2) return "?";
    if (l === "fr" && (FR_INV.test(k) || /^est-ce\b/i.test(k))) return "?";
    if (l === "de" && DE_GEBOD.test(k)) return null;
    if (WW_VOOR[l] && WW_VOOR[l].test(k) && !(GEEN_WW[l] && GEEN_WW[l].test(k))) return l === "de" && /^\S+\s+sie\b/i.test(k) ? "?" : "?";
    return null;
  }
  // Een bekende zin uit het situatieboek met dezelfde woorden: neem die vorm over
  function bekend(t, l) {
    if (typeof SIT === "undefined" || typeof SITUATIES === "undefined" || !SIT.KOL || !SIT.KOL[l]) return null;
    var k = SIT.sleutel(t), hits = [];
    try { hits = SIT.vind(t, l) || []; } catch (e) { return null; }
    for (var i = 0; i < hits.length; i++) {
      var h = hits[i], s = SITUATIES[h.s]; if (!s) continue;
      var cel = h.v < 0 || h.v === undefined ? s.r[h.i][SIT.KOL[l]] : ((s.v || {})[String(h.i)] || [])[h.v][SIT.KOL[l] - 1];
      var zin = h.z >= 0 ? SIT.zinnen(cel)[h.z] : cel;
      if (zin && SIT.sleutel(zin) === k) return zin;
    }
    return null;
  }
  // text: wat de herkenning gaf; l: taal van de zin; ctx: { toon: "stijgend"|"dalend"|null, vorigeVraag: true als de ander net een vraag stelde }
  function zet(text, l, ctx) {
    ctx = ctx || {};
    var t = String(text || "").replace(/\s+/g, " ").trim();
    if (!t || !KOP[l]) return t;
    var b = bekend(t, l);
    if (b) return b;
    // De herkenning gaf zelf een ? of !: alleen het Spaanse begin-teken en de hoofdletter aanvullen
    if (/[?!]\s*$/.test(t)) {
      if (l === "es" && /\?\s*$/.test(t) && t.indexOf("¿") < 0) return hoofd(voegKop(l, kaal(t), "?"));
      if (l === "es" && /!\s*$/.test(t) && t.indexOf("¡") < 0) return hoofd(voegKop(l, kaal(t), "!"));
      return hoofd(t);
    }
    var k = kaal(t);
    // "Bien gracias y tú": mededeling + wedervraag
    var w = WEDER[l] && WEDER[l].exec(k);
    if (w && w[1]) return hoofd(stuk(l, w[1], ctx, ".")) + " " + hoofd(teken(l, w[2], "?"));
    if (w && !w[1]) return hoofd(teken(l, k, "?"));
    return hoofd(stuk(l, k, ctx, null));
  }
  function voegKop(l, k, soort) {
    var m = KOP[l].exec(k);
    if (m && k.length > m[0].length + 1 && k.charAt(m[0].length) === " " && !(UITROEP[l] && UITROEP[l].test(k))) {
      var rest = k.slice(m[0].length + 1);
      if (rest.split(/\s+/).length >= 1 && !/^[,.]/.test(rest)) return m[0] + ", " + teken(l, rest, soort);
    }
    return teken(l, k, soort);
  }
  function stuk(l, k, ctx, vast) {
    if (!/[,;]/.test(k)) {
      k = k.replace(VOEG[l], function (m0, w) { return ", " + w + " "; });
      if (k.split(/\s+/).length > 2) k = k.replace(DANK[l], function (m0, w) { return ", " + w; });
    }
    // staartvraag met een komma ervoor ("Vives aquí, ¿no?" in het Spaans: alleen de staart is de vraag)
    var st = STAART[l] && k.split(/\s+/).length > 2 ? STAART[l].exec(k) : null;
    if (st && !vast) {
      var voor = k.slice(0, st.index).replace(/[,\s]+$/, ""), tag = st[0].replace(/^[,\s¿]+/, "").replace(/\?$/, "");
      if (l === "es") return voegKop(l, voor, ".").replace(/\.$/, "") + ", ¿" + tag + "?";
      return voegKop(l, voor + ", " + tag, "?");
    }
    // de soort: uit de woorden, en anders uit de toon en het gesprek
    var kop = KOP[l].exec(k), romp = kop && k.length > kop[0].length + 1 ? k.slice(kop[0].length + 1).replace(/^,\s*/, "") : k;
    var soort = vast || soortUitWoorden(l, k) || (romp !== k ? soortUitWoorden(l, romp) : null);
    if (!soort) {
      // een kort antwoord op een vraag van de ander ("Sí, claro", "Nee, nog niet") blijft een antwoord, ook als de stem stijgt
      var antwoord = ctx.vorigeVraag && /^(sí|si|no|ja|nee|nein|oui|non|yes|claro|vale|klar|bien sûr|sure|zeker)(?=$|[^a-zà-ÿ])/i.test(k);
      if (ctx.toon === "stijgend" && !antwoord) soort = "?";
      else soort = (l === "de" && DE_GEBOD.test(k)) ? "." : ".";
    }
    return voegKop(l, k.replace(/,\s*$/, ""), soort);
  }

  // ---- Toon: stijgt of daalt de stem aan het eind? (opname als Float32Array, 16 kHz) ----
  function toon(x, sr) {
    var halt = toonMaat(x, sr);
    if (halt === null) return null;
    // Gemeten met echte stemmen (video's in vijf talen, 85 uitingen) en espeak-ng:
    // - vragen: +7,5 (Frans, "est-ce que tu veux de la salade"), +8,9 en +3,7 (Engels);
    // - mededelingen eindigen meestal lager; opsommingen en "en…"-zinnen stijgen soms 1 tot 2,5 halve tonen.
    // Stijgend vanaf +3 halve tonen, en alleen bij een korte uiting (vragen aan de ander zijn kort):
    // zo werden 2 van de 61 korte mededelingen (3%) een vraag ("…und", midden in een zin), en de duidelijke vragen wel.
    if (halt >= 3 && laatsteDuur <= 3.5) return "stijgend";
    if (halt <= -2.0) return "dalend";
    return null;
  }
  var laatsteDuur = 0;   // seconden tussen de eerste en de laatste stemhebbende klank van de laatste meting
  // Hoeveel halve tonen het eind van de zin hoger (+) of lager (-) ligt dan de rest; null = te weinig stem
  function toonMaat(x, sr) {
    sr = sr || 16000;
    if (!x || x.length < sr * 0.4) return null;
    var N = Math.round(sr * 0.032), hop = Math.round(sr * 0.01), lagMin = Math.floor(sr / 450), lagMax = Math.ceil(sr / 70);
    var rmsMax = 0, fr = [], i, j;
    for (i = 0; i + N + lagMax < x.length; i += hop) {
      var e = 0; for (j = 0; j < N; j++) e += x[i + j] * x[i + j];
      var rms = Math.sqrt(e / N); fr.push({ i: i, rms: rms }); if (rms > rmsMax) rmsMax = rms;
    }
    if (!rmsMax) return null;
    var f0 = [], eerste = -1, laatste = -1;
    fr.forEach(function (f) {
      if (f.rms < rmsMax * 0.12) return;
      var beste = 0, lag = 0, c, a, b, k;
      for (var L = lagMin; L <= lagMax; L++) {
        c = 0; a = 0; b = 0;
        for (k = 0; k < N; k += 2) { var p = x[f.i + k], q = x[f.i + k + L]; c += p * q; a += p * p; b += q * q; }
        var r = c / Math.sqrt(a * b + 1e-12);
        if (r > beste) { beste = r; lag = L; }
      }
      if (beste > 0.6 && lag > lagMin) { f0.push(sr / lag); if (eerste < 0) eerste = f.i; laatste = f.i; }
    });
    laatsteDuur = (laatste - eerste) / sr;
    if (f0.length < 20) return null;
    // uitschieters (octaafsprongen) weg ten opzichte van de mediaan
    var med = mediaan(f0);
    f0 = f0.filter(function (v) { return v > med / 1.7 && v < med * 1.7; });
    if (f0.length < 20) return null;
    var n = f0.length, staart = Math.max(6, Math.min(25, Math.round(n * 0.2)));
    var eind = mediaan(f0.slice(n - Math.round(staart / 2))), ref = mediaan(f0.slice(0, n - staart));
    var halt = 12 * Math.log(eind / ref) / Math.LN2;
    return halt;
  }
  function mediaan(a) { var s = a.slice().sort(function (p, q) { return p - q; }); return s[Math.floor(s.length / 2)]; }
  return { zet: zet, toon: toon, toonMaat: toonMaat, soort: soortUitWoorden };
})();
