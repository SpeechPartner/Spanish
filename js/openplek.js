// Zinnen met een open plek, deel 2 (na reiszinnen.js): gezondheid, vervoer, wonen, winkel en regelen, van nl/en/de/fr naar
// het Spaans. "Mijn {lichaam} doet pijn" + "sinds gisteren" is één regel. Past er iets niet, dan komt er null uit en gaat
// de gewone vertaler verder. Geen taalmodel. Tests: tests/test-openplek.js.
(function (root) {
  "use strict";
  var K = { nl: 0, en: 1, de: 2, fr: 3 };
  // Lijsten: [Spaans met lidwoord, nl, en, de, fr]; woorden zonder lidwoord, varianten met |. Achter het Spaans: "+" = meervoud.
  var LIJST = {
    lichaam: `la cabeza|hoofd|head|kopf|tête
el cuello|nek|neck|nacken|cou
la garganta|keel|throat|hals|gorge
la espalda|rug|back|rücken|dos
la barriga|buik|belly,tummy|bauch|ventre
el estómago|maag|stomach|magen|estomac
el pecho|borst|chest|brust|poitrine
el brazo|arm|arm|arm|bras
la mano|hand|hand|hand|main
la muñeca|pols|wrist|handgelenk|poignet
el dedo|vinger|finger|finger|doigt
el codo|elleboog|elbow|ellbogen,ellenbogen|coude
el hombro|schouder|shoulder|schulter|épaule
la pierna|been|leg|bein|jambe
la rodilla|knie|knee|knie|genou
el pie|voet|foot|fuß|pied
los pies+|voeten|feet|füße|pieds
el tobillo|enkel|ankle|knöchel|cheville
el dedo del pie|teen|toe|zeh|orteil
el oído|oor|ear|ohr|oreille
los oídos+|oren|ears|ohren|oreilles
el ojo|oog|eye|auge|œil,oeil
los ojos+|ogen|eyes|augen|yeux
la muela|kies,tand|tooth|zahn|dent
la nariz|neus|nose|nase|nez
la cadera|heup|hip|hüfte|hanche`,
    klacht: `fiebre|koorts|a fever,a temperature|fieber|de la fièvre
diarrea|diarree|diarrhoea,diarrhea|durchfall|la diarrhée
tos|hoest|a cough|husten|une toux,de la toux
gripe|griep|the flu,flu|grippe,die grippe|la grippe
náuseas|last van misselijkheid|nausea|übelkeit|la nausée,des nausées
picor|jeuk|an itch,itching|juckreiz|des démangeaisons
un sarpullido|huiduitslag|a rash|einen ausschlag,ausschlag|une éruption cutanée
una infección|een infectie,een ontsteking|an infection|eine infektion,eine entzündung|une infection
asma|astma|asthma|asthma|de l'asthme
diabetes|diabetes,suikerziekte|diabetes|diabetes|du diabète
la tensión alta|hoge bloeddruk|high blood pressure|bluthochdruck,hohen blutdruck|de l'hypertension
insomnio|last van slapeloosheid|insomnia|schlafprobleme|des insomnies`,
    tegen: `el dolor|pijn,de pijn|pain,the pain|schmerzen|la douleur
el dolor de cabeza|hoofdpijn|a headache,headaches|kopfschmerzen|le mal de tête,les maux de tête
el dolor de garganta|keelpijn|a sore throat|halsschmerzen|le mal de gorge
el dolor de barriga|buikpijn|a stomach ache|bauchschmerzen|le mal de ventre
las quemaduras del sol|zonnebrand,verbranding door de zon|sunburn|sonnenbrand|les coups de soleil
los mosquitos|muggen,de muggen|mosquitoes|mücken|les moustiques
las picaduras de mosquito|muggenbeten,muggenbulten|mosquito bites|mückenstiche|les piqûres de moustique
el resfriado|verkoudheid,een verkoudheid|a cold|erkältung,eine erkältung|le rhume
la tos|hoest,de hoest,hoesten|a cough,coughing|husten|la toux
la diarrea|diarree|diarrhoea,diarrhea|durchfall|la diarrhée
las náuseas|misselijkheid|nausea|übelkeit|les nausées
el mareo|wagenziekte,reisziekte,zeeziekte|travel sickness,motion sickness|reisekrankheit,seekrankheit|le mal des transports
la fiebre|koorts|fever,a fever|fieber|la fièvre
la alergia|allergie,een allergie|allergies,an allergy|allergie,allergien|les allergies,l'allergie
el picor|jeuk|itching|juckreiz|les démangeaisons`,
    allergie: `los frutos secos|noten|nuts|nüsse|noix,fruits à coque
los cacahuetes|pinda's,pinda|peanuts|erdnüsse|cacahuètes,arachides
la leche|melk|milk|milch|lait
el huevo|ei,eieren|eggs,egg|ei,eier|œufs,oeufs
el gluten|gluten|gluten|gluten|gluten
el pescado|vis|fish|fisch|poisson
el marisco|schaaldieren,schelpdieren,garnalen|shellfish,seafood|meeresfrüchte|fruits de mer
la penicilina|penicilline|penicillin|penicillin|pénicilline
los antibióticos|antibiotica|antibiotics|antibiotika|antibiotiques
las picaduras de abeja|bijen,bijensteken|bees,bee stings|bienen,bienenstiche|abeilles,piqûres d'abeille
las picaduras de avispa|wespen,wespensteken|wasps,wasp stings|wespen,wespenstiche|guêpes,piqûres de guêpe
los gatos|katten|cats|katzen|chats
los perros|honden|dogs|hunde|chiens
el polen|pollen,stuifmeel|pollen|pollen|pollen
el polvo|stof,huisstof|dust|staub,hausstaub|poussière
el látex|latex|latex|latex|latex`,
    fam: `mi hijo|mijn zoon,mijn zoontje|my son|mein sohn,meinem sohn|mon fils
mi hija|mijn dochter,mijn dochtertje|my daughter|meine tochter,meiner tochter|ma fille
mi bebé|mijn baby|my baby|mein baby,meinem baby|mon bébé
mi marido|mijn man|my husband|mein mann,meinem mann|mon mari
mi mujer|mijn vrouw|my wife|meine frau,meiner frau|ma femme
mi madre|mijn moeder|my mother,my mum,my mom|meine mutter,meiner mutter|ma mère
mi padre|mijn vader|my father,my dad|mein vater,meinem vater|mon père
mi hermano|mijn broer,mijn broertje|my brother|mein bruder,meinem bruder|mon frère
mi hermana|mijn zus,mijn zusje|my sister|meine schwester,meiner schwester|ma sœur,ma soeur
mi amigo|mijn vriend|my friend,my boyfriend|mein freund,meinem freund|mon ami,mon copain
mi amiga|mijn vriendin|my girlfriend|meine freundin,meiner freundin|mon amie,ma copine`,
    voertuig: `el tren|trein|train|zug|train
el autobús|bus|bus|bus|bus,autobus
el metro|metro|underground,metro,subway|u-bahn|métro
el tranvía|tram|tram|straßenbahn,tram|tram,tramway
el barco|boot,veerboot|boat,ferry|schiff,fähre,boot|bateau,ferry
el vuelo|vlucht|flight|flug|vol
el avión|vliegtuig|plane|flugzeug|avion`,
    plek: `la farmacia|apotheek|pharmacy,chemist|apotheke|pharmacie
el hospital|ziekenhuis|hospital|krankenhaus|hôpital
la comisaría|politiebureau|police station|polizeiwache,polizei|commissariat
el supermercado|supermarkt|supermarket|supermarkt|supermarché
la panadería|bakker,bakkerij|bakery|bäckerei|boulangerie
el mercado|markt|market|markt|marché
el banco|bank|bank|bank|banque
el cajero automático|geldautomaat,pinautomaat|atm,cash machine|geldautomat|distributeur
la oficina de correos|postkantoor|post office|post,postamt|poste,bureau de poste
la oficina de turismo|vvv,toeristenbureau,toeristeninformatie|tourist office,tourist information|touristeninformation,touristinfo|office de tourisme
el ayuntamiento|gemeentehuis,stadhuis|town hall,city hall|rathaus|mairie
la estación|station,treinstation|station,train station|bahnhof|gare
la estación de autobuses|busstation|bus station|busbahnhof|gare routière
la parada de autobús|bushalte|bus stop|bushaltestelle|arrêt de bus
la parada de taxis|taxistandplaats|taxi rank,taxi stand|taxistand|station de taxis
la estación de metro|metrostation|metro station,subway station,underground station|u-bahn-station|station de métro
el aeropuerto|vliegveld,luchthaven|airport|flughafen|aéroport
el puerto|haven|harbour,harbor,port|hafen|port
la playa|strand|beach|strand|plage
el centro|centrum,stadscentrum|centre,center,city centre,city center|zentrum,innenstadt|centre,centre-ville
el museo|museum|museum|museum|musée
la iglesia|kerk|church|kirche|église
la biblioteca|bibliotheek|library|bibliothek|bibliothèque
la escuela|school|school|schule|école
la piscina|zwembad|swimming pool,pool|schwimmbad|piscine
la gasolinera|tankstation,benzinepomp|petrol station,gas station|tankstelle|station-service
el aparcamiento|parkeerplaats,parkeergarage|car park,parking lot|parkplatz,parkhaus|parking
el hotel|hotel|hotel|hotel|hôtel
la lavandería|wasserette|launderette,laundromat|waschsalon|laverie
el dentista|tandarts|dentist|zahnarzt|dentiste
el médico|dokter,huisarts|doctor|arzt,hausarzt|médecin,docteur
el parque|park|park|park|parc
la salida|uitgang|exit|ausgang|sortie
la entrada|ingang|entrance|eingang|entrée
el baño|wc,toilet|toilet,bathroom,restroom|toilette,wc|toilettes
el restaurante|restaurant|restaurant|restaurant|restaurant
la cafetería|café,koffiezaak|café,coffee shop|café|café`,
    nodig: `un médico|een dokter,een arts|a doctor|einen arzt|un médecin,un docteur
un dentista|een tandarts|a dentist|einen zahnarzt|un dentiste
una ambulancia|een ambulance|an ambulance|einen krankenwagen|une ambulance
un intérprete|een tolk|an interpreter|einen dolmetscher|un interprète
un abogado|een advocaat|a lawyer|einen anwalt|un avocat
un taxi|een taxi|a taxi|ein taxi|un taxi
una receta|een recept|a prescription|ein rezept|une ordonnance
ayuda|hulp|help|hilfe|aide
un fontanero|een loodgieter|a plumber|einen klempner|un plombier
un electricista|een elektricien|an electrician|einen elektriker|un électricien
una grúa|een sleepwagen,de wegenwacht|a tow truck|einen abschleppwagen|une dépanneuse
una silla de ruedas|een rolstoel|a wheelchair|einen rollstuhl|un fauteuil roulant
una mascarilla|een mondkapje|a face mask|eine maske|un masque
un adaptador|een adapter,een verloopstekker,een wereldstekker|an adapter|einen adapter|un adaptateur
una silla para niños|een kinderstoel|a high chair|einen kinderstuhl,einen hochstuhl|une chaise haute
papel higiénico|wc-papier,toiletpapier|toilet paper|toilettenpapier|du papier toilette,papier toilette
pañales|luiers|nappies,diapers|windeln|des couches
información|informatie|information,some information|informationen|des informations
más tiempo|meer tijd|more time|mehr zeit|plus de temps
un recibo|een bonnetje,een kwitantie|a receipt|eine quittung|un reçu
una factura|een factuur|an invoice|eine rechnung|une facture`,
    geen: `luz|stroom,elektriciteit|electricity,power|strom|électricité
agua caliente|warm water|hot water|warmes wasser,heißes wasser|eau chaude
agua|water|water|wasser|eau
internet|internet,wifi|internet,wifi|internet,wlan|internet,wifi
papel higiénico|wc-papier,toiletpapier|toilet paper|toilettenpapier|papier toilette
jabón|zeep|soap|seife|savon
toallas|handdoeken|towels|handtücher|serviettes
calefacción|verwarming|heating|heizung|chauffage
cobertura|bereik|signal,reception|empfang|réseau
sábanas|lakens|sheets|bettwäsche|draps`,
    huur: `una bici|fiets|bike,bicycle|fahrrad|vélo
bicis|fietsen|bikes,bicycles|fahrräder|vélos
un coche|auto|car|auto|voiture
una moto|motor|motorbike|motorrad|moto
un patinete|step|scooter|roller,e-scooter|trottinette
un barco|boot|boat|boot|bateau
un apartamento|appartement|apartment,flat|ferienwohnung,apartment|appartement
una habitación|kamer|room|zimmer|chambre
una casa|huis|house|haus|maison`,
    woon: `un piso|appartement,flat|flat,apartment|wohnung|appartement
una casa|huis,woning|house|haus|maison
una habitación|kamer|room|zimmer|chambre
un estudio|studio|studio|einzimmerwohnung|studio`,
    doen: `comprar billetes|kaartjes kopen|buy tickets|fahrkarten kaufen|acheter des billets
comprar una tarjeta SIM|een simkaart kopen|buy a sim card|eine sim-karte kaufen|acheter une carte sim
comprar sellos|postzegels kopen|buy stamps|briefmarken kaufen|acheter des timbres
aparcar|parkeren,mijn auto parkeren|park,park my car|parken|me garer,stationner
cambiar dinero|geld wisselen|change money,exchange money|geld wechseln|changer de l'argent
cargar el móvil|mijn telefoon opladen|charge my phone|mein handy aufladen,mein handy laden|recharger mon téléphone
lavar la ropa|mijn kleren wassen,kleren wassen,de was doen|wash my clothes,do my laundry|meine wäsche waschen|laver mon linge
alquilar una bici|een fiets huren|rent a bike,hire a bike|ein fahrrad mieten|louer un vélo
alquilar un coche|een auto huren|rent a car,hire a car|ein auto mieten|louer une voiture
comer algo|iets eten|eat something,get something to eat|etwas essen|manger quelque chose
beber algo|iets drinken|drink something,get something to drink|etwas trinken|boire quelque chose
sentarme|zitten,gaan zitten|sit,sit down|mich setzen,sitzen|m'asseoir
fumar|roken|smoke|rauchen|fumer
nadar|zwemmen|swim|schwimmen|nager
acampar|kamperen|camp|zelten,campen|camper
hacer fotos|foto's maken|take photos,take pictures|fotos machen,fotografieren|prendre des photos
pagar|betalen|pay|bezahlen,zahlen|payer
dejar mi equipaje|mijn bagage laten,mijn bagage achterlaten,mijn tassen laten,mijn bagage opslaan|leave my luggage,leave my bags|mein gepäck lassen,mein gepäck aufbewahren|laisser mes bagages
imprimir algo|iets printen,iets afdrukken|print something|etwas ausdrucken|imprimer quelque chose
aprender español|spaans leren|learn spanish|spanisch lernen|apprendre l'espagnol
aprender alemán|duits leren|learn german|deutsch lernen|apprendre l'allemand
aprender francés|frans leren|learn french|französisch lernen|apprendre le français
aprender inglés|engels leren|learn english|englisch lernen|apprendre l'anglais
aprender neerlandés|nederlands leren|learn dutch|niederländisch lernen,holländisch lernen|apprendre le néerlandais
dar clases de alemán|duitse les nemen,duitse les volgen,een cursus duits volgen|take german lessons,take a german course|deutschunterricht nehmen,einen deutschkurs machen|prendre des cours d'allemand
dar clases de francés|franse les nemen,franse les volgen,een cursus frans volgen|take french lessons,take a french course|französischunterricht nehmen|prendre des cours de français
dar clases de inglés|engelse les nemen,engelse les volgen,een cursus engels volgen|take english lessons,take an english course|englischunterricht nehmen,einen englischkurs machen|prendre des cours d'anglais
dar clases de neerlandés|nederlandse les nemen,nederlandse les volgen,een cursus nederlands volgen|take dutch lessons,take a dutch course|niederländischunterricht nehmen,einen niederländischkurs machen|prendre des cours de néerlandais
inscribirme|me inschrijven,mij inschrijven|register,sign up|mich anmelden|m'inscrire
esperar|wachten|wait|warten|attendre
ducharme|douchen|have a shower,shower,take a shower|duschen|me doucher,prendre une douche
descansar|uitrusten|rest|mich ausruhen|me reposer
cocinar|koken|cook|kochen|cuisiner`,
    eten: `la carne|vlees|meat|fleisch|la viande
el pescado|vis|fish|fisch|le poisson
el queso|kaas|cheese|käse|le fromage
el café|koffie|coffee|kaffee|le café
el té|thee|tea|tee|le thé
el vino|wijn|wine|wein|le vin
la cerveza|bier|beer|bier|la bière
el chocolate|chocolade,chocola|chocolate|schokolade|le chocolat
la fruta|fruit|fruit|obst|les fruits
la verdura|groente,groenten|vegetables|gemüse|les légumes
el picante|pittig eten,pittig|spicy food|scharfes essen|la cuisine épicée,les plats épicés
las aceitunas+|olijven|olives|oliven|les olives
la música|muziek|music|musik|la musique
el fútbol|voetbal|football,soccer|fußball|le foot,le football
los perros+|honden|dogs|hunde|les chiens
los gatos+|katten|cats|katzen|les chats
el mar|de zee|the sea|das meer|la mer
la playa|het strand|the beach|den strand|la plage`,
    niet_eten: `carne|vlees|meat|fleisch|viande
cerdo|varkensvlees|pork|schweinefleisch|porc
pescado|vis|fish|fisch|poisson
marisco|schaaldieren,schelpdieren|shellfish,seafood|meeresfrüchte|fruits de mer
gluten|gluten|gluten|gluten|gluten
huevo|ei,eieren|eggs|eier|œufs,oeufs
azúcar|suiker|sugar|zucker|sucre
queso|kaas|cheese|käse|fromage`,
    taal: `inglés|engels|english|englisch|anglais
neerlandés|nederlands|dutch|niederländisch|néerlandais
alemán|duits|german|deutsch|allemand
francés|frans|french|französisch|français
español|spaans|spanish|spanisch|espagnol
árabe|arabisch|arabic|arabisch|arabe
turco|turks|turkish|türkisch|turc
polaco|pools|polish|polnisch|polonais
ucraniano|oekraïens|ukrainian|ukrainisch|ukrainien
ruso|russisch|russian|russisch|russe
portugués|portugees|portuguese|portugiesisch|portugais
italiano|italiaans|italian|italienisch|italien
chino|chinees|chinese|chinesisch|chinois
el idioma|de taal|the language|die sprache|la langue,langue`,
    maaltijd: `el desayuno|het ontbijt,ontbijt|breakfast|das frühstück,frühstück|le petit déjeuner,le petit-déjeuner
la comida|de lunch,lunch|lunch|das mittagessen,mittagessen|le déjeuner
la cena|het avondeten,het diner,avondeten,diner|dinner|das abendessen,abendessen|le dîner
la clase|de les|the class,the lesson|der unterricht,der kurs|le cours
la película|de film|the film,the movie|der film|le film
el concierto|het concert|the concert|das konzert|le concert
el partido|de wedstrijd|the match,the game|das spiel|le match
la visita guiada|de rondleiding|the guided tour,the tour|die führung|la visite guidée`,
    medicijn: `medicamentos|medicijnen,medicatie,een medicijn,mijn medicijnen,medicijn|medicine,medication,medicines,meds,my medicine,my medication|medikamente,medizin,meine medikamente,ein medikament|des médicaments,un médicament,mes médicaments
pastillas|pillen,tabletten,mijn pillen|pills,tablets,my pills|tabletten,pillen,meine tabletten|des comprimés,des pilules,mes comprimés
antibióticos|antibiotica|antibiotics|antibiotika|des antibiotiques
insulina|insuline|insulin|insulin|de l'insuline
estas pastillas|deze pillen,deze tabletten|these pills,these tablets|diese tabletten,diese pillen|ces comprimés,ces pilules,ces cachets
este medicamento|dit medicijn,deze medicijnen|this medicine,this medication|dieses medikament,diese medikamente|ce médicament,ces médicaments`,
    vaak: `todos los días|elke dag,iedere dag,dagelijks|every day,daily,each day|jeden tag,täglich|tous les jours,chaque jour
una vez al día|een keer per dag,één keer per dag,eenmaal per dag|once a day|einmal am tag,einmal täglich|une fois par jour
dos veces al día|twee keer per dag,tweemaal per dag|twice a day,two times a day|zweimal am tag,zweimal täglich|deux fois par jour
tres veces al día|drie keer per dag,driemaal per dag|three times a day|dreimal am tag,dreimal täglich|trois fois par jour
por la mañana|'s ochtends,'s morgens|in the morning,every morning|morgens,jeden morgen|le matin,tous les matins
por la noche|'s avonds,elke avond|in the evening,at night,every evening|abends,jeden abend|le soir,tous les soirs
después de comer|na het eten,na de maaltijd|after eating,after meals,after food|nach dem essen,nach den mahlzeiten|après le repas,après les repas,après manger
antes de comer|voor het eten,voor de maaltijd|before eating,before meals|vor dem essen,vor den mahlzeiten|avant le repas,avant les repas,avant de manger
antes de dormir|voor het slapen,voor het slapengaan|before bed,before going to bed|vor dem schlafen,vor dem schlafengehen|avant de dormir,avant de me coucher`,
    graad: `demasiado|te,veel te|too,far too|zu,viel zu|trop,beaucoup trop
muy|heel,erg,zeer,heel erg|very,really|sehr|très
un poco|een beetje|a bit,a little|ein bisschen,etwas|un peu
bastante|best,vrij,nogal|quite,rather|ziemlich|assez`,
    eig: `caro|duur|expensive|teuer|cher
barato|goedkoop|cheap|billig,günstig|bon marché
grande|groot|big,large|groß|grand
pequeño|klein|small|klein|petit
difícil|moeilijk,lastig|difficult,hard|schwierig,schwer|difficile
fácil|makkelijk,gemakkelijk,eenvoudig|easy|einfach,leicht|facile
importante|belangrijk|important|wichtig|important
peligroso|gevaarlijk|dangerous|gefährlich|dangereux
urgente|dringend|urgent|dringend|urgent
picante|pittig,scherp|spicy|scharf|épicé
raro|raar,vreemd|strange,weird|seltsam,komisch|bizarre,étrange
aburrido|saai|boring|langweilig|ennuyeux
interesante|interessant|interesting|interessant|intéressant
bonito|mooi|beautiful,pretty|schön|beau,joli
posible|mogelijk|possible|möglich|possible
normal|normaal|normal|normal|normal`,
    zonder: `hielo|ijs,ijsblokjes,ijsklontjes|ice,ice cubes|eis,eiswürfel|glaçons,glace
azúcar|suiker|sugar|zucker|sucre
leche|melk|milk|milch|lait
cebolla|ui,uien|onion,onions|zwiebeln,zwiebel|oignons,oignon
ajo|knoflook|garlic|knoblauch|ail
sal|zout|salt|salz|sel
salsa|saus|sauce|soße,sauce|sauce
mayonesa|mayonaise,mayo|mayonnaise,mayo|mayonnaise,mayo|mayonnaise
queso|kaas|cheese|käse|fromage
carne|vlees|meat|fleisch|viande
cerdo|varkensvlees|pork|schweinefleisch|porc
pescado|vis|fish|fisch|poisson
gluten|gluten|gluten|gluten|gluten
tomate|tomaat|tomato|tomate,tomaten|tomate
pepino|komkommer|cucumber|gurke|concombre
nata|slagroom|cream,whipped cream|sahne|chantilly,crème
alcohol|alcohol|alcohol|alkohol|alcool
huevo|ei|egg,eggs|ei,eier|œuf,oeuf,œufs,oeufs
frutos secos|noten|nuts|nüsse|noix`,
    fout: `mi nombre|mijn naam|my name|meinem namen,mein name|mon nom
mi dirección|mijn adres|my address|meiner adresse,meine adresse|mon adresse
mi fecha de nacimiento|mijn geboortedatum|my date of birth|meinem geburtsdatum,mein geburtsdatum|ma date de naissance
mi pedido|mijn bestelling|my order|meiner bestellung,meine bestellung|ma commande
la factura|de factuur|the invoice|der rechnung,die rechnung|la facture
la cuenta|de rekening|the bill|der quittung|l'addition
el contrato|het contract|the contract|dem vertrag,der vertrag|le contrat
el formulario|het formulier|the form|dem formular,das formular|le formulaire
la fecha|de datum|the date|dem datum,das datum|la date
la reserva|de reservering,mijn reservering|the booking,my booking,the reservation,my reservation|der reservierung,die reservierung,meiner reservierung|la réservation,ma réservation
mi apellido|mijn achternaam|my surname,my last name|meinem nachnamen,mein nachname|mon nom de famille`,
    drank: `un café|een koffie,koffie|a coffee,coffee|einen kaffee,ein kaffee,kaffee|un café
un té|een thee,thee|a tea,tea|einen tee,ein tee,tee|un thé
una cola|een cola,cola|a coke,a cola|eine cola,cola|un coca
un zumo|een sapje,een sap|a juice|einen saft,ein saft|un jus
agua|water|water|wasser|de l'eau
una hamburguesa|een hamburger|a burger,a hamburger|einen hamburger,ein hamburger,einen burger|un hamburger
una pizza|een pizza|a pizza|eine pizza|une pizza
una ensalada|een salade|a salad|einen salat,ein salat|une salade
un bocadillo|een broodje|a sandwich|ein sandwich,ein brötchen|un sandwich`,
    weer: `mucho calor|erg warm,heel warm,erg heet,heel heet|very hot,really hot,very warm|sehr heiß,sehr warm|très chaud
mucho frío|erg koud,heel koud|very cold,really cold|sehr kalt|très froid
calor|warm,heet|hot,warm|heiß,warm|chaud
frío|koud|cold|kalt|froid
demasiado calor|te warm,te heet|too hot,too warm|zu heiß,zu warm|trop chaud`,
    nog: `entradas|kaartjes,tickets,kaarten|tickets|karten,tickets,eintrittskarten|des billets,des places,billets,places
habitaciones|kamers|rooms|zimmer|des chambres,chambres
mesas|tafels|tables|tische|des tables,tables
plazas|plaatsen,plekken|places,seats,spaces|plätze|des places libres`,
    tot: `mañana|morgen|tomorrow|morgen|demain
el lunes|maandag|monday|montag|lundi
el martes|dinsdag|tuesday|dienstag|mardi
el miércoles|woensdag|wednesday|mittwoch|mercredi
el jueves|donderdag|thursday|donnerstag|jeudi
el viernes|vrijdag|friday|freitag|vendredi
el sábado|zaterdag|saturday|samstag|samedi
el domingo|zondag|sunday|sonntag|dimanche
la semana que viene|volgende week|next week|nächste woche|la semaine prochaine`,
    wacht: `una hora|een uur,één uur|an hour,one hour|einer stunde,eine stunde|une heure
media hora|een half uur|half an hour|einer halben stunde,eine halbe stunde|une demi-heure
dos horas|twee uur|two hours|zwei stunden|deux heures
mucho tiempo|lang,heel lang,een hele tijd|a long time,ages|lange,langem|longtemps
veinte minutos|twintig minuten|twenty minutes|zwanzig minuten|vingt minutes
diez minutos|tien minuten|ten minutes|zehn minuten|dix minutes`,
    jas: `la chaqueta|mijn jas,mijn jasje|my jacket|meine jacke|ma veste,mon blouson
el abrigo|mijn mantel,mijn winterjas|my coat|meinen mantel|mon manteau
el bolso|mijn tas|my bag|meine tasche|mon sac
el móvil|mijn telefoon,mijn mobiel|my phone|mein handy|mon téléphone
las gafas|mijn bril|my glasses|meine brille|mes lunettes
las llaves|mijn sleutels,mijn sleutel|my keys,my key|meine schlüssel,meinen schlüssel|mes clés,ma clé
el paraguas|mijn paraplu|my umbrella|meinen regenschirm|mon parapluie
la cartera|mijn portemonnee|my wallet,my purse|mein portemonnaie,meine geldbörse|mon portefeuille`,
    gaat: `al colegio|naar school|to school|zur schule,in die schule|à l'école
al trabajo|naar het werk,naar zijn werk,naar haar werk|to work|zur arbeit|au travail
a la universidad|naar de universiteit|to university|zur universität,zur uni|à l'université`,
    naam: `mi nombre|mijn naam|my name|mein name|mon nom
mi apellido|mijn achternaam|my surname,my last name|mein nachname|mon nom de famille`,
    waar: `en el hospital|in het ziekenhuis|in hospital,in the hospital|im krankenhaus|à l'hôpital
en casa|thuis|at home,home|zu hause,zuhause|à la maison
en el trabajo|op het werk,op zijn werk,op haar werk,op mijn werk|at work|bei der arbeit,auf der arbeit|au travail
en el colegio|op school|at school|in der schule|à l'école
de vacaciones|op vakantie|on holiday,on vacation|im urlaub|en vacances`
  };
  var TEL = { nl: "een|twee|drie|vier|vijf|zes|zeven|acht|negen|tien|elf|twaalf", en: "a|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve", de: "ein|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|elf|zwölf", fr: "un|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze" };
  var TEL_ES = "un dos tres cuatro cinco seis siete ocho nueve diez once doce".split(" ");
  var EENHEID = [["un día", "días", "dag|dagen", "day|days", "tage?n?", "jours?"], ["una noche", "noches", "nacht|nachten", "night|nights", "nacht|nächte", "nuits?"], ["una semana", "semanas", "week|weken", "week|weeks", "wochen?", "semaines?"], ["un mes", "meses", "maand|maanden", "month|months", "monate?n?", "mois"], ["una hora", "horas", "uur|uren", "hour|hours", "stunden?", "heures?"], ["un año", "años", "jaar|jaren", "year|years", "jahre?n?", "ans?|années?"]];
  var DAG = [["hoy", "vandaag", "today", "heute", "aujourd'hui"], ["pasado mañana", "overmorgen", "the day after tomorrow", "übermorgen", "après-demain"], ["mañana", "morgen", "tomorrow", "morgen", "demain"], ["esta noche", "vanavond|vannacht", "tonight|this evening", "heute abend|heute nacht", "ce soir|cette nuit"], ["esta tarde", "vanmiddag", "this afternoon", "heute nachmittag", "cet après-midi"],
    ["el lunes", "maandag", "monday", "montag", "lundi"], ["el martes", "dinsdag", "tuesday", "dienstag", "mardi"], ["el miércoles", "woensdag", "wednesday", "mittwoch", "mercredi"], ["el jueves", "donderdag", "thursday", "donnerstag", "jeudi"], ["el viernes", "vrijdag", "friday", "freitag", "vendredi"], ["el sábado", "zaterdag", "saturday", "samstag", "samedi"], ["el domingo", "zondag", "sunday", "sonntag", "dimanche"],
    ["la semana que viene", "volgende week", "next week", "nächste woche", "la semaine prochaine"], ["este fin de semana", "dit weekend|in het weekend", "this weekend", "dieses wochenende|am wochenende", "ce week-end"]];
  var GISTER = [["ayer", "gisteren", "yesterday", "gestern", "hier"], ["anoche", "gisteravond|vannacht", "last night", "gestern abend|letzter nacht", "hier soir|cette nuit"], ["esta mañana", "vanochtend|vanmorgen", "this morning", "heute morgen|heute früh", "ce matin"], ["la semana pasada", "vorige week|afgelopen week", "last week", "letzter woche", "la semaine dernière"], ["hoy", "vandaag", "today", "heute", "aujourd'hui"]]
    .concat(DAG.slice(5, 12));
  // Lidwoord of bezit voor een woord uit een lijst (mag ook ontbreken)
  var LW = { nl: "(?:de |het |een |mijn |m'n |deze |dit |die )?", en: "(?:the |a |an |my |this )?", de: "(?:der |die |das |den |dem |ein |eine |einen |einem |einer |mein |meine |meinen |meinem |meiner |zum |zur |ins |in die |in den |an den |im |am )?", fr: "(?:le |la |les |l'|un |une |mon |ma |mes |ce |cette |au |aux |à la |à l'|du |de la |de l'|des )?" };
  // Zinnen: [Spaans, nl, en, de, fr]. {lijst} = woord uit de lijst; [[enkel|meer]] volgt dat woord; ((u|jij)) volgt de aanspreekvorm;
  // {al:lijst} = a + lidwoord (al); {del:lijst} = de + lidwoord; {een:lijst} = un/una; @lijst@ = o/a van dat woord.
  // {sinds} {dag} {pdag} {tijd} {duur} {pduur}: mag erbij staan, overal in de zin. {P} = plaatsnaam met hoofdletter.
  var ZIN = [
    // gezondheid
    ["Me [[duele|duelen]] {lichaam}{sinds}.", "~{lichaam} (?:doet|doen)(?: erg| heel erg| zo)? pijn|ik heb(?: erge| veel| erg veel| last van)?(?: pijn)? (?:in|aan|op|van) ~{lichaam}|ik heb(?: erge| zware| veel)? {lichaam}pijn", "~{lichaam} (?:hurts?|is hurting|are hurting|has been hurting|have been hurting)(?: a lot| badly)?|i(?: have|['’]ve got)(?: a)? pain in ~{lichaam}|(?:i have|i['’]ve got) a sore {lichaam}|i have (?:a |an )?(?:bad )?{lichaam} ?ache", "~{lichaam} (?:tut|tun)(?: sehr| so)? weh|mir (?:tut|tun) ~{lichaam} weh|ich habe(?: starke)? schmerzen (?:in|an) ~{lichaam}|ich habe(?: starke)? {lichaam}schmerzen", "j['’]ai(?: très)? mal ~{lichaam}|~{lichaam} me fait mal"],
    ["A {fam} le [[duele|duelen]] {lichaam}{sinds}.", "{fam} heeft(?: erge| veel| last van)?(?: pijn)? (?:in|aan|op|van) (?:zijn |haar )?~{lichaam}|{fam} heeft(?: erge| zware| veel)? {lichaam}pijn", "{fam} has(?: a)? pain in (?:his |her )?~{lichaam}|{fam} has a sore {lichaam}|{fam}['’]s {lichaam} hurts?|{fam} has (?:a |an )?(?:bad )?{lichaam} ?ache", "{fam} (?:tut|tun) ~{lichaam} weh|{fam} hat(?: starke)? {lichaam}schmerzen|{fam} hat schmerzen (?:in|an) ~{lichaam}", "{fam} a(?: très)? mal ~{lichaam}"],
    ["Tengo {klacht}{sinds}.", "ik heb(?: erge| hoge| last van)? {klacht}", "i(?: have|['’]ve got|['’]ve had| have had) {klacht}", "ich habe(?: hohes| starken)? {klacht}", "j['’]ai {klacht}"],
    ["{fam} tiene {klacht}{sinds}.", "{fam} heeft(?: erge| hoge| last van)? {klacht}", "{fam} has(?: had)? {klacht}", "{fam} hat(?: hohes| starken)? {klacht}", "{fam} a {klacht}"],
    ["¿[[u:Tiene|Tienes]] algo para {tegen}?", "(?:heeft u|hebt u|heb je|hebben jullie) iets (?:tegen|voor) {tegen}|ik (?:zoek|wil graag|heb) iets tegen {tegen}(?: nodig)?", "do you have (?:something|anything) for {tegen}|i need something for {tegen}", "(?:haben sie|hast du) (?:etwas|was) gegen {tegen}|ich brauche etwas gegen {tegen}", "(?:vous avez|avez-vous|tu as) quelque chose (?:contre|pour) {tegen}"],
    ["Tengo alergia {al:allergie}.", "ik ben allergisch (?:voor|tegen) {allergie}|ik heb een allergie voor {allergie}", "i['’]?(?:m| am) allergic to {allergie}|i have an? {allergie} allergy", "ich bin allergisch gegen {allergie}|ich bin allergisch auf {allergie}", "je suis allergique (?:à la |à l['’]|aux |au ){allergie}"],
    ["{fam} tiene alergia {al:allergie}.", "{fam} is allergisch (?:voor|tegen) {allergie}", "{fam} is allergic to {allergie}", "{fam} ist allergisch (?:gegen|auf) {allergie}", "{fam} est allergique (?:à la |à l['’]|aux |au ){allergie}"],
    ["Me he roto {lichaam}.", "ik heb ~{lichaam} gebroken", "i(?:['’]ve| have)? (?:broke|broken) ~{lichaam}", "ich habe mir ~{lichaam} gebrochen", "je me suis cassé ~{lichaam}"],
    ["{fam} se ha roto {lichaam}.", "{fam} heeft (?:zijn |haar )?~{lichaam} gebroken", "{fam} (?:has broken|broke) (?:his |her )?~{lichaam}", "{fam} hat sich ~{lichaam} gebrochen", "{fam} s['’]est cassé ~{lichaam}"],
    ["Me he torcido {lichaam}.", "ik heb ~{lichaam} (?:verstuikt|verzwikt|verdraaid)", "i(?:['’]ve| have)? (?:twisted|sprained) ~{lichaam}", "ich habe mir ~{lichaam} verstaucht", "je me suis (?:foulé|tordu) ~{lichaam}"],
    ["{fam} se ha torcido {lichaam}.", "{fam} heeft (?:zijn |haar )?~{lichaam} (?:verstuikt|verzwikt)", "{fam} (?:has )?(?:twisted|sprained) (?:his |her )?~{lichaam}", "{fam} hat sich ~{lichaam} verstaucht", "{fam} s['’]est (?:foulé|tordu) ~{lichaam}"],
    ["Me he quemado {lichaam}.", "ik heb ~{lichaam} verbrand", "i(?:['’]ve| have)? (?:burnt|burned) ~{lichaam}", "ich habe mir ~{lichaam} verbrannt", "je me suis brûlé ~{lichaam}"],
    ["Tengo {lichaam} hinchad@lichaam@[[|s]].", "~{lichaam} (?:is|zijn) (?:gezwollen|opgezwollen|dik)", "~{lichaam} (?:is|are) swollen", "~{lichaam} (?:ist|sind) geschwollen", "~{lichaam} (?:est|sont) enflée?s?"],
    ["[[w:Necesito|Necesitamos]] {nodig}.", "ik heb {nodig} nodig|(?:we|wij) hebben {nodig} nodig", "i need {nodig}|we need {nodig}", "ich brauche {nodig}|wir brauchen {nodig}", "j['’]ai besoin (?:de |d['’]){nodig}|il me faut {nodig}"],
    // vervoer en de weg
    ["¿A qué hora sale {voertuig}{P}{dag}?", "hoe laat (?:gaat|vertrekt|komt) ~{voertuig}|wanneer (?:gaat|vertrekt) ~{voertuig}", "(?:what time|when) (?:does|is) ~{voertuig}(?: leave| depart| go)?", "(?:wann|um wie viel uhr) (?:fährt|geht) ~{voertuig}(?: ab)?", "(?:à quelle heure|quand) (?:part|passe) ~{voertuig}|~{voertuig} part à quelle heure"],
    ["¿A qué hora sale el último {kaal:voertuig}{P}{dag}?", "(?:hoe laat|wanneer) (?:gaat|vertrekt|komt) de laatste {voertuig}", "(?:what time|when) (?:does|is) the last {voertuig}(?: leave| depart| go)?", "(?:wann|um wie viel uhr) (?:fährt|geht) (?:der|die|das) letzte {voertuig}(?: ab)?", "(?:à quelle heure|quand) (?:part|passe|est) le dernier {voertuig}"],
    ["¿A qué hora sale el primer {kaal:voertuig}{P}{dag}?", "(?:hoe laat|wanneer) (?:gaat|vertrekt|komt) de eerste {voertuig}", "(?:what time|when) (?:does|is) the first {voertuig}(?: leave| depart| go)?", "(?:wann|um wie viel uhr) (?:fährt|geht) (?:der|die|das) erste {voertuig}(?: ab)?", "(?:à quelle heure|quand) (?:part|passe|est) le premier {voertuig}"],
    ["¿A qué hora llega {voertuig}{dag}?", "(?:hoe laat|wanneer) komt ~{voertuig} aan", "(?:what time|when) does ~{voertuig} arrive", "(?:wann|um wie viel uhr) kommt ~{voertuig} an", "(?:à quelle heure|quand) arrive ~{voertuig}"],
    ["¿Este {kaal:voertuig} va {al:plek}?", "gaat (?:deze|dit) {voertuig} naar (?:de |het ){plek}", "does this {voertuig} go to the {plek}|is this the {voertuig} to the {plek}", "fährt (?:dieser|diese|dieses) {voertuig} (?:zum|zur|ins|an den) {plek}", "(?:est-ce que )?ce {voertuig} va (?:à la |à l['’]|au ){plek}"],
    ["[[w:He|Hemos]] perdido {voertuig}.", "(?:ik heb|we hebben) ~{voertuig} gemist", "(?:i|we)(?:['’]ve| have)? missed ~{voertuig}", "(?:ich habe|wir haben) ~{voertuig} verpasst", "j['’]ai (?:raté|manqué) ~{voertuig}"],
    ["{voertuig} lleva retraso.", "~{voertuig} (?:heeft vertraging|is vertraagd)", "~{voertuig} is delayed", "~{voertuig} (?:hat verspätung|ist verspätet)", "~{voertuig} (?:a du retard|est retardé|est en retard)"],
    ["{voertuig} está cancelado.", "~{voertuig} is (?:geannuleerd|uitgevallen)|~{voertuig} valt uit", "~{voertuig} (?:is|has been) cancell?ed", "~{voertuig} (?:fällt aus|ist ausgefallen|wurde gestrichen|wurde storniert)", "~{voertuig} est annulé"],
    ["¿Dónde está {plek}?", "waar is (?:de |het |hier de |hier het ){plek}|waar (?:vind ik|kan ik) (?:de |het ){plek}(?: vinden)?", "where(?:['’]s| is| are) the {plek}|where can i find the {plek}", "wo ist (?:der|die|das) {plek}|wo finde ich (?:den|die|das) {plek}", "où (?:est|sont|se trouve|se trouvent) (?:le |la |les |l['’]){plek}"],
    ["¿Dónde está {plek} más cercan@plek@?", "waar is (?:de |het )(?:dichtstbijzijnde|dichtstbijzijnd) {plek}", "where(?:['’]s| is) the (?:nearest|closest) {plek}", "wo ist (?:der|die|das) nächste {plek}", "où (?:est|sont|se trouve) (?:le |la |les |l['’]){plek} (?:la |le |les )plus proches?"],
    ["¿Hay {een:plek} por aquí cerca?", "is er (?:hier )?(?:een {plek} in de buurt|in de buurt een {plek}|hier een {plek}|ergens een {plek})|is hier (?:ergens )?een {plek}(?: in de buurt)?|waar is (?:hier )?een {plek}(?: in de buurt)?", "is there an? {plek} (?:near here|nearby|around here|here)", "gibt es (?:hier )?(?:in der nähe )?(?:ein|eine|einen) {plek}(?: in der nähe)?", "(?:il y a|y a-t-il|est-ce qu['’]il y a) une? {plek} (?:près d['’]ici|dans le coin|par ici)"],
    ["¿Cómo llego {al:plek}?", "hoe (?:kom|kan) ik (?:hiervandaan |vanaf hier )?(?:bij|naar|op|in|aan) (?:de |het ){plek}(?: komen)?", "how (?:do i|can i) get to the {plek}", "wie komme ich (?:zum|zur|ins|an den|in die) {plek}", "comment (?:je vais|aller|est-ce que je vais|puis-je aller) (?:à la |à l['’]|au |aux ){plek}"],
    ["¿Cómo llego a{PP}?", "hoe (?:kom|kan) ik (?:in|naar) {PP}(?: komen)?", "how (?:do i|can i) get to {PP}", "wie komme ich nach {PP}", "comment (?:je vais|aller) à {PP}"],
    ["¿[[o:Me|Nos]] [[u:puede|puedes]] llevar {al:plek}?", "(?:kunt u|kan u|kun je|kan je) (?:mij|me|ons) (?:naar|bij) (?:de |het ){plek} brengen", "(?:can|could) you take (?:me|us) to the {plek}", "(?:können sie|kannst du) (?:mich|uns) (?:zum|zur|ins|an den|in die) {plek} (?:bringen|fahren)", "(?:pouvez-vous|vous pouvez|tu peux) (?:m['’]|nous )(?:emmener|amener|conduire) (?:à la |à l['’]|au ){plek}"],
    ["Quiero ir {al:plek}.", "ik (?:wil|wil graag) naar (?:de |het ){plek}(?: gaan| toe)?", "i want to go to the {plek}|i['’]d like to go to the {plek}", "ich (?:möchte|will) (?:zum|zur|ins|an den|in die) {plek}(?: gehen| fahren)?", "je (?:veux|voudrais) aller (?:à la |à l['’]|au ){plek}"],
    ["Tengo que ir {al:plek}{dag}.", "ik moet(?: dringend| snel)? naar (?:de |het ){plek}(?: toe)?", "i (?:need|have) to go to the {plek}|i must go to the {plek}", "ich muss(?: dringend)? (?:zum|zur|ins|an den|in die) {plek}(?: gehen| fahren)?", "je dois aller (?:à la |à l['’]|au |chez le ){plek}"],
    ["¿A qué hora abre {plek}{dag}?", "hoe laat (?:gaat|opent) (?:de |het ){plek}(?: open)?|wanneer (?:gaat|opent) (?:de |het ){plek}(?: open)?", "(?:what time|when) does the {plek} open", "(?:wann|um wie viel uhr) (?:öffnet|macht) (?:der|die|das) {plek}(?: auf)?", "à quelle heure ouvre (?:le |la |l['’]){plek}"],
    ["¿A qué hora cierra {plek}{dag}?", "hoe laat (?:gaat|sluit) (?:de |het ){plek}(?: dicht)?|wanneer (?:gaat|sluit) (?:de |het ){plek}(?: dicht)?", "(?:what time|when) does the {plek} close", "(?:wann|um wie viel uhr) (?:schließt|macht) (?:der|die|das) {plek}(?: zu)?", "à quelle heure ferme (?:le |la |l['’]){plek}"],
    ["¿Está abiert@plek@ {plek}{dag}?", "is (?:de |het ){plek} open", "is the {plek} open", "(?:ist|hat) (?:der|die|das) {plek} (?:offen|auf|geöffnet)", "(?:est-ce que )?(?:le |la |l['’]){plek} est ouverte?"],
    ["[[w:Quiero|Queremos]] alquilar {huur}{duur}{pdag}.", "(?:ik wil|ik wil graag|we willen|we willen graag|wij willen) (?:een )?{huur} huren", "(?:i|we)(?: want|['’]d like| would like) to (?:rent|hire) (?:an? )?{huur}", "(?:ich möchte|wir möchten|ich will) (?:ein |eine |einen )?{huur} mieten", "(?:je voudrais|nous voudrions|je veux) louer (?:une? |des )?{huur}"],
    // wonen
    ["[[w:Busco|Buscamos]] {woon} de {n} habitaciones.", "ik zoek een {woon} met {n} (?:slaap)?kamers|(?:we|wij) zoeken een {woon} met {n} (?:slaap)?kamers", "i['’]?(?:m| am) looking for an? {woon} with {n} bedrooms|i['’]?(?:m| am) looking for an? {n}[- ]bedroom {woon}", "ich suche (?:ein|eine) {woon} mit {n} (?:schlaf)?zimmern", "je cherche une? {woon} avec {n} chambres"],
    ["[[w:Busco|Buscamos]] {woon}{PIN}.", "ik zoek een {woon}(?: in {PIN})?|(?:we|wij) zoeken een {woon}(?: in {PIN})?", "i['’]?(?:m| am) looking for an? {woon}(?: in {PIN})?", "ich suche (?:ein|eine) {woon}(?: in {PIN})?", "je cherche une? {woon}(?: à {PIN})?"],
    ["No hay {geen}{sinds}.", "er is geen {geen}|er zijn geen {geen}|(?:we|wij) hebben geen {geen}|ik heb geen {geen}", "there(?: is|['’]s| are) no {geen}|(?:we|i) (?:have no|don['’]t have(?: any)?) {geen}", "es gibt keine?n? {geen}|(?:wir haben|ich habe) keine?n? {geen}", "il n['’]y a (?:pas|plus) (?:de |d['’]){geen}|(?:nous n['’]avons|on n['’]a|je n['’]ai) pas (?:de |d['’]){geen}"],
    // winkel, eten, regelen
    ["¿Dónde puedo {doen}?", "waar kan ik (?:hier )?(?:ergens )?{doen}", "where can i {doen}", "wo kann ich (?:hier )?{doen}", "où (?:est-ce que je peux|puis-je|je peux) {doen}"],
    ["¿Puedo {doen} aquí?", "(?:mag|kan) ik hier {doen}", "(?:can|may) i {doen} here", "(?:darf|kann) ich hier {doen}", "(?:est-ce que je peux|je peux|puis-je) {doen} ici"],
    ["Quiero {doen}.", "ik wil(?: graag)? {doen}|ik zou graag {doen}", "i(?: want|['’]d like| would like) to {doen}", "ich (?:möchte|will)(?: gerne?)? {doen}", "je (?:veux|voudrais) {doen}"],
    ["Me [[gusta|gustan]] mucho {eten}.", "ik (?:houd|hou) (?:heel )?(?:veel |erg )?van {eten}|ik ben dol op {eten}", "i (?:love|really like) {eten}", "ich liebe {eten}|ich mag {eten} sehr", "j['’]adore {eten}"],
    ["No me [[gusta|gustan]] {eten}.", "ik (?:houd|hou) niet van {eten}|ik vind {eten} niet lekker|ik lust geen {eten}", "i don['’]t like {eten}", "ich mag (?:kein |keine |keinen ){eten}|ich mag {eten} nicht", "je n['’]aime pas {eten}"],
    ["No como {niet_eten}.", "ik eet geen {niet_eten}", "i don['’]t eat {niet_eten}", "ich esse keine?n? {niet_eten}", "je ne mange pas (?:de |d['’]){niet_eten}"],
    ["No puedo comer {niet_eten}.", "ik (?:mag|kan) geen {niet_eten}(?: eten)?", "i can(?:['’]t|not) eat {niet_eten}", "ich (?:darf|kann) keine?n? {niet_eten} essen", "je ne peux pas manger (?:de |d['’]){niet_eten}"],
    ["¿[[u:Habla|Hablas]] {taal}?", "spreekt u(?: ook| misschien)? {taal}|spreek je(?: ook)? {taal}|praat je {taal}", "do you speak {taal}", "sprechen sie {taal}|sprichst du {taal}", "(?:parlez-vous|vous parlez|tu parles) {taal}"],
    ["¿Alguien habla {taal}?", "spreekt (?:hier )?iemand(?: hier)? {taal}|is er iemand die {taal} spreekt", "does (?:anyone|anybody|someone)(?: here)? speak {taal}", "spricht (?:hier )?jemand {taal}", "(?:est-ce que )?quelqu['’]un parle {taal}"],
    ["Hablo un poco de {taal}.", "ik spreek een (?:beetje|klein beetje) {taal}", "i speak a (?:little|bit of|little bit of) {taal}", "ich spreche ein (?:bisschen|wenig) {taal}", "je parle un peu {taal}"],
    ["No hablo {taal}.", "ik spreek geen {taal}", "i don['’]t speak {taal}", "ich spreche kein {taal}", "je ne parle pas {taal}"],
    ["Estoy aprendiendo {taal}{sinds}.", "ik leer {taal}|ik ben {taal} aan het leren", "i['’]?(?:m| am) learning {taal}|i(?:['’]ve| have) been learning {taal}", "ich lerne {taal}", "j['’]apprends (?:le |l['’])?{taal}"],
    ["¿A qué hora empieza {maaltijd}{dag}?", "(?:hoe laat|wanneer) begint {maaltijd}", "(?:what time|when) does {maaltijd} (?:start|begin)", "(?:wann|um wie viel uhr) beginnt {maaltijd}|(?:wann|um wie viel uhr) fängt {maaltijd} an", "(?:à quelle heure|quand)(?: est-ce que)? commence {maaltijd}"],
    ["¿A qué hora es {maaltijd}{dag}?", "(?:hoe laat|wanneer) is {maaltijd}", "(?:what time|when) is {maaltijd}", "(?:wann|um wie viel uhr) (?:ist|gibt es) {maaltijd}", "à quelle heure est {maaltijd}"],
    ["¿Cuánto se tarda en llegar {al:plek}?", "hoe lang (?:duurt het|is het|doe je erover)(?: rijden| lopen)? naar (?:de |het ){plek}", "how long does it take to (?:get to )?the {plek}", "wie lange (?:dauert|braucht man)(?: es)? (?:bis )?(?:zum|zur|ins|an den) {plek}", "combien de temps (?:faut-il|il faut) pour aller (?:à la |à l['’]|au ){plek}"],
    ["¿Cuánto cuesta un taxi {al:plek}?", "(?:hoeveel|wat) kost een taxi naar (?:de |het ){plek}", "how much is a taxi to the {plek}|how much does a taxi to the {plek} cost", "(?:was|wie viel) kostet ein taxi (?:zum|zur|ins|an den) {plek}", "combien coûte un taxi (?:pour|jusqu['’]à) (?:la |le |l['’]){plek}"],
    ["Quiero una cita{pdag}{tijd}.", "ik wil(?: graag)? een afspraak(?: maken)?|(?:kan|mag) ik een afspraak maken", "i(?: want|['’]d like| would like)(?: to make)? an appointment|can i make an appointment", "ich (?:möchte|hätte gerne?)(?: gerne?)? einen termin(?: machen| vereinbaren)?|kann ich einen termin machen", "je voudrais (?:prendre )?(?:un )?rendez-vous|je peux prendre rendez-vous"],
    ["Quiero reservar una mesa para {n}{dag}{tijd}.", "ik wil(?: graag)? een tafel reserveren voor {n}(?: personen)?|ik wil(?: graag)? een tafel voor {n}(?: personen)? reserveren", "i(?: want|['’]d like| would like) to (?:book|reserve) a table for {n}(?: people)?", "ich möchte einen tisch für {n}(?: personen)? reservieren", "je voudrais réserver une table pour {n}(?: personnes)?"],
    ["Quiero reservar una habitación{pduur}{pdag}.", "ik wil(?: graag)? een kamer (?:reserveren|boeken)", "i(?: want|['’]d like| would like) to (?:book|reserve) a room", "ich möchte ein zimmer (?:reservieren|buchen)", "je voudrais réserver une chambre"],
    ["No puedo trabajar{dag}.", "ik kan niet (?:werken|komen werken)", "i can(?:['’]t|not) work", "ich kann nicht arbeiten", "je ne peux pas travailler"],
    ["No puedo venir{dag}.", "ik kan niet komen", "i can(?:['’]t|not) come", "ich kann nicht kommen", "je ne peux pas venir"],
    ["¿[[u:Puede|Puedes]] venir{dag}{tijd}?", "(?:kunt u|kun je|kan je) komen", "can you come", "(?:können sie|kannst du) kommen", "(?:pouvez-vous|vous pouvez|tu peux) venir"],
    ["¿[[u:Está|Estás]] libre{dag}?", "ben je(?: dan)? vrij|heb je tijd|heeft u tijd|bent u vrij", "(?!)", "(?:hast du|haben sie) zeit", "tu es libre|vous êtes libre|(?:tu as|vous avez) le temps"],
    // geneesmiddelen, oordeel, zonder iets, overstappen, fouten, verblijf (23-12-2026)
    ["Tengo que tomar {medicijn} {vaak}.", "ik moet {vaak} {medicijn} (?:nemen|innemen|slikken|gebruiken)|ik moet {medicijn} {vaak} (?:nemen|innemen|slikken)", "i (?:have to|need to|must) take {medicijn} {vaak}", "ich muss {vaak} {medicijn} (?:nehmen|einnehmen)", "je dois prendre {medicijn} {vaak}|je dois prendre {vaak} {medicijn}"],
    ["Tengo que tomar {medicijn}.", "ik moet {medicijn} (?:nemen|innemen|slikken|gebruiken)", "i (?:have to|need to|must) take {medicijn}", "ich muss {medicijn} (?:nehmen|einnehmen)", "je dois prendre {medicijn}"],
    ["Tomo {medicijn} {vaak}.", "ik (?:neem|slik|gebruik) {vaak} {medicijn}|ik (?:neem|slik|gebruik) {medicijn} {vaak}", "i take {medicijn} {vaak}|i(?:['’]m| am) taking {medicijn} {vaak}", "ich nehme {vaak} {medicijn}|ich nehme {medicijn} {vaak}", "je prends {medicijn} {vaak}"],
    ["Tomo {medicijn}.", "ik (?:neem|slik|gebruik) {medicijn}", "i take {medicijn}|i(?:['’]m| am) taking {medicijn}|i(?:['’]m| am) on {medicijn}", "ich nehme {medicijn}", "je prends {medicijn}"],
    ["¿Con qué frecuencia tengo que tomar esto?", "hoe vaak moet ik (?:dit|het|ze|deze|dit medicijn|deze medicijnen) (?:nemen|innemen|slikken)", "how often (?:do i have to|should i|do i need to|must i) take (?:this|it|them|these)(?: medicine| medication)?", "wie oft (?:muss|soll) ich (?:das|es|sie|die|dieses medikament|diese medikamente) (?:nehmen|einnehmen)", "(?:à quelle fréquence|combien de fois par jour) (?:dois-je|est-ce que je dois) (?:prendre (?:ça|cela|ce médicament)|le prendre)"],
    ["Es {graad} {eig} para mí.", "(?:het|dat) is (?:{graad} {eig} voor mij|voor mij {graad} {eig}|mij {graad} {eig})", "(?:it|that)(?:['’]s| is) {graad} {eig} for me", "(?:es|das) ist (?:mir|für mich) {graad} {eig}|(?:es|das) ist {graad} {eig} für mich", "c['’]est {graad} {eig} pour moi"],
    ["Es {graad} {eig}.", "(?:het|dat) is {graad} {eig}", "(?:it|that)(?:['’]s| is) {graad} {eig}", "(?:es|das) ist {graad} {eig}", "(?:c['’]est|ça c['’]est) {graad} {eig}"],
    ["No es {eig}.", "(?:het|dat) is niet {eig}", "(?:it|that)(?:['’]s not| is not| isn['’]t) {eig}", "(?:es|das) ist nicht {eig}", "(?:ce n['’]est pas|c['’]est pas) {eig}"],
    ["Es {eig}.", "(?:het|dat) is {eig}", "(?:it|that)(?:['’]s| is) {eig}", "(?:es|das) ist {eig}", "c['’]est {eig}"],
    ["¿Tiene algo sin {zonder}?", "(?:heeft|hebt) u (?:ook )?(?:iets|een gerecht) zonder {zonder}|heb je (?:ook )?iets zonder {zonder}|hebben jullie (?:ook )?iets zonder {zonder}", "do you have (?:anything|something) without {zonder}", "haben sie (?:auch )?(?:etwas|was|ein gericht) ohne {zonder}", "(?:vous avez|avez-vous|est-ce que vous avez) (?:aussi )?(?:quelque chose|un plat) sans {zonder}"],
    ["Sin {zonder}.", "(?:zonder|geen) {zonder}", "(?:without|no) {zonder}", "(?:ohne|keine?n?) {zonder}", "(?:sans|pas de |pas d['’]) ?{zonder}"],
    ["¿Dónde tengo que hacer transbordo?", "waar moet ik overstappen", "where (?:do i (?:have to|need to)|should i|must i) change(?: trains| buses)?", "wo muss ich umsteigen", "où (?:est-ce que je dois|dois-je|je dois) changer(?: de train| de bus)?|je dois changer où"],
    ["Tengo que hacer transbordo en{PP}.", "ik moet in {PP} overstappen|ik moet overstappen in {PP}", "i (?:have to|need to) change(?: trains)? (?:in|at) {PP}", "ich muss in {PP} umsteigen", "je dois changer(?: de train)? à {PP}"],
    ["Hay un error en {fout}.", "er (?:staat|zit|is) een (?:fout|foutje|vergissing) in {fout}|{fout} klopt niet|{fout} is (?:fout|verkeerd)", "there(?:['’]s| is) (?:a mistake|an error) (?:in|on|with) {fout}|{fout} is (?:wrong|not correct|not right)", "(?:in|auf|bei) {fout} ist ein fehler|es gibt einen fehler (?:in|auf|bei) {fout}|da ist ein fehler (?:in|auf|bei) {fout}|{fout} (?:stimmt nicht|ist falsch)", "il y a une (?:erreur|faute) (?:dans|sur|à) {fout}"],
    ["[[w:Me quedo|Nos quedamos]] {n} noches.", "(?:ik blijf|we blijven|wij blijven) (?:hier )?{n} nacht(?:en)?", "(?:i(?:['’]m| am)|we(?:['’]re| are)) staying (?:here )?(?:for )?{n} nights", "(?:ich bleibe|wir bleiben) (?:hier )?{n} nächte", "(?:je reste|nous restons|on reste) (?:ici )?(?:pour )?{n} nuits"],
    ["[[w:Me quedo|Nos quedamos]] {n} días.", "(?:ik blijf|we blijven|wij blijven) (?:hier )?{n} dagen", "(?:i(?:['’]m| am)|we(?:['’]re| are)) staying (?:here )?(?:for )?{n} days", "(?:ich bleibe|wir bleiben) (?:hier )?{n} tage", "(?:je reste|nous restons|on reste) (?:ici )?(?:pour )?{n} jours"],
    ["[[w:Me quedo|Nos quedamos]] {n} semanas.", "(?:ik blijf|we blijven|wij blijven) (?:hier )?{n} weken", "(?:i(?:['’]m| am)|we(?:['’]re| are)) staying (?:here )?(?:for )?{n} weeks", "(?:ich bleibe|wir bleiben) (?:hier )?{n} wochen", "(?:je reste|nous restons|on reste) (?:ici )?(?:pour )?{n} semaines"],
    ["{fam} está {waar}.", "{fam} (?:is|ligt|zit) {waar}", "{fam}(?:['’]s| is) {waar}", "{fam} (?:ist|liegt) {waar}", "{fam} est {waar}"],
    ["Estoy {waar}.", "ik (?:ben|lig|zit) {waar}", "i(?:['’]m| am) {waar}", "ich (?:bin|liege) {waar}", "je suis {waar}"],
    ["¿Está ocupado este asiento?", "is deze (?:plaats|stoel|plek) (?:al )?bezet|zit hier (?:al )?iemand", "is (?:this|that) (?:seat|chair|place) (?:already )?taken|is (?:anyone|anybody|someone) sitting here", "ist (?:dieser|der) (?:platz|stuhl) (?:schon )?(?:besetzt|belegt)|sitzt hier (?:schon )?jemand", "(?:est-ce que )?cette place est(?: déjà)? (?:prise|occupée)|cette place est-elle (?:prise|occupée)"],
    ["¿Cómo se escribe eso?", "hoe (?:schrijf|spel) je (?:dat|dit|het)|hoe (?:schrijft|spelt) u (?:dat|dit|het)", "how do you (?:spell|write) (?:that|it|this)", "wie (?:schreibt|buchstabiert) man (?:das|es)|wie (?:schreiben|buchstabieren) sie (?:das|es)", "comment (?:ça|cela) s['’]écrit|comment (?:est-ce que )?ça s['’]écrit|comment on écrit ça|comment (?:ça|cela) s['’]épelle"],
    ["Quiero poner una reclamación.", "ik wil(?: graag)? een klacht indienen|ik heb een klacht", "i(?: want|['’]d like| would like) to (?:make|file) a complaint", "ich (?:möchte|will) mich beschweren|ich (?:möchte|will) eine beschwerde einreichen", "je (?:voudrais|veux) (?:faire une réclamation|me plaindre|porter réclamation)"],
    ["¿Puede escribirlo?", "(?:kunt u|kan u|kun je) (?:dat|het|dit) (?:even |voor mij |alstublieft )*opschrijven", "(?:can|could) you (?:please )?write (?:that|it|this) down(?: for me)?", "(?:können|könnten) sie (?:mir )?(?:das|es) (?:bitte )?aufschreiben", "(?:pouvez-vous|vous pouvez|pourriez-vous|est-ce que vous pouvez) (?:me )?(?:l['’]écrire|le noter|écrire ça|noter ça)"],
    ["¿[[o:Me|Nos]] puede llevar a esta dirección?", "(?:kunt u|kan u|kun je) (?:mij|me|ons) naar dit adres brengen", "(?:can|could) you take (?:me|us) to this address", "(?:können|könnten) sie (?:mich|uns) (?:zu dieser adresse|an diese adresse) (?:bringen|fahren)", "(?:pouvez-vous|vous pouvez|pourriez-vous) (?:m['’]|nous )(?:emmener|amener|conduire) à cette adresse"],
    ["¿Tengo que hacer transbordo en{PP}?", "moet ik (?:in|op) {PP} overstappen|moet ik overstappen (?:in|op) {PP}", "do i (?:have to|need to) change(?: trains)? (?:in|at) {PP}", "muss ich in {PP} umsteigen", "(?:est-ce que je dois|dois-je) changer(?: de train)? à {PP}|je dois changer(?: de train)? à {PP}"],
    ["{drank} sin {zonder}.", "(?:graag )?{drank} zonder {zonder}", "{drank} (?:without|with no) {zonder}", "{drank} ohne {zonder}", "{drank} sans {zonder}"],
    ["{drank} con {zonder}.", "(?:graag )?{drank} met {zonder}", "{drank} with {zonder}", "{drank} mit {zonder}", "{drank} (?:avec (?:du |de la |de l['’]|des |un )?|au |à la |à l['’]){zonder}"],
    ["Hace {weer}.", "het is (?:vandaag|buiten) {weer}|het is {weer} (?:vandaag|buiten)", "it(?:['’]s| is) {weer} (?:today|outside)", "es ist (?:heute |draußen ){weer}", "il fait {weer}(?: aujourd['’]hui| dehors)?"],
    ["Aquí hace {weer}.", "het is {weer} hier|het is hier {weer}", "it(?:['’]s| is) {weer} (?:in )?here", "es ist {weer} hier|es ist hier {weer}|hier ist es {weer}", "il fait {weer} ici|ici il fait {weer}"],
    ["¿Quedan {nog}?", "zijn er nog {nog}(?: over| vrij| beschikbaar)?|heeft u nog {nog}(?: over| vrij)?", "are there (?:any |still any |still )?{nog} (?:left|available)|are there still {nog}(?: available)?|do you have any {nog} left", "gibt es noch {nog}|haben sie noch {nog}(?: frei)?|sind noch {nog} (?:frei|da|verfügbar)", "(?:est-ce qu['’])?il reste {nog}|reste-t-il {nog}|il y a encore {nog}|(?:est-ce qu['’]il y a|y a-t-il) encore {nog}"],
    ["Llego tarde a mi cita.", "ik (?:ben|kom) te laat (?:voor|op|bij) mijn afspraak", "i(?:['’]m| am) late for my appointment", "ich (?:komme|bin) zu spät (?:zu|für|zum) (?:meinem |meinen )?termin", "je suis en retard (?:pour|à) mon rendez-vous"],
    ["Me quedo hasta {tot}.", "ik blijf (?:hier )?tot {tot}", "i(?:['’]m| am) staying (?:here )?(?:until|till) {tot}", "ich bleibe (?:hier )?bis {tot}", "je reste (?:ici )?jusqu['’](?:à |au ){tot}"],
    ["¿Quiere firmar aquí?", "wilt u hier (?:tekenen|ondertekenen|uw handtekening zetten)|kunt u hier (?:tekenen|ondertekenen)", "(?:would|could|can) you (?:please )?sign here", "(?:würden|können|könnten|wollen) sie hier (?:bitte )?unterschreiben", "vous voulez(?: bien)? signer ici|voulez-vous(?: bien)? signer ici|(?:pouvez-vous|vous pouvez) signer ici"],
    ["¿Dónde tengo que firmar?", "waar moet ik (?:tekenen|ondertekenen)", "where (?:do i|should i|do i have to|do i need to) sign", "wo (?:muss|soll) ich unterschreiben", "où (?:est-ce que je dois|dois-je|je dois) signer"],
    ["La puerta no se cierra con llave.", "de deur (?:gaat|kan) niet op slot", "the door (?:doesn['’]t|won['’]t|does not) lock", "die tür lässt sich nicht (?:abschließen|verschließen)|die tür schließt nicht ab", "la porte ne ferme pas à clé"],
    ["No tengo efectivo.", "ik heb geen (?:contant geld|contanten|cash)(?: bij me)?", "i (?:don['’]t have|have no|haven['’]t got)(?: any)? cash(?: on me)?", "ich habe kein bargeld(?: dabei)?", "je n['’]ai pas (?:d['’]espèces|de liquide|d['’]argent liquide)"],
    ["¿Puedo ver la carta?", "(?:mag|kan) ik (?:de menukaart|het menu|de kaart)(?: even)? zien", "(?:can|could|may) i (?:see|have) the menu", "(?:kann|darf|könnte) ich (?:bitte )?(?:die speisekarte|die karte) (?:sehen|haben)", "(?:est-ce que je peux|je peux|puis-je|je pourrais) (?:voir|avoir) (?:la carte|le menu)"],
    ["¿Nos puede hacer una foto?", "(?:kunt u|kun je|wilt u) (?:een foto van ons|van ons een foto) (?:maken|nemen)", "(?:can|could|would) you take a (?:photo|picture) of us", "(?:können|könnten) sie (?:bitte )?ein foto von uns machen", "(?:vous pouvez|pouvez-vous|vous pourriez|pourriez-vous) (?:nous prendre en photo|prendre une photo de nous)"],
    ["Me llevo este.", "ik neem deze(?: wel)?", "i(?:['’]ll| will) take this(?: one)?", "ich nehme (?:diesen|diese|dieses|den hier|das hier)", "je (?:prends|vais prendre) (?:celui-ci|celle-ci|celui-là)"],
    ["Llevamos esperando {wacht}.", "(?:we|wij) wachten al {wacht}|(?:we|wij) zitten al {wacht} te wachten", "we(?:['’]ve| have) been waiting(?: for)? {wacht}", "wir warten (?:schon |bereits )?(?:seit )?{wacht}", "(?:nous attendons|on attend) depuis {wacht}"],
    ["Llevo esperando {wacht}.", "ik wacht al {wacht}|ik zit al {wacht} te wachten|ik sta al {wacht} te wachten", "i(?:['’]ve| have) been waiting(?: for)? {wacht}", "ich warte (?:schon |bereits )?(?:seit )?{wacht}", "j['’]attends depuis {wacht}"],
    ["Me he dejado {jas}.", "ik heb {jas} (?:laten liggen|vergeten|achtergelaten)|ik ben {jas} vergeten", "i(?:['’]ve| have)? (?:left|forgot|forgotten) {jas}(?: behind)?", "ich habe {jas} (?:liegen lassen|vergessen|liegen gelassen|liegenlassen)", "j['’]ai (?:oublié|laissé) {jas}"],
    ["{fam} va {gaat}.", "{fam} gaat {gaat}", "{fam} goes {gaat}", "{fam} geht {gaat}", "{fam} va {gaat}"],
    ["{naam} está mal escrito.", "{naam} is (?:verkeerd|fout|niet goed) (?:gespeld|geschreven)", "{naam} is (?:misspelled|misspelt|spelled wrong|spelt wrong|written wrong)", "{naam} ist falsch geschrieben", "{naam} est (?:mal écrit|mal orthographié)"]
  ];
  var WIJ = { nl: /(^|\s)(we|wij)(?=\s|$)/i, en: /(^|\s)we(?=[\s'’]|$)/i, de: /(^|\s)wir(?=\s|$)/i, fr: /(^|\s)(nous|on)(?=\s|$)/i };
  // Plaatsnamen die in het Spaans anders heten
  var PLAATS = { "séville": "Sevilla", seville: "Sevilla", grenade: "Granada", cordoue: "Córdoba", cordoba: "Córdoba", saragosse: "Zaragoza", zaragoza: "Zaragoza", barcelone: "Barcelona", malaga: "Málaga", cadiz: "Cádiz", londen: "Londres", london: "Londres", "parijs": "París", paris: "París", brussel: "Bruselas", brussels: "Bruselas", "brüssel": "Bruselas", bruxelles: "Bruselas", antwerpen: "Amberes", antwerp: "Amberes", anvers: "Amberes", amsterdam: "Ámsterdam", "den haag": "La Haya", berlijn: "Berlín", berlin: "Berlín", rome: "Roma", rom: "Roma", lissabon: "Lisboa", lisbon: "Lisboa", lisbonne: "Lisboa", "méxico": "México", mexico: "México", cologne: "Colonia", keulen: "Colonia", "köln": "Colonia", munich: "Múnich", "münchen": "Múnich" };
  function plaatsEs(p) { return PLAATS[p.toLowerCase()] || p; }
  var INF = { nl: /(^|\s)(je|jij|jou|jouw)(?=\s|$)/i, en: /^$/, de: /(^|\s)(du|dir|dich|dein|deine)(?=\s|$)/i, fr: /(^|\s)(tu|te|toi|ton|ta)(?=\s|$)/i };
  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/['’]/g, "['’]"); }
  var LEES = {};
  function lijst(naam) {
    if (!LEES[naam]) LEES[naam] = LIJST[naam].split("\n").map(function (r) { var c = r.split("|"), pl = /\+$/.test(c[0]); return { es: c[0].replace(/\+$/, ""), pl: pl, v: /^(la|las|una|mi (?:hija|mujer|madre|hermana|amiga))( |$)/.test(c[0].replace(/\+$/, "")), w: c.slice(1).map(function (x) { return x.split(",").map(function (y) { return y.toLowerCase(); }); }) }; });
    return LEES[naam];
  }
  function alt(naam, i) { return lijst(naam).reduce(function (a, r) { return a.concat(r.w[i]); }, []).sort(function (a, b) { return b.length - a.length; }).map(esc).join("|"); }
  function vind(naam, i, w) { w = w.toLowerCase().replace(/’/g, "'"); return lijst(naam).filter(function (r) { return r.w[i].indexOf(w) >= 0; })[0] || null; }
  var CACHE = {};
  function maak(l) {
    if (CACHE[l]) return CACHE[l];
    var i = K[l];
    return (CACHE[l] = ZIN.map(function (z) {
      var namen = [], p = z[i + 1].replace(/~/g, LW[l]).replace(/\{(\w+)\}/g, function (_, n) {
        namen.push(n);
        if (n === "n") return "(" + TEL[l].split("|").slice(1).join("|") + "|\\d{1,2})";
        if (n === "PP" || n === "PIN") return "([\\p{L}][\\p{L}'’.\\- ]{1,40}?)";
        return "(" + alt(n, i) + ")";
      });
      return { es: z[0], re: new RegExp("^(?:" + p + ")$", "iu"), namen: namen };
    }));
  }
  function getal(w, l) { w = w.toLowerCase(); if (/^\d+$/.test(w)) return +w; if (l === "en" && /^(one|an)$/.test(w) || l === "de" && /^eine[mnr]?$/.test(w) || l === "fr" && w === "une" || l === "nl" && w === "één") return 1; return TEL[l].split("|").indexOf(w) + 1; }
  function getalRe(l) { return "(?:" + TEL[l] + "|\\d{1,2}" + { nl: "|één", en: "|one|an", de: "|einem|einer|einen|eine", fr: "|une" }[l] + ")"; }
  function duurEs(g, e, l) {
    var n = getal(g, l), r = EENHEID.filter(function (x) { return new RegExp("^(?:" + x[K[l] + 2] + ")$", "i").test(e); })[0]; if (!n || !r) return null;
    return n === 1 ? r[0] : (r[0].slice(0, 3) === "una" && n === 1 ? "una" : TEL_ES[n - 1] || String(n)) + " " + r[1];
  }
  // Haalt tijdsdelen uit de zin: { rest, sinds, dag, tijd, duur, plaats }
  function tijden(t, l) {
    var i = K[l], uit = {}, eenh = EENHEID.map(function (x) { return x[i + 2]; }).join("|");
    function pak(re, f) { var m = re.exec(t); if (!m) return; var v = f(m); if (v === null) return; t = (t.slice(0, m.index) + " " + t.slice(m.index + m[0].length)).replace(/\s+/g, " ").trim(); return v; }
    function lijstRe(L) { return L.map(function (x) { return x[i + 1]; }).join("|"); }
    function uitL(L, w) { w = w.toLowerCase().replace(/’/g, "'"); return (L.filter(function (x) { return new RegExp("^(?:" + x[i + 1] + ")$").test(w); })[0] || [null])[0]; }
    var S = { nl: "(?:al )?(?:sinds|vanaf) ", en: "since ", de: "(?:schon )?seit ", fr: "depuis " }[l];
    uit.sinds = pak(new RegExp("(?:^|\\s)" + S + "(" + lijstRe(GISTER) + ")(?=\\s|$)", "iu"), function (m) { var d = uitL(GISTER, m[1]); return d && "desde " + d; });
    if (!uit.sinds) uit.sinds = pak(new RegExp("(?:^|\\s)" + { nl: "(?:al sinds |sinds |al )", en: "for ", de: "(?:schon seit |seit )", fr: "depuis " }[l] + "(" + getalRe(l) + ") (" + eenh + ")(?: lang)?(?=\\s|$)", "iu"), function (m) { var d = duurEs(m[1], m[2], l); return d && "desde hace " + d; });
    uit.duur = pak(new RegExp("(?:^|\\s)" + { nl: "voor ", en: "for ", de: "für ", fr: "pour " }[l] + "(" + getalRe(l) + ") (" + eenh + ")(?=\\s|$)", "iu"), function (m) { return duurEs(m[1], m[2], l); });
    // "for two days" kan in het Engels allebei zijn: de zin zelf beslist
    if (l === "en" && uit.sinds && /^desde hace/.test(uit.sinds)) uit.of = uit.sinds.slice(11);
    uit.tijd = pak(new RegExp("(?:^|\\s)" + { nl: "om ", en: "at ", de: "um ", fr: "à " }[l] + "(\\d{1,2}[:.]\\d\\d|" + getalRe(l) + ")(?: " + { nl: "uur", en: "o['’]?clock", de: "uhr", fr: "heures?" }[l] + ")?(?=\\s|$)", "iu"), function (m) {
      if (/[:.]/.test(m[1])) return "a las " + m[1].replace(".", ":"); if (l === "fr" && !/heure/i.test(m[0])) return null;
      var n = getal(m[1], l); return !n || n > 24 ? null : n === 1 ? "a la una" : "a las " + (TEL_ES[n - 1] || n);
    });
    uit.dag = pak(new RegExp("(?:^|\\s)(?:" + { nl: "voor |op |aanstaande ", en: "for |on |next ", de: "für |am ", fr: "pour |le " }[l] + ")?(" + lijstRe(DAG) + ")(?=\\s|$)", "iu"), function (m) { return uitL(DAG, m[1]); });
    uit.rest = t; return uit;
  }
  function naar(t, l) {               // "... naar Sevilla": een eigennaam met hoofdletter
    var m = new RegExp("^(.*?) " + { nl: "naar", en: "to", de: "nach", fr: "(?:pour|à)" }[l] + " (\\p{Lu}[\\p{L}'’.\\- ]*?)( (?:ab|leave|depart|go))?$", "u").exec(t);
    return m ? { rest: m[1] + (m[3] || ""), plaats: m[2] } : null;
  }
  function invul(es, w, x, l, bron) {
    var pl = false, mis = false;
    Object.keys(w).forEach(function (n) { if (w[n] && w[n].pl) pl = true; });
    es = es.replace(/\[\[o:([^|\]]*)\|([^\]]*)\]\]/g, { nl: /\bons\b/i, en: /\bus\b/i, de: /\buns\b/i, fr: /\bnous\b/i }[l].test(bron) ? "$2" : "$1");
    es = es.replace(/\[\[w:([^|\]]*)\|([^\]]*)\]\]/g, WIJ[l].test(bron) ? "$2" : "$1");
    es = es.replace(/\[\[u:([^|\]]*)\|([^\]]*)\]\]/g, INF[l].test(bron) ? "$2" : "$1").replace(/\[\[([^|\]]*)\|([^\]]*)\]\]/g, pl ? "$2" : "$1");
    es = es.replace(/@(\w+)@/g, function (_, n) { return w[n] && w[n].v ? "a" : "o"; });
    es = es.replace(/\{(?:(al|een|kaal):)?(\w+)\}/g, function (_, h, n) {
      if (n === "sinds") return x.sinds ? " " + x.sinds : ""; if (n === "dag") return x.dag ? " " + x.dag : ""; if (n === "pdag") return x.dag ? " para " + x.dag : "";
      if (n === "tijd") return x.tijd ? " " + x.tijd : ""; if (n === "duur") return x.duur ? " durante " + x.duur : ""; if (n === "pduur") return x.duur ? " para " + x.duur : "";
      if (n === "P") return x.plaats ? " a " + plaatsEs(x.plaats) : ""; if (n === "PIN") return w.PIN ? " en " + plaatsEs(w.PIN) : ""; if (n === "PP") return " " + plaatsEs(w.PP);
      if (n === "n") return w.n; if (!w[n]) { mis = true; return ""; }
      var e = w[n].es;
      if (h === "al") return ("a " + e).replace(/^a el /, "al ");
      if (h === "een") return e.replace(/^el /, "un ").replace(/^la /, "una ");
      if (h === "kaal") return e.replace(/^(el|la|los|las) /, "");
      return e;
    });
    return mis ? null : es.replace(/^([¿¡]?)(\S)/, function (_, a, b) { return a + b.toUpperCase(); });
  }
  function probeer(t, x, l, bron) {
    var Z = maak(l);
    for (var k = 0; k < Z.length; k++) {
      var z = Z[k]; if (VRAAG && !/\?/.test(z.es)) continue; var m = z.re.exec(t); if (!m) continue;
      var y = { sinds: x.sinds, dag: x.dag, tijd: x.tijd, duur: x.duur, plaats: x.plaats };
      if (x.of && !/\{sinds\}/.test(z.es) && /\{p?duur\}/.test(z.es)) { y.duur = x.of; y.sinds = null; }
      if (y.sinds && !/\{sinds\}/.test(z.es) || y.dag && !/\{p?dag\}/.test(z.es) || y.tijd && !/\{tijd\}/.test(z.es) || y.duur && !/\{p?duur\}/.test(z.es) || y.plaats && !/\{P\}/.test(z.es)) continue;
      var w = {}, mis = false;
      z.namen.forEach(function (n, q) {
        var v = m[q + 1]; if (v === undefined || w[n]) return;
        if (n === "n") { var g = getal(v, l); w.n = g ? TEL_ES[g - 1] || String(g) : null; if (!w.n) mis = true; }
        else if (n === "PP" || n === "PIN") { if (!/^\p{Lu}/u.test(v)) mis = true; w[n] = v; }
        else { w[n] = vind(n, K[l], v); if (!w[n]) mis = true; }
      });
      if (mis) continue;
      var es = invul(z.es, w, y, l, bron); if (es) return es;
    }
    return null;
  }
  function vertaal(tekst, l) {
    var u = vertaal0(tekst, l), vraag = /\?\s*$/.test(String(tekst || ""));
    if (u && vraag && !/\?/.test(u)) { VRAAG = true; try { u = vertaal0(tekst, l); } finally { VRAAG = false; } }
    return u;
  }
  var VRAAG = false;                                            // alleen regels die een vraag opleveren
  function vertaal0(tekst, l) {
    if (!(l in K)) return null;
    var beleefd = false, t = String(tekst || "").trim().replace(/\s+/g, " ").replace(/[.!?¿¡]+$/, "").trim();
    if (!t || t.length > 120 || /[.!?;]/.test(t.replace(/\d[.:]\d/g, "").replace(/'s|’s/g, ""))) return null;
    t = t.replace({ nl: /^(?:hallo|hoi|sorry|pardon|goedemorgen|goedemiddag|goedendag),? (?=.{8})|,? (?:alstublieft|alsjeblieft|aub)$/gi, en: /^(?:hello|hi|sorry|excuse me),? (?=.{8})|,? please$/gi, de: /^(?:hallo|entschuldigung|guten tag),? (?=.{8})|,? bitte$/gi, fr: /^(?:bonjour|pardon|excusez-moi),? (?=.{8})|,? s['’]il (?:vous|te) pla[iî]t$/gi }[l], function (m) { if (!/^(hallo|hoi|hello|hi|guten|goede|bonjour|sorry|pardon|entsch|excus)/i.test(m)) beleefd = true; else beleefd = beleefd || "groet"; return ""; }).trim();
    if (beleefd === "groet") return null;                       // een begroeting zou wegvallen: laat de zinsplitser dat doen
    var r = probeer(t, {}, l, t), x, n;
    if (!r) { x = tijden(t, l); n = naar(x.rest, l); if (n) { x.plaats = n.plaats; x.rest = n.rest; } if (x.rest !== t) r = probeer(x.rest, x, l, t); if (!r && n) { x.plaats = null; r = probeer(x.rest + " " + n.plaats, x, l, t); } }
    return r && beleefd ? r.replace(/([.?])$/, ", por favor$1") : r;
  }
  root.OPENPLEK = { vertaal: vertaal, _lijst: lijst, _zinnen: ZIN, _dag: DAG, _gister: GISTER, _eenheid: EENHEID };
  if (root.REISZIN) { var oud = root.REISZIN.vertaal; root.REISZIN.vertaal = function (t, l) { return oud.apply(root.REISZIN, arguments) || vertaal(t, l); }; }
})(typeof window !== "undefined" ? window : globalThis);
