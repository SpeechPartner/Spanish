// Vaste zinnen en zinnen met een open plek naar het Nederlands, Engels, Duits en Frans (voor de apps die een van die talen leren).
// Route: jouw zin -> vaste Spaanse vorm (reiszinnen.js, openplek.js, bedoel-zinnen.js) -> dezelfde vorm in de doeltaal.
// De tussenstap is geen vertaling maar een sleutel: elke vorm heeft per taal een eigen zin, met lidwoord, naamval en
// werkwoordsvorm. Past iets niet, dan komt er null uit en gaat de gewone vertaler verder. Tests: tests/test-openplek-talen.js.
(function (root) {
  "use strict";
  var LIJSTEN = `#lichaam
la cabeza|het hoofd|head|der Kopf|la tête
el cuello|de nek|neck|der Nacken|le cou
la garganta|de keel|throat|der Hals|la gorge
la espalda|de rug|back|der Rücken|le dos
la barriga|de buik|stomach|der Bauch|le ventre
el estómago|de maag|stomach|der Magen|l'estomac~m
el pecho|de borst|chest|die Brust|la poitrine
el brazo|de arm|arm|der Arm|le bras
la mano|de hand|hand|die Hand|la main
la muñeca|de pols|wrist|das Handgelenk|le poignet
el dedo|de vinger|finger|der Finger|le doigt
el codo|de elleboog|elbow|der Ellbogen|le coude
el hombro|de schouder|shoulder|die Schulter|l'épaule~f
la pierna|het been|leg|das Bein|la jambe
la rodilla|de knie|knee|das Knie|le genou
el pie|de voet|foot|der Fuß|le pied
los pies|de voeten+|feet+|die Füße+|les pieds+
el tobillo|de enkel|ankle|der Knöchel|la cheville
el dedo del pie|de teen|toe|der Zeh|l'orteil~m
el oído|het oor|ear|das Ohr|l'oreille~f
los oídos|de oren+|ears+|die Ohren+|les oreilles~f+
el ojo|het oog|eye|das Auge|l'œil~m
los ojos|de ogen+|eyes+|die Augen+|les yeux+
la muela|de kies|tooth|der Zahn|la dent
la nariz|de neus|nose|die Nase|le nez
la cadera|de heup|hip|die Hüfte|la hanche
#klacht
fiebre|koorts|a fever|Fieber|de la fièvre
diarrea|diarree|diarrhoea|Durchfall|la diarrhée
tos|last van hoest|a cough|Husten|de la toux
gripe|griep|the flu|die Grippe|la grippe
náuseas|last van misselijkheid|nausea|Übelkeit|des nausées
picor|jeuk|an itch|Juckreiz|des démangeaisons
un sarpullido|huiduitslag|a rash|einen Ausschlag|une éruption cutanée
una infección|een infectie|an infection|eine Infektion|une infection
asma|astma|asthma|Asthma|de l'asthme
diabetes|diabetes|diabetes|Diabetes|du diabète
la tensión alta|hoge bloeddruk|high blood pressure|hohen Blutdruck|de l'hypertension
insomnio|last van slapeloosheid|insomnia|Schlafprobleme|des insomnies
#tegen
el dolor|de pijn|pain|Schmerzen|la douleur
el dolor de cabeza|hoofdpijn|a headache|Kopfschmerzen|le mal de tête
el dolor de garganta|keelpijn|a sore throat|Halsschmerzen|le mal de gorge
el dolor de barriga|buikpijn|a stomach ache|Bauchschmerzen|le mal de ventre
las quemaduras del sol|verbranding door de zon|sunburn|Sonnenbrand|les coups de soleil
los mosquitos|muggen|mosquitoes|Mücken|les moustiques
las picaduras de mosquito|muggenbeten|mosquito bites|Mückenstiche|les piqûres de moustique
el resfriado|verkoudheid|a cold|eine Erkältung|le rhume
la tos|de hoest|a cough|Husten|la toux
la diarrea|diarree|diarrhoea|Durchfall|la diarrhée
las náuseas|misselijkheid|nausea|Übelkeit|les nausées
el mareo|reisziekte|travel sickness|Reisekrankheit|le mal des transports
la fiebre|koorts|a fever|Fieber|la fièvre
la alergia|een allergie|an allergy|eine Allergie|les allergies
el picor|jeuk|itching|Juckreiz|les démangeaisons
#allergie
los frutos secos|noten|nuts|Nüsse|les fruits à coque+
los cacahuetes|pinda's|peanuts|Erdnüsse|les cacahuètes+
la leche|melk|milk|Milch|le lait
el huevo|ei|eggs|Eier|les œufs+
el gluten|gluten|gluten|Gluten|le gluten
el pescado|vis|fish|Fisch|le poisson
el marisco|schaaldieren|shellfish|Meeresfrüchte|les fruits de mer+
la penicilina|penicilline|penicillin|Penicillin|la pénicilline
los antibióticos|antibiotica|antibiotics|Antibiotika|les antibiotiques+
las picaduras de abeja|bijensteken|bee stings|Bienenstiche|les piqûres d'abeille+
las picaduras de avispa|wespensteken|wasp stings|Wespenstiche|les piqûres de guêpe+
los gatos|katten|cats|Katzen|les chats+
los perros|honden|dogs|Hunde|les chiens+
el polen|pollen|pollen|Pollen|le pollen
el polvo|huisstof|dust|Staub|la poussière
el látex|latex|latex|Latex|le latex
#fam
mi hijo|mijn zoon|my son|mein Sohn|mon fils
mi hija|mijn dochter|my daughter|meine Tochter|ma fille
mi bebé|mijn baby|my baby|mein Baby~n|mon bébé
mi marido|mijn man|my husband|mein Mann|mon mari
mi mujer|mijn vrouw|my wife|meine Frau|ma femme
mi madre|mijn moeder|my mother|meine Mutter|ma mère
mi padre|mijn vader|my father|mein Vater|mon père
mi hermano|mijn broer|my brother|mein Bruder|mon frère
mi hermana|mijn zus|my sister|meine Schwester|ma sœur
mi amigo|mijn vriend|my friend|mein Freund|mon ami
mi amiga|mijn vriendin|my friend|meine Freundin|mon amie~f
#voertuig
el tren|de trein|train|der Zug|le train
el autobús|de bus|bus|der Bus|le bus
el metro|de metro|underground|die U-Bahn|le métro
el tranvía|de tram|tram|die Straßenbahn|le tram
el barco|de boot|boat|das Schiff|le bateau
el vuelo|de vlucht|flight|der Flug|le vol
el avión|het vliegtuig|plane|das Flugzeug|l'avion~m
#plek
la farmacia|de apotheek|pharmacy|die Apotheke|la pharmacie
el hospital|het ziekenhuis|hospital|das Krankenhaus|l'hôpital~m
la comisaría|het politiebureau|police station|die Polizeiwache|le commissariat
el supermercado|de supermarkt|supermarket|der Supermarkt|le supermarché
la panadería|de bakker|bakery|die Bäckerei|la boulangerie
el mercado|de markt|market|der Markt|le marché
el banco|de bank|bank|die Bank|la banque
el cajero automático|de geldautomaat|cash machine|der Geldautomat|le distributeur
la oficina de correos|het postkantoor|post office|die Post|la poste
la oficina de turismo|het toeristenbureau|tourist office|die Touristeninformation|l'office de tourisme~m
el ayuntamiento|het gemeentehuis|town hall|das Rathaus|la mairie
la estación|het station|station|der Bahnhof|la gare
la estación de autobuses|het busstation|bus station|der Busbahnhof|la gare routière
la parada de autobús|de bushalte|bus stop|die Bushaltestelle|l'arrêt de bus~m
la parada de taxis|de taxistandplaats|taxi rank|der Taxistand|la station de taxis
la estación de metro|het metrostation|underground station|die U-Bahn-Station|la station de métro
el aeropuerto|het vliegveld|airport|der Flughafen|l'aéroport~m
el puerto|de haven|harbour|der Hafen|le port
la playa|het strand|beach|der Strand|la plage
el centro|het centrum|city centre|das Zentrum|le centre-ville
el museo|het museum|museum|das Museum|le musée
la iglesia|de kerk|church|die Kirche|l'église~f
la biblioteca|de bibliotheek|library|die Bibliothek|la bibliothèque
la escuela|de school|school|die Schule|l'école~f
la piscina|het zwembad|swimming pool|das Schwimmbad|la piscine
la gasolinera|het tankstation|petrol station|die Tankstelle|la station-service
el aparcamiento|de parkeerplaats|car park|der Parkplatz|le parking
el hotel|het hotel|hotel|das Hotel|l'hôtel~m
la lavandería|de wasserette|launderette|der Waschsalon|la laverie
el dentista|de tandarts|dentist|der Zahnarzt|le dentiste
el médico|de dokter|doctor|der Arzt|le médecin
el parque|het park|park|der Park|le parc
la salida|de uitgang|exit|der Ausgang|la sortie
la entrada|de ingang|entrance|der Eingang|l'entrée~f
el baño|het toilet|toilet|die Toilette|les toilettes~f+
el restaurante|het restaurant|restaurant|das Restaurant|le restaurant
la cafetería|het café|café|das Café|le café
#nodig
un médico|een dokter|a doctor|einen Arzt|un médecin
un dentista|een tandarts|a dentist|einen Zahnarzt|un dentiste
una ambulancia|een ambulance|an ambulance|einen Krankenwagen|une ambulance
un intérprete|een tolk|an interpreter|einen Dolmetscher|un interprète
un abogado|een advocaat|a lawyer|einen Anwalt|un avocat
un taxi|een taxi|a taxi|ein Taxi|un taxi
una receta|een recept|a prescription|ein Rezept|une ordonnance
ayuda|hulp|help|Hilfe|aide
un fontanero|een loodgieter|a plumber|einen Klempner|un plombier
un electricista|een elektricien|an electrician|einen Elektriker|un électricien
una grúa|een sleepwagen|a tow truck|einen Abschleppwagen|une dépanneuse
una silla de ruedas|een rolstoel|a wheelchair|einen Rollstuhl|un fauteuil roulant
una mascarilla|een mondkapje|a face mask|eine Maske|un masque
un adaptador|een adapter|an adapter|einen Adapter|un adaptateur
una silla para niños|een kinderstoel|a high chair|einen Kinderstuhl|une chaise haute
papel higiénico|wc-papier|toilet paper|Toilettenpapier|papier toilette
pañales|luiers|nappies|Windeln|couches
información|informatie|information|Informationen|informations
más tiempo|meer tijd|more time|mehr Zeit|plus de temps
un recibo|een bonnetje|a receipt|eine Quittung|un reçu
una factura|een factuur|an invoice|eine Rechnung|une facture
#geen
luz|stroom|electricity|keinen Strom|électricité
agua caliente|warm water|hot water|kein warmes Wasser|eau chaude
agua|water|water|kein Wasser|eau
internet|internet|internet|kein Internet|internet
papel higiénico|wc-papier|toilet paper|kein Toilettenpapier|papier toilette
jabón|zeep|soap|keine Seife|savon
toallas|handdoeken+|towels+|keine Handtücher|serviettes
calefacción|verwarming|heating|keine Heizung|chauffage
cobertura|bereik|signal|keinen Empfang|réseau
sábanas|lakens+|sheets+|keine Bettwäsche|draps
#huur
una bici|een fiets|a bike|ein Fahrrad|un vélo
bicis|fietsen|bikes|Fahrräder|des vélos
un coche|een auto|a car|ein Auto|une voiture
una moto|een motor|a motorbike|ein Motorrad|une moto
un patinete|een step|a scooter|einen E-Scooter|une trottinette
un barco|een boot|a boat|ein Boot|un bateau
un apartamento|een appartement|an apartment|eine Ferienwohnung|un appartement
una habitación|een kamer|a room|ein Zimmer|une chambre
una casa|een huis|a house|ein Haus|une maison
#woon
un piso|een appartement|a flat|eine Wohnung|un appartement
una casa|een huis|a house|ein Haus|une maison
una habitación|een kamer|a room|ein Zimmer|une chambre
un estudio|een studio|a studio|ein Studio|un studio
#doen
comprar billetes|kaartjes kopen|buy tickets|Fahrkarten kaufen|acheter des billets
comprar una tarjeta SIM|een simkaart kopen|buy a SIM card|eine SIM-Karte kaufen|acheter une carte SIM
comprar sellos|postzegels kopen|buy stamps|Briefmarken kaufen|acheter des timbres
aparcar|parkeren|park|parken|me garer
cambiar dinero|geld wisselen|change money|Geld wechseln|changer de l'argent
cargar el móvil|mijn telefoon opladen|charge my phone|mein Handy aufladen|recharger mon téléphone
lavar la ropa|mijn kleren wassen|wash my clothes|meine Wäsche waschen|laver mon linge
alquilar una bici|een fiets huren|rent a bike|ein Fahrrad mieten|louer un vélo
alquilar un coche|een auto huren|rent a car|ein Auto mieten|louer une voiture
comer algo|iets eten|get something to eat|etwas essen|manger quelque chose
beber algo|iets drinken|get something to drink|etwas trinken|boire quelque chose
sentarme|gaan zitten|sit down|mich hinsetzen|m'asseoir
fumar|roken|smoke|rauchen|fumer
nadar|zwemmen|swim|schwimmen|nager
acampar|kamperen|camp|zelten|camper
hacer fotos|foto's maken|take photos|fotografieren|prendre des photos
pagar|betalen|pay|bezahlen|payer
dejar mi equipaje|mijn bagage achterlaten|leave my luggage|mein Gepäck lassen|laisser mes bagages
imprimir algo|iets printen|print something|etwas ausdrucken|imprimer quelque chose
aprender español|Spaans leren|learn Spanish|Spanisch lernen|apprendre l'espagnol
aprender alemán|Duits leren|learn German|Deutsch lernen|apprendre l'allemand
aprender francés|Frans leren|learn French|Französisch lernen|apprendre le français
aprender inglés|Engels leren|learn English|Englisch lernen|apprendre l'anglais
aprender neerlandés|Nederlands leren|learn Dutch|Niederländisch lernen|apprendre le néerlandais
dar clases de alemán|Duitse les nemen|take German lessons|Deutschunterricht nehmen|prendre des cours d'allemand
dar clases de francés|Franse les nemen|take French lessons|Französischunterricht nehmen|prendre des cours de français
dar clases de inglés|Engelse les nemen|take English lessons|Englischunterricht nehmen|prendre des cours d'anglais
dar clases de neerlandés|Nederlandse les nemen|take Dutch lessons|Niederländischunterricht nehmen|prendre des cours de néerlandais
inscribirme|me inschrijven|register|mich anmelden|m'inscrire
esperar|wachten|wait|warten|attendre
ducharme|douchen|have a shower|duschen|me doucher
descansar|uitrusten|rest|mich ausruhen|me reposer
cocinar|koken|cook|kochen|cuisiner
#eten
la carne|vlees|meat|Fleisch|la viande
el pescado|vis|fish|Fisch|le poisson
el queso|kaas|cheese|Käse|le fromage
el café|koffie|coffee|Kaffee|le café
el té|thee|tea|Tee|le thé
el vino|wijn|wine|Wein|le vin
la cerveza|bier|beer|Bier|la bière
el chocolate|chocolade|chocolate|Schokolade|le chocolat
la fruta|fruit|fruit|Obst|les fruits
la verdura|groente|vegetables|Gemüse|les légumes
el picante|pittig eten|spicy food|scharfes Essen|les plats épicés
las aceitunas|olijven|olives|Oliven|les olives
la música|muziek|music|Musik|la musique
el fútbol|voetbal|football|Fußball|le foot
los perros|honden|dogs|Hunde|les chiens
los gatos|katten|cats|Katzen|les chats
el mar|de zee|the sea|das Meer|la mer
la playa|het strand|the beach|den Strand|la plage
#niet_eten
carne|vlees|meat|Fleisch|viande
cerdo|varkensvlees|pork|Schweinefleisch|porc
pescado|vis|fish|Fisch~m|poisson
marisco|schaaldieren|shellfish|Meeresfrüchte~p|fruits de mer
gluten|gluten|gluten|Gluten|gluten
huevo|ei|eggs|Eier~p|œufs
azúcar|suiker|sugar|Zucker~m|sucre
queso|kaas|cheese|Käse~m|fromage
#taal
inglés|Engels|English|Englisch|anglais
neerlandés|Nederlands|Dutch|Niederländisch|néerlandais
alemán|Duits|German|Deutsch|allemand
francés|Frans|French|Französisch|français
español|Spaans|Spanish|Spanisch|espagnol
árabe|Arabisch|Arabic|Arabisch|arabe
turco|Turks|Turkish|Türkisch|turc
polaco|Pools|Polish|Polnisch|polonais
ucraniano|Oekraïens|Ukrainian|Ukrainisch|ukrainien
ruso|Russisch|Russian|Russisch|russe
portugués|Portugees|Portuguese|Portugiesisch|portugais
italiano|Italiaans|Italian|Italienisch|italien
chino|Chinees|Chinese|Chinesisch|chinois
el idioma|de taal|the language|die Sprache|langue
#maaltijd
el desayuno|het ontbijt|breakfast|das Frühstück|le petit déjeuner
la comida|de lunch|lunch|das Mittagessen|le déjeuner
la cena|het avondeten|dinner|das Abendessen|le dîner
la clase|de les|the class|der Unterricht|le cours
la película|de film|the film|der Film|le film
el concierto|het concert|the concert|das Konzert|le concert
el partido|de wedstrijd|the match|das Spiel|le match
la visita guiada|de rondleiding|the guided tour|die Führung|la visite guidée
#D
un billete de ida y vuelta;billetes de ida y vuelta|een retourtje;retourtjes|a return ticket;return tickets|eine Rückfahrkarte;Rückfahrkarten|un aller-retour;allers-retours
un billete de ida;billetes de ida|een enkeltje;enkeltjes|a single ticket;single tickets|eine einfache Fahrkarte;einfache Fahrkarten|un aller simple;allers simples
un billete;billetes|een kaartje;kaartjes|a ticket;tickets|eine Fahrkarte;Fahrkarten|un billet;billets
un café con leche;cafés con leche|een koffie met melk;koffie met melk|a coffee with milk;coffees with milk|einen Kaffee mit Milch;Kaffee mit Milch|un café au lait;cafés au lait
un café;cafés|een koffie;koffie|a coffee;coffees|einen Kaffee;Kaffee|un café;cafés
un té;tés|een thee;thee|a tea;teas|einen Tee;Tee|un thé;thés
un vaso de agua;vasos de agua|een glas water;glazen water|a glass of water;glasses of water|ein Glas Wasser;Gläser Wasser|un verre d'eau;verres d'eau
una botella de agua;botellas de agua|een fles water;flessen water|a bottle of water;bottles of water|eine Flasche Wasser;Flaschen Wasser|une bouteille d'eau;bouteilles d'eau
una copa de vino tinto;copas de vino tinto|een glas rode wijn;glazen rode wijn|a glass of red wine;glasses of red wine|ein Glas Rotwein;Gläser Rotwein|un verre de vin rouge;verres de vin rouge
una copa de vino blanco;copas de vino blanco|een glas witte wijn;glazen witte wijn|a glass of white wine;glasses of white wine|ein Glas Weißwein;Gläser Weißwein|un verre de vin blanc;verres de vin blanc
una cerveza;cervezas|een biertje;biertjes|a beer;beers|ein Bier;Bier|une bière;bières
una pizza;pizzas|een pizza;pizza's|a pizza;pizzas|eine Pizza;Pizzen|une pizza;pizzas
un bocadillo;bocadillos|een broodje;broodjes|a sandwich;sandwiches|ein belegtes Brötchen;belegte Brötchen|un sandwich;sandwichs
un helado;helados|een ijsje;ijsjes|an ice cream;ice creams|ein Eis;Eis|une glace;glaces
una ensalada;ensaladas|een salade;salades|a salad;salads|einen Salat;Salate|une salade;salades
una tarjeta SIM;tarjetas SIM|een simkaart;simkaarten|a SIM card;SIM cards|eine SIM-Karte;SIM-Karten|une carte SIM;cartes SIM
una habitación con vistas al mar;habitaciones con vistas al mar|een kamer met uitzicht op zee;kamers met uitzicht op zee|a room with a sea view;rooms with a sea view|ein Zimmer mit Meerblick;Zimmer mit Meerblick|une chambre avec vue sur la mer;chambres avec vue sur la mer
una habitación doble;habitaciones dobles|een tweepersoonskamer;tweepersoonskamers|a double room;double rooms|ein Doppelzimmer;Doppelzimmer|une chambre double;chambres doubles
una habitación individual;habitaciones individuales|een eenpersoonskamer;eenpersoonskamers|a single room;single rooms|ein Einzelzimmer;Einzelzimmer|une chambre simple;chambres simples
una habitación;habitaciones|een kamer;kamers|a room;rooms|ein Zimmer;Zimmer|une chambre;chambres
una taza de té con limón;tazas de té con limón|een thee met citroen;thee met citroen|a tea with lemon;teas with lemon|einen Tee mit Zitrone;Tee mit Zitrone|un thé au citron;thés au citron
un vaso de leche;vasos de leche|een glas melk;glazen melk|a glass of milk;glasses of milk|ein Glas Milch;Gläser Milch|un verre de lait;verres de lait
un zumo de naranja;zumos de naranja|een sinaasappelsap;sinaasappelsap|an orange juice;orange juices|einen Orangensaft;Orangensaft|un jus d'orange;jus d'orange
un trozo de tarta;trozos de tarta|een stuk taart;stukken taart|a piece of cake;pieces of cake|ein Stück Kuchen;Stück Kuchen|une part de gâteau;parts de gâteau
un tenedor;tenedores|een vork;vorken|a fork;forks|eine Gabel;Gabeln|une fourchette;fourchettes
un cuchillo;cuchillos|een mes;messen|a knife;knives|ein Messer;Messer|un couteau;couteaux
una cuchara;cucharas|een lepel;lepels|a spoon;spoons|einen Löffel;Löffel|une cuillère;cuillères
una servilleta;servilletas|een servet;servetten|a napkin;napkins|eine Serviette;Servietten|une serviette en papier;serviettes en papier
un plato;platos|een bord;borden|a plate;plates|einen Teller;Teller|une assiette;assiettes
un vaso;vasos|een glas;glazen|a glass;glasses|ein Glas;Gläser|un verre;verres
una toalla;toallas|een handdoek;handdoeken|a towel;towels|ein Handtuch;Handtücher|une serviette de bain;serviettes de bain
una manta;mantas|een deken;dekens|a blanket;blankets|eine Decke;Decken|une couverture;couvertures
una almohada;almohadas|een kussen;kussens|a pillow;pillows|ein Kissen;Kissen|un oreiller;oreillers
una llave;llaves|een sleutel;sleutels|a key;keys|einen Schlüssel;Schlüssel|une clé;clés
un sello;sellos|een postzegel;postzegels|a stamp;stamps|eine Briefmarke;Briefmarken|un timbre;timbres
una tirita;tiritas|een pleister;pleisters|a plaster;plasters|ein Pflaster;Pflaster|un pansement;pansements
un mapa de la ciudad;mapas de la ciudad|een plattegrond;plattegronden|a city map;city maps|einen Stadtplan;Stadtpläne|un plan de la ville;plans de la ville
un cargador;cargadores|een oplader;opladers|a charger;chargers|ein Ladegerät;Ladegeräte|un chargeur;chargeurs
una bolsa;bolsas|een tasje;tasjes|a bag;bags|eine Tüte;Tüten|un sac;sacs
#S
leche|melk|milk|Milch|du lait
frutos secos|noten|nuts|Nüsse|des fruits à coque
cacahuetes|pinda's|peanuts|Erdnüsse|des cacahuètes
gluten|gluten|gluten|Gluten|du gluten
huevo|ei|egg|Ei|de l'œuf
carne|vlees|meat|Fleisch|de la viande
cerdo|varkensvlees|pork|Schweinefleisch|du porc
pescado|vis|fish|Fisch|du poisson
marisco|schaaldieren|shellfish|Meeresfrüchte|des fruits de mer
soja|soja|soya|Soja|du soja
azúcar|suiker|sugar|Zucker|du sucre
alcohol|alcohol|alcohol|Alkohol|de l'alcool
#B
el bolso|mijn tas|my bag|meine Tasche|mon sac
la mochila|mijn rugzak|my backpack|mein Rucksack|mon sac à dos
el móvil|mijn telefoon|my phone|mein Handy~n|mon téléphone
la cartera|mijn portemonnee|my wallet|mein Portemonnaie~n|mon portefeuille
el pasaporte|mijn paspoort|my passport|mein Reisepass|mon passeport
la maleta|mijn koffer|my suitcase|mein Koffer|ma valise
la bici|mijn fiets|my bike|mein Fahrrad~n|mon vélo
el dinero|mijn geld|my money|mein Geld~n|mon argent
el coche|mijn auto|my car|mein Auto~n|ma voiture
#A
la ducha|de douche|the shower|die Dusche|la douche
la calefacción|de verwarming|the heating|die Heizung|le chauffage
la televisión|de televisie|the TV|der Fernseher|la télé
la lavadora|de wasmachine|the washing machine|die Waschmaschine|la machine à laver
el aire acondicionado|de airco|the air conditioning|die Klimaanlage|la climatisation
el wifi|de wifi|the wifi|das WLAN|le wifi
la luz|het licht|the light|das Licht|la lumière
el ascensor|de lift|the lift|der Aufzug|l'ascenseur~m
el baño|de wc|the toilet|die Toilette|les toilettes~f+
la llave|de sleutel|the key|der Schlüssel|la clé
la nevera|de koelkast|the fridge|der Kühlschrank|le frigo
la puerta|de deur|the door|die Tür|la porte
el coche|de auto|the car|das Auto|la voiture
el cajero|de geldautomaat|the cash machine|der Geldautomat|le distributeur
#V
la cama|het bed|the bed|das Bett|le lit
la habitación|de kamer|the room|das Zimmer|la chambre
el baño|de badkamer|the bathroom|das Bad|la salle de bains
la toalla|de handdoek|the towel|das Handtuch|la serviette
el vaso|het glas|the glass|das Glas|le verre
el plato|het bord|the plate|der Teller|l'assiette~f
la mesa|de tafel|the table|der Tisch|la table
la sopa|de soep|the soup|die Suppe|la soupe
la comida|het eten|the food|das Essen|le repas
el café|de koffie|the coffee|der Kaffee|le café
la carne|het vlees|the meat|das Fleisch|la viande
el agua|het water|the water|das Wasser|l'eau~f
#I
el desayuno|het ontbijt|breakfast|das Frühstück|le petit déjeuner
la propina|de fooi|the tip|das Trinkgeld|le pourboire
el wifi|de wifi|the wifi|das WLAN|le wifi
el IVA|de btw|VAT|die Mehrwertsteuer|la TVA~f
la cena|het avondeten|dinner|das Abendessen|le dîner
#W
una avispa|een wesp|a wasp|einer Wespe|une guêpe
una abeja|een bij|a bee|einer Biene|une abeille
una medusa|een kwal|a jellyfish|einer Qualle|une méduse
un mosquito|een mug|a mosquito|einer Mücke|un moustique
#J
cocinero|kok|a cook|Koch|cuisinier
cocinera|kok|a cook|Köchin|cuisinière
camarero|ober|a waiter|Kellner|serveur
camarera|serveerster|a waitress|Kellnerin|serveuse
limpiador|schoonmaker|a cleaner|Reinigungskraft|agent d'entretien
conductor|chauffeur|a driver|Fahrer|chauffeur
enfermero|verpleger|a nurse|Krankenpfleger|infirmier
enfermera|verpleegkundige|a nurse|Krankenschwester|infirmière
#C
negro|zwart|black|Schwarz|noir
blanco|wit|white|Weiß|blanc
azul|blauw|blue|Blau|bleu
rojo|rood|red|Rot|rouge
verde|groen|green|Grün|vert
marrón|bruin|brown|Braun|marron
#P
al centro|naar het centrum|to the city centre|ins Zentrum|pour le centre-ville
al aeropuerto|naar het vliegveld|to the airport|zum Flughafen|pour l'aéroport
a la playa|naar het strand|to the beach|zum Strand|pour la plage
a la estación|naar het station|to the station|zum Bahnhof|pour la gare
a los Países Bajos|naar Nederland|to the Netherlands|in die Niederlande|pour les Pays-Bas
a Bélgica|naar België|to Belgium|nach Belgien|pour la Belgique
a Alemania|naar Duitsland|to Germany|nach Deutschland|pour l'Allemagne
a Francia|naar Frankrijk|to France|nach Frankreich|pour la France
a Inglaterra|naar Engeland|to England|nach England|pour l'Angleterre
a España|naar Spanje|to Spain|nach Spanien|pour l'Espagne
a Italia|naar Italië|to Italy|nach Italien|pour l'Italie
a la comisaría|naar het politiebureau|to the police station|zur Polizeiwache|pour le commissariat
al hospital|naar het ziekenhuis|to the hospital|zum Krankenhaus|pour l'hôpital
al ayuntamiento|naar het gemeentehuis|to the town hall|zum Rathaus|pour la mairie
al hotel|naar het hotel|to the hotel|zum Hotel|pour l'hôtel
a Siria|naar Syrië|to Syria|nach Syrien|pour la Syrie
a Marruecos|naar Marokko|to Morocco|nach Marokko|pour le Maroc
a Turquía|naar Turkije|to Turkey|in die Türkei|pour la Turquie
a Polonia|naar Polen|to Poland|nach Polen|pour la Pologne
a Ucrania|naar Oekraïne|to Ukraine|in die Ukraine|pour l'Ukraine
a Rusia|naar Rusland|to Russia|nach Russland|pour la Russie
a Portugal|naar Portugal|to Portugal|nach Portugal|pour le Portugal
a Rumanía|naar Roemenië|to Romania|nach Rumänien|pour la Roumanie
a Bulgaria|naar Bulgarije|to Bulgaria|nach Bulgarien|pour la Bulgarie
a Hungría|naar Hongarije|to Hungary|nach Ungarn|pour la Hongrie
a Grecia|naar Griekenland|to Greece|nach Griechenland|pour la Grèce
a Austria|naar Oostenrijk|to Austria|nach Österreich|pour l'Autriche
a Suiza|naar Zwitserland|to Switzerland|in die Schweiz|pour la Suisse
a Irlanda|naar Ierland|to Ireland|nach Irland|pour l'Irlande
a Escocia|naar Schotland|to Scotland|nach Schottland|pour l'Écosse
a Suecia|naar Zweden|to Sweden|nach Schweden|pour la Suède
a Noruega|naar Noorwegen|to Norway|nach Norwegen|pour la Norvège
a Dinamarca|naar Denemarken|to Denmark|nach Dänemark|pour le Danemark
a Finlandia|naar Finland|to Finland|nach Finnland|pour la Finlande
a Afganistán|naar Afghanistan|to Afghanistan|nach Afghanistan|pour l'Afghanistan
a Irán|naar Iran|to Iran|in den Iran|pour l'Iran
a Irak|naar Irak|to Iraq|in den Irak|pour l'Irak
a Eritrea|naar Eritrea|to Eritrea|nach Eritrea|pour l'Érythrée
a Etiopía|naar Ethiopië|to Ethiopia|nach Äthiopien|pour l'Éthiopie
a Somalia|naar Somalië|to Somalia|nach Somalia|pour la Somalie
a Egipto|naar Egypte|to Egypt|nach Ägypten|pour l'Égypte
a Argelia|naar Algerije|to Algeria|nach Algerien|pour l'Algérie
a Túnez|naar Tunesië|to Tunisia|nach Tunesien|pour la Tunisie
a Nigeria|naar Nigeria|to Nigeria|nach Nigeria|pour le Nigeria
a Ghana|naar Ghana|to Ghana|nach Ghana|pour le Ghana
a Sudáfrica|naar Zuid-Afrika|to South Africa|nach Südafrika|pour l'Afrique du Sud
a Estados Unidos|naar de Verenigde Staten|to the United States|in die USA|pour les États-Unis
a Canadá|naar Canada|to Canada|nach Kanada|pour le Canada
a México|naar Mexico|to Mexico|nach Mexiko|pour le Mexique
a Colombia|naar Colombia|to Colombia|nach Kolumbien|pour la Colombie
a Venezuela|naar Venezuela|to Venezuela|nach Venezuela|pour le Venezuela
a Argentina|naar Argentinië|to Argentina|nach Argentinien|pour l'Argentine
a Brasil|naar Brazilië|to Brazil|nach Brasilien|pour le Brésil
a Perú|naar Peru|to Peru|nach Peru|pour le Pérou
a Chile|naar Chili|to Chile|nach Chile|pour le Chili
a Surinam|naar Suriname|to Suriname|nach Suriname|pour le Suriname
a China|naar China|to China|nach China|pour la Chine
a Japón|naar Japan|to Japan|nach Japan|pour le Japon
a India|naar India|to India|nach Indien|pour l'Inde
a Pakistán|naar Pakistan|to Pakistan|nach Pakistan|pour le Pakistan
a Indonesia|naar Indonesië|to Indonesia|nach Indonesien|pour l'Indonésie
a Filipinas|naar de Filipijnen|to the Philippines|auf die Philippinen|pour les Philippines
a Vietnam|naar Vietnam|to Vietnam|nach Vietnam|pour le Viêt Nam
a Tailandia|naar Thailand|to Thailand|nach Thailand|pour la Thaïlande
a Australia|naar Australië|to Australia|nach Australien|pour l'Australie
a Israel|naar Israël|to Israel|nach Israel|pour Israël
a Palestina|naar Palestina|to Palestine|nach Palästina|pour la Palestine
a Líbano|naar Libanon|to Lebanon|in den Libanon|pour le Liban
a Croacia|naar Kroatië|to Croatia|nach Kroatien|pour la Croatie
a Serbia|naar Servië|to Serbia|nach Serbien|pour la Serbie
a Albania|naar Albanië|to Albania|nach Albanien|pour l'Albanie
#L
de los Países Bajos|uit Nederland|from the Netherlands|aus den Niederlanden|des Pays-Bas
de Bélgica|uit België|from Belgium|aus Belgien|de Belgique
de Alemania|uit Duitsland|from Germany|aus Deutschland|d'Allemagne
de Francia|uit Frankrijk|from France|aus Frankreich|de France
de Inglaterra|uit Engeland|from England|aus England|d'Angleterre
de España|uit Spanje|from Spain|aus Spanien|d'Espagne
de Italia|uit Italië|from Italy|aus Italien|d'Italie
de Siria|uit Syrië|from Syria|aus Syrien|de Syrie
de Marruecos|uit Marokko|from Morocco|aus Marokko|du Maroc
de Turquía|uit Turkije|from Turkey|aus der Türkei|de Turquie
de Polonia|uit Polen|from Poland|aus Polen|de Pologne
de Ucrania|uit Oekraïne|from Ukraine|aus der Ukraine|d'Ukraine
de Rusia|uit Rusland|from Russia|aus Russland|de Russie
de Portugal|uit Portugal|from Portugal|aus Portugal|du Portugal
de Rumanía|uit Roemenië|from Romania|aus Rumänien|de Roumanie
de Bulgaria|uit Bulgarije|from Bulgaria|aus Bulgarien|de Bulgarie
de Hungría|uit Hongarije|from Hungary|aus Ungarn|de Hongrie
de Grecia|uit Griekenland|from Greece|aus Griechenland|de Grèce
de Austria|uit Oostenrijk|from Austria|aus Österreich|d'Autriche
de Suiza|uit Zwitserland|from Switzerland|aus der Schweiz|de Suisse
de Irlanda|uit Ierland|from Ireland|aus Irland|d'Irlande
de Escocia|uit Schotland|from Scotland|aus Schottland|d'Écosse
de Suecia|uit Zweden|from Sweden|aus Schweden|de Suède
de Noruega|uit Noorwegen|from Norway|aus Norwegen|de Norvège
de Dinamarca|uit Denemarken|from Denmark|aus Dänemark|du Danemark
de Finlandia|uit Finland|from Finland|aus Finnland|de Finlande
de Afganistán|uit Afghanistan|from Afghanistan|aus Afghanistan|d'Afghanistan
de Irán|uit Iran|from Iran|aus dem Iran|d'Iran
de Irak|uit Irak|from Iraq|aus dem Irak|d'Irak
de Eritrea|uit Eritrea|from Eritrea|aus Eritrea|d'Érythrée
de Etiopía|uit Ethiopië|from Ethiopia|aus Äthiopien|d'Éthiopie
de Somalia|uit Somalië|from Somalia|aus Somalia|de Somalie
de Egipto|uit Egypte|from Egypt|aus Ägypten|d'Égypte
de Argelia|uit Algerije|from Algeria|aus Algerien|d'Algérie
de Túnez|uit Tunesië|from Tunisia|aus Tunesien|de Tunisie
de Nigeria|uit Nigeria|from Nigeria|aus Nigeria|du Nigeria
de Ghana|uit Ghana|from Ghana|aus Ghana|du Ghana
de Sudáfrica|uit Zuid-Afrika|from South Africa|aus Südafrika|d'Afrique du Sud
de Estados Unidos|uit de Verenigde Staten|from the United States|aus den USA|des États-Unis
de Canadá|uit Canada|from Canada|aus Kanada|du Canada
de México|uit Mexico|from Mexico|aus Mexiko|du Mexique
de Colombia|uit Colombia|from Colombia|aus Kolumbien|de Colombie
de Venezuela|uit Venezuela|from Venezuela|aus Venezuela|du Venezuela
de Argentina|uit Argentinië|from Argentina|aus Argentinien|d'Argentine
de Brasil|uit Brazilië|from Brazil|aus Brasilien|du Brésil
de Perú|uit Peru|from Peru|aus Peru|du Pérou
de Chile|uit Chili|from Chile|aus Chile|du Chili
de Surinam|uit Suriname|from Suriname|aus Suriname|du Suriname
de China|uit China|from China|aus China|de Chine
de Japón|uit Japan|from Japan|aus Japan|du Japon
de India|uit India|from India|aus Indien|d'Inde
de Pakistán|uit Pakistan|from Pakistan|aus Pakistan|du Pakistan
de Indonesia|uit Indonesië|from Indonesia|aus Indonesien|d'Indonésie
de Filipinas|uit de Filipijnen|from the Philippines|von den Philippinen|des Philippines
de Vietnam|uit Vietnam|from Vietnam|aus Vietnam|du Viêt Nam
de Tailandia|uit Thailand|from Thailand|aus Thailand|de Thaïlande
de Australia|uit Australië|from Australia|aus Australien|d'Australie
de Israel|uit Israël|from Israel|aus Israel|d'Israël
de Palestina|uit Palestina|from Palestine|aus Palästina|de Palestine
de Líbano|uit Libanon|from Lebanon|aus dem Libanon|du Liban
de Croacia|uit Kroatië|from Croatia|aus Kroatien|de Croatie
de Serbia|uit Servië|from Serbia|aus Serbien|de Serbie
de Albania|uit Albanië|from Albania|aus Albanien|d'Albanie
#medicijn
estas pastillas|deze pillen|these pills|diese Tabletten|ces comprimés
este medicamento|dit medicijn|this medicine|dieses Medikament|ce médicament
medicamentos|medicijnen|medicine|Medikamente|des médicaments
pastillas|pillen|pills|Tabletten|des comprimés
antibióticos|antibiotica|antibiotics|Antibiotika|des antibiotiques
insulina|insuline|insulin|Insulin|de l'insuline
#vaak
después de comer|na het eten|after meals|nach dem Essen|après le repas
antes de comer|voor het eten|before meals|vor dem Essen|avant le repas
antes de dormir|voor het slapen|before bed|vor dem Schlafen|avant de dormir
todos los días|elke dag|every day|jeden Tag|tous les jours
una vez al día|een keer per dag|once a day|einmal am Tag|une fois par jour
dos veces al día|twee keer per dag|twice a day|zweimal am Tag|deux fois par jour
tres veces al día|drie keer per dag|three times a day|dreimal am Tag|trois fois par jour
por la mañana|'s ochtends|in the morning|morgens|le matin
por la noche|'s avonds|in the evening|abends|le soir
#graad
demasiado|te|too|zu|trop
muy|heel|very|sehr|très
un poco|een beetje|a bit|ein bisschen|un peu
bastante|best|quite|ziemlich|assez
#eig
caro|duur|expensive|teuer|cher
barato|goedkoop|cheap|billig|bon marché
grande|groot|big|groß|grand
pequeño|klein|small|klein|petit
difícil|moeilijk|difficult|schwierig|difficile
fácil|makkelijk|easy|einfach|facile
importante|belangrijk|important|wichtig|important
peligroso|gevaarlijk|dangerous|gefährlich|dangereux
urgente|dringend|urgent|dringend|urgent
picante|pittig|spicy|scharf|épicé
raro|raar|strange|seltsam|bizarre
aburrido|saai|boring|langweilig|ennuyeux
interesante|interessant|interesting|interessant|intéressant
bonito|mooi|beautiful|schön|beau
posible|mogelijk|possible|möglich|possible
normal|normaal|normal|normal|normal
#zonder
hielo|ijs|ice|Eis|glaçons
azúcar|suiker|sugar|Zucker|sucre
leche|melk|milk|Milch|lait
cebolla|ui|onion|Zwiebeln|oignons
ajo|knoflook|garlic|Knoblauch|ail
sal|zout|salt|Salz|sel
salsa|saus|sauce|Soße|sauce
mayonesa|mayonaise|mayonnaise|Mayonnaise|mayonnaise
queso|kaas|cheese|Käse|fromage
carne|vlees|meat|Fleisch|viande
cerdo|varkensvlees|pork|Schweinefleisch|porc
pescado|vis|fish|Fisch|poisson
gluten|gluten|gluten|Gluten|gluten
tomate|tomaat|tomato|Tomate|tomate
pepino|komkommer|cucumber|Gurke|concombre
nata|slagroom|cream|Sahne|chantilly
alcohol|alcohol|alcohol|Alkohol|alcool
huevo|ei|egg|Ei|œuf
frutos secos|noten|nuts|Nüsse|noix
#fout
mi apellido|mijn achternaam|my surname|meinem Nachnamen|mon nom de famille
mi nombre|mijn naam|my name|meinem Namen|mon nom
mi dirección|mijn adres|my address|meiner Adresse|mon adresse
mi fecha de nacimiento|mijn geboortedatum|my date of birth|meinem Geburtsdatum|ma date de naissance
mi pedido|mijn bestelling|my order|meiner Bestellung|ma commande
la factura|de factuur|the invoice|der Rechnung|la facture
la cuenta|de rekening|the bill|der Rechnung|l'addition
el contrato|het contract|the contract|dem Vertrag|le contrat
el formulario|het formulier|the form|dem Formular|le formulaire
la fecha|de datum|the date|dem Datum|la date
la reserva|de reservering|the booking|der Reservierung|la réservation
#waar
en el hospital|in het ziekenhuis|in hospital|im Krankenhaus|à l'hôpital
en casa|thuis|at home|zu Hause|à la maison
en el trabajo|op het werk|at work|bei der Arbeit|au travail
en el colegio|op school|at school|in der Schule|à l'école
de vacaciones|op vakantie|on holiday|im Urlaub|en vacances
#drank
un café|een koffie|a coffee|einen Kaffee|un café
un té|een thee|a tea|einen Tee|un thé
una cola|een cola|a coke|eine Cola|un coca
un zumo|een sapje|a juice|einen Saft|un jus
agua|water|water|Wasser|de l'eau
una hamburguesa|een hamburger|a burger|einen Hamburger|un hamburger
una pizza|een pizza|a pizza|eine Pizza|une pizza
una ensalada|een salade|a salad|einen Salat|une salade
un bocadillo|een broodje|a sandwich|ein Sandwich|un sandwich
#weer
mucho calor|erg warm|very hot|sehr heiß|très chaud
mucho frío|erg koud|very cold|sehr kalt|très froid
calor|warm|hot|warm|chaud
frío|koud|cold|kalt|froid
demasiado calor|te warm|too hot|zu heiß|trop chaud
#nog
entradas|kaartjes|tickets|Karten|des billets
habitaciones|kamers|rooms|Zimmer|des chambres
mesas|tafels|tables|Tische|des tables
plazas|plaatsen|places|Plätze|des places
#tot
mañana|morgen|tomorrow|morgen|demain
el lunes|maandag|Monday|Montag|lundi
el martes|dinsdag|Tuesday|Dienstag|mardi
el miércoles|woensdag|Wednesday|Mittwoch|mercredi
el jueves|donderdag|Thursday|Donnerstag|jeudi
el viernes|vrijdag|Friday|Freitag|vendredi
el sábado|zaterdag|Saturday|Samstag|samedi
el domingo|zondag|Sunday|Sonntag|dimanche
la semana que viene|volgende week|next week|nächste Woche|la semaine prochaine
#wacht
una hora|een uur|an hour|einer Stunde|une heure
media hora|een half uur|half an hour|einer halben Stunde|une demi-heure
dos horas|twee uur|two hours|zwei Stunden|deux heures
mucho tiempo|lang|a long time|langem|longtemps
veinte minutos|twintig minuten|twenty minutes|zwanzig Minuten|vingt minutes
diez minutos|tien minuten|ten minutes|zehn Minuten|dix minutes
#jas
la chaqueta|mijn jas|my jacket|meine Jacke|ma veste
el abrigo|mijn mantel|my coat|meinen Mantel|mon manteau
el bolso|mijn tas|my bag|meine Tasche|mon sac
el móvil|mijn telefoon|my phone|mein Handy|mon téléphone
las gafas|mijn bril|my glasses|meine Brille|mes lunettes
las llaves|mijn sleutels|my keys|meine Schlüssel|mes clés
el paraguas|mijn paraplu|my umbrella|meinen Regenschirm|mon parapluie
la cartera|mijn portemonnee|my wallet|mein Portemonnaie|mon portefeuille
#gaat
al colegio|naar school|to school|zur Schule|à l'école
al trabajo|naar het werk|to work|zur Arbeit|au travail
a la universidad|naar de universiteit|to university|zur Universität|à l'université
#naam
mi nombre|mijn naam|my name|mein Name|mon nom
mi apellido|mijn achternaam|my surname|mein Nachname|mon nom de famille`;
  // Per vorm: Spaans | Nederlands | Engels | Duits | Frans. ## = vorm als er een "sinds" bij staat (Engels)
  var ZINNEN = `Me [[duele|duelen]] {lichaam}{sinds}.|{pijnik}.|My {lichaam} [[hurts|hurt]].##My {lichaam} [[has|have]] been hurting{sinds}.|{Mein:lichaam} [[tut|tun]]{sinds} weh.|J'ai mal {a:lichaam}{sinds}.
A {fam} le [[duele|duelen]] {lichaam}{sinds}.|{fam} heeft{sinds} {pijnfam}.|{gen:fam} {lichaam} [[hurts|hurt]].##{gen:fam} {lichaam} [[has|have]] been hurting{sinds}.|{dat:fam} [[tut|tun]]{sinds} {nom:lichaam} weh.|{fam} a mal {a:lichaam}{sinds}.
Tengo {klacht}{sinds}.|Ik heb{sinds} {klacht}.|I have {klacht}.##I've had {klacht}{sinds}.|Ich habe{sinds} {klacht}.|J'ai {klacht}{sinds}.
{fam} tiene {klacht}{sinds}.|{fam} heeft{sinds} {klacht}.|{fam} has {klacht}.##{fam} has had {klacht}{sinds}.|{fam} hat{sinds} {klacht}.|{fam} a {klacht}{sinds}.
¿[[u:Tiene|Tienes]] algo para {tegen}?|[[u:Heeft u|Heb je]] iets tegen {tegen}?|Do you have anything for {tegen}?|[[u:Haben Sie|Hast du]] etwas gegen {tegen}?|[[u:Avez-vous|Tu as]] quelque chose contre {tegen} ?
Tengo alergia {al:allergie}.|Ik ben allergisch voor {allergie}.|I'm allergic to {allergie}.|Ich bin allergisch gegen {allergie}.|Je suis allergique {a:allergie}.
{fam} tiene alergia {al:allergie}.|{fam} is allergisch voor {allergie}.|{fam} is allergic to {allergie}.|{fam} ist allergisch gegen {allergie}.|{fam} est allergique {a:allergie}.
Me he roto {lichaam}.|Ik heb mijn {kaal:lichaam} gebroken.|I've broken my {lichaam}.|Ich habe mir {akk:lichaam} gebrochen.|Je me suis cassé {lichaam}.
{fam} se ha roto {lichaam}.|{fam} heeft {zijnhaar} {kaal:lichaam} gebroken.|{fam} has broken {hisher} {lichaam}.|{fam} hat sich {akk:lichaam} gebrochen.|{fam} s'est cassé {lichaam}.
Me he torcido {lichaam}.|Ik heb mijn {kaal:lichaam} verstuikt.|I've sprained my {lichaam}.|Ich habe mir {akk:lichaam} verstaucht.|Je me suis foulé {lichaam}.
{fam} se ha torcido {lichaam}.|{fam} heeft {zijnhaar} {kaal:lichaam} verstuikt.|{fam} has sprained {hisher} {lichaam}.|{fam} hat sich {akk:lichaam} verstaucht.|{fam} s'est foulé {lichaam}.
Me he quemado {lichaam}.|Ik heb mijn {kaal:lichaam} verbrand.|I've burnt my {lichaam}.|Ich habe mir {akk:lichaam} verbrannt.|Je me suis brûlé {lichaam}.
Tengo {lichaam} hinchad@lichaam@[[|s]].|Mijn {kaal:lichaam} [[is|zijn]] opgezwollen.|My {lichaam} [[is|are]] swollen.|{Mein:lichaam} [[ist|sind]] geschwollen.|J'ai {lichaam} enflé{e:lichaam}.
[[w:Necesito|Necesitamos]] {nodig}.|[[w:Ik heb|We hebben]] {nodig} nodig.|[[w:I|We]] need {nodig}.|[[w:Ich brauche|Wir brauchen]] {nodig}.|[[w:J'ai|Nous avons]] besoin {de:nodig}.
¿A qué hora sale {voertuig}{P}{dag}?|Hoe laat vertrekt{dag} {voertuig}{P}?|What time does the {voertuig}{P} leave{dag}?|Um wie viel Uhr fährt{dag} {voertuig}{P} ab?|À quelle heure part {voertuig}{P}{dag} ?
¿A qué hora sale el último {kaal:voertuig}{P}{dag}?|Hoe laat vertrekt{dag} {adj:voertuig:laatste}{P}?|What time does the last {voertuig}{P} leave{dag}?|Um wie viel Uhr fährt{dag} {adj:voertuig:letzte}{P} ab?|À quelle heure part le dernier {kaal:voertuig}{P}{dag} ?
¿A qué hora sale el primer {kaal:voertuig}{P}{dag}?|Hoe laat vertrekt{dag} {adj:voertuig:eerste}{P}?|What time does the first {voertuig}{P} leave{dag}?|Um wie viel Uhr fährt{dag} {adj:voertuig:erste}{P} ab?|À quelle heure part le premier {kaal:voertuig}{P}{dag} ?
¿A qué hora llega {voertuig}{dag}?|Hoe laat komt {voertuig}{dag} aan?|What time does the {voertuig} arrive{dag}?|Um wie viel Uhr kommt {voertuig}{dag} an?|À quelle heure arrive {voertuig}{dag} ?
¿Este {kaal:voertuig} va {al:plek}?|Gaat {deze:voertuig} naar {plek}?|Does this {voertuig} go to the {plek}?|Fährt {dieser:voertuig} {zu:plek}?|Est-ce que {ce:voertuig} va {a:plek} ?
[[w:He|Hemos]] perdido {voertuig}.|[[w:Ik heb|We hebben]] {voertuig} gemist.|[[w:I've|We've]] missed the {voertuig}.|[[w:Ich habe|Wir haben]] {akk:voertuig} verpasst.|[[w:J'ai|Nous avons]] raté {voertuig}.
{voertuig} lleva retraso.|{voertuig} heeft vertraging.|The {voertuig} is delayed.|{voertuig} hat Verspätung.|{voertuig} a du retard.
{voertuig} está cancelado.|{voertuig} is geannuleerd.|The {voertuig} has been cancelled.|{voertuig} fällt aus.|{voertuig} est annulé.
¿Dónde está {plek}?|Waar is {plek}?|Where is the {plek}?|Wo ist {plek}?|Où [[est|sont]] {plek} ?
¿Dónde está {plek} más cercan@plek@?|Waar is {plekadj}?|Where is the nearest {plek}?|Wo ist {adj:plek:nächste}?|Où [[est|sont]] {plek} {art:plek} plus proche[[|s]] ?
¿Hay {een:plek} por aquí cerca?|Is er een {kaal:plek} in de buurt?|Is there {a:plek} near here?|Gibt es hier in der Nähe {einakk:plek}?|Est-ce qu'il y a {un:plek} près d'ici ?
¿Cómo llego {al:plek}?|Hoe kom ik bij {plek}?|How do I get to the {plek}?|Wie komme ich {zu:plek}?|Comment aller {a:plek} ?
¿Cómo llego a{PP}?|Hoe kom ik in{PP}?|How do I get to{PP}?|Wie komme ich nach{PP}?|Comment aller à{PP} ?
¿[[o:Me|Nos]] [[u:puede|puedes]] llevar {al:plek}?|[[u:Kunt u|Kun je]] [[o:mij|ons]] naar {plek} brengen?|Could you take [[o:me|us]] to the {plek}?|[[u:Können Sie|Kannst du]] [[o:mich|uns]] {zu:plek} bringen?|[[u:Pouvez-vous|Tu peux]] [[o:m'|nous ]]emmener {a:plek} ?
Quiero ir {al:plek}.|Ik wil naar {plek}.|I'd like to go to the {plek}.|Ich möchte {in:plek}.|Je voudrais aller {a:plek}.
Tengo que ir {al:plek}{dag}.|Ik moet{dag} naar {plek}.|I need to go to the {plek}{dag}.|Ich muss{dag} {in:plek}.|Je dois aller {a:plek}{dag}.
¿A qué hora abre {plek}{dag}?|Hoe laat gaat {plek}{dag} open?|What time does the {plek} open{dag}?|Um wie viel Uhr öffnet {plek}{dag}?|À quelle heure [[ouvre|ouvrent]] {plek}{dag} ?
¿A qué hora cierra {plek}{dag}?|Hoe laat gaat {plek}{dag} dicht?|What time does the {plek} close{dag}?|Um wie viel Uhr schließt {plek}{dag}?|À quelle heure [[ferme|ferment]] {plek}{dag} ?
¿Está abiert@plek@ {plek}{dag}?|Is {plek}{dag} open?|Is the {plek} open{dag}?|Ist {plek}{dag} geöffnet?|Est-ce que {plek} [[est|sont]] ouvert{e:plek}{dag} ?
[[w:Quiero|Queremos]] alquilar {huur}{duur}{pdag}.|[[w:Ik wil|We willen]] graag{pduur}{pdag} {huur} huren.|[[w:I'd|We'd]] like to rent {huur}{pduur}{pdag}.|[[w:Ich möchte|Wir möchten]]{pduur}{pdag} {huur} mieten.|[[w:Je voudrais|Nous voudrions]] louer {huur}{pduur}{pdag}.
[[w:Busco|Buscamos]] {woon} de {n} habitaciones.|[[w:Ik zoek|We zoeken]] {woon} met {n} slaapkamers.|[[w:I'm|We're]] looking for {woon} with {n} bedrooms.|[[w:Ich suche|Wir suchen]] {woon} mit {n} Schlafzimmern.|[[w:Je cherche|Nous cherchons]] {woon} avec {n} chambres.
[[w:Busco|Buscamos]] {woon}{PIN}.|[[w:Ik zoek|We zoeken]] {woon}{PIN}.|[[w:I'm|We're]] looking for {woon}{PIN}.|[[w:Ich suche|Wir suchen]] {woon}{PIN}.|[[w:Je cherche|Nous cherchons]] {woon}{PIN}.
No hay {geen}{sinds}.|Er [[is|zijn]]{sinds} geen {geen}.|There [[is|are]] no {geen}.##There [[has|have]] been no {geen}{sinds}.|Es gibt{sinds} {geen}.|Il n'y a pas {de:geen}{sinds}.
¿Dónde puedo {doen}?|Waar kan ik {doen}?|Where can I {doen}?|Wo kann ich {doen}?|Où est-ce que je peux {doen} ?
¿Puedo {doen} aquí?|Mag ik hier {doen}?|Can I {doen} here?|Darf ich hier {doen}?|Est-ce que je peux {doen} ici ?
Quiero {doen}.|Ik wil graag {doen}.|I'd like to {doen}.|Ich möchte {doen}.|Je voudrais {doen}.
Me [[gusta|gustan]] mucho {eten}.|Ik houd erg van {eten}.|I really like {eten}.|Ich mag {eten} sehr.|J'aime beaucoup {eten}.
No me [[gusta|gustan]] {eten}.|Ik houd niet van {eten}.|I don't like {eten}.|Ich mag {eten} nicht.|Je n'aime pas {eten}.
No como {niet_eten}.|Ik eet geen {niet_eten}.|I don't eat {niet_eten}.|Ich esse {kein:niet_eten}.|Je ne mange pas {de:niet_eten}.
No puedo comer {niet_eten}.|Ik mag geen {niet_eten} eten.|I can't eat {niet_eten}.|Ich darf {kein:niet_eten} essen.|Je ne peux pas manger {de:niet_eten}.
¿[[u:Habla|Hablas]] {taal}?|[[u:Spreekt u|Spreek je]] {taal}?|Do you speak {taal}?|[[u:Sprechen Sie|Sprichst du]] {taal}?|[[u:Parlez-vous|Tu parles]] {taal} ?
¿Alguien habla {taal}?|Spreekt hier iemand {taal}?|Does anyone here speak {taal}?|Spricht hier jemand {taal}?|Est-ce que quelqu'un parle {taal} ici ?
Hablo un poco de {taal}.|Ik spreek een beetje {taal}.|I speak a little {taal}.|Ich spreche ein bisschen {taal}.|Je parle un peu {taal}.
No hablo {taal}.|Ik spreek geen {taal}.|I don't speak {taal}.|Ich spreche kein {taal}.|Je ne parle pas {taal}.
Estoy aprendiendo {taal}{sinds}.|Ik leer{sinds} {taal}.|I'm learning {taal}.##I've been learning {taal}{sinds}.|Ich lerne{sinds} {taal}.|J'apprends {letaal}{sinds}.
¿Cuánto se tarda en llegar {al:plek}?|Hoe lang duurt het naar {plek}?|How long does it take to get to the {plek}?|Wie lange dauert es {zu:plek}?|Combien de temps faut-il pour aller {a:plek} ?
¿Cuánto cuesta un taxi {al:plek}?|Hoeveel kost een taxi naar {plek}?|How much is a taxi to the {plek}?|Wie viel kostet ein Taxi {zu:plek}?|Combien coûte un taxi pour aller {a:plek} ?
¿A qué hora empieza {maaltijd}{dag}?|Hoe laat begint {maaltijd}{dag}?|What time does {maaltijd} start{dag}?|Um wie viel Uhr beginnt {maaltijd}{dag}?|À quelle heure commence {maaltijd}{dag} ?
¿A qué hora es {maaltijd}{dag}?|Hoe laat is {maaltijd}{dag}?|What time is {maaltijd}{dag}?|Um wie viel Uhr ist {maaltijd}{dag}?|À quelle heure est {maaltijd}{dag} ?
Quiero una cita{pdag}{tijd}.|Ik wil graag een afspraak maken{pdag}{tijd}.|I'd like an appointment{pdag}{tijd}.|Ich möchte einen Termin{pdag}{tijd}.|Je voudrais un rendez-vous{pdag}{tijd}.
Quiero reservar una mesa para {n}{dag}{tijd}.|Ik wil graag{dag}{tijd} een tafel voor {n} personen reserveren.|I'd like to book a table for {n}{dag}{tijd}.|Ich möchte{dag}{tijd} einen Tisch für {n} Personen reservieren.|Je voudrais réserver une table pour {n} personnes{dag}{tijd}.
Quiero reservar una habitación{pduur}{pdag}.|Ik wil graag{pduur}{pdag} een kamer reserveren.|I'd like to book a room{pduur}{pdag}.|Ich möchte{pduur}{pdag} ein Zimmer reservieren.|Je voudrais réserver une chambre{pduur}{pdag}.
No puedo trabajar{dag}.|Ik kan{dag} niet werken.|I can't work{dag}.|Ich kann{dag} nicht arbeiten.|Je ne peux pas travailler{dag}.
No puedo venir{dag}.|Ik kan{dag} niet komen.|I can't come{dag}.|Ich kann{dag} nicht kommen.|Je ne peux pas venir{dag}.
¿[[u:Puede|Puedes]] venir{dag}{tijd}?|[[u:Kunt u|Kun je]]{dag}{tijd} komen?|Can you come{dag}{tijd}?|[[u:Können Sie|Kannst du]]{dag}{tijd} kommen?|[[u:Pouvez-vous|Tu peux]] venir{dag}{tijd} ?
¿[[u:Está|Estás]] libre{dag}?|[[u:Heeft u|Heb je]]{dag} tijd?|Are you free{dag}?|[[u:Haben Sie|Hast du]]{dag} Zeit?|[[u:Êtes-vous|Tu es]] libre{dag} ?
He reservado una habitación a nombre de {N}.|Ik heb een kamer gereserveerd op naam van {N}.|I've booked a room under the name {N}.|Ich habe ein Zimmer auf den Namen {N} reserviert.|J'ai réservé une chambre au nom de {N}.
Tengo una reserva a nombre de {N}.|Ik heb een reservering op naam van {N}.|I have a booking under the name {N}.|Ich habe eine Reservierung auf den Namen {N}.|J'ai une réservation au nom de {N}.
¿De qué andén sale el tren {P}?|Van welk perron vertrekt de trein {P}?|Which platform does the train {P} leave from?|Von welchem Gleis fährt der Zug {P} ab?|De quel quai part le train {P} ?
¿Cuánto cuesta un billete {P}?|Hoeveel kost een kaartje {P}?|How much is a ticket {P}?|Was kostet eine Fahrkarte {P}?|Combien coûte un billet {P} ?
¿Lleva {S}?|Zit hier {S} in?|Does this contain {S}?|Ist da {S} drin?|Est-ce qu'il y a {S} dedans ?
Me han robado {B}.|{B} is gestolen.|{B} has been stolen.|{B} wurde gestohlen.|On m'a volé {B}.
He perdido {B}.|Ik ben {B} kwijt.|I've lost {B}.|Ich habe {akk:B} verloren.|J'ai perdu {B}.
¿Me pone {O}, por favor?|Mag ik nog {D}, alstublieft?|Can I have {nog:D}, please?|Kann ich bitte noch {D} haben?|Je peux avoir encore {D}, s'il vous plaît ?
¿Me da {O}, por favor?|Mag ik nog {D}, alstublieft?|Can I have {nog:D}, please?|Kann ich bitte noch {D} haben?|Je peux avoir encore {D}, s'il vous plaît ?
¿Tiene {D}?|Heeft u {D} voor mij?|Do you have {D}?|Haben Sie {D} für mich?|Avez-vous {D} ?
¿Está incluid@ {I}?|Is {I} inbegrepen?|Is {I} included?|Ist {I} inklusive?|Est-ce que {I} est compris{e:I} ?
{V} está frí@.|{V} is koud.|{V} is cold.|{V} ist kalt.|{V} est froid{e:V}.
{V} está suci@.|{V} is vies.|{V} is dirty.|{V} ist schmutzig.|{V} est sale.
{A} no funciona.|{A} doet het niet.|{A} isn't working.|{A} funktioniert nicht.|{A} ne [[marche|marchent]] pas.
¿Puede despertarme mañana {H}?|Kunt u mij morgen{H} wekken?|Could you wake me up tomorrow{H}?|Können Sie mich morgen{H} wecken?|Pouvez-vous me réveiller demain{H} ?
¿Este es el tren {P}?|Is dit de trein {P}?|Is this the train {P}?|Ist das der Zug {P}?|C'est bien le train {P} ?
¿Este es el autobús {P}?|Is dit de bus {P}?|Is this the bus {P}?|Ist das der Bus {P}?|C'est bien le bus {P} ?
¿Cuándo sale el próximo tren {P}?|Wanneer vertrekt de volgende trein {P}?|When does the next train {P} leave?|Wann fährt der nächste Zug {P}?|Quand part le prochain train {P} ?
¿Tiene esto en {C}?|Heeft u dit in het {C}?|Do you have this in {C}?|Haben Sie das in {C}?|Vous avez ça en {C} ?
Busco unos zapatos del número {Z}.|Ik zoek schoenen in maat {Z}.|I'm looking for shoes in size {Z}.|Ich suche Schuhe in Größe {Z}.|Je cherche des chaussures en {Z}.
Busco un pantalón de la talla {Z}.|Ik zoek een broek in maat {Z}.|I'm looking for trousers in size {Z}.|Ich suche eine Hose in Größe {Z}.|Je cherche un pantalon en taille {Z}.
{F} está mal, necesita un médico.|{F} is ziek en heeft een dokter nodig.|{F} is ill and needs a doctor.|{F} ist krank und braucht einen Arzt.|{F} est malade et a besoin d'un médecin.
{F} está enferm@.|{F} is ziek.|{F} is ill.|{F} ist krank.|{F} est malade.
{F} se ha desmayado.|{F} is flauwgevallen.|{F} has fainted.|{F} ist ohnmächtig geworden.|{F} s'est évanoui{e:F}.
He perdido a {F}.|Ik ben {F} kwijt.|I can't find {F}.|Ich kann {akk:F} nicht finden.|Je ne trouve plus {F}.
Me ha picado {W}.|Ik ben gestoken door {W}.|I've been stung by {W}.|Ich wurde von {W} gestochen.|J'ai été piqué par {W}.
Quiero enviar un paquete {P}.|Ik wil een pakje {P} sturen.|I'd like to send a parcel {P}.|Ich möchte ein Paket {P} schicken.|Je voudrais envoyer un colis {P}.
Busco trabajo de {J}.|Ik zoek werk als {J}.|I'm looking for work as {J}.|Ich suche Arbeit als {J}.|Je cherche du travail comme {J}.
Hoy es el cumpleaños de {F}.|{F} is vandaag jarig.|It's {gen:F} birthday today.|{F} hat heute Geburtstag.|C'est l'anniversaire de {F} aujourd'hui.
{F} tiene {G} años.|{F} is {G} jaar.|{F} is {G} years old.|{F} ist {G} Jahre alt.|{F} a {G} ans.
Soy {L}.|Ik kom {L}.|I'm {L}.|Ich komme {L}.|Je viens {L}.
Somos {L}.|Wij komen {L}.|We're {L}.|Wir kommen {L}.|Nous venons {L}.
Vivo aquí desde hace {T}.|Ik woon hier al {T}.|I've lived here for {T}.|Ich wohne seit {T} hier.|J'habite ici depuis {T}.
Una mesa para {n} personas, por favor.|Een tafel voor {n} personen, alstublieft.|A table for {n}, please.|Einen Tisch für {n} Personen, bitte.|Une table pour {n} personnes, s'il vous plaît.
Tengo que tomar {medicijn} {vaak}.|Ik moet {vaak} {medicijn} nemen.|I have to take {medicijn} {vaak}.|Ich muss {vaak} {medicijn} nehmen.|Je dois prendre {medicijn} {vaak}.
Tengo que tomar {medicijn}.|Ik moet {medicijn} nemen.|I have to take {medicijn}.|Ich muss {medicijn} nehmen.|Je dois prendre {medicijn}.
Tomo {medicijn} {vaak}.|Ik neem {vaak} {medicijn}.|I take {medicijn} {vaak}.|Ich nehme {vaak} {medicijn}.|Je prends {medicijn} {vaak}.
Tomo {medicijn}.|Ik gebruik {medicijn}.|I'm taking {medicijn}.|Ich nehme {medicijn}.|Je prends {medicijn}.
Es {graad} {eig} para mí.|Het is {graad} {eig} voor mij.|It's {graad} {eig} for me.|Das ist {graad} {eig} für mich.|C'est {graad} {eig} pour moi.
Es {graad} {eig}.|Het is {graad} {eig}.|It's {graad} {eig}.|Das ist {graad} {eig}.|C'est {graad} {eig}.
No es {eig}.|Het is niet {eig}.|It's not {eig}.|Das ist nicht {eig}.|Ce n'est pas {eig}.
Es {eig}.|Het is {eig}.|It's {eig}.|Das ist {eig}.|C'est {eig}.
¿Tiene algo sin {zonder}?|Heeft u iets zonder {zonder}?|Do you have anything without {zonder}?|Haben Sie etwas ohne {zonder}?|Avez-vous quelque chose sans {zonder} ?
Sin {zonder}.|Zonder {zonder}.|No {zonder}.|Ohne {zonder}.|Sans {zonder}.
Tengo que hacer transbordo en{PP}.|Ik moet overstappen in{PP}.|I have to change trains in{PP}.|Ich muss in{PP} umsteigen.|Je dois changer de train à{PP}.
Hay un error en {fout}.|Er staat een fout in {fout}.|There is a mistake in {fout}.|In {fout} ist ein Fehler.|Il y a une erreur dans {fout}.
[[w:Me quedo|Nos quedamos]] {n} noches.|[[w:Ik blijf|We blijven]] {n} nachten.|[[w:I'm|We're]] staying for {n} nights.|[[w:Ich bleibe|Wir bleiben]] {n} Nächte.|[[w:Je reste|Nous restons]] {n} nuits.
[[w:Me quedo|Nos quedamos]] {n} días.|[[w:Ik blijf|We blijven]] {n} dagen.|[[w:I'm|We're]] staying for {n} days.|[[w:Ich bleibe|Wir bleiben]] {n} Tage.|[[w:Je reste|Nous restons]] {n} jours.
[[w:Me quedo|Nos quedamos]] {n} semanas.|[[w:Ik blijf|We blijven]] {n} weken.|[[w:I'm|We're]] staying for {n} weeks.|[[w:Ich bleibe|Wir bleiben]] {n} Wochen.|[[w:Je reste|Nous restons]] {n} semaines.
{fam} está {waar}.|{fam} is {waar}.|{fam} is {waar}.|{fam} ist {waar}.|{fam} est {waar}.
Estoy {waar}.|Ik ben {waar}.|I'm {waar}.|Ich bin {waar}.|Je suis {waar}.
¿[[o:Me|Nos]] puede llevar a esta dirección?|Kunt u [[o:mij|ons]] naar dit adres brengen?|Could you take [[o:me|us]] to this address?|Können Sie [[o:mich|uns]] zu dieser Adresse bringen?|Pouvez-vous [[o:m'|nous ]]emmener à cette adresse ?
¿Tengo que hacer transbordo en{PP}?|Moet ik in{PP} overstappen?|Do I have to change trains in{PP}?|Muss ich in{PP} umsteigen?|Est-ce que je dois changer de train à{PP} ?
{drank} sin {zonder}.|{drank} zonder {zonder}.|{drank} without {zonder}.|{drank} ohne {zonder}.|{drank} sans {zonder}.
{drank} con {zonder}.|{drank} met {zonder}.|{drank} with {zonder}.|{drank} mit {zonder}.|{drank} avec {du:zonder}.
Hace {weer}.|Het is {weer}.|It's {weer}.|Es ist {weer}.|Il fait {weer}.
Aquí hace {weer}.|Het is hier {weer}.|It's {weer} here.|Es ist hier {weer}.|Il fait {weer} ici.
¿Quedan {nog}?|Zijn er nog {nog}?|Are there any {nog} left?|Gibt es noch {nog}?|Est-ce qu'il reste {nog} ?
Me quedo hasta {tot}.|Ik blijf tot {tot}.|I'm staying until {tot}.|Ich bleibe bis {tot}.|Je reste jusqu'à {tot}.
Llevamos esperando {wacht}.|We wachten al {wacht}.|We've been waiting for {wacht}.|Wir warten schon seit {wacht}.|Nous attendons depuis {wacht}.
Llevo esperando {wacht}.|Ik wacht al {wacht}.|I've been waiting for {wacht}.|Ich warte schon seit {wacht}.|J'attends depuis {wacht}.
Me he dejado {jas}.|Ik heb {jas} laten liggen.|I left {jas} behind.|Ich habe {jas} vergessen.|J'ai oublié {jas}.
{fam} va {gaat}.|{fam} gaat {gaat}.|{fam} goes {gaat}.|{fam} geht {gaat}.|{fam} va {gaat}.
{naam} está mal escrito.|{naam} is verkeerd gespeld.|{naam} is misspelled.|{naam} ist falsch geschrieben.|{naam} est mal écrit.`;
  var VASTE = [
    ["Casi no me queda gasolina.", "Mijn benzine is bijna op.", "I'm almost out of petrol.", "Ich habe fast kein Benzin mehr.", "Je n'ai presque plus d'essence."],
    ["El lavabo está atascado.", "De wastafel is verstopt.", "The sink is blocked.", "Das Waschbecken ist verstopft.", "Le lavabo est bouché."],
    ["Perdone, no le he entendido.", "Sorry, ik heb u niet verstaan.", "Sorry, I didn't catch that.", "Entschuldigung, ich habe Sie nicht verstanden.", "Pardon, je ne vous ai pas compris."],
    ["¿Vienes mañana a comer a casa?", "Kom je morgen bij ons eten?", "Would you like to come over for a meal tomorrow?", "Kommst du morgen zu uns zum Essen?", "Tu viens manger chez nous demain ?"],
    ["¿Es alta la fianza?", "Is de borg hoog?", "Is the deposit high?", "Ist die Kaution hoch?", "Est-ce que la caution est élevée ?"],
    ["¿Dónde hay un cajero automático?", "Waar is een geldautomaat?", "Where is there a cash machine?", "Wo gibt es einen Geldautomaten?", "Où y a-t-il un distributeur ?"],
    ["¿Tiene una habitación libre?", "Heeft u een kamer vrij?", "Do you have a room available?", "Haben Sie ein Zimmer frei?", "Avez-vous une chambre libre ?"],
    ["¿De qué andén sale el tren?", "Van welk perron vertrekt de trein?", "Which platform does the train leave from?", "Von welchem Gleis fährt der Zug ab?", "De quel quai part le train ?"],
    ["Quiero pedir una cita con el médico.", "Ik wil graag een afspraak maken met de dokter.", "I'd like to make an appointment with the doctor.", "Ich möchte einen Termin beim Arzt.", "Je voudrais prendre rendez-vous chez le médecin."],
    ["Todavía no hemos pedido.", "We hebben nog niet besteld.", "We haven't ordered yet.", "Wir haben noch nicht bestellt.", "Nous n'avons pas encore commandé."],
    ["¿Es picante este plato?", "Is dit gerecht pittig?", "Is this dish spicy?", "Ist dieses Gericht scharf?", "Est-ce que ce plat est épicé ?"],
    ["Me he dejado la llave en la habitación.", "Ik heb mijn sleutel in de kamer laten liggen.", "I left my key in the room.", "Ich habe meinen Schlüssel im Zimmer vergessen.", "J'ai laissé ma clé dans la chambre."],
    ["Hay demasiado ruido.", "Er is te veel lawaai.", "There is too much noise.", "Es ist zu laut.", "Il y a trop de bruit."],
    ["¿Dónde puedo recoger mi equipaje?", "Waar kan ik mijn bagage ophalen?", "Where can I collect my luggage?", "Wo kann ich mein Gepäck abholen?", "Où est-ce que je peux récupérer mes bagages ?"],
    ["¿Está lejos el centro?", "Is het ver naar het centrum?", "Is it far to the city centre?", "Ist es weit bis ins Zentrum?", "Est-ce que le centre-ville est loin ?"],
    ["¿Está lejos la playa?", "Is het ver naar het strand?", "Is it far to the beach?", "Ist es weit zum Strand?", "Est-ce que la plage est loin ?"],
    ["¿Puede parar aquí?", "Kunt u hier stoppen?", "Could you stop here?", "Können Sie hier anhalten?", "Pouvez-vous vous arrêter ici ?"],
    ["Tengo tos y fiebre.", "Ik hoest en ik heb koorts.", "I have a cough and a fever.", "Ich habe Husten und Fieber.", "J'ai de la toux et de la fièvre."],
    ["Quiero abrir una cuenta bancaria.", "Ik wil graag een bankrekening openen.", "I'd like to open a bank account.", "Ich möchte ein Bankkonto eröffnen.", "Je voudrais ouvrir un compte bancaire."],
    ["Necesito un permiso de residencia.", "Ik heb een verblijfsvergunning nodig.", "I need a residence permit.", "Ich brauche eine Aufenthaltserlaubnis.", "J'ai besoin d'un titre de séjour."],
    ["¿Me puede ayudar con este formulario?", "Kunt u mij helpen met dit formulier?", "Could you help me with this form?", "Können Sie mir bei diesem Formular helfen?", "Pouvez-vous m'aider avec ce formulaire ?"],
    ["¿Me da su número de teléfono?", "Mag ik uw telefoonnummer?", "Can I have your phone number?", "Können Sie mir Ihre Telefonnummer geben?", "Pouvez-vous me donner votre numéro de téléphone ?"],
    ["¿Cuántas horas a la semana son?", "Hoeveel uur per week is het?", "How many hours a week is it?", "Wie viele Stunden pro Woche sind es?", "C'est combien d'heures par semaine ?"],
    ["¿Cuándo cobro?", "Wanneer krijg ik mijn salaris?", "When do I get paid?", "Wann bekomme ich mein Gehalt?", "Quand est-ce que je suis payé ?"],
    ["¿Dónde puedo dar clases de español?", "Waar kan ik Spaanse les nemen?", "Where can I take Spanish lessons?", "Wo kann ich Spanischunterricht nehmen?", "Où est-ce que je peux prendre des cours d'espagnol ?"],
    ["Mi vecino hace mucho ruido.", "Mijn buurman maakt veel lawaai.", "My neighbour makes a lot of noise.", "Mein Nachbar macht viel Lärm.", "Mon voisin fait beaucoup de bruit."],
    ["¿Tomamos algo?", "Zullen we iets gaan drinken?", "Shall we get a drink?", "Wollen wir etwas trinken gehen?", "On va boire un verre ?"],
    ["Hasta la semana que viene.", "Tot volgende week.", "See you next week.", "Bis nächste Woche.", "À la semaine prochaine."],
    ["¿Cómo se dice eso en alemán?", "Hoe zeg je dat in het Duits?", "How do you say that in German?", "Wie sagt man das auf Deutsch?", "Comment on dit ça en allemand ?"],
    ["¿Cómo se dice eso en francés?", "Hoe zeg je dat in het Frans?", "How do you say that in French?", "Wie sagt man das auf Französisch?", "Comment on dit ça en français ?"],
    ["¿Cómo se dice eso en inglés?", "Hoe zeg je dat in het Engels?", "How do you say that in English?", "Wie sagt man das auf Englisch?", "Comment on dit ça en anglais ?"],
    ["¿Cómo se dice eso en neerlandés?", "Hoe zeg je dat in het Nederlands?", "How do you say that in Dutch?", "Wie sagt man das auf Niederländisch?", "Comment on dit ça en néerlandais ?"],
    ["¿Con qué frecuencia tengo que tomar esto?", "Hoe vaak moet ik dit innemen?", "How often should I take this?", "Wie oft muss ich das einnehmen?", "Combien de fois par jour dois-je prendre ça ?"],
    ["¿Dónde tengo que hacer transbordo?", "Waar moet ik overstappen?", "Where do I have to change trains?", "Wo muss ich umsteigen?", "Où est-ce que je dois changer de train ?"],
    ["¿Está ocupado este asiento?", "Is deze plaats bezet?", "Is this seat taken?", "Ist dieser Platz besetzt?", "Est-ce que cette place est prise ?"],
    ["¿Cómo se escribe eso?", "Hoe schrijf je dat?", "How do you spell that?", "Wie schreibt man das?", "Comment ça s'écrit ?"],
    ["¿Cómo se escribe?", "Hoe schrijf je dat?", "How do you spell that?", "Wie schreibt man das?", "Comment ça s'écrit ?"],
    ["Quiero poner una reclamación.", "Ik wil een klacht indienen.", "I'd like to make a complaint.", "Ich möchte mich beschweren.", "Je voudrais faire une réclamation."],
    ["Llego tarde a mi cita.", "Ik ben te laat voor mijn afspraak.", "I'm late for my appointment.", "Ich komme zu spät zu meinem Termin.", "Je suis en retard pour mon rendez-vous."],
    ["¿Quiere firmar aquí?", "Wilt u hier tekenen?", "Could you sign here?", "Würden Sie hier unterschreiben?", "Voulez-vous signer ici ?"],
    ["¿Puede firmar aquí?", "Kunt u hier tekenen?", "Could you sign here?", "Können Sie hier unterschreiben?", "Pouvez-vous signer ici ?"],
    ["¿Dónde tengo que firmar?", "Waar moet ik tekenen?", "Where do I sign?", "Wo muss ich unterschreiben?", "Où est-ce que je dois signer ?"],
    ["La puerta no se cierra con llave.", "De deur gaat niet op slot.", "The door doesn't lock.", "Die Tür lässt sich nicht abschließen.", "La porte ne ferme pas à clé."],
    ["No tengo efectivo.", "Ik heb geen contant geld.", "I don't have any cash.", "Ich habe kein Bargeld.", "Je n'ai pas d'espèces."],
    ["¿Puedo ver la carta?", "Mag ik de menukaart zien?", "Can I see the menu?", "Kann ich die Speisekarte sehen?", "Est-ce que je peux voir la carte ?"],
    ["¿Nos puede hacer una foto?", "Kunt u een foto van ons maken?", "Could you take a photo of us?", "Können Sie ein Foto von uns machen?", "Pouvez-vous nous prendre en photo ?"],
    ["Me llevo este.", "Ik neem deze.", "I'll take this one.", "Ich nehme diesen.", "Je prends celui-ci."],
    ["Quiero llamar a mi familia.", "Ik wil mijn familie bellen.", "I'd like to call my family.", "Ich möchte meine Familie anrufen.", "Je voudrais appeler ma famille."],
    ["Mañana no puedo venir.", "Ik kan morgen niet komen.", "I can't come tomorrow.", "Ich kann morgen nicht kommen.", "Je ne peux pas venir demain."],
    ["¿Cuándo recibiré una respuesta?", "Wanneer krijg ik antwoord?", "When will I get an answer?", "Wann bekomme ich eine Antwort?", "Quand est-ce que j'aurai une réponse ?"]
  ];
  var KOL = { nl: 1, en: 2, de: 3, fr: 4 }, RIJ = { es: 0, nl: 1, en: 2, de: 3, fr: 4 };
  function kaal(s) { return String(s || "").replace(/[’`]/g, "'").replace(/[áàâä]/g, "a").replace(/[ÁÀÂÄ]/g, "A").replace(/[éèêë]/g, "e").replace(/[ÉÈÊË]/g, "E").replace(/[íìîï]/g, "i").replace(/[ÍÌÎÏ]/g, "I").replace(/[óòôö]/g, "o").replace(/[ÓÒÔÖ]/g, "O").replace(/[úùûü]/g, "u").replace(/[ÚÙÛÜ]/g, "U"); }   // even lang als de bron
  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
  function zonderLw(s) { return s.replace(/^(el|la|los|las|un|una) /, ""); }
  // ---- Lijsten: { es, es2 (meervoud, bij D), t: [nl, en, de, fr] }
  var L = {};
  LIJSTEN.split("\n").forEach(function (r) {
    if (r[0] === "#") { L.nu = L[r.slice(1)] = []; return; }
    var c = r.split("|"), e = c[0].split(";"); L.nu.push({ es: e[0], es2: e[1] || null, t: c.slice(1), k: kaal(zonderLw(e[0])).toLowerCase(), v: /^(la|las|una|mi (hija|mujer|madre|hermana|amiga))( |$)/.test(e[0]) });
  });
  delete L.nu; L.O = L.D; L.F = L.fam;
  function deel(x, t) {               // "les pieds~m+" -> { s, g, pl }
    var s = x.t[KOL[t] - 1], pl = /\+$/.test(s); s = s.replace(/\+$/, ""); var g = (/~(\w)$/.exec(s) || [])[1] || ""; s = s.replace(/~\w$/, "");
    if (!g && t === "de") g = /^(der|einen) /.test(s) ? "m" : /^(die|eine|einer|meine) /.test(s) ? "f" : /^(das|ein) /.test(s) ? "n" : /^mein /.test(s) ? "m" : "";
    if (!g && t === "fr") g = /^(la|une|ma) /.test(s) ? "f" : "m";
    if (!g && t === "nl") g = /^het /.test(s) ? "n" : "m";
    return { s: s, g: g, pl: pl };
  }
  var TEL = { es: "un dos tres cuatro cinco seis siete ocho nueve diez once doce", nl: "een twee drie vier vijf zes zeven acht negen tien elf twaalf", en: "one two three four five six seven eight nine ten eleven twelve", de: "ein zwei drei vier fünf sechs sieben acht neun zehn elf zwölf", fr: "un deux trois quatre cinq six sept huit neuf dix onze douze" };
  Object.keys(TEL).forEach(function (l) { TEL[l] = TEL[l].split(" "); });
  function getal(w) { w = kaal(w).toLowerCase(); if (/^\d+$/.test(w)) return +w; if (w === "una" || w === "uno") return 1; return TEL.es.indexOf(w) + 1; }
  function telUit(n, t) { return n >= 1 && n <= 12 ? TEL[t][n - 1] : String(n); }
  // ---- Tijd
  var EENH = { dia: { nl: ["een dag", "dagen"], en: ["a day", "days"], de: ["einen Tag", "Tage", "einem Tag", "Tagen"], fr: ["un jour", "jours"] }, noche: { nl: ["een nacht", "nachten"], en: ["one night", "nights"], de: ["eine Nacht", "Nächte", "einer Nacht", "Nächten"], fr: ["une nuit", "nuits"] },
    semana: { nl: ["een week", "weken"], en: ["a week", "weeks"], de: ["eine Woche", "Wochen", "einer Woche", "Wochen"], fr: ["une semaine", "semaines"] }, mes: { nl: ["een maand", "maanden"], en: ["a month", "months"], de: ["einen Monat", "Monate", "einem Monat", "Monaten"], fr: ["un mois", "mois"] },
    hora: { nl: ["een uur", "uur"], en: ["an hour", "hours"], de: ["eine Stunde", "Stunden", "einer Stunde", "Stunden"], fr: ["une heure", "heures"] }, ano: { nl: ["een jaar", "jaar"], en: ["a year", "years"], de: ["ein Jahr", "Jahre", "einem Jahr", "Jahren"], fr: ["un an", "ans"] } };
  function duur(s, t, datief) {
    var m = /^(\S+) (dia|noche|semana|mes|hora|ano|año)(?:e?s)?$/.exec(kaal(s).toLowerCase()); if (!m) return null;
    var n = getal(m[1]), e = EENH[m[2] === "año" ? "ano" : m[2]][t], d = datief && t === "de" ? 2 : 0; if (!n) return null;
    return n === 1 ? e[d] : telUit(n, t) + " " + e[d + 1];
  }
  var DAGEN = { hoy: ["vandaag", "today", "heute", "aujourd'hui"], "pasado mañana": ["overmorgen", "the day after tomorrow", "übermorgen", "après-demain"], "mañana": ["morgen", "tomorrow", "morgen", "demain"], "esta noche": ["vanavond", "tonight", "heute Abend", "ce soir"], "esta tarde": ["vanmiddag", "this afternoon", "heute Nachmittag", "cet après-midi"], "esta mañana": ["vanochtend", "this morning", "heute Morgen", "ce matin"],
    "la semana que viene": ["volgende week", "next week", "nächste Woche", "la semaine prochaine"], "este fin de semana": ["dit weekend", "this weekend", "dieses Wochenende", "ce week-end"], ayer: ["gisteren", "yesterday", "gestern", "hier"], anoche: ["gisteravond", "last night", "gestern Abend", "hier soir"], "la semana pasada": ["vorige week", "last week", "letzter Woche", "la semaine dernière"],
    lunes: ["maandag", "Monday", "Montag", "lundi"], martes: ["dinsdag", "Tuesday", "Dienstag", "mardi"], miercoles: ["woensdag", "Wednesday", "Mittwoch", "mercredi"], jueves: ["donderdag", "Thursday", "Donnerstag", "jeudi"], viernes: ["vrijdag", "Friday", "Freitag", "vendredi"], sabado: ["zaterdag", "Saturday", "Samstag", "samedi"], domingo: ["zondag", "Sunday", "Sonntag", "dimanche"] };
  var DAGRE = Object.keys(DAGEN).map(function (d) { return /^(lunes|martes|mier|juev|vier|saba|domi)/.test(d) ? "el " + d : d; }).sort(function (a, b) { return b.length - a.length; }).join("|");
  function dag(s, t, soort) {
    var k = kaal(s).toLowerCase(), w = /^el /.test(k), d = DAGEN[k.replace(/^el /, "")]; if (!d) return null; d = d[KOL[t] - 1];
    if (soort === "voor") return { nl: "voor ", en: "for ", de: "für ", fr: "pour " }[t] + d;
    if (soort === "sinds") return { nl: "sinds ", en: "since ", de: "seit ", fr: "depuis " }[t] + d;
    return w ? { nl: "op ", en: "on ", de: "am ", fr: "" }[t] + d : d;
  }
  function uur(s, t) {
    var m = /^a las? (.+)$/.exec(s), h; if (!m) return null; if (/:/.test(m[1])) return { nl: "om " + m[1] + " uur", en: "at " + m[1], de: "um " + m[1] + " Uhr", fr: "à " + m[1].replace(":", " h ") }[t];
    h = getal(m[1]); if (!h) return null; var w = telUit(h, t);
    return { nl: "om " + (h === 1 ? "één" : w) + " uur", en: "at " + w + (h > 12 ? ":00" : ""), de: "um " + w + " Uhr", fr: "à " + (h === 1 ? "une heure" : w + " heures") }[t];
  }
  // ---- Plaatsnamen: Spaans -> doeltaal (wat er niet staat, blijft zoals het is)
  var STAD = { Sevilla: ["Sevilla", "Seville", "Sevilla", "Séville"], Granada: ["Granada", "Granada", "Granada", "Grenade"], "Córdoba": ["Córdoba", "Cordoba", "Córdoba", "Cordoue"], Zaragoza: ["Zaragoza", "Zaragoza", "Saragossa", "Saragosse"], Barcelona: ["Barcelona", "Barcelona", "Barcelona", "Barcelone"], "Málaga": ["Málaga", "Malaga", "Málaga", "Malaga"], Londres: ["Londen", "London", "London", "Londres"], "París": ["Parijs", "Paris", "Paris", "Paris"], Bruselas: ["Brussel", "Brussels", "Brüssel", "Bruxelles"], Amberes: ["Antwerpen", "Antwerp", "Antwerpen", "Anvers"], "Ámsterdam": ["Amsterdam", "Amsterdam", "Amsterdam", "Amsterdam"], "La Haya": ["Den Haag", "The Hague", "Den Haag", "La Haye"], "Berlín": ["Berlijn", "Berlin", "Berlin", "Berlin"], Roma: ["Rome", "Rome", "Rom", "Rome"], Lisboa: ["Lissabon", "Lisbon", "Lissabon", "Lisbonne"], Colonia: ["Keulen", "Cologne", "Köln", "Cologne"], "Múnich": ["München", "Munich", "München", "Munich"], Hamburgo: ["Hamburg", "Hamburg", "Hamburg", "Hambourg"], Fráncfort: ["Frankfurt", "Frankfurt", "Frankfurt", "Francfort"], Viena: ["Wenen", "Vienna", "Wien", "Vienne"], "Múnich ": ["München", "Munich", "München", "Munich"] };
  function stad(p, t) { return (STAD[p] || [])[KOL[t] - 1] || p; }
  function naar(s, t) {               // "a Sevilla", "al centro"
    var k = kaal(s).toLowerCase(), r = L.P.filter(function (x) { return kaal(x.es).toLowerCase() === k; })[0]; if (r) return r.t[KOL[t] - 1];
    var m = /^a (.+)$/.exec(s); return m ? { nl: "naar ", en: "to ", de: "nach ", fr: "pour " }[t] + stad(m[1], t) : null;
  }
  function uit(s, t) {
    var k = kaal(s).toLowerCase(), r = L.L.filter(function (x) { return kaal(x.es).toLowerCase() === k; })[0]; if (r) return r.t[KOL[t] - 1];
    var m = /^de (.+)$/.exec(s); if (!m) return null; var c = stad(m[1], t);
    return { nl: "uit ", en: "from ", de: "aus ", fr: /^[aeiouhéè]/i.test(c) ? "d'" : "de " }[t] + c;
  }
  // ---- Vormen per taal
  var AKK = { der: "den", die: "die", das: "das", mein: "meinen", ein: "einen" };
  var KLINKER = /^(?:[aeiouyœéèêàâ]|h(?!aut|éro))/i;
  var VORM = {
    kaal: function (d) { return d.s.replace(/^(de|het|der|die|das|le|la|les) |^l'/, ""); },
    // Nederlands
    deze: function (d) { return d.s.replace(/^het /, "dit ").replace(/^de /, "deze "); },
    // Engels
    gen: function (d) { return d.s + "'s"; },
    nog: function (d) { return d.s.replace(/^an? /, "another "); },
    // Duits
    nom: function (d) { return d.s; },
    akk: function (d) { return d.g === "m" && !d.pl ? d.s.replace(/^(der|mein|ein) /, function (_, w) { return AKK[w] + " "; }) : d.s; },
    dat: function (d) { return d.s.replace(/^mein /, "meinem ").replace(/^meine /, "meiner ").replace(/^d(er|as) /, "dem ").replace(/^die /, "der "); },
    zu: function (d) { return d.s.replace(/^d(er|as) /, "zum ").replace(/^die /, "zur "); },
    // naar binnen: ins Krankenhaus, in den Park, in die Kirche
    "in": function (d) { var k = d.s.replace(/^d\w+ /, ""); return /^(Krankenhaus|Museum|Zentrum|Schwimmbad|Restaurant|Café|Hotel)$/.test(k) ? "ins " + k : k === "Park" ? "in den Park" : /^(Kirche|Bibliothek|Schule)$/.test(k) ? "in die " + k : k === "Strand" ? "an den Strand" : VORM.zu(d); },
    Mein: function (d) { return d.s.replace(/^d(er|as) /, "mein ").replace(/^die /, "meine "); },
    einakk: function (d) { return d.s.replace(/^der /, "einen ").replace(/^das /, "ein ").replace(/^die /, "eine "); },
    dieser: function (d) { return d.s.replace(/^der /, "dieser ").replace(/^das /, "dieses ").replace(/^die /, "diese "); },
    kein: function (d) { return { m: "keinen ", f: "keine ", p: "keine " }[d.g] ? { m: "keinen ", f: "keine ", p: "keine " }[d.g] + d.s : "kein " + d.s; },
    // Frans
    un: function (d) { return d.pl ? d.s.replace(/^les /, "des ") : (d.g === "f" ? "une " : "un ") + d.s.replace(/^(le|la) |^l'/, ""); },
    ce: function (d) { var k = d.s.replace(/^(le|la) |^l'/, ""); return (d.g === "f" ? "cette " : KLINKER.test(k) ? "cet " : "ce ") + k; },
    du: function (d) { return { viande: "de la viande", mayonnaise: "de la mayonnaise", chantilly: "de la chantilly", sauce: "de la sauce", concombre: "du concombre", tomate: "de la tomate", "oignons": "des oignons", "glaçons": "des glaçons", noix: "des noix", "œuf": "un œuf", ail: "de l'ail", alcool: "de l'alcool" }[d.s] || "du " + d.s; },
    de: function (d) { return (KLINKER.test(d.s) ? "d'" : "de ") + d.s; },
    e: function (d) { return (d.g === "f" ? "e" : "") + (d.pl ? "s" : ""); },
    art: function (d) { return d.pl ? "les" : d.g === "f" ? "la" : "le"; }
  };
  function vormA(d, t) { return t === "en" ? (/^[aeiou]/i.test(d.s) && !/^u[n]?i/.test(d.s) ? "an " : "a ") + d.s : d.s.replace(/^le /, "au ").replace(/^les /, "aux ").replace(/^la /, "à la ").replace(/^l'/, "à l'"); }
  var NLPIJN = { hoofd: "hoofdpijn", keel: "keelpijn", rug: "rugpijn", buik: "buikpijn", maag: "maagpijn", kies: "kiespijn", oor: "oorpijn", oren: "oorpijn" };
  // ---- Spaanse vorm lezen
  var SOORT = { sinds: "( desde .+?)?", dag: "( (?:" + DAGRE + "))?", pdag: "( para (?:" + DAGRE + "))?", tijd: "( a las? (?:\\d\\d?:\\d\\d|\\d\\d?|[a-z]+))?", duur: "( (?:durante|por|para) \\S+ (?:dias?|noches?|semanas?|mes(?:es)?|horas?|anos?|años?))?", pduur: "( para \\S+ (?:dias?|noches?|semanas?|mes(?:es)?|horas?))?",
    n: "([a-z]+|\\d+)", N: "(.+?)", PP: " ([a-z][a-z' .-]+)", PIN: "(?: en ([a-z][a-z' .-]+))?", H: "(a las? \\S+)", T: "(\\S+ \\S+)", G: "([a-z]+|\\d+)", Z: "(\\d\\d)", L: "(de .+)" };
  function patroon(es, vast) {
    var namen = [], s = kaal(es).replace(/[¿?.]/g, "");
    s = s.replace(/([()|+*])/g, function (c) { return c === "|" ? c : "\\" + c; });
    s = s.replace(/\[\[(?:(\w):)?([^|\]]*)\|([^\]]*)\]\]/g, function (_, f, a, b) { if (!f) return "(?:" + b + "|" + a + ")"; namen.push("?" + f); return "(?:" + a + "|(" + b + "))"; });
    s = s.replace(/@\w*@?/g, function (x) { return "[oa]" + (/^@$/.test(x) || /@$/.test(x) ? "" : x.replace(/^@/, "")); });
    s = s.replace(/\{(?:(al|een|kaal):)?(\w+)\}/g, function (_, h, n) {
      if (n === "P") { namen.push("P"); return vast ? "(a[l]? .+?)" : "( a[l]? .+?)?"; }
      if (SOORT[n]) { namen.push(n); return SOORT[n]; }
      namen.push(n); var w = L[n].map(function (x) { return n === "D" || n === "O" ? kaal(x.es).toLowerCase().replace(/^un(a?) /, n === "O" ? "(?:un|otr)[oa]? " : "un$1 ") : n === "F" || n === "fam" ? x.k : /^(nodig|huur|woon|W|graad|vaak|drank|weer|wacht)$/.test(n) ? kaal(x.es).toLowerCase() : x.k; }).sort(function (a, b) { return b.length - a.length; }).join("|");
      return h === "al" ? "(?:al |a la |a los |a las |a |para )(" + w + ")" : h === "een" ? "una? (" + w + ")" : h === "kaal" ? "(" + w + ")" : "(?:el |la |los |las )?(" + w + ")";
    });
    return { re: new RegExp("^" + s + "$", "i"), namen: namen };
  }
  function vind(n, w) {
    w = w.toLowerCase(); if (n === "O") w = w.replace(/^otr([oa]) /, function (_, g) { return g === "a" ? "una " : "un "; });
    return L[n].filter(function (x) { return x.k === w || kaal(x.es).toLowerCase() === w || (x.es2 && kaal(x.es2).toLowerCase() === w); })[0] || null;
  }
  var REG = null, RIJEN = null;
  function regels() { return REG || (REG = ZINNEN.split("\n").map(function (r) { var c = r.split("|"), i = 0, uitk = [], buf = ""; for (; i < c.length; i++) { buf = buf ? buf + "|" + c[i] : c[i]; if ((buf.match(/\[\[/g) || []).length === (buf.match(/\]\]/g) || []).length) { uitk.push(buf); buf = ""; } } return { p: patroon(uitk[0], /\{[A-Z]\}/.test(uitk[0]) && !/\{(voertuig|kaal:voertuig)\}/.test(uitk[0])), t: uitk }; })); }
  function sl(s) { return kaal(s).toLowerCase().replace(/[¿¡?!.,;:]+/g, " ").replace(/\s+/g, " ").trim(); }
  function rijen() {
    if (RIJEN) return RIJEN; RIJEN = { es: {}, nl: {}, en: {}, de: {}, fr: {} };
    (typeof BEDOEL_ZINNEN !== "undefined" ? BEDOEL_ZINNEN : []).concat(VASTE).forEach(function (r) { Object.keys(RIJ).forEach(function (l) { var k = sl(r[RIJ[l]]); if (!RIJEN[l][k]) RIJEN[l][k] = r; }); });
    return RIJEN;
  }
  function vul(sj, w, t, bron) {
    var alt2 = sj.split("##"); sj = alt2.length > 1 ? alt2[w.sinds ? 1 : 0] : sj;
    var mis = false, pl = false;
    Object.keys(w).forEach(function (n) { if (w[n] && w[n].t && !w[n].es2 && deel(w[n], t).pl) pl = true; });
    sj = sj.replace(/\[\[(?:(\w):)?([^|\]]*)\|([^\]]*)\]\]/g, function (_, f, a, b) { return (f ? w["?" + f] : pl) ? b : a; });
    var fam = w.fam || w.F;
    sj = sj.replace(/\{(?:(\w+):)?(\w+)(?::(\S+?))?\}/g, function (_, f, n, x) {
      var v = w[n], u = null;
      if (n === "sinds") { if (!v) return ""; var h = /^desde hace (.+)$/i.exec(v); u = h ? duur(h[1], t, true) : null; return h ? (u ? " " + { nl: "al ", en: "for ", de: "seit ", fr: "depuis " }[t] + u : (mis = true, "")) : (u = dag(v.replace(/^desde /i, ""), t, "sinds")) ? " " + u : (mis = true, ""); }
      if (n === "dag") return v ? ((u = dag(v, t)) ? " " + u : (mis = true, "")) : "";
      if (n === "pdag") return v ? ((u = dag(v.replace(/^para /i, ""), t, "voor")) ? " " + u : (mis = true, "")) : "";
      if (n === "tijd" || n === "H") return v ? ((u = uur(kaal(v).toLowerCase(), t)) ? " " + u : (mis = true, "")) : "";
      if (n === "pduur" || n === "duur") { v = w.duur || w.pduur; return v ? ((u = duur(v.replace(/^(durante|por|para) /i, ""), t)) ? " " + { nl: "voor ", en: "for ", de: "für ", fr: "pour " }[t] + u : (mis = true, "")) : ""; }
      if (n === "T") { u = duur(v, t, true); if (!u) mis = true; return u || ""; }
      if (n === "P") return v ? ((u = naar(v, t)) ? " " + u : (mis = true, "")) : "";
      if (n === "L") { u = uit(v, t); if (!u) mis = true; return u || ""; }
      if (n === "PP") return " " + stad(v, t);
      if (n === "PIN") return v ? " " + { nl: "in ", en: "in ", de: "in ", fr: "à " }[t] + stad(v, t) : "";
      if (n === "n" || n === "G") { u = getal(v); if (!u) mis = true; return telUit(u, t); }
      if (n === "N" || n === "Z") return v;
      if (n === "zijnhaar") return fam.v ? "haar" : "zijn";
      if (n === "hisher") return fam.v ? "her" : "his";
      if (n === "pijnik" || n === "pijnfam") { var k = VORM.kaal(deel(w.lichaam, "nl")), p = NLPIJN[k]; if (n === "pijnfam") return p || "pijn aan " + (fam.v ? "haar " : "zijn ") + k; u = w.sinds ? " " + vul("x {sinds}", { sinds: w.sinds }, t).slice(2) : ""; return p ? "ik heb" + u + " " + p : "mijn " + k + (deel(w.lichaam, "nl").pl ? " doen" : " doet") + u + " pijn"; }
      if (n === "plekadj") { u = deel(w.plek, "nl").s; return u.replace(/^(de|het) /, "$1 dichtstbijzijnde "); }
      if (n === "letaal") { u = w.taal.t[3]; return u === "langue" ? "la langue" : (KLINKER.test(u) ? "l'" : "le ") + u; }
      if (n === "D" && !v) v = w.O;
      if (!v || !v.t) { mis = true; return ""; }
      var d = deel(v, t); if (v.es2) d = { s: d.s.split(";")[0], g: d.g, pl: false };
      if (f === "adj") return d.s.replace(/^(der|die|das|de|het) /, "$1 " + x + " ");
      if (f === "a") return vormA(d, t);
      return f ? VORM[f](d, t) : d.s;
    });
    if (mis) return null;
    if (t === "de") sj = sj.replace(/\b(einen|zum|den|dem|diesen) Geldautomat\b/g, "$1 Geldautomaten").replace(/fährt(.*\bFlug(?:zeug)?\b.*) ab\?$/, "geht$1?");
    if (t === "fr") sj = sj.replace(/\bau (dentiste|médecin)\b/g, "chez le $1");
    sj = sj.replace(/\s+/g, " ").trim();
    return sj.charAt(0).toUpperCase() + sj.slice(1);
  }
  // Bestelling: "Quiero dos cafés y un té, por favor."
  function bestel(s, t) {
    var k = kaal(s).toLowerCase(), m = /^(quiero |queremos )?(.+)$/.exec(k), ofs = m[1] ? m[1].length : 0, rest = s.slice(ofs), p = "", q = / (al?(?: la| los)? \S.*)$/.exec(rest);
    if (q && /billete/.test(k)) { p = naar(q[1], t); if (!p) return null; rest = rest.slice(0, q.index); }
    var st = kaal(rest).toLowerCase().replace(/ida y vuelta/g, "ida_y_vuelta").split(" y ").map(function (z) {
      z = z.replace("ida_y_vuelta", "ida y vuelta");
      var a = /^(\S+) (.+)$/.exec(z), n = a && getal(a[1]); if (!n) return null;
      var x = L.D.filter(function (d) { return kaal(n === 1 ? d.es : d.es2).toLowerCase() === (n === 1 ? z : a[2]); })[0]; if (!x) return null;
      var v = x.t[KOL[t] - 1].split(";"); return n === 1 ? v[0] : telUit(n, t) + " " + v[1];
    });
    if (!st.length || st.some(function (x) { return !x; })) return null;
    var w = st.join({ nl: " en ", en: " and ", de: " und ", fr: " et " }[t]) + (p ? " " + p : "");
    if (!m[1]) return w.charAt(0).toUpperCase() + w.slice(1) + { nl: ", alstublieft.", en: ", please.", de: ", bitte.", fr: ", s'il vous plaît." }[t];
    var wij = m[1] === "queremos ";
    return { nl: (wij ? "Wij willen graag " : "Ik wil graag ") + w + ", alstublieft.", en: (wij ? "We'd like " : "I'd like ") + w + ", please.", de: (wij ? "Wir möchten " : "Ich möchte ") + w + ", bitte.", fr: (wij ? "Nous voudrions " : "Je voudrais ") + w + ", s'il vous plaît." }[t];
  }
  // Andere manieren om in het Spaans hetzelfde te zeggen, naar de vaste vorm
  var ANDERS = [[/^(mi nombre|mi apellido) esta mal$/i, "$1 está mal escrito"], [/^llevamos (.+?) esperando$/i, "Llevamos esperando $1"], [/^llevo (.+?) esperando$/i, "Llevo esperando $1"], [/^(?:estamos esperando|esperamos) desde hace /i, "Llevamos esperando "], [/^hace (.+?) aqui$/i, "Aquí hace $1"], [/^(?:puede hacernos|nos hace) una foto$/i, "Nos puede hacer una foto"], [/^tengo que cambiar en /i, "Tengo que hacer transbordo en "], [/ ?(?:cambiar de tren|transbordar|hacer trasbordo)/i, " hacer transbordo"], [/^hace (.+?) que aprendo (.+)$/i, "Estoy aprendiendo $2 desde hace $1"], [/^(?:llevo) (.+?) aprendiendo (.+)$/i, "Estoy aprendiendo $2 desde hace $1"], [/^aprendo /i, "Estoy aprendiendo "], [/^(?:debo) tomar /i, "Tengo que tomar "], [/^(?:puede|podria) llevar(me|nos) a esta/i, "$1 puede llevar a esta"], [/^es ((?:demasiado|muy|un poco|bastante) )?(car|barat|pequen|peligros|rar|aburrid|bonit)a( para mi)?$/i, "Es $1$2o$3"],
    [/^(?:quisiera|me gustaria|querria|quiero|deseo) /i, "Quiero "], [/^(?:quisieramos|nos gustaria|querriamos) /i, "Queremos "], [/^(?:me pone|me da|ponme|pongame|deme|dame) (?=(?:un|una|dos|tres|cuatro|cinco) )/i, "Quiero "], [/^tengo dolor de (?=cabeza|garganta|espalda|barriga|estomago)/i, "Me duele la "], [/^tengo dolor de muelas$/i, "Me duele la muela"], [/^tengo dolor de oidos?$/i, "Me duele el oído"], [/^me duele la estomago/i, "Me duele el estómago"],
    [/^(?:soy|estoy) alergic[oa] /i, "Tengo alergia "], [/^estoy buscando /i, "Busco "], [/^estamos buscando /i, "Buscamos "], [/ (?:esta|estan) (?:estropead[oa]|rot[oa]|averiad[oa])s?$/i, " no funciona"], [/^cuando (sale|llega|abre|cierra|empieza) /i, "A qué hora $1 "], [/^como (?:puedo llegar|se llega|se va|voy) a/i, "Cómo llego a"], [/^(?:hay|donde hay) (una? .+?)(?: cerca| por aqui| cerca de aqui)$/i, "Hay $1 por aquí cerca"], [/^(?:me puede|puede|podria|me podria) llevar(?:me)? a/i, "Me puede llevar a"],
    [/^(?:se puede|puedo) (.+) aqui$/i, "Puedo $1 aquí"], [/^donde se puede /i, "Dónde puedo "], [/^mi (tren|vuelo|avion|autobus) (?:tiene|lleva) retraso$/i, "El $1 lleva retraso"], [/^mi (vuelo|tren) (?:esta|ha sido) cancelado$/i, "El $1 está cancelado"], [/^cuanto (?:vale|es) (?=un billete|un taxi)/i, "Cuánto cuesta "], [/^me han robado mi /i, "Me han robado la "], [/^necesito ir /i, "Tengo que ir "], [/^no como (la|el) /i, "No como "]];
  function lees(s, t) {
    var k = sl(s), r = rijen().es[k]; if (r) return r[RIJ[t]];
    var z = s.trim().replace(/^[¿¡]+|[.!?]+$/g, "").trim(), kz = kaal(z), R = regels();
    for (var i = 0; i < R.length; i++) {
      if (/\?\s*$/.test(s) && !/\?/.test(R[i].t[0])) continue;                   // een vraag blijft een vraag
      var m = R[i].p.re.exec(kz); if (!m) continue;
      var w = {}, mis = false, pos = 0;
      R[i].p.namen.forEach(function (n, q) {
        var v = m[q + 1]; if (v === undefined) return;
        if (n[0] === "?") { w[n] = true; return; }
        if (SOORT[n] || n === "P") { var j = kz.indexOf(v, pos); w[n] = (n === "P" || n === "N" || n === "PP" || n === "PIN" || n === "L" ? z.substr(j, v.length) : v).trim(); pos = j; return; }
        w[n] = vind(n, v); if (!w[n]) mis = true;
      });
      if (mis) continue; var u = vul(R[i].t[KOL[t]], w, t, s); if (u) return u;
    }
    return bestel(z.replace(/,? por favor$/i, ""), t);
  }
  function spaans(s, t) {
    var u = lees(s, t); if (u) return u;
    var b = /,? por favor(?=[.?!]*$)/i.test(s), z = b ? s.replace(/,? por favor(?=[.?!]*$)/i, "") : s, k;
    if (b) { u = lees(z, t); if (u) return u.replace(/ ?([.?])$/, function (x) { return { nl: ", alstublieft", en: ", please", de: ", bitte", fr: ", s'il vous plaît" }[t] + x; }); }
    k = z.trim().replace(/^[¿¡]+|[.!?]+$/g, "").trim();
    for (var i = 0; i < ANDERS.length; i++) if (ANDERS[i][0].test(kaal(k))) { var m = ANDERS[i][0].exec(kaal(k)), n = k.slice(0, m.index) + ANDERS[i][1].replace(/\$(\d)/g, function (_, g) { return m[g] ? k.substr(kaal(k).indexOf(m[g], m.index), m[g].length) : ""; }) + k.slice(m.index + m[0].length); u = lees(n, t); if (u) return u; }
    return null;
  }
  // van: taal van de zin; naar: nl, en, de of fr
  function vertaal(tekst, van, naarT) {
    if (!KOL[naarT] || van === naarT) return null;
    tekst = String(tekst || "").trim(); if (!tekst || tekst.length > 140) return null;
    var r = rijen()[van] && rijen()[van][sl(tekst)]; if (r) return r[RIJ[naarT]];
    var s = van === "es" ? tekst : root.REISZIN ? root.REISZIN.vertaal(tekst, van) : null;
    var u = s ? spaans(s, naarT) : null;
    if (u && /\?\s*$/.test(tekst) && !/\?/.test(u)) return null;                 // een vraag blijft een vraag
    // "een huis met drie kamers" zijn niet per se drie slaapkamers
    if (u && van !== "es" && !/slaapkamer|bedroom|schlafzimmer|chambre/i.test(tekst)) u = u.replace(/slaapkamers\b/, "kamers").replace(/bedrooms\b/, "rooms").replace(/Schlafzimmern\b/, "Zimmern").replace(/avec (\S+) chambres\b/, "avec $1 pièces");
    return u;
  }
  root.OPENTAAL = { vertaal: vertaal, _L: L, _zinnen: function () { return regels(); }, _vaste: VASTE };
})(typeof window !== "undefined" ? window : globalThis);
