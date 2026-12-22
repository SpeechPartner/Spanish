// Reiszinnen: vaste zinnen met een open plek (plaats, naam, aantal, ding), van nl/en/de/fr naar het Spaans.
// Gaat vóór de gewone vertaler, omdat juist deze zinnen daar misgingen ("een kop koffie" werd "una cara café").
// Geen taalmodel: alleen wat hier staat, wordt vertaald; past niets, dan geeft vertaal() null en gaat alles zoals altijd.
(function (root) {
  "use strict";
  var TEL = { nl: ["", "een|één|1", "twee|2", "drie|3", "vier|4", "vijf|5", "zes|6", "zeven|7", "acht|8", "negen|9", "tien|10"],
    en: ["", "a|an|one|1", "two|2", "three|3", "four|4", "five|5", "six|6", "seven|7", "eight|8", "nine|9", "ten|10"],
    de: ["", "ein|eine|einen|1", "zwei|2", "drei|3", "vier|4", "fünf|5", "sechs|6", "sieben|7", "acht|8", "neun|9", "zehn|10"],
    fr: ["", "un|une|1", "deux|2", "trois|3", "quatre|4", "cinq|5", "six|6", "sept|7", "huit|8", "neuf|9", "dix|10"] };
  var TEL_ES = ["", "un", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez"];
  // [Spaans één, Spaans meer, nl, en, de, fr] (woorden met | ertussen, enkelvoud en meervoud)
  var DING = [
    ["un billete de ida y vuelta", "billetes de ida y vuelta", "retour|retourtje|retours|retourtjes", "return ticket|return tickets|round-trip ticket|round-trip tickets", "rückfahrkarte|rückfahrkarten", "aller-retour|allers-retours|billet aller-retour|billets aller-retour"],
    ["un billete de ida", "billetes de ida", "enkeltje|enkeltjes|enkele reis", "single ticket|single tickets|one-way ticket|one-way tickets", "einfache fahrkarte|einfache fahrkarten", "aller simple|allers simples"],
    ["un billete", "billetes", "kaartje|kaartjes|ticket|tickets", "ticket|tickets", "fahrkarte|fahrkarten|ticket|tickets", "billet|billets|ticket|tickets"],
    ["un café con leche", "cafés con leche", "koffie met melk|koffie verkeerd|kop koffie met melk", "coffee with milk|coffees with milk|white coffee", "kaffee mit milch|milchkaffee", "café au lait|cafés au lait"],
    ["un café", "cafés", "koffie|kop koffie|kopje koffie|kopjes koffie|koffies", "coffee|cup of coffee|coffees|cups of coffee", "kaffee|tasse kaffee|tassen kaffee", "café|cafés|tasse de café"],
    ["un té", "tés", "thee|kop thee|kopje thee|kopjes thee", "tea|cup of tea|teas|cups of tea", "tee|tasse tee|tassen tee", "thé|thés|tasse de thé"],
    ["un vaso de agua", "vasos de agua", "glas water|glazen water", "glass of water|glasses of water", "glas wasser|gläser wasser", "verre d'eau|verres d'eau"],
    ["una botella de agua", "botellas de agua", "fles water|flesje water|flessen water|flesjes water", "bottle of water|bottles of water", "flasche wasser|flaschen wasser", "bouteille d'eau|bouteilles d'eau"],
    ["una copa de vino tinto", "copas de vino tinto", "glas rode wijn|glazen rode wijn|rode wijn", "glass of red wine|glasses of red wine", "glas rotwein|gläser rotwein|rotwein", "verre de vin rouge|verres de vin rouge"],
    ["una copa de vino blanco", "copas de vino blanco", "glas witte wijn|glazen witte wijn|witte wijn", "glass of white wine|glasses of white wine", "glas weißwein|gläser weißwein|weißwein", "verre de vin blanc|verres de vin blanc"],
    ["una cerveza", "cervezas", "bier|biertje|biertjes|glas bier", "beer|beers|glass of beer", "bier|glas bier|biere", "bière|bières"],
    ["una pizza", "pizzas", "pizza|pizza's", "pizza|pizzas", "pizza|pizzen|pizzas", "pizza|pizzas"],
    ["un bocadillo", "bocadillos", "broodje|broodjes", "sandwich|sandwiches", "belegtes brötchen|belegte brötchen", "sandwich|sandwichs"],
    ["un helado", "helados", "ijsje|ijsjes", "ice cream|ice creams", "eis", "glace|glaces"],
    ["una ensalada", "ensaladas", "salade|salades", "salad|salads", "salat|salate", "salade|salades"],
    ["una tarjeta SIM", "tarjetas SIM", "simkaart|simkaarten|sim-kaart", "sim card|sim cards", "sim-karte|sim-karten|simkarte", "carte sim|cartes sim"],
    ["una habitación con vistas al mar", "habitaciones con vistas al mar", "kamer met uitzicht op zee|kamers met uitzicht op zee", "room with a sea view|room with sea view", "zimmer mit meerblick", "chambre avec vue sur la mer|chambres avec vue sur la mer"],
    ["una habitación doble", "habitaciones dobles", "tweepersoonskamer|tweepersoonskamers", "double room|double rooms", "doppelzimmer", "chambre double|chambres doubles"],
    ["una habitación individual", "habitaciones individuales", "eenpersoonskamer|eenpersoonskamers", "single room|single rooms", "einzelzimmer", "chambre simple|chambres simples"],
    ["una habitación", "habitaciones", "kamer|kamers", "room|rooms", "zimmer", "chambre|chambres"],
    ["una bolsa", "bolsas", "tasje|tasjes|plastic tas", "bag|bags|carrier bag", "tüte|tüten", "sac|sacs"]];
  var STOF = [["leche", "melk", "milk", "milch", "du lait"], ["frutos secos", "noten", "nuts", "nüsse", "des fruits à coque|des noix"], ["cacahuetes", "pinda|pinda's", "peanuts", "erdnüsse", "des cacahuètes|des arachides"],
    ["gluten", "gluten", "gluten", "gluten", "du gluten"], ["huevo", "ei|eieren", "egg|eggs", "ei|eier", "des œufs|des oeufs|de l'œuf"], ["carne", "vlees", "meat", "fleisch", "de la viande"], ["cerdo", "varkensvlees", "pork", "schweinefleisch", "du porc"],
    ["pescado", "vis", "fish", "fisch", "du poisson"], ["marisco", "schaaldieren|schelpdieren", "shellfish|seafood", "meeresfrüchte", "des fruits de mer"], ["soja", "soja", "soy|soya", "soja", "du soja"], ["azúcar", "suiker", "sugar", "zucker", "du sucre"], ["alcohol", "alcohol", "alcohol", "alkohol", "de l'alcool"]];
  var BEZIT = [["el bolso", "tas|handtas", "bag|handbag", "meine tasche|meine handtasche", "mon sac"], ["la mochila", "rugzak", "backpack|rucksack", "mein rucksack|meinen rucksack", "mon sac à dos"], ["el móvil", "telefoon|mobiel", "phone|mobile|cell phone", "mein handy|mein telefon", "mon téléphone|mon portable"],
    ["la cartera", "portemonnee|portefeuille", "wallet|purse", "mein portemonnaie|mein geldbeutel|meinen geldbeutel|meine geldbörse", "mon portefeuille|mon porte-monnaie"], ["el pasaporte", "paspoort", "passport", "mein pass|mein reisepass|meinen pass|meinen reisepass", "mon passeport"],
    ["la maleta", "koffer", "suitcase", "mein koffer|meinen koffer", "ma valise"], ["la bici", "fiets", "bike|bicycle", "mein fahrrad", "mon vélo"], ["el dinero", "geld", "money", "mein geld", "mon argent"], ["el coche", "auto", "car", "mein auto", "ma voiture"]];
  var DOEL = [["al centro", "het centrum", "the (?:city )?(?:center|centre)", "ins zentrum|zum zentrum|in die innenstadt", "le centre(?:-ville)?"], ["al aeropuerto", "het vliegveld|de luchthaven", "the airport", "zum flughafen", "l'aéroport"],
    ["a la playa", "het strand", "the beach", "zum strand|an den strand", "la plage"], ["a la estación", "het station", "the (?:train )?station", "zum bahnhof", "la gare"], ["al hotel", "het hotel", "the hotel", "zum hotel|ins hotel", "l'hôtel"]];
  var K = { nl: 0, en: 1, de: 2, fr: 3 };
  var BELEEFD = { nl: "alstublieft|alsjeblieft|a\\.?u\\.?b\\.?|graag", en: "please", de: "bitte", fr: "s['’]il (?:vous|te) pla[iî]t|svp" };
  // Wil ik / willen wij, en wat er achter het ding mag staan
  var IK = { nl: "ik wil(?: graag)?|ik zou graag|ik neem|mag ik(?: van u)?|kan ik|graag", en: "i(?:['’]d| would) like|i want|i['’]ll have|can i have|could i have|may i have|can i get", de: "ich möchte(?: gerne?)?|ich hätte gerne?|ich nehme|kann ich", fr: "je voudrais|j['’]aimerais|je prends|je peux avoir|est-ce que je peux avoir|puis-je avoir" };
  var WIJ = { nl: "(?:wij|we) willen(?: graag)?|(?:wij|we) nemen|mogen (?:wij|we)", en: "we(?:['’]d| would) like|we want|we['’]ll have|can we have", de: "wir möchten(?: gerne?)?|wir hätten gerne?|wir nehmen", fr: "nous voudrions|on voudrait|nous aimerions|on prend" };
  var NA = { nl: "(?: willen)?(?: hebben| bestellen| kopen| reserveren| boeken)?", en: "", de: "(?: haben| bestellen| kaufen| reservieren| buchen)?", fr: "" };
  var NAAR = { nl: "naar ", en: "to ", de: "(?:nach |(?=ins |zum |in |an ))", fr: "(?:pour |à |vers )" };
  // Vaste zinnen: [Spaans, nl, en, de, fr]; {P} plaats, {N} naam, {S} stof, {B} bezit, {n} aantal
  var VAST = [
    ["¿Puedo pagar con tarjeta?", "kan ik (?:hier )?(?:pinnen|met (?:de |een )?(?:kaart|pas|pinpas|creditcard|pin) betalen|betalen met (?:de )?(?:kaart|pas|creditcard))", "can i pay (?:here )?(?:by|with(?: a)?) (?:credit )?card", "kann ich (?:hier )?mit (?:der )?(?:karte|kreditkarte) (?:be)?zahlen", "(?:est-ce que )?je peux payer par carte|puis-je payer par carte|on peut payer par carte"],
    ["¿Dónde puedo sacar dinero?", "waar kan ik (?:hier )?(?:geld )?(?:pinnen|opnemen)", "where can i (?:withdraw|get)(?: some)? (?:money|cash)", "wo kann ich (?:hier )?geld abheben", "où (?:est-ce que )?je peux retirer de l['’]argent|où puis-je retirer de l['’]argent"],
    ["¿Dónde hay un cajero automático?", "waar is (?:hier )?(?:een|de|de dichtstbijzijnde) (?:geldautomaat|pinautomaat)", "where is (?:an|the|the nearest) atm|where['’]s (?:an|the|the nearest) atm", "wo (?:ist|gibt es) (?:hier )?(?:ein|einen|der nächste) geldautomat(?:en)?", "où (?:est|y a-t-il) (?:un|le) distributeur(?: le plus proche)?"],
    ["¿Tiene una habitación libre para esta noche?", "(?:heeft u|hebt u|heb je) (?:nog )?een kamer (?:vrij )?(?:voor )?(?:vannacht|vanavond|vandaag)(?: vrij)?", "do you have a (?:free |vacant )?room (?:available |free )?(?:for )?tonight", "haben sie (?:noch )?ein (?:freies )?zimmer (?:frei )?für (?:heute nacht|heute)(?: frei)?", "(?:est-ce que )?(?:vous avez|avez-vous) une chambre (?:libre )?pour (?:cette nuit|ce soir)"],
    ["¿Tiene una habitación libre?", "(?:heeft u|hebt u|heb je) (?:nog )?een kamer vrij", "do you have a (?:free|vacant) room|do you have a room (?:available|free)|do you have any rooms", "haben sie (?:noch )?ein zimmer frei|haben sie (?:noch )?ein freies zimmer", "(?:est-ce que )?(?:vous avez|avez-vous) une chambre(?: libre)?"],
    ["He reservado una habitación a nombre de {N}.", "ik heb een kamer gereserveerd (?:op (?:de )?naam(?: van)?|onder de naam) {N}", "i(?:['’]ve| have)? (?:booked|reserved) a room (?:in|under) the name(?: of)? {N}", "ich habe ein zimmer (?:auf|unter) (?:den|dem) namen {N} (?:reserviert|gebucht)", "j['’]ai réservé une chambre au nom de {N}"],
    ["Tengo una reserva a nombre de {N}.", "ik heb een reservering (?:op (?:de )?naam(?: van)?|onder de naam) {N}", "i have a (?:reservation|booking) (?:in|under) the name(?: of)? {N}", "ich habe eine reservierung (?:auf|unter) (?:den|dem) namen {N}", "j['’]ai une réservation au nom de {N}"],
    ["¿De qué andén sale el tren {P}?", "(?:van|vanaf) welk (?:perron|spoor) vertrekt de trein naar {P}", "(?:from )?(?:which|what) platform does the train to {P} (?:leave|depart)(?: from)?", "(?:von|auf) welchem gleis fährt der zug nach {P}(?: ab)?", "de quel quai part le train (?:pour|à) {P}"],
    ["¿De qué andén sale el tren?", "(?:van|vanaf) welk (?:perron|spoor) vertrekt de trein", "(?:from )?(?:which|what) platform does the train (?:leave|depart)(?: from)?", "(?:von|auf) welchem gleis fährt der zug(?: ab)?", "de quel quai part le train"],
    ["¿Cuánto cuesta un billete {P}?", "(?:hoeveel|wat) kost een (?:kaartje|ticket) naar {P}", "how much is a ticket to {P}|how much does a ticket to {P} cost", "(?:wie viel|was) kostet (?:eine fahrkarte|ein ticket) nach {P}", "combien coûte un (?:billet|ticket) pour {P}"],
    ["¿Cuál es la contraseña del wifi?", "wat is het (?:wachtwoord van de wifi|wifi-?\\s?wachtwoord)", "what(?:['’]s| is) the (?:wi-?fi password|password for the wi-?fi)", "(?:was|wie) ist das (?:wlan-passwort|passwort für das wlan|wlan passwort)|wie lautet das (?:wlan-passwort|passwort für das wlan)", "quel est le (?:mot de passe|code) du wi-?fi"],
    ["¿Lleva {S}?", "zit (?:hier|er|hierin|daar) (?:ook )?{S}(?: in)?|bevat (?:dit|het) {S}", "does (?:this|it) (?:contain|have) {S}(?: in it)?|is there (?:any )?{S} in (?:this|it)", "ist (?:da|hier) {S} drin|enthält das {S}", "(?:est-ce qu['’]il )?y a(?:-t-il)? {S} (?:dedans|dans ce plat)|ça contient {S}"],
    ["Me han robado {B}.", "mijn {B} is gestolen|ze hebben mijn {B} gestolen|iemand heeft mijn {B} gestolen", "my {B} (?:has been|was|is) stolen|someone (?:stole|has stolen) my {B}", "{B} wurde gestohlen|(?:man|jemand) hat mir {B} gestohlen", "on m['’]a volé {B}"],
    ["He perdido {B}.", "ik ben mijn {B} (?:kwijt|verloren)|ik heb mijn {B} verloren", "i(?:['’]ve| have)? lost my {B}", "ich habe {B} verloren", "j['’]ai perdu {B}"],
    ["¿Puede llamar a un taxi?", "(?:kunt u|kan u|kun je)(?: voor mij)? een taxi (?:voor mij )?bellen", "(?:can|could) you call (?:me )?a taxi(?: for me)?", "können sie (?:mir )?ein taxi rufen", "(?:pouvez-vous|vous pouvez)(?: m['’])? ?appeler un taxi"],
    ["Busco un piso.", "ik zoek een (?:woning|huis|appartement|flat)", "i(?:['’]m| am) looking for (?:a (?:flat|house|home|place to live)|an apartment)", "ich suche eine wohnung", "je cherche un (?:appartement|logement)"],
    ["Quiero empadronarme.", "ik wil (?:me|mij) (?:graag )?inschrijven bij de gemeente", "i(?: want|['’]d like| would like) to register (?:at|with) the (?:town hall|city hall|municipality|city council)", "ich möchte mich (?:beim einwohnermeldeamt |bei der gemeinde )?anmelden", "je (?:veux|voudrais) m['’]inscrire à la mairie"],
    ["Quiero pedir una cita con el médico.", "ik wil (?:graag )?een afspraak(?: maken)? (?:met|bij) de (?:dokter|huisarts)(?: maken)?", "i(?: want|['’]d like| would like) to make an appointment with the doctor", "ich möchte einen termin (?:beim|mit dem) arzt(?: machen| vereinbaren)?", "je (?:veux|voudrais) prendre rendez-vous (?:avec|chez) le médecin"],
    ["Quiero pedir una cita.", "ik wil (?:graag )?een afspraak maken", "i(?: want|['’]d like| would like) to make an appointment", "ich möchte einen termin (?:machen|vereinbaren)", "je (?:veux|voudrais) prendre rendez-vous"],
    ["El aire acondicionado no funciona.", "de airco (?:is kapot|werkt niet|doet het niet)", "the (?:air conditioning|air con|ac) (?:is broken|does(?:n['’]t| not) work|is(?:n['’]t| not) working)", "die klimaanlage (?:ist kaputt|funktioniert nicht|geht nicht)", "la clim(?:atisation)? (?:est en panne|ne marche pas|ne fonctionne pas)"],
    ["Quiero hacer el check-out.", "ik wil (?:graag )?uitchecken", "i(?: want|['’]d like| would like) to check out", "ich möchte auschecken", "je (?:veux|voudrais) (?:faire le check-out|libérer la chambre)"],
    ["¿Tiene una talla más grande?", "(?:heeft u|hebt u|heb je) (?:dit|deze|die|het) (?:ook )?(?:in een grotere maat|een maat groter)", "do you have (?:this|it|these) in a (?:larger|bigger) size", "haben sie (?:das|dies|die) (?:auch )?(?:eine nummer größer|in größer|in einer größeren größe)", "(?:vous avez|avez-vous) (?:ça|ceci) en plus grand|(?:vous avez|avez-vous) la taille au-dessus"],
    ["¿Tiene una talla más pequeña?", "(?:heeft u|hebt u|heb je) (?:dit|deze|die|het) (?:ook )?(?:in een kleinere maat|een maat kleiner)", "do you have (?:this|it|these) in a smaller size", "haben sie (?:das|dies|die) (?:auch )?(?:eine nummer kleiner|in kleiner|in einer kleineren größe)", "(?:vous avez|avez-vous) (?:ça|ceci) en plus petit|(?:vous avez|avez-vous) la taille en dessous"],
    ["¿Puede escribirlo?", "(?:kunt u|kan u|kun je) (?:dat|het|dit) (?:even |voor mij )*opschrijven", "(?:can|could) you write (?:that|it) down(?: for me)?", "können sie (?:mir )?(?:das|es) (?:bitte )?aufschreiben", "(?:pouvez-vous|vous pouvez) (?:l['’]écrire|écrire ça|le noter)"],
    ["¿Dónde tengo que entregar este formulario?", "waar moet ik dit formulier inleveren", "where do i (?:have to |need to )?(?:hand in|submit) this form", "wo muss ich dieses formular abgeben", "où (?:dois-je|est-ce que je dois|je dois) (?:rendre|déposer) ce formulaire"],
    ["Necesito una cuenta bancaria.", "ik heb een bankrekening nodig", "i need a bank account", "ich brauche ein (?:bankkonto|konto)", "j['’]ai besoin d['’]un compte(?: bancaire| en banque)?"],
    ["¿Está libre este asiento?", "is deze (?:plaats|stoel|plek) (?:nog )?vrij", "is this seat free", "ist (?:dieser|der) platz (?:noch )?frei", "(?:est-ce que )?cette place est libre"],
    ["Vivo aquí desde hace {T}.", "ik woon (?:hier )?(?:nu )?(?:sinds|al) {T}(?: hier)?", "i(?:['’]ve| have) (?:lived|been living) here for {T}", "ich wohne (?:hier )?(?:schon )?seit {T}(?: hier)?", "j['’]habite ici depuis {T}"],
    ["Una mesa para {n} personas, por favor.", "(?:(?:ik wil|(?:wij|we) willen)(?: graag)? |graag |heeft u )?een tafel voor {n}(?: personen| mensen)?", "(?:i(?:['’]d| would) like |we(?:['’]d| would) like |can we have |do you have )?a table for {n}(?: people| persons)?", "(?:ich möchte |wir möchten |ich hätte gerne? |wir hätten gerne? |haben sie )?einen tisch für {n}(?: personen| leute)?", "(?:je voudrais |nous voudrions |on voudrait )?une table pour {n}(?: personnes)?"]];
  // Duur: [één, meer, nl, en, de, fr]
  var DUUR = [["una semana", "semanas", "week|weken", "week|weeks", "woche|wochen", "semaine|semaines"], ["un mes", "meses", "maand|maanden", "month|months", "monat|monaten", "mois"], ["un año", "años", "jaar", "year|years", "jahr|jahren", "an|ans"]];
  var EN = { nl: "en", en: "and", de: "und", fr: "et" };
  function telWoord(w, l) { w = String(w).toLowerCase(); if (l === "de" && /^eine[mr]$/.test(w)) return 1; for (var y = 1; y <= 10; y++) if (TEL[l][y].split("|").indexOf(w) >= 0) return y; return 0; }
  function duur(t, l) {
    var d = t.toLowerCase().split(" "), n = telWoord(d[0], l), x = null;
    for (var y = 0; y < DUUR.length; y++) if (DUUR[y][K[l] + 2].split("|").indexOf(d[1]) >= 0) x = DUUR[y];
    return n && x ? (n === 1 ? x[0] : TEL_ES[n] + " " + x[1]) : null;
  }
  var CACHE = {};
  function zoek(lijst, k, w) { w = w.toLowerCase().replace(/’/g, "'"); for (var i = 0; i < lijst.length; i++) if (new RegExp("^(?:" + lijst[i][k] + ")$").test(w)) return lijst[i]; return null; }
  function alt(lijst, k) { return lijst.map(function (x) { return x[k]; }).join("|").split("|").sort(function (a, b) { return b.length - a.length; }).join("|"); }
  function maak(l) {
    if (CACHE[l]) return CACHE[l];
    var i = K[l], tel = TEL[l].slice(1).join("|"), plaats = "[\\p{L}][\\p{L}'’.\\- ]{1,40}?";
    function rx(p) {
      var namen = [], s = p.replace(/\{(\w)\}/g, function (_, x) { namen.push(x);
        return x === "T" ? "((?:" + tel + "|einem|einer) \\p{L}+)" : x === "P" || x === "N" ? "(" + plaats + ")" : x === "n" ? "(" + TEL[l].slice(2).join("|") + ")" : "(" + alt(x === "S" ? STOF : BEZIT, i + 1) + ")"; });
      return { re: new RegExp("^(?:" + s + ")$", "iu"), namen: namen };
    }
    return CACHE[l] = { vast: VAST.map(function (v) { return { es: v[0], r: rx(v[i + 1]) }; }),
      vraag: new RegExp("^(?:(" + IK[l] + ")|(" + WIJ[l] + "))?\\s*(?:(" + tel + ")\\s+)?(" + alt(DING, i + 2) + ")(?:\\s+" + NAAR[l] + "(" + plaats + "))?" + NA[l] + "$", "iu") };
  }
  // Bestemming: een bekende plek (al centro) of een eigennaam met hoofdletter (a Madrid). Iets anders: liever geen vertaling.
  function doel(p, l) {
    var d = zoek(DOEL, K[l] + 1, p); if (d) return d[0];
    return /^\p{Lu}[\p{L}'’.\- ]*$/u.test(p) ? "a " + p : null;
  }
  function vertaal(tekst, l) {
    if (!(l in K)) return null;
    var t = String(tekst || "").trim().replace(/\s+/g, " ").replace(/[.!?¿¡]+$/, "").trim();
    var c = maak(l), i = K[l], bl = new RegExp("(?:^(?:" + BELEEFD[l] + ")[, ]+|[, ]+(?:" + BELEEFD[l] + ")$)", "iu"), beleefd = false;
    var kaal = t.replace(bl, function () { beleefd = true; return ""; }).trim();
    function af(es) { return beleefd && !/por favor/.test(es) ? es.replace(/([.?])$/, ", por favor$1") : es; }
    for (var k = 0; k < c.vast.length; k++) {
      var v = c.vast[k], m = v.r.re.exec(kaal); if (!m) continue;
      var w = {}, mis = false;
      v.r.namen.forEach(function (n, q) { if (m[q + 1] !== undefined) w[n] = m[q + 1]; });
      var es = v.es.replace(/\{(\w)\}/g, function (_, x) {
        var r = null, y;
        if (x === "P") r = doel(w.P || "", l);
        else if (x === "T") r = w.T ? duur(w.T, l) : null;
        else if (x === "N") r = w.N ? w.N.trim() : null;
        else if (x === "n") { for (y = 2; y <= 10; y++) if (TEL[l][y].split("|").indexOf(String(w.n).toLowerCase()) >= 0) r = TEL_ES[y]; }
        else { y = zoek(x === "S" ? STOF : BEZIT, i + 1, w[x] || ""); r = y ? y[0] : null; }
        if (!r) mis = true; return r || "";
      });
      return mis ? null : af(es);
    }
    // Bestelling: ik/wij + aantal + ding (+ bestemming), en eventueel "en" + nog een ding ("twee koffie en een thee")
    function stuk(z) {
      var g = c.vraag.exec(z); if (!g) return null;
      var aantal = g[3] ? telWoord(g[3], l) : 1, dw = g[4].toLowerCase().replace(/’/g, "'"), ding = null;
      for (var y = 0; y < DING.length && !ding; y++) if (DING[y][i + 2].split("|").indexOf(dw) >= 0) ding = DING[y];
      if (!ding || !aantal) return null;
      var wat = aantal === 1 ? ding[0] : TEL_ES[aantal] + " " + ding[1];
      if (g[5]) { var d = doel(g[5].trim(), l); if (!d || !/billete/.test(wat)) return null; wat += " " + d; }
      return { ik: !!g[1], wij: !!g[2], tel: g[3] ? aantal : 0, naar: !!g[5], wat: wat };
    }
    var a = stuk(kaal), b = null;
    if (!a) {
      var h = new RegExp("^(.+?) " + EN[l] + " (.+)$", "iu").exec(kaal); if (!h) return null;
      a = stuk(h[1]); b = stuk(h[2]); if (!a || !b || b.ik || b.wij || !b.tel) return null;
    }
    if (!a.ik && !a.wij && !(a.tel && (beleefd || a.naar || a.tel > 1 || b))) return null;   // een los woord is geen bestelling
    var wat = a.wat + (b ? " y " + b.wat : "");
    if (!a.ik && !a.wij) return wat.charAt(0).toUpperCase() + wat.slice(1) + ", por favor.";
    return (a.wij ? "Queremos " : "Quiero ") + wat + ", por favor.";
  }
  root.REISZIN = { vertaal: vertaal };
})(typeof window !== "undefined" ? window : globalThis);
