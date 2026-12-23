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
    ["una taza de té con limón", "tazas de té con limón", "thee met citroen|kop thee met citroen|kopje thee met citroen", "tea with lemon|cup of tea with lemon", "tee mit zitrone|tasse tee mit zitrone", "thé au citron"],
    ["un vaso de leche", "vasos de leche", "glas melk|glazen melk", "glass of milk|glasses of milk", "glas milch|gläser milch", "verre de lait|verres de lait"],
    ["un zumo de naranja", "zumos de naranja", "sinaasappelsap|jus d'orange", "orange juice|orange juices", "orangensaft|orangensäfte", "jus d'orange"],
    ["un trozo de tarta", "trozos de tarta", "stuk taart|stukje taart|stukken taart", "piece of cake|pieces of cake", "stück kuchen|stücke kuchen|stück torte", "part de gâteau|parts de gâteau"],
    ["un tenedor", "tenedores", "vork|vorken", "fork|forks", "gabel|gabeln", "fourchette|fourchettes"], ["un cuchillo", "cuchillos", "mes|messen", "knife|knives", "messer", "couteau|couteaux"], ["una cuchara", "cucharas", "lepel|lepels", "spoon|spoons", "löffel", "cuillère|cuillères"],
    ["una servilleta", "servilletas", "servet|servetten|servetje", "napkin|napkins", "serviette|servietten", "serviette|serviettes"], ["un plato", "platos", "bord|borden|bordje", "plate|plates", "teller", "assiette|assiettes"], ["un vaso", "vasos", "glas|glazen", "glass|glasses", "glas|gläser", "verre|verres"],
    ["una toalla", "toallas", "handdoek|handdoeken", "towel|towels", "handtuch|handtücher", "serviette de bain|serviettes de bain"], ["una manta", "mantas", "deken|dekens", "blanket|blankets", "decke|decken", "couverture|couvertures"], ["una almohada", "almohadas", "kussen|kussens", "pillow|pillows", "kissen", "oreiller|oreillers"],
    ["una llave", "llaves", "sleutel|sleutels", "key|keys", "schlüssel", "clé|clés"], ["un sello", "sellos", "postzegel|postzegels", "stamp|stamps", "briefmarke|briefmarken", "timbre|timbres"], ["una tirita", "tiritas", "pleister|pleisters", "plaster|plasters|band-aid|band-aids", "pflaster", "pansement|pansements"],
    ["un mapa de la ciudad", "mapas de la ciudad", "plattegrond|stadsplattegrond|kaart van de stad", "map of the city|city map", "stadtplan", "plan de la ville"], ["un cargador", "cargadores", "oplader|opladers", "charger|chargers", "ladegerät|ladegeräte", "chargeur|chargeurs"],
    ["una bolsa", "bolsas", "tasje|tasjes|plastic tas", "bag|bags|carrier bag", "tüte|tüten", "sac|sacs"]];
  var STOF = [["leche", "melk", "milk", "milch", "du lait"], ["frutos secos", "noten", "nuts", "nüsse", "des fruits à coque|des noix"], ["cacahuetes", "pinda|pinda's", "peanuts", "erdnüsse", "des cacahuètes|des arachides"],
    ["gluten", "gluten", "gluten", "gluten", "du gluten"], ["huevo", "ei|eieren", "egg|eggs", "ei|eier", "des œufs|des oeufs|de l'œuf"], ["carne", "vlees", "meat", "fleisch", "de la viande"], ["cerdo", "varkensvlees", "pork", "schweinefleisch", "du porc"],
    ["pescado", "vis", "fish", "fisch", "du poisson"], ["marisco", "schaaldieren|schelpdieren", "shellfish|seafood", "meeresfrüchte", "des fruits de mer"], ["soja", "soja", "soy|soya", "soja", "du soja"], ["azúcar", "suiker", "sugar", "zucker", "du sucre"], ["alcohol", "alcohol", "alcohol", "alkohol", "de l'alcool"]];
  var BEZIT = [["el bolso", "tas|handtas", "bag|handbag", "meine tasche|meine handtasche", "mon sac"], ["la mochila", "rugzak", "backpack|rucksack", "mein rucksack|meinen rucksack", "mon sac à dos"], ["el móvil", "telefoon|mobiel", "phone|mobile|cell phone", "mein handy|mein telefon", "mon téléphone|mon portable"],
    ["la cartera", "portemonnee|portefeuille", "wallet|purse", "mein portemonnaie|mein geldbeutel|meinen geldbeutel|meine geldbörse", "mon portefeuille|mon porte-monnaie"], ["el pasaporte", "paspoort", "passport", "mein pass|mein reisepass|meinen pass|meinen reisepass", "mon passeport"],
    ["la maleta", "koffer", "suitcase", "mein koffer|meinen koffer", "ma valise"], ["la bici", "fiets", "bike|bicycle", "mein fahrrad", "mon vélo"], ["el dinero", "geld", "money", "mein geld", "mon argent"], ["el coche", "auto", "car", "mein auto", "ma voiture"]];
  var DOEL = [["al centro", "het centrum", "the (?:city )?(?:center|centre)", "ins zentrum|zum zentrum|in die innenstadt", "le centre(?:-ville)?"], ["al aeropuerto", "het vliegveld|de luchthaven", "the airport", "zum flughafen", "l'aéroport"],
    ["a la playa", "het strand", "the beach", "zum strand|an den strand", "la plage"], ["a la estación", "het station", "the (?:train )?station", "zum bahnhof", "la gare"], ["a los Países Bajos", "nederland", "(?:the )?netherlands|holland", "(?:in )?(?:die |den )?niederlanden?|holland", "les pays-bas|pays-bas"], ["a Bélgica", "belgië", "belgium", "belgien", "la belgique|belgique"], ["a Alemania", "duitsland", "germany", "deutschland", "l'allemagne|allemagne"],
    ["a Francia", "frankrijk", "france", "frankreich", "la france|france"], ["a Inglaterra", "engeland", "england", "england", "l'angleterre|angleterre"], ["a España", "spanje", "spain", "spanien", "l'espagne|espagne"], ["a Italia", "italië", "italy", "italien", "l'italie|italie"],
    ["a la comisaría", "het politiebureau", "the police station", "zur polizeiwache|zur polizei", "le commissariat"], ["al hospital", "het ziekenhuis", "the hospital", "zum krankenhaus|ins krankenhaus", "l'hôpital"], ["al ayuntamiento", "het gemeentehuis|het stadhuis", "the town hall|the city hall", "zum rathaus", "la mairie"],
    ["al hotel", "het hotel", "the hotel", "zum hotel|ins hotel", "l'hôtel"],
    // landen (herkomst en bestemming)
    ["a Siria", "syrië", "syria", "(?:der |die |den |dem )?syrien", "(?:la |le |les |l')?syrie"],
    ["a Marruecos", "marokko", "morocco", "(?:der |die |den |dem )?marokko", "(?:la |le |les |l')?maroc"],
    ["a Turquía", "turkije", "turkey", "(?:der |die |den |dem )?türkei", "(?:la |le |les |l')?turquie"],
    ["a Polonia", "polen", "poland", "(?:der |die |den |dem )?polen", "(?:la |le |les |l')?pologne"],
    ["a Ucrania", "oekraïne", "ukraine", "(?:der |die |den |dem )?ukraine", "(?:la |le |les |l')?ukraine"],
    ["a Rusia", "rusland", "russia", "(?:der |die |den |dem )?russland", "(?:la |le |les |l')?russie"],
    ["a Portugal", "portugal", "portugal", "(?:der |die |den |dem )?portugal", "(?:la |le |les |l')?portugal"],
    ["a Rumanía", "roemenië", "romania", "(?:der |die |den |dem )?rumänien", "(?:la |le |les |l')?roumanie"],
    ["a Bulgaria", "bulgarije", "bulgaria", "(?:der |die |den |dem )?bulgarien", "(?:la |le |les |l')?bulgarie"],
    ["a Hungría", "hongarije", "hungary", "(?:der |die |den |dem )?ungarn", "(?:la |le |les |l')?hongrie"],
    ["a Grecia", "griekenland", "greece", "(?:der |die |den |dem )?griechenland", "(?:la |le |les |l')?grèce"],
    ["a Austria", "oostenrijk", "austria", "(?:der |die |den |dem )?österreich", "(?:la |le |les |l')?autriche"],
    ["a Suiza", "zwitserland", "switzerland", "(?:der |die |den |dem )?schweiz", "(?:la |le |les |l')?suisse"],
    ["a Irlanda", "ierland", "ireland", "(?:der |die |den |dem )?irland", "(?:la |le |les |l')?irlande"],
    ["a Escocia", "schotland", "scotland", "(?:der |die |den |dem )?schottland", "(?:la |le |les |l')?écosse"],
    ["a Suecia", "zweden", "sweden", "(?:der |die |den |dem )?schweden", "(?:la |le |les |l')?suède"],
    ["a Noruega", "noorwegen", "norway", "(?:der |die |den |dem )?norwegen", "(?:la |le |les |l')?norvège"],
    ["a Dinamarca", "denemarken", "denmark", "(?:der |die |den |dem )?dänemark", "(?:la |le |les |l')?danemark"],
    ["a Finlandia", "finland", "finland", "(?:der |die |den |dem )?finnland", "(?:la |le |les |l')?finlande"],
    ["a Afganistán", "afghanistan", "afghanistan", "(?:der |die |den |dem )?afghanistan", "(?:la |le |les |l')?afghanistan"],
    ["a Irán", "iran", "iran", "(?:der |die |den |dem )?iran", "(?:la |le |les |l')?iran"],
    ["a Irak", "irak", "iraq", "(?:der |die |den |dem )?irak", "(?:la |le |les |l')?irak"],
    ["a Eritrea", "eritrea", "eritrea", "(?:der |die |den |dem )?eritrea", "(?:la |le |les |l')?érythrée"],
    ["a Etiopía", "ethiopië", "ethiopia", "(?:der |die |den |dem )?äthiopien", "(?:la |le |les |l')?éthiopie"],
    ["a Somalia", "somalië", "somalia", "(?:der |die |den |dem )?somalia", "(?:la |le |les |l')?somalie"],
    ["a Egipto", "egypte", "egypt", "(?:der |die |den |dem )?ägypten|ägypten", "(?:la |le |les |l')?égypte"],
    ["a Argelia", "algerije", "algeria", "(?:der |die |den |dem )?algerien", "(?:la |le |les |l')?algérie"],
    ["a Túnez", "tunesië", "tunisia", "(?:der |die |den |dem )?tunesien", "(?:la |le |les |l')?tunisie"],
    ["a Nigeria", "nigeria", "nigeria", "(?:der |die |den |dem )?nigeria", "(?:la |le |les |l')?nigeria"],
    ["a Ghana", "ghana", "ghana", "(?:der |die |den |dem )?ghana", "(?:la |le |les |l')?ghana"],
    ["a Sudáfrica", "zuid-afrika", "south africa", "(?:der |die |den |dem )?südafrika", "(?:la |le |les |l')?afrique du sud"],
    ["a Estados Unidos", "(?:de )?(?:verenigde staten|vs|usa)|amerika", "(?:the )?(?:united states|usa|us|states)|america", "(?:die |den )?(?:usa|vereinigten staaten)|amerika", "(?:la |le |les |l')?états-unis"],
    ["a Canadá", "canada", "canada", "(?:der |die |den |dem )?kanada", "(?:la |le |les |l')?canada"],
    ["a México", "mexico", "mexico", "(?:der |die |den |dem )?mexiko|mexico", "(?:la |le |les |l')?mexique"],
    ["a Colombia", "colombia", "colombia", "(?:der |die |den |dem )?kolumbien", "(?:la |le |les |l')?colombie"],
    ["a Venezuela", "venezuela", "venezuela", "(?:der |die |den |dem )?venezuela", "(?:la |le |les |l')?venezuela"],
    ["a Argentina", "argentinië", "argentina", "(?:der |die |den |dem )?argentinien", "(?:la |le |les |l')?argentine"],
    ["a Brasil", "brazilië", "brazil", "(?:der |die |den |dem )?brasilien", "(?:la |le |les |l')?brésil"],
    ["a Perú", "peru", "peru", "(?:der |die |den |dem )?peru", "(?:la |le |les |l')?pérou"],
    ["a Chile", "chili", "chile", "(?:der |die |den |dem )?chile", "(?:la |le |les |l')?chili"],
    ["a Surinam", "suriname", "suriname", "(?:der |die |den |dem )?suriname", "(?:la |le |les |l')?suriname"],
    ["a China", "china", "china", "(?:der |die |den |dem )?china", "(?:la |le |les |l')?chine"],
    ["a Japón", "japan", "japan", "(?:der |die |den |dem )?japan", "(?:la |le |les |l')?japon"],
    ["a India", "india", "india", "(?:der |die |den |dem )?indien", "(?:la |le |les |l')?inde"],
    ["a Pakistán", "pakistan", "pakistan", "(?:der |die |den |dem )?pakistan", "(?:la |le |les |l')?pakistan"],
    ["a Indonesia", "indonesië", "indonesia", "(?:der |die |den |dem )?indonesien", "(?:la |le |les |l')?indonésie"],
    ["a Filipinas", "(?:de )?filipijnen", "(?:the )?philippines", "(?:der |die |den |dem )?philippinen", "(?:la |le |les |l')?philippines"],
    ["a Vietnam", "vietnam", "vietnam", "(?:der |die |den |dem )?vietnam", "(?:la |le |les |l')?viêt nam"],
    ["a Tailandia", "thailand", "thailand", "(?:der |die |den |dem )?thailand", "(?:la |le |les |l')?thaïlande"],
    ["a Australia", "australië", "australia", "(?:der |die |den |dem )?australien", "(?:la |le |les |l')?australie"],
    ["a Israel", "israël", "israel", "(?:der |die |den |dem )?israel", "(?:la |le |les |l')?israël"],
    ["a Palestina", "palestina", "palestine", "(?:der |die |den |dem )?palästina", "(?:la |le |les |l')?palestine"],
    ["a Líbano", "libanon", "lebanon", "(?:der |die |den |dem )?libanon", "(?:la |le |les |l')?liban"],
    ["a Croacia", "kroatië", "croatia", "(?:der |die |den |dem )?kroatien", "(?:la |le |les |l')?croatie"],
    ["a Serbia", "servië", "serbia", "(?:der |die |den |dem )?serbien", "(?:la |le |les |l')?serbie"],
    ["a Albania", "albanië", "albania", "(?:der |die |den |dem )?albanien", "(?:la |le |les |l')?albanie"]];
  // Dingen die stuk, vies of inbegrepen kunnen zijn (met lidwoord; v = vrouwelijk)
  var APP = [["la ducha", "de douche", "the shower", "die dusche", "la douche", 1], ["la calefacción", "de verwarming", "the heating", "die heizung", "le chauffage", 1], ["la televisión", "de televisie|de tv", "the tv|the television", "der fernseher", "la télé|la télévision", 1], ["la lavadora", "de wasmachine", "the washing machine", "die waschmaschine", "la machine à laver|le lave-linge", 1],
    ["el aire acondicionado", "de airco|de airconditioning", "the air conditioning|the ac|the air con", "die klimaanlage", "la clim|la climatisation", 0], ["el wifi", "de wifi|het internet", "the wifi|the wi-fi|the internet", "das wlan|das internet", "le wifi|internet", 0], ["la luz", "het licht|de lamp", "the light|the lamp", "das licht|die lampe", "la lumière|la lampe", 1], ["el ascensor", "de lift", "the lift|the elevator", "der aufzug", "l'ascenseur", 0],
    ["el baño", "het toilet|de wc|de badkamer", "the toilet|the bathroom", "die toilette|das bad|das wc", "les toilettes|la salle de bains", 0], ["la llave", "de sleutel", "the key", "der schlüssel", "la clé", 1], ["la nevera", "de koelkast", "the fridge", "der kühlschrank", "le frigo", 1], ["la puerta", "de deur", "the door", "die tür", "la porte", 1], ["el coche", "de auto|mijn auto", "the car|my car", "das auto|mein auto", "la voiture|ma voiture", 0],
    ["el cajero", "de geldautomaat|de pinautomaat", "the atm|the cash machine", "der geldautomat", "le distributeur", 0]];
  var SPUL = [["la cama", "het bed", "the bed", "das bett", "le lit", 1], ["la habitación", "de kamer", "the room", "das zimmer", "la chambre", 1], ["el baño", "de badkamer|het toilet", "the bathroom|the toilet", "das bad|die toilette", "la salle de bains", 0], ["la toalla", "de handdoek", "the towel", "das handtuch", "la serviette", 1], ["el vaso", "het glas", "the glass", "das glas", "le verre", 0], ["el plato", "het bord", "the plate", "der teller", "l'assiette", 0],
    ["la mesa", "de tafel", "the table", "der tisch", "la table", 1], ["la sopa", "de soep", "the soup", "die suppe", "la soupe", 1], ["la comida", "het eten", "the food", "das essen", "le repas|la nourriture", 1], ["el café", "de koffie", "the coffee", "der kaffee", "le café", 0], ["la carne", "het vlees", "the meat", "das fleisch", "la viande", 1], ["el agua", "het water", "the water", "das wasser", "l'eau", 1]];
  var INB = [["el desayuno", "het ontbijt", "breakfast|the breakfast", "das frühstück", "le petit déjeuner|le petit-déjeuner", 0], ["la propina", "de fooi", "the tip|service", "das trinkgeld", "le pourboire|le service", 1], ["el wifi", "de wifi", "wifi|the wifi|the wi-fi", "das wlan", "le wifi", 0], ["el IVA", "de btw", "vat|the vat|tax", "die mehrwertsteuer", "la tva", 0], ["la cena", "het avondeten|het diner", "dinner|the dinner", "das abendessen", "le dîner", 1]];
  var FAM = [["mi hijo", "mijn zoon|mijn zoontje|mijn kind", "my son|my child", "mein sohn|meinen sohn|mein kind", "mon fils|mon enfant"], ["mi hija", "mijn dochter|mijn dochtertje", "my daughter", "meine tochter|meiner tochter", "ma fille"], ["mi marido", "mijn man", "my husband", "mein mann|meinen mann", "mon mari"], ["mi mujer", "mijn vrouw", "my wife", "meine frau|meiner frau", "ma femme"],
    ["mi madre", "mijn moeder", "my mother|my mum|my mom", "meine mutter|meiner mutter", "ma mère"], ["mi padre", "mijn vader", "my father|my dad", "mein vater|meinen vater", "mon père"], ["mi amigo", "mijn vriend", "my friend|my boyfriend", "mein freund|meinen freund", "mon ami|mon copain"], ["mi amiga", "mijn vriendin", "my girlfriend", "meine freundin|meiner freundin", "mon amie|ma copine"], ["mi hermano", "mijn broer", "my brother", "mein bruder|meinen bruder", "mon frère"], ["mi hermana", "mijn zus|mijn zusje", "my sister", "meine schwester|meiner schwester", "ma sœur|ma soeur"]];
  var BEEST = [["una avispa", "een wesp", "a wasp", "einer wespe", "une guêpe"], ["una abeja", "een bij", "a bee", "einer biene", "une abeille"], ["una medusa", "een kwal", "a jellyfish", "einer qualle", "une méduse"], ["un mosquito", "een mug", "a mosquito", "einer mücke", "un moustique"]];
  var BAAN = [["cocinero", "kok", "cook|chef", "koch", "cuisinier"], ["cocinera", "kokkin", "", "köchin", "cuisinière"], ["camarero", "ober|kelner", "waiter", "kellner", "serveur"], ["camarera", "serveerster", "waitress", "kellnerin", "serveuse"], ["limpiador", "schoonmaker", "cleaner", "reinigungskraft", "agent d'entretien"], ["conductor", "chauffeur", "driver", "fahrer", "chauffeur"], ["enfermero", "verpleger|verpleegkundige", "nurse", "krankenpfleger", "infirmier"], ["enfermera", "verpleegster", "", "krankenschwester", "infirmière"]];
  var KLEUR = [["negro", "zwart", "black", "schwarz", "noir"], ["blanco", "wit", "white", "weiß", "blanc"], ["azul", "blauw", "blue", "blau", "bleu"], ["rojo", "rood", "red", "rot", "rouge"], ["verde", "groen", "green", "grün", "vert"], ["marrón", "bruin", "brown", "braun", "marron"]];
  var LIJST = { D: DING, S: STOF, B: BEZIT, A: APP, V: SPUL, I: INB, F: FAM, W: BEEST, J: BAAN, C: KLEUR };
  var UUR = { nl: "elf|11,twaalf|12", en: "eleven|11,twelve|12", de: "elf|11,zwölf|12", fr: "onze|11,douze|12" }, UUR_ES = { 1: "a la una", 2: "a las dos", 3: "a las tres", 4: "a las cuatro", 5: "a las cinco", 6: "a las seis", 7: "a las siete", 8: "a las ocho", 9: "a las nueve", 10: "a las diez", 11: "a las once", 12: "a las doce" };
  var ZW = { nl: "veertig", en: "forty", de: "vierzig", fr: "quarante" };
  var K = { nl: 0, en: 1, de: 2, fr: 3 };
  var BELEEFD = { nl: "alstublieft|alsjeblieft|a\\.?u\\.?b\\.?|graag", en: "please", de: "bitte", fr: "s['’]il (?:vous|te) pla[iî]t|svp" };
  // Wil ik / willen wij, en wat er achter het ding mag staan
  var IK = { nl: "ik wil(?: graag)?|ik zou graag|ik neem|mag ik(?: van u)?|kan ik|graag", en: "i(?:['’]d| would) like|i want|i['’]ll have|can i have|could i have|may i have|can i get", de: "ich möchte(?: gerne?)?|ich hätte gerne?|ich nehme|kann ich", fr: "je voudrais|j['’]aimerais|je prends|je peux avoir|est-ce que je peux avoir|puis-je avoir" };
  var WIJ = { nl: "(?:wij|we) willen(?: graag)?|(?:wij|we) nemen|mogen (?:wij|we)", en: "we(?:['’]d| would) like|we want|we['’]ll have|can we have", de: "wir möchten(?: gerne?)?|wir hätten gerne?|wir nehmen", fr: "nous voudrions|on voudrait|nous aimerions|on prend" };
  var NA = { nl: "(?: willen)?(?: hebben| bestellen| kopen| reserveren| boeken)?", en: "", de: "(?: haben| bestellen| kaufen| reservieren| buchen)?", fr: "" };
  var NAAR = { nl: "naar ", en: "to ", de: "(?:nach |(?=ins |zum |in |an ))", fr: "(?:pour |à |vers )" };
  // Vaste zinnen: [Spaans, nl, en, de, fr]; {P} plaats, {N} naam, {S} stof, {B} bezit, {n} aantal
  var VAST = [
    ["No puedo respirar.", "ik (?:krijg|heb) geen (?:lucht|adem)|ik kan niet ademen|ik stik", "i (?:can['’]?t|cannot) breathe", "ich (?:bekomme|kriege) keine luft|ich kann nicht atmen", "je n['’]arrive pas à respirer|je ne peux pas respirer|j['’]étouffe"],
    ["¿Dónde tengo que firmar?", "waar (?:moet|kan) ik (?:onder)?tekenen", "where (?:do i|should i|must i) sign|where do i have to sign", "wo (?:muss|soll) ich unterschreiben", "où (?:dois-je|est-ce que je dois|je dois) signer"],
    ["¿Cuándo me dan el resultado?", "wanneer krijg ik de (?:uitslag|uitslagen|resultaten)", "when (?:do|will) i get (?:the|my) results?", "wann bekomme ich (?:das ergebnis|die ergebnisse|den befund)", "quand (?:est-ce que j['’]aurai|aurai-je|j['’]aurai) les résultats"],
    ["¿Tengo que venir en ayunas?", "moet ik nuchter (?:zijn|komen)(?: voor (?:het|de) (?:onderzoek|bloedonderzoek|operatie|behandeling))?", "do i (?:have|need) to fast(?: before the (?:test|exam|operation))?", "muss ich nüchtern (?:sein|kommen)(?: für die untersuchung)?", "(?:dois-je|est-ce que je dois) (?:être|venir) à jeun"],
    ["Se me ha pinchado una rueda.", "(?:ik heb|we hebben) een lekke band|mijn band is lek", "i have a (?:flat|punctured) tyre|i have a flat tire|i (?:have|['’]ve got) a puncture", "ich habe (?:einen platten|eine reifenpanne)", "j['’]ai (?:un pneu crevé|crevé)"],
    ["Casi no me queda gasolina.", "(?:de|mijn) benzine is bijna op|ik heb bijna geen benzine meer", "i['’]?m almost out of (?:petrol|gas)|i am almost out of (?:petrol|gas)", "ich habe fast kein benzin mehr|das benzin ist fast alle", "je n['’]ai presque plus d['’]essence"],
    ["El lavabo está atascado.", "de (?:wasbak|gootsteen|wastafel) is verstopt", "the sink is (?:blocked|clogged)", "das waschbecken ist verstopft", "(?:le lavabo|l['’]évier) est bouché"],
    ["El váter está atascado.", "(?:de wc|het toilet|de toilet) is verstopt", "the toilet is (?:blocked|clogged)", "(?:die toilette|das klo) ist verstopft", "les toilettes sont bouchées"],
    ["Mi pasaporte ha caducado.", "mijn (?:pas|paspoort) is verlopen", "my passport has expired|my passport is expired", "mein (?:pass|reisepass) ist abgelaufen", "mon passeport est périmé"],
    ["¿Alguien puede traducirme esto?", "kan iemand dit (?:voor mij |voor me )?vertalen(?: voor mij)?", "can (?:someone|somebody|anyone) translate this(?: for me)?", "kann (?:jemand|mir jemand) (?:mir )?das (?:für mich )?übersetzen", "quelqu['’]un peut(?:-il)? me traduire (?:ça|ceci)"],
    ["Perdona, no te he entendido.", "(?:sorry,? )?ik heb je niet (?:verstaan|begrepen)", "(?:sorry,? )?i didn['’]?t (?:understand|catch|hear) (?:you|that)", "(?:entschuldigung,? )?ich habe dich nicht verstanden", "(?:pardon,? |désolée?,? )?je ne t['’]ai pas compris"],
    ["Perdone, no le he entendido.", "(?:sorry,? )?ik heb u niet (?:verstaan|begrepen)", "(?!)", "(?:entschuldigung,? )?ich habe sie nicht verstanden", "(?:pardon,? |désolée?,? )?je ne vous ai pas comprise?"],
    ["¿Vienes mañana a comer a casa?", "kom je morgen bij ons eten", "are you coming to (?:our place|us) for dinner tomorrow", "kommst du morgen zu uns zum essen", "tu viens manger (?:chez nous demain|demain chez nous)"],
    ["¿Es alta la fianza?", "is de borg hoog", "is the deposit high", "ist die kaution hoch", "(?:est-ce que )?la caution est(?:-elle)? élevée"],
    ["¿Puedo pagar con tarjeta?", "kan ik (?:hier )?(?:pinnen|met (?:de |een )?(?:kaart|pas|pinpas|creditcard|pin) betalen|betalen met (?:de )?(?:kaart|pas|creditcard))", "can i pay (?:here )?(?:by|with(?: a)?) (?:credit )?card", "kann ich (?:hier )?mit (?:der )?(?:karte|kreditkarte) (?:be)?zahlen", "(?:est-ce que )?je peux payer par carte|puis-je payer par carte|on peut payer par carte"],
    ["¿Dónde puedo sacar dinero?", "waar kan ik (?:hier )?(?:geld )?(?:pinnen|opnemen)", "where can i (?:withdraw|get)(?: some)? (?:money|cash)", "wo kann ich (?:hier )?geld abheben", "où (?:est-ce que )?je peux retirer de l['’]argent|où puis-je retirer de l['’]argent"],
    ["¿Dónde hay un cajero automático?", "waar is (?:hier )?(?:een|de|de dichtstbijzijnde) (?:geldautomaat|pinautomaat)", "where is (?:an|the|the nearest) atm|where['’]s (?:an|the|the nearest) atm", "wo (?:ist|gibt es) (?:hier )?(?:ein|einen|der nächste) geldautomat(?:en)?", "où (?:est|y a-t-il) (?:un|le) distributeur(?: le plus proche)?"],
    ["¿Tiene una habitación libre para esta noche?", "(?:heeft u|hebt u|heb je) (?:nog )?een kamer (?:vrij )?(?:voor )?(?:vannacht|vanavond|vandaag)(?: vrij)?", "do you have a (?:free |vacant )?room (?:available |free )?(?:for )?tonight", "haben sie (?:noch )?ein (?:freies )?zimmer (?:frei )?für (?:heute nacht|heute)(?: frei)?", "(?:est-ce que )?(?:vous avez|avez-vous) une chambre (?:libre )?pour (?:cette nuit|ce soir)"],
    ["¿Tiene una habitación libre?", "(?:heeft u|hebt u|heb je) (?:nog )?een kamer vrij", "do you have a (?:free|vacant) room|do you have a room (?:available|free)|do you have any rooms", "haben sie (?:noch )?ein zimmer frei|haben sie (?:noch )?ein freies zimmer", "(?:est-ce que )?(?:vous avez|avez-vous) une chambre(?: libre)?"],
    ["He reservado una habitación a nombre de {N}.", "ik heb een kamer gereserveerd (?:op (?:de )?naam(?: van)?|onder de naam) {N}", "i(?:['’]ve| have)? (?:booked|reserved) a room (?:in|under) the name(?: of)? {N}", "ich habe ein zimmer (?:auf|unter) (?:den|dem) namen {N} (?:reserviert|gebucht)", "j['’]ai réservé une chambre au nom de {N}"],
    ["Tengo una reserva a nombre de {N}.", "ik heb een reservering (?:op (?:de )?naam(?: van)?|onder de naam) {N}", "i have a (?:reservation|booking) (?:in|under) the name(?: of)? {N}", "ich habe eine reservierung (?:auf|unter) (?:den|dem) namen {N}", "j['’]ai une réservation au nom de {N}"],
    ["¿De qué andén sale el tren {P}?", "(?:van|vanaf) welk (?:perron|spoor) vertrekt de trein naar {P}", "(?:from )?(?:which|what) platform does the train to {P} (?:leave|depart)(?: from)?", "(?:von|auf) welchem gleis fährt der zug (?:nach|(?:in|auf)(?= (?:die|den) )) {P}(?: ab)?", "de quel quai part le train (?:pour|à) {P}"],
    ["¿De qué andén sale el tren?", "(?:van|vanaf) welk (?:perron|spoor) vertrekt de trein", "(?:from )?(?:which|what) platform does the train (?:leave|depart)(?: from)?", "(?:von|auf) welchem gleis fährt der zug(?: ab)?", "de quel quai part le train"],
    ["¿Cuánto cuesta un billete {P}?", "(?:hoeveel|wat) kost een (?:kaartje|ticket) naar {P}", "how much is a ticket to {P}|how much does a ticket to {P} cost", "(?:wie viel|was) kostet (?:eine fahrkarte|ein ticket) (?:nach|(?:in|auf)(?= (?:die|den) )) {P}", "combien coûte un (?:billet|ticket) pour {P}"],
    ["¿Cuál es la contraseña del wifi?", "wat is het (?:wachtwoord van de wifi|wifi-?\\s?wachtwoord)", "what(?:['’]s| is) the (?:wi-?fi password|password for the wi-?fi)", "(?:was|wie) ist das (?:wlan-passwort|passwort für das wlan|wlan passwort)|wie lautet das (?:wlan-passwort|passwort für das wlan)", "quel est le (?:mot de passe|code) du wi-?fi"],
    ["¿Lleva {S}?", "zit (?:hier|er|hierin|daar) (?:ook )?{S}(?: in)?|bevat (?:dit|het) {S}", "does (?:this|it) (?:contain|have) {S}(?: in it)?|is there (?:any )?{S} in (?:this|it)", "ist (?:da|hier) {S} drin|enthält das {S}", "(?:est-ce qu['’]il )?y a(?:-t-il)? {S} (?:dedans|dans ce plat)|ça contient {S}"],
    ["Me han robado {B}.", "mijn {B} is gestolen|ze hebben mijn {B} gestolen|iemand heeft mijn {B} gestolen", "my {B} (?:has been|was|is) stolen|someone (?:stole|has stolen) my {B}", "{B} wurde gestohlen|(?:man|jemand) hat mir {B} gestohlen", "on m['’]a volé {B}"],
    ["He perdido {B}.", "ik ben mijn {B} (?:kwijt|verloren)|ik heb mijn {B} verloren", "i(?:['’]ve| have)? lost my {B}", "ich habe {B} verloren", "j['’]ai perdu {B}"],
    ["¿Puede llamar a un taxi?", "(?:kunt u|kan u|kun je)(?: voor mij)? een taxi (?:voor mij )?bellen", "(?:can|could) you call (?:me )?a taxi(?: for me)?", "können sie (?:mir )?ein taxi rufen", "(?:pouvez-vous|vous pouvez)(?: m['’])? ?appeler un taxi"],
    ["Busco un piso.", "ik zoek een (?:woning|huis|appartement|flat)", "i(?:['’]m| am) looking for (?:a (?:flat|house|home|place to live)|an apartment)", "ich suche eine wohnung", "je cherche un (?:appartement|logement)"],
    ["Quiero empadronarme.", "ik wil (?:me|mij) (?:graag )?inschrijven bij de gemeente", "i(?: want|['’]d like| would like) to register (?:at|with) the (?:town hall|city hall|municipality|city council)", "ich möchte mich (?:beim einwohnermeldeamt |bei der gemeinde )?anmelden", "je (?:veux|voudrais) m['’]inscrire à la mairie"],
    ["Quiero pedir una cita con el médico.", "ik wil (?:graag )?een afspraak(?: maken)? (?:met|bij) de (?:dokter|huisarts)(?: maken)?", "i(?: want|['’]d like| would like) to make an appointment with the doctor", "ich möchte einen termin (?:beim|mit dem) arzt(?: machen| vereinbaren)?", "je (?:veux|voudrais) prendre rendez-vous (?:avec|chez) le médecin"],
    ["Quiero pedir una cita.", "ik wil (?:graag )?een afspraak maken", "i(?: want|['’]d like| would like) to make an appointment", "ich möchte einen termin (?:machen|vereinbaren)", "je (?:veux|voudrais) prendre rendez-vous"],
    // --- thema's (22-12-2026): eten, slapen, onderweg, winkel, gezondheid, regelen, werk en wonen, mensen
    ["¿Me pone {O}, por favor?", "(?:mag ik|ik wil graag|kan ik|graag) nog een {O}(?: hebben| krijgen)?", "(?:can i have|could i have|i['’]d like) another {O}", "(?:kann ich|ich möchte|ich hätte gerne?) noch (?:ein|eine|einen) {O}(?: haben)?", "(?:je peux avoir|je voudrais|puis-je avoir) encore une? {O}"],
    ["¿Me da {O}, por favor?", "(?:mag ik|ik wil graag|kan ik) een extra {O}(?: hebben| krijgen)?", "(?:can i have|could i have|i['’]d like) an extra {O}", "(?:kann ich|ich möchte|ich hätte gerne?) (?:ein|eine|einen) (?:zusätzliches|zusätzliche|zusätzlichen|extra) {O}(?: haben)?", "(?:je peux avoir|je voudrais|puis-je avoir) une? {O} (?:en plus|supplémentaire)"],
    ["¿Tiene {D}?", "(?:heeft u|hebt u|heb je) (?:misschien )?een {D}(?: voor (?:mij|me))?", "do you have an? {D}(?: for me)?", "haben sie (?:vielleicht )?(?:ein|eine|einen) {D}(?: für mich)?", "(?:vous avez|avez-vous) une? {D}(?: pour moi)?"],
    ["No he pedido esto.", "(?:dit|dat) heb ik niet besteld|ik heb (?:dit|dat) niet besteld", "i did(?:n['’]t| not) order (?:this|that)", "das habe ich nicht bestellt|ich habe das nicht bestellt", "je n['’]ai pas commandé (?:ça|cela)"],
    ["Todavía no hemos pedido.", "(?:we|wij) hebben nog niet besteld", "we have(?:n['’]t| not) ordered yet", "wir haben noch nicht bestellt", "nous n['’]avons pas encore commandé|on n['’]a pas encore commandé"],
    ["¿Podemos sentarnos fuera?", "(?:kunnen|mogen) (?:we|wij) buiten zitten", "can we sit outside", "können wir draußen sitzen", "(?:on peut|pouvons-nous|nous pouvons) s['’]asseoir dehors"],
    ["¿Es picante este plato?", "is (?:dit|dit gerecht) (?:pittig|scherp|heet)", "is this(?: dish)? spicy", "ist (?:das|dieses gericht) scharf", "(?:est-ce que )?c['’]est épicé|est-ce que ce plat est épicé"],
    ["¿Está incluid@ {I}?", "is {I} (?:inbegrepen|erbij inbegrepen|inclusief)", "is {I} included", "ist {I} (?:inbegriffen|inklusive|dabei)", "(?:est-ce que )?{I} est (?:inclus|incluse|compris|comprise)"],
    ["{V} está frí@.", "{V} is koud", "{V} is cold", "{V} ist kalt", "{V} est froide?"],
    ["{V} está suci@.", "{V} is (?:vies|niet schoon|vuil)", "{V} is (?:dirty|not clean)", "{V} ist (?:schmutzig|nicht sauber)", "{V} (?:est sale|n['’]est pas propre)"],
    ["{A} no funciona.", "{A} (?:is (?:kapot|stuk|defect)|doet het niet|werkt niet|start niet)", "{A} (?:is (?:broken|not working|out of order)|does(?:n['’]t| not) work|is(?:n['’]t| not) working|won['’]t start)", "{A} (?:ist kaputt|funktioniert nicht|geht nicht|springt nicht an)", "{A} (?:est cassée?|est en panne|ne marche pas|ne fonctionne pas|ne démarre pas)"],
    ["Quiero quedarme una noche más.", "ik wil (?:graag )?(?:nog )?een nacht (?:langer |extra )?blijven", "i(?: want|['’]d like| would like) to stay (?:one more|another) night", "ich möchte (?:noch )?eine nacht (?:länger|mehr )?bleiben|ich möchte noch eine nacht bleiben", "je (?:veux|voudrais) rester une nuit de plus"],
    ["Me he dejado la llave en la habitación.", "ik heb de sleutel in de kamer (?:laten liggen|vergeten)|de sleutel ligt nog in de kamer", "i(?:['’]ve| have)? left (?:the|my) key in the room", "ich habe den schlüssel im zimmer (?:vergessen|liegen lassen|gelassen)", "j['’]ai (?:oublié|laissé) la clé dans la chambre"],
    ["¿Puede despertarme mañana {H}?", "(?:kunt u|kan u|kun je) (?:mij|me) morgen om {H}(?: uur)? wekken", "(?:can|could) you wake me(?: up)? (?:tomorrow at {H}|at {H} tomorrow)(?: o['’]clock)?", "können sie mich morgen um {H}(?: uhr)? wecken", "(?:pouvez-vous|vous pouvez) me réveiller demain à {H}(?: heures?)?"],
    ["Hay demasiado ruido.", "er is (?:te )?veel lawaai|het is te (?:luid|lawaaiig)", "(?:there(?:['’]s| is) too much noise|it(?:['’]s| is) too (?:loud|noisy))", "es ist zu laut", "il y a trop de bruit"],
    ["¿Este es el tren {P}?", "is dit de trein naar {P}|gaat deze trein naar {P}", "is this the train to {P}|does this train go to {P}", "ist das der zug (?:nach|(?:in|auf)(?= (?:die|den) )) {P}|fährt dieser zug (?:nach|(?:in|auf)(?= (?:die|den) )) {P}", "(?:est-ce que )?c['’]est (?:bien )?le train pour {P}"],
    ["¿Este es el autobús {P}?", "is dit de bus naar {P}|gaat deze bus naar {P}", "is this the bus to {P}|does this bus go to {P}", "ist das der bus (?:nach|(?:in|auf)(?= (?:die|den) )) {P}|fährt dieser bus (?:nach|(?:in|auf)(?= (?:die|den) )) {P}", "(?:est-ce que )?c['’]est (?:bien )?le bus pour {P}"],
    ["¿Cuándo sale el próximo autobús?", "(?:wanneer|hoe laat) (?:komt|gaat|vertrekt) de volgende bus", "(?:when|what time) (?:is|does) the next bus(?: leave| come)?", "wann (?:kommt|fährt) der nächste bus", "(?:quand|à quelle heure) (?:passe|part|arrive) le prochain bus"],
    ["¿Cuándo sale el próximo tren {P}?", "(?:wanneer|hoe laat) (?:gaat|vertrekt) de volgende trein naar {P}", "(?:when|what time) (?:is|does) the next train to {P}(?: leave)?", "wann fährt der nächste zug (?:nach|(?:in|auf)(?= (?:die|den) )) {P}", "(?:quand|à quelle heure) part le prochain train pour {P}"],
    ["¿Tengo que hacer transbordo?", "moet ik overstappen", "do i (?:have|need) to change(?: trains| buses)?", "muss ich umsteigen", "(?:est-ce que )?je dois changer(?: de train| de bus)?"],
    ["¿Cuánto dura el viaje?", "hoe lang duurt de (?:rit|reis)|hoe lang is de rit", "how long (?:does the (?:journey|trip|ride) take|is the (?:journey|trip|ride))", "wie lange dauert die (?:fahrt|reise)", "combien de temps dure le (?:trajet|voyage)"],
    ["¿Dónde puedo recoger mi equipaje?", "waar kan ik mijn (?:bagage|koffers) (?:afhalen|ophalen)", "where can i (?:pick up|collect|get) my luggage", "wo kann ich mein gepäck abholen", "où (?:est-ce que je peux|puis-je) récupérer mes bagages"],
    ["¿Está lejos el centro?", "hoe ver is het (?:naar het centrum|centrum)|is het centrum ver(?: weg)?", "how far is (?:it to )?the (?:city )?(?:center|centre)|is the (?:city )?(?:center|centre) far", "wie weit ist es (?:ins|bis zum) zentrum|ist das zentrum weit", "(?:est-ce que )?le centre est loin"],
    ["¿Está lejos la playa?", "is het strand ver(?: weg)?|hoe ver is het (?:naar het )?strand", "is the beach far(?: away)?|how far is the beach", "ist der strand weit(?: weg)?|wie weit ist es zum strand", "(?:est-ce que )?la plage est loin"],
    ["¿Puede parar aquí?", "(?:kunt u|kan u|kun je) hier stoppen", "(?:can|could) you stop here", "können sie hier (?:an)?halten", "(?:pouvez-vous|vous pouvez) vous arrêter ici"],
    ["¿Puedo cambiar esto?", "kan ik dit (?:ruilen|omruilen)", "can i exchange this", "kann ich das umtauschen", "(?:est-ce que )?je peux échanger (?:ça|ceci)"],
    ["Quiero devolver esto.", "ik wil (?:dit|dit graag|graag dit) (?:terugbrengen|retourneren)", "i(?: want|['’]d like| would like) to return this", "ich möchte das zurückgeben", "je (?:veux|voudrais) (?:rendre|retourner) (?:ça|ceci)"],
    ["¿Tiene esto en {C}?", "(?:heeft u|hebt u|heb je) (?:dit|deze|die)(?: schoenen| broek| trui| jas| tas)?(?: ook)? in het {C}", "do you have (?:this|these)(?: shoes| trousers| bag)? in {C}", "haben sie (?:das|die|diese)(?: schuhe| hose| tasche)?(?: auch)? in {C}", "(?:vous avez|avez-vous) (?:ça|ceci|ces chaussures) en {C}"],
    ["Busco unos zapatos del número {Z}.", "ik zoek schoenen (?:in |van )?maat {Z}", "i(?:['’]m| am) looking for shoes (?:in )?size {Z}", "ich suche schuhe (?:in )?größe {Z}", "je cherche des chaussures (?:en )?(?:taille|pointure) {Z}"],
    ["Busco un pantalón de la talla {Z}.", "ik zoek een (?:lange )?broek (?:in |van )?maat {Z}", "i(?:['’]m| am) looking for (?:a pair of )?trousers (?:in )?size {Z}", "ich suche eine hose (?:in )?größe {Z}", "je cherche un pantalon (?:en )?taille {Z}"],
    ["{F} está mal, necesita un médico.", "{F} is ziek,? (?:en )?heeft een (?:dokter|arts) nodig", "{F} is ill,? (?:and )?needs a doctor", "{F} ist krank,? (?:und )?braucht einen arzt", "{F} est malade,? (?:et )?a besoin d['’]un médecin"],
    ["{F} está enferm@.", "{F} is ziek", "{F} is (?:ill|sick)", "{F} ist krank", "{F} est malade"],
    ["{F} se ha desmayado.", "{F} is flauwgevallen", "{F} (?:has )?fainted", "{F} ist (?:ohnmächtig geworden|in ohnmacht gefallen)", "{F} s['’]est évanouie?"],
    ["{F} tiene fiebre.", "{F} heeft koorts", "{F} has a fever", "{F} hat fieber", "{F} a de la fièvre"],
    ["He perdido a {F}.", "ik ben {F} kwijt|ik kan {F} niet vinden", "i(?:['’]ve| have)? lost {F}|i can(?:['’]t|not) find {F}", "ich (?:finde|kann) {F} nicht(?: finden)?", "j['’]ai perdu {F}|je ne trouve (?:pas|plus) {F}"],
    ["Tengo diabetes.", "ik (?:heb diabetes|heb suikerziekte|ben diabeet|ben diabetes ?patiënt|ben diabetespatiënt)", "i have diabetes|i(?:['’]m| am) (?:a )?diabetic", "ich habe diabetes|ich bin diabetiker(?:in)?", "j['’]ai du diabète|je suis diabétique"],
    ["Me ha picado {W}.", "ik ben (?:gestoken|gebeten) door {W}", "i(?:['’]ve| have)? (?:been|was|got) (?:stung|bitten) by {W}", "ich wurde von {W} gestochen", "j['’]ai été piquée? par {W}"],
    ["Tengo tos y fiebre.", "ik heb koorts en (?:ik )?hoest|ik (?:hoest|heb hoest) en (?:ik )?heb koorts", "i have a (?:fever and a cough|cough and a fever)", "ich habe (?:fieber und husten|husten und fieber)", "j['’]ai (?:de la fièvre et je tousse|de la toux et de la fièvre)"],
    ["Quiero poner una denuncia.", "ik wil (?:graag )?aangifte doen", "i(?: want|['’]d like| would like) to (?:report a crime|file a (?:police )?report)", "ich möchte (?:eine )?anzeige erstatten", "je (?:veux|voudrais) porter plainte"],
    ["Hay un incendio.", "er is brand|er is een brand", "there(?:['’]s| is) a fire", "es brennt", "il y a (?:un incendie|le feu)"],
    ["Quiero enviar un paquete {P}.", "ik wil (?:graag )?een (?:pakje|pakket) (?:versturen|sturen|opsturen) naar {P}|ik wil (?:graag )?een (?:pakje|pakket) naar {P} (?:versturen|sturen|opsturen)", "i(?: want|['’]d like| would like) to send a (?:package|parcel) to {P}", "ich möchte ein paket (?:nach |in )?{P} (?:schicken|senden)", "je (?:veux|voudrais) envoyer un colis (?:en |aux |au )?{P}"],
    ["Quiero abrir una cuenta bancaria.", "ik wil (?:graag )?een (?:bankrekening|rekening) openen", "i(?: want|['’]d like| would like) to open a(?: bank)? account", "ich möchte ein (?:bankkonto|konto) eröffnen", "je (?:veux|voudrais) ouvrir un compte(?: bancaire)?"],
    ["Necesito un permiso de residencia.", "ik heb een verblijfsvergunning nodig", "i need a residence permit", "ich brauche eine aufenthaltserlaubnis", "j['’]ai besoin d['’]un (?:titre|permis) de séjour"],
    ["¿Tengo que coger número?", "moet ik een nummer(?:tje)? (?:trekken|pakken)", "do i (?:have|need) to take a number", "muss ich eine nummer ziehen", "(?:est-ce que )?je dois prendre un (?:numéro|ticket)"],
    ["¿Me puede ayudar con este formulario?", "(?:kunt u|kan u|kun je) (?:mij|me) (?:helpen met dit formulier|met dit formulier helpen)", "(?:can|could) you help me with this form", "können sie mir (?:mit|bei) diesem formular helfen", "(?:pouvez-vous|vous pouvez) m['’]aider avec ce formulaire"],
    ["¿Cuál es el horario?", "wat zijn de openingstijden", "what are the opening (?:hours|times)", "was sind die öffnungszeiten|wie sind die öffnungszeiten", "quels sont les horaires(?: d['’]ouverture)?"],
    ["¿Me da su número de teléfono?", "mag ik uw telefoonnummer", "(?:can|may|could) i have your (?:phone|telephone) number", "kann ich ihre telefonnummer haben", "(?:je peux avoir|puis-je avoir) votre numéro de téléphone"],
    ["Le llamo mañana.", "ik bel u morgen(?: terug)?", "i(?:['’]ll| will) call you(?: back)? tomorrow", "ich rufe sie morgen (?:an|zurück)", "je vous (?:appelle|rappelle) demain"],
    ["Busco trabajo de {J}.", "ik (?:zoek|ben op zoek naar) (?:een baan|werk) als {J}", "i(?:['’]m| am) looking for (?:a job|work) as an? {J}", "ich suche (?:eine stelle|arbeit) als {J}", "je cherche (?:un travail|du travail|un emploi) comme {J}"],
    ["¿Cuántas horas a la semana son?", "hoeveel uur per week is (?:het|het werk|de baan)", "how many hours (?:a|per) week is (?:it|the job)", "wie viele stunden pro woche (?:sind es|ist die arbeit)", "c['’]est combien d['’]heures par semaine|combien d['’]heures par semaine"],
    ["¿Cuándo cobro?", "wanneer krijg ik (?:mijn (?:salaris|loon)|betaald|uitbetaald)", "when do i get (?:paid|my salary)", "wann (?:bekomme ich mein gehalt|werde ich bezahlt)", "quand (?:est-ce que je suis payée?|est-ce que je reçois mon salaire)"],
    ["¿Dónde puedo dar clases de español?", "waar kan ik (?:spaanse les(?:sen)?|een cursus spaans|spaans) (?:volgen|leren)", "where can i (?:take spanish (?:lessons|classes)|learn spanish)", "wo kann ich (?:spanischunterricht nehmen|einen spanischkurs machen|spanisch lernen)", "où (?:est-ce que je peux|puis-je) (?:prendre des cours d['’]espagnol|apprendre l['’]espagnol)"],
    ["¿Cuándo recogen la basura?", "wanneer wordt (?:het (?:vuilnis|afval)|de vuilnis) opgehaald", "when is the (?:rubbish|trash|garbage) collected", "wann wird der müll abgeholt", "quand (?:est-ce que les poubelles sont ramassées|passent les poubelles)"],
    ["Mi vecino hace mucho ruido.", "mijn buurman (?:maakt (?:heel )?veel lawaai|is te luid)", "my neighbou?r makes a lot of noise|my neighbou?r is (?:very|too) (?:loud|noisy)", "mein nachbar (?:macht viel lärm|ist (?:sehr|zu) laut)", "mon voisin fait beaucoup de bruit"],
    ["Acabo de mudarme aquí.", "ik (?:ben|woon) hier (?:net|pas) (?:komen wonen|verhuisd)|ik woon hier (?:net|pas)", "i(?:['’]ve| have)? just moved here", "ich bin (?:gerade|erst) hierher ?gezogen|ich bin neu hier", "je viens (?:juste )?d['’]emménager ici|je viens de m['’]installer ici"],
    ["Hoy es el cumpleaños de {F}.", "{F} is (?:vandaag jarig|jarig vandaag|jarig)", "(?:it(?:['’]s| is) )?{F}['’]s birthday(?: is)? today|today is {F}['’]s birthday", "{F} hat heute geburtstag", "c['’]est l['’]anniversaire de {F}(?: aujourd['’]hui)?"],
    ["{F} tiene {G} años.", "{F} is {G}(?: jaar(?: oud)?)?", "{F} is {G}(?: years old)?", "{F} ist {G}(?: jahre(?: alt)?)?", "{F} a {G} ans"],
    ["¿Tomamos algo mañana?", "zullen (?:we|wij) morgen (?:iets|wat|een drankje)(?: gaan)? (?:drinken|doen)", "shall we (?:have|go for|get) a drink tomorrow", "(?:wollen|sollen) wir morgen (?:etwas|was) trinken(?: gehen)?", "on (?:va boire|boit|prend) un verre demain"],
    ["¿Tomamos algo?", "zullen (?:we|wij) (?:iets|wat|een drankje)(?: gaan)? drinken", "shall we (?:have|go for|get) a drink", "(?:wollen|sollen) wir (?:etwas|was) trinken(?: gehen)?", "on (?:va boire|boit|prend) un verre"],
    ["Hasta la semana que viene.", "tot volgende week", "see you next week", "bis nächste woche", "à la semaine prochaine"],
    ["Quiero cortarme el pelo.", "ik wil (?:graag )?mijn haar laten knippen", "i(?: want|['’]d like| would like) (?:a haircut|to have my hair cut)", "ich möchte mir die haare schneiden lassen", "je (?:veux|voudrais) me faire couper les cheveux"],
    ["Soy {L}.", "(?:ik kom|ik ben) uit {L}", "i(?:['’]m| am| come) from {L}", "ich komme (?:aus|von) {L}", "je viens (?:de |des |du |d['’])?{L}"],
    ["Somos {L}.", "(?:wij|we) (?:komen|zijn) uit {L}", "we(?:['’]re| are| come) from {L}", "wir kommen (?:aus|von) {L}", "nous venons (?:de |des |du |d['’])?{L}"],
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
  function alt(lijst, k) { return lijst.map(function (x) { return x[k]; }).filter(Boolean).join("|").split("|").sort(function (a, b) { return b.length - a.length; }).join("|"); }
  function maak(l) {
    if (CACHE[l]) return CACHE[l];
    var i = K[l], tel = TEL[l].slice(1).join("|"), plaats = "[\\p{L}][\\p{L}'’.\\- ]{1,40}?";
    function rx(p) {
      if (!p) return null;
      var namen = [], s = p.replace(/\{(\w)\}/g, function (_, x) {
        namen.push(x);
        if (x === "T") return "((?:" + tel + "|einem|einer) \\p{L}+)";
        if (x === "P" || x === "N" || x === "L") return "(" + plaats + ")";
        if (x === "n") return "(" + TEL[l].slice(2).join("|") + ")";
        if (x === "H") return "(" + tel + "|" + UUR[l].replace(",", "|") + ")";
        if (x === "G") return "(\\d{1,3}|" + tel + "|" + UUR[l].replace(",", "|") + ")";
        if (x === "Z") return "(\\d{2}|" + ZW[l] + ")";
        return "(" + (x === "D" || x === "O" ? alt(DING, i + 2) : alt(LIJST[x], i + 1)) + ")";
      });
      return { re: new RegExp("^(?:" + s + ")$", "iu"), namen: namen };
    }
    return CACHE[l] = { vast: VAST.map(function (v) { return { es: v[0], r: rx(v[i + 1]) }; }).filter(function (v) { return v.r; }),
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
      var w = {}, mis = false, vr = null;
      v.r.namen.forEach(function (n, q) { if (m[q + 1] !== undefined) w[n] = m[q + 1]; });
      var es = v.es.replace(/\{(\w)\}/g, function (_, x) {
        var r = null, y, z = w[x];
        if (z === undefined) { mis = true; return ""; }
        if (x === "P") r = doel(z, l);
        else if (x === "L") { r = doel(z, l); r = r ? r.replace(/^al /, "del ").replace(/^a /, "de ") : null; }
        else if (x === "N") r = z.trim();
        else if (x === "T") r = duur(z, l);
        else if (x === "n") r = TEL_ES[telWoord(z, l)] || null;
        else if (x === "H" || x === "G") {
          y = telWoord(z, l) || UUR[l].split(",").reduce(function (a, u, k) { return u.split("|").indexOf(z.toLowerCase()) >= 0 ? 11 + k : a; }, 0) || (/^\d+$/.test(z) ? +z : 0);
          r = x === "H" ? UUR_ES[y] : y > 1 ? (TEL_ES[y] || String(y)) : null;
        } else if (x === "Z") r = /^\d+$/.test(z) ? z : "40";
        else if (x === "D" || x === "O") { y = zoek(DING, i + 2, z); r = y ? y[0] : null; if (r && x === "O") r = r.replace(/^una /, "otra ").replace(/^un /, "otro "); }
        else { y = zoek(LIJST[x], i + 1, z); r = y ? y[0] : null; if (y) vr = x === "F" ? /^mi (hija|mujer|madre|amiga|hermana)$/.test(r) : !!y[5]; if (x === "V" && r === "el agua") vr = true; }
        if (!r) mis = true; return r || "";
      }).replace(/@/g, vr ? "a" : "o").replace(/^(¿?)(\S)/, function (_, q, c0) { return q + c0.toUpperCase(); });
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
