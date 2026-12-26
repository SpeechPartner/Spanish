// Hulp in Gesprek (ronde 9): wat de ander vaak zegt, met vertaling en passende antwoorden; bedragen; controle op halve
// vertalingen. Geen taalmodel. Gemaakt door werk/ronde9/maak.py uit antwoorden.txt en situatienamen.txt.
var GESPREKHULP = (function () {
  "use strict";
  var T = ["es", "nl", "en", "de", "fr"], D = /*DATA*/[], NAAM = /*NAMEN*/{}, EZ = /*EIGEN*/[];
  function k(l) { return T.indexOf(l); }
  function sleutel(t) { return String(t || "").toLowerCase().replace(/ß/g, "ss").replace(/œ/g, "oe").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim(); }
  function m(r) { var o = {}; T.forEach(function (l, i) { o[l] = r[i]; }); return o; }
  function zinnen(t) { return (String(t || "").match(/[^.!?…]+[.!?…]*/g) || []).map(function (x) { return x.trim(); }).filter(sleutel); }
  var IDX = {}, RE = {};
  function idx(l) {
    if (!IDX[l]) { var o = Object.create(null), i = k(l); D.forEach(function (d, n) { d.z.forEach(function (r) { var s = sleutel(r[i]); if (!o[s]) o[s] = { n: n, r: r }; }); }); IDX[l] = o; }
    return IDX[l];
  }
  function re(l) { if (!RE[l]) RE[l] = D.map(function (d) { return d.r[l] ? new RegExp(d.r[l]) : /$^/; }); return RE[l]; }
  function soort1(t, l) {
    var s = sleutel(t), x = idx(l)[s]; if (x) return x.n;
    var R = re(l); for (var i = 0; i < R.length; i++) if (R[i].test(s)) return i;
    return -1;
  }
  // Welke soort zin is dit? De laatste zin telt het zwaarst: daar antwoord je op
  function soort(t, l) {
    var z = zinnen(t); if (!z.length) return null;
    for (var i = z.length - 1; i >= 0; i--) { var n = soort1(z[i], l); if (n >= 0) return D[n]; }
    return null;
  }
  // ---- bedragen: "Son quince con ochenta", "Das macht fünfzehn achtzig" ----
  var GET = {};
  function getallen(l) {
    if (!GET[l] && typeof STARTBLOK !== "undefined") { var o = Object.create(null); for (var i = 0; i < 100; i++) { o[sleutel(STARTBLOK.getal(l, i))] = i; o[String(i)] = i; } o[sleutel(STARTBLOK.getal(l, 100))] = 100; ({ es: ["un", "veintiun"], de: ["ein"], nl: ["een"], fr: ["une"], en: ["one"] }[l]).forEach(function (w) { o[w] = w === "veintiun" ? 21 : 1; }); GET[l] = o; }
    return GET[l] || {};
  }
  var BEGIN = { es: "(?:(?:pues )?(?:son|es|serian?|cuestan?|vale|total|en total|todo junto)(?: son| en total)? )", nl: "(?:(?:dat|het) (?:is|zijn|wordt|kost)(?: dan| samen)? )", en: "(?:(?:that s|it s|that ll be|that will be|that is|it is|that comes to)(?: then)? )", de: "(?:(?:das|es) (?:macht|sind|ist|kostet)(?: dann| zusammen)? )", fr: "(?:(?:ca fait|ca coute|c est|cela fait|alors ca fait) )" };
  var EURO = " (?:euros?|pounds?|dollars?|libras?|dolares|pond|dollar|pfund|livres?)", CENT = "(?: (?:centimos?|cents?|cent|centimes?|pence|p))?";
  function prijs(t, l) {
    var s = sleutel(t).replace(/^(vale|muy bien|goed|oke|graag|ok|gut|bien|perfecto) /, "").replace(/ (por favor|alstublieft|please|bitte|s il vous plait)$/, ""), G = getallen(l);
    var x = new RegExp("^" + BEGIN[l] + "?(.+?)(" + EURO + ")?(?:(?: con| y| en| and| und| et|) (.+?)" + CENT + ")?$").exec(s); if (!x) return null;
    var heeft = new RegExp("^" + BEGIN[l]).test(s) || !!x[2], best = null;
    // alle manieren om de rest in een heel bedrag en centen te delen
    var rest = s.replace(new RegExp("^" + BEGIN[l]), ""), euro = new RegExp(EURO + "(?= |$)"), mu = euro.exec(" " + rest), w = (" " + rest).replace(euro, " €").trim().replace(new RegExp("(\\S) (?:centimos?|cents?|cent|centimes?|pence)$"), "$1").split(" ");
    for (var i = 1; i <= w.length; i++) {
      var a = w.slice(0, i).join(" "), b = w.slice(i).join(" ").replace(/^€ ?/, "").replace(/^(?:con|y|en|and|und|et) /, "").replace(/ €$/, "");
      if (G[a] === undefined) continue; var euroNa = w[i] === "€";
      if (!b) { if (mu && euroNa) best = [G[a], null]; continue; }
      if (G[b] !== undefined && (G[b] >= 10 || /^0\d$/.test(b) || w[i] === "con" || (w[i] === "€" && w[i + 1] === "con")) && (euroNa || (heeft && /^(?:con|y|en|and|und|et|)$/.test(w[i]) || heeft))) { best = [G[a], G[b]]; if (euroNa) break; }
    }
    if (!best || (!heeft && !mu)) return null;
    if (/^(?:es|it s|it is|het is|es ist|c est) /.test(s + " ") && !mu && best[1] === null) return null;
    return { heel: best[0], cent: best[1], munt: mu ? mu[0].trim() : "" };
  }
  var IS = { nl: "Dat is ", en: "That's ", de: "Das macht ", fr: "Ça fait ", es: "Son " }, MUNT = { eur: { nl: "euro", en: "euros", de: "Euro", fr: "euros", es: "euros" }, pou: { nl: "pond", en: "pounds", de: "Pfund", fr: "livres", es: "libras" }, dol: { nl: "dollar", en: "dollars", de: "Dollar", fr: "dollars", es: "dólares" } };
  function prijsTekst(p, l) {
    var c = p.munt.slice(0, 3), mu = /^eur/.test(c) ? "eur" : /^(pou|lib|pon|pfu|liv)/.test(c) ? "pou" : /^dol/.test(c) ? "dol" : "";
    var b = p.cent === null ? String(p.heel) : p.heel + (l === "en" ? "." : ",") + (p.cent < 10 ? "0" : "") + p.cent;
    return IS[l] + b + (mu ? " " + MUNT[mu][l] : "") + ".";
  }
  var PRIJS_A = [["¿Puedo pagar con tarjeta?", "Kan ik met pin betalen?", "Can I pay by card?", "Kann ich mit Karte zahlen?", "Je peux payer par carte ?"], ["Aquí tiene.", "Alstublieft.", "Here you are.", "Bitte schön.", "Voilà."], ["¿Me lo puede escribir, por favor?", "Kunt u het opschrijven, alstublieft?", "Could you write it down, please?", "Können Sie es bitte aufschreiben?", "Vous pouvez l'écrire, s'il vous plaît ?"]];
  // ---- vertaling van een bekende zin (of van een paar bekende zinnen achter elkaar) ----
  function vertaal(t, van, naar) {
    if (k(van) < 0 || k(naar) < 0 || van === naar) return null;
    var z = zinnen(t); if (!z.length || z.length > 4) return null;
    var heel = idx(van)[sleutel(t)]; if (heel) return heel.r[k(naar)];
    var uit = z.map(function (x) { var h = idx(van)[sleutel(x)]; if (h) return h.r[k(naar)]; var p = prijs(x, van); return p ? prijsTekst(p, naar) : null; });
    return uit.every(Boolean) ? uit.join(" ") : null;
  }
  // Jouw eigen zin: vaste zinnen die je vaak zegt, en de antwoorden en zinnen hierboven
  var IDE = {};
  function vertaalEigen(t, van, naar) {
    if (k(van) < 0 || k(naar) < 0 || van === naar) return null; var i = k(van);
    if (!IDE[van]) { var o = Object.create(null), zet = function (r) { var s = sleutel(r[i]); if (!/…/.test(r[i]) && !o[s]) o[s] = r; }; EZ.forEach(zet); D.forEach(function (d) { d.a.forEach(zet); }); D.forEach(function (d) { d.z.forEach(zet); }); IDE[van] = o; }
    var r = IDE[van][sleutel(t)]; if (!r) return null;
    return /\?/.test(t) && !/\?/.test(r[i]) ? null : r[k(naar)];
  }
  // Spaans zonder onderwerp ("¿Tiene cambio?"): in een gesprek is dat meestal u, niet hij of zij
  function beleefd(bron, uit, l) {
    if (l !== "nl" || !/^¿/.test(String(bron).trim()) && !/^(no )?(tiene que|debe|puede) /i.test(bron) || / (el|ella|mi|su|un|una|la|este|esta|alguien) \w+\?$/.test(sleutel(bron)) && !/hij\/zij/.test(uit)) return uit;
    var W = { is: "bent", kan: "kunt", wil: "wilt", zal: "zult" }, cap = function (a, b) { return /^[A-Z]/.test(a) ? b.charAt(0).toUpperCase() + b.slice(1) : b; };
    return uit.replace(/^(\w+) hij(?:\/zij)?(?= )/, function (h, w) { return cap(w, W[w.toLowerCase()] || w.toLowerCase()) + " u"; }).replace(/^Hij\/zij (\w+)/, function (h, w) { return "U " + (W[w] || w); });
  }
  // Wie doet het? "we gaan" zonder wij-vorm in de vertaling is een foute vertaling
  var WIJ = { nl: /\b(we|wij)\b/, en: /\b(we|we re|we ve|we ll)\b/, de: /\bwir\b/, fr: /\bnous\b/, es: /\w{2,}(amos|emos|imos)\b|\bnosotr[oa]s\b/ },
    WIJ_UIT = { nl: /\b(we|wij|laten)\b/, en: /\b(we|let s|shall we)\b/, de: /\bwir\b/, fr: /\b(nous|on|\w+ons)\b/, es: /\w+mos\b|\bnos\b|\w+nos\b|\bnuestr\w+/ };
  function persoon(bron, uit, van, naar) { return !!(WIJ[van] && WIJ_UIT[naar] && WIJ[van].test(sleutel(bron)) && !WIJ_UIT[naar].test(sleutel(uit))); }
  // Zegt de ander "ik hou niet van", dan passen de oude antwoorden ("Wat leuk! Ik ook") niet
  var ONTKEN = { es: /^(a mi )?no |\b(nunca|tampoco|odio)\b/, nl: /\b(niet|geen|nooit)\b/, en: /\b(don t|not|never|hate|can t|isn t|doesn t)\b/, de: /\b(nicht|kein\w*|nie)\b/, fr: /\b(pas|jamais|plus)\b/ };
  function ontkent(t, l) { return !/\?/.test(t) && !!ONTKEN[l] && ONTKEN[l].test(sleutel(t)); }
  // ---- antwoorden ----
  // Past er geen soort, dan alleen antwoorden die altijd kunnen. t = je, u = u
  var ALGEMEEN = {
    janee: [["Sí.", "Ja.", "Yes.", "Ja.", "Oui."], ["No.", "Nee.", "No.", "Nein.", "Non."]],
    vraag: [["No lo sé, lo siento.", "Dat weet ik niet, sorry.", "I don't know, sorry.", "Das weiß ich leider nicht.", "Je ne sais pas, désolé."]],
    zin: [["Vale, entiendo.", "Oké, ik begrijp het.", "OK, I see.", "Okay, ich verstehe.", "D'accord, je comprends."]],
    t: [["¿Puedes repetirlo más despacio?", "Kun je dat langzamer herhalen?", "Can you repeat that more slowly?", "Kannst du das langsamer wiederholen?", "Tu peux répéter plus lentement ?"], ["¿Me lo puedes escribir?", "Kun je het voor me opschrijven?", "Can you write it down for me?", "Kannst du es mir aufschreiben?", "Tu peux me l'écrire ?"]],
    u: [["¿Puede repetirlo más despacio?", "Kunt u dat langzamer herhalen?", "Could you repeat that more slowly?", "Können Sie das langsamer wiederholen?", "Vous pouvez répéter plus lentement ?"], ["¿Me lo puede escribir?", "Kunt u het voor me opschrijven?", "Could you write it down for me?", "Können Sie es mir aufschreiben?", "Vous pouvez me l'écrire ?"]]
  };
  var VRAAGWOORD = { es: /\b(que|quien|quienes|cual|cuales|como|donde|cuando|cuant[oa]s?)\b/, nl: /\b(wat|wie|welke?|hoe|hoeveel|waar\w*|wanneer|waarom)\b/, en: /\b(what|who|which|how|where|when|why)\b/, de: /\b(was|wer|wen|wem|welche[rsnm]?|wie|wieviel|wo\w*|wann|warum)\b/, fr: /\b(quoi|que|qui|quels?|quelles?|comment|combien|ou|quand|pourquoi)\b/ };
  // "¿Prefiere carne o pescado?": ja of nee past niet; zonder "wilt u" ervoor blijft de keuze over
  var OF = { es: / (o|u) /, nl: / of /, en: / or /, de: / oder /, fr: / ou / },
    WILT = { es: /^([¿\s]*)(?:quieres?|prefieres?|quieren|prefieren|toma|desea) /i, nl: /^(\s*)(?:wilt u|wil je|willen jullie|heeft u liever|heb je liever) (?:liever )?/i, en: /^(\s*)(?:would you (?:like|prefer)|do you (?:want|prefer)) /i, de: /^(\s*)(?:möchten sie|möchtest du|wollen sie|willst du) (?:lieber )?/i, fr: /^(\s*)(?:vous (?:voulez|préférez|prenez)|tu (?:veux|préfères|prends)) /i };
  function keuzeKaal(t, l) { return WILT[l] ? String(t).replace(WILT[l], "$1") : t; }
  // Kleine vaste fouten in de eigen Nederlandse vertaling: "heeft vijf jaren", "werkt geen hier"
  function netjes(bron, uit, l) {
    if (l !== "nl") return uit;
    return uit.replace(/\b(heeft|heb|hebt|hebben) (\S+) (?:jaren|jaar)(?=[.?!]|$)/i, function (h, w, n) { return /\baños\b/.test(bron) ? { heeft: "is", heb: "ben", hebt: "bent", hebben: "zijn" }[w.toLowerCase()] + " " + n + " jaar" : h; }).replace(/\bgeen (hier|daar|vandaag|morgen|nu)\b/i, "$1 niet").replace(/\bdichtbij van\b/, "dicht bij");
  }
  function o(l) { return function (r) { return { es: r[k(l)], m: m(r) }; }; }
  function zeker(t, l) {
    var z = zinnen(t), laatste = z[z.length - 1] || "";
    if (prijs(laatste, l)) return PRIJS_A.map(o(l));
    var s = soort(t, l); return s ? s.a.map(o(l)) : [];
  }
  function algemeen(t, l, vorm) {
    var z = zinnen(t), x = z[z.length - 1] || "", W = new RegExp("^(?:(?:y|pero|a|de|con|en|por|para|desde|hasta|en|maar|op|met|van|in|voor|om|and|but|at|from|with|for|on|und|aber|mit|von|auf|aus|bis|fur|et|mais|d|avec|pour|depuis) )?" + VRAAGWOORD[l].source.replace(/^\\b/, "")), vr = /\?/.test(x) || W.test(sleutel(x)), wh = vr && W.test(sleutel(x)), of = vr && !wh && OF[l].test(sleutel(x));
    if (of) return ALGEMEEN[vorm === "u" ? "u" : "t"].map(o(l));
    return (vr ? (wh ? ALGEMEEN.vraag : ALGEMEEN.janee) : ALGEMEEN.zin).concat(ALGEMEEN[vorm === "u" ? "u" : "t"].slice(0, vr && !wh ? 1 : 2)).map(o(l));
  }
  // Een antwoord uit het situatieboek met iemands eigen gegevens ("Ik kom uit Polen") is geen voorstel voor jou
  var EIGEN = /(^|[.,;!?] |\b(?:en|maar|dus|ja|nee),? )(ik|wij|we) (kom uit|ben (?!zo |er |het |blij|bang|klaar)|woon|werk|heb (?!geen idee|een vraag)|volg|houd|houden|hebben|huur|leer|maak|speel|voetbal|studeer|verblijf|ga \w+maal|ontdek|beschik|videobellen|zit)|\bik (nu|hier) (woon|werk)|\bmijn (vriend|vriendin|zus|broer|partner|man|vrouw|kinderen|zoon|dochter|naam is|identiteitsbewijs|gegevens)|op de naam |werkzaam|\b(drie|twee|zes|vijf) (maanden|jaar|weken)\b|nog een jaar|sinds (gister|van)/i;
  function persoonlijk(mm) {
    var t = (mm && mm.nl) || ""; if (EIGEN.test(t)) return true;
    return zinnen(t).some(function (z) { return z.split(/\s+/).slice(1).some(function (w) { return /^[A-ZÀ-Þ][a-zà-ÿ]+/.test(w) && !/^(U|Uw|Engels|Spaans|Duits|Frans|Nederlands|Paracetamol|ID|M|L|S)\b/.test(w); }); });
  }
  // ---- eigen zin: staat er nog een woord uit je eigen taal in de vertaling? ----
  // bekend(w): bestaat dit woord in de doeltaal; eigen(w): staat het in de woordenlijst van je eigen taal
  function lek(bron, uit, bekend, eigen) {
    var a = {}, v = [];
    String(bron).split(/\s+/).forEach(function (w, i) { var s = sleutel(w); if (s) a[s] = i > 0 && /^[A-ZÀ-Þ]/.test(w.replace(/^[^\wÀ-ÿ]+/, "")) ? "naam" : "woord"; });
    String(uit).split(/\s+/).forEach(function (w) { var s = sleutel(w); if (!s || !a[s] || /^\d+$/.test(s) || v.indexOf(s) >= 0) return; if (bekend(s)) return; if (a[s] === "naam" && !eigen(s)) return; v.push(s); });
    return v;
  }
  // Spaans: "dos café" → "dos cafés", "por favor y un agua" → "y un agua, por favor"
  function herstel(t, l, bron) {
    if (l !== "es" || !t) return t;
    // namen: "de la sara" → "de Sara"; "op naam van" → "a nombre de"
    String(bron || "").split(/\s+/).slice(1).forEach(function (w) { w = w.replace(/[^\wÀ-ÿ'-]/g, ""); if (/^[A-ZÀ-Þ][a-zà-ÿ]+$/.test(w)) t = t.replace(new RegExp("(^|\\s)(?:(?:la|el) )?" + w + "(?![\\wÀ-ÿ])", "gi"), function (h, a) { return a + w; }); });
    t = t.replace(/(reserv\S+) en (?:el )?nombre de /i, "$1 a nombre de ").replace(/(trabaj\S+) en (?:el|la) cuidado(?![a-záéíóú])/i, "$1 en la sanidad");
    t = t.replace(/(^|[\s¿¡])(dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez) ([a-záéíóúñ]{3,})(?= y |,|\.|\?|!|$| por favor| para | con | sin )/gi, function (h, v, g, w) { return /[sx]$/.test(w) || /^(mil|cien|menos|cuarto|media|personas?)$/.test(w) ? h : v + g + " " + (/z$/.test(w) ? w.slice(0, -1) + "ces" : /[aeiouáéó]$/.test(w) ? w + "s" : w.replace(/ó(?=n$)/, "o") + "es"); });
    return t.replace(/,? por favor,? (y [^.?!]+?)([.?!]|$)/i, function (h, r, e) { return " " + r + ", por favor" + e; });
  }
  // Woordenbrij die in het Spaans nooit kan ("los quizás seguros"), en die de terugvertaling niet verraadt
  function brij(t, l) { return l === "es" && /^ hi | (el|la|los|las|un|una|unos|unas) (quizas|tal vez|muy|ya|no|si|aqui|ahi|nunca|siempre|tambien|todavia|hoy|ayer|asi|y|o|pero|de|en|con) | (asi|muy) (espanol|ingles|holandes|mucho) | (me|te|se|lo|le) (el|la|los|las|un|una) | (puedo|puedes|puede|podemos) (tu|mi|su|el|la|los|las|un|una|tus|mis|sus) |s necesario $| el completamente /.test(" " + sleutel(t) + " "); }
  if (typeof SITUATIES !== "undefined") SITUATIES.forEach(function (s) { if (NAAM[s.n]) s.sub = m([NAAM[s.n][4]].concat(NAAM[s.n].slice(0, 4))); });
  return { vertaalEigen: vertaalEigen, beleefd: beleefd, persoon: persoon, ontkent: ontkent, keuzeKaal: keuzeKaal, netjes: netjes, data: D, sleutel: sleutel, soort: function (t, l) { var s = soort(t, l); return s && s.id; }, vertaal: vertaal, prijs: prijs, zeker: zeker, algemeen: algemeen, persoonlijk: persoonlijk, brij: brij, lek: lek, herstel: herstel };
})();
