// Startblok: getallen, dagen en tijd (Leren). Eén bestand voor alle apps: STARTBLOK.maak(doeltaal).
// Alles wordt uit regels opgebouwd (getal, prijs, kloktijd), dus elke oefening is nieuw en altijd offline.
(function (g) {
  var G = {
    es: "cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte veintiuno veintidós veintitrés veinticuatro veinticinco veintiséis veintisiete veintiocho veintinueve".split(" "),
    de: "null eins zwei drei vier fünf sechs sieben acht neun zehn elf zwölf dreizehn vierzehn fünfzehn sechzehn siebzehn achtzehn neunzehn".split(" "),
    fr: "zéro un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize dix-sept dix-huit dix-neuf".split(" "),
    en: "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" "),
    nl: "nul één twee drie vier vijf zes zeven acht negen tien elf twaalf dertien veertien vijftien zestien zeventien achttien negentien".split(" ")
  };
  var T = {
    es: " , ,veinte,treinta,cuarenta,cincuenta,sesenta,setenta,ochenta,noventa,cien".split(","),
    de: " , ,zwanzig,dreißig,vierzig,fünfzig,sechzig,siebzig,achtzig,neunzig,hundert".split(","),
    fr: " , ,vingt,trente,quarante,cinquante,soixante,soixante-dix,quatre-vingts,quatre-vingt-dix,cent".split(","),
    en: " , ,twenty,thirty,forty,fifty,sixty,seventy,eighty,ninety,a hundred".split(","),
    nl: " , ,twintig,dertig,veertig,vijftig,zestig,zeventig,tachtig,negentig,honderd".split(",")
  };
  function getal(t, n) {
    if (n < G[t].length) return G[t][n];
    var e = n % 10, d = Math.floor(n / 10);
    if (t === "fr" && n > 60 && n < 100) {
      if (n < 80) return n === 70 ? T.fr[7] : n === 71 ? "soixante et onze" : "soixante-" + G.fr[n - 60];
      return n === 80 ? T.fr[8] : "quatre-vingt-" + G.fr[n - 80];
    }
    if (!e) return T[t][d];
    if (t === "es") return T.es[d] + " y " + G.es[e];
    if (t === "de") return (e === 1 ? "ein" : G.de[e]) + "und" + T.de[d];
    if (t === "nl") return (e === 1 ? "een" : G.nl[e]) + (/e$/.test(G.nl[e]) ? "ën" : "en") + T.nl[d];
    if (t === "fr") return T.fr[d] + (e === 1 ? " et un" : "-" + G.fr[e]);
    return T.en[d] + "-" + G.en[e];
  }
  // Prijs in euro's en centen, zoals je hem in een winkel hoort
  function prijs(t, e, c) {
    var w = getal(t, e), cw = c ? getal(t, c) : "";
    if (t === "es") { if (e === 1) w = "un"; else if (e === 21) w = "veintiún"; else if (e % 10 === 1 && e > 30) w = w.replace(/uno$/, "un"); return w + (e === 1 ? " euro" : " euros") + (c ? " con " + cw : ""); }
    if (t === "de") return (e === 1 ? "ein" : w) + " Euro" + (c ? " " + cw : "");
    if (t === "nl") return w + " euro" + (c ? " " + cw : "");
    return w + (e === 1 ? " euro" : " euros") + (c ? " " + cw : "");
  }
  // Kloktijd: uur 1 tot 12, minuten 0, 10, 15, 30, 45, 50
  function klok(t, u, min) {
    var v = u % 12 + 1, U = function (x) { return getal(t, x); };
    if (t === "es") { var na = min > 30, x = na ? v : u; return (x === 1 ? "Es la una" : "Son las " + U(x)) + { 0: " en punto", 10: " y diez", 15: " y cuarto", 30: " y media", 45: " menos cuarto", 50: " menos diez" }[min] + "."; }
    if (t === "de") return "Es ist " + { 0: (u === 1 ? "ein" : U(u)) + " Uhr", 10: "zehn nach " + U(u), 15: "Viertel nach " + U(u), 30: "halb " + U(v), 45: "Viertel vor " + U(v), 50: "zehn vor " + U(v) }[min] + ".";
    if (t === "nl") return "Het is " + { 0: U(u) + " uur", 10: "tien over " + U(u), 15: "kwart over " + U(u), 30: "half " + U(v), 45: "kwart voor " + U(v), 50: "tien voor " + U(v) }[min] + ".";
    if (t === "fr") { var f = min > 30 ? v : u, uur = f === 12 ? "midi" : f === 1 ? "une heure" : U(f) + " heures"; return "Il est " + uur + { 0: "", 10: " dix", 15: " et quart", 30: f === 12 ? " et demi" : " et demie", 45: " moins le quart", 50: " moins dix" }[min] + "."; }
    return "It's " + { 0: U(u) + " o'clock", 10: "ten past " + U(u), 15: "quarter past " + U(u), 30: "half past " + U(u), 45: "quarter to " + U(v), 50: "ten to " + U(v) }[min] + ".";
  }
  var DAGEN = {
    es: ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"], de: ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"],
    fr: ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"], en: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], nl: ["maandag", "dinsdag", "woensdag", "donderdag", "vrijdag", "zaterdag", "zondag"]
  };
  var WANNEER = {
    es: ["hoy", "mañana", "ayer", "por la mañana", "por la tarde", "por la noche", "el fin de semana", "la semana que viene"],
    de: ["heute", "morgen", "gestern", "morgens", "nachmittags", "abends", "am Wochenende", "nächste Woche"],
    fr: ["aujourd'hui", "demain", "hier", "le matin", "l'après-midi", "le soir", "le week-end", "la semaine prochaine"],
    en: ["today", "tomorrow", "yesterday", "in the morning", "in the afternoon", "in the evening", "at the weekend", "next week"],
    nl: ["vandaag", "morgen", "gisteren", "'s ochtends", "'s middags", "'s avonds", "in het weekend", "volgende week"]
  };
  var MAANDEN = {
    es: "enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre".split(" "), de: "Januar Februar März April Mai Juni Juli August September Oktober November Dezember".split(" "),
    fr: "janvier février mars avril mai juin juillet août septembre octobre novembre décembre".split(" "), en: "January February March April May June July August September October November December".split(" "),
    nl: "januari februari maart april mei juni juli augustus september oktober november december".split(" ")
  };
  // Voorbeeldzinnen per les: dezelfde zin in elke taal (de doeltaal om te leren, de eigen taal als vertaling)
  var ZIN = [
    [{ es: "Una mesa para dos, por favor.", de: "Einen Tisch für zwei, bitte.", fr: "Une table pour deux, s'il vous plaît.", en: "A table for two, please.", nl: "Een tafel voor twee, alstublieft." },
     { es: "Es la habitación doce.", de: "Es ist Zimmer zwölf.", fr: "C'est la chambre douze.", en: "It's room twelve.", nl: "Het is kamer twaalf." }],
    [{ es: "Son veinticinco euros.", de: "Das macht fünfundzwanzig Euro.", fr: "Ça fait vingt-cinq euros.", en: "That's twenty-five euros.", nl: "Dat is vijfentwintig euro." },
     { es: "Tengo treinta años.", de: "Ich bin dreißig Jahre alt.", fr: "J'ai trente ans.", en: "I'm thirty years old.", nl: "Ik ben dertig jaar." }],
    [{ es: "¡Hasta el lunes!", de: "Bis Montag!", fr: "À lundi !", en: "See you on Monday!", nl: "Tot maandag!" },
     { es: "El sábado no puedo.", de: "Am Samstag kann ich nicht.", fr: "Samedi, je ne peux pas.", en: "I can't on Saturday.", nl: "Zaterdag kan ik niet." }],
    [{ es: "¿Qué hora es?", de: "Wie spät ist es?", fr: "Quelle heure est-il ?", en: "What time is it?", nl: "Hoe laat is het?" },
     { es: "El tren sale a las diez y media.", de: "Der Zug fährt um halb elf.", fr: "Le train part à dix heures et demie.", en: "The train leaves at half past ten.", nl: "De trein vertrekt om half elf." }],
    [{ es: "Hoy es tres de marzo.", de: "Heute ist der dritte März.", fr: "Aujourd'hui, c'est le trois mars.", en: "Today is the third of March.", nl: "Vandaag is het drie maart." },
     { es: "Mi cumpleaños es en julio.", de: "Ich habe im Juli Geburtstag.", fr: "Mon anniversaire est en juillet.", en: "My birthday is in July.", nl: "Mijn verjaardag is in juli." }]
  ];
  var NAAM = [
    { nl: "Getallen 0 tot 20", en: "Numbers 0 to 20", de: "Zahlen 0 bis 20", fr: "Nombres de 0 à 20", es: "Números del 0 al 20" },
    { nl: "Getallen tot 100 en prijzen", en: "Numbers to 100 and prices", de: "Zahlen bis 100 und Preise", fr: "Nombres jusqu'à 100 et prix", es: "Números hasta 100 y precios" },
    { nl: "Dagen en dagdelen", en: "Days and times of day", de: "Tage und Tageszeiten", fr: "Jours et moments de la journée", es: "Días y momentos del día" },
    { nl: "Hoe laat is het?", en: "What time is it?", de: "Wie spät ist es?", fr: "Quelle heure est-il ?", es: "¿Qué hora es?" },
    { nl: "Maanden en datum", en: "Months and dates", de: "Monate und Datum", fr: "Mois et dates", es: "Meses y fechas" }
  ];
  // Eén tip per les en doeltaal
  var TIP = {
    es: [
      { nl: "Vanaf 16 herken je diez y seis in één woord: dieciséis, diecisiete. Let op doce (12) en dos (2).", en: "From 16 on you can hear diez y seis in one word: dieciséis, diecisiete. Watch out for doce (12) and dos (2).", de: "Ab 16 erkennst du diez y seis in einem Wort: dieciséis, diecisiete. Achte auf doce (12) und dos (2).", fr: "À partir de 16, tu reconnais diez y seis en un seul mot : dieciséis, diecisiete. Attention à doce (12) et dos (2)." },
      { nl: "Vanaf 31 drie woorden: treinta y uno. Eerst het tiental, dan de eenheid. Sesenta (60) en setenta (70) lijken op elkaar.", en: "From 31 on, three words: treinta y uno. First the ten, then the unit. Sesenta (60) and setenta (70) sound alike.", de: "Ab 31 drei Wörter: treinta y uno. Erst der Zehner, dann der Einer. Sesenta (60) und setenta (70) klingen ähnlich.", fr: "À partir de 31, trois mots : treinta y uno. D'abord la dizaine, puis l'unité. Sesenta (60) et setenta (70) se ressemblent." },
      { nl: "Op maandag is el lunes, elke maandag is los lunes. Mañana is morgen, la mañana is de ochtend.", en: "On Monday is el lunes, every Monday is los lunes. Mañana is tomorrow, la mañana is the morning.", de: "Am Montag heißt el lunes, jeden Montag los lunes. Mañana heißt morgen, la mañana ist der Morgen.", fr: "Lundi se dit el lunes, tous les lundis los lunes. Mañana veut dire demain, la mañana le matin." },
      { nl: "Half elf is in het Spaans tien en half: las diez y media. Bij één uur zeg je es la una, bij de rest son las.", en: "Half past ten is las diez y media: ten and a half. For one o'clock say es la una, for the rest son las.", de: "Halb elf ist im Spanischen zehn und halb: las diez y media. Bei ein Uhr sagst du es la una, sonst son las.", fr: "Dix heures et demie se dit las diez y media. Pour une heure, on dit es la una, sinon son las." },
      { nl: "De datum: el tres de marzo. Je gebruikt gewone getallen; alleen de eerste is vaak el primero.", en: "The date: el tres de marzo. You use ordinary numbers; only the first is often el primero.", de: "Das Datum: el tres de marzo. Du benutzt normale Zahlen; nur der Erste heißt oft el primero.", fr: "La date : el tres de marzo. On utilise les nombres ordinaires ; seul le premier est souvent el primero." }
    ],
    de: [
      { nl: "Zwei klinkt aan de telefoon als drei. Daarom hoor je vaak zwo voor 2. Sechzehn en siebzehn verliezen een stukje: niet sechszehn.", en: "On the phone zwei sounds like drei, so you often hear zwo for 2. Sechzehn and siebzehn lose a piece: not sechszehn.", fr: "Au téléphone, zwei ressemble à drei ; on dit donc souvent zwo pour 2. Sechzehn et siebzehn perdent un morceau : pas sechszehn.", es: "Por teléfono, zwei suena como drei; por eso se oye a menudo zwo para el 2. Sechzehn y siebzehn pierden una parte: no sechszehn." },
      { nl: "Net als in het Nederlands komt de eenheid eerst: 25 = fünfundzwanzig.", en: "The unit comes first: 25 = fünfundzwanzig, five-and-twenty.", fr: "L'unité vient d'abord : 25 = fünfundzwanzig, cinq-et-vingt.", es: "Primero va la unidad: 25 = fünfundzwanzig, cinco y veinte." },
      { nl: "Op maandag is am Montag, elke maandag is montags. Dagen schrijf je met een hoofdletter.", en: "On Monday is am Montag, every Monday is montags. Days take a capital letter.", fr: "Lundi se dit am Montag, tous les lundis montags. Les jours prennent une majuscule.", es: "El lunes se dice am Montag, todos los lunes montags. Los días llevan mayúscula." },
      { nl: "Halb elf is 10.30, net als in het Nederlands. Om half elf is um halb elf.", en: "Watch out: halb elf is 10:30, not 11:30. It means halfway to eleven. At is um.", fr: "Attention : halb elf, c'est 10 h 30 et pas 11 h 30 : à mi-chemin de onze heures. À se dit um.", es: "Ojo: halb elf son las 10:30, no las 11:30: a medio camino de las once. A las se dice um." },
      { nl: "De datum heeft een rangtelwoord: der dritte März, am dritten März. In juli is im Juli.", en: "Dates use ordinal numbers: der dritte März, am dritten März. In July is im Juli.", fr: "La date prend un nombre ordinal : der dritte März, am dritten März. En juillet se dit im Juli.", es: "La fecha lleva un ordinal: der dritte März, am dritten März. En julio se dice im Juli." }
    ],
    fr: [
      { nl: "Deux (2) en douze (12) lijken op elkaar, en six (6) en seize (16) ook. Vanaf 17 tel je op: dix-sept, dix-huit.", en: "Deux (2) and douze (12) sound alike, and so do six (6) and seize (16). From 17 you add up: dix-sept, dix-huit.", de: "Deux (2) und douze (12) klingen ähnlich, six (6) und seize (16) auch. Ab 17 zählst du zusammen: dix-sept, dix-huit.", es: "Deux (2) y douze (12) se parecen, y six (6) y seize (16) también. Desde el 17 se suma: dix-sept, dix-huit." },
      { nl: "70 is zestig-tien (soixante-dix), 80 is vier-twintig (quatre-vingts), 90 is vier-twintig-tien. In België en Zwitserland hoor je septante en nonante.", en: "70 is sixty-ten (soixante-dix), 80 is four-twenties (quatre-vingts), 90 is four-twenty-ten. In Belgium and Switzerland you hear septante and nonante.", de: "70 ist sechzig-zehn (soixante-dix), 80 vier-zwanzig (quatre-vingts), 90 vier-zwanzig-zehn. In Belgien und der Schweiz hörst du septante und nonante.", es: "70 es sesenta-diez (soixante-dix), 80 es cuatro-veintes (quatre-vingts), 90 es cuatro-veinte-diez. En Bélgica y Suiza se oye septante y nonante." },
      { nl: "Aanstaande maandag is lundi, elke maandag is le lundi. Een woordje voor op heb je niet nodig.", en: "This Monday is lundi, every Monday is le lundi. You don't need a word for on.", de: "Am Montag heißt einfach lundi, jeden Montag le lundi. Ein Wort für am brauchst du nicht.", es: "El lunes próximo es lundi, todos los lunes es le lundi. No hace falta artículo para un solo día." },
      { nl: "Half elf is dix heures et demie: tien uur en half. Bij kwart voor trek je af: onze heures moins le quart.", en: "Half past ten is dix heures et demie. For quarter to you subtract: onze heures moins le quart.", de: "Halb elf ist dix heures et demie: zehn Uhr und halb. Bei Viertel vor ziehst du ab: onze heures moins le quart.", es: "Las diez y media es dix heures et demie. Para menos cuarto se resta: onze heures moins le quart." },
      { nl: "De datum: le trois mars, met een gewoon getal. Alleen de eerste is le premier.", en: "The date: le trois mars, with an ordinary number. Only the first is le premier.", de: "Das Datum: le trois mars, mit einer normalen Zahl. Nur der Erste heißt le premier.", es: "La fecha: le trois mars, con un número normal. Solo el primero es le premier." }
    ],
    en: [
      { nl: "Let op de klemtoon: thirTEEN (13) en THIRty (30). Dat verschil hoor je bij alle getallen op -teen.", de: "Achte auf die Betonung: thirTEEN (13) und THIRty (30). Das gilt für alle Zahlen auf -teen.", fr: "Attention à l'accent : thirTEEN (13) et THIRty (30). C'est pareil pour tous les nombres en -teen.", es: "Fíjate en el acento: thirTEEN (13) y THIRty (30). Pasa con todos los números en -teen." },
      { nl: "Eerst het tiental, dan de eenheid: 25 = twenty-five. Dat is omgekeerd aan het Nederlands.", de: "Erst der Zehner, dann der Einer: 25 = twenty-five. Das ist umgekehrt wie im Deutschen.", fr: "D'abord la dizaine, puis l'unité, comme en français : 25 = twenty-five.", es: "Primero la decena, luego la unidad, como en español: 25 = twenty-five." },
      { nl: "Op maandag is on Monday, elke maandag is on Mondays. Dagen schrijf je met een hoofdletter. In het weekend: at the weekend.", de: "Am Montag heißt on Monday, jeden Montag on Mondays. Am Wochenende: at the weekend.", fr: "Lundi se dit on Monday, tous les lundis on Mondays, avec une majuscule. Le week-end : at the weekend.", es: "El lunes se dice on Monday, todos los lunes on Mondays, con mayúscula. El fin de semana: at the weekend." },
      { nl: "Let op: half past ten is half elf (10.30), niet half tien. Past is over, to is voor. Om is at.", de: "Achtung: half past ten ist halb elf (10:30), nicht halb zehn. Past heißt nach, to heißt vor. Um heißt at.", fr: "Half past ten, c'est 10 h 30. Past veut dire passé, to veut dire moins. À se dit at.", es: "Half past ten son las 10:30. Past es y, to es menos. A las se dice at." },
      { nl: "De datum heeft een rangtelwoord: the third of March. In een maand is in, op een dag is on.", de: "Das Datum hat eine Ordnungszahl: the third of March. Im Monat heißt in, an einem Tag on.", fr: "La date prend un nombre ordinal : the third of March. Pour un mois : in, pour un jour : on.", es: "La fecha lleva un ordinal: the third of March. Con meses se usa in, con días on." }
    ],
    nl: [
      { en: "Dertien (13) and veertien (14) are irregular: not drietien or viertien. Een without accents means a, één means one.", de: "Dertien (13) und veertien (14) sind unregelmäßig: nicht drietien oder viertien. Een ohne Akzente heißt ein, één heißt eins.", fr: "Dertien (13) et veertien (14) sont irréguliers : pas drietien ni viertien. Een sans accents est l'article un, één est le chiffre.", es: "Dertien (13) y veertien (14) son irregulares: no drietien ni viertien. Een sin acentos es el artículo un, één es el número." },
      { en: "The unit comes first: 25 = vijfentwintig, five-and-twenty. After euro there is no -s: vijf euro.", de: "Wie im Deutschen kommt der Einer zuerst: 25 = vijfentwintig. Euro bleibt gleich: vijf euro.", fr: "L'unité vient d'abord : 25 = vijfentwintig, cinq-et-vingt. Euro ne prend pas de -s : vijf euro.", es: "Primero va la unidad: 25 = vijfentwintig, cinco y veinte. Euro no lleva -s: vijf euro." },
      { en: "Morgen means tomorrow, but 's morgens means in the morning. On Monday is op maandag or just maandag.", de: "Morgen heißt morgen, 's morgens heißt am Morgen. Am Montag heißt op maandag oder einfach maandag.", fr: "Morgen veut dire demain, mais 's morgens le matin. Lundi se dit op maandag ou simplement maandag.", es: "Morgen es mañana, pero 's morgens es por la mañana. El lunes se dice op maandag o simplemente maandag." },
      { en: "Watch out: half elf is 10:30, not 11:30. It means halfway to eleven. At is om.", de: "Half elf ist 10:30, genau wie im Deutschen. Um heißt om, nach heißt over.", fr: "Attention : half elf, c'est 10 h 30 et pas 11 h 30 : à mi-chemin de onze heures. À se dit om.", es: "Ojo: half elf son las 10:30, no las 11:30: a medio camino de las once. A las se dice om." },
      { en: "The date: drie maart, with an ordinary number and a small letter. In a month is in: in juli.", de: "Das Datum: drie maart, mit einer normalen Zahl und klein geschrieben. Im Juli heißt in juli.", fr: "La date : drie maart, avec un nombre ordinaire et sans majuscule. En juillet se dit in juli.", es: "La fecha: drie maart, con un número normal y en minúscula. En julio se dice in juli." }
    ]
  };
  function rnd(n) { return Math.floor(Math.random() * n); }
  function schud(l) { l = l.slice(); for (var i = l.length - 1; i > 0; i--) { var j = rnd(i + 1), x = l[i]; l[i] = l[j]; l[j] = x; } return l; }
  function bedrag(eigen, x, y) { return eigen === "en" ? "€" + x + "." + (y || "00") : "€ " + x + "," + (y || "00"); }
  function tijd(u, m) { return u + ":" + (m < 10 ? "0" : "") + m; }
  // Drie keuzes: het goede antwoord plus twee die er het meest op lijken (geen dubbele)
  function drie(goed, anders) { var l = [goed]; anders.forEach(function (x) { if (l.length < 3 && l.indexOf(x) < 0) l.push(x); }); return schud(l); }
  function maak(t) {
    function woordVraag(lijst, i, eigen, volg) {
      // volg: "Wat komt na ...?", anders: van betekenis naar woord
      var n = lijst[t].length;
      if (volg) return { soort: "na", toon: lijst[t][i], zeg: lijst[t][i], goed: lijst[t][(i + 1) % n], opts: drie(lijst[t][(i + 1) % n], [lijst[t][(i + n - 1) % n], lijst[t][(i + 2) % n], lijst[t][(i + 3) % n]]) };
      return { soort: "hoe", toon: lijst[eigen][i], goed: lijst[t][i], opts: drie(lijst[t][i], schud(lijst[t].filter(function (x, k) { return k !== i; }))) };
    }
    // Eén vraag. eigen = taal van de gebruiker. soort "hoor": luister en kies; "hoe": zie en kies het woord; "na": wat komt daarna
    function vraag(les, eigen, nr) {
      var hoor = nr % 2 === 0, n, a;
      if (les === 0 || les === 1) {
        if (les === 1 && nr % 3 === 2) {
          var e = 1 + rnd(60), c = [0, 20, 50, 80][rnd(4)], P = function (x, y) { return bedrag(eigen, x, y); }, om = e % 10 && e > 12 ? (e % 10) * 10 + Math.floor(e / 10) : e + 10;
          return { soort: "hoor", zeg: prijs(t, e, c), goed: P(e, c), opts: drie(P(e, c), [P(om, c), P(e + 10, c), P(e + 1, c)]) };
        }
        n = les === 0 ? rnd(21) : 20 + rnd(81); a = [];
        if (les === 0) a = [n > 12 && n < 20 ? n - 10 : (n < 10 ? n + 10 : n - 10), n + 1, n ? n - 1 : 2, n + 2];
        else a = [n % 10 && n % 10 !== Math.floor(n / 10) ? (n % 10) * 10 + Math.floor(n / 10) : (n <= 90 ? n + 10 : n - 10), n > 30 ? n - 10 : n + 10, n + 1, n - 1];
        a = a.filter(function (x) { return x >= 0 && x <= (les === 0 ? 20 : 100) && x !== n; });
        return hoor ? { soort: "hoor", zeg: getal(t, n), goed: String(n), opts: drie(String(n), a.map(String)) } : { soort: "hoe", toon: String(n), goed: getal(t, n), opts: drie(getal(t, n), a.map(function (x) { return getal(t, x); })) };
      }
      if (les === 2) { if (nr % 3 === 2) return woordVraag(WANNEER, rnd(8), eigen); return woordVraag(DAGEN, rnd(7), eigen, nr % 3 === 1); }
      if (les === 4) return woordVraag(MAANDEN, rnd(12), eigen, !hoor);
      var u = 1 + rnd(12), m = [0, 10, 15, 30, 45, 50][nr % 6], vo = u % 12 + 1, vr = (u + 10) % 12 + 1;
      // de valkuil: half elf is 10.30 (en niet 11.30), kwart voor en kwart over
      var fout = [[vo, m], [vr, m], [u, (60 - m) % 60], [u, m === 30 ? 0 : 30]].filter(function (x) { return x[1] !== m || x[0] !== u; });
      return hoor ? { soort: "hoor", zeg: klok(t, u, m), goed: tijd(u, m), opts: drie(tijd(u, m), fout.map(function (x) { return tijd(x[0], x[1]); })) } : { soort: "hoe", toon: "🕐 " + tijd(u, m), goed: klok(t, u, m), opts: drie(klok(t, u, m), fout.map(function (x) { return klok(t, x[0], x[1]); })) };
    }
    // Tabel om te lezen en te beluisteren: [teken of betekenis, woord in de doeltaal]
    function tabel(les, eigen) {
      var l = [], i;
      if (les === 0) for (i = 0; i <= 20; i++) l.push([String(i), getal(t, i)]);
      if (les === 1) { [21, 22, 25, 30, 31, 40, 50, 60, 70, 71, 80, 90, 95, 100].forEach(function (x) { l.push([String(x), getal(t, x)]); }); [[1, 50], [12, 50], [24, 80]].forEach(function (x) { l.push([bedrag(eigen, x[0], x[1]), prijs(t, x[0], x[1])]); }); }
      if (les === 2) { DAGEN[t].forEach(function (x, k) { l.push([DAGEN[eigen][k], x]); }); WANNEER[t].forEach(function (x, k) { l.push([WANNEER[eigen][k], x]); }); }
      if (les === 3) [[1, 0], [2, 0], [2, 10], [2, 15], [2, 30], [2, 45], [2, 50], [12, 0]].forEach(function (x) { l.push([tijd(x[0], x[1]), klok(t, x[0], x[1])]); });
      if (les === 4) MAANDEN[t].forEach(function (x, k) { l.push([MAANDEN[eigen][k], x]); });
      return l;
    }
    return { aantal: 5, naam: function (i) { return NAAM[i]; }, tip: function (i) { return TIP[t][i]; }, zinnen: function (i) { return ZIN[i]; }, tabel: tabel, vraag: vraag };
  }
  g.STARTBLOK = { maak: maak, getal: getal, prijs: prijs, klok: klok, DAGEN: DAGEN, MAANDEN: MAANDEN, WANNEER: WANNEER, TIP: TIP, ZIN: ZIN, NAAM: NAAM };
})(typeof window !== "undefined" ? window : globalThis);
