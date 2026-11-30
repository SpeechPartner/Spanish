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
          { p: "¿De dónde eres? Yo soy de Bogotá, pero vivo en Madrid desde hace cinco años.", opts: [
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
          { p: "Son veinticuatro euros. El tren sale a las diez y cuarto del andén tres.", opts: [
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
          { p: "Siga todo recto por esta calle y, en el semáforo, gire a la izquierda.", opts: [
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
          { p: "Una habitación doble para tres noches. ¿Me deja su pasaporte, por favor?", opts: [
            o("Claro, aquí tiene mi pasaporte.", "goed", g("Natuurlijk, hier is mijn paspoort.", "Of course, here is my passport.", "Natürlich, hier ist mein Pass.", "Bien sûr, voici mon passeport."), ["Gracias. Ya está."]),
            o("Toma.", "matig", g("Hier.", "Here.", "Hier.", "Tiens."), ["Gracias... Aquí tiene la llave. Que tenga buena noche."]),
            o("Mi pasaporte nada en el mar.", "fout", g("Mijn paspoort zwemt in de zee.", "My passport swims in the sea.", "Mein Pass schwimmt im Meer.", "Mon passeport nage dans la mer."))
          ] },
          { p: "Su habitación es la 214, en la segunda planta. El desayuno es de siete a diez.", opts: [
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
          { p: "Le receto un jarabe. Tómelo tres veces al día, después de comer.", opts: [
            o("Tres veces al día, después de comer. Muchas gracias, doctora.", "goed", g("Drie keer per dag, na het eten. Hartelijk dank, dokter.", "Three times a day, after meals. Thank you very much, doctor.", "Dreimal am Tag, nach dem Essen. Vielen Dank, Frau Doktor.", "Trois fois par jour, après les repas. Merci beaucoup, docteur."), ["De nada. Beba mucha agua y descanse. Que se mejore. ¡Cuídese!"]),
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
          { p: "Entonces, el viernes a las diez. ¿Me dice su nombre, por favor?", opts: [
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
          { p: "Y los domingos la entrada es gratis a partir de las cinco.", opts: [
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
          { p: "¡Hola! Oye, el sábado hago una cena en mi casa. ¿Te vienes?", opts: [
            o("¡Qué bien! Sí, me encantaría. ¿A qué hora?", "goed", g("Wat leuk! Ja, heel graag. Hoe laat?", "How nice! Yes, I'd love to. What time?", "Wie schön! Ja, sehr gern. Um wie viel Uhr?", "Super ! Oui, avec plaisir. À quelle heure ?"), ["¡Genial! A las nueve."]),
            o("Quizás.", "matig", g("Misschien.", "Maybe.", "Vielleicht.", "Peut-être."), ["Vale, ya me dirás. ¡Nos vemos!"]),
            o("El sábado es mi gato.", "fout", g("Zaterdag is mijn kat.", "Saturday is my cat.", "Samstag ist meine Katze.", "Samedi est mon chat."))
          ] },
          { p: "¿Puedes traer algo? Una bebida o un postre, lo que quieras.", opts: [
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

  // ---------- Hulpfuncties (los te testen) ----------
  function scene(id) { for (var i = 0; i < SCENES.length; i++) if (SCENES[i].id === id) return SCENES[i]; return null; }
  function volgendeScene(id) { for (var i = 0; i < SCENES.length; i++) if (SCENES[i].id === id) return SCENES[(i + 1) % SCENES.length]; return SCENES[0]; }

  // Versie die je nu krijgt: diep (2) na een gehaald gesprek, anders oppervlakkig (1)
  function versie(opslag, id) {
    var r = opslag && opslag[id];
    return r && r.behaald ? MAX_VERS : MIN_VERS;
  }

  // Resultaat van een gesprek: afgerond = je bent tot het eind gekomen op het goede pad
  function resultaat(goed, totaal, afgerond) {
    var score = totaal ? goed / totaal : 0;
    return { goed: goed, totaal: totaal, score: score, behaald: !!afgerond && totaal > 0 && score >= DREMPEL };
  }

  function bijwerken(opslag, id, res, vers) {
    var nw = {};
    Object.keys(opslag || {}).forEach(function (k) { nw[k] = opslag[k]; });
    var oud = nw[id] || {};
    nw[id] = { versie: vers, behaald: res.behaald, score: Math.round(res.score * 100), keer: (oud.keer || 0) + 1 };
    return nw;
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
    reactie: reactie, vertraging: vertraging, schud: schud
  };
})();
if (typeof module !== "undefined") module.exports = OEFEN;
