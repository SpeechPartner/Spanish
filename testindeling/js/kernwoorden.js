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
    ["mijn vrouw", "my wife", "meine\\w* frau", "ma femme", "mujer|esposa"], ["mijn man", "my husband", "mein\\w* mann", "mon mari", "marido|esposo"]
  ];
  var KOL = { nl: 0, en: 1, de: 2, fr: 3 };
  var NEE = { nl: "niet|geen|nooit|niets|niks|niemand|nergens|zonder", en: "not|no|never|nothing|nobody|cannot|without|don t|doesn t|didn t|isn t|aren t|wasn t|can t|couldn t|won t|haven t|hasn t|dont|cant", de: "nicht|nichts|kein\\w*|nie|niemals|niemand|ohne", fr: "pas|jamais|rien|personne|aucune?|sans" };
  var NEE_ES = "no|nunca|jamas|nada|nadie|ning\\w+|sin|ni|tampoco|imposible|in\\w+ble|incorrect\\w+|prohibid\\w+|perd\\w+|cerrad\\w+|desconoc\\w+|equivoc\\w+|rot[oa]s?|estropead\\w+|averiad\\w+|falta\\w*|poc[oa]s?|cancel\\w*|olvid\\w+|dej\\w+ de|mal|raro";
  // Een ontkenning die in de zin geen echte ontkenning is ("toch niet?", "niet zo'n probleem", beleefde vraag "zou u niet...")
  var GETAL = { nl: "nul|een|twee|drie|vier|vijf|zes|zeven|acht|negen|tien|elf|twaalf|dertien|veertien|vijftien", en: "zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen", de: "null|ein|zwei|drei|vier|fuenf|sechs|sieben|acht|neun|zehn|elf|zwoelf|dreizehn|vierzehn|fuenfzehn", fr: "zero|un|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze|treize|quatorze|quinze" };
  var GETAL_ES = "cero|un[oa]?|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|trece|catorce|quince".split("|");
  function kaal(s, taal) {
    s = String(s || "").toLowerCase(); if (taal === "de") s = s.replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss");
    return " " + s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim() + " ";
  }
  function re(x) { return new RegExp(" (?:" + x.replace(/~/g, "") + ")(?= )", "g"); }
  function eerste(t, x) { var m = re(x).exec(t); return m ? m[0].trim() : ""; }
  function mist(bron, taal, es) {
    var k = KOL[taal]; if (k === undefined || !es) return [];
    var b = kaal(bron, taal), s = kaal(es), uit = [], i, w;
    for (i = 0; i < K.length; i++) { w = eerste(b, K[i][k]); if (w && !eerste(s, K[i][4])) uit.push(w); }
    w = eerste(b, NEE[taal]);
    if (taal === "nl" && / (?:toch|of) niet $/.test(b) || taal === "en" && / no (?:problem|worries) /.test(b) || taal === "nl" && / geen probleem /.test(b) || taal === "de" && / kein problem /.test(b) || taal === "fr" && / (?:pourquoi pas|pas de probleme|pas de souci|pas mal) /.test(b)) w = "";
    if (/ niet kwalijk | niet waar $| isn t it | aren t you | nicht wahr | n hesitez pas | ne va pas /.test(b)) w = "";
    if (w && !eerste(s, NEE_ES)) uit.push(w);
    // getallen: in cijfers of uitgeschreven ("een" niet: dat is meestal een lidwoord)
    var g = GETAL[taal].split("|"), klok = /\d[:.]\d\d/.test(bron) || /\b(half|kwart|quarter|viertel|halb|demie|quart|past|uur|uhr|heures?|o'clock)\b/i.test(bron);
    if (!klok) {
      for (i = 2; i < g.length; i++) if (b.indexOf(" " + g[i] + " ") >= 0 && s.indexOf(" " + GETAL_ES[i] + " ") < 0 && s.indexOf(" " + i + " ") < 0 && !(g[i] === "vier" && taal === "nl" && / (?:ik|je|jij|u|we|wij) vier | vier (?:ik|je|jij|u|we|wij|mijn) /.test(b)) && b.indexOf(" quatre vingt") < 0) uit.push(g[i]);
      (b.match(/ \d+(?= )/g) || []).forEach(function (d) { d = d.trim(); if (s.indexOf(" " + d + " ") < 0 && !(GETAL_ES[+d] && new RegExp(" " + GETAL_ES[+d] + " ").test(s))) uit.push(d); });
    }
    return uit;
  }
  // Zegt het Spaans iets ontkennends dat de zin niet zegt?
  function omgekeerd(bron, taal, es) { return KOL[taal] !== undefined && !eerste(kaal(bron, taal), NEE[taal] + "|nee|nein|non|on\\w+") && / no (?!(?:$|es verdad|es cierto|obstante))/.test(kaal(String(es).replace(/¿(?:verdad|no)\?|^No[,.]|, ¿?no\?/g, ""))); }
  // "keelpijn" en "de keel doet pijn" tellen bij het vergelijken als hetzelfde
  function gelijk(t, taal) {
    t = String(t || "").toLowerCase();
    if (taal === "nl") return t.replace(/([a-z]{3,})pijn\b/g, "$1 pijn").replace(/\b(doet|doen|heeft|heb|hebben) (?=.*\bpijn\b)/g, "").replace(/\blast van\b/g, "pijn");
    if (taal === "de") return t.replace(/([a-zäöü]{3,})schmerzen\b/g, "$1 schmerzen").replace(/\b(tut|tun)\b(.*)\bweh\b/g, "$2 schmerzen").replace(/\b(hat|habe|haben) (?=.*\bschmerzen\b)/g, "");
    if (taal === "en") return t.replace(/\bsore (\w+)/g, "$1 pain").replace(/\b(head|tooth|stomach|back|ear) ?ache\b/g, "$1 pain").replace(/\bhurts?\b/g, "pain").replace(/\b(has|have) (?:an? )?(?=.*\bpain\b)/g, "");
    return t;
  }
  root.KERNWOORD = { gelijk: gelijk, mist: mist, omgekeerd: omgekeerd };
})(typeof window !== "undefined" ? window : globalThis);
