// Nederlands -> Spaans, op zinsniveau.
// Het woordenboek geeft per woord een Spaanse vorm, maar die is niet altijd de juiste grammaticale vorm
// (vervoegde werkwoorden, verkeerd geslacht, geen lidwoord- of bezittelijke-regels). Deze module bouwt
// zinnen op met de juiste werkwoordsvorm, lidwoorden, bezittelijke voornaamwoorden, ser/estar en
// vraagzinnen. Zinnen die hij niet met zekerheid kan bouwen, geeft hij als null terug.
var NL_ES = (function () {
  var algLidwoord = true;   // lidwoord bij algemeen meervoud na een voorzetsel (zie zin-in.js translateZonen)

  // ---- Werkwoorden. Nederlandse vormen -> infinitief (NL). Spaanse vormen: yo, tú, él, nosotros, ustedes, ellos.
  var VERB = {
    hebben:    { es: "tener",    p: ["tengo", "tienes", "tiene", "tenemos", "tienen", "tienen"] },
    wonen:     { es: "vivir",    p: ["vivo", "vives", "vive", "vivimos", "viven", "viven"] },
    houden:    { es: "gustar",   special: "gustar" },
    vinden:    { es: "gustar",   special: "gustar" },
    begrijpen: { es: "entender", p: ["entiendo", "entiendes", "entiende", "entendemos", "entienden", "entienden"] },
    kunnen:    { es: "poder",    p: ["puedo", "puedes", "puede", "podemos", "pueden", "pueden"], modal: true },
    mogen:     { es: "poder",    p: ["tengo permiso para", "tienes permiso para", "tiene permiso para", "tenemos permiso para", "tienen permiso para", "tienen permiso para"], modal: true },
    zou:       { es: "deber cond", p: ["debería", "deberías", "debería", "deberíamos", "deberían", "deberían"], modal: true },
    willen:    { es: "querer",   p: ["quiero", "quieres", "quiere", "queremos", "quieren", "quieren"], modal: true },
    moeten:    { es: "tener que", p: ["tengo que", "tienes que", "tiene que", "tenemos que", "tienen que", "tienen que"], modal: true },
    gaan:      { es: "ir",       p: ["voy", "vas", "va", "vamos", "van", "van"] },
    zijn:      { es: "ser",      p: ["soy", "eres", "es", "somos", "son", "son"], copula: true },
    worden:    { es: "ponerse", p: ["me pongo", "te pones", "se pone", "nos ponemos", "se ponen", "se ponen"], copula: true },
    blijven:   { es: "quedarse", p: ["me quedo", "te quedas", "se queda", "nos quedamos", "se quedan", "se quedan"] },
    laten:     { es: "dejar", p: ["dejo", "dejas", "deja", "dejamos", "dejan", "dejan"] },
    heten:     { es: "llamarse", p: ["me llamo", "te llamas", "se llama", "nos llamamos", "se llaman", "se llaman"], reflexive: true },
    spelen:    { es: "jugar",    p: ["juego", "juegas", "juega", "jugamos", "juegan", "juegan"] },
    eten:      { es: "comer",    p: ["como", "comes", "come", "comemos", "comen", "comen"] },
    drinken:   { es: "beber",    p: ["bebo", "bebes", "bebe", "bebemos", "beben", "beben"] },
    spreken:   { es: "hablar",   p: ["hablo", "hablas", "habla", "hablamos", "hablan", "hablan"] },
    werken:    { es: "trabajar", p: ["trabajo", "trabajas", "trabaja", "trabajamos", "trabajan", "trabajan"] },
    leren:     { es: "aprender", p: ["aprendo", "aprendes", "aprende", "aprendemos", "aprenden", "aprenden"] },
    lezen:     { es: "leer",     p: ["leo", "lees", "lee", "leemos", "leen", "leen"] },
    kijken:    { es: "mirar", prepObj: "naar",    p: ["miro", "miras", "mira", "miramos", "miran", "miran"] },
    weten:     { es: "saber",    p: ["sé", "sabes", "sabe", "sabemos", "saben", "saben"] },
    komen:     { es: "venir",    p: ["vengo", "vienes", "viene", "venimos", "vienen", "vienen"] },
    terugkomen:{ es: "volver",   p: ["vuelvo", "vuelves", "vuelve", "volvemos", "vuelven", "vuelven"] },
    voelen:    { es: "sentir",   p: ["siento", "sientes", "siente", "sentimos", "sienten", "sienten"] },
    aankomen:  { es: "llegar",   p: ["llego", "llegas", "llega", "llegamos", "llegan", "llegan"] },
    zien:      { es: "ver",      p: ["veo", "ves", "ve", "vemos", "ven", "ven"] },
    doen:      { es: "hacer",    p: ["hago", "haces", "hace", "hacemos", "hacen", "hacen"] },
    zeggen:    { es: "decir",    p: ["digo", "dices", "dice", "decimos", "dicen", "dicen"] },
    luisteren: { es: "escuchar", prepObj: "naar", p: ["escucho", "escuchas", "escucha", "escuchamos", "escuchan", "escuchan"] },
    openen:    { es: "abrir",    p: ["abro", "abres", "abre", "abrimos", "abren", "abren"] },
    sluiten:   { es: "cerrar",   p: ["cierro", "cierras", "cierra", "cerramos", "cierran", "cierran"] },
    wachten:   { es: "esperar", prepObj: "op",  p: ["espero", "esperas", "espera", "esperamos", "esperan", "esperan"] },
    verwijderen: { es: "quitar", p: ["quito", "quitas", "quita", "quitamos", "quitan", "quitan"] },
    nemen:     { es: "tomar",    p: ["tomo", "tomas", "toma", "tomamos", "toman", "toman"] },
    pakken:    { es: "tomar",    p: ["tomo", "tomas", "toma", "tomamos", "toman", "toman"] },
    brengen:   { es: "traer", io: true,    p: ["traigo", "traes", "trae", "traemos", "traen", "traen"] },
    sturen:    { es: "enviar",   io: true, p: ["envío", "envías", "envía", "enviamos", "envían", "envían"] },
    tonen:     { es: "mostrar",  io: true, p: ["muestro", "muestras", "muestra", "mostramos", "muestran", "muestran"] },
    geven:     { es: "dar", io: true,      p: ["doy", "das", "da", "damos", "dan", "dan"] },
    helpen:    { es: "ayudar",   p: ["ayudo", "ayudas", "ayuda", "ayudamos", "ayudan", "ayudan"] },
  };

  // Nederlandse vervoegingen -> infinitief
  var FORM = {
    terugkom: "terugkomen", terugkomt: "terugkomen", terugkomen: "terugkomen", voelt: "voelen", voel: "voelen", voelen: "voelen",
    open: "openen", opent: "openen", sluit: "sluiten", sluit_: "sluiten", wacht: "wachten", wacht_: "wachten", verwijder: "verwijderen", verwijdert: "verwijderen",
    neem: "nemen", neemt: "nemen", pak: "pakken", pakt: "pakken", breng: "brengen", brengt: "brengen", geef: "geven", geeft: "geven", stuur: "sturen", stuurt: "sturen", toon: "tonen", toont: "tonen",
    heb: "hebben", hebt: "hebben", heeft: "hebben",
    woon: "wonen", woont: "wonen",
    hou: "houden", houdt: "houden",
    vind: "vinden", vindt: "vinden",
    begrijp: "begrijpen", begrijpt: "begrijpen",
    kan: "kunnen", kunt: "kunnen",
    mag: "mogen", mogt: "mogen", zou: "zou", zouden: "zou",
    wil: "willen", wilt: "willen",
    moet: "moeten", moeten: "moeten",
    ga: "gaan", gaat: "gaan",
    ben: "zijn", bent: "zijn", is: "zijn", zijn: "zijn",
    word: "worden", wordt: "worden", worden: "worden", blijf: "blijven", blijft: "blijven", blijven: "blijven", laat: "laten", laten: "laten",
    heet: "heten", heten: "heten",
    speel: "spelen", speelt: "spelen",
    eet: "eten", eten: "eten",
    drink: "drinken", drinkt: "drinken",
    spreek: "spreken", spreekt: "spreken",
    werk: "werken", werkt: "werken",
    leer: "leren", leert: "leren",
    lees: "lezen", leest: "lezen",
    kijk: "kijken", kijkt: "kijken",
    weet: "weten", weten: "weten",
    kom: "komen", komt: "komen", aankom: "aankomen", aankomt: "aankomen", aankomen: "aankomen",
    zie: "zien", ziet: "zien",
    doe: "doen", doet: "doen",
    zeg: "zeggen", zegt: "zeggen",
    luister: "luisteren", luistert: "luisteren",
    help: "helpen", helpt: "helpen"
  };

  // Extra werkwoorden (Nederlands -> Spaans), vormen uit de woordenlijsten; ik-vorm en hij-vorm koppelen aan het infinitief
  var EXTRA_VERBS = [["strijken", "strijk", "strijkt", "planchar", ["plancho", "planchas", "plancha", "planchamos", "planchan", "planchan"]], ["snijden", "snijd", "snijdt", "cortar", ["corto", "cortas", "corta", "cortamos", "cortan", "cortan"]], ["fietsen", "fiets", "fietst", "ir en bici", ["voy en bici", "vas en bici", "va en bici", "vamos en bici", "van en bici", "van en bici"]], ["douchen", "douche", "doucht", "ducharse", ["me ducho", "te duchas", "se ducha", "nos duchamos", "se duchan", "se duchan"]], ["halen", "haal", "haalt", "recoger", ["recojo", "recoges", "recoge", "recogemos", "recogen", "recogen"]], ["leggen", "leg", "legt", "poner", ["pongo", "pones", "pone", "ponemos", "ponen", "ponen"]], ["tekenen", "teken", "tekent", "dibujar", ["dibujo", "dibujas", "dibuja", "dibujamos", "dibujan", "dibujan"]], ["sporten", "sport", "sport", "hacer deporte", ["hago deporte", "haces deporte", "hace deporte", "hacemos deporte", "hacen deporte", "hacen deporte"]], ["onthouden", "onthoud", "onthoudt", "recordar", ["recuerdo", "recuerdas", "recuerda", "recordamos", "recuerdan", "recuerdan"]], ["geloven", "geloof", "gelooft", "creer", ["creo", "crees", "cree", "creemos", "creen", "creen"]], ["veranderen", "verander", "verandert", "cambiar", ["cambio", "cambias", "cambia", "cambiamos", "cambian", "cambian"]], ["wisselen", "wissel", "wisselt", "cambiar", ["cambio", "cambias", "cambia", "cambiamos", "cambian", "cambian"]], ["kiezen", "kies", "kiest", "elegir", ["elijo", "eliges", "elige", "elegimos", "eligen", "eligen"]], ["beslissen", "beslis", "beslist", "decidir", ["decido", "decides", "decide", "decidimos", "deciden", "deciden"]], ["huilen", "huil", "huilt", "llorar", ["lloro", "lloras", "llora", "lloramos", "lloran", "lloran"]], ["lachen", "lach", "lacht", "reír", ["río", "ríes", "ríe", "reímos", "ríen", "ríen"]], ["glimlachen", "glimlach", "glimlacht", "sonreír", ["sonrío", "sonríes", "sonríe", "sonreímos", "sonríen", "sonríen"]], ["slepen", "sleep", "sleept", "arrastrar", ["arrastro", "arrastras", "arrastra", "arrastramos", "arrastran", "arrastran"]], ["vallen", "val", "valt", "caer", ["caigo", "caes", "cae", "caemos", "caen", "caen"]], ["staan", "sta", "staat", "estar de pie", ["estoy de pie", "estás de pie", "está de pie", "estamos de pie", "están de pie", "están de pie"]], ["liggen", "lig", "ligt", "estar tumbado", ["estoy tumbado", "estás tumbado", "está tumbado", "estamos tumbados", "están tumbados", "están tumbados"]], ["zitten", "zit", "zit", "estar sentado", ["estoy sentado", "estás sentado", "está sentado", "estamos sentados", "están sentados", "están sentados"]], ["hangen", "hang", "hangt", "colgar", ["cuelgo", "cuelgas", "cuelga", "colgamos", "cuelgan", "cuelgan"]], ["regenen", "regen", "regent", "llover", ["llueve", "llueve", "llueve", "llueve", "llueve", "llueve"]], ["sneeuwen", "sneeuw", "sneeuwt", "nevar", ["nieva", "nieva", "nieva", "nieva", "nieva", "nieva"]], ["waaien", "waai", "waait", "soplar", ["sopla", "sopla", "sopla", "sopla", "sopla", "sopla"]], ["schijnen", "schijn", "schijnt", "brillar", ["brillo", "brillas", "brilla", "brillamos", "brillan", "brillan"]], ["bestaan", "besta", "bestaat", "existir", ["existo", "existes", "existe", "existimos", "existen", "existen"]], ["proeven", "proef", "proeft", "probar", ["pruebo", "pruebas", "prueba", "probamos", "prueban", "prueban"]], ["regelen", "regel", "regelt", "arreglar", ["arreglo", "arreglas", "arregla", "arreglamos", "arreglan", "arreglan"]], ["trouwen", "trouw", "trouwt", "casarse", ["me caso", "te casas", "se casa", "nos casamos", "se casan", "se casan"]], ["scheiden", "scheid", "scheidt", "separarse", ["me separo", "te separas", "se separa", "nos separamos", "se separan", "se separan"]], ["ruiken", "ruik", "ruikt", "oler", ["huelo", "hueles", "huele", "olemos", "huelen", "huelen"]]];
  // Scheidbare werkwoorden: stam = deeltje + ik-vorm (uitstap), 3sg = deeltje + hij-vorm (uitstapt); sepRewrite voegt ze samen
  EXTRA_VERBS.push(["uitstappen", "uitstap", "uitstapt", "bajar", ["bajo", "bajas", "baja", "bajamos", "bajan", "bajan"]]);
  EXTRA_VERBS.push(["instappen", "instap", "instapt", "subir", ["subo", "subes", "sube", "subimos", "suben", "suben"]]);
  EXTRA_VERBS.push(["afslaan", "afsla", "afslaat", "doblar", ["doblo", "doblas", "dobla", "doblamos", "doblan", "doblan"]]);
  EXTRA_VERBS.push(["oversteken", "oversteek", "oversteekt", "cruzar", ["cruzo", "cruzas", "cruza", "cruzamos", "cruzan", "cruzan"]]);
  EXTRA_VERBS.push(["opruimen", "opruim", "opruimt", "ordenar", ["ordeno", "ordenas", "ordena", "ordenamos", "ordenan", "ordenan"]]);
  EXTRA_VERBS.push(["uitleggen", "uitleg", "uitlegt", "explicar", ["explico", "explicas", "explica", "explicamos", "explican", "explican"]]);
  EXTRA_VERBS.push(["uitgaan", "uitga", "uitgaat", "salir", ["salgo", "sales", "sale", "salimos", "salen", "salen"]]);
  EXTRA_VERBS.push(["schoonmaken", "schoonmaak", "schoonmaakt", "limpiar", ["limpio", "limpias", "limpia", "limpiamos", "limpian", "limpian"]]);
  EXTRA_VERBS.push(["overstappen", "overstap", "overstapt", "transbordar", ["transbordo", "transbordas", "transborda", "transbordamos", "transbordan", "transbordan"]]);
  EXTRA_VERBS.push(["terugbellen", "terugbel", "terugbelt", "rellamar", ["rellamo", "rellamas", "rellama", "rellamamos", "rellaman", "rellaman"]]);
  // Alledaagse werkwoorden uit de gewone zinnen van de gebruiker (boeken is geen "sacar")
  EXTRA_VERBS.push(["boeken", "boek", "boekt", "reservar", ["reservo", "reservas", "reserva", "reservamos", "reservan", "reservan"]]);
  EXTRA_VERBS.push(["reserveren", "reserveer", "reserveert", "reservar", ["reservo", "reservas", "reserva", "reservamos", "reservan", "reservan"]]);
  EXTRA_VERBS.push(["repareren", "repareer", "repareert", "arreglar", ["arreglo", "arreglas", "arregla", "arreglamos", "arreglan", "arreglan"]]);
  EXTRA_VERBS.push(["schilderen", "schilder", "schildert", "pintar", ["pinto", "pintas", "pinta", "pintamos", "pintan", "pintan"]]);
  EXTRA_VERBS.push(["verven", "verf", "verft", "pintar", ["pinto", "pintas", "pinta", "pintamos", "pintan", "pintan"]]);
  EXTRA_VERBS.push(["wandelen", "wandel", "wandelt", "pasear", ["paseo", "paseas", "pasea", "paseamos", "pasean", "pasean"]]);
  EXTRA_VERBS.push(["verhuizen", "verhuis", "verhuist", "mudarse", ["me mudo", "te mudas", "se muda", "nos mudamos", "se mudan", "se mudan"]]);
  EXTRA_VERBS.push(["afmaken", "afmaak", "afmaakt", "terminar", ["termino", "terminas", "termina", "terminamos", "terminan", "terminan"]]);
  EXTRA_VERBS.push(["meenemen", "meeneem", "meeneemt", "llevar", ["llevo", "llevas", "lleva", "llevamos", "llevan", "llevan"]]);
  EXTRA_VERBS.push(["omdraaien", "omdraai", "omdraait", "girar", ["giro", "giras", "gira", "giramos", "giran", "giran"]]);
  // Wederkerend: "me levanto" (opstaan); een vast werkwoord zonder extra subject-pronomen (zoals heten)
  EXTRA_VERBS.push(["wassen", "wass", "wast", "lavar", ["lavo", "lavas", "lava", "lavamos", "lavan", "lavan"]]);
  EXTRA_VERBS.push(["gebeuren", "gebeur", "gebeurt", "pasar", ["paso", "pasas", "pasa", "pasamos", "pasan", "pasan"]]);
  EXTRA_VERBS.push(["opengaan", "openga", "opengaat", "abrir", ["abro", "abres", "abre", "abrimos", "abren", "abren"]]);
  EXTRA_VERBS.push(["dichtgaan", "dichtga", "dichtgaat", "cerrar", ["cierro", "cierras", "cierra", "cerramos", "cierran", "cierran"]]);
  EXTRA_VERBS.push(["afspreken", "afspreek", "afspreekt", "quedar", ["quedo", "quedas", "queda", "quedamos", "quedan", "quedan"]]);
  EXTRA_VERBS.push(["opstaan", "opsta", "opstaat", "levantarse", ["me levanto", "te levantas", "se levanta", "nos levantamos", "se levantan", "se levantan"]]);
  // "ik word wakker" (scheidbaar, zie SEP_DEEL) en "ik ga naar bed" (zie PHRASE_1W): wederkerend in het Spaans
  EXTRA_VERBS.push(["wakkerworden", "wakkerword", "wakkerwordt", "despertarse", ["me despierto", "te despiertas", "se despierta", "nos despertamos", "se despiertan", "se despiertan"]]);
  EXTRA_VERBS.push(["naarbedgaan", "naarbedga", "naarbedgaat", "acostarse", ["me acuesto", "te acuestas", "se acuesta", "nos acostamos", "se acuestan", "se acuestan"]]);
  // "thuiskomen" is in het Spaans "llegar a casa"; de infinitief na "wil" werkt via dezelfde vormen
  EXTRA_VERBS.push(["thuiskomen", "thuiskom", "thuiskomt", "llegar a casa", ["llego a casa", "llegas a casa", "llega a casa", "llegamos a casa", "llegan a casa", "llegan a casa"]]);
  // Extra werkwoorden uit Wiktionary (zin-lex-groot.js); bestaande gaan voor
  if (typeof ZIN_LEX_GROOT !== "undefined" && ZIN_LEX_GROOT.NL_EXTRA) ZIN_LEX_GROOT.NL_EXTRA.forEach(function (x) { if (!VERB[x[0]]) EXTRA_VERBS.push(x); });
  EXTRA_VERBS.forEach(function (x) {
    var inf = x[0];
    if (!VERB[inf]) VERB[inf] = { es: x[3], p: x[4] };
    if (!FORM[inf]) FORM[inf] = inf;
    if (!FORM[x[1]]) FORM[x[1]] = inf;
    if (!FORM[x[2]]) FORM[x[2]] = inf;
  });
  if (!FORM.kun) FORM.kun = "kunnen";   // "Kun je ...?" (jij-vorm achter het werkwoord)
  if (!FORM.ga) FORM.ga = "gaan";
  if (!FORM.gaat) FORM.gaat = "gaan";
  var SINGULAR_FORMS = { heeft: 1, woont: 1, houdt: 1, vindt: 1, begrijpt: 1, kunt: 1, wilt: 1, gaat: 1, is: 1, heet: 1,
    speelt: 1, eet: 1, drinkt: 1, spreekt: 1, werkt: 1, leert: 1, leest: 1, kijkt: 1, weet: 1, komt: 1, ziet: 1, doet: 1,
    zegt: 1, luistert: 1, helpt: 1, hebt: 0, bent: 0, mogt: 0, moet: 1, mag: 1, kan: 1, wil: 1, ben: 0, ga: 0, hou: 0, heb: 0 };

  // ---- Voornaamwoorden: Spaans persoonsnummer en Spaanse vorm
  var SUBJ = {
    ik: { p: 0 }, je: { p: 1 }, jij: { p: 1 }, u: { p: 2 },
    hij: { p: 2, g: "m" },
    wij: { p: 3 }, we: { p: 3 }, jullie: { p: 4 }, ze: { p: 5 }
  };
  var PRON_ES = ["yo", "tú", "él", "nosotros", "ustedes", "ellos"];
  var ISUBJ = { 0: "yo", 1: "tú", 2: "él", 3: "nosotros", 4: "ustedes", 5: "ellos" };
  // Objectvorm -> Spaanse clitic
  var OBJ = { mij: "me", me: "me", je: "te", jou: "te", hem: "lo", het: "lo", haar: "la", ons: "nos", jullie: "os", hen: "les", ze: "las" };
  // Aanwijzend en bezittelijk
  var DEM = { dit: "este", dat: "ese" };
  var POSS = {
    mijn: "mi", je: "tu", jouw: "tu", zijn: "su", haar: "su", ons: "nuestro", onze: "nuestro", uw: "su", jullie: "su", hun: "su"
  };
  var PREP = {
    in: "en", op: "en", aan: "a", naar: "a", bij: "con", met: "con", voor: "para", van: "de", uit: "de", over: "sobre",
    zonder: "sin", om: "para", door: "por", tegen: "contra", onder: "debajo de", achter: "detrás de", naast: "al lado de", tussen: "entre"
  };

  var TIME = { totlaat: "hasta tarde", langetijd: "mucho tiempo", elkemaandag: "todos los lunes", elkedinsdag: "todos los martes", elkewoensdag: "todos los miércoles", elkedonderdag: "todos los jueves",
    elkevrijdag: "todos los viernes", elkezaterdag: "todos los sábados", elkezondag: "todos los domingos", vroeg: "temprano", elkedag: "todos los días", elkeweek: "cada semana", elkeochtend: "cada mañana", elkemiddag: "cada tarde", elkeavond: "todas las noches", morgen: "mañana", vandaag: "hoy", gisteren: "ayer", nu: "ahora", altijd: "siempre", nooit: "nunca",
    tezeer: "demasiado", teveel: "demasiado", ook: "también", heel: "muy", erg: "muy", veel: "mucho", weinig: "poco", al: "ya", nog: "todavía", zo: "así",
    thuis: "en casa", hier: "aquí", daar: "allí", buiten: "afuera", binnen: "adentro", vaak: "a menudo",
    vorigeweek: "la semana pasada", volgendeweek: "la semana que viene", vorigjaar: "el año pasado", volgendjaar: "el año que viene",
    vorigemaand: "el mes pasado", volgendemaand: "el mes que viene", heledag: "todo el día", dezeweek: "esta semana", ditjaar: "este año",
    morgenochtend: "mañana por la mañana", overmorgen: "pasado mañana", eergisteren: "anteayer" };

  var PROPER = { mexico: "México", peru: "Perú", marokko: "Marruecos", turkije: "Turquía", argentinië: "Argentina", chili: "Chile", amsterdam: "Ámsterdam", nederland: "los Países Bajos", spanje: "España", engeland: "Inglaterra",
    duitsland: "Alemania", frankrijk: "Francia", belgië: "Bélgica", belgie: "Bélgica", rotterdam: "Róterdam",
    spaans: "español", nederlands: "neerlandés", engels: "inglés", frans: "francés" , berlijn: "Berlín", brussel: "Bruselas", wenen: "Viena", praag: "Praga", athene: "Atenas", moskou: "Moscú", lissabon: "Lisboa", rome: "Roma", parijs: "París", londen: "Londres", ierland: "Irlanda", schotland: "Escocia", polen: "Polonia", zweden: "Suecia", noorwegen: "Noruega", denemarken: "Dinamarca", oostenrijk: "Austria", zwitserland: "Suiza", griekenland: "Grecia", turkije: "Turquía", marokko: "Marruecos"};

  // Woorden die met estar gebruikt worden (tijdelijke toestand); de rest met ser
  var ESTAR_ADJ = { moe: 1, ziek: 1, blij: 1, boos: 1, verdrietig: 1, bezig: 1, klaar: 1, nerveus: 1, gestrest: 1,
    lekker: 1, vers: 1, rustig: 1, verliefd: 1, verkouden: 1, bang: 1, druk: 1, ongerust: 1, open: 1, gesloten: 1, dicht: 1, vol: 1, leeg: 1, kapot: 1 };
  var ESTAR_ES = { cansado: 1, enfermo: 1, contento: 1, enojado: 1, enfadado: 1, triste: 1, ocupado: 1, listo: 1,
    nervioso: 1, estresado: 1, tranquilo: 1, enamorado: 1, resfriado: 1, asustado: 1, preocupado: 1, lleno: 1, abierto: 1, cerrado: 1, vacío: 1, roto: 1,
    bronceado: 1, pálido: 1, mojado: 1, embarazada: 1, divorciado: 1, prometido: 1, relajado: 1, agotado: 1, mareado: 1, despierto: 1, borracho: 1, herido: 1, sorprendido: 1, decepcionado: 1, seguro: 1 };
  var LOCATION_NL = { thuis: 1, hier: 1, daar: 1, buiten: 1, binnen: 1, in: 1, op: 1, bij: 1, aan: 1, naar: 1, uit: 1, achter: 1, naast: 1 };
  var NOT_NOUN = { ik: 1, je: 1, jij: 1, u: 1, hij: 1, zij: 1, ze: 1, wij: 1, we: 1, jullie: 1, het: 1, de: 1, een: 1, geen: 1,
    niet: 1, en: 1, of: 1, maar: 1, dat: 1, dit: 1, die: 1, mijn: 1, je_: 1 };
  var PROFESSION_ES = { profesor: 1, estudiante: 1, médico: 1, enfermera: 1, maestro: 1, camarero: 1, policía: 1, abogado: 1 };

  // Spaans geslacht (heuristiek voor woorden uit het woordenboek)
  var MASC_A = { mapa: 1, día: 1, problema: 1, tema: 1, sistema: 1, programa: 1, idioma: 1, planeta: 1, clima: 1, sofá: 1,
    pijama: 1, drama: 1, poema: 1, dilema: 1, telegrama: 1 };
  var FEM_O = { mano: 1, radio: 1, foto: 1, moto: 1, flor: 1, sal: 1, bici: 1, pared: 1 };
  var FEM_E = { madre: 1, fuente: 1, base: 1, costumbre: 1, hermana_: 0, leche: 1, noche: 1, clase: 1, calle: 1, parte: 1, gente: 1, llave: 1, nariz: 1, tarde: 1, ciudad: 1,
    verdad: 1, carne: 1, suerte: 1, muerte: 1, fiebre: 1, sangre: 1, sede: 1, señal: 1, serie: 1, mente: 1, lección: 1,
    cárcel: 1, imagen: 1, canción: 1, estación: 1, cocina: 1, nación: 1, vez: 1, luz: 1, paz: 1, voz: 1, crisis: 1 };
  var STRESSED_A = { agua: 1, hambre: 1, alma: 1, arma: 1, águila: 1, área: 1, hacha: 1, ascua: 1 };
  var PLURAL_ES = { deberes: 1, gafas: 1, vacaciones: 1, pantalones: 1, tijeras: 1 };

  function esc(s) { return String(s); }

  // el/la uit de PDF-lijst (Collins Spanish); eigen tabellen hierboven winnen
  var ESG = null;
  function esGenData(w) {
    if (!ESG) { ESG = {}; if (typeof ZIN_GENDER !== "undefined" && ZIN_GENDER.es) ZIN_GENDER.es.split("|").forEach(function (p) { var i = p.indexOf("="); if (i > 0) ESG[p.slice(0, i)] = p.slice(i + 1); }); }
    return ESG[w] || null;
  }

  function isFem(w) {
    if (/\s/.test(w)) w = w.split(" ")[0];   // "parada de autobús": het eerste woord bepaalt het geslacht
    if (MASC_A[w]) return false;
    if (FEM_O[w]) return true;
    if (FEM_E[w]) return true;
    var pg = esGenData(w);
    if (pg) return pg === "f";
    if (/(ción|sión|dad|tad|tud|umbre|itud|ión)$/.test(w)) return true;
    if (/a$/.test(w)) return true;
    if (/(z)$/.test(w)) return true;
    return false;
  }
  // Meervoud zonder eigen geslachtsregel ("sillas"): het geslacht komt van het enkelvoud ("silla")
  function singFem(w) {
    if (!/\s/.test(w) && !esGenData(w)) {
      var cand = [w.replace(/es$/, ""), w.replace(/s$/, ""), w.replace(/ses$/, "z"), w.replace(/es$/, "e")];
      for (var i = 0; i < cand.length; i++) if (cand[i] !== w && esGenData(cand[i])) return esGenData(cand[i]) === "f";
      for (var j = 0; j < cand.length; j++) if (cand[j] !== w && typeof ZINC !== "undefined" && ZINC.NOUN[cand[j]] && ZINC.esPlural(cand[j]) === w) return isFem(cand[j]);
    }
    return isFem(w);
  }
  // Is het Spaanse woord zelf een meervoud van een bekend zelfstandig naamwoord? ("nieuws" -> "noticias")
  function esMeervoud(w) {
    if (/\s/.test(w) || !/s$/.test(w) || esGenData(w) || typeof ZINC === "undefined" || !ZINC.esPlural) return false;
    var cand = [w.replace(/s$/, ""), w.replace(/es$/, ""), w.replace(/ces$/, "z")];
    for (var i = 0; i < cand.length; i++) {
      var sg = cand[i];
      if (sg !== w && sg.length > 2 && (esGenData(sg) || ZINC.NOUN[sg]) && ZINC.esPlural(sg) === w) return true;
    }
    return false;
  }
  function artFor(w, plural, def) {
    if (!plural && esMeervoud(w)) plural = true;
    if (def) {
      if (plural) return singFem(w) ? "las" : "los";
      if (STRESSED_A[w] && isFem(w)) return "el";
      return isFem(w) ? "la" : "el";
    }
    if (plural) return isFem(w) ? "unas" : "unos";
    if (STRESSED_A[w] && isFem(w)) return "un";
    return isFem(w) ? "una" : "un";
  }
  function pluralOf(w) {
    if (/\s/.test(w)) { var wp = w.split(" "); wp[0] = pluralOf(wp[0]); return wp.join(" "); }
    if (PLURAL_ES[w]) return w;
    if (/(s)$/.test(w)) return w;
    if (/[aeiouáéíóú]$/.test(w)) return w + "s";
    if (/z$/.test(w)) return w.slice(0, -1) + "ces";
    return w + "es";
  }
  function adjFor(adj, fem, plural) {
    var base = adj;
    if (/o$/.test(base)) base = base.slice(0, -1) + (fem ? "a" : "o");
    if (plural) base = /[aeiou]$/.test(base) ? base + "s" : base + "es";
    return base;
  }
  function lower(s) { return s.toLowerCase().replace(/[?!.,]/g, ""); }

  // ---- Zelfstandig naamwoord uit het woordenboek (enkelvoud of meervoud), of null
  // Gecontroleerde bijvoeglijke naamwoorden, ook de verbogen vormen (voorrang op het woordenboek)
  var ADJ = {
    groot: "grande", grote: "grande", klein: "pequeño", kleine: "pequeño", mooi: "bonito", mooie: "bonito",
    koud: "frío", warm: "caliente", nieuw: "nuevo", nieuwe: "nuevo", oud: "viejo", oude: "viejo",
    jong: "joven", goed: "bueno", goede: "bueno", slecht: "malo", snel: "rápido", langzaam: "lento",
    lekker: "rico", leuk: "divertido", moeilijk: "difícil", makkelijk: "fácil", duur: "caro", goedkoop: "barato",
    gelukkig: "feliz", rustig: "tranquilo", druk: "ocupado", belangrijk: "importante", aardig: "simpático",
    vriendelijk: "amable", rijk: "rico", arm: "pobre", lang: "largo", hoog: "alto", blij: "contento", ziek: "enfermo",
    moe: "cansado", boos: "enfadado", bang: "asustado", verdrietig: "triste", vrolijk: "alegre", zwak: "débil"
,
    // Uiterlijk, karakter en gevoel (aanvulling 30-11-2026)
    vers: "fresco", verse: "fresco", kaal: "calvo", dik: "gordo", mager: "flaco", slank: "esbelto", blond: "rubio", gebruind: "bronceado",
    bleek: "pálido", aantrekkelijk: "atractivo", schattig: "adorable", sexy: "sexy", gezond: "sano", slim: "inteligente",
    dom: "tonto", gemeen: "cruel", grappig: "gracioso", arm: "pobre", lief: "cariñoso", eerlijk: "honesto",
    beleefd: "educado", onbeleefd: "maleducado", stil: "callado", nat: "mojado", droog: "seco", zwanger: "embarazada",
    gescheiden: "divorciado", verloofd: "prometido", vrijgezel: "soltero", blind: "ciego", doof: "sordo", gestrest: "estresado",
    ontspannen: "relajado", uitgeput: "agotado", duizelig: "mareado", geduldig: "paciente", ongeduldig: "impaciente", beroemd: "famoso",
    populair: "popular", vreemd: "extraño", raar: "raro", gek: "loco", normaal: "normal", wakker: "despierto",
    dronken: "borracho", gewond: "herido", ongelukkig: "infeliz", eenzaam: "solitario", serieus: "serio", verbaasd: "sorprendido",
    teleurgesteld: "decepcionado", zeker: "seguro", onzeker: "inseguro", gierig: "tacaño", gul: "generoso", eigenwijs: "testarudo",
    nieuwsgierig: "curioso", behulpzaam: "servicial", sportief: "deportista", creatief: "creativo", handig: "hábil", onhandig: "torpe",
    kalm: "tranquilo", ijdel: "vanidoso", bescheiden: "modesto", brutaal: "descarado", charmant: "encantador", dapper: "valiente",
    laf: "cobarde", sympathiek: "simpático", onaardig: "antipático", verwend: "mimado", zelfstandig: "independiente", punctueel: "puntual",
    vergeetachtig: "olvidadizo", slordig: "desordenado", sloom: "lento"
  };
  // Bijvoeglijk naamwoord uit de vaste lijst of het woordenboek; Nederlandse verbuiging wordt ook herkend
  function adjOf(nl, dict) {
    if (ADJ[nl] !== undefined) return ADJ[nl];
    if (dict[nl] !== undefined && !/\s/.test(dict[nl])) return dict[nl];
    if (/e$/.test(nl) && nl.length > 4 && dict[nl.slice(0, -1)] !== undefined && !/\s/.test(dict[nl.slice(0, -1)])) return dict[nl.slice(0, -1)];
    return null;
  }
  // Vrouwelijke vorm van een nationaliteit: español -> española, inglés -> inglesa
  function natFem(v) {
    if (/és$/.test(v)) return v.slice(0, -2) + "esa";
    if (/ol$/.test(v)) return v + "a";
    return v;
  }
  var NL_NOUN_FIX = { regenjas: "impermeable", regenjassen: "impermeables", kaart: "mapa", kaarten: "mapas", menukaart: "menú", spijskaart: "menú", verslag: "informe", verslagen: "informes", muur: "pared", muren: "paredes", opdracht: "tarea", opdrachten: "tareas" };
  function nounEs(nl, dict) {
    if (NOT_NOUN[nl]) return null;
    var v = NL_NOUN_FIX[nl] || dict[nl];
    // Nederlands meervoud (boeken, kaartjes, winkels, huizen): het woordenboek geeft soms een werkwoord ("boeken" = sacar) of niets
    var verbLike = v !== undefined && /^[a-záéíóúñ]+(ar|er|ir|ír)$/.test(v);
    if (!NL_NOUN_FIX[nl] && (v === undefined || verbLike)) {
      var sg = [];
      if (/en$/.test(nl)) { var b0 = nl.slice(0, -2); sg.push(b0, b0.replace(/([^aeiou])\1$/, "$1"), b0.replace(/(.)(?=[^aeiou]$)/, "$1").replace(/z$/, "s"), b0.replace(/v$/, "f"), b0.replace(/(a|e|o|u)([^aeiou])$/, "$1$1$2")); }
      if (/s$/.test(nl)) sg.push(nl.slice(0, -1));
      if (/'s$/.test(nl)) sg.push(nl.slice(0, -2));
      for (var si = 0; si < sg.length; si++) {
        var sv = dict[sg[si]];
        if (sv !== undefined && !/\s/.test(sv) && !/^[a-záéíóúñ]+(ar|ir|ír)$/.test(sv) && !NOT_NOUN[sg[si]]) return { es: sv, plural: true };
      }
    }
    if (v !== undefined && !/\s/.test(v)) {
      var plNl = false;
      if (/[^s]s$/.test(nl) && /s$/.test(v)) { var d1 = dict[nl.slice(0, -1)]; plNl = d1 !== undefined && (v === d1 + "s" || v === d1 + "es"); }
      return { es: v, plural: !!PLURAL_ES[v] || plNl || (/en$/.test(nl) && /s$/.test(v)) };
    }
    // Samenstelling als "parada de autobús" (bushalte): zelfstandig naamwoord + de + zelfstandig naamwoord
    if (v !== undefined && /^[a-záéíóúñ]+ (de|del|de la) [a-záéíóúñ]+$/.test(v)) return { es: v, plural: false };
    if (/en$/.test(nl) && dict[nl.slice(0, -2)] !== undefined && !/\s/.test(dict[nl.slice(0, -2)])) {
      return { es: dict[nl.slice(0, -2)], plural: true };
    }
    // laatste kans: de Nederlandse kolom van de gedeelde woordenlijst (zin-lex-nl.js), enkel- en meervoud
    var nr = nlTerug()[nl];
    if (nr && !NOT_NOUN[nl]) return nr;
    return null;
  }
  var ES_ZN = null;
  function esZn(w) {   // is w een Spaans zelfstandig naamwoord (geslachtstabel)?
    if (!ES_ZN) { ES_ZN = {}; if (typeof ZIN_GENDER !== "undefined" && ZIN_GENDER.es) ZIN_GENDER.es.split("|").forEach(function (p) { var i = p.indexOf("="); if (i > 0) ES_ZN[p.slice(0, i)] = 1; }); }
    return !!ES_ZN[w] || !!ES_ZN[w.replace(/(es|s)$/, "")];
  }
  var NL_TERUG = null;
  function nlTerug() {
    if (NL_TERUG) return NL_TERUG;
    NL_TERUG = {};
    if (typeof ZIN_LEX_NL === "undefined") return NL_TERUG;
    var dubbel = {};
    Object.keys(ZIN_LEX_NL.NOUNS).forEach(function (es) {
      if (/\s/.test(es)) return;
      var p = ZIN_LEX_NL.NOUNS[es].split(" ");
      [[p[0], false], [p[2], true]].forEach(function (x) {
        if (!x[0] || x[0] === "-") return;
        if (NL_TERUG[x[0]] && NL_TERUG[x[0]].es !== es) dubbel[x[0]] = 1;
        else NL_TERUG[x[0]] = { es: es, plural: p[3] === "mv" ? true : x[1] };
      });
    });
    Object.keys(dubbel).forEach(function (w) { delete NL_TERUG[w]; });   // meerdere Spaanse woorden: niet gokken
    return NL_TERUG;
  }

  // ---- Bouw een naamgroep: [lidwoord/aanwijzend/bezittelijk] [bijvoeglijk]? zelfstandig naamwoord
  // Geeft { s: "...", plural, fem, def } of null
  function np(toks, i, dict, opts) {
    var det = null, def = false, plural = false, ref = null, j = i;
    var t = toks[j];
    if (t === undefined) return null;
    if (t === "de" || t === "het") { def = true; det = "art"; j++; }
    else if (t === "een") { det = "ind"; j++; }
    else if (t === "dit" || t === "dat" || t === "die" || t === "deze") { det = t === "deze" ? "dit" : t; j++; }
    else if (POSS[t] !== undefined) { det = "poss:" + t; j++; }
    var rest = toks.slice(j);
    if (!rest.length) return null;
    var nw = rest[0];
    // Eigennamen en plaatsen
    if (PROPER[nw] !== undefined) return { s: PROPER[nw], plural: false, fem: false, def: false, end: j + 1, proper: true };
    if (CAPS[nw] && !det) { var cn = nounEs(nw, dict); if (cn) return { s: cn.es.charAt(0).toUpperCase() + cn.es.slice(1), plural: false, fem: false, def: false, end: j + 1, proper: true }; }
    if (NAMES[nw] && !det) return { s: NAMES[nw], plural: false, fem: false, def: false, end: j + 1, proper: true, name: true };
    var nn = (det && (nw === "meer" || nw === "meren")) ? { es: nw === "meer" ? "lago" : "lagos", plural: nw === "meren" } : nounEs(nw, dict);
    var adjEs = null, adjEnd = 0;
    // een woord uit de vaste lijst met bijvoeglijke naamwoorden (goedkoop, groot) voor een zelfstandig naamwoord is bijvoeglijk,
    // ook als het woordenboek het ook als zelfstandig naamwoord kent: "een goedkoop hotel" = "un hotel barato", niet "un barato hotel"
    if (nn && ADJ[nw] !== undefined && rest.length >= 2 && ADJ[rest[1]] === undefined && nounEs(rest[1], dict)) nn = null;
    if (!nn && rest.length >= 2 && adjOf(nw, dict)) {
      // bijvoeglijk naamwoord voor het zelfstandig naamwoord: "grote stad" -> "ciudad grande"
      var nn2 = nounEs(rest[1], dict);
      if (nn2) { adjEs = adjOf(nw, dict); nn = nn2; adjEnd = 1; }
    }
    if (!nn) return null;
    var es = nn.es;
    var fem = singFem(es);
    plural = nn.plural;
    if (opts && opts.plural !== undefined) plural = opts.plural;
    var out = [];
    if (det === "art") out.push(artFor(es, plural, true));
    else if (det === "ind") out.push(artFor(es, plural, false));
    else if (det === "dit") out.push(fem ? (plural ? "estas" : "esta") : (plural ? "estos" : "este"));
    else if (det === "dat" || det === "die") out.push(fem ? (plural ? "esas" : "esa") : (plural ? "esos" : "ese"));
    else if (det && det.indexOf("poss:") === 0) out.push(POSS[det.slice(5)] + (plural ? "s" : ""));
    var noun = plural ? pluralOf(es) : es;
    out.push(noun);
    if (adjEs) out.push(adjFor(adjEs, fem, plural));
    return { s: out.join(" "), plural: plural, fem: fem, def: def, end: j + 1 + adjEnd, es: es };
  }

  // ---- Werkwoorden afleiden uit het woordenboek: elk Nederlands werkwoord waarvan het Spaanse equivalent in de
  // werkwoordenlijst staat, krijgt automatisch zijn vormen (regelmatige Nederlandse vervoeging).
  var AUTO_SKIP = /^(ben|bent|is|zijn|heb|hebt|heeft|hebben|ga|gaat|gaan|kan|kun|kunt|kunnen|mag|mogen|wil|wilt|willen|moet|moeten|zal|zul|zullen|zou|zouden|word|wordt|worden|blijf|blijft|blijven|laat|laten|lat)$/;
  var AUTO_OV = { missen: "perder", terugvinden: "encontrar", vinden: "encontrar", winnen: "ganar", proberen: "intentar" };   // woordenboek geeft hier een samengestelde of andere betekenis
  function autoVerb(w, dict, force) {
    if (FORM[w] || VERB[w] || AUTO_SKIP.test(w) || typeof ZINC === "undefined" || !ZINC.VERB || !ZINC.esForm) return;
    var cands = [], st = w.replace(/t$/, "");
    [w, st].forEach(function (b) {
      if (/en$/.test(b)) cands.push(b);
      cands.push(b + "en");
      if (/(aa|ee|oo|uu)[^aeiou]$/.test(b)) cands.push(b.replace(/(aa|ee|oo|uu)([^aeiou])$/, function (m, v, c) { return v.charAt(0) + c + "en"; }));
      if (/([^aeiou])\1$/.test(b)) cands.push(b.slice(0, -1) + "en");
      if (/[^aeiou][aeiou][^aeiou]$/.test(b)) cands.push(b + b.slice(-1) + "en");
      if (/f$/.test(b)) cands.push(b.slice(0, -1) + "ven");
      if (/s$/.test(b)) cands.push(b.slice(0, -1) + "zen");
    });
    for (var i = 0; i < cands.length; i++) {
      var inf = cands[i], lem = AUTO_OV[inf] || dict[inf];
      if (!lem || /\s/.test(lem) || !/(ar|er|ir|ír)$/.test(lem) || !ZINC.VERB[lem] || ZINC.esIsRefl && ZINC.esIsRefl(lem)) continue;
      var stem = inf.slice(0, -2).replace(/(aa|ee|oo|uu)([^aeiou])$/, function (m, v, c) { return v.charAt(0) + c; });
      // stam moet bij het getoonde woord passen: infinitief, ik-vorm of jij/hij-vorm
      var stems = [inf.slice(0, -2), stem, stem.replace(/(.)\1$/, "$1"), stem.replace(/v$/, "f").replace(/z$/, "s"), inf.slice(0, -2).replace(/([^aeiou])([aeiou])([^aeiou])$/, "$1$2$2$3")];
      var okForm = w === inf || stems.indexOf(w) >= 0 || stems.some(function (x) { return x + "t" === w; });
      if (!okForm) continue;
      if (!force && dict[w] !== undefined && w !== inf && [0, 1, 2, 3, 5].map(function (k) { return ZINC.esForm(lem, "pres", k); }).indexOf(dict[w]) < 0) continue;
      var pp = [0, 1, 2, 3, 4, 5].map(function (k) { return ZINC.esForm(lem, "pres", k === 4 ? 5 : k) || ""; });
      if (pp.some(function (x) { return !x; })) continue;
      if (!VERB[inf]) VERB[inf] = { es: lem, p: pp };
      FORM[inf] = inf;
      stems.forEach(function (x) { if (!FORM[x]) FORM[x] = inf; if (!FORM[x + "t"]) { FORM[x + "t"] = inf; SINGULAR_FORMS[x + "t"] = 1; } });
      return;
    }
  }

  // ---- Hoofdfunctie
  // Verleden tijd: Nederlandse vormen -> infinitief; de Spaanse vorm wordt in buildVerb gekozen
  var NL_PAST = {
    zijn: ["was", "waren", "geweest", "z"], hebben: ["had", "hadden", "gehad", "h"], wonen: ["woonde", "woonden", "gewoond", "h"], kunnen: ["kon", "konden", null, "h"], willen: ["wilde", "wilden", null, "h"],
    moeten: ["moest", "moesten", null, "h"], gaan: ["ging", "gingen", "gegaan", "z"], spelen: ["speelde", "speelden", "gespeeld", "h"], eten: ["at", "aten", "gegeten", "h"],
    drinken: ["dronk", "dronken", "gedronken", "h"], spreken: ["sprak", "spraken", "gesproken", "h"], werken: ["werkte", "werkten", "gewerkt", "h"],
    leren: ["leerde", "leerden", "geleerd", "h"], lezen: ["las", "lazen", "gelezen", "h"], kijken: ["keek", "keken", "gekeken", "h"], weten: ["wist", "wisten", "geweten", "h"],
    komen: ["kwam", "kwamen", "gekomen", "z"], zien: ["zag", "zagen", "gezien", "h"], doen: ["deed", "deden", "gedaan", "h"], zeggen: ["zei", "zeiden", "gezegd", "h"],
    luisteren: ["luisterde", "luisterden", "geluisterd", "h"], openen: ["opende", "openden", "geopend", "h"], helpen: ["hielp", "hielpen", "geholpen", "h"],
    begrijpen: ["begreep", "begrepen", "begrepen", "h"], nemen: ["nam", "namen", "genomen", "h"], geven: ["gaf", "gaven", "gegeven", "h"], brengen: ["bracht", "brachten", "gebracht", "h"],
    sturen: ["stuurde", "stuurden", "gestuurd", "h"], missen: ["miste", "misten", "gemist", "h"],
    terugkomen: ["kwam terug", "kwamen terug", "teruggekomen", "z"], voelen: ["voelde", "voelden", "gevoeld", "h"],
    kopen: ["kocht", "kochten", "gekocht", "h"], maken: ["maakte", "maakten", "gemaakt", "h"], terugvinden: ["terugvond", "terugvonden", "teruggevonden", "h"],
    schrijven: ["schreef", "schreven", "geschreven", "h"], slapen: ["sliep", "sliepen", "geslapen", "h"], betalen: ["betaalde", "betaalden", "betaald", "h"],
    bellen: ["belde", "belden", "gebeld", "h"], vragen: ["vroeg", "vroegen", "gevraagd", "h"], halen: ["haalde", "haalden", "gehaald", "h"],
    krijgen: ["kreeg", "kregen", "gekregen", "h"], denken: ["dacht", "dachten", "gedacht", "h"], horen: ["hoorde", "hoorden", "gehoord", "h"],
    rijden: ["reed", "reden", "gereden", "hz"], lopen: ["liep", "liepen", "gelopen", "hz"], winnen: ["won", "wonnen", "gewonnen", "h"],
    vergeten: ["vergat", "vergaten", "vergeten", "hz"], bestellen: ["bestelde", "bestelden", "besteld", "h"], proberen: ["probeerde", "probeerden", "geprobeerd", "h"],
    praten: ["praatte", "praatten", "gepraat", "h"], wachten: ["wachtte", "wachtten", "gewacht", "h"], reizen: ["reisde", "reisden", "gereisd", "hz"],
    spelen2: null
  };
  delete NL_PAST.spelen2;
  var NL_OVT = {}, NL_PP = {}, PAST_MODE = null;
  Object.keys(NL_PAST).forEach(function (l) {
    var d = NL_PAST[l];
    NL_OVT[d[0]] = l; NL_OVT[d[1]] = l;
    if (d[2]) NL_PP[d[2]] = l;
  });
  // Verleden vormen van werkwoorden die hierboven ontbreken: uit de Nederlandse kolom van de gedeelde woordenlijst
  // (zin-lex-nl.js), alleen voor werkwoorden die deze module al kent. Eén keer, bij de eerste vertaling.
  var PAST_AANGEVULD = false;
  function vulPast() {
    if (PAST_AANGEVULD || typeof ZIN_LEX_NL === "undefined") return;
    PAST_AANGEVULD = true;
    // de Wiktionary-werkwoorden (zin-lex-groot.js) worden pas na deze module geladen: hier alsnog toevoegen
    if (typeof ZIN_LEX_GROOT !== "undefined" && ZIN_LEX_GROOT.NL_EXTRA) ZIN_LEX_GROOT.NL_EXTRA.forEach(function (x) {
      if (VERB[x[0]]) return;
      VERB[x[0]] = { es: x[3], p: x[4] };
      if (!FORM[x[0]]) FORM[x[0]] = x[0];
      if (!FORM[x[1]]) FORM[x[1]] = x[0];
      if (!FORM[x[2]]) FORM[x[2]] = x[0];
    });
    Object.keys(ZIN_LEX_NL.VERBS).forEach(function (k) {
      var e = ZIN_LEX_NL.VERBS[k], inf = e.inf;
      if (!inf || /\s/.test(inf) || !VERB[inf] || NL_PAST[inf] || !e.prt || !e.pp) return;
      // scheidbaar ("opruimen", "opgeruimd"): alleen de voltooide tijd, en alleen als de aaneengeschreven vorm bekend is ("opruim")
      if (e.sep) {
        var samen = e.pres ? e.sep + e.pres.split(" ")[0] : null;
        if (!samen || FORM[samen] !== inf) return;
        NL_PAST[inf] = [null, null, e.pp, e.aux === "z" ? "z" : "h", samen];
        if (!NL_PP[e.pp]) NL_PP[e.pp] = inf;
        return;
      }
      var t = e.prt.split(" ");
      // "ik ben/heb zijn naam vergeten": beide hulpwerkwoorden
      NL_PAST[inf] = [t[0], t[1], e.pp, inf === "vergeten" ? "hz" : (e.aux === "z" ? "z" : "h")];
      if (!NL_OVT[t[0]]) NL_OVT[t[0]] = inf;
      if (!NL_OVT[t[1]] && t[1] !== e.pp) NL_OVT[t[1]] = inf;   // "verloren" is ook het deelwoord
      if (!NL_PP[e.pp]) NL_PP[e.pp] = inf;
    });
  }
  var AUX_H = { heb: 1, hebt: 1, heeft: 1, hebben: 1 }, AUX_Z = { ben: 1, bent: 1, is: 1, zijn: 1 };
  function presTokenOf(lem) {
    var keys = Object.keys(FORM);
    for (var k = 0; k < keys.length; k++) if (FORM[keys[k]] === lem && !/_$/.test(keys[k])) return keys[k];
    return lem;
  }
  // "vinden" = gustar bij een mening ("ik vind het leuk"), maar encontrar bij "ik vind het boek" / "ik heb het gevonden"
  var VIND_MENING = /^(leuk|lekker|mooi|fijn|goed|slecht|prima|gek|raar|grappig|interessant|belangrijk|moeilijk|makkelijk|duur|goedkoop|saai|lelijk|erg|geweldig|top|niets|niks|van|dat|dit|zo|te|ook|ervan|daarvan|wat|hoe|moeilijk|makkelijk|interessant|saai|geweldig)$/;
  function vindRewrite(toks) {
    var cl = toks.map(function (t) { return t.replace(/[.,!?]/g, ""); });
    if (cl.some(function (w) { return VIND_MENING.test(w); })) return toks;
    var out = toks.slice(), changed = false;
    cl.forEach(function (w, i) {
      var rest = cl.slice(i + 1).filter(function (x) { return x !== "het"; }).length;
      var r = w === "gevonden" ? "teruggevonden" : (/^(vind|vindt|vinden)$/.test(w) && rest > 0 ? "terug" + w : null);
      if (r) { out[i] = r + toks[i].slice(w.length); changed = true; }
    });
    return changed ? out : toks;
  }
  function pastRewrite(toks) {
    PAST_MODE = null;
    toks = vindRewrite(toks);
    var clean = toks.map(function (t) { return t.replace(/[.,!?]/g, ""); });
    // "was" + lidwoord + één zelfstandig naamwoord (eventueel met een tijdsbepaling) = wassen in de tegenwoordige tijd ("ik was de auto vandaag")
    var wIdx = clean.indexOf("was");
    var wDet = wIdx + 1;
    while (wIdx >= 0 && /^(vandaag|elkedag|morgen|nu)$/.test(clean[wDet] || "")) wDet++;
    // alleen "ik was ..." of "was je ...": bij hij/zij/het is "was" altijd de verleden tijd van zijn ("zij was mijn lerares")
    var wasWassen = wIdx >= 0 && (clean[wIdx - 1] === "ik" || (wIdx === 0 && /^(je|jij)$/.test(clean[1] || "")));
    if (wasWassen && wIdx === 0 && /^(je|jij)$/.test(clean[1] || "")) { wDet = 2; while (/^(vandaag|elkedag|morgen|nu)$/.test(clean[wDet] || "")) wDet++; }
    if (wasWassen && /^(de|het|een|mijn|jouw|zijn|haar|onze|uw)$/.test(clean[wDet] || "")) {
      var restW = clean.slice(wDet + 1).filter(function (w) { return !/^(vandaag|elkedag|morgen|nu)$/.test(w); });
      if (restW.length === 1) { var outW = toks.slice(); outW[wIdx] = "wast" + toks[wIdx].slice(clean[wIdx].length); return outW; }
    }
    for (var i = 0; i < clean.length; i++) {
      // "vroeg" na een ander werkwoord ("ik werk vroeg") is een tijdswoord, geen verleden tijd van "vragen"
      if (NL_OVT[clean[i]] !== undefined && i > 0 && clean.slice(0, i).some(function (w) { return FORM[w] || AUX_H[w] || AUX_Z[w]; })) continue;
      if (NL_OVT[clean[i]] !== undefined && !FORM[clean[i]]) {
        var l = NL_OVT[clean[i]], out = toks.slice();
        // was/waren: de tegenwoordige vorm volgt het onderwerp (ik ben, jij bent, zij is, zij zijn), anders wordt "zij was" meervoud
        var zijnVorm = null;
        if (l === "zijn") {
          var onderw = clean[i - 1] || "", naW = clean[i + 1] || "";
          if (clean[i] === "waren") zijnVorm = "zijn";
          else if (onderw === "ik") zijnVorm = "ben";
          else if (/^(je|jij)$/.test(onderw) || (i === 0 && /^(je|jij)$/.test(naW))) zijnVorm = "bent";
          else if (i === 0 && naW === "ik") zijnVorm = "ben";
          else zijnVorm = "is";
        }
        out[i] = (zijnVorm || presTokenOf(l)) + toks[i].slice(clean[i].length);
        PAST_MODE = { lem: l, kind: "ovt" };
        return out;
      }
    }
    for (var a = 0; a < clean.length; a++) {
      if (!AUX_H[clean[a]] && !AUX_Z[clean[a]]) continue;
      for (var b = a + 1; b < clean.length; b++) {
        var pl = NL_PP[clean[b]];
        if (pl === undefined) continue;
        if (NL_PAST[pl][3] !== "hz" && (NL_PAST[pl][3] === "h") !== !!AUX_H[clean[a]]) continue;
        var o2 = toks.slice();
        var tailPunct = toks[b].slice(clean[b].length);
        o2[a] = (NL_PAST[pl][4] || presTokenOf(pl)) + toks[a].slice(clean[a].length);
        o2.splice(b, 1);
        if (tailPunct && o2.length) o2[o2.length - 1] = o2[o2.length - 1].replace(/[.,!?]+$/, "") + tailPunct;
        PAST_MODE = { lem: pl, kind: "perf" };
        return o2;
      }
    }
    return toks;
  }
  var HABER_ES = ["he", "has", "ha", "hemos", "han", "han"];
  function pastConj(lem, v, p) {
    // wederkerend ("me levanto"): het wederkerend voornaamwoord blijft ervoor ("me he levantado", "me levanté")
    var refl = v && v.p && /^(me|te|se|nos|os) /.exec(v.p[p] || "");
    var kale = pastConjKaal(lem, v && refl ? Object.assign({}, v, { es: String(v.es || "").replace(/se$/, "") }) : v, p);
    return kale && refl ? refl[1] + " " + kale : kale;
  }
  function pastConjKaal(lem, v, p) {
    var zp = [0, 1, 2, 3, 5, 5][p];
    if (PAST_MODE.kind === "perf") {
      if (lem === "moeten" || !v.es || typeof ZINC === "undefined" || !ZINC.esPP) return null;
      var pp = null; try { pp = ZINC.esPP(v.es); } catch (e) { pp = null; }
      return pp ? HABER_ES[p] + " " + pp : null;
    }
    if (lem === "moeten") return ["tuve que", "tuviste que", "tuvo que", "tuvimos que", "tuvieron que", "tuvieron que"][p];
    if (typeof ZINC === "undefined" || !ZINC.esForm) return null;
    var f = null; try { f = ZINC.esForm(v.es, "pret", zp); } catch (e) { f = null; }
    return f;
  }

  // "de bus komt aan" = llega (aankomen); "hoe kom ik bij/naar het station" = ¿cómo llego a ...?
  function aankomenRewrite(toks) {
    var KOM = { kom: "aankom", komt: "aankomt", komen: "aankomen" };
    var iK = -1, i;
    for (i = 0; i < toks.length; i++) { var t0 = toks[i].replace(/[.,!?]/g, ""); if (KOM[t0] !== undefined) { iK = i; break; } }
    if (iK < 0) return toks;
    var out = toks.slice(), j = out.lastIndexOf("aan");
    if (j > iK && j === out.length - 1) {                       // ... komt ... aan
      out[iK] = KOM[out[iK].replace(/[.,!?]/g, "")];
      out.splice(j, 1);
      return out;
    }
    var nx = out.slice(iK + 1).filter(function (w) { return !SUBJ[w.replace(/[.,!?]/g, "")] && w !== "ik"; })[0];
    if (out[0] === "hoe" && iK === 1 && /^(bij|naar|daar|er|hier|thuis)/.test(String(nx || "").replace(/[.,!?]/g, ""))) {
      out[iK] = KOM[out[iK].replace(/[.,!?]/g, "")];
      for (i = iK + 1; i < out.length; i++) if (out[i] === "bij") out[i] = "naar";
      var ti = out.indexOf("thuis"); if (ti > 0) out.splice(ti, 1, "naar", "huis");   // "aankomen thuis" = llegar a casa
    }
    return out;
  }

  // Scheidbaar werkwoord met het deeltje achteraan ("Ik stap vandaag uit", "Hij stapt elke dag uit"): deeltje voor de stam, zodat het werkwoord uit EXTRA_VERBS gevonden wordt
  var SEP_OBJ = { uit: ["leg", "legt"], af: ["maak", "maakt"], mee: ["neem", "neemt"] };
  var SEP_DEEL = [["open", ["ga", "gaat", "gaan"]], ["dicht", ["ga", "gaat", "gaan"]], ["mee", ["neem", "neemt"]], ["wakker", ["word", "wordt"]], ["uit", ["stap", "stapt", "ga", "gaat", "leg", "legt"]], ["in", ["stap", "stapt"]], ["af", ["sla", "slaat", "maak", "maakt", "spreek", "spreekt", "spreken"]], ["over", ["steek", "steekt", "stap", "stapt"]], ["op", ["ruim", "ruimt", "sta", "staat"]], ["terug", ["kom", "komt", "bel", "belt"]], ["schoon", ["maak", "maakt"]], ["om", ["draai", "draait"]]];
  var SEP_TIJD = { vorigeweek: 1, volgendeweek: 1, vorigjaar: 1, volgendjaar: 1, dezeweek: 1, morgenochtend: 1, overmorgen: 1, vandaag: 1, morgen: 1, nu: 1, elke: 1, dag: 1, elkedag: 1, elkeweek: 1, elkemiddag: 1, elkeochtend: 1, vanochtend: 1, vanavond: 1, altijd: 1, vaak: 1, nooit: 1, soms: 1, vroeg: 1 };
  // Een kloktijd mag ook tussen werkwoord en deeltje staan: "ik sta om zeven uur op", "ik sta om half acht op"
  var SEP_KLOK = { om: 1, uur: 1, half: 1, kwart: 1, over: 1, voor: 1 };
  function sepRewrite(toks) {
    if (toks.length < 2) return toks;
    var out = toks.slice(), last = out[out.length - 1].replace(/[.,!?]/g, "");
    var deel = SEP_DEEL.filter(function (d) { return d[0] === last; })[0];
    if (!deel) return toks;
    for (var k = out.length - 2; k >= 0; k--) {
      var w = out[k].replace(/[.,!?]/g, "");
      if (deel[1].indexOf(w) >= 0) {
        // tussen het werkwoord en het deeltje mag alleen een tijdsbepaling staan (geen voorwerp: "stap de bus uit")
        var tusW = out.slice(k + 1, out.length - 1).map(function (x) { return x.replace(/[.,!?]/g, "").toLowerCase(); });
        var klok = tusW.indexOf("om") >= 0;
        // ook het onderwerp in een vraag ("Wanneer spreken we af?") en "met + persoon" ("Ik spreek met hem af")
        var metP = { hem: 1, haar: 1, jou: 1, je: 1, mij: 1, me: 1, ons: 1, jullie: 1, hen: 1, ze: 1, u: 1 };
        var tussen = tusW.every(function (x, xi) { return SEP_TIJD[x] || SUBJ[x] || (klok && (SEP_KLOK[x] || NUM[x] !== undefined)) || (x === "met" && metP[tusW[xi + 1]]) || (tusW[xi - 1] === "met" && metP[x])
          // onderwerp na het werkwoord in een vraag: "Wanneer gaat het museum open?"
          || (/^(de|het|een|mijn|je|jouw|zijn|haar|onze|ons|hun|die|deze|dat|dit)$/.test(tusW[0]) && tusW.length <= 3 && xi < 3); });
        // een voorwerp ertussen mag bij uitleggen, afmaken en meenemen: "ik leg de opdracht uit" -> "ik uitleg de opdracht"
        if (!tussen && !(SEP_OBJ[last] && SEP_OBJ[last].indexOf(w) >= 0)) return toks;
        out[k] = last + w;
        out.pop();
        return out;
      }
    }
    return toks;
  }

  // Persoonlijke "a" op het eind: alleen als een werkwoord uit A_PERSONAL_V en een persoonlijk onderwerp (ik, je, we...) in de Nederlandse zin staan
  // "Ik wil naar huis" = "Ik wil naar huis gaan" (Quiero ir a casa): modaal werkwoord + naar zonder tweede werkwoord
  // "mag naar buiten" = "mag uitgaan" (salir); alleen bij een modaal, zodat "ik ga naar buiten" ongemoeid blijft
  function buitenNaarUit(text) {
    return /\b(mag|mogen|moet|moeten|wil|willen|kan|kunnen)\b/i.test(text) ? String(text).replace(/\bnaar buiten\b/gi, "uitgaan") : text;
  }
  function modalNaar(text) {
    var m = /^(.*?\b(?:wil|wilt|willen|kan|kun|kunt|kunnen|moet|moeten|mag|mogen)\b(?: (?:je|jij|u|ik|we|wij|jullie|hij|zij|ze|graag|nu|echt|even))*) naar (.+?)([.?!]*)$/i.exec(String(text).trim());
    if (!m) return text;
    var last = m[2].split(" ").pop().toLowerCase();
    if (/en$/.test(last) && !/^(buiten|boven|binnen|beneden|achteren|voren|bijen|steden)$/.test(last) && !/^(de|het|een)$/.test(m[2].split(" ")[0]) || /(^| )gaan( |$)/.test(m[2])) return text;
    return m[1] + " naar " + m[2] + " gaan" + m[3];
  }
  var A_SUBJ = /^(ik|je|jij|u|we|wij|jullie|hij|zij|ze)$/;
  var NAMES = {}, CAPS = {};   // voornamen in de huidige zin (hoofdletter, niet in het woordenboek)
  function findNames(text, dict) {
    NAMES = {}; CAPS = {};
    var raw = String(text).replace(/[¿¡]/g, "").split(/\s+/).filter(Boolean);
    raw.forEach(function (w, i) {
      var c = w.replace(/[.,!?;:]+$/g, ""), lc = c.toLowerCase();
      if (i > 0 && /^[A-ZÀ-Þ][a-zà-ÿ'-]+$/.test(c) && dict[lc] !== undefined && !/\s/.test(dict[lc]) && PROPER[lc] === undefined && !FORM[lc] && /^(Parijs|Londen|Berlijn|Rome|Brussel|Lissabon|Amsterdam|Rotterdam|Barcelona|Madrid|Sevilla|Valencia|Wenen|Praag|Athene|Moskou|Peking|Tokio|Nederland|Spanje|Duitsland|Frankrijk|Engeland|Italië|Portugal|België|Europa|Amerika|Afrika|Azië|Mexico|Argentinië|Colombia|Chili|Peru|Cuba|Marokko|Turkije|Griekenland|Zwitserland|Oostenrijk|Polen|Zweden|Noorwegen|Denemarken|Ierland|Schotland)$/.test(c)) CAPS[lc] = true;
      if (!/^[A-ZÀ-Þ][a-zà-ÿ'-]+$/.test(c) || dict[lc] !== undefined || PROPER[lc] !== undefined || FORM[lc] || NL_PP[lc] || POSS[lc] !== undefined || /^(ik|je|jij|u|we|wij|jullie|hij|zij|ze|het|de|een|dit|dat|die|wat|waar|wie|hoe|wanneer|waarom|welke|is|zijn|ben|heb|ga|kan|mag|wil|moet|doe|zie|ken|bel|help|hou|mijn|jouw|uw|ons|onze|nee|ja)$/.test(lc)) return;
      if (i === 0 && !(raw[1] && (FORM[raw[1].toLowerCase()] || NL_PP[raw[1].toLowerCase()]))) return;
      NAMES[lc] = c;
    });
  }
  var NLDUR_U = { jaar: "jaar", jaren: "jaar", maand: "maand", maanden: "maand", week: "week", weken: "week", dag: "dag", dagen: "dag", uur: "uur", uren: "uur", minuut: "minuut", minuten: "minuut" };
  (function () {
    var N = { een: 1, twee: 2, drie: 3, vier: 4, vijf: 5, zes: 6, zeven: 7, acht: 8, negen: 9, tien: 10 };
    var ESN = ["", "un", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez"];
    var U = { jaar: ["año", "años", "m"], maand: ["mes", "meses", "m"], week: ["semana", "semanas", "f"], dag: ["día", "días", "m"], uur: ["hora", "horas", "f"], minuut: ["minuto", "minutos", "m"] };
    Object.keys(N).forEach(function (n) { Object.keys(U).forEach(function (u) {
      var k = N[n], w = (k === 1 ? (U[u][2] === "f" ? "una" : "un") : ESN[k]) + " " + U[u][k === 1 ? 0 : 1];
      TIME["aldur" + n + u] = "desde hace " + w; TIME["lgdur" + n + u] = "durante " + w;
    }); });
  })();
  // Vaste dingen uit meerdere woorden worden vóór het vertalen één woord, zodat de regels ze als geheel zien
  var PHRASE_1W = [
    [/\b(elke|iedere) dag\b/gi, "elkedag"], [/\b(elke|iedere) week\b/gi, "elkeweek"],
    [/\belke ochtend\b/gi, "elkeochtend"],
    // "tot laat" = hasta tarde; "(heb) lang gewacht" = mucho tiempo (niet "largo")
    // "al een jaar" = desde hace un año, "twee uur lang" = durante dos horas (achteraan in de zin, waar de tijdsbepalingen staan)
    [/\bal (een|twee|drie|vier|vijf|zes|zeven|acht|negen|tien) (jaar|jaren|maand|maanden|week|weken|dag|dagen|uur|uren|minuut|minuten)\b([^.?!]*)/gi, function (m, n, u, r) { return r.trim() + " aldur" + n.toLowerCase() + NLDUR_U[u.toLowerCase()]; }],
    [/\b(een|twee|drie|vier|vijf|zes|zeven|acht|negen|tien) (jaar|jaren|maand|maanden|week|weken|dag|dagen|uur|uren|minuut|minuten) lang\b([^.?!]*)/gi, function (m, n, u, r) { return r.trim() + " lgdur" + n.toLowerCase() + NLDUR_U[u.toLowerCase()]; }],
    [/\btot laat\b/gi, "totlaat"], [/\blang (?=ge\w+(?:d|t|en)\b)/gi, "langetijd "],
    // "elke zaterdag" = todos los sábados
    [/\b(elke|iedere) (maandag|dinsdag|woensdag|donderdag|vrijdag|zaterdag|zondag)\b/gi, function (m, e, d) { return "elke" + d.toLowerCase(); }],
    [/\bvorige week\b/gi, "vorigeweek"], [/\bvolgende week\b/gi, "volgendeweek"], [/\bvorig jaar\b/gi, "vorigjaar"], [/\bvolgend jaar\b/gi, "volgendjaar"],
    [/\bvorige maand\b/gi, "vorigemaand"], [/\bvolgende maand\b/gi, "volgendemaand"], [/\bde hele dag\b/gi, "heledag"], [/\bdeze week\b/gi, "dezeweek"], [/\bdit jaar\b/gi, "ditjaar"],
    // "ik ga (om elf uur) naar bed" = acostarse: werkwoord en "naar bed" worden één werkwoord
    [/\b(ik|je|jij|u|hij|zij|ze|we|wij|jullie)\s+(ga|gaat|gaan)\s+((?:[^\s.?!]+\s+){0,4}?)naar bed\b/gi, function (m, subj, v, mid) { return subj + " naarbed" + v.toLowerCase() + (mid ? " " + mid.trim() : ""); }], [/\belke middag\b/gi, "elkemiddag"],
    [/\belke avond\b/gi, "elkeavond"], [/\belke nacht\b/gi, "elkeavond"],
    // "kom je terug" / "ik kom morgen terug" -> terugkomen (vuelvo, vuelves ...)
    [/\b(kom|komt|komen)\s+((?:je|jij|u|ik|hij|zij|ze|we|wij|jullie)\s+)?terug\b/gi, function (m, v, subj) { return "terug" + v.toLowerCase() + (subj ? " " + subj.trim() : ""); }],
    // "ik voel me moe" = "ik ben moe" (Spaans: estoy cansado); "hoe voel je je?" = "hoe ben je?"
    // "hoe voel jij je" = "hoe gaat het" (Spaans: ¿cómo estás?)
    [/\bhoe voel(?:t)? (?:jij|je|u|jullie|hij|zij|ze|we|wij) (?:je|zich|jou|me|mij|ons|jullie)\b/gi, "hoe gaat het"],
    // "ik voel me moe" = "ik ben moe" (Spaans: estoy cansado); "ik voel me goed" blijft de vaste zin "Me siento bien"
    [/\b(ik|je|jij|u|hij|zij|ze|we|wij|jullie)\s+voel(?:t)?\s+(?:me|mij|je|jou|zich|ons|u)\s+(?!goed\b)/gi, function (m, subj) { return subj + " " + ({ ik: "ben", je: "ben", jij: "ben", u: "bent", hij: "is", zij: "is", ze: "zijn", we: "zijn", wij: "zijn", jullie: "zijn" })[subj.toLowerCase()] + " "; }]
  ];
  // Tijdsbepaling vooraan met omgekeerde volgorde ("Morgen werk ik", "Vorige week was ik ziek"):
  // terugzetten naar de gewone volgorde ("Ik werk morgen", "Ik was vorige week ziek"), die de regels wel kennen.
  var TIJD_VOOR = /^(\s*)(vandaag|morgen|gisteren|straks|later|elkedag|elkeweek|elkeochtend|elkeavond|elke(?:maan|dins|woens|donder|vrij|zater|zon)dag|vorigeweek|volgendeweek|vorigjaar|volgendjaar|vorigemaand|volgendemaand|dezeweek|ditjaar|morgenochtend|overmorgen|eergisteren|vanavond|vanochtend|vanmiddag|heledag),?\s+(\S+)\s+(ik|je|jij|u|hij|zij|ze|we|wij|jullie|het)\b(.*)$/i;
  var JE_VORM = { ben: "bent", heb: "hebt", kan: "kunt", kun: "kunt", wil: "wilt", zal: "zult", ga: "gaat", sta: "staat", doe: "doet", zie: "ziet", kom: "komt", mag: "mag", moet: "moet", was: "was", had: "had" };
  function tijdVoorTerug(t) {
    if (/\?/.test(t)) return t;
    var m = TIJD_VOOR.exec(t);
    if (!m || FORM[m[3].toLowerCase()] === undefined && !/^(was|waren|had|hadden|ging|gingen|kon|konden|moest|moesten|wilde|wilden|ben|bent|is|zijn|heb|hebt|heeft|hebben|regent|regende|sneeuwt|sneeuwde|gaat)$/i.test(m[3])) return t;
    var v = m[3], subj = m[4];
    if (/^(je|jij)$/i.test(subj) && !/t$/i.test(v)) v = JE_VORM[v.toLowerCase()] || (/^(was|had|ging|kon|moest|wilde)$/i.test(v) ? v : v + "t");
    return m[1] + subj.charAt(0).toUpperCase() + subj.slice(1) + " " + v.toLowerCase() + " " + m[2].toLowerCase() + m[5];
  }
  // Weer in alle tijden: "het regende gisteren", "het heeft de hele dag geregend", "het gaat morgen sneeuwen"
  function nlWeer(t) {
    var m = /^\s*het\s+(.+?)\s*[.!]*\s*$/i.exec(String(t || ""));
    if (!m) return null;
    var w = m[1].toLowerCase().split(/\s+/), vEs = null, rest = [];
    var V = { regent: "llueve", regende: "llovió", sneeuwt: "nieva", sneeuwde: "nevó" }, PP = { geregend: "ha llovido", gesneeuwd: "ha nevado" };
    if (V[w[0]]) { vEs = V[w[0]]; rest = w.slice(1); }
    else if (w[0] === "heeft" && PP[w[w.length - 1]]) { vEs = PP[w[w.length - 1]]; rest = w.slice(1, -1); }
    else if (w[0] === "gaat" && /^(regenen|sneeuwen)$/.test(w[w.length - 1])) { vEs = "va a " + (w[w.length - 1] === "regenen" ? "llover" : "nevar"); rest = w.slice(1, -1); }
    else return null;
    var X = { vandaag: "hoy", gisteren: "ayer", morgen: "mañana", nu: "ahora", heledag: "todo el día", veel: "mucho", hard: "mucho",
      elkedag: "todos los días", vorigeweek: "la semana pasada", dezeweek: "esta semana", vanavond: "esta noche", vanochtend: "esta mañana" };
    var delen = [], neg = false;
    for (var i = 0; i < rest.length; i++) { if (rest[i] === "niet") { neg = true; continue; } if (X[rest[i]] === undefined) return null; delen.push(X[rest[i]]); }
    var s = (neg ? "no " : "") + vEs + (delen.length ? " " + delen.join(" ") : "");
    return s.charAt(0).toUpperCase() + s.slice(1) + ".";
  }
  // Losse naamwoordgroep bij bestellen: "Twee koffie, alsjeblieft", "Een biertje, graag", "De rekening, alsjeblieft"
  var NL_GETAL_W = { twee: 2, drie: 3, vier: 4, vijf: 5, zes: 6, zeven: 7, acht: 8, negen: 9, tien: 10 };
  function nlFragment(text, dict) {
    var t = String(text || "").trim().replace(/[.!]+$/, "");
    if (/\?/.test(t)) return null;
    var m = /^(.+?)\s*(?:,\s*|\s+)(alsjeblieft|alstublieft|graag)$/i.exec(t), body = m ? m[1] : t;
    var words = body.toLowerCase().replace(/,/g, " ").split(/\s+/).filter(Boolean);
    if (!words.length || words.length > 4) return null;
    if (!m && !/^(een|twee|drie|vier|vijf|zes|zeven|acht|negen|tien)$/.test(words[0])) return null;
    var w2 = words.map(function (w, i) { return i === words.length - 1 && /tje$/.test(w) && dict[w] === undefined && /^(bier|wijn|cola|sap)$/.test(w.replace(/tje$/, "")) ? w.replace(/tje$/, "") : w; });
    var es = null;
    // meervoud of verkleinwoord terug naar het woord in de lijst: "biertjes" -> bier, "broodjes" -> brood
    if (w2.length === 2 && dict[w2[1]] === undefined) {
      // verkleinwoord alleen bij drankjes ("biertjes" = bier); "broodjes" is geen "brood"
      var kand = [w2[1].replace(/s$/, ""), w2[1].replace(/en$/, ""), w2[1].replace(/tjes?$/, "")];
      for (var ki = 0; ki < kand.length; ki++) if (dict[kand[ki]] !== undefined && (ki < 2 || /^(bier|wijn|cola|sap)$/.test(kand[ki]))) { w2[1] = kand[ki]; break; }
    }
    if (NL_GETAL_W[w2[0]] && w2.length === 2 && dict[w2[1]] !== undefined && !/\s/.test(dict[w2[1]])) {
      var ez = dict[w2[1]];
      es = ["", "", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez"][NL_GETAL_W[w2[0]]] + " " + ez;
    } else {
      var n = np(w2, 0, dict);
      if (!n || n.end !== w2.length || !n.s) return null;
      es = n.s;
    }
    if (NL_GETAL_W[w2[0]] && !/s$/.test(es)) es = es.replace(/(\S+)$/, function (x) { return /[aeiouéá]$/.test(x) ? x + "s" : x + "es"; });
    return es.charAt(0).toUpperCase() + es.slice(1) + (m ? ", por favor." : ".");
  }
  function phrases1w(text) {
    var t = String(text);
    PHRASE_1W.forEach(function (p) { t = t.replace(p[0], p[1]); });
    return tijdVoorTerug(t);
  }
  // Losse getallen (0-99) als woord: de vertaler kent "twaalf", niet "12". Tijden met een dubbele punt (12:30) blijven staan.
  var NL_GETAL = ["nul", "een", "twee", "drie", "vier", "vijf", "zes", "zeven", "acht", "negen", "tien", "elf", "twaalf", "dertien", "veertien", "vijftien", "zestien", "zeventien", "achttien", "negentien"];
  var NL_TIEN = ["", "", "twintig", "dertig", "veertig", "vijftig", "zestig", "zeventig", "tachtig", "negentig"];
  function getalNl(n) {
    if (n < 20) return NL_GETAL[n];
    var e = n % 10, t = NL_TIEN[Math.floor(n / 10)];
    if (!e) return t;
    var w = NL_GETAL[e];
    return w + (/[e]$/.test(w) ? "ën" : "en") + t;
  }
  function cijfersNl(text) {
    return String(text).replace(/(^|[^\d:.,])(\d{1,2})(?![\d:.,]\d)/g, function (m0, voor, d) { return voor + getalNl(parseInt(d, 10)); });
  }
  // "Is er een supermarkt in de buurt?" / "Er is geen wifi." -> hay (Spaans "er is" = hay, nooit "allí es")
  var ER_PLEK = { "in de buurt": "cerca", "hier in de buurt": "cerca", "dichtbij": "cerca", "hier": "aquí", "hier ergens": "por aquí", "ergens": "por aquí" };
  function erIsZin(text, dict) {
    var t = String(text || "").trim(), q = /\?\s*$/.test(t);
    var m = /^(?:is er|er is)\s+(?:(hier|ook|nog)\s+)?(een|geen)?\s*([a-zà-ÿ_'-]+)(?:\s+(in de buurt|hier in de buurt|dichtbij|hier ergens|hier|ergens))?\s*[?.!]?$/i.exec(t);
    if (!m || (!q && !/^er is/i.test(t))) return undefined;
    var w = m[3].toLowerCase(), es = dict[w];
    if (!es || /\s/.test(es) || Object.prototype.hasOwnProperty.call(VERB, es)) return undefined;
    var g = isFem(es) ? "f" : "m";
    // "geen" -> "no hay" + woord ("No hay wifi"); "een" -> un/una
    var det = m[2] && m[2].toLowerCase() === "een" ? (g === "f" ? "una " : "un ") : "";
    var plek = m[4] ? " " + ER_PLEK[m[4].toLowerCase()] : (m[1] && m[1].toLowerCase() === "hier" ? " aquí" : "");
    var neg = m[2] && m[2].toLowerCase() === "geen" ? "no " : "";
    var zin = neg + "hay " + det + es + plek;
    return q ? "¿" + zin.charAt(0).toUpperCase() + zin.slice(1) + "?" : zin.charAt(0).toUpperCase() + zin.slice(1) + ".";
  }
  function translate(text, dict, gen) {
    if (typeof text === "string" && /\d/.test(text)) text = cijfersNl(text);
    // "Mijn broer is te laat" / "komt te laat" = llega tarde: herschrijf naar "komt laat aan"
    if (typeof text === "string" && !/^\s*(het|dat|dit)\s+(is|was)\b|^\s*(is|was)\s+(het|dat|dit)\b/i.test(text)) {
      var KOMT = { ben: "kom", bent: "komt", is: "komt", zijn: "komen", was: "kwam", waren: "kwamen", kom: "kom", komt: "komt", komen: "komen", kwam: "kwam", kwamen: "kwamen" };
      text = text.replace(/\b(ben|bent|is|zijn|kom|komt|komen)\b(\s+(?:je|jij|u|hij|zij|ze|we|wij|jullie)\s+|\s+)te laat(\s*[.!?]?\s*)$/i, function (m0, v, mid, end) {
        var nv = KOMT[v.toLowerCase()]; if (v.charAt(0) !== v.charAt(0).toLowerCase()) nv = nv.charAt(0).toUpperCase() + nv.slice(1);
        return nv + mid + "laat aan" + end;
      });
    }
    if (typeof text === "string" && dict) { var erEs = erIsZin(text, dict); if (erEs !== undefined) return erEs; }
    // In- en uitstappen ("ik stap de bus uit" = bajo del autobús, "stap je in de trein?" = ¿subes al tren?)
    // en de trap op/af ("ik ga de trap op" = subo las escaleras). Ook met omgekeerde volgorde, een tijd of "niet".
    if (typeof text === "string") {
      var vtEs = stapZin(text);
      if (vtEs !== undefined) return vtEs;
    }
    // Bijzin met "dat"/"of" na het hoofdwerkwoord ("hij zegt dat ik kom", "ik weet niet of hij komt"):
    // vertaal beide delen los en koppel met "que"/"si". Bij willen/vragen/hopen dat hoort een subjunctief: dan liever niets.
    if (typeof text === "string" && !arguments[3]) {
      var bz = /^(.+?)\s+(dat|of)\s+(ik|jij|je|hij|zij|ze|we|wij|jullie|u|het)\s+(.+?)\s*([.!?]?)\s*$/i.exec(text.trim());
      if (bz && bz[1].split(/\s+/).length >= 2 && !/[,]/.test(bz[1])) {
        if (/\b(wil|wilt|willen|vraag|vraagt|vragen|hoop|hoopt|hopen|wens|wenst|zorg|zorgt)\b/i.test(bz[1])) return null;
        var bw = bz[4].split(/\s+/), bv = bw.pop();
        var hoofd = translate(bz[1] + ".", dict, gen, true), bij = translate(bz[3] + " " + bv + (bw.length ? " " + bw.join(" ") : "") + ".", dict, gen, true);
        if (!hoofd || !bij) return null;
        var bijL = bij.replace(/[.!?]+$/, "");
        bijL = /^(Yo|Tú|Él|Ella|Usted|Nosotros|Ellos)\b/.test(bijL) ? bijL.charAt(0).toLowerCase() + bijL.slice(1) : bijL.charAt(0).toLowerCase() + bijL.slice(1);
        return hoofd.replace(/[.!?]+$/, "") + (bz[2].toLowerCase() === "of" ? " si " : " que ") + bijL + (bz[5] === "?" ? "?" : ".");
      }
    }
    // Homoniemen met vaste zin (stem, vak): dezelfde tabel als in zin-in.js
    var hk = String(text || "").toLowerCase().replace(/[.!?]+$/, "").replace(/\s+/g, " ").trim();
    var HM = { "ik geef mijn stem": "Doy mi voto.", "zijn stem is mooi": "Su voz es bonita.", "ik hoor zijn stem": "Oigo su voz.", "ik strijk de was": "Plancho la ropa.", "de stem van de zanger is mooi": "La voz del cantante es bonita.", "het vak is vol": "El compartimento está lleno.", "ik heb wiskunde als vak": "Tengo matemáticas como asignatura.", "wiskunde is een leuk vak": "Matemáticas es una asignatura divertida." };
    if (HM.hasOwnProperty(hk)) return HM[hk];
    // "dag" op zichzelf is de begroeting (adiós); in een zin is het het zelfstandig naamwoord (día)
    if (typeof text === "string" && /^\s*dag\s*[.!]*\s*$/i.test(text)) return "Adiós.";
    // hopen-zinnen ("hoop dat …", "hoop op …") kan het Spaans nog niet goed bouwen: liever niets dan onzin
    if (typeof text === "string" && /^\s*(ik|hij|zij|wij|jij) hoop(t|en)? (dat|op) /i.test(text)) return null;
    // Weersituatie met tijdsbepaling achteraan ("Het regent vandaag"): de weerzin uit zin-in.js (ZIN) vertalen, daarna de tijdsbepaling
    // Weerwerkwoord met een persoonsvorm als onderwerp ("Ik regent vandaag") is geen Nederlands: liever niets dan onzin
    if (typeof text === "string" && /^\s*(ik|jij|hij|zij|wij|jullie)\s+(regent|sneeuwt|waait|hagelt|onweert|vriest|dooit)\b/i.test(text)) return null;
    // Smaakzin: "de soep smaakt lekker" = "de soep is lekker" (Spaans: es rica), ook met een tijdsbepaling
    // "die broek is niet mijn smaak" = "ese pantalón no es mi estilo" (smaak = voorkeur)
    var smZ = /^\s*(die|dit|dat|deze) (broek|jurk) is niet mijn smaak\s*[.!?]*\s*$/i.exec(String(text || ""));
    if (smZ) return { broek: "Ese pantalón no es mi estilo.", jurk: "Ese vestido no es mi estilo." }[smZ[2].toLowerCase()];
    // "de soep smaakt (vandaag) naar tomaat" = la sopa sabe a tomate; "de soep gaat lekker smaken" = la sopa va a saber bien
    var smN = /^\s*(.+?) smaakt (?:(vandaag|elke dag) )?naar (\w+)\s*[.!?]*\s*$/i.exec(String(text || ""));
    var smG = /^\s*(.+?) gaat lekker smaken(?: (vandaag|elke dag))?\s*[.!?]*\s*$/i.exec(String(text || ""));
    var ESTIJD = { vandaag: "hoy", "elke dag": "todos los días" };
    if (smN || smG) {
      var mm = smN || smG, subjN = mm[1];
      var subjEsN = translate(subjN + " is goed.", dict, gen);
      if (!subjEsN) return null;
      subjEsN = subjEsN.replace(/\s+(es|está)\s+\S+\.$/, "");
      var tEs = ESTIJD[(smN ? mm[2] : mm[2]) || ""] || "";
      if (smN) {
        var nES = dict[mm[3].toLowerCase()];
        if (!nES) return null;
        return subjEsN + " sabe a " + nES + (tEs ? " " + tEs : "") + ".";
      }
      return subjEsN + " va a saber bien" + (tEs ? " " + tEs : "") + ".";
    }
var smk = /^\s*(.+?) smaakt (?:(vandaag|elke dag|morgen|nu) )?(lekker|goed|zout|zoet|bitter|zuur)(?: (vandaag|elke dag|morgen|nu))?\s*[.!?]*\s*$/i.exec(String(text || ""));
    if (smk) smk = [smk[0], smk[1], smk[3], smk[2] || smk[4] || ""];
    if (smk && smk[1].split(" ").length <= 2 && (/^(de|het|dit|dat|deze|die|mijn|jouw|zijn|haar)\b/i.test(smk[1]))) {
      // alleen lekker/goed: voor zout e.d. geeft het Spaans nog een verkeerd woord ("sal"), dus dan liever niets
      if (!/^(lekker|goed)$/i.test(smk[2])) return null;
      return translate(smk[1] + " is " + smk[2] + (smk[3] ? " " + smk[3] : "") + ".", dict, gen);
    }
    var wtm = /^\s*(het (?:regent|sneeuwt|waait|hagelt|onweert|vriest|dooit|gebeurt|gaat (?:regenen|sneeuwen|waaien|gebeuren)))(?:\s+(vandaag|elke dag|morgen|nu))?\s*[.!?]*\s*$/i.exec(String(text || ""));
    if (wtm && typeof ZIN !== "undefined") {
      var wb = ZIN.translate(wtm[1] + ".", "nl", "es", gen);
      var wtj = wtm[2] ? { vandaag: "hoy", "elke dag": "todos los días", morgen: "mañana", nu: "ahora" }[wtm[2].toLowerCase()] : null;
      if (typeof wb === "string" && !wtm[2]) return wb;
      if (typeof wb === "string" && wtj) return wb.replace(/[.!?]+$/, "") + " " + wtj + ".";
    }
    text = phrases1w(text);
    var weer = nlWeer(text);
    if (weer) return weer;
    findNames(text, dict);
    text = buitenNaarUit(modalNaar(text));
    var r = translateCore(text, dict, gen);
    if (!r) r = nlFragment(text, dict);
    if (!r) {
      var mg = /^\s*ik wil graag(?: (.+?))?\s*[.!?]*\s*$/i.exec(String(text));
      if (mg) {
        var inner = translateCore("ik wil" + (mg[1] ? " " + mg[1] : ""), dict, gen);
        if (typeof inner === "string") return inner.replace(/[.!?]+$/, "") + ", por favor.";
      }
    }
    if (!r || typeof r !== "string") return r;
    var tk = String(text).toLowerCase().replace(/[.,!?¿¡]/g, " ").split(/\s+/).filter(Boolean);
    var verbHit = tk.some(function (w) { var l = FORM[w] || NL_PP[w] || NL_OVT[w]; return l && A_PERSONAL_V[l]; });
    if (!verbHit || !tk.some(function (w) { return A_SUBJ.test(w); })) return r;
    var nmK = Object.keys(NAMES);
    for (var ni = 0; ni < nmK.length; ni++) {
      var rxN = new RegExp("(^|[¿ ])(" + NAMES[nmK[ni]] + ")(?![A-Za-zÀ-ÿ])");
      var mN = rxN.exec(r);
      if (mN) {
        var beforeN = r.slice(0, mN.index + mN[1].length);
        if (beforeN.trim() && beforeN.trim() !== "¿" && !/(^|\s)(a|de|con|para|en|por|sin|sobre|desde|hasta|entre)\s*$/i.test(beforeN)) r = beforeN + "a " + r.slice(mN.index + mN[1].length);
      }
    }
    var m = /(^|[¿ ])((?:el|la|los|las|mi|mis|tu|tus|su|sus|nuestro|nuestra|nuestros|nuestras|un|una|unos|unas|este|esta|estos|estas|ese|esa|esos|esas) (?:[a-záéíóúñ]+ )?(?:padre|madre|padres|hermano|hermana|hermanos|hermanas|hijo|hija|hijos|hijas|amigo|amiga|amigos|amigas|chico|chica|chicos|chicas|niño|niña|niños|niñas|hombre|mujer|hombres|mujeres|médico|médica|profesor|profesora|maestro|maestra|jefe|jefa|abuelo|abuela|esposo|esposa|marido|vecino|vecina|policía|camarero|camarera|señor|señora|doctor|doctora|colega|compañero|compañera|tío|tía|primo|prima|bebé|persona|personas|novio|novia|vecinos|colegas|compañeros|profesores|médicos))(?![a-záéíóúñ])/.exec(r);
    if (!m || m.index === 0 && !/^¿/.test(r) && m[1] === "") {
      return r;
    }
    var before = r.slice(0, m.index + m[1].length);
    if (/(^|\s)(a|al|de|del|con|para|en|por|sin|sobre|desde|hasta|entre)\s*$/i.test(before) || before.trim() === "" || before.trim() === "¿") return r;
    var det = m[2].split(" ")[0].toLowerCase();
    var fixed = det === "el" ? "al " + m[2].slice(3) : "a " + m[2];
    return before + fixed + r.slice(m.index + m[1].length + m[2].length);
  }

  function translateCore(text, dict, gen) {
    if (!text || !dict) return null;
    var raw = lower(String(text).trim());
    // "te" voor een bijvoeglijk naamwoord = demasiado ("te duur"); "te" voor een infinitief (-en) en "te laat" blijven zoals ze zijn
    // werkwoord + "te" + infinitief ("Ik probeer te slapen") kan de module nog niet opbouwen: liever geen zin dan onzin
    // ("Intento demasiado lacios"); de app toont dan de losse woorden
    if (/\bte\s+(?!laat\b)[a-zà-ÿ]+en\b/.test(raw)) return null;
    raw = raw.replace(/\bte veel\b/g, "teveel").replace(/\bte\s+(?!laat\b)([a-zà-ÿ]+)\b/g, function (m0, w) { return /(en|n)$/.test(w) || w === "veel" ? m0 : "tezeer " + w; });
    var q = /\?\s*$/.test(String(text).trim());
    var toks = raw.split(/\s+/).filter(Boolean);
    if (!toks.length) return null;
    // Het weer in de verleden tijd (vóór pastRewrite, die "was" omzet)
    var WEER_VT = { "het was koud": "Hacía frío.", "het was warm": "Hacía calor.", "het was heel koud": "Hacía mucho frío.", "het was heel warm": "Hacía mucho calor.",
      "gisteren was het koud": "Ayer hacía frío.", "gisteren was het warm": "Ayer hacía calor.", "het was gisteren koud": "Ayer hacía frío.", "het was gisteren warm": "Ayer hacía calor." };
    var weerKey = toks.join(" ").replace(/[.!]+$/, "");
    if (WEER_VT[weerKey] !== undefined) return WEER_VT[weerKey];
    toks = pastRewrite(toks);
    toks = aankomenRewrite(toks);
    toks = sepRewrite(toks);
    toks.forEach(function (tk, ti) { autoVerb(tk.replace(/[.,!?]/g, ""), dict, ti === 0 || SUBJ[toks[ti - 1]] !== undefined || SUBJ[toks[ti + 1]] !== undefined); });
    var fem = gen === "f";

    // "Wat vind je ervan?" / "Wat vind je van het boek?" = ¿Qué te parece (el libro)?
    var mWv = /^wat vind(?:t)? (je|jij|u) (ervan|daarvan|daar van|er van|van .+)$/.exec(toks.join(" ").replace(/[.,!?]/g, ""));
    if (mWv) {
      var wvD = mWv[1] === "u" ? "le" : "te";
      if (/^(ervan|daarvan|daar van|er van)$/.test(mWv[2])) return "¿Qué " + wvD + " parece?";
      var wvN = np(mWv[2].split(" ").slice(1), 0, dict);
      if (wvN && wvN.end === mWv[2].split(" ").length - 1) {
        var wvS = /^(los|las|el|la|un|una|unos|unas|esta|este|estas|estos|ese|esa|esos|esas|mi|mis|tu|tus|su|sus|nuestro|nuestra|nuestros|nuestras) /.test(wvN.s) ? wvN.s : artFor(wvN.es, wvN.plural, true) + " " + wvN.s;
        return "¿Qué " + wvD + (wvN.plural ? " parecen " : " parece ") + wvS + "?";
      }
    }
    // "Waar ga je naartoe?" = ¿Adónde vas?
    var mAd = /^waar (ga|gaat|gaan) (je|jij|u|hij|zij|ze|we|wij|jullie)? ?(naartoe|heen)$/.exec(toks.join(" ").replace(/[.,!?]/g, ""));
    if (mAd) {
      var adP = { ga: "voy", gaat: "va", gaan: "vamos" }, adS = mAd[2] || "";
      var adV = adS === "je" || adS === "jij" ? "vas" : adS === "u" || adS === "hij" || adS === "zij" ? "va" : adS === "we" || adS === "wij" ? "vamos" : adS === "jullie" || adS === "ze" ? "van" : adP[mAd[1]];
      return "¿Adónde " + adV + "?";
    }
    // Vaste zinnen en vaste vragen
    var key = toks.join(" ");
    var FIXED = {
      "hoe laat is het": "¿Qué hora es?",
      "hoe laat is het?": "¿Qué hora es?",
      "wat is je naam": "¿Cómo te llamas?",
      "hoe heet je": "¿Cómo te llamas?",
      "hoe gaat het": "¿Cómo estás?",
      "hoe gaat het vandaag": "¿Cómo estás hoy?",
      "hoe gaat het vandaag?": "¿Cómo estás hoy?",
      "hoe gaat het met je vandaag": "¿Cómo estás hoy?",
      "hoe gaat het met je vandaag?": "¿Cómo estás hoy?",
      "hoe gaat het met je": "¿Cómo estás?",
      "hoe gaat het met jou": "¿Cómo estás?",
      "goedemorgen": "Buenos días.",
      "goedemiddag": "Buenas tardes.",
      "goedenavond": "Buenas noches.",
      "dank je": "Gracias.",
      "dank je wel": "Muchas gracias.",
      "tot ziens": "Hasta luego.",
      "ik begrijp het niet": "No lo entiendo.",
      "ik begrijp het niet.": "No lo entiendo.",
      "ik weet het niet": "No lo sé.",
      "dat weet ik niet": "No lo sé.",
      "mag ik een koffie": "¿Puedo tomar un café?",
      "mag ik een koffie?": "¿Puedo tomar un café?",
      "kan ik je helpen": "¿Puedo ayudarte?",
      "kan ik je helpen?": "¿Puedo ayudarte?",
      "je hebt gelijk": "Tienes razón.",
      "ik heb gelijk": "Tengo razón.",
      "je hebt geen gelijk": "No tienes razón.",
      "het is koud": "Hace frío.",
      "het is warm": "Hace calor.",
      "het is heel warm": "Hace mucho calor.",
      "het is koud vandaag": "Hace frío hoy.",
      "het is warm vandaag": "Hace calor hoy.",
      "het is heel koud": "Hace mucho frío.",
      "er is geen brood": "No hay pan.",
      "ik kom uit nederland": "Vengo de los Países Bajos.",
      "ik kom uit spanje": "Vengo de España.",
      "ik ben vandaag moe": "Estoy cansado hoy.",
      "ik ben erg blij": "Estoy muy contento.",
      "ik voel me goed": "Estoy bien.",
      "ik voel me goed.": "Estoy bien.",
      "ik mag": "Puedo.",
      "ik mag.": "Puedo.",
      "hij mag": "Puede.",
      "hij mag.": "Puede.",
      "ik ga": "Voy.",
      "ik ga.": "Voy.",
      "hij gaat": "Va.",
      "hij gaat.": "Va."
    };
    if (FIXED[key] !== undefined) return FIXED[key];

    // Gebiedende wijs: "help mij ..." (tú-vorm, voornaamwoord aan het werkwoord)
    // "Kom je naar het feest?" is een vraag (je = onderwerp), geen bevel ("Vente a la fiesta")
    if (!PAST_MODE && VERB[FORM[toks[0]]] && !(/^(je|jij|u)$/.test(toks[1] || "") && /\?\s*$/.test(String(text))) && (toks[0] === "help" || toks[0] === "luister" || toks[0] === "kijk" || toks[0] === "zeg" || toks[0] === "kom" || toks[0] === "eet" || toks[0] === "drink")) {
      var lemmaI = FORM[toks[0]], vI = VERB[lemmaI];
      if (vI && vI.p && toks[1] && OBJ[toks[1]] !== undefined) {
        var imp = vI.p[2].replace(/ .*/, "");              // tú-gebiedende = 3e persoon enkelvoud
        var rest1 = toks.slice(2);
        var tail = rest1.length ? clauseTail(rest1, dict) : null;
        if (tail === null && rest1.length) return null;
        var impAcc = { ayuda: "ayúda", escucha: "escúcha", mira: "míra", come: "cóme", bebe: "bébe", habla: "hábla", dice: "di", viene: "ven" };
        var impTxt = (impAcc[imp] || imp) + OBJ[toks[1]];
        return cap(impTxt + (tail ? " " + tail : "") + ".");
      }
      return null;
    }

    // Vragen die met een vraagwoord beginnen
    var WH = { waar: "dónde", wanneer: "cuándo", hoe: "cómo", wat: "qué", wie: "quién", waarom: "por qué", welke: "cuál", hoeveel: "cuánto" };
    if (WH[toks[0]] !== undefined) {
      var whEs = WH[toks[0]];
      var restQ = toks.slice(1);
      // "Hoe lang duurt het?" = ¿Cuánto tiempo dura?; "Hoe lang blijf je?" = ¿Cuánto tiempo ...?
      if (toks[0] === "hoe" && (toks[1] || "").replace(/[.,!?]/g, "") === "lang" && toks.length > 2) {
        var dq = toks.slice(2).map(function (w) { return w.replace(/[.,!?]/g, ""); }).filter(Boolean);
        var DUUR = { duurt: "dura", duren: "duran", duurde: "duró", duurden: "duraron" };
        if (DUUR[dq[0]] && dq.length <= 2) {
          if (dq.length === 1 || /^(het|dat|dit)$/.test(dq[1])) return qwrap("cuánto tiempo " + DUUR[dq[0]]);
        }
        if (dq[0] === "gaat" && /^(het|dat)$/.test(dq[1] || "") && dq[2] === "duren" && dq.length === 3) return qwrap("cuánto tiempo va a durar");
        whEs = "cuánto tiempo"; restQ = toks.slice(2);
      }
      // "Wat kost dit?" / "Hoeveel kost het?" = ¿Cuánto cuesta ...?
      if ((toks[0] === "wat" || toks[0] === "hoeveel") && (toks[1] === "kost" || toks[1] === "kosten") && toks.length >= 3) {
        var pr = toks.slice(2).map(function (w) { return w.replace(/[.,!?]/g, ""); }), prX = null;
        if (pr.length === 1 && DEM[pr[0]]) prX = { s: pr[0] === "dit" ? "esto" : "eso", plural: false };
        else if (pr.length === 1 && pr[0] === "het") prX = { s: "", plural: false };
        else { var prN = np(pr, 0, dict); if (prN && prN.end === pr.length) prX = { s: prN.s, plural: prN.plural }; }
        if (prX) return qwrap("cuánto " + (prX.plural ? "cuestan" : "cuesta") + (prX.s ? " " + prX.s : ""));
      }
      if (restQ[0] === "laat" && restQ[1] === "is" && restQ[2] === "het") return "¿Qué hora es?";
      if (restQ[0] === "heet" && restQ[1] === "je") return "¿Cómo te llamas?";
      if (restQ[0] === "is" && restQ[1] === "je" && restQ[2] === "naam") return "¿Cómo te llamas?";
      if (restQ[0] === "heet" && (restQ[1] === "hij" || restQ[1] === "zij")) return "¿Cómo se llama?";
      if (restQ.length && FORM[restQ[0]]) {
        var lemQ = FORM[restQ[0]], vQ = VERB[lemQ];
        if (!vQ || !vQ.p) return null;
        var subjQ = restQ[1];
        var s2 = subjQ && SUBJ[subjQ] ? SUBJ[subjQ] : null;
        var persQ = s2 ? s2.p : null;
        if (persQ === null) {
          // WH + werkwoord + zelfstandig naamwoord (bijv. "waar is het station")
          var npQ = np(restQ, 1, dict);
          if (!npQ) return null;
          var isLoc = whEs === "dónde" || locationLike(toks.slice(2));
          var verbQ = vQ.copula ? (isLoc ? (npQ.plural ? "están" : "está") : (npQ.plural ? "son" : "es")) : (vQ.p[2] || "");
          return qwrap(whEs + " " + verbQ + " " + npQ.s);
        }
        // WH + werkwoord + onderwerp (bijv. "waar woon je")
        // Vraagwoord + modaal/gaan/zijn + onderwerp + rest: eerst de gewone zin bouwen (met infinitief, ser/estar), dan de vraag eromheen
        if ((vQ.modal || lemQ === "gaan" || lemQ === "zijn" || vQ.copula) && restQ.length > 2 && !PAST_MODE) {
          var coreQ = null;
          try { coreQ = buildVerb(lemQ, vQ, s2, restQ.slice(2), dict, fem, true); } catch (e) { coreQ = null; }
          // "waar ben je nu?" = ¿dónde estás ahora? (plaats: estar)
          if (coreQ && lemQ === "zijn" && whEs === "dónde") coreQ = coreQ.replace(/^(soy|eres|es|somos|sois|son)\b/i, function (m) { return { soy: "estoy", eres: "estás", es: "está", somos: "estamos", sois: "estáis", son: "están" }[m.toLowerCase()]; });
          if (coreQ) return qwrap(whEs + " " + coreQ.replace(/\.$/, ""));
        }
        var conjQ = vQ.p[persQ];
        if (lemQ === "zijn" && whEs === "dónde" && !PAST_MODE) conjQ = ESTAR_FORM[persQ] || conjQ;   // "waar ben je" = ¿dónde estás?
        if (PAST_MODE && lemQ === PAST_MODE.lem) { conjQ = pastConj(lemQ, vQ, persQ); if (!conjQ) return null; }
        var tailQ = restQ.slice(2);
        var tailTxt = tailQ.length ? clauseTail(tailQ, dict) : "";
        if (tailQ.length && tailTxt === null) return null;
        return qwrap(whEs + " " + conjQ + (tailTxt ? " " + tailTxt : ""));
      }
      return null;
    }

    // Ja/nee-vraag met zelfstandig naamwoord als onderwerp: "is het station ver?", "is de winkel open?"
    if ((toks[0] === "is" || toks[0] === "zijn") && SUBJ[toks[1]] === undefined && toks.length >= 3) {
      var npJ = np(toks, 1, dict);
      if (npJ && npJ.end < toks.length) {
        var coreJ = null;
        try { coreJ = buildVerb("zijn", VERB.zijn, { p: npJ.plural ? 5 : 2, g: npJ.fem ? "f" : "m", noun: true }, toks.slice(npJ.end), dict, fem, false, npJ.s); } catch (e) { coreJ = null; }
        if (coreJ) return qwrap(npJ.s + " " + coreJ.replace(/\.$/, ""));
      }
    }
    // Ja/nee-vragen met omgekeerde volgorde: "heb je een hond?", "ben je moe?", "kan ik je helpen?"
    if (FORM[toks[0]] && SUBJ[toks[1]] !== undefined) {
      var lemY = FORM[toks[0]], vY = VERB[lemY];
      if (!vY) return null;
      var sY = SUBJ[toks[1]];
      var restY = toks.slice(2);
      if (vY.modal && restY[0] && restY[0] === "je") {
        // "kan ik je helpen": modaal + onderwerp + objectvoornaamwoord + infinitief
        return null;
      }
      var core = buildVerb(lemY, vY, sY, restY, dict, fem, true);
      if (core === null) return null;
      return qwrap(core);
    }

    // "er is / er zijn" (bestaan): hay
    if (toks[0] === "er" && (toks[1] === "is" || toks[1] === "zijn")) {
      var exNeg = toks.indexOf("geen") >= 0;
      var exRest = toks.slice(2).filter(function (w) { return w !== "geen"; });
      var exNp = exRest.length ? np(exRest, 0, dict) : null;
      if (!exNp || exNp.end !== exRest.length) return null;
      return cap((exNeg ? "no hay " : "hay ") + exNp.s.replace(/^(un|una|unos|unas) /, "") + ".");
    }
    // Mededelingen: [onderwerp] [ontkenning?] [werkwoord] [rest]
    var verbIdx = -1;
    // een woord direct na een lidwoord of bezittelijk woord is een zelfstandig naamwoord, ook als het ook een werkwoordsvorm is
    // ("het boek is goed": boek, niet "ik boek")
    var NA_LIDW = /^(de|het|een|mijn|jouw|uw|ons|onze|deze|dit)$/;
    for (var i = 0; i < toks.length; i++) { if ((FORM[toks[i]] || VERB[toks[i]]) && !(i > 0 && NA_LIDW.test(toks[i - 1]) && nounEs(toks[i], dict))) { verbIdx = i; break; } }
    if (verbIdx < 0) return null;
    var subjToks = toks.slice(0, verbIdx), lem = FORM[toks[verbIdx]] || toks[verbIdx];
    var v = VERB[lem];
    if (!v) return null;
    var subjText = subjToks.join(" ");
    var subjInfo = null, subjEs = null, subjPlural = false, subjFem = false;
    if (subjToks.length === 1 && (subjToks[0] === "dat" || subjToks[0] === "dit")) {
      subjEs = subjToks[0] === "dat" ? "eso" : "esto";
      subjInfo = { p: 2, g: "m" };
      subjEs = null;
      var demEs = subjToks[0] === "dat" ? "eso" : "esto";
      var restDem = toks.slice(verbIdx + 1);
      var dsent = buildVerb(lem, v, subjInfo, restDem, dict, fem, false, null);
      if (dsent === null) return null;
      if (dsent.indexOf("muy") === 0 && false) return null;
      return cap(demEs + " " + dsent.replace(/^(\S+)/, "$1").replace(/\.$/, "") + ".").replace(/\.\.$/, ".");
    }
    if (subjToks.length === 1 && subjToks[0] === "zij") {
      var sing = SINGULAR_FORMS[toks[verbIdx]] === 1;
      subjInfo = sing ? { p: 2, g: "f" } : { p: 5, g: "m" };
    } else if (subjToks.length === 1 && SUBJ[subjToks[0]] !== undefined) {
      subjInfo = SUBJ[subjToks[0]];
    } else if (subjToks.length === 0) {
      subjInfo = null;
    } else {
      var npS = np(subjToks, 0, dict);
      if (!npS || npS.end !== subjToks.length) return null;
      subjEs = npS.s; subjPlural = npS.plural; subjFem = npS.fem;
      subjInfo = { p: subjPlural ? 5 : 2, g: subjFem ? "f" : "m", noun: true };
    }
    var restD = toks.slice(verbIdx + 1);
    var sentence = buildVerb(lem, v, subjInfo, restD, dict, fem, false, subjEs);
    if (sentence === null) return null;
    // onderwerp ervoor ("Mi madre me llama"), behalve bij "me duele / me gusta …" waar het naamwoord geen onderwerp is
    // wederkerend ("Mi perro se llama Max"): het onderwerp hoort er ook voor, alleen niet bij een vaste zin met eigen onderwerp
    if (subjEs && v.reflexive && /^(se|no se) /.test(sentence)) sentence = subjEs + " " + sentence;
    else if (subjEs && !v.special && !v.reflexive && (sentence.indexOf("me ") !== 0 || !/^me (duele|duelen|gusta|gustan|encanta|encantan|parece|parecen|apetece|queda|quedan|falta|faltan)\b/.test(sentence))) sentence = subjEs + " " + sentence;
    var outS = sentence.replace(/\s+/g, " ").trim().replace(/\s([.,?!])/g, "$1");
    return q ? qwrap(outS) : cap(outS);
  }

  // Zelfstandig naamwoord zonder lidwoord na een voorzetsel krijgt in het Spaans een lidwoord (naar school -> a la escuela)
  function bareNoun(words, i, dict) {
    var nn = nounEs(words[i], dict);
    if (!nn) return null;
    var es = nn.es, plural = nn.plural;
    return { s: artFor(es, plural, true) + " " + (plural ? pluralOf(es) : es), plural: plural, end: i + 1 };
  }
  function contract(prep, s) {
    if (prep === "a" && /^el /.test(s)) return "al " + s.slice(3);
    if (prep === "de" && /^el /.test(s)) return "del " + s.slice(3);
    return prep + " " + s;
  }

  function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
  function qwrap(s) { return "¿" + cap(String(s).replace(/\.$/, "").replace(/\?$/, "")) + "?"; }
  var NUM = { een: "una", één: "una", twee: "dos", drie: "tres", vier: "cuatro", vijf: "cinco", zes: "seis", zeven: "siete",
    acht: "ocho", negen: "nueve", tien: "diez", elf: "once", twaalf: "doce" };
  var QTY = { veel: "mucho", weinig: "poco", meer: "más" };

  function locationLike(words) {
    return words.some(function (w) { return LOCATION_NL[w] !== undefined; }) ||
      (words[0] && LOCATION_NL[words[0]] !== undefined);
  }

  // Bouwt het werkwoordsdeel en de rest van de zin. subjInfo: { p, g } of null (onderwerp weglaten)
  // Infinitiefgroep voor een modaal werkwoord: "brood eten" -> "comer pan", "het eten" -> "comerlo", "hier werken" -> "trabajar aquí".
  // Eerst als zin met "ik" opbouwen (bestaande regels), dan de persoonsvorm door de infinitief vervangen.
  function infinitivePhrase(infLemma, objWords, dict, fem) {
    var vI = VERB[infLemma];
    if (infLemma === "zijn" && objWords.length) {
      // "er zijn", "hier zijn", "thuis zijn": estar + plaats
      var LOC1 = { er: "allí", daar: "allí", hier: "aquí", thuis: "en casa" };
      if (objWords.length === 1 && LOC1[objWords[0]]) return "estar " + LOC1[objWords[0]];
      if (locationLike(objWords)) { var lt = clauseTail(objWords, dict); return lt ? "estar " + lt : null; }
      return null;
    }
    if (!vI || !vI.p || vI.special || vI.reflexive || vI.copula || vI.modal) return null;
    var S;
    try { S = buildVerb(infLemma, vI, { p: 0, g: fem ? "f" : "m" }, objWords, dict, fem, false, null); } catch (e) { S = null; }
    if (!S) return null;
    var tk = S.replace(/\.$/, "").split(" "), conjI = vI.p[0], ix = tk.indexOf(conjI);
    if (ix < 0 || ix > 2) return null;
    var cl = tk.slice(0, ix);
    if (cl.some(function (w) { return !/^(me|te|lo|la|los|las|le|les|nos|os|se)$/.test(w); })) return null;
    var out = [vI.es + cl.join("")].concat(tk.slice(ix + 1));
    return out.join(" ").trim();
  }
  // Persoonlijke "a": veo a mi padre, ayudo al hombre (alleen bij personen als lijdend voorwerp)
  var A_PERSONAL_V = { zien: 1, bellen: 1, opbellen: 1, helpen: 1, kennen: 1, ontmoeten: 1, zoeken: 1, horen: 1, bezoeken: 1, missen: 1, uitnodigen: 1, vinden: 1, liefhebben: 1, kussen: 1, vragen: 1, verwachten: 1, ophalen: 1, halen: 1, luisteren: 1 };
  var PERSON_ES = /^(padre|madre|padres|hermano|hermana|hermanos|hermanas|hijo|hija|hijos|hijas|amigo|amiga|amigos|amigas|chico|chica|chicos|chicas|niño|niña|niños|niñas|hombre|mujer|hombres|mujeres|médico|médica|profesor|profesora|maestro|maestra|jefe|jefa|abuelo|abuela|esposo|esposa|marido|vecino|vecina|policía|camarero|camarera|señor|señora|doctor|doctora|colega|compañero|compañera|tío|tía|primo|prima|bebé|persona|personas|novio|novia|vecinos|colegas|compañeros|profesores|médicos)$/;
  function personalA(obj) {
    var m = /^(el|la|los|las|mi|mis|tu|tus|su|sus|nuestro|nuestra|nuestros|nuestras|un|una|unos|unas|este|esta|estos|estas|ese|esa|esos|esas) (.+)$/.exec(obj);
    if (!m) return obj;
    var words = m[2].split(" ");
    if (!words.some(function (w) { return PERSON_ES.test(w); })) return obj;
    return m[1] === "el" ? "al " + m[2] : "a " + obj;
  }
  var VIND_ADJ = { leuk: "gusta", lekker: "rico", goed: "bien", slecht: "mal", mooi: "bonito", lelijk: "feo", prima: "bien", gek: "raro", raar: "raro", interessant: "interesante", moeilijk: "difícil", makkelijk: "fácil", duur: "caro", goedkoop: "barato", saai: "aburrido", geweldig: "genial" };
  function buildVerb(lem, v, subjInfo, rest, dict, fem, inverted, subjEs) {
    var p = subjInfo ? subjInfo.p : 2;
    var g = subjInfo && subjInfo.g ? subjInfo.g : (fem ? "f" : "m");
    var neg = rest.indexOf("niet") >= 0;
    var restN = rest.filter(function (w) { return w !== "niet"; });
    var noSubj = subjInfo === null;
    var prefix = neg ? "no " : "";

    // Gustar-constructie: "ik hou van X", "ik vind X leuk"
    if (v.special === "gustar") {
      var obj = null, datC = ["me", "te", "le", "nos", "os", "les"][p] || "me", adjOp = null;
      if (lem === "houden" && restN[0] === "van") obj = restN.slice(1);
      else if (lem === "vinden") {
        var ak = -1;
        for (var ai = 0; ai < restN.length; ai++) if (VIND_ADJ[restN[ai]] !== undefined) { ak = ai; break; }
        if (ak < 0) return null;
        adjOp = restN[ak];
        obj = restN.slice(0, ak);
        var inten = "";
        if (obj.length && /^(erg|heel|best|zeer)$/.test(obj[obj.length - 1])) { inten = "muy "; obj = obj.slice(0, -1); }
        if (restN.slice(ak + 1).length) return null;
        if (adjOp !== "leuk") {
          var adjEs = VIND_ADJ[adjOp];
          if (adjOp === "lekker") {   // eten: está rico (niet "me parece rico")
            if (!obj.length || obj.length === 1 && (obj[0] === "het" || DEM[obj[0]])) return prefix + "está " + inten + "rico.";
            var npL = np(obj, 0, dict);
            if (!npL || npL.end !== obj.length) return null;
            var adjL = npL.fem ? "rica" : "rico";
            if (npL.plural) adjL += "s";
            var artL = /^(los|las|el|la|un|una|unos|unas|esta|este|estas|estos|ese|esa|esos|esas|mi|mis|tu|tus|su|sus) /.test(npL.s) ? npL.s : artFor(npL.es, npL.plural, true) + " " + npL.s;
            return artL + " " + prefix + (npL.plural ? "están " : "está ") + inten + adjL + ".";
          }
          if (!obj.length || obj.length === 1 && (obj[0] === "het" || DEM[obj[0]])) return prefix + datC + " parece " + inten + adjEs + ".";
          var npA = np(obj, 0, dict);
          if (!npA || npA.end !== obj.length) return null;
          var plA = npA.plural, adjF = adjEs;
          if (/o$/.test(adjEs) && npA.fem) adjF = adjEs.slice(0, -1) + "a";
          if (plA) adjF = /[aeiou]$/.test(adjF) ? adjF + "s" : adjF + "es";
          var artA = /^(los|las|el|la|un|una|unos|unas|esta|este|estas|estos|ese|esa|esos|esas|mi|mis|tu|tus|su|sus|nuestro|nuestra|nuestros|nuestras) /.test(npA.s) ? npA.s : artFor(npA.es, plA, true) + " " + npA.s;
          return artA + " " + prefix + datC + " " + (plA ? "parecen " : "parece ") + inten + adjF + ".";
        }
        if (!obj.length || obj.length === 1 && obj[0] === "het") return prefix + datC + " gusta" + ".";
      }
      if (!obj || !obj.length) return null;
      if (lem === "houden" && obj.length === 1 && OBJ[obj[0]] !== undefined && obj[0] !== "het") {
        var lvC = { me: "me", mij: "me", je: "te", jou: "te", hem: "lo", haar: "la", ons: "nos", jullie: "os", hen: "los", ze: "las" }[obj[0]];
        return prefix + lvC + " " + VERB.willen.p[p] + ".";
      }
      if (obj.length === 1 && VERB[obj[0]] && VERB[obj[0]].p) return (neg ? "no " : "") + datC + " gusta " + VERB[obj[0]].es + ".";
      var sub = obj.length === 1 && DEM[obj[0]] ? (obj[0] === "dit" ? "esto" : "eso") : null;
      var subjEsObj = sub;
      if (!sub) {
        var npO = np(obj, 0, dict);
        if (!npO || npO.end !== obj.length) return null;
        subjEsObj = npO.s;
        var pl = npO.plural;
        var gust = pl ? "gustan" : "gusta";
        if (!/^(los|las|el|la|un|una|unos|unas|esta|este|estas|estos|ese|esa|esos|esas|mi|mis|tu|tus|su|sus|nuestro|nuestra|nuestros|nuestras) /.test(subjEsObj)) {
          subjEsObj = artFor(npO.es, pl, true) + " " + subjEsObj;
        }
        return (neg ? "no " : "") + datC + " " + gust + " " + subjEsObj + ".";
      }
      return prefix + datC + " gusta " + sub + ".";
    }

    // Vaste werkwoordstructuren
    var conj;
    if (v.reflexive) {
      // "ik heet Abel" -> "me llamo Abel"
      var rPers = [0, 1, 2, 3, 4, 5].indexOf(p);
      var rf = v.p[p] || v.p[2];
      var nameTxt = restN.length ? restN.join(" ") : "";
      if (!nameTxt) return null;
      var pn = nameTxt.split(" ").map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1); }).join(" ");
      return prefix + rf + " " + pn + ".";
    }
    conj = v.p ? v.p[p] : null;
    if (conj && PAST_MODE && lem === PAST_MODE.lem) conj = pastConj(lem, v, p);
    if (!conj) return null;
    if (lem === "worden") {
      // ziek worden = enfermarse, moe worden = cansarse (zelfstandig wederkerend werkwoord)
      var WREFL = { ziek: ["me enfermo", "te enfermas", "se enferma", "nos enfermamos", "os enfermáis", "se enferman"], moe: ["me canso", "te cansas", "se cansa", "nos cansamos", "os cansáis", "se cansan"] };
      var wAdj = restN.filter(function (w) { return !/^(vandaag|elkedag|morgen|nu)$/.test(w); });
      var wTij = restN.filter(function (w) { return /^(vandaag|elkedag|morgen|nu)$/.test(w); })[0];
      if (wAdj.length === 1 && WREFL[wAdj[0]]) {
        var wTEs = { vandaag: "hoy", elkedag: "todos los días", morgen: "mañana", nu: "ahora" }[wTij] || "";
        return prefix + WREFL[wAdj[0]][p] + (wTEs ? " " + wTEs : "") + ".";
      }
      var rw = buildCopula(restN, subjInfo, dict, fem, neg, noSubj, subjEs, inverted);
      if (!rw) return null;
      var pre = neg ? "no " : "", body = rw.slice(pre.length).split(" ");
      body[0] = conj; return pre + body.join(" ");
    }
    if (lem === "blijven" && restN.length) {
      var tl = clauseTail(restN, dict);
      if (tl) return (neg ? "no " : "") + conj + " " + tl + ".";
    }
    if (lem === "zijn" || v.copula) return buildCopula(restN, subjInfo, dict, fem, neg, noSubj, subjEs, inverted);

    // Modale werkwoorden met infinitief of zelfstandig naamwoord
    if (v.modal || lem === "gaan") {
      var infOrNp = restN.slice();
      if (lem === "zou") { if (infOrNp[0] !== "moeten") return null; infOrNp.shift(); }
      // "mag ik een koffie"
      if (lem === "mogen" && infOrNp.length && !(VERB[infOrNp[infOrNp.length - 1]] && VERB[infOrNp[infOrNp.length - 1]].p)) {
        var rN = np(infOrNp, 0, dict) || (infOrNp.length === 1 && nounEs(infOrNp[0], dict) ? { s: nounEs(infOrNp[0], dict).es, end: 1 } : null);
        if (!rN || rN.end !== infOrNp.length) return null;
        return prefix + "puedo tomar " + rN.s + ".";
      }
      // modaal + infinitief (laatste woord is een werkwoord uit de tabel)
      var last = infOrNp[infOrNp.length - 1];
      var infLemma = last && VERB[last] ? last : null;
      if (infOrNp.length >= 1 && FORM[infOrNp[0]] && FORM[infOrNp[0]] !== infOrNp[0] && VERB[FORM[infOrNp[0]]]) return null;
      // "ik wil ziek zijn": estar bij een plaats/toestand uit ESTAR_ADJ, anders ser; het bijvoeglijk naamwoord blijft in de mannelijke enkelvoudsvorm
      if (infLemma === "zijn" && infOrNp.length === 2 && infOrNp[0] !== "zijn" && !/^(er|daar|hier|thuis)$/.test(infOrNp[0])) {   // "er zijn" = estar allí (verderop)
        var adjZ = infOrNp[0], adjEsZ = adjOf(adjZ, dict) || dict[adjZ];
        if (!adjEsZ) return null;
        return prefix + conj + " " + (ESTAR_ADJ[adjZ] ? "estar" : "ser") + " " + adjFor(adjEsZ, false, false) + ".";
      }
      // "ik wil ziek worden" = quiero enfermarme; "ik wil naar buiten mogen" (uitgaan mogen) = quiero poder salir
      if (infLemma === "worden" && infOrNp.length === 2 && (infOrNp[0] === "ziek" || infOrNp[0] === "moe")) {
        return prefix + conj + " " + (infOrNp[0] === "ziek" ? "enfermarme" : "cansarme") + ".";
      }
      if (infLemma === "mogen" && infOrNp.length === 2 && infOrNp[0] === "uitgaan") return prefix + conj + " poder salir.";
      // "ik wil het boek vinden" = quiero encontrar el libro (zoeken, niet "me gusta")
      if (infLemma === "vinden" && infOrNp.length >= 2) {
        var npVi = np(infOrNp.slice(0, -1), 0, dict);
        if (npVi && npVi.end === infOrNp.length - 1) return prefix + conj + " encontrar " + npVi.s + ".";
      }
      // modaal + modaal + infinitief: "ik wil moeten werken" = quiero tener que trabajar
      if (infLemma && infOrNp.length === 2 && VERB[infOrNp[0]] && VERB[infOrNp[0]].modal && VERB[infLemma] && VERB[infLemma].p) {
        var modES = { moeten: "tener que", mogen: "poder" }[infOrNp[0]];
        if (!modES) return null;
        return prefix + conj + " " + modES + " " + VERB[infLemma].es + ".";
      }
      if (infLemma && VERB[infLemma] && VERB[infLemma].p) {
        var infEs = VERB[infLemma].es;
        var objWords = infOrNp.slice(0, -1);
        var clitic = "";
        if (objWords.length === 1 && OBJ[objWords[0]] !== undefined) clitic = OBJ[objWords[0]];
        else if (objWords.length) {
          // modaal + voorwerp/bijwoord + infinitief: "ik wil brood eten", "ik moet hier werken"
          var ip = infinitivePhrase(infLemma, objWords, dict, fem);
          if (!ip) return null;
          if (lem === "gaan") return prefix + conj + " a " + ip + ".";
          return prefix + conj + " " + ip + ".";
        }
        if (lem === "gaan") {
          return prefix + conj + " a " + (clitic ? clitic : "") + (clitic ? infEs.replace(/$/, "") : infEs) + ".";
        }
        var pre = lem === "moeten" ? "tener que " : "";
        if (lem === "moeten") return prefix + conj + " " + (clitic ? clitic + infEs : infEs) + ".";
        return prefix + conj + " " + (clitic ? infEs.replace(/$/, "") + clitic : infEs) + ".";
      }
      if (lem === "gaan") {
        var locE = restN.length ? clauseTail(restN, dict) : null;
        if (locE === null) return null;
        return prefix + conj + (locE ? " " + locE : "") + ".";
      }
      var restObj = clauseTail(restN, dict);
      if (restObj === null) return null;
      return prefix + conj + (restObj ? " " + restObj : "") + ".";
    }

    // Meewerkend voorwerp: "ik geef je het boek" -> "te doy el libro"
    if (v.io && restN.length > 1 && OBJ[restN[0]] !== undefined && restN[0] !== "het") {
      var ioMap = { mij: "me", me: "me", je: "te", jou: "te", hem: "le", haar: "le", ons: "nos", jullie: "les", hen: "les", ze: "les" };
      var ioCl = ioMap[restN[0]];
      var ioRest = restN.slice(1);
      if (ioCl && !(OBJ[ioRest[0]] !== undefined && ioRest.length === 1)) {
        var ioN = np(ioRest, 0, dict);
        if (ioN) {
          var ioT = ioRest.slice(ioN.end), ioTail = ioT.length ? clauseTail(ioT, dict) : "";
          if (ioTail === null) return null;
          return prefix + ioCl + " " + conj + " " + ioN.s + (ioTail ? " " + ioTail : "") + ".";
        }
      }
    }
    // Werkwoord + voorzetsel dat in het Spaans een rechtstreeks voorwerp is: kijken naar, luisteren naar, wachten op
    if (v.prepObj && restN[0] === v.prepObj && restN.length > 1) {
      var po = restN.slice(1), poClit = "", poObj = "", poEnd = 0;
      if (OBJ[po[0]] !== undefined && po[0] !== "het") { poClit = OBJ[po[0]]; poEnd = 1; }
      else {
        var poN = np(po, 0, dict);
        if (poN) { poObj = poN.s; poEnd = poN.end; }
        else {
          var poB = nounEs(po[0], dict);
          if (!poB) return null;
          poObj = poB.plural ? pluralOf(poB.es) : poB.es; poEnd = 1;
        }
        if (/^(el|la|los|las) (madre|padre|hermano|hermana|amigo|amiga|profesor|profesora|médico|médica|hijo|hija|niño|niña|hombre|mujer) /.test(poObj + " ") || /^(el|la) (hombre|mujer)$/.test(poObj)) poObj = "a " + poObj;
      }
      var poRest = po.slice(poEnd), poTail = poRest.length ? clauseTail(poRest, dict) : "";
      if (poTail === null) return null;
      return prefix + (poClit ? poClit + " " : "") + conj + (poObj ? " " + poObj : "") + (poTail ? " " + poTail : "") + ".";
    }

    // Gewone werkwoorden: object en bijwoorden
    var tail = clauseTail(restN, dict, true);
    if (tail === null) return null;
    var tailParts = tail.split("|");
    var clitTxt = tailParts[0];
    var restTxt = tailParts[1] || "";
    if (restTxt.indexOf("\u0001") >= 0) { restTxt = restTxt.replace(/\u0001\s*/, "").replace(/\by ningún /, "ni "); if (neg) return null; neg = true; }
    var objectSpan = clitTxt ? clitTxt + " " : "";
    if (lem === "hebben" && restN[0] === "geen") {
      var rg = np(restN, 1, dict);
      if (!rg) return null;
      return prefix + "no " + conj.replace(/^no /, "") + " " + rg.s.replace(/^(un|una|unos|unas|el|la|los|las) /, "") + ".";
    }
    if (neg) {
      // "Ik ken haar niet" = No la conozco (het voornaamwoord blijft, tussen "no" en het werkwoord)
      return "no " + objectSpan + conj + (restTxt ? " " + restTxt : "") + ".";
    }
    return (objectSpan ? (objectSpan) : "") + conj + (restTxt ? " " + restTxt : "") + ".";
  }

  // Object en bijwoorden/voorzetsels. Geeft "clitic|rest" terug (clitic = objectvoornaamwoord voor het werkwoord)
  // Tijden in het Nederlands naar Spaans: "half twaalf" = 11:30 = "las once y media";
  // "kwart over drie" = "las tres y cuarto"; "kwart voor drie" = "las dos menos cuarto"; "vijf over tien" = "las diez y cinco".
  var NUMV = { een: 1, "één": 1, twee: 2, drie: 3, vier: 4, vijf: 5, zes: 6, zeven: 7, acht: 8, negen: 9, tien: 10, elf: 11, twaalf: 12 };
  var ESNUM = ["", "una", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez", "once", "doce"];
  function hourEs(h) {
    h = ((h + 11) % 12) + 1;           // 0 -> 12, 13 -> 1
    return h === 1 ? "la una" : "las " + ESNUM[h];
  }
  // In- en uitstappen en de trap op/af. Geeft de Spaanse zin, null (herkend maar niet te vertalen) of undefined (geen stapzin).
  var STAP_VT = { bus: ["autobús", "m"], trein: ["tren", "m"], tram: ["tranvía", "m"], metro: ["metro", "m"], auto: ["coche", "m"], boot: ["barco", "m"], vliegtuig: ["avión", "m"], taxi: ["taxi", "m"] };
  var STAP_SUBJ = { ik: 0, jij: 1, je: 1, u: 2, hij: 2, zij: 2, ze: 2, we: 3, wij: 3, jullie: 4 };
  function stapZin(text) {
    var q = /\?\s*$/.test(text);
    var w = text.toLowerCase().replace(/[.,!?¿¡]/g, " ").trim().split(/\s+/);
    var vi = -1, soort = null;
    for (var k = 0; k < w.length && vi < 0; k++) {
      if (/^(stap|stapt|stappen)$/.test(w[k])) { vi = k; soort = "stap"; }
      else if (/^(ga|gaat|gaan|loop|loopt|lopen)$/.test(w[k]) && w.indexOf("trap") > k) { vi = k; soort = "trap"; }
    }
    if (vi < 0) return undefined;
    var vb = w[vi], subj, pre, rest;
    if (vi === 1 && STAP_SUBJ[w[0]] !== undefined) { subj = w[0]; pre = []; rest = w.slice(2); }
    else if (STAP_SUBJ[w[vi + 1]] !== undefined) { subj = w[vi + 1]; pre = w.slice(0, vi); rest = w.slice(vi + 2); }
    else return undefined;
    var meerv = /^(stappen|gaan|lopen)$/.test(vb);
    var p = STAP_SUBJ[subj];
    if ((subj === "zij" || subj === "ze") && meerv) p = 5;
    if (meerv !== (p >= 3)) return undefined;
    var tijden = [], neg = null, richting = null, voert = null, een = false, trap = false;
    function leesTijd(arr, i) {
      if (arr[i] === "om") { var t = timeEs(arr, i); return t ? t : null; }
      if (TIME[arr[i]] !== undefined && arr[i] !== "nooit" && arr[i] !== "vroeg") return { es: TIME[arr[i]], n: 1 };
      return null;
    }
    for (var a = 0; a < pre.length;) { var tp = leesTijd(pre, a); if (!tp) return undefined; tijden.push(tp.es); a += tp.n; }
    var LW = { de: 1, het: 1, een: 1 };
    for (var i = 0; i < rest.length;) {
      var r = rest[i];
      if (r === "niet") { if (neg) return null; neg = "no"; i++; continue; }
      if (r === "nooit") { if (neg) return null; neg = "nunca"; i++; continue; }
      var tt = leesTijd(rest, i);
      if (tt) { tijden.push(tt.es); i += tt.n; continue; }
      if (soort === "stap" && (r === "in" || r === "uit") && LW[rest[i + 1]] && STAP_VT[rest[i + 2]] && !voert) {
        richting = r; een = rest[i + 1] === "een"; voert = STAP_VT[rest[i + 2]]; i += 3; continue;
      }
      if (soort === "stap" && LW[r] && STAP_VT[rest[i + 1]] && !voert) { een = r === "een"; voert = STAP_VT[rest[i + 1]]; i += 2; continue; }
      if (soort === "trap" && r === "de" && (rest[i + 1] === "trap" || rest[i + 1] === "trappen") && !trap) { trap = true; i += 2; continue; }
      if (soort === "stap" && voert && !richting && (r === "in" || r === "uit")) { richting = r; i++; continue; }
      if (soort === "trap" && trap && !richting && (r === "op" || r === "af")) { richting = r; i++; continue; }
      return voert || trap ? null : undefined;
    }
    if (!richting || (!voert && !trap)) return undefined;
    var omhoog = richting === "in" || richting === "op";
    var VORM = omhoog ? ["subo", "subes", "sube", "subimos", "suben", "suben"] : ["bajo", "bajas", "baja", "bajamos", "bajan", "bajan"];
    var np;
    if (trap) np = "las escaleras";
    else np = ((omhoog ? "a " : "de ") + (een ? (voert[1] === "f" ? "una " : "un ") : (voert[1] === "f" ? "la " : "el ")) + voert[0]).replace(/^de el /, "del ").replace(/^a el /, "al ");
    var voor = pre.length ? tijden.slice(0, 1) : [], achter = pre.length ? tijden.slice(1) : tijden;
    var pron = p === 2 && subj === "hij" ? "él " : p === 2 && (subj === "zij" || subj === "ze") ? "ella " : "";
    var zin = (voor.length ? voor[0] + " " : "") + pron + (neg ? neg + " " : "") + VORM[p] + " " + np + (achter.length ? " " + achter.join(" ") : "");
    zin = zin.charAt(0).toUpperCase() + zin.slice(1);
    return q ? "¿" + zin + "?" : zin + ".";
  }
  // Geeft {es, n} terug als er op positie i een tijd staat, anders null. n = aantal woorden dat verwerkt is.
  function timeEs(words, i) {
    var at = words[i] === "om" ? 1 : 0, j = i + at, t = words[j], pre = at ? "a " : "";
    if (t === undefined) return null;
    if (t === "half" && NUMV[words[j + 1]] !== undefined) return { es: pre + hourEs(NUMV[words[j + 1]] - 1) + " y media", n: at + 2 };
    if (t === "kwart" && NUMV[words[j + 2]] !== undefined) {
      if (words[j + 1] === "over") return { es: pre + hourEs(NUMV[words[j + 2]]) + " y cuarto", n: at + 3 };
      if (words[j + 1] === "voor") return { es: pre + hourEs(NUMV[words[j + 2]] - 1) + " menos cuarto", n: at + 3 };
    }
    if ((t === "vijf" || t === "tien") && (words[j + 1] === "over" || words[j + 1] === "voor") && NUMV[words[j + 2]] !== undefined) {
      var mins = t === "vijf" ? "cinco" : "diez";
      if (words[j + 1] === "over") return { es: pre + hourEs(NUMV[words[j + 2]]) + " y " + mins, n: at + 3 };
      return { es: pre + hourEs(NUMV[words[j + 2]] - 1) + " menos " + mins, n: at + 3 };
    }
    if (NUMV[t] !== undefined && words[j + 1] === "uur") return { es: pre + hourEs(NUMV[t]), n: at + 2 };
    return null;
  }

  function clauseTail(words, dict, withClitic) {
    var out = [], clit = "";
    var i = 0;
    while (i < words.length) {
      var w = words[i];
      // "tot vijf uur" = hasta las cinco (niet "a las cinco", dat is "om vijf uur")
      if (w === "tot") {
        var tt = timeEs(["om"].concat(words.slice(i + 1)), 0);
        if (tt && /^a las? /.test(tt.es)) { out.push(tt.es.replace(/^a /, "hasta ")); i += tt.n; continue; }
        if (NUM[words[i + 1]] && words[i + 2] === "uur") { out.push((NUM[words[i + 1]] === "una" ? "hasta la " : "hasta las ") + NUM[words[i + 1]]); i += 3; continue; }
      }
      var tm = (w === "om" || w === "half" || w === "kwart" || w === "vijf" || w === "tien") ? timeEs(words, i) : null;
      if (tm) { out.push(tm.es); i += tm.n; continue; }
      if (w === "om" && NUM[words[i + 1]] && words[i + 2] === "uur") { out.push("a las " + NUM[words[i + 1]]); i += 3; continue; }
      if (w === "veel" || w === "weinig") {
        var qn = nounEs(words[i + 1] || "", dict);
        if (qn) {
          var qAdj = QTY[w];
          out.push(adjFor(qAdj, isFem(qn.es), qn.plural) + " " + (qn.plural ? pluralOf(qn.es) : qn.es)); i += 2; continue;
        }
      }
      if (w === "geen") {
        var rg = np(words, i + 1, dict);
        if (!rg) return null;
        // "Ik eet geen vlees" = No como carne (geen "ningún"): als eerste lijdend voorwerp wordt het een ontkenning
        if (withClitic && out.length === 0) out.push("\u0001"); else out.push("ningún");
        out.push(rg.s.replace(/^(un|una|unos|unas|el|la|los|las) /, ""));
        i = rg.end; continue;
      }
      if (OBJ[w] !== undefined && withClitic && out.length === 0 && (w === "het" || w === "hem" || w === "haar" || w === "mij" || w === "me" || w === "jou" || w === "je" || w === "ons" || w === "jullie" || w === "hen")) {
        // alleen het als lijdend voorwerp zonder zelfstandig naamwoord erachter
        if (i === words.length - 1 || PREP[words[i + 1]] !== undefined || TIME[words[i + 1]] !== undefined) { clit = OBJ[w]; i++; continue; }
        // "hij vraagt mij iets" = me pregunta algo: persoon als meewerkend voorwerp vóór iets/niets/alles (hem/haar = le, hen = les)
        if (w !== "het" && (/^(iets|niets|alles|wat)$/.test((words[i + 1] || "").replace(/[.,!?]/g, "")) || ((words[i + 1] || "").replace(/[.,!?]/g, "") === "dat" && i + 2 === words.length))) { clit = ({ lo: "le", la: "le", los: "les", las: "les" })[OBJ[w]] || OBJ[w]; i++; continue; }
      }
      if (OBJ[w] !== undefined && i === words.length - 1 && w !== "het") { out.push(OBJ[w]); i++; continue; }
      if (w === "het" && i === words.length - 1) { clit = "lo"; i++; continue; }
      if (DEM[w] !== undefined && i === words.length - 1) { out.push(w === "dit" ? "esto" : "eso"); i++; continue; }
      if (PREP[w] !== undefined) {
        var prep = PREP[w];
        var t = words[i + 1];
        if (w === "naar" && (t === "huis")) { out.push("a casa"); i += 2; continue; }
        if (w === "in" && (t === "huis")) { out.push("en casa"); i += 2; continue; }
        if (w === "van" && (t === "de" || t === "het")) { prep = "de"; }
        // voornaamwoord na een voorzetsel: "met hem" = con él, "voor jou" = para ti, "met mij" = conmigo.
        // je/haar/ons/jullie kunnen ook bezittelijk zijn ("met je vriend"): alleen als er geen zelfstandig naamwoord volgt
        var PPRON = { mij: "mí", me: "mí", jou: "ti", je: "ti", hem: "él", haar: "ella", u: "usted", ons: "nosotros", jullie: "ustedes", hen: "ellos", hun: "ellos", ze: "ellos" };
        var naP = words[i + 2];
        if (PPRON[t] !== undefined && w !== "van" && (/^(mij|me|jou|hem|u|hen|hun|ze)$/.test(t) || naP === undefined || PREP[naP] !== undefined || TIME[naP] !== undefined)) {
          var pes = PPRON[t];
          if (prep === "con" && pes === "mí") out.push("conmigo");
          else if (prep === "con" && pes === "ti") out.push("contigo");
          else out.push(prep + " " + pes);
          i += 2; continue;
        }
        var npP = np(words, i + 1, dict);
        if (npP && !npP.proper && ["de", "het", "een", "dit", "dat", "die", "mijn", "je", "zijn", "haar", "ons", "onze", "jouw", "uw", "jullie", "hun"].indexOf(words[i + 1]) < 0) {
          npP = bareNoun(words, i + 1, dict);
        }
        if (w === "van" && npP && (words[i + 1] === "de" || words[i + 1] === "het")) {
          // "van de" + zelfstandig naamwoord: "de" met contractie "del" bij "de" (mannelijk)
          var s = npP.s;
          if (/^el /.test(s)) { out.push(s.replace(/^el /, "del ")); i = npP.end; continue; }
          out.push("de " + s); i = npP.end; continue;
        }
        if (w === "in" && npP && npP.proper) { out.push("en " + npP.s); i = npP.end; continue; }
        if (!npP) {
          if (LOCATION_NL[t] || TIME[t]) { out.push(prep + " " + (TIME[t] || t)); i += 2; continue; }
          return null;
        }
        out.push(contract(prep, npP.s)); i = npP.end; continue;
      }
      if (TIME[w] !== undefined) { out.push(TIME[w]); i++; continue; }
      var npO = np(words, i, dict);
      if (npO) { out.push(npO.s); i = npO.end; continue; }
      var d = dict[w];
      if (d !== undefined && !/\s/.test(d)) { out.push(d); i++; continue; }
      return null;
    }
    var joined = out.join(" ");
    if (withClitic) return clit + "|" + joined;
    return joined;
  }

  // Zijn-zinnen (ser/estar + naamwoord, bijvoeglijk naamwoord of plaats)
  function buildCopula(restN, subjInfo, dict, fem, neg, noSubj, subjEs, inverted) {
    var prefix = neg ? "no " : "";
    var p = subjInfo ? subjInfo.p : 2;
    var g = subjInfo && subjInfo.g ? subjInfo.g : (fem ? "f" : "m");
    var plural = subjInfo && subjInfo.noun ? (p === 5) : (p === 3 || p === 4 || p === 5);
    var conj = VERB.zijn.p[p];
    var words = restN.slice();
    if (!words.length) return null;
    var fF = g === "f";
    // plaats of toestand: "ik ben thuis", "ik ben in Amsterdam", "ik ben moe"
    // tijdsbepaling vooraan of achteraan ("hij is vandaag ziek", "hij is ziek vandaag"): eerst zonder, daarna erachter
    var TIJD_COP = { "vandaag": "hoy", "morgen": "mañana", "nu": "ahora", "gisteren": "ayer", "elkedag": "todos los días",
      vorigeweek: "la semana pasada", volgendeweek: "la semana que viene", vorigjaar: "el año pasado", volgendjaar: "el año que viene",
      vorigemaand: "el mes pasado", volgendemaand: "el mes que viene", heledag: "todo el día", dezeweek: "esta semana", ditjaar: "este año" };
    for (var ti = 0; ti < words.length; ti++) {
      var tw = words[ti], tlen = 0, tes = null;
      if (TIJD_COP[tw] !== undefined) { tes = TIJD_COP[tw]; tlen = 1; }
      else if (/^(aldur|lgdur)/.test(tw) && TIME[tw]) { tes = TIME[tw]; tlen = 1; }
      else if (tw === "elke" && words[ti + 1] === "dag") { tes = "todos los días"; tlen = 2; }
      if (tes && words.length > tlen) {
        var rest = words.slice(0, ti).concat(words.slice(ti + tlen));
        var outT = buildCopula(rest, subjInfo, dict, fem, neg, noSubj, subjEs, inverted);
        if (!outT) return null;
        return outT.replace(/\.$/, "") + " " + tes + ".";
      }
    }
    var first = words[0];
    if (LOCATION_NL[first] !== undefined || /^(in|op|bij|onder|naast|achter|tussen)$/.test(first)) {
      var tail = clauseTail(words, dict);
      if (tail === null) return null;
      // verleden tijd van zijn met een plaats: "ik was thuis" = "estuve en casa" (preterito van estar)
      var ESTAR_PRET = ["estuve", "estuviste", "estuvo", "estuvimos", "estuvisteis", "estuvieron"];
      var estarConj = (PAST_MODE && PAST_MODE.lem === "zijn") ? ESTAR_PRET[p] : ESTAR_FORM[p];
      return prefix + estarConj + (tail ? " " + tail : "") + ".";
    }
    // verleden tijd van zijn zonder plaats ("ik was moe", "hij was lang"): een toestand of eigenschap in het verleden is
    // in het Spaans de onvoltooid verleden tijd. Bouw de zin in de tegenwoordige tijd (zelfde keuze ser/estar) en zet de vorm om.
    if (PAST_MODE && PAST_MODE.lem === "zijn") {
      var pmZ = PAST_MODE; PAST_MODE = null;
      var presZ = null;
      try { presZ = buildCopula(restN, subjInfo, dict, fem, neg, noSubj, subjEs, inverted); } finally { PAST_MODE = pmZ; }
      if (!presZ) return null;
      var IMPF = { estoy: "estaba", "estás": "estabas", "está": "estaba", estamos: "estábamos", "están": "estaban", soy: "era", eres: "eras", es: "era", somos: "éramos", son: "eran" };
      var omgezet = false;
      presZ = presZ.replace(/(^|[\s¿¡])(estoy|estás|está|estamos|están|soy|eres|es|somos|son)(?=[\s.,!?]|$)/i, function (m0, v, f) {
        omgezet = true; var nw = IMPF[f.toLowerCase()]; return v + (f.charAt(0) === f.charAt(0).toUpperCase() ? nw.charAt(0).toUpperCase() + nw.slice(1) : nw);
      });
      if (!omgezet) return null;
      // "estaba"/"era" kan ik of hij/zij zijn: bij hij/zij het onderwerp erbij ("Él estaba enfermo")
      if (subjInfo && subjInfo.p === 2 && !subjEs) {
        presZ = presZ.replace(/^(¿?)([Nn]o )?(Estaba|Era|estaba|era)\b/, function (m0, q, no, f) {
          return q + (subjInfo.g === "f" ? "Ella " : "Él ") + (no ? "no " : "") + f.toLowerCase();
        });
      }
      return presZ;
    }
    if (words.length === 1 && PROPER[first] !== undefined && ["spaans", "nederlands", "engels", "frans"].indexOf(first) >= 0) {
      return prefix + conj + " " + (fF ? natFem(PROPER[first]) : PROPER[first]) + (plural ? "" : "") + ".";
    }
    // "is mijn vader", "is de leraar": naamgroep na ser
    if (POSS[first] !== undefined || first === "de" || first === "het" || first === "een") {
      var npC = np(words, 0, dict);
      if (npC && npC.end === words.length) return prefix + conj + " " + npC.s + ".";
    }
    // plaats-bijwoorden: "het station is dichtbij" = está cerca (niet es)
    var ESTAR_ADV = { dichtbij: "cerca", vlakbij: "cerca", ver: "lejos", overal: "en todas partes" };
    if (words.length === 1 && ESTAR_ADV[first]) return prefix + ESTAR_FORM[p] + " " + ESTAR_ADV[first] + ".";
    // bijvoeglijk naamwoord met vast voorzetsel: "trots op mijn zoon", "boos op mij", "bang voor de hond"
    var NL_AP = { trots: ["orgulloso", { op: "de" }], boos: ["enfadado", { op: "con" }], kwaad: ["enfadado", { op: "con" }],
      blij: ["contento", { met: "con" }], tevreden: ["satisfecho", { met: "con" }], bezorgd: ["preocupado", { om: "por", over: "por" }],
      ongerust: ["preocupado", { om: "por", over: "por" }], getrouwd: ["casado", { met: "con" }], verliefd: ["enamorado", { op: "de" }],
      jaloers: ["celoso", { op: "de" }], moe: ["cansado", { van: "de" }] };
    var AP_INT = { heel: "muy ", erg: "muy ", zo: "muy ", echt: "muy ", tezeer: "demasiado " };
    var apI = AP_INT[words[0]] ? 1 : 0, apInt = apI ? AP_INT[words[0]] : "";
    var apA = NL_AP[words[apI]], apBang = words[apI] === "bang" && (words[apI + 1] === "voor" || words[apI + 1] === "van");
    if ((apA && apA[1][words[apI + 1]]) || apBang) {
      var apP = apBang ? "de" : apA[1][words[apI + 1]], apRest = words.slice(apI + 2), apNp = null;
      var AP_PR = { mij: "mí", me: "mí", jou: "ti", je: "ti", hem: "él", haar: "ella", ons: "nosotros", jullie: "ustedes", hen: "ellos", hun: "ellos", ze: "ellos", u: "usted" };
      if (!apRest.length) return null;
      if (apRest.length === 1 && AP_PR[apRest[0]]) {
        var apPe = AP_PR[apRest[0]];
        apNp = apP === "con" && apPe === "mí" ? "conmigo" : (apP === "con" && apPe === "ti" ? "contigo" : apP + " " + apPe);
      } else {
        var apN = np(apRest, 0, dict);
        if (!apN || apN.end !== apRest.length || !apN.s) return null;
        var apS = apN.s;
        // algemeen meervoud: "bang voor honden" = miedo de los perros (Spaans en Frans willen hier een lidwoord)
        if (algLidwoord && !/^(de|het|een|mijn|je|jouw|zijn|haar|onze|ons|hun|jullie|die|deze|dat|dit|twee|drie)$/.test(apRest[0]) && /s$/.test(apS) && !/^(el|la|los|las|un|una|mi|mis|tu|tus|su|sus|nuestro|nuestra|nuestros|nuestras)\b/.test(apS))
          apS = (/as$/.test(apS.split(" ")[0]) ? "las " : "los ") + apS;
        apNp = (apP + " " + apS).replace(/^de el /, "del ").replace(/^a el /, "al ");
      }
      if (apBang) return prefix + ["tengo", "tienes", "tiene", "tenemos", "tienen", "tienen"][p] + " " + (apInt ? "mucho " : "") + "miedo " + apNp + ".";
      return prefix + ESTAR_FORM[p] + " " + apInt + adjFor(apA[0], fF, plural) + " " + apNp + ".";
    }
    // Gaat het over een persoon? (ik, jij, hij, wij, ... en geen ding als onderwerp)
    var persOnd = p === 0 || p === 1 || p === 3 || p === 4 || !subjEs || /^(él|ella|ellos|ellas|usted|ustedes)$/i.test(String(subjEs));
    // "bang", "hongerig", "dorstig", en "warm" bij een persoon: in het Spaans met tener (tienes miedo, tienes hambre)
    var tnInt = (words[0] === "heel" || words[0] === "erg") && words.length === 2, tnW = tnInt ? words[1] : (words.length === 1 ? first : null);
    var TENER_NL = { bang: ["miedo", "mucho"], hongerig: ["hambre", "mucha"], dorstig: ["sed", "mucha"], warm: ["calor", "mucho"] };
    if (tnW && TENER_NL[tnW] && (tnW !== "warm" || persOnd))
      return prefix + ["tengo", "tienes", "tiene", "tenemos", "tienen", "tienen"][p] + " " + (tnInt ? TENER_NL[tnW][1] + " " : "") + TENER_NL[tnW][0] + ".";
    // "lang" bij een persoon is "alto" (groot van gestalte), bij een ding "largo"
    if (words.length === 1 && (first === "lang" || first === "lange") && persOnd) return prefix + conj + " " + adjFor("alto", fF, plural) + ".";
    // eerst het woord zelf
    if (words.length === 1 && ESTAR_ADJ[first]) {
      var esAdj = ADJ[first] !== undefined ? ADJ[first] : dict[first];
      if (esAdj === undefined) return null;
      var ad = adjFor(esAdj, fF, plural);
      return prefix + ESTAR_FORM[p] + " " + ad + ".";
    }
    // bijvoeglijk naamwoord of naamwoord zonder lidwoord
    if (words.length === 1 && (ADJ[first] !== undefined || dict[first] !== undefined)) {
      var w0 = adjOf(first, dict) || dict[first];
      if (ESTAR_ES[w0]) return prefix + ESTAR_FORM[p] + " " + adjFor(w0, fF, plural) + ".";
      // Woorden uit de vaste lijst met bijvoeglijke naamwoorden zijn altijd bijvoeglijk (cruel, infeliz, sexy, deportista)
      if (ADJ[first] !== undefined || /o$|a$|e$|ísimo$|al$|ble$|il$|ar$/.test(w0) && !/a$/.test(w0.replace(/a$/, "")) && !isNounLike(w0)) {
        return prefix + conj + " " + adjFor(w0, fF, plural) + ".";
      }
      var nounE = dict[first];
      var fm = singFem(nounE);
      if (PROFESSION_ES[nounE]) return prefix + conj + " " + nounE + ".";
      return prefix + conj + " " + (plural ? pluralOf(nounE) : nounE) + ".";
    }
    // "ik ben een leraar" / "ik ben een nieuwe student"
    if (words[0] === "een" && words.length === 2 && dict[words[1]] !== undefined) {
      var nWord = dict[words[1]];
      if (PROFESSION_ES[nWord] || PROFESSION_ES[nWord.replace(/a$/, "o")] || true) {
        return prefix + conj + " " + (plural ? pluralOf(nWord) : nWord) + ".";
      }
    }
    if (words[0] === "een" && words.length >= 2) {
      var nn = nounEs(words[1], dict);
      if (nn && words.length === 2) return prefix + conj + " " + (nn.plural ? pluralOf(nn.es) : nn.es) + ".";
    }
    // Eigen bijvoeglijk naamwoord met "heel/erg/heel erg"
    var inten = words[0] === "heel" || words[0] === "erg" ? "muy " : (words[0] === "tezeer" ? "demasiado " : "");
    var rest2 = inten ? words.slice(1) : words;
    if (rest2.length === 1 && dict[rest2[0]] !== undefined) {
      var ad2 = dict[rest2[0]];
      if (ESTAR_ES[ad2]) return prefix + ESTAR_FORM[p] + " " + inten + adjFor(ad2, fF, plural) + ".";
      return prefix + conj + " " + inten + adjFor(ad2, fF, plural) + ".";
    }
    // Plaatsen met "in"/"op"/"bij" + naam
    return null;
  }
  function isNounLike(w) { return /ción$|dad$|ista$/.test(w); }

  // estar, persoon 0..5 (yo, tú, él, nosotros, ustedes, ellos)
  var ESTAR_FORM = ["estoy", "estás", "está", "estamos", "están", "están"];

  // Vertrekken: "de bus gaat om half twaalf" betekent "sale a las once y media", niet "va a".
  var VERTREK_NL = /\b(bus|bussen|trein|treinen|tram|metro|vliegtuig|vliegtuigen|boot|veerboot)\b/;
  function translateVertrek(text, dict, gen) {
    // "Hoe laat ...?" is een vraag naar de tijd: vertaal als "Wanneer ...?" en zet er "¿A qué hora ...?" van
    var hl = /^(\s*)hoe laat\s+(.+)$/i.exec(String(text || ""));
    if (hl && !/^(is het|is het\?)\s*$/i.test(hl[2].trim())) {
      var o2 = translate(hl[1] + "Wanneer " + hl[2], dict, gen);
      if (o2 && /^¿Cuándo /.test(o2)) return o2.replace(/^¿Cuándo /, "¿A qué hora ");
      return null;
    }
    var out = translate(text, dict, gen);
    if (out && VERTREK_NL.test(lower(String(text))) && /\bgaat om\b/.test(lower(String(text))) && /^(El|La) [^ ]+ va a /.test(out)) {
      out = out.replace(/^((El|La) [^ ]+) va a /, "$1 sale a ");
    }
    return out;
  }
  // Begint de zin met een bekend werkwoord (en niet met een voornaamwoord)? Dan is het een bevel.
  function verbFirst(text) {
    var tk = String(text || "").trim().split(/\s+/), w = (tk[0] || "").toLowerCase().replace(/[^a-zë]/g, "");
    if (tk[1] && OBJ[tk[1].toLowerCase().replace(/[^a-zë]/g, "")] !== undefined && /^(help|luister|kijk|zeg|kom|eet|drink)$/.test(w)) return false;   // "help me": eigen tak hierboven
    return !!(w && FORM[w] && VERB[FORM[w]] && !/^(ben|bent|is|zijn|heb|hebt|heeft|kan|kunt|wil|wilt|moet|mag|ga|gaat|weet|woon|woont|heet|hou|houdt|vind|vindt|begrijp|begrijpt)$/.test(w));
  }
  // Nabewerking van het Spaans:
  //  - "niets/niemand/nooit" vraagt in het Spaans een dubbele ontkenning: "Ik doe niets" = "No hago nada"
  //  - "ik denk dat ..." is in gewoon Spaans "creo que ..."
  var CREO = { pienso: "creo", piensas: "crees", piensa: "cree", pensamos: "creemos", piensan: "creen" };
  // Vaste herstellingen na de vertaling: "op zondag" = el domingo, "wandelen in het park" = pasear por el parque
  function nlEsNazorg(r) {
    if (typeof r !== "string") return r;
    return r.replace(/\ben el (lunes|martes|miércoles|jueves|viernes|sábado|domingo)\b/g, "el $1")
      .replace(/\b(paseo|paseas|pasea|paseamos|pasean) en (el|la)\b/gi, "$1 por $2")
      .replace(/\bcerrad[oa]s? con (el|la|los|las)\b/g, function (m0, d) { return d === "el" ? "cerca del" : "cerca de " + d; });
  }
  function nabewerk(text, r) {
    r = nlEsNazorg(r);
    if (!r || typeof r !== "string") return r;
    r = r.replace(/^(¿?)(Pienso|Piensas|Piensa|Pensamos|Piensan) que\b/, function (m0, q, v) { var c = CREO[v.toLowerCase()]; return q + c.charAt(0).toUpperCase() + c.slice(1) + " que"; });
    // "nooit": "nunca" vóór het werkwoord ("Nunca como carne"), dan is er geen "no" nodig
    if (/\bnooit\b/i.test(String(text)) && !/^¿?(Nunca|No)\b/.test(r)) {
      r = r.replace(/^(¿?)((?:Yo|Tú|Él|Ella|Usted|Nosotros|Nosotras|Ellos|Ellas|Ustedes) )?((?:me|te|le|lo|la|nos|les|los|las|se) )?(\S+) nunca\b/i, function (m0, q, sj, cl, v) {
        var uit = ((sj || "") + "nunca " + (cl || "") + v).toLowerCase();
        return q + uit.charAt(0).toUpperCase() + uit.slice(1);
      });
    }
    if (/\b(niets|niemand)\b/i.test(String(text)) && !/\bniet\b/i.test(String(text)) && /\b(nada|nadie)\b/.test(r) && !/^¿?(No|no)\b/.test(r) && !/^¿?(Nada|Nadie|Nunca)\b/.test(r)) {
      r = r.replace(/^(¿?)((?:Yo|Tú|Él|Ella|Usted|Nosotros|Nosotras|Ellos|Ellas|Ustedes) )?/, function (m0, q, sj) {
        return q + (sj ? sj + "no " : "No ");
      }).replace(/^(¿?No )(\S)/, function (m0, a, b) { return a + b.toLowerCase(); });
    }
    // "nadie" als lijdend voorwerp krijgt de persoonlijke a: "No veo a nadie"
    r = r.replace(/(\S) nadie\b/g, function (m0, x) { return x === "a" ? m0 : x + " a nadie"; });
    return r;
  }
  // Vaste zinnen uit de zinsmodule (zin-lex.js, ook de goedgekeurde gewone zinnen van de gebruiker) gaan voor
  function vastNl(text) {
    if (typeof ZINC === "undefined" || !ZINC.NLIDX || typeof text !== "string") return null;
    var k = ZINC.NLIDX[ZINC.normKey(text)];
    var f = k ? ZINC.FIXED[ZINC.fold(k)] : null;
    if (!f || !f.es) return null;
    var es = ZINC.cap(f.es), q = /\?\s*$/.test(text) || /\?\s*$/.test(f.nl || "") || /\?\s*$/.test(f.en || "");
    return q ? "¿" + es + "?" : es + ".";
  }
  // "ik maak me zorgen over mijn zoon" = me preocupo por mi hijo
  function zorgen(text, dict, gen) {
    var m = /^\s*(ik|je|jij|hij|zij|ze|we|wij|jullie)\s+(maak|maakt|maken)\s+(me|mij|je|zich|ons)\s+zorgen\s+(over|om)\s+(.+?)\s*[.!]?\s*$/i.exec(String(text || ""));
    if (!m) return null;
    var ziet = translateNa("Ik zie " + m[5] + ".", dict, gen);
    if (!ziet || !/^Veo /.test(ziet)) return null;
    var s0 = m[1].toLowerCase(), meerv = /^(maken)$/i.test(m[2]);
    var v = s0 === "ik" ? "Me preocupo" : (s0 === "je" || s0 === "jij") ? "Te preocupas" : (s0 === "we" || s0 === "wij") ? "Nos preocupamos" : (meerv || s0 === "jullie") ? "Se preocupan" : "Se preocupa";
    return v + " por " + ziet.replace(/^Veo (a )?/, "");
  }
  // Spaans: voltooide tijd met een afgesloten tijdstip wordt verleden tijd, met het tijdstip vooraan
  // ("He trabajado ayer mucho" -> "Ayer trabajé mucho", "He visto la semana pasada la película" -> "La semana pasada vi la película")
  var PRET_ONR = { estado: "estuve|estuviste|estuvo|estuvimos|estuvisteis|estuvieron", tenido: "tuve|tuviste|tuvo|tuvimos|tuvisteis|tuvieron",
    podido: "pude|pudiste|pudo|pudimos|pudisteis|pudieron", querido: "quise|quisiste|quiso|quisimos|quisisteis|quisieron",
    sabido: "supe|supiste|supo|supimos|supisteis|supieron", venido: "vine|viniste|vino|vinimos|vinisteis|vinieron",
    sido: "fui|fuiste|fue|fuimos|fuisteis|fueron", ido: "fui|fuiste|fue|fuimos|fuisteis|fueron", hecho: "hice|hiciste|hizo|hicimos|hicisteis|hicieron",
    visto: "vi|viste|vio|vimos|visteis|vieron", dicho: "dije|dijiste|dijo|dijimos|dijisteis|dijeron", puesto: "puse|pusiste|puso|pusimos|pusisteis|pusieron",
    escrito: "escribí|escribiste|escribió|escribimos|escribisteis|escribieron", vuelto: "volví|volviste|volvió|volvimos|volvisteis|volvieron",
    abierto: "abrí|abriste|abrió|abrimos|abristeis|abrieron", roto: "rompí|rompiste|rompió|rompimos|rompisteis|rompieron",
    leído: "leí|leíste|leyó|leímos|leísteis|leyeron", dormido: "dormí|dormiste|durmió|dormimos|dormisteis|durmieron",
    pedido: "pedí|pediste|pidió|pedimos|pedisteis|pidieron", traído: "traje|trajiste|trajo|trajimos|trajisteis|trajeron",
    dado: "di|diste|dio|dimos|disteis|dieron", conducido: "conduje|condujiste|condujo|condujimos|condujisteis|condujeron" };
  var HABER_P = { he: 0, has: 1, ha: 2, hemos: 3, "habéis": 4, han: 5 };
  var AFGESLOTEN = /\b(ayer|anoche|anteayer|la semana pasada|el año pasado|el mes pasado)\b/i;
  function voltooidNaarVerleden(es) {
    if (typeof es !== "string" || /[¿?]/.test(es)) return es;
    var tm = AFGESLOTEN.exec(es);
    var m = /^(No )?(he|has|ha|hemos|habéis|han) ((?:me |te |se |nos |lo |la |le |los |las )?)?(\S*?(?:ado|ido|ído|cho|sto|to|ierto))\b/i.exec(es);
    if (!tm || !m) return es;
    var p = HABER_P[m[2].toLowerCase()], pp = m[4].toLowerCase(), vorm = null;
    if (PRET_ONR[pp]) vorm = PRET_ONR[pp].split("|")[p];
    else if (/ado$/.test(pp)) { var st = pp.slice(0, -3); vorm = st + ["é", "aste", "ó", "amos", "asteis", "aron"][p]; if (p === 0) vorm = vorm.replace(/cé$/, "qué").replace(/gé$/, "gué").replace(/zé$/, "cé"); }
    else if (/ido$/.test(pp)) { var st2 = pp.slice(0, -3); vorm = st2 + ["í", "iste", "ió", "imos", "isteis", "ieron"][p]; }
    if (!vorm) return es;
    var rest = es.slice(m[0].length);
    var tijd = tm[0], zonder = (m[3] || "") + vorm + rest;
    zonder = zonder.replace(new RegExp("\\s*\\b" + tijd + "\\b", "i"), "").replace(/\s+([.!])$/, "$1").replace(/\s{2,}/g, " ");
    var neg = m[1] ? "no " : "";
    var uit = tijd.charAt(0).toUpperCase() + tijd.slice(1).toLowerCase() + " " + neg + zonder.charAt(0).toLowerCase() + zonder.slice(1);
    return uit;
  }
  // "aan het … zijn" en "zin om/in": deze regels kennen ze niet (de betekenisbank doet de gewone gevallen);
  // liever geen vertaling dan "Estoy a los trabajos" of "Tengo sentido"
  var ONBEKEND_NL = /\baan het [a-z]+en\b|\bzin (om|in)\b/i;
  // "¿Por qué vienes no?" -> "¿Por qué no vienes?"
  function vraagNo(es) {
    return typeof es === "string" ? es.replace(/^¿(Por qué|Qué|Dónde|Cuándo|Cómo|Quién|Adónde) ((?:me |te |lo |la |le |nos |los |las )?\S+) no\b/, "¿$1 no $2") : es;
  }
  function translateNa(text, dict, gen) { if (ONBEKEND_NL.test(String(text || ""))) return null; var v = vastNl(text); if (v) return v; var zg = zorgen(text, dict, gen); if (zg) return zg; return vraagNo(voltooidNaarVerleden(nabewerk(text, translateVertrek(text, dict, gen)))); }
  // Weer met "erg/heel": "Het is erg koud" = "Hace mucho frío"; hoeveelheid direct na het werkwoord: "Trabajé mucho la semana pasada"
  // "aan het + infinitief": herschrijf naar de gewone tegenwoordige tijd en onthoud het werkwoord en de persoon
  var NL_INF_IDX = null;
  function aanHetZin(t) {
    var m = /^(\s*)(?:(wat|waar|wie|waarom|hoe|wanneer)\s+)?(ben|bent|is|zijn)\s+(ik|je|jij|u|hij|zij|ze|we|wij|jullie)\b(.*?)\s+aan het\s+([a-zà-ÿ]+)\s*([?.!]?)\s*$/i.exec(t), q = true, sub, aux, wh, rest, inf, pun;
    if (m) { wh = m[2]; aux = m[3].toLowerCase(); sub = m[4].toLowerCase(); rest = m[5]; inf = m[6].toLowerCase(); pun = m[7] || "?"; }
    else if ((m = /^(\s*)(ik|je|jij|u|hij|zij|ze|we|wij|jullie)\s+(ben|bent|is|zijn)\b(.*?)\s+aan het\s+([a-zà-ÿ]+)\s*([.!]?)\s*$/i.exec(t))) { q = false; sub = m[2].toLowerCase(); aux = m[3].toLowerCase(); rest = m[4]; inf = m[5].toLowerCase(); pun = m[6] || "."; }
    else return null;
    if (typeof ZIN_LEX_NL === "undefined") return null;
    if (!NL_INF_IDX) { NL_INF_IDX = {}; Object.keys(ZIN_LEX_NL.VERBS).forEach(function (k) { var e = ZIN_LEX_NL.VERBS[k]; if (e && e.inf && !e.sep && e.pres && !NL_INF_IDX[e.inf]) NL_INF_IDX[e.inf] = { es: k, pres: e.pres.split(" ") }; }); }
    var v = NL_INF_IDX[inf]; if (!v || /\s/.test(v.es) || /se$/.test(v.es)) return null;
    var P = { ik: 0, je: 1, jij: 1, u: 2, hij: 2, zij: aux === "zijn" ? 5 : 2, ze: aux === "zijn" ? 5 : 2, we: 3, wij: 3, jullie: 4 }[sub];
    var AUXOK = { 0: "ben", 1: "bent|ben", 2: "is|bent", 3: "zijn", 4: "zijn", 5: "zijn" }[P];
    if (!new RegExp("^(" + AUXOK + ")$").test(aux)) return null;
    var vf = q && P === 1 ? v.pres[0] : v.pres[P === 2 && sub === "u" ? 2 : P];
    var zin = q ? (wh ? wh.charAt(0).toUpperCase() + wh.slice(1) + " " + vf : vf.charAt(0).toUpperCase() + vf.slice(1)) + " " + sub + rest + pun
                : sub.charAt(0).toUpperCase() + sub.slice(1) + " " + vf + rest + pun;
    return { zin: zin, es: v.es, p: P === 2 && sub === "u" ? 2 : P };
  }
  // "Hij houdt van voetbal" = A él le gusta el fútbol: bij "le gusta / le duele / le encanta" gaat anders verloren of het hij of zij is.
  // Alleen voor de tussenzin naar de andere talen; de Spaanse app toont het gewone "Le gusta …".
  // tijdsbepaling in het midden of achteraan ("Kun je een tafel reserveren voor vanavond?"): als de zin anders mislukt,
  // vertaal zonder de tijd en zet de Spaanse tijd achteraan ("¿Puedes reservar una mesa para esta noche?")
  var NL_TIJD_ES = { "voor vanavond": "para esta noche", "voor morgen": "para mañana", "voor vandaag": "para hoy", vanavond: "esta noche", morgen: "mañana", vandaag: "hoy", straks: "luego", "volgende week": "la semana que viene" };
  function translateMetTijd(text, dict, gen) {
    var r = translateNaWeer(text, dict, gen);
    if (r) return r;
    var t = String(text || ""), m = /^(\S+\s.*?)\s+(voor vanavond|voor morgen|voor vandaag|vanavond|morgen|vandaag|straks|volgende week)\b(.*)$/i.exec(t);
    if (!m || /^\s*$/.test(m[1])) return r;
    var zonder = (m[1] + m[3]).replace(/\s+([?.!])/, "$1"), r2 = translateNaWeer(zonder, dict, gen);
    if (typeof r2 !== "string") return r;
    var es = NL_TIJD_ES[m[2].toLowerCase()];
    return r2.replace(/\s*([?.!])\s*$/, " " + es + "$1");
  }
  function metHijZij(text, r) {
    var m = /^\s*(hij|zij|ze)\s+([a-zà-ÿ]+)\b/i.exec(String(text || ""));
    if (typeof r === "string" && m && (m[1].toLowerCase() === "hij" || /(t|is)$/i.test(m[2])) && /^(no )?le (gusta|gustan|encanta|encantan|duele|duelen)\b/i.test(r))
      r = (m[1].toLowerCase() === "hij" ? "A él " : "A ella ") + r.charAt(0).toLowerCase() + r.slice(1);
    return r;
  }
  function translateNaWeer(text, dict, gen) {
    vulPast();
    // weerzinnen (met vandaag/morgen/gisteren, toekomst, verleden): de gedeelde weermodule in zin-in.js
    if (typeof ZIN !== "undefined" && ZIN.weer) { var wz = null; try { wz = ZIN.weer(text, "nl", "es"); } catch (e) { wz = null; } if (wz) return wz; }
    // scheidbare werkwoorden die zonder deeltje hetzelfde betekenen: "Ik bel je morgen op" = Ik bel je morgen; "ophangen" = hangen
    var sepT = String(text || "");
    if (/\b(bel|belt|bellen|belde|belden)\b/i.test(sepT) && /\s+op\s*([.!?]?)\s*$/i.test(sepT)) return translateNaWeer(sepT.replace(/\s+op\s*([.!?]?)\s*$/i, "$1"), dict, gen);
    if (/\b(ophangen|opbellen)\b/i.test(sepT)) return translateNaWeer(sepT.replace(/\bop(hangen|bellen)\b/gi, "$1"), dict, gen);
    // voorzetsel + vraagwoord vooraan ("Met wie ga je?", "Met hoeveel kinderen kom je?") kent deze module niet:
    // "met" werd het werkwoord meten ("¿Mide quién voy te?")
    if (/^\s*(met|voor|van|naar|bij|over|op|aan|in|uit|zonder|tegen|tot|om)\s+(wie|wat|hoeveel|welke|welk|waar)\b/i.test(String(text || ""))) return null;
    // "Wat ben je aan het lezen?" = ¿Qué estás leyendo? (duurvorm): vertaal de gewone vorm en zet het werkwoord om
    var aanHet = aanHetZin(String(text || ""));
    if (aanHet) {
      var ahEs = translateNaWeer(aanHet.zin, dict, gen);
      if (typeof ahEs === "string" && typeof ZINC !== "undefined") {
        var ahF = ZINC.esForm(aanHet.es, "pres", aanHet.p), ahE = ZINC.esForm("estar", "pres", aanHet.p), ahG = ZINC.esGer(aanHet.es);
        if (ahF && ahE && ahG && new RegExp("(^|[^a-záéíóúñ])" + ahF + "(?![a-záéíóúñ])", "i").test(ahEs)) return ahEs.replace(new RegExp("(^|[^a-záéíóúñ])" + ahF + "(?![a-záéíóúñ])", "i"), function (m, v) { return v + ahE + " " + ahG; }).replace(/^([¿¡]?)([a-záéíóúñ])/, function (m, a, b) { return a + b.toUpperCase(); });
      }
      return null;
    }
    // "Wonen jullie hier?" / "Hebben ze honger?": meervoudsonderwerp na het werkwoord raakt de module kwijt
    // ("¿Os vive aquí?", "¿Tiene hambre ella?"): vertaal als "Jullie wonen hier?" (zelfde vraag, gewone volgorde)
    var mvq = /^(\s*)([a-zà-ÿ]+(?:en|aan))\s+(jullie|ze|zij|wij|we)\b(.*\?)\s*$/i.exec(String(text || ""));
    if (mvq && !/^(heten|zullen)$/i.test(mvq[2])) { var mvt = mvq[3].charAt(0).toUpperCase() + mvq[3].slice(1).toLowerCase() + " " + mvq[2].toLowerCase() + mvq[4]; return translateNaWeer(mvt, dict, gen); }
    var text0 = text;
    var wk = /^\s*het\s+is\s+(?:erg|heel|zo|echt)\s+(koud|warm|heet)\s*([.!]?)\s*$/i.exec(String(text || ""));
    if (wk) return "Hace mucho " + (/koud/i.test(wk[1]) ? "frío" : "calor") + ".";
    // "De kat ligt onder de tafel" = El gato está debajo de la mesa: liggen/staan + plaats = estar
    text = String(text || "").replace(/^(\s*\S+(?:\s+\S+)?\s+)(lig|ligt|liggen|lag|lagen|staat|staan|stond|stonden)(\s+(?:op|in|onder|naast|achter|voor|bij|tussen)\s+\S+)/i, function (m, s0, v, r) {
      var w = s0.trim().toLowerCase(), jij = /^(je|jij|u)$/.test(w);
      var z = { lig: "ben", ligt: jij ? "bent" : "is", liggen: "zijn", lag: "was", lagen: "waren", staat: jij ? "bent" : "is", staan: "zijn", stond: "was", stonden: "waren" }[v.toLowerCase()];
      return s0 + z + r;
    });
    // stopwoordje "wel" midden in de zin ("Ik help je wel", "Ik kom wel") heeft geen Spaans woord: weglaten
    text = String(text || "").replace(/^(\s*\S+\s+\S+(?:\s+\S+)?)\s+wel\b(?=\s*[.!]?\s*$)/i, "$1").replace(/^(\s*(?:ik|je|jij|u|hij|zij|ze|we|wij|jullie)\s+\S+)\s+wel\s+/i, "$1 ");
    // "Volgend jaar wil ik naar Mexico" = ... wil ik naar Mexico gaan (willen/moeten + naar zonder werkwoord)
    text = String(text || "").replace(/^(.*\b(?:wil|wilt|willen|moet|moeten)\b.*\bnaar\s+(?:\S+\s+){0,2}?(\S+?))\s*([.!?]?)\s*$/i, function (m, body, last, e) {
      if (/\bgaan\b/i.test(body) || (/en$/i.test(last) && FORM[last.toLowerCase()] !== undefined)) return m;
      // er staat al een ander werkwoord ("mijn paspoort meenemen naar ..."): niets toevoegen
      var voor = body.split(/\bnaar\b/i)[0].split(/\s+/).slice(1);
      if (voor.some(function (w) { w = w.toLowerCase(); return /en$/.test(w) && FORM[w] !== undefined && !/^(willen|moeten|we|wij|jullie|zullen)$/.test(w); })) return m;
      return body + " gaan" + (e || ".");
    });
    // "Ik lees graag" = me gusta leer; "Ik leer koken" = aprendo a cocinar: bouw met "willen" + infinitief en zet daarna
    // de vorm van querer om (quiero -> me gusta / aprendo a)
    var omzet = null;
    var gq = /^(\s*)(?:(wat|waar|wanneer|hoe|waarom)\s+)?(\S+)\s+(ik|je|jij|u|hij|zij|ze|we|wij|jullie)\s+graag\b(.*)$/i.exec(String(text || "")) ;
    var gs = /^(\s*)(ik|je|jij|u|hij|zij|ze|we|wij|jullie)\s+(\S+)\s+graag\b(.*)$/i.exec(String(text || ""));
    var WIL = { ik: "wil", je: "wilt", jij: "wilt", u: "wilt", hij: "wil", zij: null, ze: null, we: "willen", wij: "willen", jullie: "willen" };
    var WILV = { ik: "wil", je: "wil", jij: "wil", u: "wilt", hij: "wil", zij: null, ze: null, we: "willen", wij: "willen", jullie: "willen" };
    var infVan = function (w) { var l = FORM[w.toLowerCase()]; return l && VERB[l] && !VERB[l].modal && !VERB[l].copula && l !== "hebben" && l !== "zijn" ? l : null; };
    if (gq && gq[2] && infVan(gq[3]) && WILV[gq[4].toLowerCase()]) {
      var rq = gq[5].replace(/\s*\?\s*$/, "");
      text = gq[1] + gq[2] + " " + WILV[gq[4].toLowerCase()] + " " + gq[4] + (rq.trim() ? " " + rq.trim() : "") + " " + infVan(gq[3]) + "?"; omzet = "gustar";
    } else if (gs && infVan(gs[3]) && WIL[gs[2].toLowerCase()]) {
      var rs = gs[4].replace(/\s*([.!])?\s*$/, "");
      text = gs[1] + gs[2] + " " + WIL[gs[2].toLowerCase()] + (rs.trim() ? " " + rs.trim() : "") + " " + infVan(gs[3]) + "."; omzet = "gustar";
    }
    var lq = /^(\s*)(ik|je|jij|u|hij|zij|ze|we|wij|jullie)\s+(leer|leert|leren)\s+(\S+?)\s*([.!])?\s*$/i.exec(String(text || ""));
    if (lq && FORM[lq[4].toLowerCase()] === lq[4].toLowerCase() && VERB[lq[4].toLowerCase()] && WIL[lq[2].toLowerCase()]) {
      text = lq[1] + lq[2] + " " + WIL[lq[2].toLowerCase()] + " " + lq[4] + "."; omzet = "aprender";
    }
    // vragen om iets te doen: "Mag ik / Mag het raam open?" = ¿Puedo abrir la ventana?; "Zullen we samen eten?" = ¿Comemos juntos?
    text = String(text || "").replace(/^(\s*)mag (het|de) (\S+) (open|dicht)\s*\?\s*$/i, function (m, s0, d, n, od) { return s0 + "Kan ik " + d + " " + n + " " + (od.toLowerCase() === "open" ? "openen" : "sluiten") + "?"; })
      .replace(/\b(open|dicht)doen\b/gi, function (m, od) { return od.toLowerCase() === "open" ? "openen" : "sluiten"; })
      .replace(/^(\s*)mag (ik|we|wij)\b/i, function (m, s0, w) { return s0 + (w.toLowerCase() === "ik" ? "Kan ik" : "Kunnen we"); })
      .replace(/^(\s*)zullen (we|wij) (?:een stukje )?(.*?)\s*(\S+en)\s*\?\s*$/i, function (m, s0, w, mid, inf) { return s0 + inf.charAt(0).toUpperCase() + inf.slice(1) + " we" + (mid ? " " + mid : "") + "?"; });
    // "Ik ben mijn sleutels kwijt" = he perdido mis llaves (kwijt zijn = verloren hebben)
    text = String(text || "").replace(/^(\s*(?:ik|je|jij|u|hij|zij|ze|we|wij|jullie|[a-z]+\s+[a-z]+)\s+)(ben|bent|is|zijn)\s+(.+?)\s+kwijt\s*([.!?]?)\s*$/i, function (m, s0, v, x, e) {
      return s0 + { ben: "heb", bent: "hebt", is: "heeft", zijn: "hebben" }[v.toLowerCase()] + " " + x + " verloren" + (e || ".");
    });
    // "we doen elke zaterdag boodschappen" = hacemos la compra todos los sábados: "de boodschappen" direct na het werkwoord
    text = String(text || "").replace(/^(\s*(?:ik|je|jij|u|hij|zij|ze|we|wij|jullie)\s+(?:doe|doet|doen|deed|deden))\s+((?:\S+\s+){0,3}?)(?:de\s+)?boodschappen\s*([.!]?)\s*$/i, function (m, v, mid, end) {
      return /\b(geen|niet|nooit)\b/i.test(mid) ? m : v + " de boodschappen" + (mid.trim() ? " " + mid.trim() : "") + (end || ".");
    });
    // lichaamsdeel gebroken/gesneden: "Hij heeft zijn arm gebroken" = Él se ha roto el brazo; "Ik heb in mijn vinger gesneden" = Me he cortado el dedo
    if (typeof ZINC !== "undefined" && ZINC.LIJF) {
      var lt = String(text || "").trim(), lq = /\?\s*$/.test(lt), lm;
      var LP = { ik: [0, "mijn"], je: [1, "je"], jij: [1, "je|jouw"], u: [2, "uw", "usted"], hij: [2, "zijn", "él"], zij: [2, "haar", "ella"], we: [3, "onze|ons"], wij: [3, "onze|ons"], jullie: [4, "jullie"] };
      var LH = { heb: [0, 1], hebt: [1], heeft: [2], hebben: [3, 4] };
      if ((lm = /^(ik|je|jij|u|hij|zij|we|wij|jullie)\s+(heb|hebt|heeft|hebben)\s+(in\s+)?(\S+)\s+(\S+)\s+(gebroken|gesneden)\s*[.!]?$/i.exec(lt)) && !lq ||
          (lm = /^(heb|hebt|heeft|hebben)\s+(ik|je|jij|u|hij|zij|we|wij|jullie)\s+(in\s+)?(\S+)\s+(\S+)\s+(gebroken|gesneden)\s*\?$/i.exec(lt)) && lq) {
        var lsw = (lq ? lm[2] : lm[1]).toLowerCase(), lhw = (lq ? lm[1] : lm[2]).toLowerCase(), lpo = lm[4].toLowerCase(), ldw = lm[5].toLowerCase(), lvw = lm[6].toLowerCase();
        var lpp = LP[lsw], ldeel = null;
        Object.keys(ZINC.LIJF).forEach(function (k) { if (ZINC.LIJF[k].nl === ldw) ldeel = k; });
        var lvk = lvw === "gebroken" ? "romper" : "cortar";
        if (lpp && ldeel && LH[lhw] && LH[lhw].indexOf(lpp[0]) >= 0 && new RegExp("^(" + lpp[1] + ")$").test(lpo) && !!lm[3] === !!ZINC.LIJF_V[lvk].inDe && !(lsw === "je" && lhw === "hebt" && lq)) {
          var lp = lpp[0], le = ZINC.LIJF[ldeel].es;
          var lcore = (lpp[2] ? lpp[2] + " " : "") + ["me", "te", "se", "nos", "os"][lp] + " " + ["he", "has", "ha", "hemos", "habéis"][lp] + " " + ZINC.LIJF_V[lvk].es[0] + " " + (le[1] === "f" ? "la " : "el ") + le[0];
          return lq ? "¿" + lcore.charAt(0).toUpperCase() + lcore.slice(1) + "?" : lcore.charAt(0).toUpperCase() + lcore.slice(1) + ".";
        }
      }
    }
    // pijn: "Mijn zoon heeft keelpijn" = A mi hijo le duele la garganta; "Mijn been doet pijn" = Me duele la pierna
    var PIJN_NL = { keel: "la garganta", hoofd: "la cabeza", buik: "el estómago", maag: "el estómago", rug: "la espalda", kies: "las muelas", tand: "las muelas", kiezen: "las muelas", oor: "el oído", been: "la pierna", arm: "el brazo", voet: "el pie", voeten: "los pies", knie: "la rodilla", hand: "la mano" };
    var CL_NL = { ik: "me", je: "te", jij: "te", u: "le", hij: "le", zij: "le", ze: "le", we: "nos", wij: "nos", jullie: "os" };
    var POS_NL = { mijn: "me", je: "te", jouw: "te", uw: "le", zijn: "le", haar: "le", onze: "nos", ons: "nos", hun: "les" };
    var pt = String(text || "").trim(), pq = /\?\s*$/.test(pt), pm;
    var pijnEs = function (pre, neg, cl, deel) { var dl = PIJN_NL[deel]; if (!dl) return null; var core = (pre ? pre + " " : "") + (neg ? "no " : "") + cl + " " + (/^las |^los /.test(dl) ? "duelen" : "duele") + " " + dl; return pq ? "¿" + core.charAt(0).toUpperCase() + core.slice(1) + "?" : core.charAt(0).toUpperCase() + core.slice(1) + "."; };
    if ((pm = /^(ik|je|jij|u|hij|zij|ze|we|wij|jullie)\s+(?:heb|hebt|heeft|hebben)\s+(geen\s+)?(\S+?)pijn\s*[.!?]?$/i.exec(pt)) || (pm = /^(?:heb|hebt|heeft|hebben)\s+(ik|je|jij|u|hij|zij|ze|we|wij|jullie)\s+(geen\s+)?(\S+?)pijn\s*\??$/i.exec(pt))) {
      var r1 = pijnEs("", !!pm[2], CL_NL[pm[1].toLowerCase()], pm[3].toLowerCase()); if (r1) return r1;
    }
    if ((pm = /^((?:mijn|je|jouw|zijn|haar|onze|ons|hun|de|het)\s+\S+)\s+(?:heeft|hebben)\s+(geen\s+)?(\S+?)pijn\s*[.!?]?$/i.exec(pt))) {
      var npEs = translateNa(pm[1] + " is goed.", dict, gen);
      npEs = npEs && npEs.replace(/\s+(es|está)\s+\S+\.$/, "");
      if (npEs) { var r2 = pijnEs("A " + npEs.charAt(0).toLowerCase() + npEs.slice(1), !!pm[2], "le", pm[3].toLowerCase()); if (r2) return r2; }
    }
    if ((pm = /^(mijn|je|jouw|zijn|haar|onze|ons|hun|uw)\s+(\S+)\s+(?:doet|doen)\s+(geen\s+)?pijn\s*[.!?]?$/i.exec(pt))) {
      var r3 = pijnEs("", !!pm[3], POS_NL[pm[1].toLowerCase()], pm[2].toLowerCase()); if (r3) return r3;
    }
    // "de hond uitlaten" = sacar al perro: het deeltje "uit" achteraan, met de hond ertussen
    var hu = /^(\s*)(ik|je|jij|u|hij|zij|ze|we|wij|jullie)\s+(laat|laten|liet|lieten)\s+((?:de|mijn|je|jouw|zijn|haar|onze|ons|hun)\s+hond(?:je)?)\b(.*?)\s+uit\s*([.!]?)\s*$/i.exec(String(text || ""));
    if (hu) {
      var HUP = { ik: 0, je: 1, jij: 1, u: 2, hij: 2, zij: 2, ze: 2, we: 3, wij: 3, jullie: 5 };
      var past = /^(liet|lieten)$/i.test(hu[3]), p = HUP[hu[2].toLowerCase()];
      if (/^(ze|zij)$/i.test(hu[2]) && /^(laten|lieten)$/i.test(hu[3])) p = 5;
      var vEs = (past ? ["saqué", "sacaste", "sacó", "sacamos", "sacaron", "sacaron"] : ["saco", "sacas", "saca", "sacamos", "sacan", "sacan"])[p];
      var hn = translateNa(hu[2] + " heb " + hu[4] + hu[5] + ".", dict, gen);   // het bezit en de tijd via de gewone regels
      var hm = hn && /^(?:Tengo|Tienes|Tiene|Tenemos|Tienen)\s+(el|mi|tu|su|nuestro)\s+perro\b(.*?)\.?$/.exec(hn);
      if (hm) return cap(vEs + " " + (hm[1] === "el" ? "al" : "a " + hm[1]) + " perro" + hm[2] + ".");
    }
    var r = translateNa(text, dict, gen);
    if (typeof r === "string" && omzet) {
      var QG = { quiero: "me gusta", quieres: "te gusta", quiere: "le gusta", queremos: "nos gusta", "queréis": "os gusta", quieren: "les gusta" };
      var QA = { quiero: "aprendo a", quieres: "aprendes a", quiere: "aprende a", queremos: "aprendemos a", "queréis": "aprendéis a", quieren: "aprenden a" };
      var vervang = false;
      r = r.replace(/(^|[¿¡\s])(Quiero|Quieres|Quiere|Queremos|Queréis|Quieren|quiero|quieres|quiere|queremos|queréis|quieren)\b/, function (m, v, q) {
        vervang = true; var n = (omzet === "gustar" ? QG : QA)[q.toLowerCase()];
        return v + (q.charAt(0) === q.charAt(0).toUpperCase() ? n.charAt(0).toUpperCase() + n.slice(1) : n);
      });
      if (!vervang || /\b(no|nunca)\b/.test(r) && omzet === "gustar" && /\b(no)\s+(me|te|le|nos|os|les) gusta/.test(r) === false) r = vervang ? r : null;
    }
    // "een glas water" = un vaso de agua: tussen maat en inhoud hoort "de"
    if (typeof r === "string") r = r.replace(/\b(vasos?|tazas?|botellas?|kilos?|litros?|trozos?|latas?|cajas?|copas?) (?!de\b)([a-záéíóúñ]+)\b/g, function (m, h, n) { return esZn(n) ? h + " de " + n : m; });
    // tijd vooraan in het Nederlands = vooraan in het Spaans ("Volgend jaar wil ik ..." = "El año que viene quiero ...")
    if (typeof r === "string" && !/^[¿¡]/.test(r)) {
      var tv = /^\s*(volgend jaar|vorig jaar|volgende week|vorige week|volgende maand|vorige maand|morgen|vandaag|gisteren|vanavond|overmorgen)\b/i.exec(String(text || ""));
      var TES = { "volgend jaar": "el año que viene", "vorig jaar": "el año pasado", "volgende week": "la semana que viene", "vorige week": "la semana pasada",
        "volgende maand": "el mes que viene", "vorige maand": "el mes pasado", morgen: "mañana", vandaag: "hoy", gisteren: "ayer", vanavond: "esta noche", overmorgen: "pasado mañana" };
      var te = tv && TES[tv[1].toLowerCase()];
      if (te) {
        var ri = r.toLowerCase().indexOf(" " + te);
        if (ri > 0 && !(te === "mañana" && /mañana por la/.test(r))) {
          var zonder = (r.slice(0, ri) + r.slice(ri + te.length + 1)).replace(/\s+([.,!?])/g, "$1");
          r = te.charAt(0).toUpperCase() + te.slice(1) + " " + zonder.charAt(0).toLowerCase() + zonder.slice(1);
        }
      }
    }
    // "Zullen we (een stukje) wandelen?" = ¿Damos un paseo?
    if (typeof r === "string" && /^\s*zullen (we|wij)\b/i.test(String(text0 || ""))) r = r.replace(/^¿Paseamos\b/, "¿Damos un paseo");
    if (typeof r === "string") r = r.replace(/\b(de|a) el\b/g, function (m, p) { return p === "de" ? "del" : "al"; });   // al lado del teléfono
    // naar familie = a casa de ("Voy a casa de mi abuela"), niet "a mi abuela"
    if (typeof r === "string" && /\b(voy|vas|va|vamos|vais|van|fui|fuiste|fue|fuimos|fueron|vengo|vienes|viene|venimos|vienen|vuelvo|vuelves|vuelve|volvemos|vuelven|ir|venir|volver)\b/i.test(r))
      r = r.replace(/\b(a|al) (?:(mi|tu|su|nuestro|nuestra|mis|tus|sus|nuestros|nuestras|la|los|las) )?(abuela|abuelo|abuelos|madre|padre|padres|hermano|hermana|hermanos|tío|tía|tíos|primo|prima|amigo|amiga|amigos|amigas|novio|novia|vecino|vecina|suegra|suegro)\b/g, function (m, a, d, n) {
        return "a casa " + (a === "al" ? "del" : "de " + (d || "")).replace(/\s+$/, "") + " " + n;
      }).replace(/\s+/g, " ");
    if (typeof r === "string") r = r.replace(/\b(la semana pasada|el año pasado|el mes pasado|la semana que viene|el año que viene|ayer|hoy|mañana|esta semana|todo el día) (mucho|poco|bastante)(?=[.!?]|$)/gi, "$2 $1");
    return r;
  }
  return { translate: translateMetTijd, metHijZij: metHijZij, verbFirst: verbFirst, zetAlgLidwoord: function (b) { algLidwoord = b !== false; } };
})();
