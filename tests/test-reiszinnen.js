// Reiszinnen (js/reiszinnen.js): vaste zinnen met een open plek, uit vier talen naar het Spaans; en wat NIET mag passen.
// Gebruik: node tests/test-reiszinnen.js [pad naar reiszinnen.js]
require(require("path").resolve(process.argv[2] || __dirname + "/../testindeling/js/reiszinnen.js"));
var fout = 0, n = 0; function c(l, z, w) { n++; var r = REISZIN.vertaal(z, l); if (r !== w) { fout++; console.log("  FOUT", l, z, "=>", r, "| verwacht:", w); } }
[["Quiero un billete a Madrid, por favor.", "ik wil graag een kaartje naar Madrid", "I'd like a ticket to Madrid", "Ich möchte eine Fahrkarte nach Madrid", "Je voudrais un billet pour Madrid"],
 ["Quiero dos billetes al centro, por favor.", "ik wil twee kaartjes naar het centrum", "I would like two tickets to the city center", "Ich möchte zwei Fahrkarten ins Zentrum", "je voudrais deux billets pour le centre-ville"],
 ["Quiero un café, por favor.", "Ik wil graag een kop koffie", "Can I have a cup of coffee, please?", "Ich hätte gern einen Kaffee", "Je voudrais un café, s'il vous plaît"],
 ["Queremos dos pizzas, por favor.", "wij willen graag twee pizza's", "We'd like two pizzas", "Wir möchten zwei Pizzen", "Nous voudrions deux pizzas"],
 ["Quiero una cerveza, por favor.", "mag ik een biertje?", "I'll have a beer", "Ich nehme ein Bier", "je prends une bière"],
 ["Quiero una tarjeta SIM, por favor.", "ik wil graag een simkaart kopen", "I want a SIM card", "ich möchte eine SIM-Karte kaufen", "je voudrais une carte SIM"],
 ["Queremos una habitación con vistas al mar, por favor.", "wij willen graag een kamer met uitzicht op zee", "we would like a room with a sea view", "wir möchten ein Zimmer mit Meerblick", "nous voudrions une chambre avec vue sur la mer"],
 ["Una mesa para dos personas, por favor.", "ik wil graag een tafel voor twee personen", "a table for two, please", "einen Tisch für zwei Personen, bitte", "une table pour deux personnes"],
 ["¿Puedo pagar con tarjeta?", "kan ik met kaart betalen?", "Can I pay by card?", "Kann ich mit Karte zahlen?", "Je peux payer par carte ?"],
 ["¿Dónde puedo sacar dinero?", "waar kan ik geld pinnen?", "Where can I withdraw money?", "Wo kann ich Geld abheben?", "Où puis-je retirer de l'argent ?"],
 ["¿Tiene una habitación libre para esta noche?", "heeft u een kamer vrij voor vannacht?", "Do you have a room for tonight?", "Haben Sie ein Zimmer frei für heute Nacht?", "Avez-vous une chambre pour cette nuit ?"],
 ["He reservado una habitación a nombre de Jansen.", "ik heb een kamer gereserveerd op naam van Jansen", "I have booked a room under the name Jansen", "Ich habe ein Zimmer auf den Namen Jansen reserviert", "J'ai réservé une chambre au nom de Jansen"],
 ["¿De qué andén sale el tren a Madrid?", "van welk perron vertrekt de trein naar Madrid?", "Which platform does the train to Madrid leave from?", "Von welchem Gleis fährt der Zug nach Madrid ab?", "De quel quai part le train pour Madrid ?"],
 ["¿Cuánto cuesta un billete a Madrid?", "hoeveel kost een kaartje naar Madrid?", "How much is a ticket to Madrid?", "Wie viel kostet eine Fahrkarte nach Madrid?", "Combien coûte un billet pour Madrid ?"],
 ["¿Cuál es la contraseña del wifi?", "wat is het wachtwoord van de wifi?", "What's the wifi password?", "Wie lautet das WLAN-Passwort?", "Quel est le mot de passe du wifi ?"],
 ["¿Lleva leche?", "zit hier melk in?", "Does this contain milk?", "Ist da Milch drin?", "Y a-t-il du lait dedans ?"],
 ["¿Lleva frutos secos?", "zitten er noten in".replace("zitten", "zit"), "Is there any nuts in it".replace("Is there any", "is there"), "enthält das Nüsse?", "ça contient des noix ?"],
 ["Me han robado el bolso.", "mijn tas is gestolen", "My bag was stolen", "Meine Tasche wurde gestohlen", "On m'a volé mon sac"],
 ["He perdido el pasaporte.", "ik ben mijn paspoort kwijt", "I've lost my passport", "Ich habe meinen Pass verloren", "J'ai perdu mon passeport"],
 ["Busco un piso.", "ik zoek een woning", "I'm looking for an apartment", "Ich suche eine Wohnung", "Je cherche un appartement"],
 ["Quiero empadronarme.", "ik wil me inschrijven bij de gemeente", "I want to register at the town hall", "Ich möchte mich bei der Gemeinde anmelden", "Je veux m'inscrire à la mairie"],
 ["Quiero dos cafés y un té, por favor.", "ik wil graag twee koffie en een thee", "I'd like two coffees and a tea", "Ich möchte zwei Kaffee und einen Tee", "Je voudrais deux cafés et un thé"],
 ["Vivo aquí desde hace un mes.", "ik woon hier sinds een maand", "I've lived here for a month", "Ich wohne seit einem Monat hier", "J'habite ici depuis un mois"],
 ["Vivo aquí desde hace dos años.", "ik woon hier al twee jaar", "I have lived here for two years", "Ich wohne hier seit zwei Jahren", "J'habite ici depuis deux ans"],
 ["¿Está libre este asiento?", "is deze plaats vrij?", "Is this seat free?", "Ist dieser Platz frei?", "Est-ce que cette place est libre ?"],
 ["El aire acondicionado no funciona.", "de airco is kapot", "The air conditioning is broken", "Die Klimaanlage ist kaputt", "La climatisation est en panne"],
 ["Quiero hacer el check-out.", "ik wil graag uitchecken", "I'd like to check out", "Ich möchte auschecken", "Je voudrais libérer la chambre"],
 ["¿Tiene una talla más grande?", "heeft u dit in een grotere maat?", "Do you have this in a larger size?", "Haben Sie das eine Nummer größer?", "Vous avez ça en plus grand ?"],
 ["¿Puede escribirlo?", "kunt u dat opschrijven?", "Can you write that down?", "Können Sie das aufschreiben?", "Pouvez-vous l'écrire ?"],
 ["¿Dónde tengo que entregar este formulario?", "waar moet ik dit formulier inleveren?", "Where do I hand in this form?", "Wo muss ich dieses Formular abgeben?", "Où dois-je rendre ce formulaire ?"],
 ["Necesito una cuenta bancaria.", "ik heb een bankrekening nodig", "I need a bank account", "Ich brauche ein Konto", "J'ai besoin d'un compte bancaire"],
 ["Quiero pedir una cita.", "ik wil een afspraak maken", "I'd like to make an appointment", "Ich möchte einen Termin vereinbaren", "Je voudrais prendre rendez-vous"]
].forEach(function (r) { ["nl", "en", "de", "fr"].forEach(function (l, i) { c(l, r[i + 1], r[0]); }); });
c("nl", "twee kaartjes naar het centrum", "Dos billetes al centro, por favor."); c("nl", "drie koffie, alstublieft", "Tres cafés, por favor."); c("nl", "kunt u een taxi bellen, alstublieft?", "¿Puede llamar a un taxi, por favor?");
// mag niet passen: de gewone vertaler blijft aan zet
[["nl", "koffie"], ["nl", "koffie en thee"], ["nl", "ik wil een koffie en een olifant"], ["nl", "ik woon hier sinds een ruzie"], ["nl", "kamer"], ["nl", "ik wil graag naar het strand"], ["nl", "ik wil graag een kaartje voor het museum"], ["nl", "ik wil een kaartje naar mijn moeder"], ["nl", "ik wil geen koffie"], ["nl", "kan ik een biertje krijgen van jou"], ["nl", "ik heb een kamer"], ["en", "room"], ["en", "I want a ticket to my mother"], ["de", "Ich möchte schlafen"], ["fr", "je voudrais dormir"], ["es", "un café"]].forEach(function (x) { c(x[0], x[1], null); });
console.log(fout ? fout + " van " + n + " fout" : n + " controles. Alles geslaagd."); process.exit(fout ? 1 : 0);
