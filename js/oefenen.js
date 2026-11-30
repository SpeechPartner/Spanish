// Oefenen: chatgesprekken met een gesprekspartner (alleen Spaans, offline, geen taalmodel).
// Elk gesprek heeft twee versies: 1 = oppervlakkig, 2 = persoonlijker en dieper. Per beurt zijn er drie reacties:
// goed (het gesprek gaat verder), matig (de partner raakt uitgeblust en rondt af) en fout (de partner vraagt wat je bedoelt,
// of het goed gaat, en sluit respectvol af). De moeilijkheid volgt het resultaat: wie een gesprek haalt, krijgt de diepere versie.
// Los: node tests/test-oefenen.js   ·   Wordt ook aangeroepen door tests/run-tests.js.
var OEFEN = (function () {
  // Vaste afsluiting na een foute reactie: de partner vraagt wat je bedoelt, of het goed gaat, en sluit respectvol af
  var SLUIT_FOUT = ["¿Perdona? ¿Qué quieres decir?", "¿Estás bien? ¿Todo bien contigo?", "Bueno, cuídate mucho. Hasta luego."];
  // Zelfde afsluiting in de beleefdheidsvorm (usted), voor formele gesprekken zoals bij de dokter of een sollicitatie
  var SLUIT_FOUT_U = ["¿Perdone? ¿Qué quiere decir?", "¿Se encuentra bien? ¿Todo bien?", "Bueno, cuídese mucho. Que tenga buen día."];
  var DREMPEL = 0.75;           // vanaf 75% goede reacties (en tot het eind) geldt een gesprek als gehaald
  var MIN_VERS = 1, MAX_VERS = 2;

  // ---------- Gesprekken ----------
  // p = wat de partner zegt; opts = drie reacties: goed, matig, fout.
  // r = de partner-regels na jouw reactie (bij fout komt altijd SLUIT_FOUT).
  function o(es, k, gl, r) { return { es: es, k: k, gl: gl, r: r || null }; }
  function g(nl, en, de, fr) { return { nl: nl, en: en, de: de, fr: fr }; }

  var SCENES = [
    {
      id: "kennismaken",
      naam: { nl: "Kennismaken", en: "Getting to know each other", de: "Sich kennenlernen", fr: "Faire connaissance" },
      partner: { naam: "Lucía", geslacht: "v" },
      niveau: 1,
      versies: {
        1: [
          { p: "¡Hola! Soy Lucía. ¿Y tú cómo te llamas?", opts: [
            o("Me llamo Anna. ¿Y tú?", "goed", { nl: "Ik heet Anna. En jij?", en: "My name is Anna. And you?", de: "Ich heiße Anna. Und du?", fr: "Je m'appelle Anna. Et toi ?" }, ["¡Mucho gusto! Qué bonito nombre."]),
            o("Hola.", "matig", { nl: "Hallo.", en: "Hi.", de: "Hallo.", fr: "Salut." }, ["Ah, vale. Bueno, ya me tengo que ir. ¡Que tengas buen día!"]),
            o("Yo soy el pan de la cocina.", "fout", { nl: "Ik ben het brood in de keuken.", en: "I am the bread in the kitchen.", de: "Ich bin das Brot in der Küche.", fr: "Je suis le pain de la cuisine." })
          ] },
          { p: "¿De dónde eres? Yo soy de Bogotá.", opts: [
            o("Soy de Utrecht, en Países Bajos.", "goed", { nl: "Ik kom uit Utrecht, in Nederland.", en: "I'm from Utrecht, in the Netherlands.", de: "Ich komme aus Utrecht, in den Niederlanden.", fr: "Je viens d'Utrecht, aux Pays-Bas." }, ["¡Qué bonito! Yo nunca he estado en Utrecht."]),
            o("Holanda.", "matig", { nl: "Nederland.", en: "The Netherlands.", de: "Die Niederlande.", fr: "Les Pays-Bas." }, ["Ah, vale. Bueno, me tengo que ir. ¡Hasta luego!"]),
            o("Yo soy de la luna y tengo café.", "fout", { nl: "Ik kom van de maan en ik heb koffie.", en: "I'm from the moon and I have coffee.", de: "Ich komme vom Mond und habe Kaffee.", fr: "Je viens de la lune et j'ai du café." })
          ] },
          { p: "¿Y qué te gusta hacer en tu tiempo libre?", opts: [
            o("Me gusta andar en bici y cocinar.", "goed", { nl: "Ik fiets graag en ik kook graag.", en: "I like cycling and cooking.", de: "Ich fahre gern Rad und koche gern.", fr: "J'aime faire du vélo et cuisiner." }, ["¡Qué chévere! Yo también cocino mucho. Tenemos que hablar más otro día. ¡Cuídate!"]),
            o("Nada especial.", "matig", { nl: "Niets bijzonders.", en: "Nothing special.", de: "Nichts Besonderes.", fr: "Rien de spécial." }, ["Ah, vale... bueno, ya me voy. ¡Que tengas buen día!"]),
            o("Me gusta la mesa de mi casa.", "fout", { nl: "Ik hou van de tafel in mijn huis.", en: "I like the table in my house.", de: "Ich mag den Tisch in meinem Haus.", fr: "J'aime la table de ma maison." })
          ] }
        ],
        2: [
          { p: "¡Hola! Soy Lucía. ¿Cómo te llamas? Me alegra conocerte.", opts: [
            o("Me llamo Anna. Mucho gusto.", "goed", { nl: "Ik heet Anna. Aangenaam.", en: "My name is Anna. Nice to meet you.", de: "Ich heiße Anna. Freut mich.", fr: "Je m'appelle Anna. Enchanté." }, ["¡Mucho gusto! Qué bonito nombre."]),
            o("Hola.", "matig", { nl: "Hallo.", en: "Hi.", de: "Hallo.", fr: "Salut." }, ["Ah, vale. Bueno, ya me tengo que ir. ¡Que tengas buen día!"]),
            o("Yo soy una mesa de madera.", "fout", { nl: "Ik ben een houten tafel.", en: "I am a wooden table.", de: "Ich bin ein Holztisch.", fr: "Je suis une table en bois." })
          ] },
          { p: "¿De dónde eres? Yo soy de Bogotá, pero vivo en Madrid desde hace cinco años.", opts: [
            o("Soy de Utrecht, en Países Bajos. Es mi primera vez en Madrid.", "goed", { nl: "Ik kom uit Utrecht, in Nederland. Het is mijn eerste keer in Madrid.", en: "I'm from Utrecht, in the Netherlands. It's my first time in Madrid.", de: "Ich komme aus Utrecht, in den Niederlanden. Es ist mein erstes Mal in Madrid.", fr: "Je viens d'Utrecht, aux Pays-Bas. C'est ma première fois à Madrid." }, ["¡Qué bonito! Madrid es una ciudad increíble."]),
            o("Holanda.", "matig", { nl: "Nederland.", en: "The Netherlands.", de: "Die Niederlande.", fr: "Les Pays-Bas." }, ["Ah, vale. Bueno, me tengo que ir. ¡Hasta luego!"]),
            o("Yo soy de la luna y tengo café.", "fout", { nl: "Ik kom van de maan en ik heb koffie.", en: "I'm from the moon and I have coffee.", de: "Ich komme vom Mond und habe Kaffee.", fr: "Je viens de la lune et j'ai du café." })
          ] },
          { p: "¿Te gusta Madrid? ¿Qué es lo que más te ha gustado hasta ahora?", opts: [
            o("Los museos y la comida. Y la gente es muy amable.", "goed", { nl: "De musea en het eten. En de mensen zijn heel vriendelijk.", en: "The museums and the food. And the people are very friendly.", de: "Die Museen und das Essen. Und die Leute sind sehr freundlich.", fr: "Les musées et la cuisine. Et les gens sont très gentils." }, ["¡Me alegra mucho oír eso! Yo también adoro los museos."]),
            o("Todo bien.", "matig", { nl: "Alles goed.", en: "All good.", de: "Alles gut.", fr: "Tout va bien." }, ["Qué bien. Bueno, ya me tengo que ir. ¡Cuídate!"]),
            o("Me gusta la mesa de mi casa.", "fout", { nl: "Ik hou van de tafel in mijn huis.", en: "I like the table in my house.", de: "Ich mag den Tisch in meinem Haus.", fr: "J'aime la table de ma maison." })
          ] },
          { p: "¿Tienes planes para el fin de semana? En mi barrio hay un mercadillo, si quieres venir.", opts: [
            o("Sí, me encantaría. ¿A qué hora quedamos?", "goed", { nl: "Ja, dat lijkt me leuk. Hoe laat spreken we af?", en: "Yes, I'd love to. What time shall we meet?", de: "Ja, sehr gern. Wann treffen wir uns?", fr: "Oui, avec plaisir. À quelle heure on se retrouve ?" }, ["¡Genial! Te escribo mañana para quedar. ¡Hasta pronto!"]),
            o("No sé, quizás.", "matig", { nl: "Weet ik niet, misschien.", en: "I don't know, maybe.", de: "Ich weiß nicht, vielleicht.", fr: "Je ne sais pas, peut-être." }, ["Vale, no pasa nada. Bueno, me voy ya. ¡Que tengas buen día!"]),
            o("Sí, el perro del sol.", "fout", { nl: "Ja, de hond van de zon.", en: "Yes, the sun's dog.", de: "Ja, der Hund der Sonne.", fr: "Oui, le chien du soleil." })
          ] }
        ]
      }
    },
    {
      id: "cafe",
      naam: { nl: "Café: iets bestellen", en: "Café: ordering a drink", de: "Café: etwas bestellen", fr: "Café : commander une boisson" },
      partner: { naam: "Mateo", geslacht: "m" },
      niveau: 1,
      versies: {
        1: [
          { p: "¡Hola! ¿Qué te pongo?", opts: [
            o("Un café con leche, por favor.", "goed", { nl: "Een koffie met melk, alstublieft.", en: "A coffee with milk, please.", de: "Einen Milchkaffee, bitte.", fr: "Un café au lait, s'il vous plaît." }, ["Marchando."]),
            o("Café.", "matig", { nl: "Koffie.", en: "Coffee.", de: "Kaffee.", fr: "Café." }, ["Ah, vale. Ahorita te lo traigo. ¡Que disfrutes!"]),
            o("Yo quiero el sol y el perro.", "fout", { nl: "Ik wil de zon en de hond.", en: "I want the sun and the dog.", de: "Ich möchte die Sonne und den Hund.", fr: "Je veux le soleil et le chien." })
          ] },
          { p: "¿Lo quieres para llevar o te quedas aquí?", opts: [
            o("Me quedo aquí, gracias.", "goed", { nl: "Ik blijf hier, bedankt.", en: "I'll stay here, thanks.", de: "Ich bleibe hier, danke.", fr: "Je reste ici, merci." }, ["Perfecto. Ahorita te lo traigo."]),
            o("Aquí.", "matig", { nl: "Hier.", en: "Here.", de: "Hier.", fr: "Ici." }, ["Vale. Bueno, que disfrutes. ¡Hasta luego!"]),
            o("Yo como la casa de la mesa.", "fout", { nl: "Ik eet het huis van de tafel.", en: "I eat the house of the table.", de: "Ich esse das Haus vom Tisch.", fr: "Je mange la maison de la table." })
          ] },
          { p: "¿Quieres algo para comer también? Tenemos empanadas y pan dulce.", opts: [
            o("Sí, una empanada de queso, por favor.", "goed", { nl: "Ja, een kaasempanada, alstublieft.", en: "Yes, a cheese empanada, please.", de: "Ja, eine Käse-Empanada, bitte.", fr: "Oui, une empanada au fromage, s'il vous plaît." }, ["¡Excelente elección! Aquí tienes. ¡Buen provecho, y cuídate!"]),
            o("No, gracias.", "matig", { nl: "Nee, bedankt.", en: "No, thanks.", de: "Nein, danke.", fr: "Non, merci." }, ["Vale. Aquí tienes tu café. ¡Buen provecho!"]),
            o("Sí, el sol es muy bonito.", "fout", { nl: "Ja, de zon is heel mooi.", en: "Yes, the sun is very beautiful.", de: "Ja, die Sonne ist sehr schön.", fr: "Oui, le soleil est très beau." })
          ] }
        ],
        2: [
          { p: "¡Buenas! ¿Qué te pongo? Hoy tenemos un café de la casa muy bueno.", opts: [
            o("Me gustaría un café de la casa, por favor.", "goed", { nl: "Ik wil graag een koffie van het huis, alstublieft.", en: "I'd like a house coffee, please.", de: "Ich hätte gern einen Hauskaffee, bitte.", fr: "Je voudrais un café de la maison, s'il vous plaît." }, ["¡Buena elección! Ahorita te lo traigo."]),
            o("Café.", "matig", { nl: "Koffie.", en: "Coffee.", de: "Kaffee.", fr: "Café." }, ["Vale... ahorita te lo traigo. ¡Que disfrutes!"]),
            o("Yo quiero la lluvia y el sol.", "fout", { nl: "Ik wil de regen en de zon.", en: "I want the rain and the sun.", de: "Ich möchte den Regen und die Sonne.", fr: "Je veux la pluie et le soleil." })
          ] },
          { p: "Aquí tienes. ¿Es tu primera vez en este café? Nunca te había visto por aquí.", opts: [
            o("Sí, es mi primera vez. ¿Qué me recomiendas?", "goed", { nl: "Ja, het is mijn eerste keer. Wat raad je aan?", en: "Yes, it's my first time. What do you recommend?", de: "Ja, es ist mein erstes Mal. Was empfiehlst du?", fr: "Oui, c'est ma première fois. Qu'est-ce que tu me conseilles ?" }, ["Pues, las empanadas de queso son lo mejor de aquí."]),
            o("Sí.", "matig", { nl: "Ja.", en: "Yes.", de: "Ja.", fr: "Oui." }, ["Ah, vale. Bueno, que disfrutes el café."]),
            o("Yo tengo tres gatos y una bicicleta roja.", "fout", { nl: "Ik heb drie katten en een rode fiets.", en: "I have three cats and a red bicycle.", de: "Ich habe drei Katzen und ein rotes Fahrrad.", fr: "J'ai trois chats et un vélo rouge." })
          ] },
          { p: "¿Te traigo una? Las hace mi abuela, con su receta de Medellín.", opts: [
            o("Sí, por favor. ¡Suena muy rico! ¿Tu abuela sigue en Medellín?", "goed", { nl: "Ja, graag. Dat klinkt lekker! Woont je oma nog in Medellín?", en: "Yes, please. That sounds delicious! Does your grandmother still live in Medellín?", de: "Ja, bitte. Das klingt lecker! Lebt deine Oma noch in Medellín?", fr: "Oui, s'il te plaît. Ça a l'air délicieux ! Ta grand-mère vit toujours à Medellín ?" }, ["¡Sí! Vive allí con mi tía. Siempre le digo que venga a visitarnos."]),
            o("No, gracias.", "matig", { nl: "Nee, bedankt.", en: "No, thanks.", de: "Nein, danke.", fr: "Non, merci." }, ["Vale. Bueno, que disfrutes el café. ¡Hasta luego!"]),
            o("Sí, la mesa habla con el sol.", "fout", { nl: "Ja, de tafel praat met de zon.", en: "Yes, the table talks with the sun.", de: "Ja, der Tisch spricht mit der Sonne.", fr: "Oui, la table parle avec le soleil." })
          ] },
          { p: "Ella dice que deberías visitar Colombia algún día. ¿Te gustaría?", opts: [
            o("Me encantaría. Ojalá pueda ir algún día.", "goed", { nl: "Dat zou ik heel graag willen. Ik hoop dat ik ooit kan gaan.", en: "I'd love to. I hope I can go someday.", de: "Das würde ich sehr gern. Ich hoffe, ich kann eines Tages hin.", fr: "J'adorerais. J'espère pouvoir y aller un jour." }, ["¡Qué bonito! Pues, cuando vayas, avísame. ¡Cuídate mucho!"]),
            o("Quizás.", "matig", { nl: "Misschien.", en: "Maybe.", de: "Vielleicht.", fr: "Peut-être." }, ["Vale, no pasa nada. Bueno, ya me tengo que ir. ¡Que tengas buen día!"]),
            o("Sí, el sol de la mesa.", "fout", { nl: "Ja, de zon van de tafel.", en: "Yes, the sun of the table.", de: "Ja, die Sonne vom Tisch.", fr: "Oui, le soleil de la table." })
          ] }
        ]
      }
    },
    {
      id: "station",
      naam: { nl: "Station: een kaartje kopen", en: "Station: buying a ticket", de: "Bahnhof: eine Fahrkarte kaufen", fr: "Gare : acheter un billet" },
      partner: { naam: "Carmen", geslacht: "v" },
      u: true,   // formeel: de partner zegt usted
      niveau: 1,
      versies: {
        1: [
          { p: "Buenos días. ¿En qué le puedo ayudar?", opts: [
            o("Un billete para Toledo, por favor.", "goed", g("Een kaartje naar Toledo, alstublieft.", "A ticket to Toledo, please.", "Eine Fahrkarte nach Toledo, bitte.", "Un billet pour Tolède, s'il vous plaît."), ["Claro, a Toledo."]),
            o("Toledo.", "matig", g("Toledo.", "Toledo.", "Toledo.", "Tolède."), ["Ah... vale. Bueno, aquí tiene el horario. Que tenga buen día."]),
            o("Tengo dos hermanos y un gato.", "fout", g("Ik heb twee broers en een kat.", "I have two brothers and a cat.", "Ich habe zwei Brüder und eine Katze.", "J'ai deux frères et un chat."))
          ] },
          { p: "¿Solo ida o ida y vuelta?", opts: [
            o("Ida y vuelta, por favor. Vuelvo el domingo.", "goed", g("Een retour, alstublieft. Ik kom zondag terug.", "A return, please. I'm coming back on Sunday.", "Hin und zurück, bitte. Ich komme am Sonntag zurück.", "Un aller-retour, s'il vous plaît. Je reviens dimanche."), ["Perfecto, ida y vuelta."]),
            o("Sí.", "matig", g("Ja.", "Yes.", "Ja.", "Oui."), ["Bueno... cuando lo sepa, vuelva y se lo preparo. Que tenga buen día."]),
            o("El tren es azul y canta.", "fout", g("De trein is blauw en zingt.", "The train is blue and sings.", "Der Zug ist blau und singt.", "Le train est bleu et il chante."))
          ] },
          { p: "Son veinticuatro euros. El tren sale del andén tres.", opts: [
            o("Gracias. Del andén tres, ¿verdad?", "goed", g("Dank u. Van spoor drie, toch?", "Thank you. From platform three, right?", "Danke. Von Gleis drei, oder?", "Merci. Du quai trois, c'est bien ça ?"), ["Exacto, el andén tres. ¡Buen viaje y que tenga un buen día!"]),
            o("Vale.", "matig", g("Oké.", "OK.", "Okay.", "D'accord."), ["Bueno, aquí tiene su billete. Que tenga buen día."]),
            o("Me gusta la sopa de mi abuela.", "fout", g("Ik hou van de soep van mijn oma.", "I like my grandmother's soup.", "Ich mag die Suppe meiner Oma.", "J'aime la soupe de ma grand-mère."))
          ] }
        ],
        2: [
          { p: "Buenos días. ¿En qué le puedo ayudar? Hoy hay mucha gente, perdone la espera.", opts: [
            o("No pasa nada. Un billete para Toledo, por favor.", "goed", g("Geeft niets. Een kaartje naar Toledo, alstublieft.", "No problem. A ticket to Toledo, please.", "Kein Problem. Eine Fahrkarte nach Toledo, bitte.", "Ce n'est rien. Un billet pour Tolède, s'il vous plaît."), ["Muy amable. A Toledo, claro."]),
            o("Toledo.", "matig", g("Toledo.", "Toledo.", "Toledo.", "Tolède."), ["Ah, vale. Bueno, aquí tiene el horario. Que tenga buen día."]),
            o("No pasa nada, mi perro es rojo.", "fout", g("Geeft niets, mijn hond is rood.", "No problem, my dog is red.", "Kein Problem, mein Hund ist rot.", "Ce n'est rien, mon chien est rouge."))
          ] },
          { p: "¿Va de visita? Yo soy de Toledo, ¿sabe? Mi familia vive allí.", opts: [
            o("¡Qué casualidad! Sí, voy a ver la ciudad. ¿Qué me recomienda?", "goed", g("Wat toevallig! Ja, ik ga de stad bekijken. Wat raadt u aan?", "What a coincidence! Yes, I'm going to see the city. What do you recommend?", "Was für ein Zufall! Ja, ich will mir die Stadt ansehen. Was empfehlen Sie?", "Quelle coïncidence ! Oui, je vais visiter la ville. Qu'est-ce que vous me conseillez ?"), ["Pues, la catedral y las vistas desde el otro lado del río. Son preciosas."]),
            o("Sí, de visita.", "matig", g("Ja, op bezoek.", "Yes, visiting.", "Ja, zu Besuch.", "Oui, en visite."), ["Qué bien. Bueno, aquí tiene su billete. Que tenga buen día."]),
            o("Mi familia es una ventana.", "fout", g("Mijn familie is een raam.", "My family is a window.", "Meine Familie ist ein Fenster.", "Ma famille est une fenêtre."))
          ] },
          { p: "¿Vuelve hoy mismo o se queda a dormir?", opts: [
            o("Me quedo una noche. Vuelvo mañana por la tarde.", "goed", g("Ik blijf één nacht. Ik kom morgenmiddag terug.", "I'm staying one night. I'm coming back tomorrow afternoon.", "Ich bleibe eine Nacht. Ich komme morgen Nachmittag zurück.", "Je reste une nuit. Je reviens demain après-midi."), ["Entonces le pongo ida y vuelta, con la vuelta mañana a las cinco."]),
            o("No sé.", "matig", g("Weet ik niet.", "I don't know.", "Weiß ich nicht.", "Je ne sais pas."), ["Vale, no pasa nada. Le doy solo la ida y ya verá. Que tenga buen día."]),
            o("Mañana como zapatos.", "fout", g("Morgen eet ik schoenen.", "Tomorrow I eat shoes.", "Morgen esse ich Schuhe.", "Demain je mange des chaussures."))
          ] },
          { p: "Son treinta y ocho euros. Sale a las diez y cuarto del andén tres. Y si pasa por la plaza, pruebe el mazapán.", opts: [
            o("Muchas gracias por todo. ¡Lo probaré!", "goed", g("Hartelijk dank voor alles. Ik ga het proeven!", "Thank you very much for everything. I'll try it!", "Vielen Dank für alles. Ich probiere es!", "Merci beaucoup pour tout. Je vais y goûter !"), ["¡Buen viaje! Ya me contará qué tal. Que tenga un buen día."]),
            o("Vale, gracias.", "matig", g("Oké, bedankt.", "OK, thanks.", "Okay, danke.", "D'accord, merci."), ["De nada. Que tenga buen día."]),
            o("El mazapán toca la guitarra.", "fout", g("De marsepein speelt gitaar.", "The marzipan plays the guitar.", "Das Marzipan spielt Gitarre.", "La pâte d'amande joue de la guitare."))
          ] }
        ]
      }
    },
    {
      id: "weg",
      naam: { nl: "De weg vragen", en: "Asking the way", de: "Nach dem Weg fragen", fr: "Demander son chemin" },
      partner: { naam: "Javier", geslacht: "m" },
      u: true,   // formeel: de partner zegt usted
      niveau: 1,
      versies: {
        1: [
          { p: "¿Sí? ¿Le puedo ayudar en algo? Parece que busca algo.", opts: [
            o("Sí, por favor. ¿Dónde está el Museo del Prado?", "goed", g("Ja, graag. Waar is het Prado-museum?", "Yes, please. Where is the Prado Museum?", "Ja, bitte. Wo ist das Prado-Museum?", "Oui, s'il vous plaît. Où est le musée du Prado ?"), ["Ah, el Prado. Está bastante cerca."]),
            o("Museo.", "matig", g("Museum.", "Museum.", "Museum.", "Musée."), ["¿Museo? Bueno... hay muchos por aquí. Lo siento, tengo prisa. Que tenga buen día."]),
            o("Sí, tengo veinte manzanas.", "fout", g("Ja, ik heb twintig appels.", "Yes, I have twenty apples.", "Ja, ich habe zwanzig Äpfel.", "Oui, j'ai vingt pommes."))
          ] },
          { p: "Siga todo recto y, en el semáforo, a la izquierda.", opts: [
            o("Todo recto y en el semáforo a la izquierda. ¿Está lejos?", "goed", g("Rechtdoor en bij het stoplicht links. Is het ver?", "Straight on and left at the traffic lights. Is it far?", "Geradeaus und an der Ampel links. Ist es weit?", "Tout droit et à gauche au feu. C'est loin ?"), ["No, son unos diez minutos andando."]),
            o("Vale.", "matig", g("Oké.", "OK.", "Okay.", "D'accord."), ["Bueno, pues ya está. Que tenga buen día."]),
            o("El semáforo es mi mejor amigo.", "fout", g("Het stoplicht is mijn beste vriend.", "The traffic light is my best friend.", "Die Ampel ist mein bester Freund.", "Le feu est mon meilleur ami."))
          ] },
          { p: "¿Va a pie o prefiere coger el autobús?", opts: [
            o("Voy a pie, hace buen tiempo. ¡Muchas gracias!", "goed", g("Ik ga lopen, het is mooi weer. Hartelijk dank!", "I'm walking, the weather is nice. Thank you very much!", "Ich gehe zu Fuß, das Wetter ist schön. Vielen Dank!", "J'y vais à pied, il fait beau. Merci beaucoup !"), ["¡De nada! Que disfrute del museo. Hasta luego."]),
            o("A pie.", "matig", g("Lopend.", "On foot.", "Zu Fuß.", "À pied."), ["Vale. Pues nada, que tenga buen día."]),
            o("Prefiero la luna de la cocina.", "fout", g("Ik heb liever de maan van de keuken.", "I prefer the moon of the kitchen.", "Ich bevorzuge den Mond der Küche.", "Je préfère la lune de la cuisine."))
          ] }
        ],
        2: [
          { p: "Perdone, ¿busca algo? Le veo mirando el mapa.", opts: [
            o("Sí, gracias. Busco el Museo del Prado. ¿Sabe dónde está?", "goed", g("Ja, dank u. Ik zoek het Prado-museum. Weet u waar het is?", "Yes, thank you. I'm looking for the Prado Museum. Do you know where it is?", "Ja, danke. Ich suche das Prado-Museum. Wissen Sie, wo es ist?", "Oui, merci. Je cherche le musée du Prado. Vous savez où il est ?"), ["¡Claro! Justo voy en esa dirección."]),
            o("Museo.", "matig", g("Museum.", "Museum.", "Museum.", "Musée."), ["¿Museo? Bueno... hay muchos por aquí. Lo siento, tengo prisa. Que tenga buen día."]),
            o("Sí, el mapa come pan.", "fout", g("Ja, de kaart eet brood.", "Yes, the map eats bread.", "Ja, die Karte isst Brot.", "Oui, la carte mange du pain."))
          ] },
          { p: "Si quiere, vamos juntos un trozo. ¿Es su primera vez en Madrid?", opts: [
            o("Sí, muy amable. Es mi primera vez. Llegué ayer.", "goed", g("Ja, heel vriendelijk. Het is mijn eerste keer. Ik ben gisteren aangekomen.", "Yes, very kind. It's my first time. I arrived yesterday.", "Ja, sehr nett. Es ist mein erstes Mal. Ich bin gestern angekommen.", "Oui, c'est très gentil. C'est ma première fois. J'ai atterri hier."), ["¡Qué bien! Que disfrute mucho de la ciudad."]),
            o("Sí.", "matig", g("Ja.", "Yes.", "Ja.", "Oui."), ["Ah, vale. Bueno, aquí gira a la izquierda y llega. Que tenga buen día."]),
            o("Ayer fui un árbol.", "fout", g("Gisteren was ik een boom.", "Yesterday I was a tree.", "Gestern war ich ein Baum.", "Hier, j'étais un arbre."))
          ] },
          { p: "Yo trabajo cerca del museo, en una librería. ¿A usted le gusta leer?", opts: [
            o("Sí, mucho. Leo sobre todo novelas. ¿Qué me recomienda?", "goed", g("Ja, heel graag. Ik lees vooral romans. Wat raadt u aan?", "Yes, a lot. I mostly read novels. What do you recommend?", "Ja, sehr. Ich lese vor allem Romane. Was empfehlen Sie?", "Oui, beaucoup. Je lis surtout des romans. Qu'est-ce que vous me conseillez ?"), ["Pues, cualquier libro de García Márquez. Es mi escritor favorito."]),
            o("A veces.", "matig", g("Soms.", "Sometimes.", "Manchmal.", "Parfois."), ["Ah, vale. Bueno, ya casi estamos. Que tenga buen día."]),
            o("Leo con los pies en el sol.", "fout", g("Ik lees met mijn voeten in de zon.", "I read with my feet in the sun.", "Ich lese mit den Füßen in der Sonne.", "Je lis avec les pieds dans le soleil."))
          ] },
          { p: "Mire, el museo está ahí, al final de la calle. Y mi librería es esta, por si quiere pasar otro día.", opts: [
            o("¡Qué bien! Pasaré seguro. Muchas gracias por acompañarme.", "goed", g("Wat leuk! Ik kom zeker langs. Hartelijk dank dat u met me meeliep.", "How nice! I'll definitely stop by. Thank you very much for walking with me.", "Wie schön! Ich komme bestimmt vorbei. Vielen Dank, dass Sie mich begleitet haben.", "Super ! Je passerai, c'est sûr. Merci beaucoup de m'avoir montré le chemin."), ["¡Un placer! Que disfrute del museo. Hasta pronto."]),
            o("Vale, gracias.", "matig", g("Oké, bedankt.", "OK, thanks.", "Okay, danke.", "D'accord, merci."), ["De nada. Que tenga buen día."]),
            o("La librería tiene hambre.", "fout", g("De boekwinkel heeft honger.", "The bookshop is hungry.", "Die Buchhandlung hat Hunger.", "La librairie a faim."))
          ] }
        ]
      }
    },
    {
      id: "taxi",
      naam: { nl: "Taxi", en: "Taxi", de: "Taxi", fr: "Taxi" },
      partner: { naam: "Diego", geslacht: "m" },
      niveau: 1,
      versies: {
        1: [
          { p: "Buenas tardes. ¿A dónde vamos?", opts: [
            o("Al hotel Sol, en la calle Mayor, por favor.", "goed", g("Naar hotel Sol, in de calle Mayor, alstublieft.", "To the Sol hotel, on calle Mayor, please.", "Zum Hotel Sol in der Calle Mayor, bitte.", "À l'hôtel Sol, dans la calle Mayor, s'il vous plaît."), ["Perfecto, a la calle Mayor."]),
            o("Hotel.", "matig", g("Hotel.", "Hotel.", "Hotel.", "Hôtel."), ["¿Hotel? Hay muchos... Mejor pregunta en la parada de al lado. ¡Que te vaya bien!"]),
            o("Me gustan los perros azules.", "fout", g("Ik hou van blauwe honden.", "I like blue dogs.", "Ich mag blaue Hunde.", "J'aime les chiens bleus."))
          ] },
          { p: "¿Tienes prisa? A esta hora hay bastante tráfico.", opts: [
            o("No, no tengo prisa. ¿Cuánto tardamos más o menos?", "goed", g("Nee, ik heb geen haast. Hoe lang doen we er ongeveer over?", "No, I'm not in a hurry. About how long will it take?", "Nein, ich habe keine Eile. Wie lange brauchen wir ungefähr?", "Non, rien ne presse. On met combien de temps à peu près ?"), ["Unos veinte minutos, más o menos."]),
            o("No.", "matig", g("Nee.", "No.", "Nein.", "Non."), ["Vale. Pongo la radio y te aviso cuando lleguemos. ¡Que te vaya bien!"]),
            o("El tráfico es mi hermano pequeño.", "fout", g("Het verkeer is mijn kleine broertje.", "The traffic is my little brother.", "Der Verkehr ist mein kleiner Bruder.", "La circulation est mon petit frère."))
          ] },
          { p: "Ya llegamos. Son quince euros.", opts: [
            o("Aquí tienes veinte. Quédate con el cambio.", "goed", g("Hier is twintig. Laat het wisselgeld maar zitten.", "Here's twenty. Keep the change.", "Hier sind zwanzig. Der Rest ist für dich.", "Voilà vingt euros. Garde la monnaie."), ["¡Muchas gracias! Que te vaya muy bien. ¡Hasta luego!"]),
            o("Toma.", "matig", g("Hier.", "Here.", "Hier.", "Tiens."), ["Gracias. Aquí tienes el cambio. Que te vaya bien."]),
            o("Quince euros son una ventana.", "fout", g("Vijftien euro is een raam.", "Fifteen euros are a window.", "Fünfzehn Euro sind ein Fenster.", "Quinze euros sont une fenêtre."))
          ] }
        ],
        2: [
          { p: "¡Buenas tardes! ¿A dónde te llevo?", opts: [
            o("Al hotel Sol, en la calle Mayor, por favor.", "goed", g("Naar hotel Sol, in de calle Mayor, alstublieft.", "To the Sol hotel, on calle Mayor, please.", "Zum Hotel Sol in der Calle Mayor, bitte.", "À l'hôtel Sol, dans la calle Mayor, s'il vous plaît."), ["Perfecto, conozco el hotel."]),
            o("Hotel.", "matig", g("Hotel.", "Hotel.", "Hotel.", "Hôtel."), ["¿Hotel? Hay muchos... Mejor pregunta en la parada de al lado. ¡Que te vaya bien!"]),
            o("Llévame al sombrero de mi tía.", "fout", g("Breng me naar de hoed van mijn tante.", "Take me to my aunt's hat.", "Bring mich zum Hut meiner Tante.", "Emmène-moi au chapeau de ma tante."))
          ] },
          { p: "¿Es tu primera vez aquí? Yo llegué de Caracas hace diez años.", opts: [
            o("Sí, es mi primera vez. ¿Y te gusta vivir aquí?", "goed", g("Ja, het is mijn eerste keer. En woon je hier graag?", "Yes, it's my first time. And do you like living here?", "Ja, es ist mein erstes Mal. Und lebst du gern hier?", "Oui, c'est ma première fois. Et tu aimes vivre ici ?"), ["Me encanta, aunque echo de menos a mi familia."]),
            o("Sí.", "matig", g("Ja.", "Yes.", "Ja.", "Oui."), ["Ah, vale. Bueno, pongo un poco de música. ¡Que te vaya bien!"]),
            o("Hace diez años fui una silla.", "fout", g("Tien jaar geleden was ik een stoel.", "Ten years ago I was a chair.", "Vor zehn Jahren war ich ein Stuhl.", "Il y a dix ans, j'étais une chaise."))
          ] },
          { p: "Mi madre y mi hermana siguen en Venezuela. Las veo una vez al año.", opts: [
            o("Debe de ser difícil. ¿Hablas mucho con ellas?", "goed", g("Dat moet moeilijk zijn. Praat je veel met ze?", "That must be hard. Do you talk to them a lot?", "Das muss schwer sein. Sprichst du viel mit ihnen?", "Ça doit être difficile. Tu leur parles souvent ?"), ["Todos los días, por videollamada. Mi madre siempre me pregunta si como bien."]),
            o("Ah, vale.", "matig", g("O, oké.", "Oh, OK.", "Ach so.", "Ah, d'accord."), ["Sí... bueno. Ya casi llegamos. ¡Que te vaya bien!"]),
            o("Mi hermana es de chocolate.", "fout", g("Mijn zus is van chocolade.", "My sister is made of chocolate.", "Meine Schwester ist aus Schokolade.", "Ma sœur est en chocolat."))
          ] },
          { p: "Ya llegamos. Son quince euros. Ha sido un placer hablar contigo.", opts: [
            o("Igualmente. Aquí tienes veinte, quédate con el cambio. ¡Saludos a tu madre!", "goed", g("Insgelijks. Hier is twintig, laat het wisselgeld maar zitten. De groeten aan je moeder!", "Likewise. Here's twenty, keep the change. Say hello to your mother!", "Gleichfalls. Hier sind zwanzig, der Rest ist für dich. Grüß deine Mutter!", "De même. Voilà vingt euros, garde la monnaie. Salue ta mère de ma part !"), ["¡Qué amable! Se los daré. Cuídate mucho y disfruta del viaje."]),
            o("Toma.", "matig", g("Hier.", "Here.", "Hier.", "Tiens."), ["Gracias. Aquí tienes el cambio. Que te vaya bien."]),
            o("Quince euros cantan bien.", "fout", g("Vijftien euro zingen goed.", "Fifteen euros sing well.", "Fünfzehn Euro singen gut.", "Quinze euros chantent bien."))
          ] }
        ]
      }
    },
    {
      id: "restaurant",
      naam: { nl: "Restaurant", en: "Restaurant", de: "Restaurant", fr: "Restaurant" },
      partner: { naam: "Valentina", geslacht: "v" },
      niveau: 1,
      versies: {
        1: [
          { p: "¡Hola, bienvenidos! ¿Mesa para cuántas personas?", opts: [
            o("Para dos personas, por favor.", "goed", g("Voor twee personen, alstublieft.", "For two people, please.", "Für zwei Personen, bitte.", "Pour deux personnes, s'il vous plaît."), ["Muy bien, por aquí, por favor."]),
            o("Dos.", "matig", g("Twee.", "Two.", "Zwei.", "Deux."), ["Vale... Siéntense donde quieran. Ahora les traigo la carta. ¡Que disfruten!"]),
            o("Tengo dos zapatos en la nevera.", "fout", g("Ik heb twee schoenen in de koelkast.", "I have two shoes in the fridge.", "Ich habe zwei Schuhe im Kühlschrank.", "J'ai deux chaussures dans le frigo."))
          ] },
          { p: "Aquí tienen la carta. ¿Qué van a tomar de beber?", opts: [
            o("Una botella de agua y dos copas de vino tinto, por favor.", "goed", g("Een fles water en twee glazen rode wijn, alstublieft.", "A bottle of water and two glasses of red wine, please.", "Eine Flasche Wasser und zwei Gläser Rotwein, bitte.", "Une bouteille d'eau et deux verres de vin rouge, s'il vous plaît."), ["¡Perfecto! Ahora mismo se lo traigo."]),
            o("Agua.", "matig", g("Water.", "Water.", "Wasser.", "De l'eau."), ["Vale. Ahora la traigo. ¡Que disfruten!"]),
            o("El vino tinto baila en la playa.", "fout", g("De rode wijn danst op het strand.", "The red wine dances on the beach.", "Der Rotwein tanzt am Strand.", "Le vin rouge danse sur la plage."))
          ] },
          { p: "¿Y para comer? Hoy el plato del día es paella.", opts: [
            o("Dos paellas, por favor. ¡Qué rico!", "goed", g("Twee paella's, alstublieft. Lekker!", "Two paellas, please. Delicious!", "Zwei Paellas, bitte. Lecker!", "Deux paellas, s'il vous plaît. Miam !"), ["¡Excelente elección! Enseguida sale. ¡Buen provecho!"]),
            o("No sé.", "matig", g("Weet ik niet.", "I don't know.", "Weiß ich nicht.", "Je ne sais pas."), ["Vale, miren la carta con calma. ¡Que disfruten!"]),
            o("La paella es mi profesora.", "fout", g("De paella is mijn lerares.", "The paella is my teacher.", "Die Paella ist meine Lehrerin.", "La paella est ma prof."))
          ] }
        ],
        2: [
          { p: "¡Hola de nuevo! Me acuerdo de ustedes. Vinieron la semana pasada, ¿verdad?", opts: [
            o("¡Sí! Nos gustó mucho. ¿Hay mesa para dos?", "goed", g("Ja! Het beviel ons heel goed. Is er een tafel voor twee?", "Yes! We really liked it. Is there a table for two?", "Ja! Es hat uns sehr gefallen. Gibt es einen Tisch für zwei?", "Oui ! On a beaucoup aimé. Il y a une table pour deux ?"), ["¡Claro que sí! Para ustedes, la mejor mesa."]),
            o("Sí.", "matig", g("Ja.", "Yes.", "Ja.", "Oui."), ["Ah, vale. Bueno, siéntense donde quieran. ¡Que disfruten!"]),
            o("Sí, la semana pasada fui un pez.", "fout", g("Ja, vorige week was ik een vis.", "Yes, last week I was a fish.", "Ja, letzte Woche war ich ein Fisch.", "Oui, la semaine dernière, j'étais un poisson."))
          ] },
          { p: "Hoy cocina mi padre. Hace un arroz negro buenísimo, con la receta de mi abuela.", opts: [
            o("¡Qué bien! Entonces queremos probar el arroz negro.", "goed", g("Wat leuk! Dan willen we de zwarte rijst proeven.", "Great! Then we want to try the black rice.", "Wie schön! Dann möchten wir den schwarzen Reis probieren.", "Super ! Alors on veut goûter le riz noir."), ["¡A mi padre le va a encantar oír eso!"]),
            o("Vale.", "matig", g("Oké.", "OK.", "Okay.", "D'accord."), ["Bueno... aquí tienen la carta. ¡Que disfruten!"]),
            o("Tu abuela es un autobús.", "fout", g("Je oma is een bus.", "Your grandmother is a bus.", "Deine Oma ist ein Bus.", "Ta grand-mère est un bus."))
          ] },
          { p: "¿Y de beber? Tenemos un vino blanco de la zona que va muy bien con el arroz.", opts: [
            o("Perfecto, una botella de ese vino blanco, por favor.", "goed", g("Prima, een fles van die witte wijn, alstublieft.", "Perfect, a bottle of that white wine, please.", "Perfekt, eine Flasche von dem Weißwein, bitte.", "Parfait, une bouteille de ce vin blanc, s'il vous plaît."), ["Muy buena elección."]),
            o("Agua.", "matig", g("Water.", "Water.", "Wasser.", "De l'eau."), ["Vale, ahora la traigo. ¡Que disfruten!"]),
            o("El vino blanco duerme en la cama.", "fout", g("De witte wijn slaapt in bed.", "The white wine sleeps in bed.", "Der Weißwein schläft im Bett.", "Le vin blanc dort dans le lit."))
          ] },
          { p: "Aquí tienen. ¿Es una ocasión especial?", opts: [
            o("Sí, celebramos nuestro aniversario.", "goed", g("Ja, we vieren onze trouwdag.", "Yes, we're celebrating our anniversary.", "Ja, wir feiern unseren Jahrestag.", "Oui, on fête notre anniversaire de couple."), ["¡Felicidades! Luego les traigo un postre de la casa. ¡Buen provecho!"]),
            o("No.", "matig", g("Nee.", "No.", "Nein.", "Non."), ["Ah, vale. Pues buen provecho."]),
            o("Sí, el aniversario tiene cuatro patas.", "fout", g("Ja, de trouwdag heeft vier poten.", "Yes, the anniversary has four legs.", "Ja, der Jahrestag hat vier Beine.", "Oui, l'anniversaire a quatre pattes."))
          ] }
        ]
      }
    },
    {
      id: "betalen",
      naam: { nl: "Betalen in een winkel", en: "Paying in a shop", de: "Bezahlen im Laden", fr: "Payer dans un magasin" },
      partner: { naam: "Andrés", geslacht: "m" },
      niveau: 1,
      versies: {
        1: [
          { p: "Hola, ¿ya lo tienes todo?", opts: [
            o("Sí, ya está todo. ¿Cuánto es?", "goed", g("Ja, ik heb alles. Hoeveel is het?", "Yes, that's everything. How much is it?", "Ja, das ist alles. Wie viel kostet es?", "Oui, c'est tout. Ça fait combien ?"), ["A ver... son dieciocho euros con cincuenta."]),
            o("Sí.", "matig", g("Ja.", "Yes.", "Ja.", "Oui."), ["Vale. Son dieciocho con cincuenta. Que te vaya bien."]),
            o("Sí, mi gato habla francés.", "fout", g("Ja, mijn kat spreekt Frans.", "Yes, my cat speaks French.", "Ja, meine Katze spricht Französisch.", "Oui, mon chat parle français."))
          ] },
          { p: "¿Vas a pagar con tarjeta o en efectivo?", opts: [
            o("Con tarjeta, por favor. ¿Puedo pagar con el móvil?", "goed", g("Met de kaart, alstublieft. Kan ik met mijn telefoon betalen?", "By card, please. Can I pay with my phone?", "Mit Karte, bitte. Kann ich mit dem Handy bezahlen?", "Par carte, s'il vous plaît. Je peux payer avec mon téléphone ?"), ["Sí, claro. Acércalo aquí, por favor."]),
            o("Tarjeta.", "matig", g("Kaart.", "Card.", "Karte.", "Carte."), ["Vale, ahí tienes el datáfono. Hasta luego."]),
            o("Pago con tres plátanos azules.", "fout", g("Ik betaal met drie blauwe bananen.", "I'm paying with three blue bananas.", "Ich zahle mit drei blauen Bananen.", "Je paie avec trois bananes bleues."))
          ] },
          { p: "Listo, ya está pagado. ¿Quieres el recibo?", opts: [
            o("Sí, por favor. Y una bolsa, si puede ser.", "goed", g("Ja, graag. En een tasje, als dat kan.", "Yes, please. And a bag, if possible.", "Ja, bitte. Und eine Tüte, wenn möglich.", "Oui, s'il te plaît. Et un sac, si possible."), ["Aquí tienes el recibo y la bolsa. ¡Que tengas buen día!"]),
            o("No.", "matig", g("Nee.", "No.", "Nein.", "Non."), ["Vale. Hasta luego."]),
            o("El recibo canta en la ducha.", "fout", g("Het bonnetje zingt onder de douche.", "The receipt sings in the shower.", "Der Kassenbon singt unter der Dusche.", "Le ticket chante sous la douche."))
          ] }
        ],
        2: [
          { p: "¡Hola! Otra vez por aquí. ¿Qué tal todo?", opts: [
            o("¡Hola! Muy bien, gracias. ¿Y tú? ¿Mucho trabajo hoy?", "goed", g("Hoi! Heel goed, dank je. En jij? Veel werk vandaag?", "Hi! Very well, thanks. And you? Lots of work today?", "Hallo! Sehr gut, danke. Und du? Viel Arbeit heute?", "Salut ! Très bien, merci. Et toi ? Beaucoup de travail aujourd'hui ?"), ["Uf, bastante. Los sábados viene todo el barrio."]),
            o("Bien.", "matig", g("Goed.", "Fine.", "Gut.", "Bien."), ["Me alegro. Bueno, son dieciocho con cincuenta. Que te vaya bien."]),
            o("Muy bien, la mesa está casada.", "fout", g("Heel goed, de tafel is getrouwd.", "Very well, the table is married.", "Sehr gut, der Tisch ist verheiratet.", "Très bien, la table est mariée."))
          ] },
          { p: "Son veintidós euros. Ah, ¿te llevas también el pan? Hoy está recién hecho.", opts: [
            o("Sí, me lo llevo. Huele muy bien.", "goed", g("Ja, dat neem ik mee. Het ruikt heerlijk.", "Yes, I'll take it. It smells very good.", "Ja, das nehme ich. Es riecht sehr gut.", "Oui, je le prends. Il sent très bon."), ["Lo hace mi mujer cada mañana. Entonces son veintitrés con veinte."]),
            o("No.", "matig", g("Nee.", "No.", "Nein.", "Non."), ["Vale. Son veintidós. Hasta luego."]),
            o("El pan está en mi zapato.", "fout", g("Het brood zit in mijn schoen.", "The bread is in my shoe.", "Das Brot ist in meinem Schuh.", "Le pain est dans ma chaussure."))
          ] },
          { p: "¿Pagas con tarjeta o en efectivo? Hoy el datáfono va un poco lento.", opts: [
            o("No pasa nada, pago en efectivo. Aquí tienes veinticinco.", "goed", g("Geeft niets, ik betaal contant. Hier is vijfentwintig.", "No problem, I'll pay cash. Here's twenty-five.", "Kein Problem, ich zahle bar. Hier sind fünfundzwanzig.", "Pas de souci, je paie en espèces. Voilà vingt-cinq euros."), ["Perfecto. Aquí tienes el cambio: un euro con ochenta."]),
            o("Tarjeta.", "matig", g("Kaart.", "Card.", "Karte.", "Carte."), ["Vale... a ver si funciona. Ya está. Hasta luego."]),
            o("Pago con mi abuelo.", "fout", g("Ik betaal met mijn opa.", "I'm paying with my grandfather.", "Ich zahle mit meinem Opa.", "Je paie avec mon grand-père."))
          ] },
          { p: "Oye, tú no eres de aquí, ¿verdad? Hablas muy bien español.", opts: [
            o("¡Gracias! Vengo de los Países Bajos. Todavía estoy aprendiendo.", "goed", g("Dank je! Ik kom uit Nederland. Ik ben nog aan het leren.", "Thanks! I'm from the Netherlands. I'm still learning.", "Danke! Ich komme aus den Niederlanden. Ich lerne noch.", "Merci ! Je viens des Pays-Bas. J'apprends encore."), ["¡Pues se nota que practicas! Nos vemos la semana que viene. ¡Cuídate!"]),
            o("No.", "matig", g("Nee.", "No.", "Nein.", "Non."), ["Ah, vale. Bueno, que tengas buen día."]),
            o("No, hablo con las nubes.", "fout", g("Nee, ik praat met de wolken.", "No, I talk to the clouds.", "Nein, ich rede mit den Wolken.", "Non, je parle avec les nuages."))
          ] }
        ]
      }
    },
    {
      id: "hotel",
      naam: { nl: "Hotel: inchecken", en: "Hotel: checking in", de: "Hotel: einchecken", fr: "Hôtel : l'arrivée" },
      partner: { naam: "Isabel", geslacht: "v" },
      u: true,   // formeel: de partner zegt usted
      niveau: 1,
      versies: {
        1: [
          { p: "Buenas noches. ¿En qué puedo ayudarle?", opts: [
            o("Buenas noches. Tengo una reserva a nombre de Anna Jansen.", "goed", g("Goedenavond. Ik heb een reservering op naam van Anna Jansen.", "Good evening. I have a reservation in the name of Anna Jansen.", "Guten Abend. Ich habe eine Reservierung auf den Namen Anna Jansen.", "Bonsoir. J'ai une réservation au nom d'Anna Jansen."), ["Un momento, por favor... Sí, aquí está."]),
            o("Reserva.", "matig", g("Reservering.", "Reservation.", "Reservierung.", "Réservation."), ["¿Reserva? Bueno... cuando tenga el nombre, me avisa. Que tenga buena noche."]),
            o("Buenas noches, mi coche es de queso.", "fout", g("Goedenavond, mijn auto is van kaas.", "Good evening, my car is made of cheese.", "Guten Abend, mein Auto ist aus Käse.", "Bonsoir, ma voiture est en fromage."))
          ] },
          { p: "Una habitación doble. ¿Me deja su pasaporte, por favor?", opts: [
            o("Claro, aquí tiene mi pasaporte.", "goed", g("Natuurlijk, hier is mijn paspoort.", "Of course, here is my passport.", "Natürlich, hier ist mein Pass.", "Bien sûr, voici mon passeport."), ["Gracias. Ya está."]),
            o("Toma.", "matig", g("Hier.", "Here.", "Hier.", "Tiens."), ["Gracias... Aquí tiene la llave. Que tenga buena noche."]),
            o("Mi pasaporte nada en el mar.", "fout", g("Mijn paspoort zwemt in de zee.", "My passport swims in the sea.", "Mein Pass schwimmt im Meer.", "Mon passeport nage dans la mer."))
          ] },
          { p: "Habitación 214. El desayuno es de siete a diez.", opts: [
            o("Perfecto, muchas gracias. ¿Hay wifi en la habitación?", "goed", g("Prima, hartelijk dank. Is er wifi op de kamer?", "Perfect, thank you very much. Is there wifi in the room?", "Perfekt, vielen Dank. Gibt es WLAN im Zimmer?", "Parfait, merci beaucoup. Il y a le wifi dans la chambre ?"), ["Sí, la contraseña está en la llave. ¡Que descanse y que tenga buena noche!"]),
            o("Vale.", "matig", g("Oké.", "OK.", "Okay.", "D'accord."), ["Bueno, que tenga buena noche."]),
            o("El desayuno es mi vecino.", "fout", g("Het ontbijt is mijn buurman.", "Breakfast is my neighbour.", "Das Frühstück ist mein Nachbar.", "Le petit-déjeuner est mon voisin."))
          ] }
        ],
        2: [
          { p: "Buenas noches. ¿En qué puedo ayudarle? Llega tarde, ¿ha tenido un viaje largo?", opts: [
            o("Sí, un poco largo, pero ya estoy aquí. Tengo una reserva a nombre de Anna Jansen.", "goed", g("Ja, nogal lang, maar ik ben er. Ik heb een reservering op naam van Anna Jansen.", "Yes, quite long, but I'm here now. I have a reservation in the name of Anna Jansen.", "Ja, etwas lang, aber jetzt bin ich da. Ich habe eine Reservierung auf den Namen Anna Jansen.", "Oui, un peu long, mais me voilà. J'ai une réservation au nom d'Anna Jansen."), ["Me alegro de que haya llegado bien. A ver... sí, aquí está."]),
            o("Sí.", "matig", g("Ja.", "Yes.", "Ja.", "Oui."), ["Ah, vale. Bueno, aquí tiene la llave. Que tenga buena noche."]),
            o("Sí, el viaje se comió la maleta.", "fout", g("Ja, de reis heeft de koffer opgegeten.", "Yes, the trip ate the suitcase.", "Ja, die Reise hat den Koffer gegessen.", "Oui, le voyage a mangé la valise."))
          ] },
          { p: "¿Me deja su pasaporte, por favor? Veo que es de los Países Bajos. Mi hija estudia en Ámsterdam.", opts: [
            o("¡Qué casualidad! Aquí tiene. ¿Y qué estudia su hija?", "goed", g("Wat toevallig! Alstublieft. En wat studeert uw dochter?", "What a coincidence! Here you are. And what does your daughter study?", "Was für ein Zufall! Bitte schön. Und was studiert Ihre Tochter?", "Quelle coïncidence ! Voilà. Et qu'est-ce que votre fille étudie ?"), ["Arquitectura. Está encantada, aunque dice que llueve mucho."]),
            o("Aquí tiene.", "matig", g("Alstublieft.", "Here you are.", "Bitte schön.", "Voilà."), ["Gracias. Aquí tiene la llave. Que tenga buena noche."]),
            o("Mi pasaporte estudia piano.", "fout", g("Mijn paspoort studeert piano.", "My passport studies piano.", "Mein Pass studiert Klavier.", "Mon passeport étudie le piano."))
          ] },
          { p: "Le he dado una habitación con vistas al mar. Es la más tranquila.", opts: [
            o("¡Muchísimas gracias! Es usted muy amable.", "goed", g("Heel erg bedankt! U bent heel vriendelijk.", "Thank you so much! You are very kind.", "Vielen herzlichen Dank! Sie sind sehr freundlich.", "Merci infiniment ! Vous êtes très gentille."), ["No hay de qué. El desayuno es de siete a diez, en la terraza."]),
            o("Vale.", "matig", g("Oké.", "OK.", "Okay.", "D'accord."), ["Bueno, aquí tiene la llave. Que tenga buena noche."]),
            o("El mar es mi sombrero.", "fout", g("De zee is mijn hoed.", "The sea is my hat.", "Das Meer ist mein Hut.", "La mer est mon chapeau."))
          ] },
          { p: "Si necesita algo, llame a recepción. Mañana estoy aquí otra vez.", opts: [
            o("Gracias, Isabel. Hasta mañana y buenas noches.", "goed", g("Dank u, Isabel. Tot morgen en welterusten.", "Thank you, Isabel. See you tomorrow and good night.", "Danke, Isabel. Bis morgen und gute Nacht.", "Merci, Isabel. À demain et bonne nuit."), ["Hasta mañana. ¡Que descanse y que tenga buena noche!"]),
            o("Vale.", "matig", g("Oké.", "OK.", "Okay.", "D'accord."), ["Que tenga buena noche."]),
            o("Mañana llamo a una vaca.", "fout", g("Morgen bel ik een koe.", "Tomorrow I'll call a cow.", "Morgen rufe ich eine Kuh an.", "Demain j'appelle une vache."))
          ] }
        ]
      }
    },
    {
      id: "dokter",
      naam: { nl: "Bij de dokter", en: "At the doctor's", de: "Beim Arzt", fr: "Chez le médecin" },
      partner: { naam: "Elena", geslacht: "v" },
      u: true,   // formeel: de partner zegt usted
      niveau: 1,
      versies: {
        1: [
          { p: "Buenos días. Siéntese, por favor. ¿Qué le pasa?", opts: [
            o("Me duele mucho la garganta desde hace tres días.", "goed", g("Ik heb sinds drie dagen erge keelpijn.", "My throat has been very sore for three days.", "Mein Hals tut seit drei Tagen sehr weh.", "J'ai très mal à la gorge depuis trois jours."), ["Vaya, lo siento. Vamos a ver."]),
            o("Mal.", "matig", g("Slecht.", "Bad.", "Schlecht.", "Mal."), ["Entiendo. Cuando quiera contarme más, aquí estoy. Cuídese."]),
            o("Me duele la bicicleta del vecino.", "fout", g("De fiets van de buurman doet pijn.", "The neighbour's bicycle hurts.", "Das Fahrrad des Nachbarn tut weh.", "Le vélo du voisin me fait mal."))
          ] },
          { p: "¿Tiene fiebre? ¿Toma algún medicamento?", opts: [
            o("Un poco de fiebre, sí. No tomo ningún medicamento.", "goed", g("Een beetje koorts, ja. Ik gebruik geen medicijnen.", "A little fever, yes. I don't take any medication.", "Ein bisschen Fieber, ja. Ich nehme keine Medikamente.", "Un peu de fièvre, oui. Je ne prends aucun médicament."), ["De acuerdo. Abra la boca, por favor... Sí, está un poco inflamada."]),
            o("No sé.", "matig", g("Weet ik niet.", "I don't know.", "Weiß ich nicht.", "Je ne sais pas."), ["Bueno... tómese la temperatura en casa y vuelva si empeora. Cuídese."]),
            o("Tomo un tren de chocolate.", "fout", g("Ik neem een trein van chocolade.", "I take a chocolate train.", "Ich nehme einen Zug aus Schokolade.", "Je prends un train en chocolat."))
          ] },
          { p: "Le receto un jarabe. Tómelo tres veces al día.", opts: [
            o("Tres veces al día. Muchas gracias, doctora.", "goed", g("Drie keer per dag. Hartelijk dank, dokter.", "Three times a day. Thank you very much, doctor.", "Dreimal am Tag. Vielen Dank, Frau Doktor.", "Trois fois par jour. Merci beaucoup, docteur."), ["De nada. Beba mucha agua y descanse. Que se mejore. ¡Cuídese!"]),
            o("Vale.", "matig", g("Oké.", "OK.", "Okay.", "D'accord."), ["Bueno, que se mejore. Cuídese."]),
            o("El jarabe es mi primo.", "fout", g("De siroop is mijn neef.", "The syrup is my cousin.", "Der Sirup ist mein Cousin.", "Le sirop est mon cousin."))
          ] }
        ],
        2: [
          { p: "Buenos días, otra vez por aquí. ¿Cómo está? ¿Le fue bien el jarabe?", opts: [
            o("Buenos días. La garganta está mejor, pero ahora tengo tos.", "goed", g("Goedemorgen. Mijn keel is beter, maar nu hoest ik.", "Good morning. My throat is better, but now I have a cough.", "Guten Morgen. Der Hals ist besser, aber jetzt habe ich Husten.", "Bonjour. La gorge va mieux, mais maintenant je tousse."), ["Me alegro de lo de la garganta. Vamos a ver esa tos."]),
            o("Más o menos.", "matig", g("Gaat wel.", "So-so.", "Geht so.", "Comme ci, comme ça."), ["Entiendo. Cuando quiera contarme más, aquí estoy. Cuídese."]),
            o("Buenos días, el jarabe vive en Roma.", "fout", g("Goedemorgen, de siroop woont in Rome.", "Good morning, the syrup lives in Rome.", "Guten Morgen, der Sirup wohnt in Rom.", "Bonjour, le sirop habite à Rome."))
          ] },
          { p: "¿La tos es seca o con flemas? ¿Le molesta por la noche?", opts: [
            o("Es seca, y por la noche no me deja dormir.", "goed", g("Het is een droge hoest, en 's nachts kan ik er niet van slapen.", "It's dry, and at night it keeps me awake.", "Er ist trocken, und nachts kann ich deswegen nicht schlafen.", "Elle est sèche, et la nuit elle m'empêche de dormir."), ["Vaya, eso cansa mucho. Respire hondo, por favor... Los pulmones están bien."]),
            o("Sí.", "matig", g("Ja.", "Yes.", "Ja.", "Oui."), ["Bueno... vuelva si empeora. Cuídese."]),
            o("Por la noche bailo con la tos.", "fout", g("'s Nachts dans ik met de hoest.", "At night I dance with the cough.", "Nachts tanze ich mit dem Husten.", "La nuit, je danse avec la toux."))
          ] },
          { p: "¿Está trabajando mucho estos días? A veces el cansancio también influye.", opts: [
            o("Sí, bastante. Acabo de empezar un trabajo nuevo y tengo mucho estrés.", "goed", g("Ja, behoorlijk. Ik ben net aan een nieuwe baan begonnen en ik heb veel stress.", "Yes, quite a lot. I've just started a new job and I'm very stressed.", "Ja, ziemlich. Ich habe gerade eine neue Stelle angefangen und habe viel Stress.", "Oui, pas mal. Je viens de commencer un nouveau travail et j'ai beaucoup de stress."), ["Es normal al principio. Intente descansar un poco más, de verdad."]),
            o("Un poco.", "matig", g("Een beetje.", "A little.", "Ein bisschen.", "Un peu."), ["Bueno, descanse. Cuídese."]),
            o("Trabajo en una nube de papel.", "fout", g("Ik werk in een wolk van papier.", "I work in a paper cloud.", "Ich arbeite in einer Wolke aus Papier.", "Je travaille dans un nuage de papier."))
          ] },
          { p: "Le doy un jarabe para la tos. Si en una semana no mejora, vuelva a verme.", opts: [
            o("Muchas gracias, doctora. Si no mejora, pido otra cita.", "goed", g("Hartelijk dank, dokter. Als het niet beter wordt, maak ik een nieuwe afspraak.", "Thank you very much, doctor. If it doesn't get better, I'll make another appointment.", "Vielen Dank, Frau Doktor. Wenn es nicht besser wird, mache ich einen neuen Termin.", "Merci beaucoup, docteur. Si ça ne va pas mieux, je reprends rendez-vous."), ["Perfecto. Que se mejore pronto. ¡Cuídese mucho!"]),
            o("Vale.", "matig", g("Oké.", "OK.", "Okay.", "D'accord."), ["Que se mejore. Cuídese."]),
            o("En una semana soy un león.", "fout", g("Over een week ben ik een leeuw.", "In a week I'm a lion.", "In einer Woche bin ich ein Löwe.", "Dans une semaine, je suis un lion."))
          ] }
        ]
      }
    },
    {
      id: "afspraak",
      naam: { nl: "Een afspraak maken", en: "Making an appointment", de: "Einen Termin machen", fr: "Prendre rendez-vous" },
      partner: { naam: "Sofía", geslacht: "v" },
      u: true,   // formeel: de partner zegt usted
      niveau: 1,
      versies: {
        1: [
          { p: "Clínica dental Sonrisa, buenos días. Le atiende Sofía.", opts: [
            o("Buenos días. Quisiera pedir una cita con el dentista, por favor.", "goed", g("Goedemorgen. Ik wil graag een afspraak maken met de tandarts.", "Good morning. I'd like to make an appointment with the dentist, please.", "Guten Morgen. Ich hätte gern einen Termin beim Zahnarzt, bitte.", "Bonjour. Je voudrais prendre rendez-vous chez le dentiste, s'il vous plaît."), ["Claro, un momento, que miro la agenda."]),
            o("Cita.", "matig", g("Afspraak.", "Appointment.", "Termin.", "Rendez-vous."), ["¿Una cita? Bueno... llame cuando quiera y lo miramos. Que tenga buen día."]),
            o("Buenos días, mi diente se llama Pedro.", "fout", g("Goedemorgen, mijn tand heet Pedro.", "Good morning, my tooth is called Pedro.", "Guten Morgen, mein Zahn heißt Pedro.", "Bonjour, ma dent s'appelle Pedro."))
          ] },
          { p: "¿Le va bien el jueves a las once?", opts: [
            o("El jueves no puedo. ¿Tiene algo el viernes por la mañana?", "goed", g("Donderdag kan ik niet. Hebt u iets op vrijdagochtend?", "I can't on Thursday. Do you have anything on Friday morning?", "Am Donnerstag kann ich nicht. Haben Sie etwas am Freitagvormittag?", "Jeudi, je ne peux pas. Vous avez quelque chose vendredi matin ?"), ["Sí, el viernes a las diez está libre."]),
            o("No.", "matig", g("Nee.", "No.", "Nein.", "Non."), ["Vale... pues llame otro día y lo miramos. Que tenga buen día."]),
            o("El jueves es verde y nada.", "fout", g("Donderdag is groen en zwemt.", "Thursday is green and swims.", "Donnerstag ist grün und schwimmt.", "Jeudi est vert et il nage."))
          ] },
          { p: "El viernes a las diez. ¿Su nombre, por favor?", opts: [
            o("Anna Jansen. Muchas gracias.", "goed", g("Anna Jansen. Hartelijk dank.", "Anna Jansen. Thank you very much.", "Anna Jansen. Vielen Dank.", "Anna Jansen. Merci beaucoup."), ["Apuntado. Hasta el viernes, que tenga buen día."]),
            o("Anna.", "matig", g("Anna.", "Anna.", "Anna.", "Anna."), ["Vale, Anna. Hasta el viernes."]),
            o("Mi nombre es una cuchara.", "fout", g("Mijn naam is een lepel.", "My name is a spoon.", "Mein Name ist ein Löffel.", "Mon nom est une cuillère."))
          ] }
        ],
        2: [
          { p: "Clínica dental Sonrisa, buenos días. Le atiende Sofía. ¡Ah, es usted, Anna! ¿Qué tal está?", opts: [
            o("¡Hola, Sofía! Muy bien, gracias. Quisiera una cita para la revisión.", "goed", g("Hallo, Sofía! Heel goed, dank u. Ik wil graag een afspraak voor de controle.", "Hello, Sofía! Very well, thank you. I'd like an appointment for my check-up.", "Hallo, Sofía! Sehr gut, danke. Ich hätte gern einen Termin für die Kontrolle.", "Bonjour, Sofía ! Très bien, merci. Je voudrais un rendez-vous pour le contrôle."), ["Claro, ya le toca la revisión de cada seis meses. Miro la agenda."]),
            o("Bien. Cita.", "matig", g("Goed. Afspraak.", "Fine. Appointment.", "Gut. Termin.", "Bien. Rendez-vous."), ["Vale... pues llame cuando quiera y lo miramos. Que tenga buen día."]),
            o("¡Hola! Mi revisión está en el frigorífico.", "fout", g("Hallo! Mijn controle staat in de koelkast.", "Hello! My check-up is in the fridge.", "Hallo! Meine Kontrolle ist im Kühlschrank.", "Bonjour ! Mon contrôle est dans le frigo."))
          ] },
          { p: "El doctor Gómez tiene hueco el jueves a las once. ¿Le va bien?", opts: [
            o("El jueves trabajo. ¿Tiene algo el viernes por la tarde?", "goed", g("Donderdag werk ik. Hebt u iets op vrijdagmiddag?", "I work on Thursday. Do you have anything on Friday afternoon?", "Am Donnerstag arbeite ich. Haben Sie etwas am Freitagnachmittag?", "Jeudi, je travaille. Vous avez quelque chose vendredi après-midi ?"), ["A ver... el viernes a las cinco y media, ¿qué le parece?"]),
            o("No.", "matig", g("Nee.", "No.", "Nein.", "Non."), ["Vale... pues llame otro día y lo miramos. Que tenga buen día."]),
            o("El doctor Gómez es mi bicicleta.", "fout", g("Dokter Gómez is mijn fiets.", "Doctor Gómez is my bicycle.", "Doktor Gómez ist mein Fahrrad.", "Le docteur Gómez est mon vélo."))
          ] },
          { p: "Muy bien. Por cierto, la última vez me contó que se iba de vacaciones. ¿Qué tal fue?", opts: [
            o("¡Muy bien, gracias! Fuimos a la costa y descansamos mucho.", "goed", g("Heel goed, dank u! We zijn naar de kust geweest en hebben goed uitgerust.", "Very good, thanks! We went to the coast and rested a lot.", "Sehr gut, danke! Wir waren an der Küste und haben uns gut erholt.", "Très bien, merci ! On est allés sur la côte et on s'est bien reposés."), ["¡Qué envidia! Me alegro mucho."]),
            o("Bien.", "matig", g("Goed.", "Fine.", "Gut.", "Bien."), ["Me alegro. Bueno, le apunto. Que tenga buen día."]),
            o("Las vacaciones son de cartón.", "fout", g("De vakantie is van karton.", "The holidays are made of cardboard.", "Der Urlaub ist aus Pappe.", "Les vacances sont en carton."))
          ] },
          { p: "Entonces, el viernes a las cinco y media. Le mando un mensaje el día antes para recordárselo.", opts: [
            o("Perfecto, muchas gracias, Sofía. Hasta el viernes.", "goed", g("Prima, hartelijk dank, Sofía. Tot vrijdag.", "Perfect, thank you very much, Sofía. See you on Friday.", "Perfekt, vielen Dank, Sofía. Bis Freitag.", "Parfait, merci beaucoup, Sofía. À vendredi."), ["¡Hasta el viernes! Que tenga buen día."]),
            o("Vale.", "matig", g("Oké.", "OK.", "Okay.", "D'accord."), ["Hasta el viernes."]),
            o("El mensaje es una tortuga.", "fout", g("Het bericht is een schildpad.", "The message is a tortoise.", "Die Nachricht ist eine Schildkröte.", "Le message est une tortue."))
          ] }
        ]
      }
    },
    {
      id: "openingstijden",
      naam: { nl: "Openingstijden vragen", en: "Asking about opening hours", de: "Nach Öffnungszeiten fragen", fr: "Demander les horaires" },
      partner: { naam: "Pablo", geslacht: "m" },
      u: true,   // formeel: de partner zegt usted
      niveau: 1,
      versies: {
        1: [
          { p: "Buenas tardes. Museo de la Ciudad, ¿dígame?", opts: [
            o("Buenas tardes. ¿A qué hora abren mañana?", "goed", g("Goedemiddag. Hoe laat gaat u morgen open?", "Good afternoon. What time do you open tomorrow?", "Guten Tag. Wann öffnen Sie morgen?", "Bonjour. À quelle heure ouvrez-vous demain ?"), ["Mañana abrimos a las diez."]),
            o("¿Horario?", "matig", g("Openingstijden?", "Opening hours?", "Öffnungszeiten?", "Horaires ?"), ["El horario está en la puerta del museo. Que tenga buena tarde."]),
            o("Buenas tardes, mi museo come arroz.", "fout", g("Goedemiddag, mijn museum eet rijst.", "Good afternoon, my museum eats rice.", "Guten Tag, mein Museum isst Reis.", "Bonjour, mon musée mange du riz."))
          ] },
          { p: "¿Quiere saber algo más?", opts: [
            o("Sí, ¿y a qué hora cierran?", "goed", g("Ja, en hoe laat gaat u dicht?", "Yes, and what time do you close?", "Ja, und wann schließen Sie?", "Oui, et à quelle heure fermez-vous ?"), ["Cerramos a las ocho de la tarde. Los lunes está cerrado."]),
            o("No.", "matig", g("Nee.", "No.", "Nein.", "Non."), ["Vale. Que tenga buena tarde."]),
            o("Quiero saber el color del martes.", "fout", g("Ik wil de kleur van dinsdag weten.", "I want to know the colour of Tuesday.", "Ich möchte die Farbe von Dienstag wissen.", "Je veux savoir la couleur du mardi."))
          ] },
          { p: "Los domingos la entrada es gratis desde las cinco.", opts: [
            o("¡Qué bien! Entonces vengo el domingo por la tarde. Gracias.", "goed", g("Wat fijn! Dan kom ik zondagmiddag. Dank u.", "Great! Then I'll come on Sunday afternoon. Thank you.", "Wie schön! Dann komme ich am Sonntagnachmittag. Danke.", "Super ! Alors je viens dimanche après-midi. Merci."), ["Perfecto, le esperamos. ¡Que tenga buena tarde!"]),
            o("Ah.", "matig", g("O.", "Oh.", "Ach.", "Ah."), ["Bueno, que tenga buena tarde."]),
            o("El domingo tengo tres narices.", "fout", g("Op zondag heb ik drie neuzen.", "On Sunday I have three noses.", "Am Sonntag habe ich drei Nasen.", "Le dimanche, j'ai trois nez."))
          ] }
        ],
        2: [
          { p: "Buenas tardes, Museo de la Ciudad. Soy Pablo, ¿en qué le puedo ayudar?", opts: [
            o("Buenas tardes, Pablo. ¿Están abiertos mañana por la mañana?", "goed", g("Goedemiddag, Pablo. Bent u morgenochtend open?", "Good afternoon, Pablo. Are you open tomorrow morning?", "Guten Tag, Pablo. Haben Sie morgen Vormittag geöffnet?", "Bonjour, Pablo. Vous êtes ouverts demain matin ?"), ["Sí, mañana abrimos a las diez."]),
            o("¿Horario?", "matig", g("Openingstijden?", "Opening hours?", "Öffnungszeiten?", "Horaires ?"), ["El horario está en la puerta del museo. Que tenga buena tarde."]),
            o("Buenas tardes, mañana es una cuchara.", "fout", g("Goedemiddag, morgen is een lepel.", "Good afternoon, tomorrow is a spoon.", "Guten Tag, morgen ist ein Löffel.", "Bonjour, demain est une cuillère."))
          ] },
          { p: "¿Viene con niños o con un grupo? Lo digo por la entrada.", opts: [
            o("Vengo con mi madre. Tiene setenta años. ¿Hay descuento?", "goed", g("Ik kom met mijn moeder. Ze is zeventig. Is er korting?", "I'm coming with my mother. She's seventy. Is there a discount?", "Ich komme mit meiner Mutter. Sie ist siebzig. Gibt es Ermäßigung?", "Je viens avec ma mère. Elle a soixante-dix ans. Il y a une réduction ?"), ["Sí, los mayores de sesenta y cinco pagan la mitad."]),
            o("No.", "matig", g("Nee.", "No.", "Nein.", "Non."), ["Vale. Pues que tenga buena tarde."]),
            o("Vengo con un grupo de nubes.", "fout", g("Ik kom met een groep wolken.", "I'm coming with a group of clouds.", "Ich komme mit einer Gruppe Wolken.", "Je viens avec un groupe de nuages."))
          ] },
          { p: "¿A su madre le gusta la pintura? Ahora tenemos una exposición de Sorolla.", opts: [
            o("¡Le encanta Sorolla! Le va a hacer mucha ilusión.", "goed", g("Ze is dol op Sorolla! Daar zal ze heel blij mee zijn.", "She loves Sorolla! She'll be really excited.", "Sie liebt Sorolla! Darüber wird sie sich sehr freuen.", "Elle adore Sorolla ! Ça va lui faire très plaisir."), ["¡Qué bien! Entonces vengan pronto: a primera hora hay menos gente."]),
            o("No sé.", "matig", g("Weet ik niet.", "I don't know.", "Weiß ich nicht.", "Je ne sais pas."), ["Bueno, ya verán. Que tenga buena tarde."]),
            o("Mi madre pinta con un plátano.", "fout", g("Mijn moeder schildert met een banaan.", "My mother paints with a banana.", "Meine Mutter malt mit einer Banane.", "Ma mère peint avec une banane."))
          ] },
          { p: "Cerramos a las ocho, pero la exposición cierra media hora antes. ¿Necesita algo más?", opts: [
            o("No, eso es todo. Muchas gracias, Pablo. Ha sido muy amable.", "goed", g("Nee, dat was alles. Hartelijk dank, Pablo. U was heel vriendelijk.", "No, that's all. Thank you very much, Pablo. You've been very kind.", "Nein, das ist alles. Vielen Dank, Pablo. Sie waren sehr freundlich.", "Non, c'est tout. Merci beaucoup, Pablo. Vous avez été très aimable."), ["Un placer. Que disfruten mucho de la visita. ¡Que tenga buena tarde!"]),
            o("No.", "matig", g("Nee.", "No.", "Nein.", "Non."), ["Vale. Que tenga buena tarde."]),
            o("Necesito un perro en el techo.", "fout", g("Ik heb een hond op het plafond nodig.", "I need a dog on the ceiling.", "Ich brauche einen Hund an der Decke.", "J'ai besoin d'un chien au plafond."))
          ] }
        ]
      }
    },
    {
      id: "wonen",
      naam: { nl: "Een kamer huren", en: "Renting a room", de: "Ein Zimmer mieten", fr: "Louer une chambre" },
      partner: { naam: "Martina", geslacht: "v" },
      niveau: 1,
      versies: {
        1: [
          { p: "¡Hola! Vienes por la habitación, ¿verdad? Pasa, pasa.", opts: [
            o("Sí, hola. Gracias. ¿Puedo ver la habitación?", "goed", g("Ja, hoi. Dank je. Mag ik de kamer zien?", "Yes, hi. Thanks. Can I see the room?", "Ja, hallo. Danke. Kann ich das Zimmer sehen?", "Oui, salut. Merci. Je peux voir la chambre ?"), ["Claro, es esta de aquí. Tiene mucha luz."]),
            o("Sí.", "matig", g("Ja.", "Yes.", "Ja.", "Oui."), ["Vale... bueno, si te interesa, me escribes. ¡Que te vaya bien!"]),
            o("Sí, la habitación es mi tío.", "fout", g("Ja, de kamer is mijn oom.", "Yes, the room is my uncle.", "Ja, das Zimmer ist mein Onkel.", "Oui, la chambre est mon oncle."))
          ] },
          { p: "Son cuatrocientos euros al mes, con agua y luz incluidas.", opts: [
            o("Está bien. ¿Y internet también está incluido?", "goed", g("Dat is goed. En is internet ook inbegrepen?", "That's fine. And is internet included too?", "Das ist in Ordnung. Und ist Internet auch inklusive?", "Ça va. Et internet est compris aussi ?"), ["Sí, el wifi también está incluido."]),
            o("Caro.", "matig", g("Duur.", "Expensive.", "Teuer.", "Cher."), ["Bueno, es el precio. Piénsalo y me dices. ¡Que te vaya bien!"]),
            o("Cuatrocientos euros bailan tango.", "fout", g("Vierhonderd euro dansen tango.", "Four hundred euros dance the tango.", "Vierhundert Euro tanzen Tango.", "Quatre cents euros dansent le tango."))
          ] },
          { p: "¿Cuándo te gustaría entrar a vivir?", opts: [
            o("El uno de marzo, si te va bien.", "goed", g("Op één maart, als dat jou uitkomt.", "On the first of March, if that suits you.", "Am ersten März, wenn es dir passt.", "Le premier mars, si ça te va."), ["¡Perfecto! El uno de marzo te espero con las llaves. ¡Hasta pronto!"]),
            o("No sé.", "matig", g("Weet ik niet.", "I don't know.", "Weiß ich nicht.", "Je ne sais pas."), ["Vale, ya me dirás. ¡Que te vaya bien!"]),
            o("Me gustaría vivir en una cuchara.", "fout", g("Ik zou graag in een lepel willen wonen.", "I'd like to live in a spoon.", "Ich würde gern in einem Löffel wohnen.", "J'aimerais vivre dans une cuillère."))
          ] }
        ],
        2: [
          { p: "¡Hola! Tú me escribiste por la habitación, ¿no? Pasa. Yo soy Martina.", opts: [
            o("¡Hola, Martina! Sí, soy yo. Mucho gusto.", "goed", g("Hoi, Martina! Ja, dat ben ik. Aangenaam.", "Hi, Martina! Yes, that's me. Nice to meet you.", "Hallo, Martina! Ja, das bin ich. Freut mich.", "Salut, Martina ! Oui, c'est moi. Ça me fait plaisir."), ["Igualmente. Ven, te enseño el piso."]),
            o("Sí.", "matig", g("Ja.", "Yes.", "Ja.", "Oui."), ["Vale... bueno, si te interesa, me escribes. ¡Que te vaya bien!"]),
            o("Sí, yo soy la puerta.", "fout", g("Ja, ik ben de deur.", "Yes, I am the door.", "Ja, ich bin die Tür.", "Oui, je suis la porte."))
          ] },
          { p: "Vivo aquí con mi gata, Luna. ¿Te gustan los animales?", opts: [
            o("Sí, me encantan los gatos. En casa también teníamos uno.", "goed", g("Ja, ik ben dol op katten. Thuis hadden we er ook een.", "Yes, I love cats. We had one at home too.", "Ja, ich liebe Katzen. Zu Hause hatten wir auch eine.", "Oui, j'adore les chats. À la maison, on en avait un aussi."), ["¡Qué bien! Luna es muy tranquila, ya verás."]),
            o("Más o menos.", "matig", g("Gaat wel.", "So-so.", "Geht so.", "Moyennement."), ["Ah, vale... Bueno, piénsalo y me dices. ¡Que te vaya bien!"]),
            o("Luna es mi bicicleta favorita.", "fout", g("Luna is mijn favoriete fiets.", "Luna is my favourite bicycle.", "Luna ist mein Lieblingsfahrrad.", "Luna est mon vélo préféré."))
          ] },
          { p: "¿Y a qué te dedicas? Yo soy enfermera y a veces trabajo de noche.", opts: [
            o("Trabajo en un hotel, sobre todo por las mañanas. Así no nos molestamos.", "goed", g("Ik werk in een hotel, vooral 's ochtends. Zo zitten we elkaar niet in de weg.", "I work in a hotel, mostly in the mornings. That way we won't disturb each other.", "Ich arbeite in einem Hotel, vor allem morgens. So stören wir uns nicht.", "Je travaille dans un hôtel, surtout le matin. Comme ça, on ne se dérange pas."), ["¡Perfecto, entonces nos vamos a entender muy bien!"]),
            o("Trabajo.", "matig", g("Ik werk.", "I work.", "Ich arbeite.", "Je travaille."), ["Ah, vale. Bueno, piénsalo y me escribes. ¡Que te vaya bien!"]),
            o("Me dedico a la luna los martes.", "fout", g("Op dinsdag houd ik me bezig met de maan.", "On Tuesdays I work on the moon.", "Dienstags beschäftige ich mich mit dem Mond.", "Le mardi, je m'occupe de la lune."))
          ] },
          { p: "Son cuatrocientos euros al mes, todo incluido. ¿Qué te parece?", opts: [
            o("Me parece muy bien. Me gusta mucho el piso. ¿Puedo entrar el uno de marzo?", "goed", g("Dat lijkt me prima. Ik vind het appartement heel mooi. Kan ik op één maart erin?", "That sounds very good. I really like the flat. Can I move in on the first of March?", "Das finde ich gut. Die Wohnung gefällt mir sehr. Kann ich am ersten März einziehen?", "Ça me va très bien. J'aime beaucoup l'appartement. Je peux emménager le premier mars ?"), ["¡Claro! Te espero el uno de marzo con las llaves. Hasta pronto, ¡cuídate!"]),
            o("Lo pienso.", "matig", g("Ik denk erover na.", "I'll think about it.", "Ich überlege es mir.", "Je vais réfléchir."), ["Claro, sin prisa. Ya me dirás. ¡Que te vaya bien!"]),
            o("Me parece una sopa de zapatos.", "fout", g("Het lijkt me een soep van schoenen.", "It seems like a shoe soup to me.", "Das kommt mir vor wie eine Schuhsuppe.", "Ça me semble une soupe de chaussures."))
          ] }
        ]
      }
    },
    {
      id: "uitnodiging",
      naam: { nl: "Een uitnodiging", en: "An invitation", de: "Eine Einladung", fr: "Une invitation" },
      partner: { naam: "Camila", geslacht: "v" },
      niveau: 1,
      versies: {
        1: [
          { p: "¡Hola! El sábado hago una cena en casa. ¿Vienes?", opts: [
            o("¡Qué bien! Sí, me encantaría. ¿A qué hora?", "goed", g("Wat leuk! Ja, heel graag. Hoe laat?", "How nice! Yes, I'd love to. What time?", "Wie schön! Ja, sehr gern. Um wie viel Uhr?", "Super ! Oui, avec plaisir. À quelle heure ?"), ["¡Genial! A las nueve."]),
            o("Quizás.", "matig", g("Misschien.", "Maybe.", "Vielleicht.", "Peut-être."), ["Vale, ya me dirás. ¡Nos vemos!"]),
            o("El sábado es mi gato.", "fout", g("Zaterdag is mijn kat.", "Saturday is my cat.", "Samstag ist meine Katze.", "Samedi est mon chat."))
          ] },
          { p: "¿Puedes traer algo? Una bebida o un postre.", opts: [
            o("Claro, llevo un postre. ¿Te gusta el chocolate?", "goed", g("Natuurlijk, ik neem een toetje mee. Hou je van chocolade?", "Of course, I'll bring a dessert. Do you like chocolate?", "Klar, ich bringe einen Nachtisch mit. Magst du Schokolade?", "Bien sûr, j'apporte un dessert. Tu aimes le chocolat ?"), ["¡Me encanta el chocolate!"]),
            o("Vale.", "matig", g("Oké.", "OK.", "Okay.", "D'accord."), ["Bueno, ya veremos. ¡Nos vemos!"]),
            o("Traigo una nube en el bolsillo.", "fout", g("Ik neem een wolk in mijn zak mee.", "I'm bringing a cloud in my pocket.", "Ich bringe eine Wolke in der Tasche mit.", "J'apporte un nuage dans ma poche."))
          ] },
          { p: "Vivo en la calle Luna, número doce, tercer piso.", opts: [
            o("Calle Luna, doce, tercero. ¡Allí estaré! Gracias por invitarme.", "goed", g("Calle Luna, twaalf, derde verdieping. Ik kom! Bedankt voor de uitnodiging.", "Calle Luna, twelve, third floor. I'll be there! Thanks for inviting me.", "Calle Luna, zwölf, dritter Stock. Ich komme! Danke für die Einladung.", "Calle Luna, douze, troisième étage. J'y serai ! Merci de m'inviter."), ["¡A ti! Hasta el sábado. ¡Cuídate!"]),
            o("Ok.", "matig", g("Oké.", "OK.", "Okay.", "OK."), ["Vale. Hasta el sábado."]),
            o("El tercer piso canta flamenco.", "fout", g("De derde verdieping zingt flamenco.", "The third floor sings flamenco.", "Der dritte Stock singt Flamenco.", "Le troisième étage chante du flamenco."))
          ] }
        ],
        2: [
          { p: "¡Hola! Te quería preguntar una cosa. El sábado es mi cumpleaños y hago una cena en casa. ¿Vienes?", opts: [
            o("¡Felicidades por adelantado! Claro que voy. ¿A qué hora?", "goed", g("Alvast gefeliciteerd! Natuurlijk kom ik. Hoe laat?", "Happy birthday in advance! Of course I'll come. What time?", "Alles Gute im Voraus! Klar komme ich. Um wie viel Uhr?", "Joyeux anniversaire en avance ! Bien sûr que je viens. À quelle heure ?"), ["¡Gracias! A las nueve."]),
            o("Quizás.", "matig", g("Misschien.", "Maybe.", "Vielleicht.", "Peut-être."), ["Vale, ya me dirás. ¡Nos vemos!"]),
            o("Mi cumpleaños es de madera.", "fout", g("Mijn verjaardag is van hout.", "My birthday is made of wood.", "Mein Geburtstag ist aus Holz.", "Mon anniversaire est en bois."))
          ] },
          { p: "Va a venir mi familia también. Mi madre tiene muchas ganas de conocerte, le he hablado mucho de ti.", opts: [
            o("¡Qué ilusión! Yo también tengo ganas de conocerla.", "goed", g("Wat leuk! Ik wil haar ook graag leren kennen.", "How lovely! I'm looking forward to meeting her too.", "Wie schön! Ich freue mich auch, sie kennenzulernen.", "Quelle joie ! J'ai hâte de la rencontrer aussi."), ["Te va a encantar, es muy simpática."]),
            o("Ah, vale.", "matig", g("O, oké.", "Oh, OK.", "Ach so.", "Ah, d'accord."), ["Bueno... ya me dirás si vienes. ¡Nos vemos!"]),
            o("Tu madre es un helado.", "fout", g("Je moeder is een ijsje.", "Your mother is an ice cream.", "Deine Mutter ist ein Eis.", "Ta mère est une glace."))
          ] },
          { p: "¿Hay algo que no comas? Mi madre va a hacer tamales.", opts: [
            o("Como de todo. ¡Nunca he probado los tamales!", "goed", g("Ik eet alles. Ik heb nog nooit tamales geproefd!", "I eat everything. I've never tried tamales!", "Ich esse alles. Ich habe noch nie Tamales probiert!", "Je mange de tout. Je n'ai jamais goûté de tamales !"), ["¡Pues ya verás! Los de mi madre son los mejores de México."]),
            o("No sé.", "matig", g("Weet ik niet.", "I don't know.", "Weiß ich nicht.", "Je ne sais pas."), ["Bueno, ya me dirás. ¡Nos vemos!"]),
            o("No como sillas los lunes.", "fout", g("Op maandag eet ik geen stoelen.", "I don't eat chairs on Mondays.", "Montags esse ich keine Stühle.", "Je ne mange pas de chaises le lundi."))
          ] },
          { p: "Vivo en la calle Luna, número doce. Si te pierdes, me llamas.", opts: [
            o("Perfecto. ¿Llevo algo? ¿Un postre o unas flores para tu madre?", "goed", g("Prima. Zal ik iets meenemen? Een toetje of bloemen voor je moeder?", "Perfect. Shall I bring something? A dessert or some flowers for your mother?", "Perfekt. Soll ich etwas mitbringen? Einen Nachtisch oder Blumen für deine Mutter?", "Parfait. J'apporte quelque chose ? Un dessert ou des fleurs pour ta mère ?"), ["¡Qué detalle! Unas flores le van a encantar. Hasta el sábado, ¡cuídate!"]),
            o("Ok.", "matig", g("Oké.", "OK.", "Okay.", "OK."), ["Vale. Hasta el sábado."]),
            o("Me pierdo en la sopa.", "fout", g("Ik verdwaal in de soep.", "I get lost in the soup.", "Ich verlaufe mich in der Suppe.", "Je me perds dans la soupe."))
          ] }
        ]
      }
    },
    {
      id: "toerist",
      naam: { nl: "Als toerist", en: "As a tourist", de: "Als Tourist", fr: "En touriste" },
      partner: { naam: "Tomás", geslacht: "m" },
      niveau: 1,
      versies: {
        1: [
          { p: "¡Hola! ¿Me puedes hacer una foto, por favor?", opts: [
            o("¡Claro! ¿Con la catedral detrás?", "goed", g("Natuurlijk! Met de kathedraal erachter?", "Sure! With the cathedral behind you?", "Klar! Mit der Kathedrale im Hintergrund?", "Bien sûr ! Avec la cathédrale derrière ?"), ["¡Sí, perfecto! Gracias."]),
            o("Vale.", "matig", g("Oké.", "OK.", "Okay.", "D'accord."), ["Gracias... Bueno, ¡que disfrutes del viaje!"]),
            o("Mi foto come pescado.", "fout", g("Mijn foto eet vis.", "My photo eats fish.", "Mein Foto isst Fisch.", "Ma photo mange du poisson."))
          ] },
          { p: "¿Eres turista también? ¿De dónde eres?", opts: [
            o("Sí, estoy de vacaciones. Soy de los Países Bajos. ¿Y tú?", "goed", g("Ja, ik ben op vakantie. Ik kom uit Nederland. En jij?", "Yes, I'm on holiday. I'm from the Netherlands. And you?", "Ja, ich bin im Urlaub. Ich komme aus den Niederlanden. Und du?", "Oui, je suis en vacances. Je viens des Pays-Bas. Et toi ?"), ["Yo soy de Argentina, de Córdoba."]),
            o("Sí.", "matig", g("Ja.", "Yes.", "Ja.", "Oui."), ["Ah, vale. Bueno, ¡que disfrutes del viaje!"]),
            o("Soy de la mesa amarilla.", "fout", g("Ik kom van de gele tafel.", "I'm from the yellow table.", "Ich komme vom gelben Tisch.", "Je viens de la table jaune."))
          ] },
          { p: "¿Qué has visto hasta ahora? ¿Algo que me recomiendes?", opts: [
            o("El mercado central es precioso. Te lo recomiendo.", "goed", g("De centrale markt is prachtig. Echt een aanrader.", "The central market is beautiful. I recommend it.", "Der Zentralmarkt ist wunderschön. Ich kann ihn empfehlen.", "Le marché central est magnifique. Je te le conseille."), ["¡Gracias, voy mañana! ¡Que disfrutes del viaje, chao!"]),
            o("Nada.", "matig", g("Niets.", "Nothing.", "Nichts.", "Rien."), ["Vale. Bueno, ¡que disfrutes del viaje!"]),
            o("He visto un perro que habla inglés.", "fout", g("Ik heb een hond gezien die Engels spreekt.", "I saw a dog that speaks English.", "Ich habe einen Hund gesehen, der Englisch spricht.", "J'ai vu un chien qui parle anglais."))
          ] }
        ],
        2: [
          { p: "¡Hola! Perdona, ¿me puedes hacer una foto? Es para mi abuela, siempre quiso venir aquí.", opts: [
            o("¡Claro que sí! Qué bonito. ¿Con la catedral detrás?", "goed", g("Natuurlijk! Wat mooi. Met de kathedraal erachter?", "Of course! How lovely. With the cathedral behind you?", "Na klar! Wie schön. Mit der Kathedrale im Hintergrund?", "Bien sûr ! C'est touchant. Avec la cathédrale derrière ?"), ["¡Sí, perfecto! Muchas gracias."]),
            o("Vale.", "matig", g("Oké.", "OK.", "Okay.", "D'accord."), ["Gracias... Bueno, ¡que disfrutes del viaje!"]),
            o("Tu abuela es un reloj.", "fout", g("Je oma is een klok.", "Your grandmother is a clock.", "Deine Oma ist eine Uhr.", "Ta grand-mère est une horloge."))
          ] },
          { p: "Mi abuela nació en este pueblo, pero se fue a Argentina de joven. Yo vengo a conocer sus calles.", opts: [
            o("¡Qué historia tan bonita! ¿Ya encontraste su casa?", "goed", g("Wat een mooi verhaal! Heb je haar huis al gevonden?", "What a beautiful story! Have you found her house yet?", "Was für eine schöne Geschichte! Hast du ihr Haus schon gefunden?", "Quelle belle histoire ! Tu as déjà trouvé sa maison ?"), ["¡Sí, esta mañana! Todavía está la puerta azul de la que me hablaba."]),
            o("Qué bien.", "matig", g("Leuk.", "Nice.", "Schön.", "C'est bien."), ["Sí... Bueno, ¡que disfrutes del viaje!"]),
            o("Su calle es un pastel de lluvia.", "fout", g("Haar straat is een taart van regen.", "Her street is a rain cake.", "Ihre Straße ist ein Regenkuchen.", "Sa rue est un gâteau de pluie."))
          ] },
          { p: "Me emocioné mucho. ¿Y tú viajas con alguien?", opts: [
            o("Viajo con una amiga. Ahora está en el museo.", "goed", g("Ik reis met een vriendin. Ze is nu in het museum.", "I'm travelling with a friend. She's at the museum now.", "Ich reise mit einer Freundin. Sie ist gerade im Museum.", "Je voyage avec une amie. Elle est au musée maintenant."), ["¡Qué bien! Viajar con amigos es lo mejor."]),
            o("Sí.", "matig", g("Ja.", "Yes.", "Ja.", "Oui."), ["Ah, vale. Bueno, ¡que disfrutes del viaje!"]),
            o("Viajo dentro de una manzana.", "fout", g("Ik reis in een appel.", "I travel inside an apple.", "Ich reise in einem Apfel.", "Je voyage dans une pomme."))
          ] },
          { p: "Oye, esta noche hay música en la plaza. Si quieren, nos vemos allí.", opts: [
            o("¡Nos encantaría! ¿A qué hora empieza?", "goed", g("Heel graag! Hoe laat begint het?", "We'd love to! What time does it start?", "Sehr gern! Um wie viel Uhr fängt es an?", "Avec plaisir ! Ça commence à quelle heure ?"), ["A las nueve. ¡Nos vemos allí! Cuídate."]),
            o("No sé.", "matig", g("Weet ik niet.", "I don't know.", "Weiß ich nicht.", "Je ne sais pas."), ["Vale, sin problema. ¡Que disfrutes del viaje!"]),
            o("La plaza tiene dos orejas.", "fout", g("Het plein heeft twee oren.", "The square has two ears.", "Der Platz hat zwei Ohren.", "La place a deux oreilles."))
          ] }
        ]
      }
    },
    {
      id: "praatjes",
      naam: { nl: "Een praatje met de buurvrouw", en: "Small talk with the neighbour", de: "Smalltalk mit der Nachbarin", fr: "Papoter avec la voisine" },
      partner: { naam: "Rosa", geslacht: "v" },
      niveau: 1,
      versies: {
        1: [
          { p: "¡Buenos días! Qué calor hace hoy, ¿eh?", opts: [
            o("¡Buenos días! Sí, muchísimo. Y dicen que mañana hará más.", "goed", g("Goedemorgen! Ja, ontzettend. En ze zeggen dat het morgen nog warmer wordt.", "Good morning! Yes, very hot. And they say it'll be hotter tomorrow.", "Guten Morgen! Ja, sehr. Und es heißt, morgen wird es noch heißer.", "Bonjour ! Oui, terriblement. Et on dit qu'il fera encore plus chaud demain."), ["¡Madre mía! Habrá que ir a la playa."]),
            o("Sí.", "matig", g("Ja.", "Yes.", "Ja.", "Oui."), ["Bueno... ¡que tengas buen día!"]),
            o("Buenos días, el calor es mi tía.", "fout", g("Goedemorgen, de hitte is mijn tante.", "Good morning, the heat is my aunt.", "Guten Morgen, die Hitze ist meine Tante.", "Bonjour, la chaleur est ma tante."))
          ] },
          { p: "¿Vas a trabajar o tienes el día libre?", opts: [
            o("Hoy tengo el día libre. Voy a dar un paseo por el parque.", "goed", g("Ik heb vandaag vrij. Ik ga een wandeling maken in het park.", "I have the day off today. I'm going for a walk in the park.", "Heute habe ich frei. Ich gehe im Park spazieren.", "Aujourd'hui, je suis en congé. Je vais me promener dans le parc."), ["¡Qué suerte! El parque está precioso ahora."]),
            o("Trabajo.", "matig", g("Werken.", "Work.", "Arbeiten.", "Travailler."), ["Vale. Pues ¡que tengas buen día!"]),
            o("Tengo el día dentro de una caja.", "fout", g("Ik heb de dag in een doos.", "I have the day inside a box.", "Ich habe den Tag in einer Kiste.", "J'ai la journée dans une boîte."))
          ] },
          { p: "Bueno, este es mi piso. ¡Que tengas un buen día!", opts: [
            o("¡Igualmente, Rosa! Hasta luego.", "goed", g("Insgelijks, Rosa! Tot straks.", "You too, Rosa! See you later.", "Gleichfalls, Rosa! Bis später.", "Toi aussi, Rosa ! À plus tard."), ["¡Hasta luego! Nos vemos."]),
            o("Adiós.", "matig", g("Dag.", "Bye.", "Tschüss.", "Au revoir."), ["Adiós, que te vaya bien."]),
            o("Tu piso es una bicicleta roja.", "fout", g("Jouw verdieping is een rode fiets.", "Your floor is a red bicycle.", "Dein Stockwerk ist ein rotes Fahrrad.", "Ton étage est un vélo rouge."))
          ] }
        ],
        2: [
          { p: "¡Buenos días! ¿Qué tal? Hace días que no te veo.", opts: [
            o("¡Hola, Rosa! Estuve fuera una semana, en casa de mis padres.", "goed", g("Hoi, Rosa! Ik ben een week weg geweest, bij mijn ouders.", "Hi, Rosa! I was away for a week, at my parents' house.", "Hallo, Rosa! Ich war eine Woche weg, bei meinen Eltern.", "Salut, Rosa ! J'ai passé une semaine chez mes parents."), ["¡Ah, por eso! Ya decía yo."]),
            o("Bien.", "matig", g("Goed.", "Fine.", "Gut.", "Bien."), ["Me alegro. Bueno, ¡que tengas buen día!"]),
            o("Hace días que soy un árbol.", "fout", g("Ik ben al dagen een boom.", "I've been a tree for days.", "Ich bin seit Tagen ein Baum.", "Je suis un arbre depuis des jours."))
          ] },
          { p: "¿Y cómo están tus padres? ¿Todo bien por allí?", opts: [
            o("Muy bien, gracias. Mi padre acaba de jubilarse y está muy contento.", "goed", g("Heel goed, dank je. Mijn vader is net met pensioen en hij is heel blij.", "Very well, thanks. My father has just retired and he's very happy.", "Sehr gut, danke. Mein Vater ist gerade in Rente gegangen und sehr zufrieden.", "Très bien, merci. Mon père vient de prendre sa retraite et il est très content."), ["¡Qué bien! A disfrutar de la vida."]),
            o("Bien.", "matig", g("Goed.", "Fine.", "Gut.", "Bien."), ["Me alegro. Bueno, ¡que tengas buen día!"]),
            o("Mis padres son dos tomates.", "fout", g("Mijn ouders zijn twee tomaten.", "My parents are two tomatoes.", "Meine Eltern sind zwei Tomaten.", "Mes parents sont deux tomates."))
          ] },
          { p: "Oye, mientras no estabas regué tus plantas del balcón. Espero que no te importe.", opts: [
            o("¡Muchísimas gracias, Rosa! Eres un sol.", "goed", g("Heel erg bedankt, Rosa! Je bent een schat.", "Thank you so much, Rosa! You're a star.", "Vielen herzlichen Dank, Rosa! Du bist ein Schatz.", "Merci infiniment, Rosa ! Tu es un amour."), ["¡No es nada! Para eso están los vecinos."]),
            o("Vale.", "matig", g("Oké.", "OK.", "Okay.", "D'accord."), ["Bueno... ¡que tengas buen día!"]),
            o("Mis plantas toman café con leche.", "fout", g("Mijn planten drinken koffie met melk.", "My plants drink coffee with milk.", "Meine Pflanzen trinken Milchkaffee.", "Mes plantes boivent du café au lait."))
          ] },
          { p: "Por cierto, el domingo hago churros. Si quieres, pásate a merendar.", opts: [
            o("¡Me encantaría! El domingo paso a verte. Llevo chocolate.", "goed", g("Heel graag! Zondag kom ik langs. Ik neem chocolademelk mee.", "I'd love to! I'll come by on Sunday. I'll bring hot chocolate.", "Sehr gern! Am Sonntag komme ich vorbei. Ich bringe heiße Schokolade mit.", "Avec plaisir ! Dimanche, je passe te voir. J'apporte du chocolat chaud."), ["¡Perfecto! Hasta el domingo. ¡Cuídate!"]),
            o("Quizás.", "matig", g("Misschien.", "Maybe.", "Vielleicht.", "Peut-être."), ["Vale, ya me dirás. ¡Que tengas buen día!"]),
            o("El domingo es un plátano.", "fout", g("Zondag is een banaan.", "Sunday is a banana.", "Sonntag ist eine Banane.", "Dimanche est une banane."))
          ] }
        ]
      }
    },
    {
      id: "sollicitatie",
      naam: { nl: "Sollicitatiegesprek", en: "Job interview", de: "Vorstellungsgespräch", fr: "Entretien d'embauche" },
      partner: { naam: "Alejandro", geslacht: "m" },
      u: true,   // formeel: de partner zegt usted
      niveau: 1,
      versies: {
        1: [
          { p: "Buenos días. Siéntese, por favor. Gracias por venir.", opts: [
            o("Buenos días. Gracias a usted por invitarme.", "goed", g("Goedemorgen. U bedankt voor de uitnodiging.", "Good morning. Thank you for inviting me.", "Guten Morgen. Danke Ihnen für die Einladung.", "Bonjour. Merci à vous pour l'invitation."), ["Es un placer."]),
            o("Hola.", "matig", g("Hoi.", "Hi.", "Hallo.", "Salut."), ["Hola... Bueno, hoy le haré pocas preguntas. Gracias por venir, que tenga buen día."]),
            o("Buenos días, mi silla canta.", "fout", g("Goedemorgen, mijn stoel zingt.", "Good morning, my chair sings.", "Guten Morgen, mein Stuhl singt.", "Bonjour, ma chaise chante."))
          ] },
          { p: "Hábleme un poco de usted. ¿Qué experiencia tiene?", opts: [
            o("Trabajé tres años en un hotel, en la recepción.", "goed", g("Ik heb drie jaar in een hotel gewerkt, bij de receptie.", "I worked at a hotel for three years, at reception.", "Ich habe drei Jahre in einem Hotel gearbeitet, an der Rezeption.", "J'ai travaillé trois ans dans un hôtel, à la réception."), ["Muy interesante. Eso nos viene muy bien."]),
            o("Poca.", "matig", g("Weinig.", "Little.", "Wenig.", "Peu."), ["Entiendo. Bueno, gracias por venir. Le llamaremos. Que tenga buen día."]),
            o("Tengo experiencia en ser una nube.", "fout", g("Ik heb ervaring als wolk.", "I have experience in being a cloud.", "Ich habe Erfahrung darin, eine Wolke zu sein.", "J'ai de l'expérience comme nuage."))
          ] },
          { p: "¿Por qué quiere trabajar con nosotros?", opts: [
            o("Me gusta trabajar con gente y quiero aprender más español.", "goed", g("Ik werk graag met mensen en ik wil meer Spaans leren.", "I like working with people and I want to learn more Spanish.", "Ich arbeite gern mit Menschen und möchte mehr Spanisch lernen.", "J'aime travailler avec les gens et je veux apprendre plus d'espagnol."), ["Muy bien. Le llamaremos esta semana. Gracias por venir y que tenga buen día."]),
            o("Por el dinero.", "matig", g("Voor het geld.", "For the money.", "Wegen des Geldes.", "Pour l'argent."), ["Entiendo... Bueno, gracias por venir. Que tenga buen día."]),
            o("Porque los martes como lápices.", "fout", g("Omdat ik op dinsdag potloden eet.", "Because on Tuesdays I eat pencils.", "Weil ich dienstags Bleistifte esse.", "Parce que le mardi, je mange des crayons."))
          ] }
        ],
        2: [
          { p: "Buenos días. Siéntese, por favor. ¿Ha encontrado bien la oficina?", opts: [
            o("Sí, sin problema. He venido en metro. Gracias por invitarme.", "goed", g("Ja, geen probleem. Ik ben met de metro gekomen. Bedankt voor de uitnodiging.", "Yes, no problem. I came by metro. Thank you for inviting me.", "Ja, kein Problem. Ich bin mit der U-Bahn gekommen. Danke für die Einladung.", "Oui, sans problème. J'ai pris le métro. Merci pour l'invitation."), ["Me alegro. Es un placer conocerle."]),
            o("Sí.", "matig", g("Ja.", "Yes.", "Ja.", "Oui."), ["Bien... Bueno, hoy le haré pocas preguntas. Gracias por venir, que tenga buen día."]),
            o("Sí, la oficina vive en un barco.", "fout", g("Ja, het kantoor woont op een boot.", "Yes, the office lives on a boat.", "Ja, das Büro wohnt auf einem Boot.", "Oui, le bureau habite sur un bateau."))
          ] },
          { p: "He leído en su currículum que vivió en los Países Bajos y ahora en España. ¿Qué le trajo aquí?", opts: [
            o("Siempre me ha gustado España. Vine para aprender el idioma y me quedé.", "goed", g("Ik hou al altijd van Spanje. Ik kwam om de taal te leren en ben gebleven.", "I've always liked Spain. I came to learn the language and stayed.", "Spanien hat mir schon immer gefallen. Ich kam, um die Sprache zu lernen, und bin geblieben.", "J'ai toujours aimé l'Espagne. L'idée était d'apprendre la langue, et finalement je n'ai plus quitté le pays."), ["Le entiendo perfectamente. Yo también me mudé aquí por amor a esta ciudad."]),
            o("El trabajo.", "matig", g("Het werk.", "Work.", "Die Arbeit.", "Le travail."), ["Entiendo. Bueno, gracias por venir. Le llamaremos. Que tenga buen día."]),
            o("Me trajo un caballo de papel.", "fout", g("Een paard van papier heeft me gebracht.", "A paper horse brought me.", "Ein Pferd aus Papier hat mich gebracht.", "Un cheval en papier m'a amené."))
          ] },
          { p: "Cuénteme una situación difícil en el trabajo y cómo la resolvió.", opts: [
            o("Una vez un cliente estaba muy enfadado. Le escuché con calma y buscamos una solución juntos.", "goed", g("Een keer was een klant erg boos. Ik heb rustig naar hem geluisterd en samen hebben we een oplossing gezocht.", "Once a customer was very angry. I listened to him calmly and we looked for a solution together.", "Einmal war ein Kunde sehr wütend. Ich habe ihm ruhig zugehört, und wir haben gemeinsam eine Lösung gesucht.", "Une fois, un client était très en colère. Je l'ai écouté calmement et on a cherché une solution ensemble."), ["Muy bien. Escuchar es lo más importante en este trabajo."]),
            o("No sé.", "matig", g("Weet ik niet.", "I don't know.", "Weiß ich nicht.", "Je ne sais pas."), ["Entiendo. Bueno, gracias por venir. Le llamaremos. Que tenga buen día."]),
            o("Una vez el problema se comió mi mesa.", "fout", g("Een keer heeft het probleem mijn tafel opgegeten.", "Once the problem ate my table.", "Einmal hat das Problem meinen Tisch gegessen.", "Une fois, le problème a mangé ma table."))
          ] },
          { p: "¿Tiene alguna pregunta para nosotros?", opts: [
            o("Sí. ¿Cómo es un día normal en este equipo?", "goed", g("Ja. Hoe ziet een gewone dag in dit team eruit?", "Yes. What is a normal day like in this team?", "Ja. Wie sieht ein normaler Tag in diesem Team aus?", "Oui. Comment se passe une journée normale dans cette équipe ?"), ["Buena pregunta. Se lo explico ahora mismo... Le llamaremos el viernes. Gracias por venir y que tenga buen día."]),
            o("No.", "matig", g("Nee.", "No.", "Nein.", "Non."), ["De acuerdo. Gracias por venir. Que tenga buen día."]),
            o("¿Su equipo sabe nadar en la sopa?", "fout", g("Kan uw team zwemmen in de soep?", "Can your team swim in the soup?", "Kann Ihr Team in der Suppe schwimmen?", "Votre équipe sait nager dans la soupe ?"))
          ] }
        ]
      }
    }
  ];
  // Volgorde zoals in het situatieboek
  var VOLGORDE = ["kennismaken", "station", "weg", "taxi", "cafe", "restaurant", "betalen", "hotel", "dokter", "afspraak", "openingstijden", "wonen", "uitnodiging", "toerist", "praatjes", "sollicitatie"];
  SCENES.sort(function (x, y) { return VOLGORDE.indexOf(x.id) - VOLGORDE.indexOf(y.id); });


  // ---------- Vertaling van wat de partner zegt (met de hand geschreven, geen automatische vertaling) ----------
  // Op niveau 1 staat de vertaling direct onder de zin; op niveau 2 tik je erop om hem te zien.
  var VERTALING = {
    "¡Hola! Soy Lucía. ¿Y tú cómo te llamas?": g("Hoi! Ik ben Lucía. En hoe heet jij?", "Hi! I'm Lucía. And what's your name?", "Hallo! Ich bin Lucía. Und wie heißt du?", "Salut ! Je suis Lucía. Et toi, comment tu t'appelles ?"),
    "¡Mucho gusto! Qué bonito nombre.": g("Aangenaam! Wat een mooie naam.", "Nice to meet you! What a lovely name.", "Freut mich! Was für ein schöner Name.", "Enchantée ! Quel joli prénom."),
    "Ah, vale. Bueno, ya me tengo que ir. ¡Que tengas buen día!": g("O, oké. Nou, ik moet gaan. Fijne dag!", "Oh, OK. Well, I have to go. Have a nice day!", "Ach so. Na ja, ich muss los. Schönen Tag noch!", "Ah, d'accord. Bon, je dois y aller. Bonne journée !"),
    "¿De dónde eres? Yo soy de Bogotá.": g("Waar kom je vandaan? Ik kom uit Bogotá.", "Where are you from? I'm from Bogotá.", "Woher kommst du? Ich komme aus Bogotá.", "Tu viens d'où ? Moi, je viens de Bogotá."),
    "¡Qué bonito! Yo nunca he estado en Utrecht.": g("Wat mooi! Ik ben nog nooit in Utrecht geweest.", "How lovely! I've never been to Utrecht.", "Wie schön! Ich war noch nie in Utrecht.", "C'est joli ! Je ne suis jamais allée à Utrecht."),
    "Ah, vale. Bueno, me tengo que ir. ¡Hasta luego!": g("O, oké. Nou, ik moet gaan. Tot later!", "Oh, OK. Well, I have to go. See you later!", "Ach so. Na ja, ich muss los. Bis später!", "Ah, d'accord. Bon, je dois y aller. À plus tard !"),
    "¿Y qué te gusta hacer en tu tiempo libre?": g("En wat doe je graag in je vrije tijd?", "And what do you like doing in your free time?", "Und was machst du gern in deiner Freizeit?", "Et qu'est-ce que tu aimes faire pendant ton temps libre ?"),
    "¡Qué chévere! Yo también cocino mucho. Tenemos que hablar más otro día. ¡Cuídate!": g("Wat leuk! Ik kook ook veel. We moeten een andere keer meer praten. Doe voorzichtig!", "How cool! I cook a lot too. We should talk more another day. Take care!", "Wie toll! Ich koche auch viel. Wir müssen ein andermal mehr reden. Pass auf dich auf!", "Trop bien ! Moi aussi, je cuisine beaucoup. Il faut qu'on parle plus une autre fois. Prends soin de toi !"),
    "Ah, vale... bueno, ya me voy. ¡Que tengas buen día!": g("O, oké... nou, ik ga. Fijne dag!", "Oh, OK... well, I'm off. Have a nice day!", "Ach so... na ja, ich gehe dann. Schönen Tag noch!", "Ah, d'accord... bon, j'y vais. Bonne journée !"),
    "¡Hola! Soy Lucía. ¿Cómo te llamas? Me alegra conocerte.": g("Hoi! Ik ben Lucía. Hoe heet jij? Leuk je te ontmoeten.", "Hi! I'm Lucía. What's your name? Nice to meet you.", "Hallo! Ich bin Lucía. Wie heißt du? Schön, dich kennenzulernen.", "Salut ! Je suis Lucía. Comment tu t'appelles ? Ravie de te rencontrer."),
    "¿De dónde eres? Yo soy de Bogotá, pero vivo en Madrid desde hace cinco años.": g("Waar kom je vandaan? Ik kom uit Bogotá, maar ik woon al vijf jaar in Madrid.", "Where are you from? I'm from Bogotá, but I've lived in Madrid for five years.", "Woher kommst du? Ich komme aus Bogotá, aber ich wohne seit fünf Jahren in Madrid.", "Tu viens d'où ? Je viens de Bogotá, mais j'habite à Madrid depuis cinq ans."),
    "¡Qué bonito! Madrid es una ciudad increíble.": g("Wat mooi! Madrid is een geweldige stad.", "How lovely! Madrid is an amazing city.", "Wie schön! Madrid ist eine unglaubliche Stadt.", "C'est génial ! Madrid est une ville incroyable."),
    "¿Te gusta Madrid? ¿Qué es lo que más te ha gustado hasta ahora?": g("Vind je Madrid leuk? Wat vond je tot nu toe het mooist?", "Do you like Madrid? What have you liked most so far?", "Gefällt dir Madrid? Was hat dir bisher am besten gefallen?", "Tu aimes Madrid ? Qu'est-ce qui t'a le plus plu jusqu'ici ?"),
    "¡Me alegra mucho oír eso! Yo también adoro los museos.": g("Wat fijn om dat te horen! Ik ben ook dol op musea.", "I'm so glad to hear that! I love museums too.", "Das freut mich sehr! Ich liebe Museen auch.", "Ça me fait très plaisir ! Moi aussi, j'adore les musées."),
    "Qué bien. Bueno, ya me tengo que ir. ¡Cuídate!": g("Leuk. Nou, ik moet gaan. Doe voorzichtig!", "Nice. Well, I have to go. Take care!", "Schön. Na ja, ich muss los. Pass auf dich auf!", "Super. Bon, je dois y aller. Prends soin de toi !"),
    "¿Tienes planes para el fin de semana? En mi barrio hay un mercadillo, si quieres venir.": g("Heb je plannen voor het weekend? In mijn buurt is een markt, als je mee wilt.", "Do you have plans for the weekend? There's a market in my neighbourhood, if you'd like to come.", "Hast du Pläne fürs Wochenende? In meinem Viertel gibt es einen Flohmarkt, wenn du mitkommen willst.", "Tu as des projets pour le week-end ? Il y a un petit marché dans mon quartier, si tu veux venir."),
    "¡Genial! Te escribo mañana para quedar. ¡Hasta pronto!": g("Super! Ik stuur je morgen een bericht om af te spreken. Tot gauw!", "Great! I'll message you tomorrow to arrange it. See you soon!", "Super! Ich schreibe dir morgen, dann verabreden wir uns. Bis bald!", "Génial ! Je t'écris demain pour qu'on se retrouve. À bientôt !"),
    "Vale, no pasa nada. Bueno, me voy ya. ¡Que tengas buen día!": g("Oké, geeft niets. Nou, ik ga. Fijne dag!", "OK, no problem. Well, I'm off. Have a nice day!", "Okay, kein Problem. Na ja, ich gehe dann. Schönen Tag noch!", "D'accord, pas de souci. Bon, j'y vais. Bonne journée !"),
    "Buenos días. ¿En qué le puedo ayudar?": g("Goedemorgen. Waarmee kan ik u helpen?", "Good morning. How can I help you?", "Guten Morgen. Wie kann ich Ihnen helfen?", "Bonjour. Comment puis-je vous aider ?"),
    "Claro, a Toledo.": g("Natuurlijk, naar Toledo.", "Of course, to Toledo.", "Natürlich, nach Toledo.", "Bien sûr, pour Tolède."),
    "Ah... vale. Bueno, aquí tiene el horario. Que tenga buen día.": g("O... oké. Nou, hier is de dienstregeling. Fijne dag.", "Oh... OK. Well, here's the timetable. Have a nice day.", "Ach... okay. Na ja, hier ist der Fahrplan. Schönen Tag noch.", "Ah... d'accord. Bon, voici les horaires. Bonne journée."),
    "¿Solo ida o ida y vuelta?": g("Enkele reis of retour?", "Single or return?", "Einfach oder hin und zurück?", "Aller simple ou aller-retour ?"),
    "Perfecto, ida y vuelta.": g("Prima, retour.", "Perfect, a return.", "Perfekt, hin und zurück.", "Parfait, un aller-retour."),
    "Bueno... cuando lo sepa, vuelva y se lo preparo. Que tenga buen día.": g("Nou... als u het weet, komt u terug en dan maak ik het klaar. Fijne dag.", "Well... when you know, come back and I'll prepare it. Have a nice day.", "Na ja... wenn Sie es wissen, kommen Sie wieder, dann mache ich es fertig. Schönen Tag noch.", "Bon... quand vous saurez, revenez et je vous le prépare. Bonne journée."),
    "Son veinticuatro euros. El tren sale del andén tres.": g("Dat is vierentwintig euro. De trein vertrekt van spoor drie.", "That's twenty-four euros. The train leaves from platform three.", "Das macht vierundzwanzig Euro. Der Zug fährt von Gleis drei.", "Ça fait vingt-quatre euros. Le train part du quai trois."),
    "Exacto, el andén tres. ¡Buen viaje y que tenga un buen día!": g("Precies, spoor drie. Goede reis en een fijne dag!", "Exactly, platform three. Have a good trip and a nice day!", "Genau, Gleis drei. Gute Reise und einen schönen Tag!", "Exactement, le quai trois. Bon voyage et bonne journée !"),
    "Bueno, aquí tiene su billete. Que tenga buen día.": g("Nou, hier is uw kaartje. Fijne dag.", "Well, here's your ticket. Have a nice day.", "Na ja, hier ist Ihre Fahrkarte. Schönen Tag noch.", "Bon, voici votre billet. Bonne journée."),
    "Buenos días. ¿En qué le puedo ayudar? Hoy hay mucha gente, perdone la espera.": g("Goedemorgen. Waarmee kan ik u helpen? Het is vandaag erg druk, sorry voor het wachten.", "Good morning. How can I help you? It's very busy today, sorry for the wait.", "Guten Morgen. Wie kann ich Ihnen helfen? Heute ist viel los, entschuldigen Sie die Wartezeit.", "Bonjour. Comment puis-je vous aider ? Il y a beaucoup de monde aujourd'hui, désolée pour l'attente."),
    "Muy amable. A Toledo, claro.": g("Heel vriendelijk. Naar Toledo, natuurlijk.", "Very kind. To Toledo, of course.", "Sehr nett. Nach Toledo, natürlich.", "C'est gentil. Pour Tolède, bien sûr."),
    "Ah, vale. Bueno, aquí tiene el horario. Que tenga buen día.": g("O, oké. Nou, hier is de dienstregeling. Fijne dag.", "Oh, OK. Well, here's the timetable. Have a nice day.", "Ach so. Na ja, hier ist der Fahrplan. Schönen Tag noch.", "Ah, d'accord. Bon, voici les horaires. Bonne journée."),
    "¿Va de visita? Yo soy de Toledo, ¿sabe? Mi familia vive allí.": g("Gaat u op bezoek? Ik kom zelf uit Toledo, weet u. Mijn familie woont daar.", "Are you visiting? I'm from Toledo myself, you know. My family lives there.", "Fahren Sie zu Besuch? Ich komme aus Toledo, wissen Sie. Meine Familie wohnt dort.", "Vous y allez en visite ? Je suis de Tolède, vous savez. Ma famille habite là-bas."),
    "Pues, la catedral y las vistas desde el otro lado del río. Son preciosas.": g("Nou, de kathedraal en het uitzicht vanaf de andere kant van de rivier. Prachtig.", "Well, the cathedral and the views from the other side of the river. They're beautiful.", "Also, die Kathedrale und die Aussicht von der anderen Flussseite. Wunderschön.", "Eh bien, la cathédrale et la vue depuis l'autre côté du fleuve. C'est magnifique."),
    "Qué bien. Bueno, aquí tiene su billete. Que tenga buen día.": g("Leuk. Nou, hier is uw kaartje. Fijne dag.", "Nice. Well, here's your ticket. Have a nice day.", "Schön. Na ja, hier ist Ihre Fahrkarte. Schönen Tag noch.", "Très bien. Bon, voici votre billet. Bonne journée."),
    "¿Vuelve hoy mismo o se queda a dormir?": g("Komt u vandaag nog terug, of blijft u slapen?", "Are you coming back today, or staying overnight?", "Kommen Sie heute noch zurück oder übernachten Sie dort?", "Vous revenez aujourd'hui même ou vous restez dormir ?"),
    "Entonces le pongo ida y vuelta, con la vuelta mañana a las cinco.": g("Dan geef ik u een retour, met de terugreis morgen om vijf uur.", "Then I'll give you a return, coming back tomorrow at five.", "Dann gebe ich Ihnen hin und zurück, mit der Rückfahrt morgen um fünf.", "Alors je vous mets un aller-retour, avec le retour demain à dix-sept heures."),
    "Vale, no pasa nada. Le doy solo la ida y ya verá. Que tenga buen día.": g("Oké, geeft niets. Ik geef u alleen de heenreis, dan ziet u wel. Fijne dag.", "OK, no problem. I'll give you just the single, and you'll see. Have a nice day.", "Okay, kein Problem. Ich gebe Ihnen nur die Hinfahrt, dann sehen Sie weiter. Schönen Tag noch.", "D'accord, pas de souci. Je vous donne juste l'aller, vous verrez bien. Bonne journée."),
    "Son treinta y ocho euros. Sale a las diez y cuarto del andén tres. Y si pasa por la plaza, pruebe el mazapán.": g("Dat is achtendertig euro. Hij vertrekt om kwart over tien van spoor drie. En als u langs het plein komt, proef dan de marsepein.", "That's thirty-eight euros. It leaves at a quarter past ten from platform three. And if you pass the square, try the marzipan.", "Das macht achtunddreißig Euro. Er fährt um Viertel nach zehn von Gleis drei. Und wenn Sie am Platz vorbeikommen, probieren Sie das Marzipan.", "Ça fait trente-huit euros. Il part à dix heures et quart du quai trois. Et si vous passez par la place, goûtez la pâte d'amande."),
    "¡Buen viaje! Ya me contará qué tal. Que tenga un buen día.": g("Goede reis! Vertel me later maar hoe het was. Fijne dag.", "Have a good trip! Tell me how it went. Have a nice day.", "Gute Reise! Erzählen Sie mir dann, wie es war. Schönen Tag noch.", "Bon voyage ! Vous me raconterez. Bonne journée."),
    "De nada. Que tenga buen día.": g("Graag gedaan. Fijne dag.", "You're welcome. Have a nice day.", "Gern geschehen. Schönen Tag noch.", "De rien. Bonne journée."),
    "¿Sí? ¿Le puedo ayudar en algo? Parece que busca algo.": g("Ja? Kan ik u ergens mee helpen? Het lijkt alsof u iets zoekt.", "Yes? Can I help you with something? It looks like you're looking for something.", "Ja? Kann ich Ihnen helfen? Sie scheinen etwas zu suchen.", "Oui ? Je peux vous aider ? On dirait que vous cherchez quelque chose."),
    "Ah, el Prado. Está bastante cerca.": g("Ah, het Prado. Dat is vrij dichtbij.", "Ah, the Prado. It's quite close.", "Ah, der Prado. Das ist ziemlich nah.", "Ah, le Prado. C'est assez près."),
    "¿Museo? Bueno... hay muchos por aquí. Lo siento, tengo prisa. Que tenga buen día.": g("Museum? Nou... er zijn er hier veel. Sorry, ik heb haast. Fijne dag.", "Museum? Well... there are lots around here. Sorry, I'm in a hurry. Have a nice day.", "Museum? Na ja... hier gibt es viele. Tut mir leid, ich habe es eilig. Schönen Tag noch.", "Un musée ? Bon... il y en a beaucoup par ici. Désolé, je suis pressé. Bonne journée."),
    "Siga todo recto y, en el semáforo, a la izquierda.": g("Ga rechtdoor en bij het stoplicht naar links.", "Go straight on and turn left at the traffic lights.", "Gehen Sie geradeaus und an der Ampel nach links.", "Allez tout droit et, au feu, à gauche."),
    "No, son unos diez minutos andando.": g("Nee, het is ongeveer tien minuten lopen.", "No, it's about ten minutes on foot.", "Nein, das sind etwa zehn Minuten zu Fuß.", "Non, c'est à une dizaine de minutes à pied."),
    "Bueno, pues ya está. Que tenga buen día.": g("Nou, dat was het. Fijne dag.", "Well, that's it. Have a nice day.", "Na ja, das war's. Schönen Tag noch.", "Bon, voilà. Bonne journée."),
    "¿Va a pie o prefiere coger el autobús?": g("Gaat u lopen of neemt u liever de bus?", "Are you walking or would you rather take the bus?", "Gehen Sie zu Fuß oder nehmen Sie lieber den Bus?", "Vous y allez à pied ou vous préférez prendre le bus ?"),
    "¡De nada! Que disfrute del museo. Hasta luego.": g("Graag gedaan! Veel plezier in het museum. Tot ziens.", "You're welcome! Enjoy the museum. Goodbye.", "Gern geschehen! Viel Spaß im Museum. Auf Wiedersehen.", "De rien ! Profitez bien du musée. Au revoir."),
    "Vale. Pues nada, que tenga buen día.": g("Oké. Nou ja, fijne dag.", "OK. Well then, have a nice day.", "Okay. Na dann, schönen Tag noch.", "D'accord. Eh bien, bonne journée."),
    "Perdone, ¿busca algo? Le veo mirando el mapa.": g("Pardon, zoekt u iets? Ik zie u op de kaart kijken.", "Excuse me, are you looking for something? I see you looking at the map.", "Entschuldigung, suchen Sie etwas? Ich sehe, Sie schauen auf den Stadtplan.", "Pardon, vous cherchez quelque chose ? Je vous vois regarder le plan."),
    "¡Claro! Justo voy en esa dirección.": g("Natuurlijk! Ik ga precies die kant op.", "Of course! I'm going that way right now.", "Natürlich! Ich gehe gerade in diese Richtung.", "Bien sûr ! Je vais justement dans cette direction."),
    "Si quiere, vamos juntos un trozo. ¿Es su primera vez en Madrid?": g("Als u wilt, lopen we een stukje samen. Is het uw eerste keer in Madrid?", "If you like, we can walk part of the way together. Is it your first time in Madrid?", "Wenn Sie möchten, gehen wir ein Stück zusammen. Sind Sie zum ersten Mal in Madrid?", "Si vous voulez, on fait un bout de chemin ensemble. C'est votre première fois à Madrid ?"),
    "¡Qué bien! Que disfrute mucho de la ciudad.": g("Wat leuk! Geniet maar flink van de stad.", "How nice! Enjoy the city.", "Wie schön! Genießen Sie die Stadt.", "Super ! Profitez bien de la ville."),
    "Ah, vale. Bueno, aquí gira a la izquierda y llega. Que tenga buen día.": g("O, oké. Nou, hier gaat u naar links en dan bent u er. Fijne dag.", "Oh, OK. Well, turn left here and you're there. Have a nice day.", "Ach so. Na ja, hier links abbiegen, dann sind Sie da. Schönen Tag noch.", "Ah, d'accord. Bon, tournez à gauche ici et vous y êtes. Bonne journée."),
    "Yo trabajo cerca del museo, en una librería. ¿A usted le gusta leer?": g("Ik werk vlak bij het museum, in een boekwinkel. Leest u graag?", "I work near the museum, in a bookshop. Do you like reading?", "Ich arbeite in der Nähe des Museums, in einer Buchhandlung. Lesen Sie gern?", "Je travaille près du musée, dans une librairie. Vous aimez lire ?"),
    "Pues, cualquier libro de García Márquez. Es mi escritor favorito.": g("Nou, elk boek van García Márquez. Hij is mijn favoriete schrijver.", "Well, any book by García Márquez. He's my favourite writer.", "Also, jedes Buch von García Márquez. Er ist mein Lieblingsschriftsteller.", "Eh bien, n'importe quel livre de García Márquez. C'est mon écrivain préféré."),
    "Ah, vale. Bueno, ya casi estamos. Que tenga buen día.": g("O, oké. Nou, we zijn er bijna. Fijne dag.", "Oh, OK. Well, we're almost there. Have a nice day.", "Ach so. Na ja, wir sind fast da. Schönen Tag noch.", "Ah, d'accord. Bon, on y est presque. Bonne journée."),
    "Mire, el museo está ahí, al final de la calle. Y mi librería es esta, por si quiere pasar otro día.": g("Kijk, daar is het museum, aan het eind van de straat. En dit is mijn boekwinkel, voor als u een andere keer langs wilt komen.", "Look, the museum is there, at the end of the street. And this is my bookshop, in case you want to drop by another day.", "Schauen Sie, da ist das Museum, am Ende der Straße. Und das ist meine Buchhandlung, falls Sie ein andermal vorbeikommen wollen.", "Regardez, le musée est là, au bout de la rue. Et voici ma librairie, si vous voulez passer un autre jour."),
    "¡Un placer! Que disfrute del museo. Hasta pronto.": g("Graag gedaan! Veel plezier in het museum. Tot gauw.", "My pleasure! Enjoy the museum. See you soon.", "Gern geschehen! Viel Spaß im Museum. Bis bald.", "Avec plaisir ! Profitez bien du musée. À bientôt."),
    "Buenas tardes. ¿A dónde vamos?": g("Goedemiddag. Waar gaan we heen?", "Good afternoon. Where are we going?", "Guten Tag. Wohin fahren wir?", "Bonjour. On va où ?"),
    "Perfecto, a la calle Mayor.": g("Prima, naar de calle Mayor.", "Perfect, to calle Mayor.", "Perfekt, zur Calle Mayor.", "Parfait, à la calle Mayor."),
    "¿Hotel? Hay muchos... Mejor pregunta en la parada de al lado. ¡Que te vaya bien!": g("Hotel? Er zijn er zoveel... Vraag het maar bij de standplaats hiernaast. Het ga je goed!", "Hotel? There are lots... Better ask at the rank next door. All the best!", "Hotel? Es gibt viele... Frag lieber am Taxistand nebenan. Alles Gute!", "Un hôtel ? Il y en a plein... Demande plutôt à la station d'à côté. Bonne continuation !"),
    "¿Tienes prisa? A esta hora hay bastante tráfico.": g("Heb je haast? Op dit uur is er veel verkeer.", "Are you in a hurry? There's quite a lot of traffic at this time.", "Hast du es eilig? Um diese Zeit ist viel Verkehr.", "Ça presse ? À cette heure-ci, il y a pas mal de circulation."),
    "Unos veinte minutos, más o menos.": g("Een minuut of twintig, ongeveer.", "About twenty minutes, more or less.", "Ungefähr zwanzig Minuten.", "Une vingtaine de minutes, à peu près."),
    "Vale. Pongo la radio y te aviso cuando lleguemos. ¡Que te vaya bien!": g("Oké. Ik zet de radio aan en zeg het als we er zijn. Het ga je goed!", "OK. I'll put the radio on and tell you when we arrive. All the best!", "Okay. Ich mache das Radio an und sage Bescheid, wenn wir da sind. Alles Gute!", "D'accord. Je mets la radio et je te préviens quand on arrive. Bonne continuation !"),
    "Ya llegamos. Son quince euros.": g("We zijn er. Dat is vijftien euro.", "We're here. That's fifteen euros.", "Wir sind da. Das macht fünfzehn Euro.", "On est arrivés. Ça fait quinze euros."),
    "¡Muchas gracias! Que te vaya muy bien. ¡Hasta luego!": g("Hartelijk dank! Het ga je heel goed. Tot ziens!", "Thank you very much! All the best. Goodbye!", "Vielen Dank! Alles Gute. Tschüss!", "Merci beaucoup ! Bonne continuation. Au revoir !"),
    "Gracias. Aquí tienes el cambio. Que te vaya bien.": g("Dank je. Hier is je wisselgeld. Het ga je goed.", "Thanks. Here's your change. All the best.", "Danke. Hier ist dein Wechselgeld. Alles Gute.", "Merci. Voilà ta monnaie. Bonne continuation."),
    "¡Buenas tardes! ¿A dónde te llevo?": g("Goedemiddag! Waar breng ik je heen?", "Good afternoon! Where can I take you?", "Guten Tag! Wohin bringe ich dich?", "Bonjour ! Je t'emmène où ?"),
    "Perfecto, conozco el hotel.": g("Prima, ik ken het hotel.", "Perfect, I know the hotel.", "Perfekt, ich kenne das Hotel.", "Parfait, je connais l'hôtel."),
    "¿Es tu primera vez aquí? Yo llegué de Caracas hace diez años.": g("Is het je eerste keer hier? Ik kwam tien jaar geleden uit Caracas.", "Is it your first time here? I came from Caracas ten years ago.", "Bist du zum ersten Mal hier? Ich bin vor zehn Jahren aus Caracas gekommen.", "C'est ta première fois ici ? Moi, je suis arrivé de Caracas il y a dix ans."),
    "Me encanta, aunque echo de menos a mi familia.": g("Ik vind het geweldig, al mis ik mijn familie.", "I love it, although I miss my family.", "Ich liebe es, auch wenn ich meine Familie vermisse.", "J'adore, même si ma famille me manque."),
    "Ah, vale. Bueno, pongo un poco de música. ¡Que te vaya bien!": g("O, oké. Nou, ik zet wat muziek op. Het ga je goed!", "Oh, OK. Well, I'll put on some music. All the best!", "Ach so. Na ja, ich mache ein bisschen Musik an. Alles Gute!", "Ah, d'accord. Bon, je mets un peu de musique. Bonne continuation !"),
    "Mi madre y mi hermana siguen en Venezuela. Las veo una vez al año.": g("Mijn moeder en mijn zus wonen nog in Venezuela. Ik zie ze één keer per jaar.", "My mother and my sister are still in Venezuela. I see them once a year.", "Meine Mutter und meine Schwester sind noch in Venezuela. Ich sehe sie einmal im Jahr.", "Ma mère et ma sœur sont toujours au Venezuela. Je les vois une fois par an."),
    "Todos los días, por videollamada. Mi madre siempre me pregunta si como bien.": g("Elke dag, via videobellen. Mijn moeder vraagt altijd of ik wel goed eet.", "Every day, by video call. My mother always asks if I'm eating well.", "Jeden Tag, per Videoanruf. Meine Mutter fragt immer, ob ich gut esse.", "Tous les jours, en appel vidéo. Ma mère me demande toujours si je mange bien."),
    "Sí... bueno. Ya casi llegamos. ¡Que te vaya bien!": g("Ja... nou ja. We zijn er bijna. Het ga je goed!", "Yes... well. We're almost there. All the best!", "Ja... na ja. Wir sind fast da. Alles Gute!", "Oui... bon. On est presque arrivés. Bonne continuation !"),
    "Ya llegamos. Son quince euros. Ha sido un placer hablar contigo.": g("We zijn er. Dat is vijftien euro. Het was leuk om met je te praten.", "We're here. That's fifteen euros. It was a pleasure talking to you.", "Wir sind da. Das macht fünfzehn Euro. Es war schön, mit dir zu reden.", "On est arrivés. Ça fait quinze euros. Ça m'a fait plaisir de parler avec toi."),
    "¡Qué amable! Se los daré. Cuídate mucho y disfruta del viaje.": g("Wat aardig! Ik zal ze doorgeven. Doe voorzichtig en geniet van je reis.", "How kind! I'll pass them on. Take care and enjoy your trip.", "Wie nett! Ich richte sie aus. Pass gut auf dich auf und genieß die Reise.", "C'est gentil ! Je les lui transmettrai. Prends soin de toi et profite du voyage."),
    "¡Hola! ¿Qué te pongo?": g("Hoi! Wat mag het zijn?", "Hi! What can I get you?", "Hallo! Was darf's sein?", "Salut ! Qu'est-ce que je te sers ?"),
    "Marchando.": g("Komt eraan.", "Coming right up.", "Kommt sofort.", "Ça arrive."),
    "Ah, vale. Ahorita te lo traigo. ¡Que disfrutes!": g("O, oké. Ik breng het zo. Geniet ervan!", "Oh, OK. I'll bring it right away. Enjoy!", "Ach so. Ich bringe es gleich. Lass es dir schmecken!", "Ah, d'accord. Je te l'apporte tout de suite. Profite bien !"),
    "¿Lo quieres para llevar o te quedas aquí?": g("Wil je het meenemen of blijf je hier?", "Is it to take away or are you staying here?", "Zum Mitnehmen oder bleibst du hier?", "C'est à emporter ou tu restes ici ?"),
    "Perfecto. Ahorita te lo traigo.": g("Prima. Ik breng het zo.", "Perfect. I'll bring it right away.", "Perfekt. Ich bringe es gleich.", "Parfait. Je te l'apporte tout de suite."),
    "Vale. Bueno, que disfrutes. ¡Hasta luego!": g("Oké. Nou, geniet ervan. Tot ziens!", "OK. Well, enjoy. See you!", "Okay. Na ja, lass es dir schmecken. Tschüss!", "D'accord. Bon, profite bien. À plus !"),
    "¿Quieres algo para comer también? Tenemos empanadas y pan dulce.": g("Wil je ook iets eten? We hebben empanada's en zoete broodjes.", "Would you like something to eat too? We have empanadas and sweet bread.", "Möchtest du auch etwas essen? Wir haben Empanadas und süßes Gebäck.", "Tu veux aussi quelque chose à manger ? On a des empanadas et des petits pains sucrés."),
    "¡Excelente elección! Aquí tienes. ¡Buen provecho, y cuídate!": g("Uitstekende keuze! Alsjeblieft. Eet smakelijk, en doe voorzichtig!", "Excellent choice! Here you go. Enjoy your meal, and take care!", "Ausgezeichnete Wahl! Bitte schön. Guten Appetit, und pass auf dich auf!", "Excellent choix ! Voilà. Bon appétit, et prends soin de toi !"),
    "Vale. Aquí tienes tu café. ¡Buen provecho!": g("Oké. Hier is je koffie. Eet smakelijk!", "OK. Here's your coffee. Enjoy!", "Okay. Hier ist dein Kaffee. Guten Appetit!", "D'accord. Voilà ton café. Bon appétit !"),
    "¡Buenas! ¿Qué te pongo? Hoy tenemos un café de la casa muy bueno.": g("Hoi! Wat mag het zijn? Vandaag hebben we een heel goede koffie van het huis.", "Hi! What can I get you? Today we have a very good house coffee.", "Hallo! Was darf's sein? Heute haben wir einen sehr guten Hauskaffee.", "Salut ! Qu'est-ce que je te sers ? Aujourd'hui, on a un très bon café maison."),
    "¡Buena elección! Ahorita te lo traigo.": g("Goede keuze! Ik breng het zo.", "Good choice! I'll bring it right away.", "Gute Wahl! Ich bringe ihn gleich.", "Bon choix ! Je te l'apporte tout de suite."),
    "Vale... ahorita te lo traigo. ¡Que disfrutes!": g("Oké... ik breng het zo. Geniet ervan!", "OK... I'll bring it right away. Enjoy!", "Okay... ich bringe ihn gleich. Lass es dir schmecken!", "D'accord... je te l'apporte tout de suite. Profite bien !"),
    "Aquí tienes. ¿Es tu primera vez en este café? Nunca te había visto por aquí.": g("Alsjeblieft. Is het je eerste keer in dit café? Ik heb je hier nog nooit gezien.", "Here you go. Is it your first time in this café? I've never seen you here before.", "Bitte schön. Bist du zum ersten Mal in diesem Café? Ich habe dich hier noch nie gesehen.", "Voilà. C'est ta première fois dans ce café ? C'est la première fois que je te vois ici."),
    "Pues, las empanadas de queso son lo mejor de aquí.": g("Nou, de kaasempanada's zijn het lekkerste hier.", "Well, the cheese empanadas are the best thing here.", "Also, die Käse-Empanadas sind das Beste hier.", "Eh bien, les empanadas au fromage sont ce qu'il y a de meilleur ici."),
    "Ah, vale. Bueno, que disfrutes el café.": g("O, oké. Nou, geniet van je koffie.", "Oh, OK. Well, enjoy your coffee.", "Ach so. Na ja, genieß deinen Kaffee.", "Ah, d'accord. Bon, profite bien de ton café."),
    "¿Te traigo una? Las hace mi abuela, con su receta de Medellín.": g("Zal ik er een brengen? Mijn oma maakt ze, met haar recept uit Medellín.", "Shall I bring you one? My grandmother makes them, with her recipe from Medellín.", "Soll ich dir eine bringen? Meine Oma macht sie, nach ihrem Rezept aus Medellín.", "Je t'en apporte une ? C'est ma grand-mère qui les fait, avec sa recette de Medellín."),
    "¡Sí! Vive allí con mi tía. Siempre le digo que venga a visitarnos.": g("Ja! Ze woont daar met mijn tante. Ik zeg altijd dat ze bij ons op bezoek moet komen.", "Yes! She lives there with my aunt. I always tell her to come and visit us.", "Ja! Sie wohnt dort mit meiner Tante. Ich sage ihr immer, sie soll uns besuchen.", "Oui ! Elle vit là-bas avec ma tante. Je lui dis toujours de venir nous voir."),
    "Vale. Bueno, que disfrutes el café. ¡Hasta luego!": g("Oké. Nou, geniet van je koffie. Tot ziens!", "OK. Well, enjoy your coffee. See you!", "Okay. Na ja, genieß deinen Kaffee. Tschüss!", "D'accord. Bon, profite bien de ton café. À plus !"),
    "Ella dice que deberías visitar Colombia algún día. ¿Te gustaría?": g("Ze zegt dat je ooit naar Colombia moet gaan. Zou je dat willen?", "She says you should visit Colombia someday. Would you like to?", "Sie sagt, du solltest eines Tages Kolumbien besuchen. Hättest du Lust?", "Elle dit que tu devrais visiter la Colombie un jour. Ça te plairait ?"),
    "¡Qué bonito! Pues, cuando vayas, avísame. ¡Cuídate mucho!": g("Wat mooi! Nou, laat het me weten als je gaat. Doe voorzichtig!", "How lovely! Well, let me know when you go. Take care!", "Wie schön! Sag mir Bescheid, wenn du hinfährst. Pass gut auf dich auf!", "C'est beau ! Préviens-moi quand tu y vas. Prends bien soin de toi !"),
    "Vale, no pasa nada. Bueno, ya me tengo que ir. ¡Que tengas buen día!": g("Oké, geeft niets. Nou, ik moet gaan. Fijne dag!", "OK, no problem. Well, I have to go. Have a nice day!", "Okay, kein Problem. Na ja, ich muss los. Schönen Tag noch!", "D'accord, pas de souci. Bon, je dois y aller. Bonne journée !"),
    "¡Hola, bienvenidos! ¿Mesa para cuántas personas?": g("Hallo, welkom! Een tafel voor hoeveel personen?", "Hello, welcome! A table for how many people?", "Hallo, willkommen! Ein Tisch für wie viele Personen?", "Bonjour, bienvenue ! Une table pour combien de personnes ?"),
    "Muy bien, por aquí, por favor.": g("Prima, deze kant op, alstublieft.", "Very good, this way, please.", "Sehr gut, hier entlang, bitte.", "Très bien, par ici, s'il vous plaît."),
    "Vale... Siéntense donde quieran. Ahora les traigo la carta. ¡Que disfruten!": g("Oké... Ga zitten waar je wilt. Ik breng zo de kaart. Eet smakelijk!", "OK... Sit wherever you like. I'll bring the menu now. Enjoy!", "Okay... Setzt euch, wo ihr wollt. Ich bringe gleich die Karte. Guten Appetit!", "D'accord... Installez-vous où vous voulez. Je vous apporte la carte. Bon appétit !"),
    "Aquí tienen la carta. ¿Qué van a tomar de beber?": g("Hier is de kaart. Wat willen jullie drinken?", "Here's the menu. What would you like to drink?", "Hier ist die Karte. Was möchtet ihr trinken?", "Voici la carte. Qu'est-ce que vous prenez à boire ?"),
    "¡Perfecto! Ahora mismo se lo traigo.": g("Prima! Ik breng het meteen.", "Perfect! I'll bring it right away.", "Perfekt! Ich bringe es sofort.", "Parfait ! Je vous l'apporte tout de suite."),
    "Vale. Ahora la traigo. ¡Que disfruten!": g("Oké. Ik breng het zo. Eet smakelijk!", "OK. I'll bring it now. Enjoy!", "Okay. Ich bringe es gleich. Guten Appetit!", "D'accord. Je l'apporte. Bon appétit !"),
    "¿Y para comer? Hoy el plato del día es paella.": g("En om te eten? Vandaag is de dagschotel paella.", "And to eat? Today's dish of the day is paella.", "Und zum Essen? Heute ist das Tagesgericht Paella.", "Et à manger ? Aujourd'hui, le plat du jour, c'est la paella."),
    "¡Excelente elección! Enseguida sale. ¡Buen provecho!": g("Uitstekende keuze! Het komt eraan. Eet smakelijk!", "Excellent choice! It's coming right up. Enjoy your meal!", "Ausgezeichnete Wahl! Kommt gleich. Guten Appetit!", "Excellent choix ! Ça arrive tout de suite. Bon appétit !"),
    "Vale, miren la carta con calma. ¡Que disfruten!": g("Oké, kijk rustig op de kaart. Eet smakelijk!", "OK, take your time with the menu. Enjoy!", "Okay, schaut in Ruhe in die Karte. Guten Appetit!", "D'accord, regardez la carte tranquillement. Bon appétit !"),
    "¡Hola de nuevo! Me acuerdo de ustedes. Vinieron la semana pasada, ¿verdad?": g("Hallo, daar zijn jullie weer! Ik herinner me jullie. Jullie waren hier vorige week, toch?", "Hello again! I remember you. You came last week, didn't you?", "Hallo, schön, euch wiederzusehen! Ich erinnere mich an euch. Ihr wart letzte Woche hier, oder?", "Re-bonjour ! Je me souviens de vous. Vous êtes venus la semaine dernière, non ?"),
    "¡Claro que sí! Para ustedes, la mejor mesa.": g("Natuurlijk! Voor jullie de beste tafel.", "Of course! For you, the best table.", "Natürlich! Für euch der beste Tisch.", "Bien sûr ! Pour vous, la meilleure table."),
    "Ah, vale. Bueno, siéntense donde quieran. ¡Que disfruten!": g("O, oké. Nou, ga zitten waar je wilt. Eet smakelijk!", "Oh, OK. Well, sit wherever you like. Enjoy!", "Ach so. Na ja, setzt euch, wo ihr wollt. Guten Appetit!", "Ah, d'accord. Bon, installez-vous où vous voulez. Bon appétit !"),
    "Hoy cocina mi padre. Hace un arroz negro buenísimo, con la receta de mi abuela.": g("Vandaag kookt mijn vader. Hij maakt een heerlijke zwarte rijst, met het recept van mijn oma.", "Today my father is cooking. He makes a wonderful black rice, with my grandmother's recipe.", "Heute kocht mein Vater. Er macht einen super leckeren schwarzen Reis, nach dem Rezept meiner Oma.", "Aujourd'hui, c'est mon père qui cuisine. Il fait un riz noir délicieux, avec la recette de ma grand-mère."),
    "¡A mi padre le va a encantar oír eso!": g("Dat zal mijn vader geweldig vinden om te horen!", "My father will love to hear that!", "Das wird meinen Vater sehr freuen!", "Mon père va adorer entendre ça !"),
    "Bueno... aquí tienen la carta. ¡Que disfruten!": g("Nou... hier is de kaart. Eet smakelijk!", "Well... here's the menu. Enjoy!", "Na ja... hier ist die Karte. Guten Appetit!", "Bon... voici la carte. Bon appétit !"),
    "¿Y de beber? Tenemos un vino blanco de la zona que va muy bien con el arroz.": g("En om te drinken? We hebben een witte wijn uit de streek die heel goed bij de rijst past.", "And to drink? We have a local white wine that goes very well with the rice.", "Und zu trinken? Wir haben einen Weißwein aus der Gegend, der sehr gut zum Reis passt.", "Et à boire ? On a un vin blanc de la région qui va très bien avec le riz."),
    "Muy buena elección.": g("Heel goede keuze.", "Very good choice.", "Sehr gute Wahl.", "Très bon choix."),
    "Vale, ahora la traigo. ¡Que disfruten!": g("Oké, ik breng het zo. Eet smakelijk!", "OK, I'll bring it now. Enjoy!", "Okay, ich bringe es gleich. Guten Appetit!", "D'accord, je l'apporte. Bon appétit !"),
    "Aquí tienen. ¿Es una ocasión especial?": g("Alstublieft. Is het een speciale gelegenheid?", "Here you are. Is it a special occasion?", "Bitte schön. Ist es ein besonderer Anlass?", "Voilà. C'est une occasion spéciale ?"),
    "¡Felicidades! Luego les traigo un postre de la casa. ¡Buen provecho!": g("Gefeliciteerd! Straks breng ik jullie een toetje van het huis. Eet smakelijk!", "Congratulations! Later I'll bring you a dessert on the house. Enjoy your meal!", "Herzlichen Glückwunsch! Nachher bringe ich euch einen Nachtisch aufs Haus. Guten Appetit!", "Félicitations ! Tout à l'heure, je vous apporte un dessert offert par la maison. Bon appétit !"),
    "Ah, vale. Pues buen provecho.": g("O, oké. Nou, eet smakelijk.", "Oh, OK. Well, enjoy your meal.", "Ach so. Na dann, guten Appetit.", "Ah, d'accord. Eh bien, bon appétit."),
    "Hola, ¿ya lo tienes todo?": g("Hoi, heb je alles?", "Hi, have you got everything?", "Hallo, hast du alles?", "Salut, tu as tout ?"),
    "A ver... son dieciocho euros con cincuenta.": g("Even kijken... dat is achttien euro vijftig.", "Let's see... that's eighteen euros fifty.", "Mal sehen... das macht achtzehn Euro fünfzig.", "Voyons... ça fait dix-huit euros cinquante."),
    "Vale. Son dieciocho con cincuenta. Que te vaya bien.": g("Oké. Dat is achttien vijftig. Het ga je goed.", "OK. That's eighteen fifty. All the best.", "Okay. Das macht achtzehn fünfzig. Alles Gute.", "D'accord. Ça fait dix-huit cinquante. Bonne continuation."),
    "¿Vas a pagar con tarjeta o en efectivo?": g("Betaal je met de kaart of contant?", "Are you paying by card or in cash?", "Zahlst du mit Karte oder bar?", "Tu paies par carte ou en espèces ?"),
    "Sí, claro. Acércalo aquí, por favor.": g("Ja, natuurlijk. Houd hem hier maar tegenaan.", "Yes, of course. Hold it up here, please.", "Ja, klar. Halt es bitte hier dran.", "Oui, bien sûr. Approche-le ici, s'il te plaît."),
    "Vale, ahí tienes el datáfono. Hasta luego.": g("Oké, daar is het pinapparaat. Tot ziens.", "OK, there's the card machine. Bye.", "Okay, da ist das Kartenlesegerät. Tschüss.", "D'accord, voilà le terminal. Au revoir."),
    "Listo, ya está pagado. ¿Quieres el recibo?": g("Klaar, het is betaald. Wil je het bonnetje?", "Done, it's paid. Do you want the receipt?", "Fertig, es ist bezahlt. Möchtest du den Kassenbon?", "C'est bon, c'est payé. Tu veux le ticket ?"),
    "Aquí tienes el recibo y la bolsa. ¡Que tengas buen día!": g("Hier is je bonnetje en het tasje. Fijne dag!", "Here's your receipt and the bag. Have a nice day!", "Hier sind dein Kassenbon und die Tüte. Schönen Tag noch!", "Voilà ton ticket et le sac. Bonne journée !"),
    "Vale. Hasta luego.": g("Oké. Tot ziens.", "OK. Bye.", "Okay. Tschüss.", "D'accord. Au revoir."),
    "¡Hola! Otra vez por aquí. ¿Qué tal todo?": g("Hoi! Ben je er weer? Hoe gaat het?", "Hi! Back again? How's everything?", "Hallo! Mal wieder hier? Wie geht's?", "Salut ! Encore par ici ? Comment ça va ?"),
    "Uf, bastante. Los sábados viene todo el barrio.": g("Pff, behoorlijk. Op zaterdag komt de hele buurt.", "Phew, quite a lot. On Saturdays the whole neighbourhood comes.", "Puh, ziemlich viel. Samstags kommt das ganze Viertel.", "Ouf, pas mal. Le samedi, tout le quartier vient."),
    "Me alegro. Bueno, son dieciocho con cincuenta. Que te vaya bien.": g("Fijn. Nou, dat is achttien vijftig. Het ga je goed.", "Glad to hear it. Well, that's eighteen fifty. All the best.", "Das freut mich. Na ja, das macht achtzehn fünfzig. Alles Gute.", "Tant mieux. Bon, ça fait dix-huit cinquante. Bonne continuation."),
    "Son veintidós euros. Ah, ¿te llevas también el pan? Hoy está recién hecho.": g("Dat is tweeëntwintig euro. O, neem je het brood ook mee? Het is vandaag vers gebakken.", "That's twenty-two euros. Oh, are you taking the bread too? It's freshly baked today.", "Das macht zweiundzwanzig Euro. Ach, nimmst du das Brot auch mit? Es ist heute frisch gebacken.", "Ça fait vingt-deux euros. Ah, tu prends aussi le pain ? Il est tout frais aujourd'hui."),
    "Lo hace mi mujer cada mañana. Entonces son veintitrés con veinte.": g("Mijn vrouw bakt het elke ochtend. Dan wordt het drieëntwintig twintig.", "My wife makes it every morning. So that's twenty-three twenty.", "Meine Frau backt es jeden Morgen. Dann macht das dreiundzwanzig zwanzig.", "C'est ma femme qui le fait chaque matin. Alors ça fait vingt-trois vingt."),
    "Vale. Son veintidós. Hasta luego.": g("Oké. Dat is tweeëntwintig. Tot ziens.", "OK. That's twenty-two. Bye.", "Okay. Das macht zweiundzwanzig. Tschüss.", "D'accord. Ça fait vingt-deux. Au revoir."),
    "¿Pagas con tarjeta o en efectivo? Hoy el datáfono va un poco lento.": g("Betaal je met de kaart of contant? Het pinapparaat is vandaag een beetje traag.", "Are you paying by card or cash? The card machine is a bit slow today.", "Zahlst du mit Karte oder bar? Das Kartengerät ist heute etwas langsam.", "Tu paies par carte ou en espèces ? Le terminal est un peu lent aujourd'hui."),
    "Perfecto. Aquí tienes el cambio: un euro con ochenta.": g("Prima. Hier is je wisselgeld: een euro tachtig.", "Perfect. Here's your change: one euro eighty.", "Perfekt. Hier ist dein Wechselgeld: ein Euro achtzig.", "Parfait. Voilà ta monnaie : un euro quatre-vingts."),
    "Vale... a ver si funciona. Ya está. Hasta luego.": g("Oké... eens kijken of het werkt. Klaar. Tot ziens.", "OK... let's see if it works. Done. Bye.", "Okay... mal sehen, ob es geht. Fertig. Tschüss.", "D'accord... voyons si ça marche. C'est bon. Au revoir."),
    "Oye, tú no eres de aquí, ¿verdad? Hablas muy bien español.": g("Zeg, jij komt niet van hier, toch? Je spreekt heel goed Spaans.", "Hey, you're not from here, are you? You speak Spanish very well.", "Sag mal, du bist nicht von hier, oder? Du sprichst sehr gut Spanisch.", "Dis, tu n'es pas d'ici, non ? Tu parles très bien espagnol."),
    "¡Pues se nota que practicas! Nos vemos la semana que viene. ¡Cuídate!": g("Nou, je merkt dat je oefent! Tot volgende week. Doe voorzichtig!", "Well, you can tell you practise! See you next week. Take care!", "Man merkt, dass du übst! Bis nächste Woche. Pass auf dich auf!", "Eh bien, ça se voit que tu t'entraînes ! À la semaine prochaine. Prends soin de toi !"),
    "Ah, vale. Bueno, que tengas buen día.": g("O, oké. Nou, fijne dag.", "Oh, OK. Well, have a nice day.", "Ach so. Na dann, schönen Tag noch.", "Ah, d'accord. Eh bien, bonne journée."),
    "Buenas noches. ¿En qué puedo ayudarle?": g("Goedenavond. Waarmee kan ik u helpen?", "Good evening. How can I help you?", "Guten Abend. Wie kann ich Ihnen helfen?", "Bonsoir. Comment puis-je vous aider ?"),
    "Un momento, por favor... Sí, aquí está.": g("Een momentje, alstublieft... Ja, hier is het.", "One moment, please... Yes, here it is.", "Einen Moment, bitte... Ja, hier ist sie.", "Un instant, s'il vous plaît... Oui, la voici."),
    "¿Reserva? Bueno... cuando tenga el nombre, me avisa. Que tenga buena noche.": g("Reservering? Nou... als u de naam hebt, laat u het me weten. Prettige avond.", "Reservation? Well... when you have the name, let me know. Have a good evening.", "Reservierung? Na ja... wenn Sie den Namen haben, sagen Sie Bescheid. Schönen Abend noch.", "Une réservation ? Bon... quand vous aurez le nom, dites-le-moi. Bonne soirée."),
    "Una habitación doble. ¿Me deja su pasaporte, por favor?": g("Een tweepersoonskamer. Mag ik uw paspoort, alstublieft?", "A double room. May I have your passport, please?", "Ein Doppelzimmer. Darf ich Ihren Pass sehen, bitte?", "Une chambre double. Vous me donnez votre passeport, s'il vous plaît ?"),
    "Gracias. Ya está.": g("Dank u. Klaar.", "Thank you. All done.", "Danke. Fertig.", "Merci. C'est fait."),
    "Gracias... Aquí tiene la llave. Que tenga buena noche.": g("Dank u... Hier is de sleutel. Prettige avond.", "Thank you... Here's the key. Have a good evening.", "Danke... Hier ist der Schlüssel. Schönen Abend noch.", "Merci... Voici la clé. Bonne soirée."),
    "Habitación 214. El desayuno es de siete a diez.": g("Kamer 214. Het ontbijt is van zeven tot tien.", "Room 214. Breakfast is from seven to ten.", "Zimmer 214. Frühstück gibt es von sieben bis zehn.", "Chambre 214. Le petit-déjeuner est de sept à dix heures."),
    "Sí, la contraseña está en la llave. ¡Que descanse y que tenga buena noche!": g("Ja, het wachtwoord staat op de sleutel. Rust lekker uit en een prettige avond!", "Yes, the password is on the key. Rest well and have a good evening!", "Ja, das Passwort steht auf dem Schlüssel. Ruhen Sie sich gut aus, schönen Abend!", "Oui, le mot de passe est sur la clé. Reposez-vous bien et bonne soirée !"),
    "Bueno, que tenga buena noche.": g("Nou, prettige avond.", "Well, have a good evening.", "Na dann, schönen Abend noch.", "Bon, bonne soirée."),
    "Buenas noches. ¿En qué puedo ayudarle? Llega tarde, ¿ha tenido un viaje largo?": g("Goedenavond. Waarmee kan ik u helpen? U komt laat aan, hebt u een lange reis gehad?", "Good evening. How can I help you? You're arriving late, have you had a long journey?", "Guten Abend. Wie kann ich Ihnen helfen? Sie kommen spät an, hatten Sie eine lange Reise?", "Bonsoir. Comment puis-je vous aider ? Vous arrivez tard, vous avez fait un long voyage ?"),
    "Me alegro de que haya llegado bien. A ver... sí, aquí está.": g("Fijn dat u goed bent aangekomen. Even kijken... ja, hier is het.", "I'm glad you arrived safely. Let's see... yes, here it is.", "Schön, dass Sie gut angekommen sind. Mal sehen... ja, hier ist sie.", "Je suis contente que vous ayez fait bon voyage. Voyons... oui, la voici."),
    "Ah, vale. Bueno, aquí tiene la llave. Que tenga buena noche.": g("O, oké. Nou, hier is de sleutel. Prettige avond.", "Oh, OK. Well, here's the key. Have a good evening.", "Ach so. Na ja, hier ist der Schlüssel. Schönen Abend noch.", "Ah, d'accord. Bon, voici la clé. Bonne soirée."),
    "¿Me deja su pasaporte, por favor? Veo que es de los Países Bajos. Mi hija estudia en Ámsterdam.": g("Mag ik uw paspoort, alstublieft? Ik zie dat u uit Nederland komt. Mijn dochter studeert in Amsterdam.", "May I have your passport, please? I see you're from the Netherlands. My daughter studies in Amsterdam.", "Darf ich Ihren Pass sehen, bitte? Ich sehe, Sie kommen aus den Niederlanden. Meine Tochter studiert in Amsterdam.", "Vous me donnez votre passeport, s'il vous plaît ? Je vois que vous venez des Pays-Bas. Ma fille fait ses études à Amsterdam."),
    "Arquitectura. Está encantada, aunque dice que llueve mucho.": g("Architectuur. Ze vindt het geweldig, al zegt ze dat het veel regent.", "Architecture. She loves it, although she says it rains a lot.", "Architektur. Sie ist begeistert, auch wenn sie sagt, dass es viel regnet.", "L'architecture. Elle adore, même si elle dit qu'il pleut beaucoup."),
    "Gracias. Aquí tiene la llave. Que tenga buena noche.": g("Dank u. Hier is de sleutel. Prettige avond.", "Thank you. Here's the key. Have a good evening.", "Danke. Hier ist der Schlüssel. Schönen Abend noch.", "Merci. Voici la clé. Bonne soirée."),
    "Le he dado una habitación con vistas al mar. Es la más tranquila.": g("Ik heb u een kamer met uitzicht op zee gegeven. Het is de rustigste.", "I've given you a room with a sea view. It's the quietest one.", "Ich habe Ihnen ein Zimmer mit Meerblick gegeben. Es ist das ruhigste.", "Je vous ai donné une chambre avec vue sur la mer. C'est la plus calme."),
    "No hay de qué. El desayuno es de siete a diez, en la terraza.": g("Graag gedaan. Het ontbijt is van zeven tot tien, op het terras.", "You're welcome. Breakfast is from seven to ten, on the terrace.", "Gern geschehen. Frühstück gibt es von sieben bis zehn, auf der Terrasse.", "Je vous en prie. Le petit-déjeuner est de sept à dix heures, sur la terrasse."),
    "Bueno, aquí tiene la llave. Que tenga buena noche.": g("Nou, hier is de sleutel. Prettige avond.", "Well, here's the key. Have a good evening.", "Na ja, hier ist der Schlüssel. Schönen Abend noch.", "Bon, voici la clé. Bonne soirée."),
    "Si necesita algo, llame a recepción. Mañana estoy aquí otra vez.": g("Als u iets nodig hebt, belt u de receptie. Morgen ben ik er weer.", "If you need anything, call reception. I'll be here again tomorrow.", "Wenn Sie etwas brauchen, rufen Sie die Rezeption an. Morgen bin ich wieder da.", "Si vous avez besoin de quelque chose, appelez la réception. Demain, je suis de nouveau là."),
    "Hasta mañana. ¡Que descanse y que tenga buena noche!": g("Tot morgen. Rust lekker uit en een prettige avond!", "See you tomorrow. Rest well and have a good evening!", "Bis morgen. Ruhen Sie sich gut aus, schönen Abend!", "À demain. Reposez-vous bien et bonne soirée !"),
    "Que tenga buena noche.": g("Prettige avond.", "Have a good evening.", "Schönen Abend noch.", "Bonne soirée."),
    "Buenos días. Siéntese, por favor. ¿Qué le pasa?": g("Goedemorgen. Gaat u zitten. Wat is er aan de hand?", "Good morning. Please sit down. What's the matter?", "Guten Morgen. Setzen Sie sich, bitte. Was fehlt Ihnen?", "Bonjour. Asseyez-vous, je vous en prie. Qu'est-ce qui ne va pas ?"),
    "Vaya, lo siento. Vamos a ver.": g("Ach, wat vervelend. We gaan even kijken.", "Oh, I'm sorry. Let's take a look.", "Oh, das tut mir leid. Schauen wir mal.", "Oh, je suis désolée. Voyons cela."),
    "Entiendo. Cuando quiera contarme más, aquí estoy. Cuídese.": g("Ik begrijp het. Als u me meer wilt vertellen, ben ik er. Pas goed op uzelf.", "I understand. When you want to tell me more, I'm here. Take care.", "Ich verstehe. Wenn Sie mir mehr erzählen möchten, bin ich da. Passen Sie auf sich auf.", "Je comprends. Quand vous voudrez m'en dire plus, je suis là. Prenez soin de vous."),
    "¿Tiene fiebre? ¿Toma algún medicamento?": g("Hebt u koorts? Gebruikt u medicijnen?", "Do you have a fever? Are you taking any medication?", "Haben Sie Fieber? Nehmen Sie Medikamente?", "Vous avez de la fièvre ? Vous prenez des médicaments ?"),
    "De acuerdo. Abra la boca, por favor... Sí, está un poco inflamada.": g("Goed. Doet u uw mond open, alstublieft... Ja, hij is een beetje ontstoken.", "All right. Open your mouth, please... Yes, it's a little inflamed.", "In Ordnung. Machen Sie bitte den Mund auf... Ja, er ist etwas entzündet.", "D'accord. Ouvrez la bouche, s'il vous plaît... Oui, elle est un peu enflammée."),
    "Bueno... tómese la temperatura en casa y vuelva si empeora. Cuídese.": g("Nou... meet thuis uw temperatuur en kom terug als het erger wordt. Pas goed op uzelf.", "Well... take your temperature at home and come back if it gets worse. Take care.", "Na ja... messen Sie zu Hause Fieber und kommen Sie wieder, wenn es schlimmer wird. Passen Sie auf sich auf.", "Bon... prenez votre température à la maison et revenez si ça empire. Prenez soin de vous."),
    "Le receto un jarabe. Tómelo tres veces al día.": g("Ik schrijf u een siroop voor. Neem die drie keer per dag.", "I'll prescribe you a syrup. Take it three times a day.", "Ich verschreibe Ihnen einen Sirup. Nehmen Sie ihn dreimal am Tag.", "Je vous prescris un sirop. Prenez-le trois fois par jour."),
    "De nada. Beba mucha agua y descanse. Que se mejore. ¡Cuídese!": g("Graag gedaan. Drink veel water en rust uit. Beterschap. Pas goed op uzelf!", "You're welcome. Drink lots of water and rest. Get well soon. Take care!", "Gern geschehen. Trinken Sie viel Wasser und ruhen Sie sich aus. Gute Besserung. Passen Sie auf sich auf!", "De rien. Buvez beaucoup d'eau et reposez-vous. Bon rétablissement. Prenez soin de vous !"),
    "Bueno, que se mejore. Cuídese.": g("Nou, beterschap. Pas goed op uzelf.", "Well, get well soon. Take care.", "Na dann, gute Besserung. Passen Sie auf sich auf.", "Bon, bon rétablissement. Prenez soin de vous."),
    "Buenos días, otra vez por aquí. ¿Cómo está? ¿Le fue bien el jarabe?": g("Goedemorgen, bent u er weer? Hoe gaat het? Hielp de siroop?", "Good morning, back again? How are you? Did the syrup help?", "Guten Morgen, wieder da? Wie geht es Ihnen? Hat der Sirup geholfen?", "Bonjour, vous revoilà ? Comment allez-vous ? Le sirop a fait effet ?"),
    "Me alegro de lo de la garganta. Vamos a ver esa tos.": g("Fijn dat het met uw keel beter gaat. Laten we naar die hoest kijken.", "I'm glad about your throat. Let's look at that cough.", "Schön, dass es dem Hals besser geht. Schauen wir uns den Husten an.", "Je suis contente pour la gorge. Voyons cette toux."),
    "¿La tos es seca o con flemas? ¿Le molesta por la noche?": g("Is het een droge hoest of een vastzittende? Hebt u er 's nachts last van?", "Is the cough dry or chesty? Does it bother you at night?", "Ist der Husten trocken oder mit Schleim? Stört er Sie nachts?", "La toux est sèche ou grasse ? Elle vous gêne la nuit ?"),
    "Vaya, eso cansa mucho. Respire hondo, por favor... Los pulmones están bien.": g("Ach, dat is erg vermoeiend. Haalt u diep adem, alstublieft... De longen zijn goed.", "Oh, that's very tiring. Take a deep breath, please... Your lungs are fine.", "Oh, das ist sehr anstrengend. Atmen Sie bitte tief ein... Die Lunge ist in Ordnung.", "Oh, c'est très fatigant. Respirez profondément, s'il vous plaît... Les poumons vont bien."),
    "Bueno... vuelva si empeora. Cuídese.": g("Nou... kom terug als het erger wordt. Pas goed op uzelf.", "Well... come back if it gets worse. Take care.", "Na ja... kommen Sie wieder, wenn es schlimmer wird. Passen Sie auf sich auf.", "Bon... revenez si ça empire. Prenez soin de vous."),
    "¿Está trabajando mucho estos días? A veces el cansancio también influye.": g("Werkt u veel de laatste tijd? Soms speelt vermoeidheid ook mee.", "Have you been working a lot lately? Sometimes tiredness plays a part too.", "Arbeiten Sie in letzter Zeit viel? Manchmal spielt auch Müdigkeit eine Rolle.", "Vous travaillez beaucoup ces jours-ci ? Parfois, la fatigue joue aussi."),
    "Es normal al principio. Intente descansar un poco más, de verdad.": g("Dat is normaal in het begin. Probeer echt wat meer te rusten.", "That's normal at the beginning. Really try to rest a bit more.", "Das ist am Anfang normal. Versuchen Sie wirklich, sich etwas mehr auszuruhen.", "C'est normal au début. Essayez vraiment de vous reposer un peu plus."),
    "Bueno, descanse. Cuídese.": g("Nou, rust goed uit. Pas goed op uzelf.", "Well, get some rest. Take care.", "Na dann, ruhen Sie sich aus. Passen Sie auf sich auf.", "Bon, reposez-vous. Prenez soin de vous."),
    "Le doy un jarabe para la tos. Si en una semana no mejora, vuelva a verme.": g("Ik geef u een hoestsiroop. Als het over een week niet beter is, komt u terug.", "I'll give you a cough syrup. If it isn't better in a week, come and see me again.", "Ich gebe Ihnen einen Hustensaft. Wenn es in einer Woche nicht besser ist, kommen Sie wieder.", "Je vous donne un sirop contre la toux. Si ça ne va pas mieux dans une semaine, revenez me voir."),
    "Perfecto. Que se mejore pronto. ¡Cuídese mucho!": g("Prima. Snel beterschap. Pas goed op uzelf!", "Perfect. Get well soon. Take good care!", "Perfekt. Gute Besserung. Passen Sie gut auf sich auf!", "Parfait. Bon rétablissement. Prenez bien soin de vous !"),
    "Que se mejore. Cuídese.": g("Beterschap. Pas goed op uzelf.", "Get well soon. Take care.", "Gute Besserung. Passen Sie auf sich auf.", "Bon rétablissement. Prenez soin de vous."),
    "Clínica dental Sonrisa, buenos días. Le atiende Sofía.": g("Tandartspraktijk Sonrisa, goedemorgen. U spreekt met Sofía.", "Sonrisa dental clinic, good morning. Sofía speaking.", "Zahnarztpraxis Sonrisa, guten Morgen. Sie sprechen mit Sofía.", "Cabinet dentaire Sonrisa, bonjour. Sofía à l'appareil."),
    "Claro, un momento, que miro la agenda.": g("Natuurlijk, een momentje, ik kijk even in de agenda.", "Of course, one moment, I'll check the diary.", "Natürlich, einen Moment, ich schaue in den Kalender.", "Bien sûr, un instant, je regarde l'agenda."),
    "¿Una cita? Bueno... llame cuando quiera y lo miramos. Que tenga buen día.": g("Een afspraak? Nou... belt u maar wanneer u wilt, dan kijken we. Fijne dag.", "An appointment? Well... call whenever you like and we'll look. Have a nice day.", "Einen Termin? Na ja... rufen Sie an, wann Sie möchten, dann schauen wir. Schönen Tag noch.", "Un rendez-vous ? Bon... rappelez quand vous voulez et on regarde. Bonne journée."),
    "¿Le va bien el jueves a las once?": g("Komt donderdag om elf uur u uit?", "Does Thursday at eleven suit you?", "Passt Ihnen Donnerstag um elf?", "Jeudi à onze heures, ça vous va ?"),
    "Sí, el viernes a las diez está libre.": g("Ja, vrijdag om tien uur is vrij.", "Yes, Friday at ten is free.", "Ja, Freitag um zehn ist frei.", "Oui, vendredi à dix heures, c'est libre."),
    "Vale... pues llame otro día y lo miramos. Que tenga buen día.": g("Oké... belt u dan een andere dag, dan kijken we. Fijne dag.", "OK... call another day then and we'll look. Have a nice day.", "Okay... dann rufen Sie an einem anderen Tag an, dann schauen wir. Schönen Tag noch.", "D'accord... rappelez un autre jour et on regarde. Bonne journée."),
    "El viernes a las diez. ¿Su nombre, por favor?": g("Vrijdag om tien uur. Uw naam, alstublieft?", "Friday at ten. Your name, please?", "Freitag um zehn. Ihr Name, bitte?", "Vendredi à dix heures. Votre nom, s'il vous plaît ?"),
    "Apuntado. Hasta el viernes, que tenga buen día.": g("Genoteerd. Tot vrijdag, fijne dag.", "Noted. See you on Friday, have a nice day.", "Notiert. Bis Freitag, schönen Tag noch.", "C'est noté. À vendredi, bonne journée."),
    "Vale, Anna. Hasta el viernes.": g("Oké, Anna. Tot vrijdag.", "OK, Anna. See you on Friday.", "Okay, Anna. Bis Freitag.", "D'accord, Anna. À vendredi."),
    "Clínica dental Sonrisa, buenos días. Le atiende Sofía. ¡Ah, es usted, Anna! ¿Qué tal está?": g("Tandartspraktijk Sonrisa, goedemorgen. U spreekt met Sofía. O, bent u het, Anna! Hoe gaat het?", "Sonrisa dental clinic, good morning. Sofía speaking. Oh, it's you, Anna! How are you?", "Zahnarztpraxis Sonrisa, guten Morgen. Sie sprechen mit Sofía. Ach, Sie sind es, Anna! Wie geht es Ihnen?", "Cabinet dentaire Sonrisa, bonjour. Sofía à l'appareil. Ah, c'est vous, Anna ! Comment allez-vous ?"),
    "Claro, ya le toca la revisión de cada seis meses. Miro la agenda.": g("Natuurlijk, het is weer tijd voor de halfjaarlijkse controle. Ik kijk in de agenda.", "Of course, it's time for your six-monthly check-up. I'll look at the diary.", "Natürlich, die halbjährliche Kontrolle ist wieder fällig. Ich schaue in den Kalender.", "Bien sûr, c'est l'heure du contrôle tous les six mois. Je regarde l'agenda."),
    "Vale... pues llame cuando quiera y lo miramos. Que tenga buen día.": g("Oké... belt u maar wanneer u wilt, dan kijken we. Fijne dag.", "OK... call whenever you like and we'll look. Have a nice day.", "Okay... rufen Sie an, wann Sie möchten, dann schauen wir. Schönen Tag noch.", "D'accord... rappelez quand vous voulez et on regarde. Bonne journée."),
    "El doctor Gómez tiene hueco el jueves a las once. ¿Le va bien?": g("Dokter Gómez heeft donderdag om elf uur plek. Komt dat u uit?", "Doctor Gómez has a slot on Thursday at eleven. Does that suit you?", "Doktor Gómez hat am Donnerstag um elf einen Termin frei. Passt Ihnen das?", "Le docteur Gómez a une place jeudi à onze heures. Ça vous va ?"),
    "A ver... el viernes a las cinco y media, ¿qué le parece?": g("Even kijken... vrijdag om half zes, wat vindt u daarvan?", "Let's see... Friday at half past five, how does that sound?", "Mal sehen... Freitag um halb sechs, was meinen Sie?", "Voyons... vendredi à dix-sept heures trente, qu'en pensez-vous ?"),
    "Muy bien. Por cierto, la última vez me contó que se iba de vacaciones. ¿Qué tal fue?": g("Heel goed. Trouwens, de vorige keer vertelde u dat u op vakantie ging. Hoe was het?", "Very good. By the way, last time you told me you were going on holiday. How was it?", "Sehr gut. Übrigens, letztes Mal haben Sie erzählt, dass Sie in Urlaub fahren. Wie war es?", "Très bien. Au fait, la dernière fois, vous m'aviez dit que vous partiez en vacances. C'était comment ?"),
    "¡Qué envidia! Me alegro mucho.": g("Wat benijd ik u! Wat fijn.", "I'm so jealous! I'm very glad.", "Wie beneidenswert! Das freut mich sehr.", "Je vous envie ! Ça me fait très plaisir."),
    "Me alegro. Bueno, le apunto. Que tenga buen día.": g("Fijn. Nou, ik zet u erin. Fijne dag.", "Glad to hear it. Well, I'll put you down. Have a nice day.", "Schön. Na ja, ich trage Sie ein. Schönen Tag noch.", "Tant mieux. Bon, je vous inscris. Bonne journée."),
    "Entonces, el viernes a las cinco y media. Le mando un mensaje el día antes para recordárselo.": g("Dan vrijdag om half zes. Ik stuur u de dag ervoor een bericht als herinnering.", "So, Friday at half past five. I'll send you a message the day before to remind you.", "Also Freitag um halb sechs. Ich schicke Ihnen am Tag davor eine Nachricht zur Erinnerung.", "Donc vendredi à dix-sept heures trente. Je vous envoie un message la veille pour vous le rappeler."),
    "¡Hasta el viernes! Que tenga buen día.": g("Tot vrijdag! Fijne dag.", "See you on Friday! Have a nice day.", "Bis Freitag! Schönen Tag noch.", "À vendredi ! Bonne journée."),
    "Hasta el viernes.": g("Tot vrijdag.", "See you on Friday.", "Bis Freitag.", "À vendredi."),
    "Buenas tardes. Museo de la Ciudad, ¿dígame?": g("Goedemiddag. Stadsmuseum, zegt u het maar?", "Good afternoon. City Museum, how can I help?", "Guten Tag. Stadtmuseum, was kann ich für Sie tun?", "Bonjour. Musée de la Ville, je vous écoute ?"),
    "Mañana abrimos a las diez.": g("Morgen gaan we om tien uur open.", "Tomorrow we open at ten.", "Morgen öffnen wir um zehn.", "Demain, nous ouvrons à dix heures."),
    "El horario está en la puerta del museo. Que tenga buena tarde.": g("De openingstijden staan op de deur van het museum. Prettige middag.", "The opening hours are on the museum door. Have a good afternoon.", "Die Öffnungszeiten stehen an der Tür des Museums. Schönen Nachmittag noch.", "Les horaires sont sur la porte du musée. Bon après-midi."),
    "¿Quiere saber algo más?": g("Wilt u nog iets weten?", "Would you like to know anything else?", "Möchten Sie noch etwas wissen?", "Vous voulez savoir autre chose ?"),
    "Cerramos a las ocho de la tarde. Los lunes está cerrado.": g("We sluiten om acht uur 's avonds. Op maandag zijn we dicht.", "We close at eight in the evening. On Mondays it's closed.", "Wir schließen um acht Uhr abends. Montags ist geschlossen.", "Nous fermons à vingt heures. Le lundi, c'est fermé."),
    "Vale. Que tenga buena tarde.": g("Oké. Prettige middag.", "OK. Have a good afternoon.", "Okay. Schönen Nachmittag noch.", "D'accord. Bon après-midi."),
    "Los domingos la entrada es gratis desde las cinco.": g("Op zondag is de toegang gratis vanaf vijf uur.", "On Sundays entry is free from five o'clock.", "Sonntags ist der Eintritt ab fünf Uhr frei.", "Le dimanche, l'entrée est gratuite à partir de dix-sept heures."),
    "Perfecto, le esperamos. ¡Que tenga buena tarde!": g("Prima, we verwachten u. Prettige middag!", "Perfect, we'll expect you. Have a good afternoon!", "Perfekt, wir erwarten Sie. Schönen Nachmittag!", "Parfait, nous vous attendons. Bon après-midi !"),
    "Bueno, que tenga buena tarde.": g("Nou, prettige middag.", "Well, have a good afternoon.", "Na dann, schönen Nachmittag noch.", "Bon, bon après-midi."),
    "Buenas tardes, Museo de la Ciudad. Soy Pablo, ¿en qué le puedo ayudar?": g("Goedemiddag, Stadsmuseum. U spreekt met Pablo, waarmee kan ik u helpen?", "Good afternoon, City Museum. This is Pablo, how can I help you?", "Guten Tag, Stadtmuseum. Hier ist Pablo, wie kann ich Ihnen helfen?", "Bonjour, Musée de la Ville. Pablo à l'appareil, comment puis-je vous aider ?"),
    "Sí, mañana abrimos a las diez.": g("Ja, morgen gaan we om tien uur open.", "Yes, tomorrow we open at ten.", "Ja, morgen öffnen wir um zehn.", "Oui, demain, nous ouvrons à dix heures."),
    "¿Viene con niños o con un grupo? Lo digo por la entrada.": g("Komt u met kinderen of met een groep? Ik vraag het vanwege de toegangsprijs.", "Are you coming with children or a group? I'm asking because of the ticket price.", "Kommen Sie mit Kindern oder mit einer Gruppe? Ich frage wegen des Eintritts.", "Vous venez avec des enfants ou en groupe ? Je demande pour le prix d'entrée."),
    "Sí, los mayores de sesenta y cinco pagan la mitad.": g("Ja, 65-plussers betalen de helft.", "Yes, people over sixty-five pay half.", "Ja, Personen über fünfundsechzig zahlen die Hälfte.", "Oui, les plus de soixante-cinq ans paient la moitié."),
    "Vale. Pues que tenga buena tarde.": g("Oké. Nou, prettige middag.", "OK. Well, have a good afternoon.", "Okay. Na dann, schönen Nachmittag noch.", "D'accord. Eh bien, bon après-midi."),
    "¿A su madre le gusta la pintura? Ahora tenemos una exposición de Sorolla.": g("Houdt uw moeder van schilderkunst? We hebben nu een tentoonstelling van Sorolla.", "Does your mother like painting? We have a Sorolla exhibition at the moment.", "Mag Ihre Mutter Malerei? Wir haben gerade eine Ausstellung von Sorolla.", "Votre mère aime la peinture ? Nous avons en ce moment une exposition de Sorolla."),
    "¡Qué bien! Entonces vengan pronto: a primera hora hay menos gente.": g("Wat leuk! Komt u dan vroeg: in het eerste uur is het rustiger.", "How nice! Then come early: there are fewer people first thing.", "Wie schön! Dann kommen Sie früh: In der ersten Stunde ist weniger los.", "Super ! Alors venez tôt : à la première heure, il y a moins de monde."),
    "Bueno, ya verán. Que tenga buena tarde.": g("Nou, u ziet wel. Prettige middag.", "Well, you'll see. Have a good afternoon.", "Na ja, Sie werden sehen. Schönen Nachmittag noch.", "Bon, vous verrez. Bon après-midi."),
    "Cerramos a las ocho, pero la exposición cierra media hora antes. ¿Necesita algo más?": g("We sluiten om acht uur, maar de tentoonstelling sluit een half uur eerder. Hebt u nog iets nodig?", "We close at eight, but the exhibition closes half an hour earlier. Do you need anything else?", "Wir schließen um acht, aber die Ausstellung schließt eine halbe Stunde früher. Brauchen Sie noch etwas?", "Nous fermons à vingt heures, mais l'exposition ferme une demi-heure plus tôt. Vous avez besoin d'autre chose ?"),
    "Un placer. Que disfruten mucho de la visita. ¡Que tenga buena tarde!": g("Graag gedaan. Veel plezier bij het bezoek. Prettige middag!", "My pleasure. Enjoy your visit. Have a good afternoon!", "Gern geschehen. Viel Spaß beim Besuch. Schönen Nachmittag!", "Avec plaisir. Profitez bien de la visite. Bon après-midi !"),
    "¡Hola! Vienes por la habitación, ¿verdad? Pasa, pasa.": g("Hoi! Je komt voor de kamer, toch? Kom binnen, kom binnen.", "Hi! You've come about the room, right? Come in, come in.", "Hallo! Du kommst wegen des Zimmers, oder? Komm rein, komm rein.", "Salut ! Tu viens pour la chambre, c'est ça ? Entre, entre."),
    "Claro, es esta de aquí. Tiene mucha luz.": g("Natuurlijk, het is deze hier. Er is veel licht.", "Of course, it's this one here. It gets lots of light.", "Klar, es ist dieses hier. Es ist sehr hell.", "Bien sûr, c'est celle-ci. Elle a beaucoup de lumière."),
    "Vale... bueno, si te interesa, me escribes. ¡Que te vaya bien!": g("Oké... nou, als je interesse hebt, stuur je me een bericht. Het ga je goed!", "OK... well, if you're interested, send me a message. All the best!", "Okay... na ja, wenn du Interesse hast, schreib mir. Alles Gute!", "D'accord... bon, si ça t'intéresse, écris-moi. Bonne continuation !"),
    "Son cuatrocientos euros al mes, con agua y luz incluidas.": g("Het is vierhonderd euro per maand, inclusief water en stroom.", "It's four hundred euros a month, water and electricity included.", "Es kostet vierhundert Euro im Monat, Wasser und Strom inklusive.", "C'est quatre cents euros par mois, eau et électricité comprises."),
    "Sí, el wifi también está incluido.": g("Ja, de wifi is ook inbegrepen.", "Yes, the wifi is included too.", "Ja, das WLAN ist auch inklusive.", "Oui, le wifi est compris aussi."),
    "Bueno, es el precio. Piénsalo y me dices. ¡Que te vaya bien!": g("Nou, dat is de prijs. Denk erover na en laat het me weten. Het ga je goed!", "Well, that's the price. Think about it and let me know. All the best!", "Na ja, das ist der Preis. Überleg es dir und sag mir Bescheid. Alles Gute!", "Bon, c'est le prix. Réfléchis et dis-moi. Bonne continuation !"),
    "¿Cuándo te gustaría entrar a vivir?": g("Wanneer zou je erin willen?", "When would you like to move in?", "Wann möchtest du einziehen?", "Quand est-ce que tu aimerais emménager ?"),
    "¡Perfecto! El uno de marzo te espero con las llaves. ¡Hasta pronto!": g("Prima! Op één maart sta ik klaar met de sleutels. Tot gauw!", "Perfect! On the first of March I'll be waiting with the keys. See you soon!", "Perfekt! Am ersten März warte ich mit den Schlüsseln auf dich. Bis bald!", "Parfait ! Le premier mars, je t'attends avec les clés. À bientôt !"),
    "Vale, ya me dirás. ¡Que te vaya bien!": g("Oké, laat het me maar weten. Het ga je goed!", "OK, let me know. All the best!", "Okay, sag mir dann Bescheid. Alles Gute!", "D'accord, tu me diras. Bonne continuation !"),
    "¡Hola! Tú me escribiste por la habitación, ¿no? Pasa. Yo soy Martina.": g("Hoi! Jij hebt me geschreven over de kamer, toch? Kom binnen. Ik ben Martina.", "Hi! You wrote to me about the room, didn't you? Come in. I'm Martina.", "Hallo! Du hast mir wegen des Zimmers geschrieben, oder? Komm rein. Ich bin Martina.", "Salut ! C'est toi qui m'as écrit pour la chambre, non ? Entre. Moi, c'est Martina."),
    "Igualmente. Ven, te enseño el piso.": g("Insgelijks. Kom, ik laat je het appartement zien.", "Likewise. Come, I'll show you the flat.", "Gleichfalls. Komm, ich zeige dir die Wohnung.", "Moi aussi. Viens, je te fais visiter l'appartement."),
    "Vivo aquí con mi gata, Luna. ¿Te gustan los animales?": g("Ik woon hier met mijn kat, Luna. Hou je van dieren?", "I live here with my cat, Luna. Do you like animals?", "Ich wohne hier mit meiner Katze Luna. Magst du Tiere?", "J'habite ici avec ma chatte, Luna. Tu aimes les animaux ?"),
    "¡Qué bien! Luna es muy tranquila, ya verás.": g("Wat fijn! Luna is heel rustig, je zult het zien.", "Great! Luna is very calm, you'll see.", "Wie schön! Luna ist sehr ruhig, du wirst sehen.", "Super ! Luna est très calme, tu verras."),
    "Ah, vale... Bueno, piénsalo y me dices. ¡Que te vaya bien!": g("O, oké... Nou, denk erover na en laat het me weten. Het ga je goed!", "Oh, OK... Well, think about it and let me know. All the best!", "Ach so... Na ja, überleg es dir und sag mir Bescheid. Alles Gute!", "Ah, d'accord... Bon, réfléchis et dis-moi. Bonne continuation !"),
    "¿Y a qué te dedicas? Yo soy enfermera y a veces trabajo de noche.": g("En wat voor werk doe je? Ik ben verpleegkundige en werk soms 's nachts.", "And what do you do for work? I'm a nurse and sometimes I work nights.", "Und was machst du beruflich? Ich bin Krankenschwester und arbeite manchmal nachts.", "Et tu fais quoi dans la vie ? Moi, je suis infirmière et parfois je travaille de nuit."),
    "¡Perfecto, entonces nos vamos a entender muy bien!": g("Perfect, dan gaan we het heel goed met elkaar vinden!", "Perfect, then we'll get along really well!", "Perfekt, dann werden wir uns sehr gut verstehen!", "Parfait, alors on va très bien s'entendre !"),
    "Ah, vale. Bueno, piénsalo y me escribes. ¡Que te vaya bien!": g("O, oké. Nou, denk erover na en stuur me een bericht. Het ga je goed!", "Oh, OK. Well, think about it and message me. All the best!", "Ach so. Na ja, überleg es dir und schreib mir. Alles Gute!", "Ah, d'accord. Bon, réfléchis et écris-moi. Bonne continuation !"),
    "Son cuatrocientos euros al mes, todo incluido. ¿Qué te parece?": g("Het is vierhonderd euro per maand, alles inbegrepen. Wat vind je ervan?", "It's four hundred euros a month, everything included. What do you think?", "Es kostet vierhundert Euro im Monat, alles inklusive. Was meinst du?", "C'est quatre cents euros par mois, tout compris. Qu'est-ce que tu en penses ?"),
    "¡Claro! Te espero el uno de marzo con las llaves. Hasta pronto, ¡cuídate!": g("Natuurlijk! Op één maart sta ik klaar met de sleutels. Tot gauw, doe voorzichtig!", "Of course! I'll be waiting with the keys on the first of March. See you soon, take care!", "Klar! Am ersten März warte ich mit den Schlüsseln. Bis bald, pass auf dich auf!", "Bien sûr ! Je t'attends le premier mars avec les clés. À bientôt, prends soin de toi !"),
    "Claro, sin prisa. Ya me dirás. ¡Que te vaya bien!": g("Natuurlijk, geen haast. Laat het me maar weten. Het ga je goed!", "Of course, no rush. Let me know. All the best!", "Klar, keine Eile. Sag mir dann Bescheid. Alles Gute!", "Bien sûr, rien ne presse. Tu me diras. Bonne continuation !"),
    "¡Hola! El sábado hago una cena en casa. ¿Vienes?": g("Hoi! Zaterdag geef ik een etentje bij mij thuis. Kom je?", "Hi! On Saturday I'm having a dinner at my place. Are you coming?", "Hallo! Am Samstag mache ich ein Abendessen bei mir. Kommst du?", "Salut ! Samedi, je fais un dîner chez moi. Tu viens ?"),
    "¡Genial! A las nueve.": g("Super! Om negen uur.", "Great! At nine.", "Super! Um neun.", "Génial ! À vingt et une heures."),
    "Vale, ya me dirás. ¡Nos vemos!": g("Oké, laat het me maar weten. Tot ziens!", "OK, let me know. See you!", "Okay, sag mir Bescheid. Bis dann!", "D'accord, tu me diras. À plus !"),
    "¿Puedes traer algo? Una bebida o un postre.": g("Kun je iets meenemen? Iets te drinken of een toetje.", "Can you bring something? A drink or a dessert.", "Kannst du etwas mitbringen? Ein Getränk oder einen Nachtisch.", "Tu peux apporter quelque chose ? Une boisson ou un dessert."),
    "¡Me encanta el chocolate!": g("Ik ben dol op chocolade!", "I love chocolate!", "Ich liebe Schokolade!", "J'adore le chocolat !"),
    "Bueno, ya veremos. ¡Nos vemos!": g("Nou, we zien wel. Tot ziens!", "Well, we'll see. See you!", "Na ja, mal sehen. Bis dann!", "Bon, on verra. À plus !"),
    "Vivo en la calle Luna, número doce, tercer piso.": g("Ik woon in de calle Luna, nummer twaalf, derde verdieping.", "I live at calle Luna, number twelve, third floor.", "Ich wohne in der Calle Luna, Nummer zwölf, dritter Stock.", "J'habite calle Luna, numéro douze, au troisième étage."),
    "¡A ti! Hasta el sábado. ¡Cuídate!": g("Jij bedankt! Tot zaterdag. Doe voorzichtig!", "Thank you! See you on Saturday. Take care!", "Ich danke dir! Bis Samstag. Pass auf dich auf!", "Merci à toi ! À samedi. Prends soin de toi !"),
    "Vale. Hasta el sábado.": g("Oké. Tot zaterdag.", "OK. See you on Saturday.", "Okay. Bis Samstag.", "D'accord. À samedi."),
    "¡Hola! Te quería preguntar una cosa. El sábado es mi cumpleaños y hago una cena en casa. ¿Vienes?": g("Hoi! Ik wilde je iets vragen. Zaterdag ben ik jarig en ik geef een etentje thuis. Kom je?", "Hi! I wanted to ask you something. Saturday is my birthday and I'm having a dinner at home. Are you coming?", "Hallo! Ich wollte dich etwas fragen. Am Samstag habe ich Geburtstag und mache ein Abendessen zu Hause. Kommst du?", "Salut ! Je voulais te demander quelque chose. Samedi, c'est mon anniversaire et je fais un dîner à la maison. Tu viens ?"),
    "¡Gracias! A las nueve.": g("Dank je! Om negen uur.", "Thanks! At nine.", "Danke! Um neun.", "Merci ! À vingt et une heures."),
    "Va a venir mi familia también. Mi madre tiene muchas ganas de conocerte, le he hablado mucho de ti.": g("Mijn familie komt ook. Mijn moeder wil je heel graag leren kennen, ik heb haar veel over je verteld.", "My family is coming too. My mother really wants to meet you, I've told her a lot about you.", "Meine Familie kommt auch. Meine Mutter freut sich sehr, dich kennenzulernen, ich habe ihr viel von dir erzählt.", "Ma famille vient aussi. Ma mère a très envie de te rencontrer, je lui ai beaucoup parlé de toi."),
    "Te va a encantar, es muy simpática.": g("Je gaat haar geweldig vinden, ze is heel aardig.", "You'll love her, she's very nice.", "Du wirst sie mögen, sie ist sehr nett.", "Tu vas l'adorer, elle est très sympa."),
    "Bueno... ya me dirás si vienes. ¡Nos vemos!": g("Nou... laat me maar weten of je komt. Tot ziens!", "Well... let me know if you're coming. See you!", "Na ja... sag mir Bescheid, ob du kommst. Bis dann!", "Bon... tu me diras si tu viens. À plus !"),
    "¿Hay algo que no comas? Mi madre va a hacer tamales.": g("Is er iets wat je niet eet? Mijn moeder gaat tamales maken.", "Is there anything you don't eat? My mother is going to make tamales.", "Gibt es etwas, das du nicht isst? Meine Mutter macht Tamales.", "Il y a quelque chose que tu ne manges pas ? Ma mère va faire des tamales."),
    "¡Pues ya verás! Los de mi madre son los mejores de México.": g("Nou, je zult het zien! Die van mijn moeder zijn de beste van Mexico.", "Well, you'll see! My mother's are the best in Mexico.", "Na, du wirst sehen! Die von meiner Mutter sind die besten in Mexiko.", "Eh bien, tu verras ! Ceux de ma mère sont les meilleurs du Mexique."),
    "Bueno, ya me dirás. ¡Nos vemos!": g("Nou, laat het me maar weten. Tot ziens!", "Well, let me know. See you!", "Na ja, sag mir Bescheid. Bis dann!", "Bon, tu me diras. À plus !"),
    "Vivo en la calle Luna, número doce. Si te pierdes, me llamas.": g("Ik woon in de calle Luna, nummer twaalf. Als je verdwaalt, bel je me.", "I live at calle Luna, number twelve. If you get lost, call me.", "Ich wohne in der Calle Luna, Nummer zwölf. Wenn du dich verläufst, ruf mich an.", "J'habite calle Luna, numéro douze. Si tu te perds, tu m'appelles."),
    "¡Qué detalle! Unas flores le van a encantar. Hasta el sábado, ¡cuídate!": g("Wat attent! Bloemen vindt ze vast geweldig. Tot zaterdag, doe voorzichtig!", "How thoughtful! She'll love some flowers. See you on Saturday, take care!", "Wie aufmerksam! Über Blumen freut sie sich bestimmt. Bis Samstag, pass auf dich auf!", "Quelle délicate attention ! Des fleurs, elle va adorer. À samedi, prends soin de toi !"),
    "¡Hola! ¿Me puedes hacer una foto, por favor?": g("Hoi! Kun je een foto van me maken, alsjeblieft?", "Hi! Can you take a photo of me, please?", "Hallo! Kannst du bitte ein Foto von mir machen?", "Salut ! Tu peux me prendre en photo, s'il te plaît ?"),
    "¡Sí, perfecto! Gracias.": g("Ja, perfect! Dank je.", "Yes, perfect! Thanks.", "Ja, perfekt! Danke.", "Oui, parfait ! Merci."),
    "Gracias... Bueno, ¡que disfrutes del viaje!": g("Dank je... Nou, geniet van je reis!", "Thanks... Well, enjoy your trip!", "Danke... Na ja, genieß die Reise!", "Merci... Bon, profite bien du voyage !"),
    "¿Eres turista también? ¿De dónde eres?": g("Ben jij ook toerist? Waar kom je vandaan?", "Are you a tourist too? Where are you from?", "Bist du auch im Urlaub hier? Woher kommst du?", "Tu es touriste aussi ? Tu viens d'où ?"),
    "Yo soy de Argentina, de Córdoba.": g("Ik kom uit Argentinië, uit Córdoba.", "I'm from Argentina, from Córdoba.", "Ich komme aus Argentinien, aus Córdoba.", "Moi, je viens d'Argentine, de Córdoba."),
    "Ah, vale. Bueno, ¡que disfrutes del viaje!": g("O, oké. Nou, geniet van je reis!", "Oh, OK. Well, enjoy your trip!", "Ach so. Na ja, genieß die Reise!", "Ah, d'accord. Bon, profite bien du voyage !"),
    "¿Qué has visto hasta ahora? ¿Algo que me recomiendes?": g("Wat heb je tot nu toe gezien? Iets wat je me aanraadt?", "What have you seen so far? Anything you'd recommend?", "Was hast du bisher gesehen? Etwas, das du mir empfiehlst?", "Qu'est-ce que tu as vu jusqu'ici ? Quelque chose à me conseiller ?"),
    "¡Gracias, voy mañana! ¡Que disfrutes del viaje, chao!": g("Bedankt, ik ga morgen! Geniet van je reis, doei!", "Thanks, I'll go tomorrow! Enjoy your trip, bye!", "Danke, ich gehe morgen hin! Genieß die Reise, tschau!", "Merci, j'y vais demain ! Profite bien du voyage, ciao !"),
    "Vale. Bueno, ¡que disfrutes del viaje!": g("Oké. Nou, geniet van je reis!", "OK. Well, enjoy your trip!", "Okay. Na ja, genieß die Reise!", "D'accord. Bon, profite bien du voyage !"),
    "¡Hola! Perdona, ¿me puedes hacer una foto? Es para mi abuela, siempre quiso venir aquí.": g("Hoi! Sorry, kun je een foto van me maken? Het is voor mijn oma, ze wilde hier altijd al naartoe.", "Hi! Sorry, can you take a photo of me? It's for my grandmother, she always wanted to come here.", "Hallo! Entschuldige, kannst du ein Foto von mir machen? Es ist für meine Oma, sie wollte immer hierherkommen.", "Salut ! Pardon, tu peux me prendre en photo ? C'est pour ma grand-mère, elle a toujours voulu venir ici."),
    "¡Sí, perfecto! Muchas gracias.": g("Ja, perfect! Heel erg bedankt.", "Yes, perfect! Thank you so much.", "Ja, perfekt! Vielen Dank.", "Oui, parfait ! Merci beaucoup."),
    "Mi abuela nació en este pueblo, pero se fue a Argentina de joven. Yo vengo a conocer sus calles.": g("Mijn oma is in dit dorp geboren, maar ging jong naar Argentinië. Ik kom haar straten leren kennen.", "My grandmother was born in this village, but went to Argentina when she was young. I've come to get to know her streets.", "Meine Oma ist in diesem Dorf geboren, aber als junge Frau nach Argentinien gegangen. Ich komme, um ihre Straßen kennenzulernen.", "Ma grand-mère est née dans ce village, mais elle est partie en Argentine quand elle était jeune. Je viens découvrir ses rues."),
    "¡Sí, esta mañana! Todavía está la puerta azul de la que me hablaba.": g("Ja, vanochtend! De blauwe deur waar ze me over vertelde is er nog steeds.", "Yes, this morning! The blue door she used to tell me about is still there.", "Ja, heute Morgen! Die blaue Tür, von der sie mir erzählt hat, ist immer noch da.", "Oui, ce matin ! La porte bleue dont elle me parlait est toujours là."),
    "Sí... Bueno, ¡que disfrutes del viaje!": g("Ja... Nou, geniet van je reis!", "Yes... Well, enjoy your trip!", "Ja... Na ja, genieß die Reise!", "Oui... Bon, profite bien du voyage !"),
    "Me emocioné mucho. ¿Y tú viajas con alguien?": g("Ik was erg ontroerd. En reis jij met iemand?", "I was very moved. And are you travelling with someone?", "Ich war sehr gerührt. Und reist du mit jemandem?", "J'étais très ému. Et toi, tu voyages avec quelqu'un ?"),
    "¡Qué bien! Viajar con amigos es lo mejor.": g("Wat leuk! Reizen met vrienden is het allerleukste.", "How nice! Travelling with friends is the best.", "Wie schön! Mit Freunden zu reisen ist das Beste.", "Super ! Voyager avec des amis, c'est ce qu'il y a de mieux."),
    "Oye, esta noche hay música en la plaza. Si quieren, nos vemos allí.": g("Zeg, vanavond is er muziek op het plein. Als jullie willen, zien we elkaar daar.", "Hey, there's music in the square tonight. If you'd like, we can meet there.", "Du, heute Abend gibt es Musik auf dem Platz. Wenn ihr wollt, sehen wir uns dort.", "Dis, ce soir il y a de la musique sur la place. Si vous voulez, on se retrouve là-bas."),
    "A las nueve. ¡Nos vemos allí! Cuídate.": g("Om negen uur. Tot daar! Doe voorzichtig.", "At nine. See you there! Take care.", "Um neun. Wir sehen uns dort! Pass auf dich auf.", "À vingt et une heures. On se voit là-bas ! Prends soin de toi."),
    "Vale, sin problema. ¡Que disfrutes del viaje!": g("Oké, geen probleem. Geniet van je reis!", "OK, no problem. Enjoy your trip!", "Okay, kein Problem. Genieß die Reise!", "D'accord, pas de souci. Profite bien du voyage !"),
    "¡Buenos días! Qué calor hace hoy, ¿eh?": g("Goedemorgen! Wat is het warm vandaag, hè?", "Good morning! It's so hot today, isn't it?", "Guten Morgen! Ist das heiß heute, was?", "Bonjour ! Qu'est-ce qu'il fait chaud aujourd'hui, hein ?"),
    "¡Madre mía! Habrá que ir a la playa.": g("Lieve hemel! Dan moeten we maar naar het strand.", "Goodness me! We'll have to go to the beach.", "Meine Güte! Dann muss man wohl an den Strand.", "Mon Dieu ! Il va falloir aller à la plage."),
    "Bueno... ¡que tengas buen día!": g("Nou... fijne dag!", "Well... have a nice day!", "Na ja... schönen Tag noch!", "Bon... bonne journée !"),
    "¿Vas a trabajar o tienes el día libre?": g("Ga je werken of heb je een vrije dag?", "Are you going to work or do you have the day off?", "Gehst du arbeiten oder hast du frei?", "Tu vas travailler ou tu as ta journée ?"),
    "¡Qué suerte! El parque está precioso ahora.": g("Wat een geluk! Het park is nu prachtig.", "Lucky you! The park is beautiful right now.", "Was für ein Glück! Der Park ist gerade wunderschön.", "Quelle chance ! Le parc est magnifique en ce moment."),
    "Vale. Pues ¡que tengas buen día!": g("Oké. Nou, fijne dag!", "OK. Well, have a nice day!", "Okay. Na dann, schönen Tag noch!", "D'accord. Eh bien, bonne journée !"),
    "Bueno, este es mi piso. ¡Que tengas un buen día!": g("Nou, dit is mijn verdieping. Fijne dag!", "Well, this is my floor. Have a nice day!", "So, das ist mein Stockwerk. Schönen Tag noch!", "Bon, c'est mon étage. Bonne journée !"),
    "¡Hasta luego! Nos vemos.": g("Tot straks! We zien elkaar.", "See you later! See you around.", "Bis später! Wir sehen uns.", "À plus tard ! On se voit."),
    "Adiós, que te vaya bien.": g("Dag, het ga je goed.", "Bye, all the best.", "Tschüss, alles Gute.", "Au revoir, bonne continuation."),
    "¡Buenos días! ¿Qué tal? Hace días que no te veo.": g("Goedemorgen! Hoe is het? Ik heb je in dagen niet gezien.", "Good morning! How are things? I haven't seen you for days.", "Guten Morgen! Wie geht's? Ich habe dich seit Tagen nicht gesehen.", "Bonjour ! Ça va ? Ça fait des jours que je ne t'ai pas vue."),
    "¡Ah, por eso! Ya decía yo.": g("O, daarom! Dat dacht ik al.", "Oh, that's why! I thought so.", "Ach, deshalb! Hab ich mir schon gedacht.", "Ah, c'est pour ça ! Je me disais bien."),
    "Me alegro. Bueno, ¡que tengas buen día!": g("Fijn. Nou, fijne dag!", "Glad to hear it. Well, have a nice day!", "Das freut mich. Na ja, schönen Tag noch!", "Tant mieux. Bon, bonne journée !"),
    "¿Y cómo están tus padres? ¿Todo bien por allí?": g("En hoe gaat het met je ouders? Alles goed daar?", "And how are your parents? Everything all right there?", "Und wie geht es deinen Eltern? Alles gut dort?", "Et comment vont tes parents ? Tout va bien là-bas ?"),
    "¡Qué bien! A disfrutar de la vida.": g("Wat fijn! Lekker genieten van het leven.", "How lovely! Time to enjoy life.", "Wie schön! Jetzt das Leben genießen.", "Super ! Place à la belle vie."),
    "Oye, mientras no estabas regué tus plantas del balcón. Espero que no te importe.": g("Zeg, terwijl je weg was heb ik je planten op het balkon water gegeven. Ik hoop dat je dat niet erg vindt.", "Hey, while you were away I watered your balcony plants. I hope you don't mind.", "Du, während du weg warst, habe ich deine Balkonpflanzen gegossen. Ich hoffe, das ist okay.", "Dis, pendant ton absence, j'ai arrosé tes plantes du balcon. J'espère que ça ne te dérange pas."),
    "¡No es nada! Para eso están los vecinos.": g("Het is niets! Daar zijn buren voor.", "It's nothing! That's what neighbours are for.", "Das ist doch nichts! Dafür sind Nachbarn da.", "Ce n'est rien ! C'est à ça que servent les voisins."),
    "Por cierto, el domingo hago churros. Si quieres, pásate a merendar.": g("Trouwens, zondag bak ik churros. Als je zin hebt, kom je langs voor een hapje.", "By the way, on Sunday I'm making churros. If you like, come round for an afternoon snack.", "Übrigens, am Sonntag mache ich Churros. Wenn du willst, komm zum Kaffee vorbei.", "Au fait, dimanche je fais des churros. Si tu veux, passe pour le goûter."),
    "¡Perfecto! Hasta el domingo. ¡Cuídate!": g("Perfect! Tot zondag. Doe voorzichtig!", "Perfect! See you on Sunday. Take care!", "Perfekt! Bis Sonntag. Pass auf dich auf!", "Parfait ! À dimanche. Prends soin de toi !"),
    "Vale, ya me dirás. ¡Que tengas buen día!": g("Oké, laat het me maar weten. Fijne dag!", "OK, let me know. Have a nice day!", "Okay, sag mir Bescheid. Schönen Tag noch!", "D'accord, tu me diras. Bonne journée !"),
    "Buenos días. Siéntese, por favor. Gracias por venir.": g("Goedemorgen. Gaat u zitten. Bedankt voor uw komst.", "Good morning. Please sit down. Thank you for coming.", "Guten Morgen. Setzen Sie sich, bitte. Danke, dass Sie gekommen sind.", "Bonjour. Asseyez-vous, je vous en prie. Merci d'être là."),
    "Es un placer.": g("Graag gedaan.", "It's a pleasure.", "Sehr gern.", "C'est un plaisir."),
    "Hola... Bueno, hoy le haré pocas preguntas. Gracias por venir, que tenga buen día.": g("Hallo... Nou, vandaag stel ik u maar een paar vragen. Bedankt voor uw komst, fijne dag.", "Hello... Well, I'll only ask you a few questions today. Thank you for coming, have a nice day.", "Hallo... Na ja, heute stelle ich Ihnen nur wenige Fragen. Danke, dass Sie gekommen sind, schönen Tag noch.", "Bonjour... Bon, je vous poserai peu de questions aujourd'hui. Merci d'être là, bonne journée."),
    "Hábleme un poco de usted. ¿Qué experiencia tiene?": g("Vertelt u eens iets over uzelf. Welke ervaring hebt u?", "Tell me a little about yourself. What experience do you have?", "Erzählen Sie mir etwas über sich. Welche Erfahrung haben Sie?", "Parlez-moi un peu de vous. Quelle expérience avez-vous ?"),
    "Muy interesante. Eso nos viene muy bien.": g("Heel interessant. Daar hebben we veel aan.", "Very interesting. That's very useful to us.", "Sehr interessant. Das kommt uns sehr gelegen.", "Très intéressant. Ça nous est très utile."),
    "Entiendo. Bueno, gracias por venir. Le llamaremos. Que tenga buen día.": g("Ik begrijp het. Nou, bedankt voor uw komst. We bellen u. Fijne dag.", "I understand. Well, thank you for coming. We'll call you. Have a nice day.", "Ich verstehe. Na ja, danke, dass Sie gekommen sind. Wir rufen Sie an. Schönen Tag noch.", "Je comprends. Bon, merci d'être là. Nous vous appellerons. Bonne journée."),
    "¿Por qué quiere trabajar con nosotros?": g("Waarom wilt u bij ons werken?", "Why do you want to work with us?", "Warum möchten Sie bei uns arbeiten?", "Pourquoi voulez-vous travailler avec nous ?"),
    "Muy bien. Le llamaremos esta semana. Gracias por venir y que tenga buen día.": g("Heel goed. We bellen u deze week. Bedankt voor uw komst en een fijne dag.", "Very good. We'll call you this week. Thank you for coming and have a nice day.", "Sehr gut. Wir rufen Sie diese Woche an. Danke, dass Sie gekommen sind, und einen schönen Tag.", "Très bien. Nous vous appellerons cette semaine. Merci d'être là et bonne journée."),
    "Entiendo... Bueno, gracias por venir. Que tenga buen día.": g("Ik begrijp het... Nou, bedankt voor uw komst. Fijne dag.", "I understand... Well, thank you for coming. Have a nice day.", "Ich verstehe... Na ja, danke, dass Sie gekommen sind. Schönen Tag noch.", "Je comprends... Bon, merci d'être là. Bonne journée."),
    "Buenos días. Siéntese, por favor. ¿Ha encontrado bien la oficina?": g("Goedemorgen. Gaat u zitten. Hebt u het kantoor goed kunnen vinden?", "Good morning. Please sit down. Did you find the office all right?", "Guten Morgen. Setzen Sie sich, bitte. Haben Sie das Büro gut gefunden?", "Bonjour. Asseyez-vous, je vous en prie. Vous avez trouvé le bureau sans problème ?"),
    "Me alegro. Es un placer conocerle.": g("Fijn. Leuk u te ontmoeten.", "Good. It's a pleasure to meet you.", "Schön. Es freut mich, Sie kennenzulernen.", "Tant mieux. Ravi de vous rencontrer."),
    "Bien... Bueno, hoy le haré pocas preguntas. Gracias por venir, que tenga buen día.": g("Goed... Nou, vandaag stel ik u maar een paar vragen. Bedankt voor uw komst, fijne dag.", "Right... Well, I'll only ask you a few questions today. Thank you for coming, have a nice day.", "Gut... Na ja, heute stelle ich Ihnen nur wenige Fragen. Danke, dass Sie gekommen sind, schönen Tag noch.", "Bien... Bon, je vous poserai peu de questions aujourd'hui. Merci d'être là, bonne journée."),
    "He leído en su currículum que vivió en los Países Bajos y ahora en España. ¿Qué le trajo aquí?": g("Ik heb in uw cv gelezen dat u in Nederland hebt gewoond en nu in Spanje. Wat bracht u hierheen?", "I read in your CV that you lived in the Netherlands and now in Spain. What brought you here?", "Ich habe in Ihrem Lebenslauf gelesen, dass Sie in den Niederlanden gelebt haben und jetzt in Spanien. Was hat Sie hierhergeführt?", "J'ai lu dans votre CV que vous avez vécu aux Pays-Bas et maintenant en Espagne. Qu'est-ce qui vous a fait venir ici ?"),
    "Le entiendo perfectamente. Yo también me mudé aquí por amor a esta ciudad.": g("Dat begrijp ik helemaal. Ik ben zelf ook hierheen verhuisd uit liefde voor deze stad.", "I understand completely. I also moved here out of love for this city.", "Das verstehe ich vollkommen. Ich bin auch aus Liebe zu dieser Stadt hierhergezogen.", "Je vous comprends parfaitement. Moi aussi, je suis venu ici par amour pour cette ville."),
    "Cuénteme una situación difícil en el trabajo y cómo la resolvió.": g("Vertel me over een moeilijke situatie op het werk en hoe u die hebt opgelost.", "Tell me about a difficult situation at work and how you solved it.", "Erzählen Sie mir von einer schwierigen Situation bei der Arbeit und wie Sie sie gelöst haben.", "Racontez-moi une situation difficile au travail et comment vous l'avez résolue."),
    "Muy bien. Escuchar es lo más importante en este trabajo.": g("Heel goed. Luisteren is het belangrijkste in dit werk.", "Very good. Listening is the most important thing in this job.", "Sehr gut. Zuhören ist das Wichtigste in diesem Job.", "Très bien. Écouter, c'est le plus important dans ce métier."),
    "¿Tiene alguna pregunta para nosotros?": g("Hebt u nog vragen voor ons?", "Do you have any questions for us?", "Haben Sie noch Fragen an uns?", "Avez-vous des questions à nous poser ?"),
    "Buena pregunta. Se lo explico ahora mismo... Le llamaremos el viernes. Gracias por venir y que tenga buen día.": g("Goede vraag. Ik leg het u meteen uit... We bellen u vrijdag. Bedankt voor uw komst en een fijne dag.", "Good question. I'll explain right away... We'll call you on Friday. Thank you for coming and have a nice day.", "Gute Frage. Ich erkläre es Ihnen gleich... Wir rufen Sie am Freitag an. Danke, dass Sie gekommen sind, und einen schönen Tag.", "Bonne question. Je vous explique tout de suite... Nous vous appellerons vendredi. Merci d'être là et bonne journée."),
    "De acuerdo. Gracias por venir. Que tenga buen día.": g("Goed. Bedankt voor uw komst. Fijne dag.", "All right. Thank you for coming. Have a nice day.", "In Ordnung. Danke, dass Sie gekommen sind. Schönen Tag noch.", "D'accord. Merci d'être là. Bonne journée."),
    "¿Perdona? ¿Qué quieres decir?": g("Pardon? Wat bedoel je?", "Sorry? What do you mean?", "Wie bitte? Was meinst du?", "Pardon ? Qu'est-ce que tu veux dire ?"),
    "¿Estás bien? ¿Todo bien contigo?": g("Gaat het goed met je? Alles in orde?", "Are you OK? Is everything all right?", "Geht es dir gut? Alles in Ordnung?", "Ça va ? Tout va bien ?"),
    "Bueno, cuídate mucho. Hasta luego.": g("Nou, doe goed voorzichtig. Tot ziens.", "Well, take good care. See you.", "Na ja, pass gut auf dich auf. Bis dann.", "Bon, prends bien soin de toi. À plus tard."),
    "¿Perdone? ¿Qué quiere decir?": g("Pardon? Wat bedoelt u?", "Sorry? What do you mean?", "Wie bitte? Was meinen Sie?", "Pardon ? Que voulez-vous dire ?"),
    "¿Se encuentra bien? ¿Todo bien?": g("Gaat het goed met u? Alles in orde?", "Are you all right? Is everything OK?", "Geht es Ihnen gut? Alles in Ordnung?", "Vous allez bien ? Tout va bien ?"),
    "Bueno, cuídese mucho. Que tenga buen día.": g("Nou, pas goed op uzelf. Fijne dag.", "Well, take good care. Have a nice day.", "Na ja, passen Sie gut auf sich auf. Schönen Tag noch.", "Bon, prenez bien soin de vous. Bonne journée.")
  };
  function vertaling(es) { return Object.prototype.hasOwnProperty.call(VERTALING, es) ? VERTALING[es] : null; }

  // ---------- Hulpfuncties (los te testen) ----------
  function scene(id) { for (var i = 0; i < SCENES.length; i++) if (SCENES[i].id === id) return SCENES[i]; return null; }
  function volgendeScene(id) { for (var i = 0; i < SCENES.length; i++) if (SCENES[i].id === id) return SCENES[(i + 1) % SCENES.length]; return SCENES[0]; }

  // ---------- Niveaus en voortgang ----------
  // Elk gesprek heeft twee niveaus: 1 = Basis (eenvoudig, met vertaling), 2 = Verdieping (persoonlijker, vertaling op aanvraag).
  // Haal je Basis (75% goed en tot het eind), dan krijg je de volgende keer Verdieping.
  // Lukt Verdieping niet, dan ga je terug naar Basis. Haal je Verdieping, dan is het gesprek voltooid.
  var NIVEAUS = [
    { n: 1, naam: { nl: "Basis", en: "Basic", de: "Grundstufe", fr: "Base" } },
    { n: 2, naam: { nl: "Verdieping", en: "Deeper", de: "Vertiefung", fr: "Approfondissement" } }
  ];
  function leeg() { return { keer: 0, beste: 0, gehaald: false }; }
  // Stand van één gesprek. Leest ook de oudere opslag (versie, behaald, score, keer) van vóór de niveaus.
  function stand(opslag, id) {
    var r = opslag && opslag[id];
    var st = { niveau: MIN_VERS, voltooid: false, n1: leeg(), n2: leeg(), keer: 0 };
    if (!r) return st;
    if (r.n1 || r.n2) {
      st.n1 = r.n1 || leeg(); st.n2 = r.n2 || leeg();
    } else {
      var oud = { keer: r.keer || 0, beste: r.score || 0, gehaald: !!r.behaald };
      if (r.versie === MAX_VERS) { st.n1 = { keer: 0, beste: 100, gehaald: true }; st.n2 = oud; }
      else st.n1 = oud;
    }
    st.keer = st.n1.keer + st.n2.keer;
    // Het niveau volgt het laatste gesprek: gehaald = Verdieping, niet gehaald = terug naar Basis
    st.niveau = r.behaald ? MAX_VERS : MIN_VERS;
    st.voltooid = !!st.n2.gehaald;
    return st;
  }
  // Niveau dat je nu krijgt
  function versie(opslag, id) { return stand(opslag, id).niveau; }

  // Resultaat van een gesprek: afgerond = je bent tot het eind gekomen op het goede pad
  function resultaat(goed, totaal, afgerond) {
    var score = totaal ? goed / totaal : 0;
    return { goed: goed, totaal: totaal, score: score, behaald: !!afgerond && totaal > 0 && score >= DREMPEL };
  }

  function bijwerken(opslag, id, res, vers) {
    var nw = {};
    Object.keys(opslag || {}).forEach(function (k) { nw[k] = opslag[k]; });
    var st = stand(opslag, id), pct = Math.round(res.score * 100);
    var nv = vers === MAX_VERS ? "n2" : "n1";
    var oud = st[nv];
    st[nv] = { keer: oud.keer + 1, beste: Math.max(oud.beste, pct), gehaald: oud.gehaald || res.behaald };
    nw[id] = { versie: vers, behaald: res.behaald, score: pct, keer: st.n1.keer + st.n2.keer, n1: st.n1, n2: st.n2 };
    return nw;
  }

  // Eén gesprek wissen: je begint weer op Basis
  function reset(opslag, id) {
    var nw = {};
    Object.keys(opslag || {}).forEach(function (k) { if (k !== id) nw[k] = opslag[k]; });
    return nw;
  }

  // Totale voortgang: elk gesprek telt twee stappen (Basis en Verdieping)
  function voortgang(opslag) {
    var v = { stappen: 0, totaal: SCENES.length * NIVEAUS.length, voltooid: 0, gestart: 0, verdieping: 0 };
    SCENES.forEach(function (sc) {
      var st = stand(opslag, sc.id);
      if (st.n1.gehaald) v.stappen++;
      if (st.n2.gehaald) v.stappen++;
      if (st.voltooid) v.voltooid++;
      if (st.keer) v.gestart++;
      if (st.niveau === MAX_VERS) v.verdieping++;
    });
    return v;
  }

  // Wat de partner na jouw reactie zegt. verder = er volgt nog een beurt (alleen bij een goede reactie)
  function reactie(sc, vers, beurt, opt) {
    var lijnen = opt.k === "fout" ? (sc.u ? SLUIT_FOUT_U : SLUIT_FOUT).slice() : (opt.r || []).slice();
    var volgende = opt.k === "goed" && beurt + 1 < sc.versies[vers].length;
    return { lijnen: lijnen, verder: volgende };
  }

  // Tijd in ms waarin de partner "is aan het typen…" voordat de tekst verschijnt.
  // Goed: langer typen (de reactie is ook langer). Matig: snel en kort. Fout: een korte pauze.
  function vertraging(tekst, k) {
    var n = String(tekst || "").length;
    if (k === "goed") return Math.min(4200, 1200 + n * 42);
    if (k === "matig") return Math.min(1300, 380 + n * 12);
    if (k === "fout") return Math.min(2400, 800 + n * 26);
    return Math.min(3000, 900 + n * 28);   // de vraag van de partner zelf
  }

  // Schudt de drie reacties, zodat de positie geen aanwijzing is
  function schud(arr, rnd) {
    var a = arr.slice(), r = rnd || Math.random;
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  return {
    SCENES: SCENES, SLUIT_FOUT: SLUIT_FOUT, SLUIT_FOUT_U: SLUIT_FOUT_U, DREMPEL: DREMPEL,
    scene: scene, volgendeScene: volgendeScene, versie: versie, resultaat: resultaat, bijwerken: bijwerken,
    NIVEAUS: NIVEAUS, stand: stand, voortgang: voortgang, reset: reset, vertaling: vertaling, VERTALING: VERTALING,
    reactie: reactie, vertraging: vertraging, schud: schud
  };
})();
if (typeof module !== "undefined") module.exports = OEFEN;
