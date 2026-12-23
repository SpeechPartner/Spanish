// Kernwoorden: woorden die nooit mogen verdwijnen in een vertaling naar het Spaans (pijn, niet, getallen, links/rechts...).
// KERNWOORD.mist(zin, taal, spaans) geeft de woorden uit de zin die in het Spaans ontbreken. Kijkt rechtstreeks in het
// Spaans, niet in de terugvertaling. Geen taalmodel. Tests: tests/test-kernwoorden.py.
(function (root) {
  "use strict";
  // [nl, en, de, fr, Spaans] als stukken van een reguliere uitdrukking (kleine letters, zonder accenten; ~ = woordgrens)
  var K = [
    ["\\w*pijn|zeer(?= doet| gedaan)", "\\w*ache|pain\\w*|hurts?|sore", "\\w*schmerz\\w*|~weh(?= |$)", "~mal(?= (?:a|au|aux|de|partout) )|douleurs?|douloureu\\w*", "duel\\w*|dol\\w+|molest\\w+|pinchazos?|agujetas"],
    ["allergi\\w+", "allerg\\w+", "allerg\\w+", "allerg\\w+", "alerg\\w+"],
    ["koorts\\w*", "fever\\w*", "fieber\\w*", "fievre", "fiebre|calentura|temperatura"],
    ["bloed\\w*", "blood\\w*|bleed\\w*", "blut\\w*", "sang|saign\\w+", "sang\\w+|tension|presion"],
    ["zwanger\\w*", "pregnan\\w+", "schwanger\\w*", "enceinte|grossesse", "embaraz\\w+|encinta"],
    ["medicijn\\w*|medicatie", "medicin\\w+|medication", "medikament\\w*|medizin", "medicaments?", "medic\\w+|pastill\\w+|remedio"],
    ["links\\w*", "~left(?= side|$| at| after| and| of)|on the left|turn left", "links|linke\\w*", "gauche", "izquierd\\w+"],
    ["rechtsaf|rechts", "on the right|turn right|to the right", "rechts", "a droite", "derech\\w+"],
    ["vandaag", "today", "heute", "aujourd ?hui", "hoy|esta (?:manana|tarde|noche)"],
    ["(?:over)?morgen(?!middag|ochtend|avond)|morgen\\w+", "tomorrow", "morgen(?=$| (?!frueh))(?<!guten morgen)", "demain", "manana"],
    ["gisteren|gister\\w+", "yesterday", "gestern", "~hier", "ayer|anoche"],
    ["maandag\\w*", "mondays?", "montag\\w*", "lundis?", "lunes"], ["dinsdag\\w*", "tuesdays?", "dienstag\\w*", "mardis?", "martes"], ["woensdag\\w*", "wednesdays?", "mittwoch\\w*", "mercredis?", "miercoles"],
    ["donderdag\\w*", "thursdays?", "donnerstag\\w*", "jeudis?", "jueves"], ["vrijdag\\w*", "fridays?", "freitag\\w*", "vendredis?", "viernes"], ["zaterdag\\w*", "saturdays?", "samstag\\w*|sonnabend", "samedis?", "sabados?"], ["zondag\\w*", "sundays?", "sonntag\\w*", "dimanches?", "domingos?"],
    ["gestolen|bestolen|gejat", "stolen|robbed", "gestohlen|geklaut|bestohlen", "vole\\w*", "rob\\w+|hurt\\w+|quit\\w+"],
    ["politie\\w*", "police\\w*", "polizei\\w*", "police|policiers?", "polici\\w+|comisaria"],
    ["ziekenhuis\\w*", "hospital\\w*", "krankenhaus\\w*|spital", "hopita\\w+", "hospital\\w*"],
    ["ambulance\\w*", "ambulance\\w*", "krankenwagen|rettungswagen", "ambulance\\w*", "ambulancia\\w*|paramedicos"],
    ["water", "water", "wasser", "eau", "aguas?"], ["vlees", "meat", "fleisch", "viande", "carne"], ["noten|pinda\\w*", "nuts?|peanuts?", "nuesse\\w*|nusse\\w*|erdnuss\\w*", "noix|cacahuetes?|arachides?", "nue(?:z|ces)|frutos secos|cacahuetes?|mani"],
    ["mijn zoon", "my son", "mein\\w* sohn", "mon fils", "hijo"], ["mijn dochter", "my daughter", "meine\\w* tochter", "ma fille", "hija"],
    ["mijn moeder", "my (?:mother|mom|mum)", "meine\\w* mutter", "ma mere", "madre|mama"], ["mijn vader", "my (?:father|dad)", "mein\\w* vater", "mon pere", "padre|papa"],
    ["mijn vrouw", "my wife", "meine\\w* frau", "ma femme", "mujer|esposa"], ["mijn man", "my husband", "mein\\w* mann", "mon mari", "marido|esposo"],
    ["open", "open", "offen|geoeffnet", "ouverte?s?", "abiert\\w+|abr\\w+"]
  ];
  // Spaans als eigen taal: strenger dan de Spaanse kolom hierboven (die laat ook verwante woorden goed zijn)
  var ES_BRON = { 0: "duel\\w*|dolor(?:es)?", 3: "sangre|sangr\\w+", 5: "medicamentos?|medicinas?|pastillas?", 7: "a la derecha", 8: "hoy", 9: "manana(?= |$)", 18: "rob\\w+", 23: "carne(?! de identidad)", 24: "nueces|frutos secos|cacahuetes?", 25: "mi hijo", 26: "mi hija", 27: "mi madre", 28: "mi padre", 29: "mi mujer|mi esposa", 30: "mi marido|mi esposo", 31: "abiert[oa]s?" };
  var KOL = { nl: 0, en: 1, de: 2, fr: 3, es: 4 };
  var NEE = { nl: "niet|geen|nooit|niets|niks|niemand|nergens|zonder", en: "not|no|never|nothing|nobody|cannot|without|don t|doesn t|didn t|isn t|aren t|wasn t|can t|couldn t|won t|haven t|hasn t|dont|cant", de: "nicht|nichts|kein\\w*|nie|niemals|niemand|ohne", fr: "pas|jamais|rien|personne|aucune?|sans", es: "no|nunca|jamas|nada|nadie|ning\\w+|sin|tampoco" };
  var NEE_ES = "no|nunca|jamas|nada|nadie|ning\\w+|sin|ni|tampoco|imposible|in\\w+ble|incorrect\\w+|prohibid\\w+|perd\\w+|cerrad\\w+|desconoc\\w+|equivoc\\w+|rot[oa]s?|estropead\\w+|averiad\\w+|falta\\w*|poc[oa]s?|cancel\\w*|olvid\\w+|dej\\w+ de|mal|raro";
  // Ruimer aan de kant van de vertaling: "de deur is dicht" is ook goed voor "no está abierta"
  var NEE_UIT = { es: NEE_ES, nl: "niet|geen|nooit|niets|niks|niemand|nergens|zonder|on\\w+|mis\\w*|gemist|kwijt|kapot|stuk|dicht|gesloten|verloren|weinig|verkeerd\\w*|geannuleerd|vergeten|nee|slecht\\w*|laten|weg|amper|nauwelijks|\\w+vrije?|zitten|blijft?|gewoon",
    en: NEE.en + "|don|un\\w+|im\\w+|in\\w+ble|mis\\w+|lost|broken|closed|wrong|forgot\\w*|cancel\\w*|nor|few|little|bad|stop\\w*|hardly|barely|out of|fail\\w*|wouldn t|shouldn t|t|free|just",
    de: NEE.de + "|un\\w+|verloren|kaputt|geschlossen|falsch\\w*|verpasst|leider|vergessen|weg|wenig\\w*|nein|kaum|schlecht\\w*|zu|storniert|weder|noch nie|\\w*frei\\w*|bleib\\w*|einfach|hoechstens",
    fr: NEE.fr + "|ne|n|ni|non|plus|in\\w+|im\\w+|perdu\\w*|casse\\w*|ferme\\w*|faux|fausse|oublie\\w*|manqu\\w*|panne|mal|annul\\w*|peu|guere|rate\\w*|maximum|simplement|pourquoi" };
  // Een ontkenning die in de zin geen echte ontkenning is ("toch niet?", "niet zo'n probleem", beleefde vraag "zou u niet...")
  var GETAL = { nl: "nul|een|twee|drie|vier|vijf|zes|zeven|acht|negen|tien|elf|twaalf|dertien|veertien|vijftien", en: "zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen", de: "null|ein|zwei|drei|vier|fuenf|sechs|sieben|acht|neun|zehn|elf|zwoelf|dreizehn|vierzehn|fuenfzehn", fr: "zero|un|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze|treize|quatorze|quinze" };
  GETAL.es = "cero|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|trece|catorce|quince";
  function kaal(s, taal) {
    s = String(s || "").toLowerCase(); if (taal === "de") s = s.replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss");
    return " " + s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim() + " ";
  }
  function re(x) { return new RegExp(" (?:" + x.replace(/~/g, "") + ")(?= )", "g"); }
  function eerste(t, x) { var m = re(x).exec(t); return m ? m[0].trim() : ""; }
  // Kolom als vertaling: "mijn zoon" mag ook "de zoon" zijn
  var UIT_EXTRA = { 0: { fr: "maux|souffr\\w+", nl: "doet zeer|klachten", en: "aching" }, 3: { fr: "tension", nl: "bloed\\w*", en: "blood\\w*", de: "blut\\w*" }, 2: { fr: "temperature", nl: "temperatuur|koortswerend", en: "temperature", de: "fieber\\w*|temperatur" }, 5: { nl: "pil|pillen|tablet\\w*|middel", en: "tablets?|pills?|drugs?|something for", de: "tablette\\w*|pillen?|mittel", fr: "comprimes?|pilules?|cachets?" },
    6: { nl: "linker\\w*", en: "left", de: "linke\\w*" }, 7: { nl: "rechter\\w*", en: "right", de: "rechte\\w*", fr: "droite?" }, 8: { fr: "journee|ce soir|ce matin|cet apres midi", nl: "vanavond|vanochtend|vanmorgen|vanmiddag|vannacht", en: "tonight|this (?:morning|evening|afternoon)" },
    9: { nl: "\\w*ochtends?|vanmorgen", en: "\\w*mornings?|a m", de: "\\w*vormittags?|frueh\\w*", fr: "matin\\w*" }, 10: { en: "last night", fr: "hier" }, 19: { fr: "commissariat" }, 20: { nl: "ziekenhuis\\w*", de: "klinik" }, 21: { nl: "ziekenwagen|hulpdiensten", en: "paramedics", de: "sanitaeter|rettungsdienst|notarzt", fr: "secours|samu|secouristes" }, 22: { en: "waters", fr: "eaux" }, 24: { nl: "noot|\\w*noten\\w*", en: "nut", de: "nuss\\w*|nuess\\w*", fr: "fruits a coque|noisettes?" }, 31: { nl: "\\w*open\\w*", en: "open\\w*", de: "\\w*oeffn\\w*|auf|\\w*offen\\w*", fr: "ouv\\w+" } };
  function uitKol(i, d) {
    var l = ["nl", "en", "de", "fr", "es"][d], x = UIT_EXTRA[i] && UIT_EXTRA[i][l]; return uitKol0(i, d) + (x ? "|" + x : ""); }
  function uitKol0(i, d) { return d === 4 ? K[i][4] : K[i][d].replace(/\b(?:mijn|my|mon|ma) /g, "").replace(/mein\\?\\w\* |meine\\?\\w\* /g, ""); }
  function mist(bron, taal, es, doel) {
    doel = doel || "es"; var k = KOL[taal], d = KOL[doel]; if (k === undefined || d === undefined || !es || taal === doel) return [];
    var b = kaal(bron, taal), s = kaal(es, doel), uit = [], i, w;
    for (i = 0; i < K.length; i++) { w = eerste(b, k === 4 && ES_BRON[i] ? ES_BRON[i] : K[i][k]); if (w && !eerste(s, uitKol(i, d)) && !(doel === "fr" && i === 0 && / mal /.test(s))) uit.push(w); }
    w = eerste(b, NEE[taal]);
    if (taal === "nl" && / (?:toch|of) niet $/.test(b) || taal === "en" && / no (?:problem|worries) /.test(b) || taal === "nl" && / geen probleem /.test(b) || taal === "de" && / kein problem /.test(b) || taal === "fr" && / (?:pourquoi pas|pas de probleme|pas de souci|pas mal) /.test(b)) w = "";
    if (/ niet kwalijk | niet waar $| isn t it | aren t you | nicht wahr | n hesitez pas | ne va pas /.test(b)) w = "";
    if (taal === "es" && (/¿(?:verdad|no)\?/.test(bron) || /, no\?/.test(bron) || / (?:no pasa nada|de nada|por que no|no hay problema|no importa|no te preocupes|no se preocupe) /.test(b) || /^ no (?!\w+ )/.test(b))) w = "";
    if (w && !eerste(s, NEE_UIT[doel])) uit.push(w);
    // getallen: in cijfers of uitgeschreven ("een" niet: dat is meestal een lidwoord)
    var g = GETAL[taal].split("|"), gd = GETAL[doel].split("|"), klok = /\d[:.]\d\d/.test(bron) || /\b(half|kwart|quarter|viertel|halb|demie|quart|past|uur|uhr|heures?|o'clock|media|cuarto)\b/i.test(bron) || taal === "es" && / las? (?:dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce) /.test(b) || / (?:at|until|by|p m|a m|um|bis|om|tot) (?:two|three|four|five|six|seven|eight|nine|ten|zwei|drei|vier|fuenf|sechs|sieben|acht|neun|zehn) /.test(b);
    if (!klok) {
      for (i = 2; i < g.length; i++) if (b.indexOf(" " + g[i] + " ") >= 0 && !(doel === "fr" && (i === 10 && / dizaine /.test(s) || i === 12 && / midi | minuit | douzaine /.test(s))) && s.indexOf(" " + gd[i]) < 0 && !(i === 2 && / (?:twice|beide\w*|both|allebei|deux\w*|ambos|zwei\w*|zweimal|paar) /.test(s)) && !(i === 15 && /kwartier|viertelstunde|quarter/.test(s)) && s.indexOf(" " + i + " ") < 0 && !(g[i] === "vier" && taal === "nl" && / (?:ik|je|jij|u|we|wij) vier | vier (?:ik|je|jij|u|we|wij|mijn) /.test(b)) && b.indexOf(" quatre vingt") < 0) uit.push(g[i]);
      (b.match(/ \d+(?= )/g) || []).forEach(function (x) { x = x.trim(); if (s.indexOf(" " + x + " ") < 0 && !(gd[+x] && s.indexOf(" " + gd[+x]) >= 0)) uit.push(x); });
    }
    var h1 = halfUur(bron, taal), h2 = h1.length ? halfUur(es, doel) : [];
    if (h1.length && h1.some(function (x) { return h2.indexOf(x) < 0; })) uit.push("kloktijd");
    // "heeft u een tafel" mag geen "heeft hij een tafel" worden
    if (AAN[taal] && (taal !== "es" || /\?/.test(bron)) && AAN[taal].test(b) && HIJ[doel] && HIJ[doel].test(s)) uit.push("aanspreekvorm");
    // Spaans zonder onderwerp: "es demasiado caro" is meestal "het is", niet "hij is"; het model mag dan voorgaan
    if (taal === "es" && /^ (?:no )?(?:es|esta|era|fue) (?!(?:mi|tu|su|un|una|el|la|nuestro|nuestra) )/.test(b) && { nl: /^ hij (?:is|was) /, en: /^ he (?:is|s|was) /, de: /^ er (?:ist|war) /, fr: /^(?! il est (?:tard|tot|possible|important|interdit|necessaire|\w+ heures?) ) il (?:est|etait) / }[doel].test(s)) uit.push("aanspreekvorm");
    return uit;
  }
  var AAN = { es: /^ (?:me |nos |le |lo |la )?(?:puede|podria|tiene|quiere|sabe|habla|necesita|viene|vive|acepta|vende) (?!(?:el|ella|mi|su|un|una|la|este|esta|alguien) )/, nl: /^ \S+ (?:u|je|jij) /, en: /^ (?:do|did|can|could|have|are|will|would) you /, de: /^ \S+ (?:du|sie) /, fr: /^ (?:est ce que (?:vous|tu)|\S+ (?:vous|tu)) / };
  var HIJ = { nl: /^ \S+ hij /, en: /^ (?:do|does|did|can|could|has|have|is|will|would) he /, de: /^ \S+ er /, fr: /^ (?:est ce qu il |\S+ t il )/ };
  // Halve uren: "half drie", "half past two", "halb drei", "deux heures et demie", "las dos y media", 2:30 en 14 h 30 zijn allemaal 2
  function halfUur(z, l) {
    var t = kaal(z, l), g = GETAL[l].split("|"), uit = [], x = "(" + g.slice(1, 13).join("|") + "|une|una|un|midi|\\d{1,2})";
    function uur(w) { return /^\d/.test(w) ? +w : w === "une" || w === "una" || w === "un" ? 1 : w === "midi" ? 12 : g.indexOf(w); }
    function vind(r, af) { var m; r = new RegExp(r, "g"); while ((m = r.exec(t))) uit.push(((uur(m[1]) - af) % 12 + 12) % 12); }
    vind(" (\\d{1,2}) (?:h |uhr |uur )?30(?= )", 0);
    if (l === "nl") vind(" half " + x + "(?= )", 1); if (l === "de") vind(" halb " + x + "(?= )", 1);
    if (l === "en") vind(" half past " + x + "(?= )", 0); if (l === "fr") vind(" " + x + " (?:heures? )?et demie?(?= )", 0); if (l === "es") vind(" " + x + " y media(?= )", 0);
    return uit;
  }
  // Zegt het Spaans iets ontkennends dat de zin niet zegt?
  function omgekeerd(bron, taal, es, doel) {
    doel = doel || "es"; if (KOL[taal] === undefined || KOL[doel] === undefined || taal === doel) return false;
    if (doel !== "es") return !eerste(kaal(bron, taal), NEE_UIT[taal] + "|excuse|entschuldig\\w*|excusez|disculpe|perdone?|los|passe?|pasa|hand|maximum")  && !/\b(oder|toch|right)\?/.test(es) && !!eerste(kaal(es, doel).replace(/ (?:no problem|geen probleem|kein problem|pas de probleme|niet waar|nicht wahr|isn t it|n est ce pas|pourquoi pas) /g, " "), NEE[doel]);
    return !eerste(kaal(bron, taal), NEE[taal] + "|nee|nein|non|on\\w+") && / no (?!(?:$|es verdad|es cierto|obstante))/.test(kaal(String(es).replace(/¿(?:verdad|no)\?|^No[,.]|, ¿?no\?/g, "")));
  }
  // "keelpijn" en "de keel doet pijn" tellen bij het vergelijken als hetzelfde
  function gelijk(t, taal) {
    t = String(t || "").toLowerCase();
    if (taal === "nl") return t.replace(/([a-z]{3,})pijn\b/g, "$1 pijn").replace(/\b(doet|doen|heeft|heb|hebben) (?=.*\bpijn\b)/g, "").replace(/\blast van\b/g, "pijn");
    if (taal === "de") return t.replace(/([a-zäöü]{3,})schmerzen\b/g, "$1 schmerzen").replace(/\b(tut|tun)\b(.*)\bweh\b/g, "$2 schmerzen").replace(/\b(hat|habe|haben) (?=.*\bschmerzen\b)/g, "");
    if (taal === "en") return t.replace(/\bsore (\w+)/g, "$1 pain").replace(/\b(head|tooth|stomach|back|ear) ?ache\b/g, "$1 pain").replace(/\bhurts?\b/g, "pain").replace(/\b(has|have) (?:an? )?(?=.*\bpain\b)/g, "");
    if (taal === "fr") return t.replace(/\b(ai|a|as) mal\b/g, "douleur").replace(/\bfait mal\b/g, "douleur");
    if (taal === "es") return t.replace(/\b(me|le|te) duelen? /g, "dolor ").replace(/\bteng[oa] dolor de /g, "dolor ").replace(/\btiene dolor de /g, "dolor ");
    return t;
  }
  root.KERNWOORD = { gelijk: gelijk, mist: mist, omgekeerd: omgekeerd };
})(typeof window !== "undefined" ? window : globalThis);
