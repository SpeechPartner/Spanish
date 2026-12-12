// Oefenen: chatgesprekken met een gesprekspartner (alleen Spaans, offline, geen taalmodel).
// Elk gesprek heeft twee versies: 1 = oppervlakkig, 2 = persoonlijker en dieper. Per beurt zijn er drie reacties:
// goed (het gesprek gaat verder), matig (de partner raakt uitgeblust en rondt af) en fout (de partner vraagt wat je bedoelt,
// of het goed gaat, en sluit respectvol af). De moeilijkheid volgt het resultaat: wie een gesprek haalt, krijgt de diepere versie.
// Los: node tests/test-oefenen.js   ·   Wordt ook aangeroepen door tests/run-tests.js.
var OEFEN = (function () {
  var TAAL = "es";   // taal van de gesprekken in deze app (de andere apps krijgen hun eigen taal van tests/maak_oefenen.js)
  // Vaste afsluiting na een foute reactie: de partner vraagt wat je bedoelt, of het goed gaat, en sluit respectvol af
  var SLUIT_FOUT = ["¿Perdona? ¿Qué quieres decir?", "¿Estás bien? ¿Todo bien contigo?", "Bueno, cuídate mucho. Hasta luego."];
  // Zelfde afsluiting in de beleefdheidsvorm (usted), voor formele gesprekken zoals bij de dokter of een sollicitatie
  var SLUIT_FOUT_U = ["¿Perdone? ¿Qué quiere decir?", "¿Se encuentra bien? ¿Todo bien?", "Bueno, cuídese mucho. Que tenga un buen día."];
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
            o("Me llamo Anna. ¡Mucho gusto, Lucía!", "goed", { nl: "Ik heet Anna. Leuk je te ontmoeten, Lucía!", en: "My name is Anna. Nice to meet you, Lucía!", de: "Ich heiße Anna. Freut mich, Lucía!", fr: "Je m'appelle Anna. C'est un plaisir, Lucía !" }, ["¡Igualmente! Qué bonito nombre."]),
            o("Hola.", "matig", { nl: "Hallo.", en: "Hi.", de: "Hallo.", fr: "Salut." }, ["Ah, vale. Bueno, ya me tengo que ir. ¡Que tengas un buen día!"]),
            o("Yo soy el pan de la cocina.", "fout", { nl: "Ik ben het brood in de keuken.", en: "I am the bread in the kitchen.", de: "Ich bin das Brot in der Küche.", fr: "Je suis le pain de la cuisine." })
          ] },
          { p: "¿De dónde eres? Yo soy de Bogotá.", opts: [
            o("Soy de Utrecht, en Países Bajos.", "goed", { nl: "Ik kom uit Utrecht, in Nederland.", en: "I'm from Utrecht, in the Netherlands.", de: "Ich komme aus Utrecht, in den Niederlanden.", fr: "Je viens d'Utrecht, aux Pays-Bas." }, ["¡Qué bonito! Yo nunca he estado en Utrecht."]),
            o("Holanda.", "matig", { nl: "Nederland.", en: "The Netherlands.", de: "Die Niederlande.", fr: "Les Pays-Bas." }, ["Ah, vale. Bueno, me tengo que ir. ¡Hasta luego!"]),
            o("Yo soy de la luna y tengo café.", "fout", { nl: "Ik kom van de maan en ik heb koffie.", en: "I'm from the moon and I have coffee.", de: "Ich komme vom Mond und habe Kaffee.", fr: "Je viens de la lune et j'ai du café." })
          ] },
          { p: "¿Y qué te gusta hacer en tu tiempo libre?", opts: [
            o("Me gusta andar en bici y cocinar.", "goed", { nl: "Ik fiets graag en ik kook graag.", en: "I like cycling and cooking.", de: "Ich fahre gern Rad und koche gern.", fr: "J'aime faire du vélo et cuisiner." }, ["¡Qué chévere! Yo también cocino mucho. Tenemos que hablar más otro día. ¡Cuídate!"]),
            o("Nada especial.", "matig", { nl: "Niets bijzonders.", en: "Nothing special.", de: "Nichts Besonderes.", fr: "Rien de spécial." }, ["Ah, vale... bueno, ya me voy. ¡Que tengas un buen día!"]),
            o("Me gusta la mesa de mi casa.", "fout", { nl: "Ik hou van de tafel in mijn huis.", en: "I like the table in my house.", de: "Ich mag den Tisch in meinem Haus.", fr: "J'aime la table de ma maison." })
          ] }
        ],
        2: [
          { p: "¡Hola! Soy Lucía. ¿Cómo te llamas? Me alegra conocerte.", opts: [
            o("Me llamo Anna. Mucho gusto.", "goed", { nl: "Ik heet Anna. Aangenaam.", en: "My name is Anna. Nice to meet you.", de: "Ich heiße Anna. Freut mich.", fr: "Je m'appelle Anna. C'est un plaisir." }, ["¡Mucho gusto! Qué bonito nombre."]),
            o("Hola.", "matig", { nl: "Hallo.", en: "Hi.", de: "Hallo.", fr: "Salut." }, ["Ah, vale. Bueno, ya me tengo que ir. ¡Que tengas un buen día!"]),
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
            o("No sé, quizás.", "matig", { nl: "Weet ik niet, misschien.", en: "I don't know, maybe.", de: "Ich weiß nicht, vielleicht.", fr: "Je ne sais pas, peut-être." }, ["Vale, no pasa nada. Bueno, me voy ya. ¡Que tengas un buen día!"]),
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
            o("Un café con leche, por favor.", "goed", { nl: "Een koffie met melk, alstublieft.", en: "A white coffee, please.", de: "Einen Milchkaffee, bitte.", fr: "Un café au lait, s'il vous plaît." }, ["Marchando."]),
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
            o("Me gustaría un café de la casa, por favor.", "goed", { nl: "Ik wil graag een huiskoffie, alstublieft.", en: "I'd like the house blend, please.", de: "Ich hätte gern einen Hauskaffee, bitte.", fr: "Je voudrais un café maison, s'il vous plaît." }, ["¡Buena elección! Ahorita te lo traigo."]),
            o("Café.", "matig", { nl: "Koffie.", en: "Coffee.", de: "Kaffee.", fr: "Café." }, ["Vale... ahorita te lo traigo. ¡Que disfrutes!"]),
            o("Yo quiero la lluvia y el sol.", "fout", { nl: "Ik wil de regen en de zon.", en: "I want the rain and the sun.", de: "Ich möchte den Regen und die Sonne.", fr: "Je veux la pluie et le soleil." })
          ] },
          { p: "Aquí tienes. ¿Es tu primera vez en este café? Nunca te había visto por aquí.", opts: [
            o("Sí, es mi primera vez. ¿Qué me recomiendas?", "goed", { nl: "Ja, het is mijn eerste keer. Wat raad je aan?", en: "Yes, it's my first time. What do you recommend?", de: "Ja, es ist mein erstes Mal. Was empfiehlst du?", fr: "Oui, c'est ma première fois. Qu'est-ce que tu me conseilles ?" }, ["Pues, las empanadas de queso son lo mejor de aquí."]),
            o("Sí.", "matig", { nl: "Ja.", en: "Yes.", de: "Ja.", fr: "Oui." }, ["Ah, vale. Bueno, que disfrutes del café."]),
            o("Yo tengo tres gatos y una bicicleta roja.", "fout", { nl: "Ik heb drie katten en een rode fiets.", en: "I have three cats and a red bicycle.", de: "Ich habe drei Katzen und ein rotes Fahrrad.", fr: "J'ai trois chats et un vélo rouge." })
          ] },
          { p: "¿Te traigo una? Las hace mi abuela, con su receta de Medellín.", opts: [
            o("Sí, por favor. ¡Suena muy rico! ¿Tu abuela sigue en Medellín?", "goed", { nl: "Ja, graag. Dat klinkt lekker! Woont je oma nog in Medellín?", en: "Yes, please. That sounds delicious! Does your grandmother still live in Medellín?", de: "Ja, bitte. Das klingt lecker! Lebt deine Oma noch in Medellín?", fr: "Oui, s'il te plaît. Ça a l'air délicieux ! Ta grand-mère vit toujours à Medellín ?" }, ["¡Sí! Vive allí con mi tía. Siempre le digo que venga a visitarnos."]),
            o("No, gracias.", "matig", { nl: "Nee, bedankt.", en: "No, thanks.", de: "Nein, danke.", fr: "Non, merci." }, ["Vale. Bueno, que disfrutes del café. ¡Hasta luego!"]),
            o("Sí, la mesa habla con el sol.", "fout", { nl: "Ja, de tafel praat met de zon.", en: "Yes, the table talks with the sun.", de: "Ja, der Tisch spricht mit der Sonne.", fr: "Oui, la table parle avec le soleil." })
          ] },
          { p: "Ella dice que deberías visitar Colombia algún día. ¿Te gustaría?", opts: [
            o("Me encantaría. Ojalá pueda ir algún día.", "goed", { nl: "Dat zou ik heel graag willen. Ik hoop dat ik ooit kan gaan.", en: "I'd love to. I hope I can go someday.", de: "Das würde ich sehr gern. Ich hoffe, ich kann eines Tages hin.", fr: "J'adorerais. J'espère pouvoir y aller un jour." }, ["¡Qué bonito! Pues, cuando vayas, avísame. ¡Cuídate mucho!"]),
            o("Quizás.", "matig", { nl: "Misschien.", en: "Maybe.", de: "Vielleicht.", fr: "Peut-être." }, ["Vale, no pasa nada. Bueno, ya me tengo que ir. ¡Que tengas un buen día!"]),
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
            o("Toledo.", "matig", g("Toledo.", "Toledo.", "Toledo.", "Tolède."), ["Ah... vale. Bueno, aquí tiene el horario. Que tenga un buen día."]),
            o("Tengo dos hermanos y un gato.", "fout", g("Ik heb twee broers en een kat.", "I have two brothers and a cat.", "Ich habe zwei Brüder und eine Katze.", "J'ai deux frères et un chat."))
          ] },
          { p: "¿Solo ida o ida y vuelta?", opts: [
            o("Ida y vuelta, por favor. Vuelvo el domingo.", "goed", g("Een retour, alstublieft. Ik kom zondag terug.", "A return, please. I'm coming back on Sunday.", "Hin und zurück, bitte. Ich komme am Sonntag zurück.", "Un aller-retour, s'il vous plaît. Je reviens dimanche."), ["Perfecto, ida y vuelta."]),
            o("Sí.", "matig", g("Ja.", "Yes.", "Ja.", "Oui."), ["Bueno... cuando lo sepa, vuelva y se lo preparo. Que tenga un buen día."]),
            o("El tren es azul y canta.", "fout", g("De trein is blauw en zingt.", "The train is blue and sings.", "Der Zug ist blau und singt.", "Le train est bleu et il chante."))
          ] },
          { p: "Son veinticuatro euros. El tren sale del andén tres.", opts: [
            o("Gracias. Del andén tres, ¿verdad?", "goed", g("Dank u. Van spoor drie, toch?", "Thank you. From platform three, right?", "Danke. Von Gleis drei, oder?", "Merci. Du quai trois, c'est bien ça ?"), ["Exacto, el andén tres. ¡Buen viaje y que tenga un buen día!"]),
            o("Vale.", "matig", g("Oké.", "OK.", "Okay.", "D'accord."), ["Bueno, aquí tiene su billete. Que tenga un buen día."]),
            o("Me gusta la sopa de mi abuela.", "fout", g("Ik hou van de soep van mijn oma.", "I like my grandmother's soup.", "Ich mag die Suppe meiner Oma.", "J'aime la soupe de ma grand-mère."))
          ] }
        ],
        2: [
          { p: "Buenos días. ¿En qué le puedo ayudar? Hoy hay mucha gente, perdone la espera.", opts: [
            o("No pasa nada. Un billete para Toledo, por favor.", "goed", g("Geeft niets. Een kaartje naar Toledo, alstublieft.", "No problem. A ticket to Toledo, please.", "Kein Problem. Eine Fahrkarte nach Toledo, bitte.", "Ce n'est rien. Un billet pour Tolède, s'il vous plaît."), ["Muy amable. A Toledo, claro."]),
            o("Toledo.", "matig", g("Toledo.", "Toledo.", "Toledo.", "Tolède."), ["Ah, vale. Bueno, aquí tiene el horario. Que tenga un buen día."]),
            o("No pasa nada, mi perro es rojo.", "fout", g("Geeft niets, mijn hond is rood.", "No problem, my dog is red.", "Kein Problem, mein Hund ist rot.", "Ce n'est rien, mon chien est rouge."))
          ] },
          { p: "¿Va de visita? Yo soy de Toledo, ¿sabe? Mi familia vive allí.", opts: [
            o("¡Qué casualidad! Sí, voy a ver la ciudad. ¿Qué me recomienda?", "goed", g("Wat toevallig! Ja, ik ga de stad bekijken. Wat raadt u aan?", "What a coincidence! Yes, I'm going to see the city. What do you recommend?", "Was für ein Zufall! Ja, ich will mir die Stadt ansehen. Was empfehlen Sie?", "Quelle coïncidence ! Oui, je vais visiter la ville. Qu'est-ce que vous me conseillez ?"), ["Pues, la catedral y las vistas desde el otro lado del río. Son preciosas."]),
            o("Sí, de visita.", "matig", g("Ja, op bezoek.", "Yes, visiting.", "Ja, zu Besuch.", "Oui, en visite."), ["Qué bien. Bueno, aquí tiene su billete. Que tenga un buen día."]),
            o("Mi familia es una ventana.", "fout", g("Mijn familie is een raam.", "My family is a window.", "Meine Familie ist ein Fenster.", "Ma famille est une fenêtre."))
          ] },
          { p: "¿Vuelve hoy mismo o se queda a dormir?", opts: [
            o("Me quedo una noche. Vuelvo mañana por la tarde.", "goed", g("Ik blijf één nacht. Ik kom morgenmiddag terug.", "I'm staying one night. I'm coming back tomorrow afternoon.", "Ich bleibe eine Nacht. Ich komme morgen Nachmittag zurück.", "Je reste une nuit. Je reviens demain après-midi."), ["Entonces le pongo ida y vuelta, con la vuelta mañana a las cinco."]),
            o("No sé.", "matig", g("Weet ik niet.", "I don't know.", "Weiß ich nicht.", "Je ne sais pas."), ["Vale, no pasa nada. Le doy solo la ida y ya verá. Que tenga un buen día."]),
            o("Mañana como zapatos.", "fout", g("Morgen eet ik schoenen.", "Tomorrow I eat shoes.", "Morgen esse ich Schuhe.", "Demain je mange des chaussures."))
          ] },
          { p: "Son treinta y ocho euros. Sale a las diez y cuarto del andén tres. Y si pasa por la plaza, pruebe el mazapán.", opts: [
            o("Muchas gracias por todo. ¡Lo probaré!", "goed", g("Hartelijk dank voor alles. Ik ga het proeven!", "Thank you very much for everything. I'll try it!", "Vielen Dank für alles. Ich probiere es!", "Merci beaucoup pour tout. Je vais y goûter !"), ["¡Buen viaje! Ya me contará qué tal. Que tenga un buen día."]),
            o("Vale, gracias.", "matig", g("Oké, bedankt.", "OK, thanks.", "Okay, danke.", "D'accord, merci."), ["De nada. Que tenga un buen día."]),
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
            o("Museo.", "matig", g("Museum.", "Museum.", "Museum.", "Musée."), ["¿Museo? Bueno... hay muchos por aquí. Lo siento, tengo prisa. Que tenga un buen día."]),
            o("Sí, tengo veinte manzanas.", "fout", g("Ja, ik heb twintig appels.", "Yes, I have twenty apples.", "Ja, ich habe zwanzig Äpfel.", "Oui, j'ai vingt pommes."))
          ] },
          { p: "Siga todo recto y, en el semáforo, a la izquierda.", opts: [
            o("Todo recto y en el semáforo a la izquierda. ¿Está lejos?", "goed", g("Rechtdoor en bij het stoplicht links. Is het ver?", "Straight on and left at the traffic lights. Is it far?", "Geradeaus und an der Ampel links. Ist es weit?", "Tout droit et à gauche au feu. C'est loin ?"), ["No, son unos diez minutos andando."]),
            o("Vale.", "matig", g("Oké.", "OK.", "Okay.", "D'accord."), ["Bueno, pues ya está. Que tenga un buen día."]),
            o("El semáforo es mi mejor amigo.", "fout", g("Het stoplicht is mijn beste vriend.", "The traffic light is my best friend.", "Die Ampel ist mein bester Freund.", "Le feu est mon meilleur ami."))
          ] },
          { p: "¿Va a pie o prefiere coger el autobús?", opts: [
            o("Voy a pie, hace buen tiempo. ¡Muchas gracias!", "goed", g("Ik ga lopen, het is mooi weer. Hartelijk dank!", "I'm walking, the weather is nice. Thank you very much!", "Ich gehe zu Fuß, das Wetter ist schön. Vielen Dank!", "J'y vais à pied, il fait beau. Merci beaucoup !"), ["¡De nada! Que disfrute del museo. Hasta luego."]),
            o("A pie.", "matig", g("Lopend.", "On foot.", "Zu Fuß.", "À pied."), ["Vale. Pues nada, que tenga un buen día."]),
            o("Prefiero la luna de la cocina.", "fout", g("Ik heb liever de maan van de keuken.", "I prefer the moon of the kitchen.", "Ich bevorzuge den Mond der Küche.", "Je préfère la lune de la cuisine."))
          ] }
        ],
        2: [
          { p: "Perdone, ¿busca algo? Le veo mirando el mapa.", opts: [
            o("Sí, gracias. Busco el Museo del Prado. ¿Sabe dónde está?", "goed", g("Ja, dank u. Ik zoek het Prado-museum. Weet u waar het is?", "Yes, thank you. I'm looking for the Prado Museum. Do you know where it is?", "Ja, danke. Ich suche das Prado-Museum. Wissen Sie, wo es ist?", "Oui, merci. Je cherche le musée du Prado. Vous savez où il est ?"), ["¡Claro! Justo voy en esa dirección."]),
            o("Museo.", "matig", g("Museum.", "Museum.", "Museum.", "Musée."), ["¿Museo? Bueno... hay muchos por aquí. Lo siento, tengo prisa. Que tenga un buen día."]),
            o("Sí, el mapa come pan.", "fout", g("Ja, de kaart eet brood.", "Yes, the map eats bread.", "Ja, die Karte isst Brot.", "Oui, la carte mange du pain."))
          ] },
          { p: "Si quiere, vamos juntos un trozo. ¿Es su primera vez en Madrid?", opts: [
            o("Sí, muy amable. Es mi primera vez. Llegué ayer.", "goed", g("Ja, heel vriendelijk. Het is mijn eerste keer. Ik ben gisteren aangekomen.", "Yes, very kind. It's my first time. I arrived yesterday.", "Ja, sehr nett. Es ist mein erstes Mal. Ich bin gestern angekommen.", "Oui, c'est très gentil. C'est ma première fois. Je suis là depuis hier."), ["¡Qué bien! Que disfrute mucho de la ciudad."]),
            o("Sí.", "matig", g("Ja.", "Yes.", "Ja.", "Oui."), ["Ah, vale. Bueno, aquí gira a la izquierda y llega. Que tenga un buen día."]),
            o("Ayer fui un árbol.", "fout", g("Gisteren was ik een boom.", "Yesterday I was a tree.", "Gestern war ich ein Baum.", "Hier, j'étais un arbre."))
          ] },
          { p: "Yo trabajo cerca del museo, en una librería. ¿A usted le gusta leer?", opts: [
            o("Sí, mucho. Leo sobre todo novelas. ¿Qué me recomienda?", "goed", g("Ja, heel graag. Ik lees vooral romans. Wat raadt u aan?", "Yes, a lot. I mostly read novels. What do you recommend?", "Ja, sehr. Ich lese vor allem Romane. Was empfehlen Sie?", "Oui, beaucoup. Je lis surtout des romans. Qu'est-ce que vous me conseillez ?"), ["Pues, cualquier libro de García Márquez. Es mi escritor favorito."]),
            o("A veces.", "matig", g("Soms.", "Sometimes.", "Manchmal.", "Parfois."), ["Ah, vale. Bueno, ya casi estamos. Que tenga un buen día."]),
            o("Leo con los pies en el sol.", "fout", g("Ik lees met mijn voeten in de zon.", "I read with my feet in the sun.", "Ich lese mit den Füßen in der Sonne.", "Je lis avec les pieds dans le soleil."))
          ] },
          { p: "Mire, el museo está ahí, al final de la calle. Y mi librería es esta, por si quiere pasar otro día.", opts: [
            o("¡Qué bien! Pasaré seguro. Muchas gracias por acompañarme.", "goed", g("Wat leuk! Ik kom zeker langs. Hartelijk dank dat u met me meeliep.", "How nice! I'll definitely stop by. Thank you very much for walking with me.", "Wie schön! Ich komme bestimmt vorbei. Vielen Dank, dass Sie mich begleitet haben.", "Super ! Je passerai, c'est sûr. Merci beaucoup de m'avoir montré le chemin."), ["¡Un placer! Que disfrute del museo. Hasta pronto."]),
            o("Vale, gracias.", "matig", g("Oké, bedankt.", "OK, thanks.", "Okay, danke.", "D'accord, merci."), ["De nada. Que tenga un buen día."]),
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
            o("Sí, por favor. Y una bolsa, si puede ser.", "goed", g("Ja, graag. En een tasje, als dat kan.", "Yes, please. And a bag, if possible.", "Ja, bitte. Und eine Tüte, wenn möglich.", "Oui, s'il te plaît. Et un sac, si possible."), ["Aquí tienes el recibo y la bolsa. ¡Que tengas un buen día!"]),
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
            o("No.", "matig", g("Nee.", "No.", "Nein.", "Non."), ["Ah, vale. Bueno, que tengas un buen día."]),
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
            o("Reserva.", "matig", g("Reservering.", "Reservation.", "Reservierung.", "Réservation."), ["¿Reserva? Bueno... cuando tenga el nombre, me avisa. Que pase una buena noche."]),
            o("Buenas noches, mi coche es de queso.", "fout", g("Goedenavond, mijn auto is van kaas.", "Good evening, my car is made of cheese.", "Guten Abend, mein Auto ist aus Käse.", "Bonsoir, ma voiture est en fromage."))
          ] },
          { p: "Una habitación doble. ¿Me deja su pasaporte, por favor?", opts: [
            o("Claro, aquí tiene mi pasaporte.", "goed", g("Natuurlijk, hier is mijn paspoort.", "Of course, here is my passport.", "Natürlich, hier ist mein Pass.", "Bien sûr, voici mon passeport."), ["Gracias. Ya está."]),
            o("Toma.", "matig", g("Hier.", "Here.", "Hier.", "Tiens."), ["Gracias... Aquí tiene la llave. Que pase una buena noche."]),
            o("Mi pasaporte nada en el mar.", "fout", g("Mijn paspoort zwemt in de zee.", "My passport swims in the sea.", "Mein Pass schwimmt im Meer.", "Mon passeport nage dans la mer."))
          ] },
          { p: "Habitación 214. El desayuno es de siete a diez.", opts: [
            o("Perfecto, muchas gracias. ¿Hay wifi en la habitación?", "goed", g("Prima, hartelijk dank. Is er wifi op de kamer?", "Perfect, thank you very much. Is there wifi in the room?", "Perfekt, vielen Dank. Gibt es WLAN im Zimmer?", "Parfait, merci beaucoup. Il y a le wifi dans la chambre ?"), ["Sí, la contraseña está en la llave. ¡Que descanse y que pase una buena noche!"]),
            o("Vale.", "matig", g("Oké.", "OK.", "Okay.", "D'accord."), ["Bueno, que pase una buena noche."]),
            o("El desayuno es mi vecino.", "fout", g("Het ontbijt is mijn buurman.", "Breakfast is my neighbour.", "Das Frühstück ist mein Nachbar.", "Le petit-déjeuner est mon voisin."))
          ] }
        ],
        2: [
          { p: "Buenas noches. ¿En qué puedo ayudarle? Llega tarde, ¿ha tenido un viaje largo?", opts: [
            o("Sí, un poco largo, pero ya estoy aquí. Tengo una reserva a nombre de Anna Jansen.", "goed", g("Ja, nogal lang, maar ik ben er. Ik heb een reservering op naam van Anna Jansen.", "Yes, quite long, but I'm here now. I have a reservation in the name of Anna Jansen.", "Ja, etwas lang, aber jetzt bin ich da. Ich habe eine Reservierung auf den Namen Anna Jansen.", "Oui, un peu long, mais me voilà. J'ai une réservation au nom d'Anna Jansen."), ["Me alegro de que haya llegado bien. A ver... sí, aquí está."]),
            o("Sí.", "matig", g("Ja.", "Yes.", "Ja.", "Oui."), ["Ah, vale. Bueno, aquí tiene la llave. Que pase una buena noche."]),
            o("Sí, el viaje se comió la maleta.", "fout", g("Ja, de reis heeft de koffer opgegeten.", "Yes, the trip ate the suitcase.", "Ja, die Reise hat den Koffer gegessen.", "Oui, le voyage a mangé la valise."))
          ] },
          { p: "¿Me deja su pasaporte, por favor? Veo que es de los Países Bajos. Mi hija estudia en Ámsterdam.", opts: [
            o("¡Qué casualidad! Aquí tiene. ¿Y qué estudia su hija?", "goed", g("Wat toevallig! Alstublieft. En wat studeert uw dochter?", "What a coincidence! Here you are. And what does your daughter study?", "Was für ein Zufall! Bitte schön. Und was studiert Ihre Tochter?", "Quelle coïncidence ! Voilà. Et qu'est-ce que votre fille étudie ?"), ["Arquitectura. Está encantada, aunque dice que llueve mucho."]),
            o("Aquí tiene.", "matig", g("Alstublieft.", "Here you are.", "Bitte schön.", "Voilà."), ["Gracias. Aquí tiene la llave. Que pase una buena noche."]),
            o("Mi pasaporte estudia piano.", "fout", g("Mijn paspoort studeert piano.", "My passport studies piano.", "Mein Pass studiert Klavier.", "Mon passeport étudie le piano."))
          ] },
          { p: "Le he dado una habitación con vistas al mar. Es la más tranquila.", opts: [
            o("¡Muchísimas gracias! Es usted muy amable.", "goed", g("Heel erg bedankt! U bent heel vriendelijk.", "Thank you so much! You are very kind.", "Vielen herzlichen Dank! Sie sind sehr freundlich.", "Merci infiniment ! Vous êtes très gentille."), ["No hay de qué. El desayuno es de siete a diez, en la terraza."]),
            o("Vale.", "matig", g("Oké.", "OK.", "Okay.", "D'accord."), ["Bueno, aquí tiene la llave. Que pase una buena noche."]),
            o("El mar es mi sombrero.", "fout", g("De zee is mijn hoed.", "The sea is my hat.", "Das Meer ist mein Hut.", "La mer est mon chapeau."))
          ] },
          { p: "Si necesita algo, llame a recepción. Mañana estoy aquí otra vez.", opts: [
            o("Gracias, Isabel. Hasta mañana y buenas noches.", "goed", g("Dank u, Isabel. Tot morgen en welterusten.", "Thank you, Isabel. See you tomorrow and good night.", "Danke, Isabel. Bis morgen und gute Nacht.", "Merci, Isabel. À demain et bonne nuit."), ["Hasta mañana. ¡Que descanse y que pase una buena noche!"]),
            o("Vale.", "matig", g("Oké.", "OK.", "Okay.", "D'accord."), ["Que pase una buena noche."]),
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
            o("Cita.", "matig", g("Afspraak.", "Appointment.", "Termin.", "Rendez-vous."), ["¿Una cita? Bueno... llame cuando quiera y lo miramos. Que tenga un buen día."]),
            o("Buenos días, mi diente se llama Pedro.", "fout", g("Goedemorgen, mijn tand heet Pedro.", "Good morning, my tooth is called Pedro.", "Guten Morgen, mein Zahn heißt Pedro.", "Bonjour, ma dent s'appelle Pedro."))
          ] },
          { p: "¿Le va bien el jueves a las once?", opts: [
            o("El jueves no puedo. ¿Tiene algo el viernes por la mañana?", "goed", g("Donderdag kan ik niet. Hebt u iets op vrijdagochtend?", "I can't on Thursday. Do you have anything on Friday morning?", "Am Donnerstag kann ich nicht. Haben Sie etwas am Freitagvormittag?", "Jeudi, je ne peux pas. Vous avez quelque chose vendredi matin ?"), ["Sí, el viernes a las diez está libre."]),
            o("No.", "matig", g("Nee.", "No.", "Nein.", "Non."), ["Vale... pues llame otro día y lo miramos. Que tenga un buen día."]),
            o("El jueves es verde y nada.", "fout", g("Donderdag is groen en zwemt.", "Thursday is green and swims.", "Donnerstag ist grün und schwimmt.", "Jeudi est vert et il nage."))
          ] },
          { p: "El viernes a las diez. ¿Su nombre, por favor?", opts: [
            o("Anna Jansen. Muchas gracias.", "goed", g("Anna Jansen. Hartelijk dank.", "Anna Jansen. Thank you very much.", "Anna Jansen. Vielen Dank.", "Anna Jansen. Merci beaucoup."), ["Apuntado. Hasta el viernes, que tenga un buen día."]),
            o("Anna.", "matig", g("Anna.", "Anna.", "Anna.", "Anna."), ["Vale, Anna. Hasta el viernes."]),
            o("Mi nombre es una cuchara.", "fout", g("Mijn naam is een lepel.", "My name is a spoon.", "Mein Name ist ein Löffel.", "Mon nom est une cuillère."))
          ] }
        ],
        2: [
          { p: "Clínica dental Sonrisa, buenos días. Le atiende Sofía. ¡Ah, es usted, Anna! ¿Qué tal está?", opts: [
            o("¡Hola, Sofía! Muy bien, gracias. Quisiera una cita para la revisión.", "goed", g("Hallo, Sofía! Heel goed, dank u. Ik wil graag een afspraak voor de controle.", "Hello, Sofía! Very well, thank you. I'd like an appointment for my check-up.", "Hallo, Sofía! Sehr gut, danke. Ich hätte gern einen Termin für die Kontrolle.", "Bonjour, Sofía ! Très bien, merci. Je voudrais un rendez-vous pour le contrôle."), ["Claro, ya le toca la revisión de cada seis meses. Miro la agenda."]),
            o("Bien. Cita.", "matig", g("Goed. Afspraak.", "Fine. Appointment.", "Gut. Termin.", "Bien. Rendez-vous."), ["Vale... pues llame cuando quiera y lo miramos. Que tenga un buen día."]),
            o("¡Hola! Mi revisión está en el frigorífico.", "fout", g("Hallo! Mijn controle staat in de koelkast.", "Hello! My check-up is in the fridge.", "Hallo! Meine Kontrolle ist im Kühlschrank.", "Bonjour ! Mon contrôle est dans le frigo."))
          ] },
          { p: "El doctor Gómez tiene hueco el jueves a las once. ¿Le va bien?", opts: [
            o("El jueves trabajo. ¿Tiene algo el viernes por la tarde?", "goed", g("Donderdag werk ik. Hebt u iets op vrijdagmiddag?", "I work on Thursday. Do you have anything on Friday afternoon?", "Am Donnerstag arbeite ich. Haben Sie etwas am Freitagnachmittag?", "Jeudi, je travaille. Vous avez quelque chose vendredi après-midi ?"), ["A ver... el viernes a las cinco y media, ¿qué le parece?"]),
            o("No.", "matig", g("Nee.", "No.", "Nein.", "Non."), ["Vale... pues llame otro día y lo miramos. Que tenga un buen día."]),
            o("El doctor Gómez es mi bicicleta.", "fout", g("Dokter Gómez is mijn fiets.", "Doctor Gómez is my bicycle.", "Doktor Gómez ist mein Fahrrad.", "Le docteur Gómez est mon vélo."))
          ] },
          { p: "Muy bien. Por cierto, la última vez me contó que se iba de vacaciones. ¿Qué tal fue?", opts: [
            o("¡Muy bien, gracias! Fuimos a la costa y descansamos mucho.", "goed", g("Heel goed, dank u! We zijn naar de kust geweest en hebben goed uitgerust.", "Very good, thanks! We went to the coast and rested a lot.", "Sehr gut, danke! Wir waren an der Küste und haben uns gut erholt.", "Très bien, merci ! On est allés sur la côte et on s'est bien reposés."), ["¡Qué envidia! Me alegro mucho."]),
            o("Bien.", "matig", g("Goed.", "Fine.", "Gut.", "Bien."), ["Me alegro. Bueno, le apunto. Que tenga un buen día."]),
            o("Las vacaciones son de cartón.", "fout", g("De vakantie is van karton.", "The holidays are made of cardboard.", "Der Urlaub ist aus Pappe.", "Les vacances sont en carton."))
          ] },
          { p: "Entonces, el viernes a las cinco y media. Le mando un mensaje el día antes para recordárselo.", opts: [
            o("Perfecto, muchas gracias, Sofía. Hasta el viernes.", "goed", g("Prima, hartelijk dank, Sofía. Tot vrijdag.", "Perfect, thank you very much, Sofía. See you on Friday.", "Perfekt, vielen Dank, Sofía. Bis Freitag.", "Parfait, merci beaucoup, Sofía. À vendredi."), ["¡Hasta el viernes! Que tenga un buen día."]),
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
            o("¿Horario?", "matig", g("Openingstijden?", "Opening hours?", "Öffnungszeiten?", "Horaires ?"), ["El horario está en la puerta del museo. Que tenga una buena tarde."]),
            o("Buenas tardes, mi museo come arroz.", "fout", g("Goedemiddag, mijn museum eet rijst.", "Good afternoon, my museum eats rice.", "Guten Tag, mein Museum isst Reis.", "Bonjour, mon musée mange du riz."))
          ] },
          { p: "¿Quiere saber algo más?", opts: [
            o("Sí, ¿y a qué hora cierran?", "goed", g("Ja, en hoe laat gaat u dicht?", "Yes, and what time do you close?", "Ja, und wann schließen Sie?", "Oui, et à quelle heure fermez-vous ?"), ["Cerramos a las ocho de la tarde. Los lunes está cerrado."]),
            o("No.", "matig", g("Nee.", "No.", "Nein.", "Non."), ["Vale. Que tenga una buena tarde."]),
            o("Quiero saber el color del martes.", "fout", g("Ik wil de kleur van dinsdag weten.", "I want to know the colour of Tuesday.", "Ich möchte die Farbe von Dienstag wissen.", "Je veux savoir la couleur du mardi."))
          ] },
          { p: "Los domingos la entrada es gratis desde las cinco.", opts: [
            o("¡Qué bien! Entonces vengo el domingo por la tarde. Gracias.", "goed", g("Wat fijn! Dan kom ik zondagmiddag. Dank u.", "Great! Then I'll come on Sunday afternoon. Thank you.", "Wie schön! Dann komme ich am Sonntagnachmittag. Danke.", "Super ! Alors je viens dimanche après-midi. Merci."), ["Perfecto, le esperamos. ¡Que tenga una buena tarde!"]),
            o("Ah.", "matig", g("O.", "Oh.", "Ach.", "Ah."), ["Bueno, que tenga una buena tarde."]),
            o("El domingo tengo tres narices.", "fout", g("Op zondag heb ik drie neuzen.", "On Sunday I have three noses.", "Am Sonntag habe ich drei Nasen.", "Le dimanche, j'ai trois nez."))
          ] }
        ],
        2: [
          { p: "Buenas tardes, Museo de la Ciudad. Soy Pablo, ¿en qué le puedo ayudar?", opts: [
            o("Buenas tardes, Pablo. ¿Están abiertos mañana por la mañana?", "goed", g("Goedemiddag, Pablo. Bent u morgenochtend open?", "Good afternoon, Pablo. Are you open tomorrow morning?", "Guten Tag, Pablo. Haben Sie morgen Vormittag geöffnet?", "Bonjour, Pablo. Vous êtes ouverts demain matin ?"), ["Sí, mañana abrimos a las diez."]),
            o("¿Horario?", "matig", g("Openingstijden?", "Opening hours?", "Öffnungszeiten?", "Horaires ?"), ["El horario está en la puerta del museo. Que tenga una buena tarde."]),
            o("Buenas tardes, mañana es una cuchara.", "fout", g("Goedemiddag, morgen is een lepel.", "Good afternoon, tomorrow is a spoon.", "Guten Tag, morgen ist ein Löffel.", "Bonjour, demain est une cuillère."))
          ] },
          { p: "¿Viene con niños o con un grupo? Lo digo por la entrada.", opts: [
            o("Vengo con mi madre. Tiene setenta años. ¿Hay descuento?", "goed", g("Ik kom met mijn moeder. Ze is zeventig. Is er korting?", "I'm coming with my mother. She's seventy. Is there a discount?", "Ich komme mit meiner Mutter. Sie ist siebzig. Gibt es Ermäßigung?", "Je viens avec ma mère. Elle a soixante-dix ans. Il y a une réduction ?"), ["Sí, los mayores de sesenta y cinco pagan la mitad."]),
            o("No.", "matig", g("Nee.", "No.", "Nein.", "Non."), ["Vale. Pues que tenga una buena tarde."]),
            o("Vengo con un grupo de nubes.", "fout", g("Ik kom met een groep wolken.", "I'm coming with a group of clouds.", "Ich komme mit einer Gruppe Wolken.", "Je viens avec un groupe de nuages."))
          ] },
          { p: "¿A su madre le gusta la pintura? Ahora tenemos una exposición de Sorolla.", opts: [
            o("¡Le encanta Sorolla! Le va a hacer mucha ilusión.", "goed", g("Ze is dol op Sorolla! Daar zal ze heel blij mee zijn.", "She loves Sorolla! She'll be really excited.", "Sie liebt Sorolla! Darüber wird sie sich sehr freuen.", "Elle adore Sorolla ! Ça va lui faire très plaisir."), ["¡Qué bien! Entonces vengan pronto: a primera hora hay menos gente."]),
            o("No sé.", "matig", g("Weet ik niet.", "I don't know.", "Weiß ich nicht.", "Je ne sais pas."), ["Bueno, ya verán. Que tenga una buena tarde."]),
            o("Mi madre pinta con un plátano.", "fout", g("Mijn moeder schildert met een banaan.", "My mother paints with a banana.", "Meine Mutter malt mit einer Banane.", "Ma mère peint avec une banane."))
          ] },
          { p: "Cerramos a las ocho, pero la exposición cierra media hora antes. ¿Necesita algo más?", opts: [
            o("No, eso es todo. Muchas gracias, Pablo. Ha sido muy amable.", "goed", g("Nee, dat was alles. Hartelijk dank, Pablo. U was heel vriendelijk.", "No, that's all. Thank you very much, Pablo. You've been very kind.", "Nein, das ist alles. Vielen Dank, Pablo. Sie waren sehr freundlich.", "Non, c'est tout. Merci beaucoup, Pablo. Vous avez été très aimable."), ["Un placer. Que disfruten mucho de la visita. ¡Que tenga una buena tarde!"]),
            o("No.", "matig", g("Nee.", "No.", "Nein.", "Non."), ["Vale. Que tenga una buena tarde."]),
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
            o("¡Hola, Martina! Sí, soy yo. Mucho gusto.", "goed", g("Hoi, Martina! Ja, dat ben ik. Aangenaam.", "Hi, Martina! Yes, that's me. Nice to meet you.", "Hallo, Martina! Ja, das bin ich. Freut mich.", "Salut, Martina ! Oui, c'est moi. C'est un plaisir."), ["Igualmente. Ven, te enseño el piso."]),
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
            o("Me parece muy bien. Me gusta mucho el piso. ¿Puedo entrar el uno de marzo?", "goed", g("Dat lijkt me prima. Ik vind het appartement heel mooi. Kan ik er op één maart in trekken?", "That sounds very good. I really like the flat. Can I move in on the first of March?", "Das finde ich gut. Die Wohnung gefällt mir sehr. Kann ich am ersten März einziehen?", "Ça me va très bien. J'aime beaucoup l'appartement. Je peux emménager le premier mars ?"), ["¡Claro! Te espero el uno de marzo con las llaves. Hasta pronto, ¡cuídate!"]),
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
            o("Sí.", "matig", g("Ja.", "Yes.", "Ja.", "Oui."), ["Bueno... ¡que tengas un buen día!"]),
            o("Buenos días, el calor es mi tía.", "fout", g("Goedemorgen, de hitte is mijn tante.", "Good morning, the heat is my aunt.", "Guten Morgen, die Hitze ist meine Tante.", "Bonjour, la chaleur est ma tante."))
          ] },
          { p: "¿Vas a trabajar o tienes el día libre?", opts: [
            o("Hoy tengo el día libre. Voy a dar un paseo por el parque.", "goed", g("Ik heb vandaag vrij. Ik ga een wandeling maken in het park.", "I have the day off today. I'm going for a walk in the park.", "Heute habe ich frei. Ich gehe im Park spazieren.", "Aujourd'hui, je suis en congé. Je vais me promener dans le parc."), ["¡Qué suerte! El parque está precioso ahora."]),
            o("Trabajo.", "matig", g("Werken.", "Work.", "Arbeiten.", "Travailler."), ["Vale. Pues ¡que tengas un buen día!"]),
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
            o("Bien.", "matig", g("Goed.", "Fine.", "Gut.", "Bien."), ["Me alegro. Bueno, ¡que tengas un buen día!"]),
            o("Hace días que soy un árbol.", "fout", g("Ik ben al dagen een boom.", "I've been a tree for days.", "Ich bin seit Tagen ein Baum.", "Je suis un arbre depuis des jours."))
          ] },
          { p: "¿Y cómo están tus padres? ¿Todo bien por allí?", opts: [
            o("Muy bien, gracias. Mi padre acaba de jubilarse y está muy contento.", "goed", g("Heel goed, dank je. Mijn vader is net met pensioen en hij is heel blij.", "Very well, thanks. My father has just retired and he's very happy.", "Sehr gut, danke. Mein Vater ist gerade in Rente gegangen und sehr zufrieden.", "Très bien, merci. Mon père vient de prendre sa retraite et il est très content."), ["¡Qué bien! A disfrutar de la vida."]),
            o("Bien.", "matig", g("Goed.", "Fine.", "Gut.", "Bien."), ["Me alegro. Bueno, ¡que tengas un buen día!"]),
            o("Mis padres son dos tomates.", "fout", g("Mijn ouders zijn twee tomaten.", "My parents are two tomatoes.", "Meine Eltern sind zwei Tomaten.", "Mes parents sont deux tomates."))
          ] },
          { p: "Oye, mientras no estabas regué tus plantas del balcón. Espero que no te importe.", opts: [
            o("¡Muchísimas gracias, Rosa! Eres un sol.", "goed", g("Heel erg bedankt, Rosa! Je bent een schat.", "Thank you so much, Rosa! You're a star.", "Vielen herzlichen Dank, Rosa! Du bist ein Schatz.", "Merci infiniment, Rosa ! Tu es un amour."), ["¡No es nada! Para eso están los vecinos."]),
            o("Vale.", "matig", g("Oké.", "OK.", "Okay.", "D'accord."), ["Bueno... ¡que tengas un buen día!"]),
            o("Mis plantas toman café con leche.", "fout", g("Mijn planten drinken koffie met melk.", "My plants drink coffee with milk.", "Meine Pflanzen trinken Milchkaffee.", "Mes plantes boivent du café au lait."))
          ] },
          { p: "Por cierto, el domingo hago churros. Si quieres, pásate a merendar.", opts: [
            o("¡Me encantaría! El domingo paso a verte. Llevo chocolate.", "goed", g("Heel graag! Zondag kom ik langs. Ik neem chocolademelk mee.", "I'd love to! I'll come by on Sunday. I'll bring hot chocolate.", "Sehr gern! Am Sonntag komme ich vorbei. Ich bringe heiße Schokolade mit.", "Avec plaisir ! Dimanche, je passe te voir. J'apporte du chocolat chaud."), ["¡Perfecto! Hasta el domingo. ¡Cuídate!"]),
            o("Quizás.", "matig", g("Misschien.", "Maybe.", "Vielleicht.", "Peut-être."), ["Vale, ya me dirás. ¡Que tengas un buen día!"]),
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
            o("Hola.", "matig", g("Hoi.", "Hi.", "Hallo.", "Salut."), ["Hola... Bueno, hoy le haré pocas preguntas. Gracias por venir, que tenga un buen día."]),
            o("Buenos días, mi silla canta.", "fout", g("Goedemorgen, mijn stoel zingt.", "Good morning, my chair sings.", "Guten Morgen, mein Stuhl singt.", "Bonjour, ma chaise chante."))
          ] },
          { p: "Hábleme un poco de usted. ¿Qué experiencia tiene?", opts: [
            o("Trabajé tres años en un hotel, en la recepción.", "goed", g("Ik heb drie jaar in een hotel gewerkt, bij de receptie.", "I worked at a hotel for three years, at reception.", "Ich habe drei Jahre in einem Hotel gearbeitet, an der Rezeption.", "J'ai travaillé trois ans dans un hôtel, à la réception."), ["Muy interesante. Eso nos viene muy bien."]),
            o("Poca.", "matig", g("Weinig.", "Little.", "Wenig.", "Peu."), ["Entiendo. Bueno, gracias por venir. Le llamaremos. Que tenga un buen día."]),
            o("Tengo experiencia en ser una nube.", "fout", g("Ik heb ervaring als wolk.", "I have experience in being a cloud.", "Ich habe Erfahrung darin, eine Wolke zu sein.", "J'ai de l'expérience comme nuage."))
          ] },
          { p: "¿Por qué quiere trabajar con nosotros?", opts: [
            o("Me gusta trabajar con gente y quiero aprender más español.", "goed", g("Ik werk graag met mensen en ik wil meer Spaans leren.", "I like working with people and I want to learn more Spanish.", "Ich arbeite gern mit Menschen und möchte mehr Spanisch lernen.", "J'aime travailler avec les gens et je veux apprendre plus d'espagnol."), ["Muy bien. Le llamaremos esta semana. Gracias por venir y que tenga un buen día."]),
            o("Por el dinero.", "matig", g("Voor het geld.", "For the money.", "Wegen des Geldes.", "Pour l'argent."), ["Entiendo... Bueno, gracias por venir. Que tenga un buen día."]),
            o("Porque los martes como lápices.", "fout", g("Omdat ik op dinsdag potloden eet.", "Because on Tuesdays I eat pencils.", "Weil ich dienstags Bleistifte esse.", "Parce que le mardi, je mange des crayons."))
          ] }
        ],
        2: [
          { p: "Buenos días. Siéntese, por favor. ¿Ha encontrado la oficina sin problemas?", opts: [
            o("Sí, sin problema. He venido en metro. Gracias por invitarme.", "goed", g("Ja, geen probleem. Ik ben met de metro gekomen. Bedankt voor de uitnodiging.", "Yes, no problem. I came by metro. Thank you for inviting me.", "Ja, kein Problem. Ich bin mit der U-Bahn gekommen. Danke für die Einladung.", "Oui, sans problème. J'ai pris le métro. Merci pour l'invitation."), ["Me alegro. Es un placer conocerle."]),
            o("Sí.", "matig", g("Ja.", "Yes.", "Ja.", "Oui."), ["Bien... Bueno, hoy le haré pocas preguntas. Gracias por venir, que tenga un buen día."]),
            o("Sí, la oficina vive en un barco.", "fout", g("Ja, het kantoor woont op een boot.", "Yes, the office lives on a boat.", "Ja, das Büro wohnt auf einem Boot.", "Oui, le bureau habite sur un bateau."))
          ] },
          { p: "He leído en su currículum que vivió en los Países Bajos y ahora en España. ¿Qué le trajo aquí?", opts: [
            o("Siempre me ha gustado España. Vine para aprender el idioma y me quedé.", "goed", g("Ik heb altijd al van Spanje gehouden. Ik kwam om de taal te leren en ben gebleven.", "I've always liked Spain. I came to learn the language and stayed.", "Spanien hat mir schon immer gefallen. Ich kam, um die Sprache zu lernen, und bin geblieben.", "J'ai toujours aimé l'Espagne. L'idée était d'apprendre la langue, et finalement je n'ai plus quitté le pays."), ["Le entiendo perfectamente. Yo también me mudé aquí por amor a esta ciudad."]),
            o("El trabajo.", "matig", g("Het werk.", "Work.", "Die Arbeit.", "Le travail."), ["Entiendo. Bueno, gracias por venir. Le llamaremos. Que tenga un buen día."]),
            o("Me trajo un caballo de papel.", "fout", g("Een paard van papier heeft me gebracht.", "A paper horse brought me.", "Ein Pferd aus Papier hat mich gebracht.", "Un cheval en papier m'a amené."))
          ] },
          { p: "Cuénteme una situación difícil en el trabajo y cómo la resolvió.", opts: [
            o("Una vez un cliente estaba muy enfadado. Le escuché con calma y buscamos una solución juntos.", "goed", g("Een keer was een klant erg boos. Ik heb rustig naar hem geluisterd en samen hebben we een oplossing gezocht.", "Once a customer was very angry. I listened to him calmly and we looked for a solution together.", "Einmal war ein Kunde sehr wütend. Ich habe ihm ruhig zugehört, und wir haben gemeinsam eine Lösung gesucht.", "Une fois, un client était très en colère. Je l'ai écouté calmement et on a cherché une solution ensemble."), ["Muy bien. Escuchar es lo más importante en este trabajo."]),
            o("No sé.", "matig", g("Weet ik niet.", "I don't know.", "Weiß ich nicht.", "Je ne sais pas."), ["Entiendo. Bueno, gracias por venir. Le llamaremos. Que tenga un buen día."]),
            o("Una vez el problema se comió mi mesa.", "fout", g("Een keer heeft het probleem mijn tafel opgegeten.", "Once the problem ate my table.", "Einmal hat das Problem meinen Tisch gegessen.", "Une fois, le problème a mangé ma table."))
          ] },
          { p: "¿Tiene alguna pregunta para nosotros?", opts: [
            o("Sí. ¿Cómo es un día normal en este equipo?", "goed", g("Ja. Hoe ziet een gewone dag in dit team eruit?", "Yes. What is a normal day like in this team?", "Ja. Wie sieht ein normaler Tag in diesem Team aus?", "Oui. Comment se passe une journée normale dans cette équipe ?"), ["Buena pregunta. Se lo explico ahora mismo... Le llamaremos el viernes. Gracias por venir y que tenga un buen día."]),
            o("No.", "matig", g("Nee.", "No.", "Nein.", "Non."), ["De acuerdo. Gracias por venir. Que tenga un buen día."]),
            o("¿Su equipo sabe nadar en la sopa?", "fout", g("Kan uw team zwemmen in de soep?", "Can your team swim in the soup?", "Kann Ihr Team in der Suppe schwimmen?", "Votre équipe sait nager dans la soupe ?"))
          ] }
        ]
      }
    }
  ];
  // ---------- Niveau 3 (Gevorderd) en 4 (Vloeiend), aanvulling 30-11-2026 ----------
  // Korte gesprekken bij een loket of in een winkel hebben 3 niveaus, gesprekken over jezelf 4.
  var EXTRA = {
    kennismaken: {
      3: [
      { p: "¡Hola! ¡Qué bien que viniste al mercadillo! ¿Lo encontraste fácilmente?", opts: [
        o("Sí, vine en metro y luego caminé un poco. ¡Qué ambiente tan bonito!", "goed", g("Ja, ik ben met de metro gekomen en heb daarna een stukje gelopen. Wat een leuke sfeer!", "Yes, I came by metro and then walked a bit. What a lovely atmosphere!", "Ja, ich bin mit der U-Bahn gekommen und dann ein bisschen gelaufen. Was für eine schöne Stimmung!", "Oui, j'ai pris le métro puis j'ai marché un peu. Quelle belle ambiance !"), ["¿Verdad? Los sábados siempre hay música."]),
        o("Sí.", "matig", g("Ja.", "Yes.", "Ja.", "Oui."), ["Ah, vale. Bueno, voy a buscar a unas amigas. ¡Que lo pases bien!"]),
        o("Sí, el metro es de chocolate.", "fout", g("Ja, de metro is van chocolade.", "Yes, the metro is made of chocolate.", "Ja, die U-Bahn ist aus Schokolade.", "Oui, le métro est en chocolat."))
      ] },
      { p: "¿Y qué tal tu semana? La última vez me dijiste que empezabas un curso de español.", opts: [
        o("Muy bien. Ya tuve tres clases y la profesora es muy simpática.", "goed", g("Heel goed. Ik heb al drie lessen gehad en de lerares is heel aardig.", "Very good. I've already had three classes and the teacher is very nice.", "Sehr gut. Ich hatte schon drei Stunden und die Lehrerin ist sehr nett.", "Très bien. J'ai déjà eu trois cours et la prof est très sympa."), ["¡Se nota! Hablas mucho mejor que hace un mes."]),
        o("Bien.", "matig", g("Goed.", "Fine.", "Gut.", "Bien."), ["Me alegro. Bueno, sigo mirando los puestos. ¡Hasta luego!"]),
        o("Mi semana tiene cuatro ruedas.", "fout", g("Mijn week heeft vier wielen.", "My week has four wheels.", "Meine Woche hat vier Räder.", "Ma semaine a quatre roues."))
      ] },
      { p: "Mira, este puesto es de mi tía. Vende libros antiguos. ¿Te gusta leer en español?", opts: [
        o("Todavía es difícil, pero quiero intentarlo. ¿Me recomiendas un libro fácil?", "goed", g("Het is nog moeilijk, maar ik wil het proberen. Raad je me een makkelijk boek aan?", "It's still hard, but I want to try. Can you recommend an easy book?", "Es ist noch schwer, aber ich will es versuchen. Empfiehlst du mir ein leichtes Buch?", "C'est encore difficile, mais je veux essayer. Tu me conseilles un livre facile ?"), ["¡Claro! Este de cuentos cortos es perfecto para empezar."]),
        o("No.", "matig", g("Nee.", "No.", "Nein.", "Non."), ["Ah, vale. Bueno, no pasa nada. ¡Que tengas un buen día!"]),
        o("Leo con la nariz los martes.", "fout", g("Ik lees op dinsdag met mijn neus.", "I read with my nose on Tuesdays.", "Dienstags lese ich mit der Nase.", "Le mardi, je lis avec le nez."))
      ] },
      { p: "Te lo regalo, pero con una condición: me cuentas qué te pareció.", opts: [
        o("¡Muchas gracias, Lucía! Te lo prometo. ¿Tomamos un café la semana que viene?", "goed", g("Heel erg bedankt, Lucía! Dat beloof ik. Drinken we volgende week een koffie?", "Thank you so much, Lucía! I promise. Shall we have a coffee next week?", "Vielen Dank, Lucía! Versprochen. Trinken wir nächste Woche einen Kaffee?", "Merci beaucoup, Lucía ! Promis. On prend un café la semaine prochaine ?"), ["¡Me encanta la idea! Te escribo. ¡Hasta pronto!"]),
        o("Vale.", "matig", g("Oké.", "OK.", "Okay.", "D'accord."), ["Bueno... ya me dirás. ¡Que tengas un buen día!"]),
        o("La condición es una manzana azul.", "fout", g("De voorwaarde is een blauwe appel.", "The condition is a blue apple.", "Die Bedingung ist ein blauer Apfel.", "La condition est une pomme bleue."))
      ] }
      ],
      4: [
      { p: "¡Por fin nuestro café! Cuéntame, ¿qué te pareció el libro?", opts: [
        o("Me encantó. Algunas palabras las busqué en el diccionario, pero entendí casi todo.", "goed", g("Ik vond het geweldig. Sommige woorden heb ik opgezocht, maar ik begreep bijna alles.", "I loved it. I looked up some words in the dictionary, but I understood almost everything.", "Ich fand es toll. Ein paar Wörter habe ich nachgeschlagen, aber ich habe fast alles verstanden.", "Je l'ai adoré. J'ai cherché quelques mots dans le dictionnaire, mais j'ai presque tout compris."), ["¡Qué orgullosa estoy de ti! Mi tía se va a poner muy contenta."]),
        o("Bien.", "matig", g("Goed.", "Fine.", "Gut.", "Bien."), ["Ah, me alegro. Bueno, tengo que irme pronto. ¡Cuídate!"]),
        o("El libro bebió mi café.", "fout", g("Het boek heeft mijn koffie opgedronken.", "The book drank my coffee.", "Das Buch hat meinen Kaffee getrunken.", "Le livre a bu mon café."))
      ] },
      { p: "¿Sabes? A veces echo mucho de menos Colombia. ¿Tú también extrañas tu país?", opts: [
        o("Sí, sobre todo a mi familia y la comida de mi madre. Pero aquí me siento cada vez más en casa.", "goed", g("Ja, vooral mijn familie en het eten van mijn moeder. Maar hier voel ik me steeds meer thuis.", "Yes, especially my family and my mother's cooking. But I feel more and more at home here.", "Ja, vor allem meine Familie und das Essen meiner Mutter. Aber hier fühle ich mich immer mehr zu Hause.", "Oui, surtout ma famille et la cuisine de ma mère. Mais ici, je me sens de plus en plus chez moi."), ["Te entiendo perfectamente. Para mí, los amigos de aquí son como una segunda familia."]),
        o("A veces.", "matig", g("Soms.", "Sometimes.", "Manchmal.", "Parfois."), ["Ya... Bueno, se me hace tarde. ¡Que tengas un buen día!"]),
        o("Mi país es una cuchara grande.", "fout", g("Mijn land is een grote lepel.", "My country is a big spoon.", "Mein Land ist ein großer Löffel.", "Mon pays est une grande cuillère."))
      ] },
      { p: "¿Y cómo te sientes con el idioma? Al principio yo también lo pasé mal con el acento de Madrid.", opts: [
        o("Me cuesta cuando la gente habla rápido, pero cada día entiendo un poco más.", "goed", g("Het is lastig als mensen snel praten, maar elke dag begrijp ik een beetje meer.", "It's hard when people talk fast, but every day I understand a bit more.", "Es fällt mir schwer, wenn die Leute schnell sprechen, aber jeden Tag verstehe ich ein bisschen mehr.", "J'ai du mal quand les gens parlent vite, mais chaque jour je comprends un peu plus."), ["Eso es lo importante. Si quieres, podemos practicar una vez por semana."]),
        o("Difícil.", "matig", g("Moeilijk.", "Difficult.", "Schwierig.", "Difficile."), ["Ya, es normal. Bueno, tengo que irme. ¡Ánimo y cuídate!"]),
        o("El acento vive debajo de la cama.", "fout", g("Het accent woont onder het bed.", "The accent lives under the bed.", "Der Akzent wohnt unter dem Bett.", "L'accent habite sous le lit."))
      ] },
      { p: "Oye, el mes que viene es el cumpleaños de mi madre y viene a Madrid. Me gustaría que la conocieras.", opts: [
        o("¡Qué ilusión! Me encantaría. ¿Qué le puedo regalar?", "goed", g("Wat leuk! Heel graag. Wat kan ik haar geven?", "How exciting! I'd love to. What can I give her?", "Wie schön! Sehr gern. Was kann ich ihr schenken?", "Quelle joie ! J'adorerais. Qu'est-ce que je peux lui offrir ?"), ["No hace falta nada, de verdad. Pero si traes flores, la conquistas."]),
        o("Quizás.", "matig", g("Misschien.", "Maybe.", "Vielleicht.", "Peut-être."), ["Vale, ya me dirás. ¡Que tengas un buen día!"]),
        o("Tu madre es un paraguas.", "fout", g("Je moeder is een paraplu.", "Your mother is an umbrella.", "Deine Mutter ist ein Regenschirm.", "Ta mère est un parapluie."))
      ] },
      { p: "Gracias por estar aquí. Cuando llegué a Madrid no conocía a nadie, y ahora te tengo a ti.", opts: [
        o("Igualmente, Lucía. Me alegro mucho de haberte conocido aquella mañana.", "goed", g("Insgelijks, Lucía. Ik ben heel blij dat ik je die ochtend heb leren kennen.", "Likewise, Lucía. I'm really glad I met you that morning.", "Gleichfalls, Lucía. Ich bin sehr froh, dass ich dich an jenem Morgen kennengelernt habe.", "Pareil pour moi, Lucía. Quelle chance de t'avoir rencontrée ce matin-là."), ["¡Ay, qué bonito! Bueno, nos vemos en el cumpleaños. ¡Cuídate mucho!"]),
        o("Vale.", "matig", g("Oké.", "OK.", "Okay.", "D'accord."), ["Bueno... ¡Que tengas un buen día!"]),
        o("Aquella mañana fui una tortuga.", "fout", g("Die ochtend was ik een schildpad.", "That morning I was a tortoise.", "An jenem Morgen war ich eine Schildkröte.", "Ce matin-là, j'étais une tortue."))
      ] }
      ]
    },
    cafe: {
      3: [
      { p: "¡Anda, otra vez por aquí! ¿Lo de siempre, café con leche?", opts: [
        o("Sí, por favor. Y hoy también quiero probar una empanada de queso.", "goed", g("Ja, graag. En vandaag wil ik ook een kaasempanada proberen.", "Yes, please. And today I also want to try a cheese empanada.", "Ja, bitte. Und heute möchte ich auch eine Käse-Empanada probieren.", "Oui, s'il te plaît. Et aujourd'hui, je veux aussi goûter une empanada au fromage."), ["¡Por fin! Llevas semanas diciéndolo."]),
        o("Sí.", "matig", g("Ja.", "Yes.", "Ja.", "Oui."), ["Vale, ahorita te lo traigo. ¡Que disfrutes!"]),
        o("Lo de siempre es un elefante.", "fout", g("Het gewone is een olifant.", "The usual is an elephant.", "Das Übliche ist ein Elefant.", "Comme d'habitude, c'est un éléphant."))
      ] },
      { p: "Oye, ¿qué tal te fue la entrevista de trabajo? Te preocupaba mucho la semana pasada.", opts: [
        o("Creo que bien. Me hicieron muchas preguntas, pero pude contestar casi todas.", "goed", g("Ik denk goed. Ze stelden veel vragen, maar ik kon bijna alles beantwoorden.", "I think it went well. They asked a lot of questions, but I could answer almost all of them.", "Ich glaube, gut. Sie haben viele Fragen gestellt, aber ich konnte fast alle beantworten.", "Je crois que ça s'est bien passé. On m'a posé beaucoup de questions, mais j'ai pu répondre à presque toutes."), ["¡Qué bueno! Seguro que te llaman."]),
        o("Normal.", "matig", g("Gewoon.", "OK.", "Normal.", "Normal."), ["Ah, vale. Bueno, que disfrutes del café."]),
        o("La entrevista se fue a la playa sin mí.", "fout", g("Het gesprek is zonder mij naar het strand gegaan.", "The interview went to the beach without me.", "Das Gespräch ist ohne mich an den Strand gegangen.", "L'entretien est parti à la plage sans moi."))
      ] },
      { p: "Ay, perdona, se me ha roto la máquina de tarjetas. ¿Puedes pagar en efectivo?", opts: [
        o("No llevo efectivo, pero hay un cajero en la esquina. Vuelvo en dos minutos.", "goed", g("Ik heb geen contant geld bij me, maar er is een geldautomaat op de hoek. Ik ben over twee minuten terug.", "I don't have cash on me, but there's a cash machine on the corner. I'll be back in two minutes.", "Ich habe kein Bargeld dabei, aber an der Ecke ist ein Geldautomat. Ich bin in zwei Minuten zurück.", "Je n'ai pas d'espèces, mais il y a un distributeur au coin. Je reviens dans deux minutes."), ["Tranquilo, no hay prisa. Me pagas la próxima vez."]),
        o("No.", "matig", g("Nee.", "No.", "Nein.", "Non."), ["Vaya... Bueno, ya me pagas otro día. ¡Hasta luego!"]),
        o("Pago con una canción de cuna.", "fout", g("Ik betaal met een slaapliedje.", "I'll pay with a lullaby.", "Ich zahle mit einem Wiegenlied.", "Je paie avec une berceuse."))
      ] },
      { p: "¿Seguro? Siempre pagas, confío en ti.", opts: [
        o("Muchas gracias, Mateo. Entonces mañana te traigo el dinero sin falta.", "goed", g("Heel erg bedankt, Mateo. Dan breng ik je morgen zeker het geld.", "Thank you very much, Mateo. Then I'll bring you the money tomorrow for sure.", "Vielen Dank, Mateo. Dann bringe ich dir morgen ganz sicher das Geld.", "Merci beaucoup, Mateo. Alors je t'apporte l'argent demain sans faute."), ["¡Perfecto! Hasta mañana, y suerte con lo del trabajo. ¡Cuídate!"]),
        o("Vale.", "matig", g("Oké.", "OK.", "Okay.", "D'accord."), ["Bueno, hasta luego."]),
        o("Mis bolsillos están llenos de nubes.", "fout", g("Mijn zakken zitten vol wolken.", "My pockets are full of clouds.", "Meine Taschen sind voller Wolken.", "Mes poches sont pleines de nuages."))
      ] }
      ],
      4: [
      { p: "¡Tengo una sorpresa! Mi abuela llegó ayer de Medellín y está en la cocina.", opts: [
        o("¡Qué alegría! Por fin la puedo conocer. Llevas meses hablando de ella.", "goed", g("Wat leuk! Eindelijk kan ik haar ontmoeten. Je praat al maanden over haar.", "How wonderful! Finally I can meet her. You've been talking about her for months.", "Wie schön! Endlich kann ich sie kennenlernen. Du sprichst seit Monaten von ihr.", "Quelle joie ! Enfin, je peux la rencontrer. Ça fait des mois que tu parles d'elle."), ["¡Abuela, ven! Esta es la persona de la que te hablé."]),
        o("Ah.", "matig", g("O.", "Oh.", "Ach.", "Ah."), ["Sí... Bueno, te traigo tu café. ¡Que disfrutes!"]),
        o("Medellín cabe en mi taza.", "fout", g("Medellín past in mijn kopje.", "Medellín fits in my cup.", "Medellín passt in meine Tasse.", "Medellín tient dans ma tasse."))
      ] },
      { p: "Dice mi abuela que hablas muy bien. Quiere saber qué te trajo a España.", opts: [
        o("Dígale que muchas gracias. Vine por trabajo, pero me quedé por la gente.", "goed", g("Zeg haar hartelijk dank. Ik kwam voor het werk, maar ik ben gebleven vanwege de mensen.", "Tell her thank you very much. I came for work, but I stayed because of the people.", "Sag ihr vielen Dank. Ich bin wegen der Arbeit gekommen, aber wegen der Menschen geblieben.", "Dis-lui merci beaucoup. C'est le travail qui m'a fait venir, mais ce sont les gens qui m'ont fait rester."), ["Le ha encantado tu respuesta. Dice que eso mismo le pasó a ella en Colombia."]),
        o("El trabajo.", "matig", g("Het werk.", "Work.", "Die Arbeit.", "Le travail."), ["Ah, vale. Bueno, la abuela tiene que descansar. ¡Que disfrutes!"]),
        o("Me trajo un pájaro de papel.", "fout", g("Een papieren vogel heeft me gebracht.", "A paper bird brought me.", "Ein Papiervogel hat mich gebracht.", "Un oiseau en papier m'a amené."))
      ] },
      { p: "Ella dice que de joven también dejó su pueblo para trabajar en la ciudad. ¿Fue difícil para ti al principio?", opts: [
        o("Sí, los primeros meses no conocía a nadie. Este café fue uno de los primeros sitios donde me sentí en casa.", "goed", g("Ja, de eerste maanden kende ik niemand. Dit café was een van de eerste plekken waar ik me thuis voelde.", "Yes, the first months I didn't know anyone. This café was one of the first places where I felt at home.", "Ja, in den ersten Monaten kannte ich niemanden. Dieses Café war einer der ersten Orte, an denen ich mich zu Hause gefühlt habe.", "Oui, les premiers mois, je ne connaissais personne. Ce café a été l'un des premiers endroits où je me sentais chez moi."), ["Eso me emociona, de verdad. Para eso abrimos este café."]),
        o("Un poco.", "matig", g("Een beetje.", "A little.", "Ein bisschen.", "Un peu."), ["Ya... Bueno, que disfrutes del café. ¡Hasta luego!"]),
        o("Al principio fui un sombrero.", "fout", g("In het begin was ik een hoed.", "At first I was a hat.", "Am Anfang war ich ein Hut.", "Au début, j'étais un chapeau."))
      ] },
      { p: "Mi abuela quiere enseñarte a hacer empanadas el domingo. ¿Te animas?", opts: [
        o("¡Claro que sí! Pero aviso: en la cocina soy un desastre.", "goed", g("Natuurlijk! Maar ik waarschuw je: in de keuken ben ik een ramp.", "Of course! But I warn you: I'm a disaster in the kitchen.", "Na klar! Aber ich warne dich: In der Küche bin ich eine Katastrophe.", "Bien sûr ! Mais je préviens : en cuisine, je suis une catastrophe."), ["¡Ja, ja! Dice que con ella aprende cualquiera."]),
        o("No sé.", "matig", g("Weet ik niet.", "I don't know.", "Weiß ich nicht.", "Je ne sais pas."), ["Vale, no pasa nada. ¡Que tengas un buen día!"]),
        o("El domingo cocino con mis zapatos.", "fout", g("Zondag kook ik met mijn schoenen.", "On Sunday I cook with my shoes.", "Am Sonntag koche ich mit meinen Schuhen.", "Dimanche, je cuisine avec mes chaussures."))
      ] },
      { p: "Entonces el domingo a las once. Ya eres parte de la familia, ¿sabes?", opts: [
        o("Gracias, Mateo. Eso significa mucho para mí. Allí estaré con mucho gusto.", "goed", g("Dank je, Mateo. Dat betekent veel voor me. Ik kom met veel plezier.", "Thank you, Mateo. That means a lot to me. I'll be there with pleasure.", "Danke, Mateo. Das bedeutet mir viel. Ich komme sehr gern.", "Merci, Mateo. Ça compte beaucoup pour moi. J'y serai avec plaisir."), ["¡Genial! Hasta el domingo. ¡Cuídate mucho!"]),
        o("Vale.", "matig", g("Oké.", "OK.", "Okay.", "D'accord."), ["Bueno, hasta el domingo."]),
        o("La familia es una bicicleta verde.", "fout", g("De familie is een groene fiets.", "The family is a green bicycle.", "Die Familie ist ein grünes Fahrrad.", "La famille est un vélo vert."))
      ] }
      ]
    },
    restaurant: {
      3: [
      { p: "¡Bienvenidos otra vez! ¿Qué tal la paella la última vez? ¿Les gustó?", opts: [
        o("Estaba buenísima. Por eso hemos vuelto con unos amigos.", "goed", g("Hij was heerlijk. Daarom zijn we teruggekomen met een paar vrienden.", "It was delicious. That's why we've come back with some friends.", "Sie war super lecker. Deshalb sind wir mit ein paar Freunden wiedergekommen.", "Elle était délicieuse. C'est pour ça qu'on est revenus avec des amis."), ["¡Qué alegría! Les preparo una mesa para seis."]),
        o("Sí.", "matig", g("Ja.", "Yes.", "Ja.", "Oui."), ["Ah, vale. Bueno, siéntense donde quieran. ¡Que disfruten!"]),
        o("La paella bailó con mi abuelo.", "fout", g("De paella danste met mijn opa.", "The paella danced with my grandfather.", "Die Paella hat mit meinem Opa getanzt.", "La paella a dansé avec mon grand-père."))
      ] },
      { p: "Perfecto. ¿Alguien tiene alguna alergia o algo que no pueda comer?", opts: [
        o("Sí, mi amiga no puede comer gluten. ¿Hay platos sin gluten?", "goed", g("Ja, mijn vriendin mag geen gluten eten. Zijn er glutenvrije gerechten?", "Yes, my friend can't eat gluten. Are there gluten-free dishes?", "Ja, meine Freundin darf kein Gluten essen. Gibt es glutenfreie Gerichte?", "Oui, mon amie ne peut pas manger de gluten. Il y a des plats sans gluten ?"), ["Sí, el arroz y casi todos los pescados. Ahora se lo explico al cocinero."]),
        o("No sé.", "matig", g("Weet ik niet.", "I don't know.", "Weiß ich nicht.", "Je ne sais pas."), ["Vale, pregúntenlo con calma y me avisan. ¡Que disfruten!"]),
        o("Mi alergia es de color naranja.", "fout", g("Mijn allergie is oranje.", "My allergy is orange.", "Meine Allergie ist orange.", "Mon allergie est orange."))
      ] },
      { p: "Ay, perdonen. El cocinero dice que hoy se nos ha acabado el arroz negro.", opts: [
        o("No pasa nada. Entonces, ¿qué nos recomiendas en su lugar?", "goed", g("Geeft niets. Wat raad je ons dan in plaats daarvan aan?", "No problem. Then what do you recommend instead?", "Kein Problem. Was empfiehlst du uns dann stattdessen?", "Pas de souci. Alors, qu'est-ce que tu nous conseilles à la place ?"), ["El pescado a la plancha está riquísimo hoy, y no tiene gluten."]),
        o("Qué pena.", "matig", g("Jammer.", "What a shame.", "Schade.", "Dommage."), ["Sí, lo siento. Bueno, miren la carta con calma. ¡Que disfruten!"]),
        o("El arroz se fue de vacaciones a la luna.", "fout", g("De rijst is op vakantie naar de maan gegaan.", "The rice went on holiday to the moon.", "Der Reis ist in den Urlaub auf den Mond gefahren.", "Le riz est parti en vacances sur la lune."))
      ] },
      { p: "¿Les ha gustado todo? Mi padre quiere saber qué tal el pescado.", opts: [
        o("Dile que estaba perfecto. Ha sido una cena estupenda, muchas gracias.", "goed", g("Zeg hem dat hij perfect was. Het was een geweldig diner, hartelijk dank.", "Tell him it was perfect. It's been a wonderful dinner, thank you very much.", "Sag ihm, er war perfekt. Es war ein tolles Abendessen, vielen Dank.", "Dis-lui qu'il était parfait. C'était un dîner formidable, merci beaucoup."), ["¡Se lo digo ahora mismo! Gracias a ustedes. ¡Hasta la próxima!"]),
        o("Sí.", "matig", g("Ja.", "Yes.", "Ja.", "Oui."), ["Vale. Ahora les traigo la cuenta. ¡Que tengan buena noche!"]),
        o("El pescado sabe tocar el piano.", "fout", g("De vis kan piano spelen.", "The fish can play the piano.", "Der Fisch kann Klavier spielen.", "Le poisson sait jouer du piano."))
      ] }
      ],
      4: [
      { p: "¡Hoy es una noche especial! Mi padre cumple sesenta años y celebramos aquí con los clientes de siempre.", opts: [
        o("¡Qué bonito! Muchas felicidades a tu padre. Gracias por invitarnos.", "goed", g("Wat mooi! Van harte gefeliciteerd met je vader. Bedankt voor de uitnodiging.", "How lovely! Many congratulations to your father. Thank you for inviting us.", "Wie schön! Herzlichen Glückwunsch an deinen Vater. Danke für die Einladung.", "C'est beau ! Joyeux anniversaire à ton père ! Merci de nous avoir invités."), ["¡Faltaría más! Ustedes son casi de la familia."]),
        o("Ah, bien.", "matig", g("O, goed.", "Oh, good.", "Ach, gut.", "Ah, bien."), ["Sí... Bueno, siéntense donde quieran. ¡Que disfruten!"]),
        o("Mi cumpleaños es un caracol.", "fout", g("Mijn verjaardag is een slak.", "My birthday is a snail.", "Mein Geburtstag ist eine Schnecke.", "Mon anniversaire est un escargot."))
      ] },
      { p: "Mi padre abrió este restaurante hace treinta años, cuando llegó de Valencia sin nada.", opts: [
        o("¡Qué historia! Debe de estar muy orgulloso de lo que ha construido.", "goed", g("Wat een verhaal! Hij moet heel trots zijn op wat hij heeft opgebouwd.", "What a story! He must be very proud of what he's built.", "Was für eine Geschichte! Er muss sehr stolz sein auf das, was er aufgebaut hat.", "Quelle histoire ! Il doit être très fier de ce qu'il a construit."), ["Lo está, aunque siempre dice que lo mejor no es el restaurante, sino la gente."]),
        o("Mucho tiempo.", "matig", g("Lange tijd.", "A long time.", "Lange Zeit.", "Longtemps."), ["Sí... Bueno, voy a la cocina. ¡Que disfruten!"]),
        o("Valencia cabe en una botella.", "fout", g("Valencia past in een fles.", "Valencia fits in a bottle.", "Valencia passt in eine Flasche.", "Valence tient dans une bouteille."))
      ] },
      { p: "Y tú, ¿has pensado alguna vez en abrir tu propio negocio?", opts: [
        o("A veces lo sueño, pero me da un poco de miedo. Admiro mucho a tu padre por haberlo hecho.", "goed", g("Soms droom ik ervan, maar ik vind het een beetje eng. Ik bewonder je vader enorm dat hij het gedaan heeft.", "Sometimes I dream about it, but it scares me a little. I really admire your father for doing it.", "Manchmal träume ich davon, aber es macht mir ein bisschen Angst. Ich bewundere deinen Vater sehr dafür, dass er es gemacht hat.", "Parfois j'en rêve, mais ça me fait un peu peur. J'admire beaucoup ton père de l'avoir fait."), ["Él siempre dice: el miedo no se quita pensando, se quita haciendo."]),
        o("No.", "matig", g("Nee.", "No.", "Nein.", "Non."), ["Ah, vale. Bueno, voy a atender otras mesas. ¡Que disfruten!"]),
        o("Mi negocio vive en un árbol.", "fout", g("Mijn zaak woont in een boom.", "My business lives in a tree.", "Mein Geschäft wohnt in einem Baum.", "Mon affaire habite dans un arbre."))
      ] },
      { p: "Mi padre quiere decir unas palabras. ¿Te gustaría brindar con nosotros?", opts: [
        o("Con mucho gusto. ¡Por tu padre y por muchos años más de buena comida!", "goed", g("Heel graag. Op je vader en op nog vele jaren lekker eten!", "With pleasure. To your father and to many more years of good food!", "Sehr gern. Auf deinen Vater und auf viele weitere Jahre gutes Essen!", "Avec plaisir. À ton père et à encore beaucoup d'années de bonne cuisine !"), ["¡Salud! Le has emocionado, mira cómo sonríe."]),
        o("Vale.", "matig", g("Oké.", "OK.", "Okay.", "D'accord."), ["Bueno... ¡salud! Que disfruten de la noche."]),
        o("Brindo por mi calcetín izquierdo.", "fout", g("Ik proost op mijn linkersok.", "I toast to my left sock.", "Ich trinke auf meine linke Socke.", "Je trinque à ma chaussette gauche."))
      ] },
      { p: "Gracias por venir esta noche. Para nosotros, clientes como ustedes son lo más bonito de este trabajo.", opts: [
        o("Gracias a ustedes. Aquí siempre nos sentimos como en casa. ¡Hasta muy pronto!", "goed", g("Jullie bedankt. Hier voelen we ons altijd thuis. Tot heel gauw!", "Thank you. We always feel at home here. See you very soon!", "Danke euch. Hier fühlen wir uns immer wie zu Hause. Bis ganz bald!", "Merci à vous. Ici, on se sent toujours comme à la maison. À très bientôt !"), ["¡Hasta muy pronto! Que tengan buena noche y cuídense."]),
        o("Adiós.", "matig", g("Dag.", "Bye.", "Tschüss.", "Au revoir."), ["Adiós, que tengan buena noche."]),
        o("Mi casa es un submarino.", "fout", g("Mijn huis is een onderzeeër.", "My house is a submarine.", "Mein Haus ist ein U-Boot.", "Ma maison est un sous-marin."))
      ] }
      ]
    },
    taxi: {
      3: [
      { p: "¡Hola otra vez! ¿Al aeropuerto? Te veo con prisa.", opts: [
        o("Sí, mi vuelo sale a las siete y ya voy un poco tarde.", "goed", g("Ja, mijn vlucht vertrekt om zeven uur en ik ben al een beetje laat.", "Yes, my flight leaves at seven and I'm already a bit late.", "Ja, mein Flug geht um sieben und ich bin schon ein bisschen spät dran.", "Oui, mon vol part à sept heures et je suis déjà un peu en retard."), ["Tranquilo, vamos a llegar. Conozco un camino más rápido."]),
        o("Sí.", "matig", g("Ja.", "Yes.", "Ja.", "Oui."), ["Vale. Pongo la radio y te aviso cuando lleguemos. ¡Que te vaya bien!"]),
        o("Mi vuelo es una tortilla.", "fout", g("Mijn vlucht is een omelet.", "My flight is an omelette.", "Mein Flug ist ein Omelett.", "Mon vol est une omelette."))
      ] },
      { p: "Uf, hay un accidente en la autopista. Voy a ir por la carretera vieja, ¿te parece bien?", opts: [
        o("Sí, claro, tú conoces la ciudad mejor que yo. Confío en ti.", "goed", g("Ja, natuurlijk, jij kent de stad beter dan ik. Ik vertrouw je.", "Yes, of course, you know the city better than I do. I trust you.", "Ja, klar, du kennst die Stadt besser als ich. Ich vertraue dir.", "Oui, bien sûr, tu connais la ville mieux que moi. Je te fais confiance."), ["Gracias. Por aquí tardamos veinte minutos."]),
        o("Vale.", "matig", g("Oké.", "OK.", "Okay.", "D'accord."), ["Bueno, pues vamos. Ya casi llegamos. ¡Que te vaya bien!"]),
        o("La carretera vieja canta ópera.", "fout", g("De oude weg zingt opera.", "The old road sings opera.", "Die alte Straße singt Oper.", "L'ancienne route chante de l'opéra."))
      ] },
      { p: "¿Y a dónde vuelas? ¿Vacaciones o trabajo?", opts: [
        o("Voy a casa a ver a mis padres. Hace seis meses que no los veo.", "goed", g("Ik ga naar huis, naar mijn ouders. Ik heb ze zes maanden niet gezien.", "I'm going home to see my parents. I haven't seen them for six months.", "Ich fliege nach Hause zu meinen Eltern. Ich habe sie seit sechs Monaten nicht gesehen.", "Je rentre voir mes parents. Ça fait six mois que je ne les ai pas vus."), ["¡Qué bonito! Te entiendo, yo también cuento los días para ver a mi madre."]),
        o("Familia.", "matig", g("Familie.", "Family.", "Familie.", "Famille."), ["Ah, qué bien. Bueno, ya casi llegamos. ¡Que te vaya bien!"]),
        o("Vuelo con alas de cartón.", "fout", g("Ik vlieg met kartonnen vleugels.", "I fly with cardboard wings.", "Ich fliege mit Pappflügeln.", "Je vole avec des ailes en carton."))
      ] },
      { p: "¡Llegamos! Y con quince minutos de sobra. Son treinta euros.", opts: [
        o("¡Eres un genio, Diego! Aquí tienes treinta y cinco. Muchas gracias por todo.", "goed", g("Je bent een genie, Diego! Hier is vijfendertig. Heel erg bedankt voor alles.", "You're a genius, Diego! Here's thirty-five. Thank you so much for everything.", "Du bist ein Genie, Diego! Hier sind fünfunddreißig. Vielen Dank für alles.", "Tu es un génie, Diego ! Voilà trente-cinq euros. Merci beaucoup pour tout."), ["¡De nada! Buen viaje y saludos a tus padres. ¡Cuídate!"]),
        o("Toma.", "matig", g("Hier.", "Here.", "Hier.", "Tiens."), ["Gracias. Buen viaje. Que te vaya bien."]),
        o("Treinta euros son un pingüino.", "fout", g("Dertig euro is een pinguïn.", "Thirty euros is a penguin.", "Dreißig Euro sind ein Pinguin.", "Trente euros, c'est un pingouin."))
      ] }
      ],
      4: [
      { p: "¡No me lo puedo creer, eres tú otra vez! ¿Qué tal el viaje a casa de tus padres?", opts: [
        o("Fue precioso. Mi madre lloró de alegría en el aeropuerto.", "goed", g("Het was prachtig. Mijn moeder huilde van blijdschap op het vliegveld.", "It was wonderful. My mother cried with joy at the airport.", "Es war wunderschön. Meine Mutter hat am Flughafen vor Freude geweint.", "C'était magnifique. Ma mère a pleuré de joie à l'aéroport."), ["Ay, qué bonito. Las madres son iguales en todas partes."]),
        o("Bien.", "matig", g("Goed.", "Fine.", "Gut.", "Bien."), ["Me alegro. Bueno, pongo un poco de música. ¡Que te vaya bien!"]),
        o("El viaje se comió mis maletas.", "fout", g("De reis heeft mijn koffers opgegeten.", "The trip ate my suitcases.", "Die Reise hat meine Koffer gegessen.", "Le voyage a mangé mes valises."))
      ] },
      { p: "Yo tengo noticias también: mi madre viene a vivir conmigo el mes que viene.", opts: [
        o("¡Qué maravilla, Diego! Después de tantos años, por fin vais a estar juntos.", "goed", g("Wat geweldig, Diego! Na zoveel jaren zijn jullie eindelijk samen.", "That's wonderful, Diego! After so many years, you'll finally be together.", "Wie wunderbar, Diego! Nach so vielen Jahren seid ihr endlich zusammen.", "C'est merveilleux, Diego ! Après tant d'années, vous allez enfin être ensemble."), ["Sí, pero estoy un poco nervioso. Ella no conoce a nadie aquí."]),
        o("Ah, vale.", "matig", g("O, oké.", "Oh, OK.", "Ach so.", "Ah, d'accord."), ["Sí... bueno. Ya casi llegamos. ¡Que te vaya bien!"]),
        o("Tu madre es una lámpara.", "fout", g("Je moeder is een lamp.", "Your mother is a lamp.", "Deine Mutter ist eine Lampe.", "Ta mère est une lampe."))
      ] },
      { p: "¿Tú qué hiciste para hacer amigos cuando llegaste aquí?", opts: [
        o("Me apunté a un curso de español y empecé a hablar con los vecinos. Poco a poco hice amigos.", "goed", g("Ik heb me ingeschreven voor een cursus Spaans en ben met de buren gaan praten. Beetje bij beetje heb ik vrienden gemaakt.", "I signed up for a Spanish course and started talking to the neighbours. Little by little I made friends.", "Ich habe mich für einen Spanischkurs angemeldet und angefangen, mit den Nachbarn zu reden. Nach und nach habe ich Freunde gefunden.", "J'ai pris un cours d'espagnol et j'ai commencé à parler avec les voisins. Petit à petit, je me suis fait des amis."), ["Es buena idea. En mi barrio hay un grupo de señoras que se reúnen los jueves."]),
        o("Nada.", "matig", g("Niets.", "Nothing.", "Nichts.", "Rien."), ["Ya... Bueno, aquí es. ¡Que te vaya bien!"]),
        o("Hablé con una lavadora.", "fout", g("Ik praatte met een wasmachine.", "I talked to a washing machine.", "Ich habe mit einer Waschmaschine geredet.", "J'ai parlé avec une machine à laver."))
      ] },
      { p: "Me has dado una idea. Oye, ¿te gustaría venir a comer un día con nosotros? Mi madre cocina arepas buenísimas.", opts: [
        o("¡Me encantaría! Así tu madre ya conoce a alguien en la ciudad.", "goed", g("Heel graag! Dan kent je moeder alvast iemand in de stad.", "I'd love to! That way your mother will already know someone in the city.", "Sehr gern! Dann kennt deine Mutter schon jemanden in der Stadt.", "J'adorerais ! Comme ça, ta mère connaîtra déjà quelqu'un en ville."), ["¡Exacto! Le va a hacer mucha ilusión."]),
        o("Quizás.", "matig", g("Misschien.", "Maybe.", "Vielleicht.", "Peut-être."), ["Vale, sin problema. ¡Que te vaya bien!"]),
        o("Las arepas conducen un camión.", "fout", g("De arepa's rijden in een vrachtwagen.", "The arepas drive a lorry.", "Die Arepas fahren einen Lastwagen.", "Les arepas conduisent un camion."))
      ] },
      { p: "Te apunto mi número. Llámame cuando quieras, aunque no necesites un taxi.", opts: [
        o("Gracias, Diego. Te llamo esta semana para quedar. ¡Saludos a tu madre!", "goed", g("Dank je, Diego. Ik bel je deze week om af te spreken. De groeten aan je moeder!", "Thanks, Diego. I'll call you this week to arrange it. Say hello to your mother!", "Danke, Diego. Ich rufe dich diese Woche an, damit wir uns verabreden. Grüß deine Mutter!", "Merci, Diego. Je t'appelle cette semaine pour qu'on se voie. Salue ta mère !"), ["¡Hecho! Hasta pronto. ¡Cuídate mucho!"]),
        o("Vale.", "matig", g("Oké.", "OK.", "Okay.", "D'accord."), ["Bueno, que te vaya bien."]),
        o("Mi teléfono duerme en la nevera.", "fout", g("Mijn telefoon slaapt in de koelkast.", "My phone sleeps in the fridge.", "Mein Handy schläft im Kühlschrank.", "Mon téléphone dort dans le frigo."))
      ] }
      ]
    },
    wonen: {
      3: [
      { p: "¡Buenos días! ¿Qué tal tu primera semana en el piso?", opts: [
        o("Muy bien, gracias. Ya he colocado todas mis cosas y Luna duerme en mi cama.", "goed", g("Heel goed, dank je. Ik heb al mijn spullen een plek gegeven en Luna slaapt op mijn bed.", "Very good, thanks. I've put all my things away and Luna sleeps on my bed.", "Sehr gut, danke. Ich habe schon alle meine Sachen eingeräumt und Luna schläft auf meinem Bett.", "Très bien, merci. J'ai déjà rangé toutes mes affaires et Luna dort sur mon lit."), ["¡Ja, ja! Ya te ha adoptado."]),
        o("Bien.", "matig", g("Goed.", "Fine.", "Gut.", "Bien."), ["Me alegro. Bueno, me voy a trabajar. ¡Que te vaya bien!"]),
        o("Mi semana es una almohada.", "fout", g("Mijn week is een kussen.", "My week is a pillow.", "Meine Woche ist ein Kissen.", "Ma semaine est un oreiller."))
      ] },
      { p: "Oye, ¿te funciona bien la calefacción? Anoche la mía no se encendía.", opts: [
        o("Pues la mía tampoco. Hacía bastante frío. ¿Llamamos al casero?", "goed", g("De mijne ook niet. Het was behoorlijk koud. Zullen we de verhuurder bellen?", "Mine didn't either. It was quite cold. Shall we call the landlord?", "Meine auch nicht. Es war ziemlich kalt. Rufen wir den Vermieter an?", "Le mien non plus. Il faisait assez froid. On appelle le propriétaire ?"), ["Sí, buena idea. Le llamo ahora mismo."]),
        o("No sé.", "matig", g("Weet ik niet.", "I don't know.", "Weiß ich nicht.", "Je ne sais pas."), ["Vale, ya lo miro yo luego. ¡Que te vaya bien!"]),
        o("La calefacción baila salsa.", "fout", g("De verwarming danst salsa.", "The heating dances salsa.", "Die Heizung tanzt Salsa.", "Le chauffage danse la salsa."))
      ] },
      { p: "El casero dice que viene el técnico mañana entre las diez y las dos. Yo trabajo. ¿Tú podrías estar en casa?", opts: [
        o("Sí, mañana trabajo desde casa. Yo le abro la puerta.", "goed", g("Ja, morgen werk ik thuis. Ik doe de deur voor hem open.", "Yes, tomorrow I'm working from home. I'll let him in.", "Ja, morgen arbeite ich von zu Hause. Ich mache ihm die Tür auf.", "Oui, demain je travaille à la maison. Je lui ouvrirai la porte."), ["¡Genial, me salvas la vida! Te dejo una copia de la factura en la mesa."]),
        o("Quizás.", "matig", g("Misschien.", "Maybe.", "Vielleicht.", "Peut-être."), ["Bueno, ya me dirás. ¡Que te vaya bien!"]),
        o("Mañana soy una ventana abierta.", "fout", g("Morgen ben ik een open raam.", "Tomorrow I'm an open window.", "Morgen bin ich ein offenes Fenster.", "Demain, je suis une fenêtre ouverte."))
      ] },
      { p: "Muchas gracias. Esta noche, si quieres, preparo yo la cena.", opts: [
        o("¡Qué amable! Entonces yo pongo el postre. Hasta esta noche.", "goed", g("Wat aardig! Dan zorg ik voor het toetje. Tot vanavond.", "How kind! Then I'll bring dessert. See you tonight.", "Wie nett! Dann bringe ich den Nachtisch. Bis heute Abend.", "C'est gentil ! Alors je m'occupe du dessert. À ce soir."), ["¡Trato hecho! Hasta luego."]),
        o("Vale.", "matig", g("Oké.", "OK.", "Okay.", "D'accord."), ["Bueno, hasta luego."]),
        o("El postre se fue en tren.", "fout", g("Het toetje is met de trein vertrokken.", "The dessert left by train.", "Der Nachtisch ist mit dem Zug weggefahren.", "Le dessert est parti en train."))
      ] }
      ],
      4: [
      { p: "Perdona que llegue tan tarde. Ha sido una noche muy dura en el hospital.", opts: [
        o("No pasa nada. ¿Quieres un té? Siéntate y cuéntame qué ha pasado.", "goed", g("Geeft niets. Wil je een thee? Ga zitten en vertel wat er is gebeurd.", "No problem. Do you want some tea? Sit down and tell me what happened.", "Kein Problem. Möchtest du einen Tee? Setz dich und erzähl, was passiert ist.", "Pas de souci. Tu veux un thé ? Assieds-toi et raconte-moi ce qui s'est passé."), ["Gracias, de verdad. Me viene muy bien hablar con alguien."]),
        o("Vale.", "matig", g("Oké.", "OK.", "Okay.", "D'accord."), ["Bueno... me voy a dormir. ¡Que descanses!"]),
        o("El hospital es de chocolate blanco.", "fout", g("Het ziekenhuis is van witte chocolade.", "The hospital is made of white chocolate.", "Das Krankenhaus ist aus weißer Schokolade.", "L'hôpital est en chocolat blanc."))
      ] },
      { p: "Esta noche un paciente mayor me cogió la mano y no me la soltó. Estaba muy solo.", opts: [
        o("Qué bonito que estuvieras a su lado. Tu trabajo es muy importante.", "goed", g("Wat mooi dat jij bij hem was. Jouw werk is heel belangrijk.", "How lovely that you were by his side. Your work is very important.", "Wie schön, dass du bei ihm warst. Deine Arbeit ist sehr wichtig.", "C'est beau que tu aies été à ses côtés. Ton travail est très important."), ["A veces se me olvida. Gracias por recordármelo."]),
        o("Ah.", "matig", g("O.", "Oh.", "Ach.", "Ah."), ["Sí... Bueno, me voy a dormir. ¡Que descanses!"]),
        o("Mi mano es una cuchara de madera.", "fout", g("Mijn hand is een houten lepel.", "My hand is a wooden spoon.", "Meine Hand ist ein Holzlöffel.", "Ma main est une cuillère en bois."))
      ] },
      { p: "¿Y tú? A veces te oigo hablar por teléfono con tu familia. ¿Los echas de menos?", opts: [
        o("Mucho, sobre todo a mi hermana pequeña. Pero vivir aquí contigo me ayuda mucho.", "goed", g("Heel erg, vooral mijn zusje. Maar hier met jou wonen helpt me veel.", "A lot, especially my little sister. But living here with you helps me a lot.", "Sehr, vor allem meine kleine Schwester. Aber hier mit dir zu wohnen hilft mir sehr.", "Beaucoup, surtout ma petite sœur. Mais vivre ici avec toi m'aide beaucoup."), ["¡Qué bonito! A mí también me gusta mucho vivir contigo."]),
        o("Sí.", "matig", g("Ja.", "Yes.", "Ja.", "Oui."), ["Ya... Bueno, me voy a dormir. ¡Que descanses!"]),
        o("Mi familia vive en una tetera.", "fout", g("Mijn familie woont in een theepot.", "My family lives in a teapot.", "Meine Familie wohnt in einer Teekanne.", "Ma famille habite dans une théière."))
      ] },
      { p: "Oye, ¿y si invitamos a tu hermana a pasar unos días aquí? Hay sitio en el salón.", opts: [
        o("¿De verdad? ¡Le haría muchísima ilusión! Se lo pregunto esta noche.", "goed", g("Echt? Daar zou ze ontzettend blij mee zijn! Ik vraag het haar vanavond.", "Really? She'd be so excited! I'll ask her tonight.", "Wirklich? Darüber würde sie sich riesig freuen! Ich frage sie heute Abend.", "Vraiment ? Ça lui ferait tellement plaisir ! Je lui demande ce soir."), ["¡Perfecto! Así la conozco. Seguro que nos llevamos muy bien."]),
        o("Quizás.", "matig", g("Misschien.", "Maybe.", "Vielleicht.", "Peut-être."), ["Vale, piénsalo. ¡Que descanses!"]),
        o("El salón tiene dientes de oro.", "fout", g("De woonkamer heeft gouden tanden.", "The living room has golden teeth.", "Das Wohnzimmer hat goldene Zähne.", "Le salon a des dents en or."))
      ] },
      { p: "Me alegro mucho de que vinieras a vivir aquí. Al final, Luna y yo ganamos una amistad.", opts: [
        o("Yo también, Martina. Esto es mucho más que un piso. Ahora ve a dormir, que te lo mereces.", "goed", g("Ik ook, Martina. Dit is veel meer dan een appartement. Ga nu maar slapen, je hebt het verdiend.", "Me too, Martina. This is much more than a flat. Now go and sleep, you deserve it.", "Ich auch, Martina. Das ist viel mehr als eine Wohnung. Jetzt geh schlafen, du hast es dir verdient.", "Moi aussi, Martina. C'est bien plus qu'un appartement. Maintenant, va dormir, tu l'as mérité."), ["Tienes razón. Buenas noches, y gracias por todo. ¡Hasta mañana!"]),
        o("Vale.", "matig", g("Oké.", "OK.", "Okay.", "D'accord."), ["Bueno, buenas noches. ¡Hasta mañana!"]),
        o("La amistad se fue en patinete.", "fout", g("De vriendschap is op een step vertrokken.", "Friendship left on a scooter.", "Die Freundschaft ist mit dem Roller weggefahren.", "L'amitié est partie en trottinette."))
      ] }
      ]
    },
    uitnodiging: {
      3: [
      { p: "¡Hola! Gracias otra vez por venir a mi cumpleaños. ¿Lo pasaste bien?", opts: [
        o("¡Me lo pasé genial! La comida estaba buenísima y tu familia es encantadora.", "goed", g("Ik vond het geweldig! Het eten was heerlijk en je familie is fantastisch.", "I had a great time! The food was delicious and your family is lovely.", "Es war super! Das Essen war köstlich und deine Familie ist reizend.", "C'était génial ! La nourriture était délicieuse et ta famille est adorable."), ["¡Qué bien! Mi madre no para de hablar de ti."]),
        o("Sí.", "matig", g("Ja.", "Yes.", "Ja.", "Oui."), ["Me alegro. Bueno, te dejo. ¡Nos vemos!"]),
        o("Mi cumpleaños come zanahorias.", "fout", g("Mijn verjaardag eet wortels.", "My birthday eats carrots.", "Mein Geburtstag isst Karotten.", "Mon anniversaire mange des carottes."))
      ] },
      { p: "Ella dice que le encantaron tus flores. ¿Dónde las compraste? Eran preciosas.", opts: [
        o("En el mercado de mi barrio. La florista me ayudó a elegirlas.", "goed", g("Op de markt in mijn buurt. De bloemiste hielp me ze uit te kiezen.", "At the market in my neighbourhood. The florist helped me choose them.", "Auf dem Markt in meinem Viertel. Die Floristin hat mir beim Aussuchen geholfen.", "Au marché de mon quartier. C'est la fleuriste qui les a choisies avec moi."), ["¡Pues acertó! Eran sus favoritas."]),
        o("En una tienda.", "matig", g("In een winkel.", "In a shop.", "In einem Laden.", "Dans un magasin."), ["Ah, vale. Bueno, ¡nos vemos!"]),
        o("Las flores hablan alemán.", "fout", g("De bloemen spreken Duits.", "The flowers speak German.", "Die Blumen sprechen Deutsch.", "Les fleurs parlent allemand."))
      ] },
      { p: "Oye, ¿te acuerdas de mi primo Andrés? Le caíste muy bien y quiere jugar al fútbol contigo el domingo.", opts: [
        o("¡Claro que me acuerdo! Me encantaría, aunque hace años que no juego.", "goed", g("Natuurlijk weet ik dat nog! Heel graag, al heb ik al jaren niet gespeeld.", "Of course I remember! I'd love to, although I haven't played for years.", "Klar erinnere ich mich! Sehr gern, auch wenn ich seit Jahren nicht gespielt habe.", "Bien sûr que je m'en souviens ! J'adorerais, même si ça fait des années que je ne joue plus."), ["¡No importa! Es un partido entre amigos, solo para divertirse."]),
        o("No sé.", "matig", g("Weet ik niet.", "I don't know.", "Weiß ich nicht.", "Je ne sais pas."), ["Vale, ya me dirás. ¡Nos vemos!"]),
        o("Mi primo es una nube de lluvia.", "fout", g("Mijn neef is een regenwolk.", "My cousin is a rain cloud.", "Mein Cousin ist eine Regenwolke.", "Mon cousin est un nuage de pluie."))
      ] },
      { p: "Juegan a las diez en el parque del Retiro. Después siempre comen juntos.", opts: [
        o("Perfecto, allí estaré. ¡Gracias por pensar en mí, Camila!", "goed", g("Prima, ik zal er zijn. Bedankt dat je aan me dacht, Camila!", "Perfect, I'll be there. Thanks for thinking of me, Camila!", "Perfekt, ich bin da. Danke, dass du an mich gedacht hast, Camila!", "Parfait, j'y serai. Merci d'avoir pensé à moi, Camila !"), ["¡Para eso están los amigos! Hasta pronto, ¡cuídate!"]),
        o("Ok.", "matig", g("Oké.", "OK.", "Okay.", "OK."), ["Vale. Hasta pronto."]),
        o("El parque juega al ajedrez.", "fout", g("Het park speelt schaak.", "The park plays chess.", "Der Park spielt Schach.", "Le parc joue aux échecs."))
      ] }
      ],
      4: [
      { p: "Hola... ¿Tienes un momento? Necesito contarte algo importante.", opts: [
        o("Claro, Camila. Para ti siempre tengo tiempo. ¿Qué pasa?", "goed", g("Natuurlijk, Camila. Voor jou heb ik altijd tijd. Wat is er?", "Of course, Camila. I always have time for you. What's up?", "Klar, Camila. Für dich habe ich immer Zeit. Was ist los?", "Bien sûr, Camila. Pour toi, j'ai toujours le temps. Qu'est-ce qui se passe ?"), ["Gracias. Es que me han ofrecido un trabajo en México, en mi ciudad."]),
        o("Ahora no.", "matig", g("Nu niet.", "Not now.", "Jetzt nicht.", "Pas maintenant."), ["Vale, no pasa nada. Ya hablamos otro día. ¡Nos vemos!"]),
        o("Mi momento es una jirafa.", "fout", g("Mijn moment is een giraf.", "My moment is a giraffe.", "Mein Moment ist eine Giraffe.", "Mon moment est une girafe."))
      ] },
      { p: "Es una gran oportunidad, pero me da mucha pena dejar Madrid... y dejarte a ti.", opts: [
        o("Te entiendo. Yo también te voy a echar mucho de menos, pero me alegro muchísimo por ti.", "goed", g("Ik begrijp je. Ik ga je ook heel erg missen, maar ik ben heel blij voor je.", "I understand. I'm going to miss you a lot too, but I'm very happy for you.", "Ich verstehe dich. Ich werde dich auch sehr vermissen, aber ich freue mich sehr für dich.", "Je te comprends. Tu vas beaucoup me manquer aussi, mais ça me fait très plaisir pour toi."), ["Gracias. Necesitaba oír eso."]),
        o("Ah, vale.", "matig", g("O, oké.", "Oh, OK.", "Ach so.", "Ah, d'accord."), ["Sí... Bueno, ya hablaremos. ¡Nos vemos!"]),
        o("Madrid es una pelota de tenis.", "fout", g("Madrid is een tennisbal.", "Madrid is a tennis ball.", "Madrid ist ein Tennisball.", "Madrid est une balle de tennis."))
      ] },
      { p: "¿Tú qué harías en mi lugar?", opts: [
        o("Creo que aceptaría. Tu familia está allí, y la amistad no se rompe por la distancia.", "goed", g("Ik denk dat ik het zou aannemen. Je familie is daar, en vriendschap gaat niet kapot door afstand.", "I think I'd accept. Your family is there, and distance won't break a friendship.", "Ich glaube, ich würde annehmen. Deine Familie ist dort, und Freundschaft zerbricht nicht an der Entfernung.", "Je crois que j'accepterais. Ta famille est là-bas, et l'amitié ne se brise pas avec la distance."), ["Tienes razón. Mi madre se pondría tan contenta..."]),
        o("No sé.", "matig", g("Weet ik niet.", "I don't know.", "Weiß ich nicht.", "Je ne sais pas."), ["Ya, es difícil. Bueno, lo pensaré. ¡Nos vemos!"]),
        o("En tu lugar pintaría la luna.", "fout", g("In jouw plaats zou ik de maan schilderen.", "In your place I'd paint the moon.", "An deiner Stelle würde ich den Mond malen.", "À ta place, je peindrais la lune."))
      ] },
      { p: "¿Me prometes que vendrás a visitarme? Mi madre ya te considera de la familia.", opts: [
        o("Te lo prometo. Y así por fin pruebo los tamales en México.", "goed", g("Dat beloof ik. En dan proef ik eindelijk tamales in Mexico.", "I promise. And then I'll finally taste tamales in Mexico.", "Versprochen. Und dann probiere ich endlich Tamales in Mexiko.", "Promis. Et comme ça, je goûterai enfin les tamales au Mexique."), ["¡Trato hecho! Te espero con los brazos abiertos."]),
        o("Quizás.", "matig", g("Misschien.", "Maybe.", "Vielleicht.", "Peut-être."), ["Bueno... ya veremos. ¡Nos vemos!"]),
        o("Prometo comer una silla.", "fout", g("Ik beloof een stoel op te eten.", "I promise to eat a chair.", "Ich verspreche, einen Stuhl zu essen.", "Je promets de manger une chaise."))
      ] },
      { p: "Antes de irme, quiero hacer una última cena con todos. ¿Me ayudas a organizarla?", opts: [
        o("¡Por supuesto! Yo me encargo de la música y del postre. Será una noche inolvidable.", "goed", g("Natuurlijk! Ik zorg voor de muziek en het toetje. Het wordt een onvergetelijke avond.", "Of course! I'll take care of the music and dessert. It'll be an unforgettable night.", "Natürlich! Ich kümmere mich um die Musik und den Nachtisch. Es wird ein unvergesslicher Abend.", "Bien sûr ! Je m'occupe de la musique et du dessert. Ce sera une soirée inoubliable."), ["¡Eres la mejor persona que conozco! Hasta pronto, ¡cuídate mucho!"]),
        o("Vale.", "matig", g("Oké.", "OK.", "Okay.", "D'accord."), ["Bueno, gracias. ¡Nos vemos!"]),
        o("La cena vuela como un pájaro.", "fout", g("Het etentje vliegt als een vogel.", "The dinner flies like a bird.", "Das Abendessen fliegt wie ein Vogel.", "Le dîner vole comme un oiseau."))
      ] }
      ]
    },
    toerist: {
      3: [
      { p: "¡Viniste! Qué bien. La banda empieza en diez minutos. ¿Y tu amiga?", opts: [
        o("Está comprando algo de beber. Ahora viene. ¡Hay muchísima gente!", "goed", g("Ze haalt iets te drinken. Ze komt zo. Er zijn ontzettend veel mensen!", "She's getting something to drink. She'll be here soon. There are so many people!", "Sie holt etwas zu trinken. Sie kommt gleich. Hier sind unglaublich viele Leute!", "Elle achète quelque chose à boire. Elle arrive. Il y a un monde fou !"), ["Sí, todo el pueblo viene a la fiesta. Es la más importante del año."]),
        o("Viene.", "matig", g("Ze komt.", "She's coming.", "Sie kommt.", "Elle arrive."), ["Ah, vale. Bueno, ¡que disfrutes del concierto!"]),
        o("Mi amiga es un tambor.", "fout", g("Mijn vriendin is een trommel.", "My friend is a drum.", "Meine Freundin ist eine Trommel.", "Mon amie est un tambour."))
      ] },
      { p: "¿Qué hicieron hoy? Yo fui al cementerio a llevar flores a la tumba de mi bisabuelo.", opts: [
        o("Qué bonito gesto. Subimos a la montaña y vimos todo el valle.", "goed", g("Wat een mooi gebaar. Wij zijn de berg op gegaan en hebben de hele vallei gezien.", "What a lovely gesture. We went up the mountain and saw the whole valley.", "Was für eine schöne Geste. Wir sind auf den Berg gestiegen und haben das ganze Tal gesehen.", "Quel beau geste. Nous, on est montés à la montagne et on a vu toute la vallée."), ["¡Qué envidia! Mi abuela me contaba que de niña subía allí cada domingo."]),
        o("Nada especial.", "matig", g("Niets bijzonders.", "Nothing special.", "Nichts Besonderes.", "Rien de spécial."), ["Ah, vale. Bueno, ¡que disfrutes del concierto!"]),
        o("Hoy fuimos dentro de una sandía.", "fout", g("Vandaag zijn we in een watermeloen geweest.", "Today we went inside a watermelon.", "Heute waren wir in einer Wassermelone.", "Aujourd'hui, on est allés dans une pastèque."))
      ] },
      { p: "Ay, me acaban de decir que han cancelado el autobús de mañana a Madrid. ¡Y yo me iba mañana!", opts: [
        o("¡Qué mala suerte! Mañana vamos en coche a Madrid. Si quieres, vienes con nosotros.", "goed", g("Wat een pech! Wij gaan morgen met de auto naar Madrid. Als je wilt, rij je met ons mee.", "What bad luck! We're driving to Madrid tomorrow. If you like, you can come with us.", "So ein Pech! Wir fahren morgen mit dem Auto nach Madrid. Wenn du willst, kommst du mit uns.", "Pas de chance ! Demain, on va à Madrid en voiture. Si tu veux, tu viens avec nous."), ["¿En serio? ¡Muchísimas gracias! Pago yo la gasolina."]),
        o("Qué pena.", "matig", g("Wat jammer.", "What a shame.", "Wie schade.", "Quel dommage."), ["Sí... Bueno, ya buscaré algo. ¡Que disfrutes del concierto!"]),
        o("El autobús se convirtió en mariposa.", "fout", g("De bus is een vlinder geworden.", "The bus turned into a butterfly.", "Der Bus hat sich in einen Schmetterling verwandelt.", "Le bus s'est transformé en papillon."))
      ] },
      { p: "Entonces quedamos mañana a las nueve en la plaza. ¡Me han salvado el viaje!", opts: [
        o("A las nueve en la plaza, perfecto. ¡Y ahora, a bailar!", "goed", g("Om negen uur op het plein, prima. En nu: dansen!", "Nine o'clock in the square, perfect. And now, let's dance!", "Um neun auf dem Platz, perfekt. Und jetzt wird getanzt!", "Neuf heures sur la place, parfait. Et maintenant, on danse !"), ["¡Eso! Hasta mañana entonces. ¡Que disfrutes de la noche!"]),
        o("Ok.", "matig", g("Oké.", "OK.", "Okay.", "OK."), ["Vale. Hasta mañana."]),
        o("La plaza duerme en mi bolsillo.", "fout", g("Het plein slaapt in mijn zak.", "The square sleeps in my pocket.", "Der Platz schläft in meiner Tasche.", "La place dort dans ma poche."))
      ] }
      ],
      4: [
      { p: "¡Ya casi llegamos a Madrid! Qué rápido se pasó el viaje con ustedes.", opts: [
        o("Igualmente. Ha sido un placer conocerte, Tomás.", "goed", g("Insgelijks. Het was een plezier je te leren kennen, Tomás.", "Likewise. It's been a pleasure meeting you, Tomás.", "Gleichfalls. Es war schön, dich kennenzulernen, Tomás.", "De même. Ça a été un plaisir de te rencontrer, Tomás."), ["Igualmente. Este viaje ha sido muy especial para mí."]),
        o("Sí.", "matig", g("Ja.", "Yes.", "Ja.", "Oui."), ["Ya... Bueno, ¡que disfrutes del viaje!"]),
        o("Madrid es un helado de fresa.", "fout", g("Madrid is een aardbeienijsje.", "Madrid is a strawberry ice cream.", "Madrid ist ein Erdbeereis.", "Madrid est une glace à la fraise."))
      ] },
      { p: "¿Saben? Ayer, delante de la puerta azul, lloré por primera vez en años. Sentí a mi abuela muy cerca.", opts: [
        o("Es normal, Tomás. Has cumplido su sueño de volver. Seguro que estaría muy orgullosa de ti.", "goed", g("Dat is normaal, Tomás. Je hebt haar droom om terug te gaan waargemaakt. Ze zou vast heel trots op je zijn.", "That's normal, Tomás. You've fulfilled her dream of going back. She'd surely be very proud of you.", "Das ist normal, Tomás. Du hast ihren Traum von der Rückkehr erfüllt. Sie wäre bestimmt sehr stolz auf dich.", "C'est normal, Tomás. Tu as réalisé son rêve de revenir. Elle serait sûrement très fière de toi."), ["Gracias. Ella murió el año pasado y este viaje era por ella."]),
        o("Ah.", "matig", g("O.", "Oh.", "Ach.", "Ah."), ["Sí... Bueno, ¡que disfrutes del viaje!"]),
        o("La puerta azul toca la trompeta.", "fout", g("De blauwe deur speelt trompet.", "The blue door plays the trumpet.", "Die blaue Tür spielt Trompete.", "La porte bleue joue de la trompette."))
      ] },
      { p: "Ella me enseñó a cocinar y a cantar las canciones de este pueblo, aunque yo nunca había estado aquí.", opts: [
        o("Qué bonito. Lo siento mucho, Tomás. ¿Cómo era ella?", "goed", g("Wat mooi. Wat erg voor je, Tomás. Hoe was ze?", "How lovely. I'm so sorry, Tomás. What was she like?", "Wie schön. Das tut mir sehr leid, Tomás. Wie war sie?", "C'est beau. Toutes mes condoléances, Tomás. Comment était-elle ?"), ["Alegre y valiente. Cruzó el océano sola con diecinueve años."]),
        o("Ah.", "matig", g("O.", "Oh.", "Ach.", "Ah."), ["Sí... Bueno, ¡que disfrutes del viaje!"]),
        o("Las canciones comen pan duro.", "fout", g("De liedjes eten oud brood.", "The songs eat stale bread.", "Die Lieder essen altes Brot.", "Les chansons mangent du pain dur."))
      ] },
      { p: "Si algún día van a Argentina, mi casa es su casa. Córdoba es preciosa en primavera.", opts: [
        o("¡Nos encantaría! Siempre he soñado con conocer Argentina.", "goed", g("Heel graag! Ik heb er altijd van gedroomd Argentinië te leren kennen.", "We'd love to! I've always dreamed of visiting Argentina.", "Sehr gern! Ich habe immer davon geträumt, Argentinien kennenzulernen.", "On adorerait ! J'ai toujours rêvé de découvrir l'Argentine."), ["¡Entonces no hay más que hablar! Les enseño la ciudad."]),
        o("Quizás.", "matig", g("Misschien.", "Maybe.", "Vielleicht.", "Peut-être."), ["Bueno, ya veremos. ¡Que disfrutes del viaje!"]),
        o("Argentina es mi cepillo de dientes.", "fout", g("Argentinië is mijn tandenborstel.", "Argentina is my toothbrush.", "Argentinien ist meine Zahnbürste.", "L'Argentine est ma brosse à dents."))
      ] },
      { p: "Bueno, aquí me bajo. Gracias por todo, de verdad. Nunca olvidaré este viaje.", opts: [
        o("Yo tampoco. Escríbenos cuando llegues a casa. ¡Buen viaje, Tomás!", "goed", g("Ik ook niet. Stuur ons een bericht als je thuis bent. Goede reis, Tomás!", "Neither will I. Write to us when you get home. Have a good trip, Tomás!", "Ich auch nicht. Schreib uns, wenn du zu Hause bist. Gute Reise, Tomás!", "Moi non plus. Écris-nous quand tu arrives chez toi. Bon voyage, Tomás !"), ["¡Prometido! Un abrazo enorme. ¡Cuídense mucho!"]),
        o("Adiós.", "matig", g("Dag.", "Bye.", "Tschüss.", "Au revoir."), ["Adiós. ¡Que disfrutes del viaje!"]),
        o("Este viaje es una sopa fría.", "fout", g("Deze reis is een koude soep.", "This trip is a cold soup.", "Diese Reise ist eine kalte Suppe.", "Ce voyage est une soupe froide."))
      ] }
      ]
    },
    praatjes: {
      3: [
      { p: "¡Pasa, pasa! Los churros están recién hechos. ¿Quieres chocolate?", opts: [
        o("¡Sí, por favor! Huele de maravilla. ¿Los haces tú misma?", "goed", g("Ja, graag! Het ruikt heerlijk. Maak je ze zelf?", "Yes, please! It smells wonderful. Do you make them yourself?", "Ja, bitte! Es riecht wunderbar. Machst du sie selbst?", "Oui, s'il te plaît ! Ça sent merveilleusement bon. C'est toi qui les fais ?"), ["Claro, con la receta de mi madre. Llevo cuarenta años haciéndolos."]),
        o("Sí.", "matig", g("Ja.", "Yes.", "Ja.", "Oui."), ["Vale, aquí tienes. ¡Que aproveche!"]),
        o("El chocolate es mi jefe.", "fout", g("De chocolademelk is mijn baas.", "The hot chocolate is my boss.", "Die Schokolade ist mein Chef.", "Le chocolat est mon patron."))
      ] },
      { p: "¿Sabes? Cuando llegué a este edificio, hace cuarenta años, el barrio era muy diferente.", opts: [
        o("¿De verdad? ¿Cómo era? Me encantaría saberlo.", "goed", g("Echt waar? Hoe was het? Dat zou ik graag willen weten.", "Really? What was it like? I'd love to know.", "Wirklich? Wie war es? Das würde ich gern wissen.", "C'est vrai ? C'était comment ? J'aimerais beaucoup le savoir."), ["Había un cine en la esquina y todos los vecinos se conocían. Los niños jugaban en la calle."]),
        o("Ah.", "matig", g("O.", "Oh.", "Ach.", "Ah."), ["Sí... Bueno, come, que se enfrían. ¡Que tengas un buen día!"]),
        o("El barrio era una tortuga verde.", "fout", g("De buurt was een groene schildpad.", "The neighbourhood was a green tortoise.", "Das Viertel war eine grüne Schildkröte.", "Le quartier était une tortue verte."))
      ] },
      { p: "Ay, perdona, se me ha caído el azúcar. ¿Me ayudas a recogerlo? Ya no veo bien.", opts: [
        o("Claro, no te preocupes. Siéntate, que yo lo limpio.", "goed", g("Natuurlijk, maak je geen zorgen. Ga zitten, ik maak het schoon.", "Of course, don't worry. Sit down, I'll clean it up.", "Klar, mach dir keine Sorgen. Setz dich, ich mache das sauber.", "Bien sûr, ne t'inquiète pas. Assieds-toi, je nettoie."), ["¡Qué buena persona eres! Gracias."]),
        o("Vale.", "matig", g("Oké.", "OK.", "Okay.", "D'accord."), ["Gracias... Bueno, ¡que tengas un buen día!"]),
        o("El azúcar sabe nadar.", "fout", g("De suiker kan zwemmen.", "The sugar can swim.", "Der Zucker kann schwimmen.", "Le sucre sait nager."))
      ] },
      { p: "Vuelve cuando quieras. Me hace mucha compañía hablar contigo.", opts: [
        o("A mí también me encanta, Rosa. El domingo que viene te traigo un pastel de mi país.", "goed", g("Ik vind het ook heerlijk, Rosa. Volgende zondag neem ik een taart uit mijn land voor je mee.", "I love it too, Rosa. Next Sunday I'll bring you a cake from my country.", "Mir gefällt es auch sehr, Rosa. Nächsten Sonntag bringe ich dir einen Kuchen aus meinem Land mit.", "Moi aussi, j'adore, Rosa. Dimanche prochain, je t'apporte un gâteau de mon pays."), ["¡Qué ilusión! Hasta el domingo, cariño. ¡Cuídate!"]),
        o("Vale.", "matig", g("Oké.", "OK.", "Okay.", "D'accord."), ["Bueno, hasta pronto."]),
        o("La compañía es un zapato rojo.", "fout", g("Het gezelschap is een rode schoen.", "The company is a red shoe.", "Die Gesellschaft ist ein roter Schuh.", "La compagnie est une chaussure rouge."))
      ] }
      ],
      4: [
      { p: "Hola, cariño. Pasa, siéntate. Tengo que contarte una noticia.", opts: [
        o("Claro, Rosa. ¿Qué pasa? ¿Estás bien?", "goed", g("Natuurlijk, Rosa. Wat is er? Gaat het goed met je?", "Of course, Rosa. What is it? Are you OK?", "Klar, Rosa. Was ist los? Geht es dir gut?", "Bien sûr, Rosa. Qu'est-ce qu'il y a ? Ça va ?"), ["Sí, sí, estoy bien. Es que me voy a vivir con mi hija a Sevilla."]),
        o("Vale.", "matig", g("Oké.", "OK.", "Okay.", "D'accord."), ["Bueno... ya te lo cuento otro día. ¡Que tengas un buen día!"]),
        o("La noticia lleva sombrero.", "fout", g("Het nieuws draagt een hoed.", "The news wears a hat.", "Die Nachricht trägt einen Hut.", "La nouvelle porte un chapeau."))
      ] },
      { p: "Mi hija dice que ya no puedo vivir sola. Tiene razón, pero me da mucha pena dejar mi casa.", opts: [
        o("Te entiendo, Rosa. Cuarenta años es toda una vida. Pero con tu hija vas a estar bien cuidada.", "goed", g("Ik begrijp je, Rosa. Veertig jaar is een heel leven. Maar bij je dochter word je goed verzorgd.", "I understand, Rosa. Forty years is a whole life. But with your daughter you'll be well looked after.", "Ich verstehe dich, Rosa. Vierzig Jahre sind ein ganzes Leben. Aber bei deiner Tochter wirst du gut versorgt sein.", "Je te comprends, Rosa. Quarante ans, c'est toute une vie. Mais chez ta fille, on va bien s'occuper de toi."), ["Eso me consuela. Y en Sevilla están mis nietos."]),
        o("Ya.", "matig", g("Ja.", "Yeah.", "Ja.", "Oui."), ["Sí... Bueno, no te entretengo más. ¡Que tengas un buen día!"]),
        o("Mi casa vuela a Japón.", "fout", g("Mijn huis vliegt naar Japan.", "My house flies to Japan.", "Mein Haus fliegt nach Japan.", "Ma maison s'envole pour le Japon."))
      ] },
      { p: "¿Me harías un favor? ¿Podrías cuidar de mis plantas del balcón cuando me vaya? Se las quiero regalar.", opts: [
        o("Será un honor, Rosa. Las cuidaré como tú lo has hecho todos estos años.", "goed", g("Het is me een eer, Rosa. Ik zal er net zo voor zorgen als jij al die jaren hebt gedaan.", "It'll be an honour, Rosa. I'll look after them the way you have all these years.", "Es wird mir eine Ehre sein, Rosa. Ich kümmere mich um sie, wie du es all die Jahre getan hast.", "Ce sera un honneur, Rosa. J'en prendrai soin comme tu l'as fait toutes ces années."), ["Ay, me vas a hacer llorar. Gracias, cariño."]),
        o("Vale.", "matig", g("Oké.", "OK.", "Okay.", "D'accord."), ["Bueno, gracias. ¡Que tengas un buen día!"]),
        o("Las plantas conducen un tractor.", "fout", g("De planten rijden in een tractor.", "The plants drive a tractor.", "Die Pflanzen fahren einen Traktor.", "Les plantes conduisent un tracteur."))
      ] },
      { p: "¿Y tú? ¿Piensas quedarte mucho tiempo en el barrio?", opts: [
        o("Sí, aquí me siento en casa. Y en parte es gracias a ti, Rosa.", "goed", g("Ja, hier voel ik me thuis. En dat is voor een deel dankzij jou, Rosa.", "Yes, I feel at home here. And that's partly thanks to you, Rosa.", "Ja, hier fühle ich mich zu Hause. Und das ist zum Teil dir zu verdanken, Rosa.", "Oui, ici je me sens chez moi. Et c'est en partie grâce à toi, Rosa."), ["¡Qué cosas dices! Me alegro mucho, de verdad."]),
        o("No sé.", "matig", g("Weet ik niet.", "I don't know.", "Weiß ich nicht.", "Je ne sais pas."), ["Ya... Bueno, ¡que tengas un buen día!"]),
        o("El barrio es una sopa de letras.", "fout", g("De buurt is een letterpuzzel.", "The neighbourhood is a word search.", "Das Viertel ist ein Buchstabensalat.", "Le quartier est un mot mêlé."))
      ] },
      { p: "Te dejo mi dirección de Sevilla. Si algún día pasas por allí, tienes una casa.", opts: [
        o("Gracias, Rosa. Te prometo que iré a verte. Te voy a echar mucho de menos.", "goed", g("Dank je, Rosa. Ik beloof dat ik je kom opzoeken. Ik ga je heel erg missen.", "Thank you, Rosa. I promise I'll come and see you. I'm going to miss you a lot.", "Danke, Rosa. Ich verspreche, dass ich dich besuchen komme. Ich werde dich sehr vermissen.", "Merci, Rosa. Je te promets que je viendrai te voir. Tu vas beaucoup me manquer."), ["Y yo a ti, cariño. Ven aquí, dame un abrazo. ¡Cuídate mucho!"]),
        o("Vale, gracias.", "matig", g("Oké, bedankt.", "OK, thanks.", "Okay, danke.", "D'accord, merci."), ["De nada. ¡Que tengas un buen día!"]),
        o("Sevilla es una cebolla grande.", "fout", g("Sevilla is een grote ui.", "Seville is a big onion.", "Sevilla ist eine große Zwiebel.", "Séville est un gros oignon."))
      ] }
      ]
    },
    dokter: {
      3: [
      { p: "Buenos días. Ya tengo los resultados del análisis de sangre que le hicimos.", opts: [
        o("Buenos días, doctora. Me preocupaba un poco. ¿Está todo bien?", "goed", g("Goedemorgen, dokter. Ik maakte me een beetje zorgen. Is alles goed?", "Good morning, doctor. I was a bit worried. Is everything all right?", "Guten Morgen, Frau Doktor. Ich habe mir ein bisschen Sorgen gemacht. Ist alles in Ordnung?", "Bonjour, docteur. Je m'inquiétais un peu. Tout va bien ?"), ["No se preocupe, casi todo está bien. Solo tiene el hierro un poco bajo."]),
        o("¿Y?", "matig", g("En?", "And?", "Und?", "Et ?"), ["Bueno, se lo explico en la hoja. Léala con calma. Cuídese."]),
        o("Mi sangre canta flamenco.", "fout", g("Mijn bloed zingt flamenco.", "My blood sings flamenco.", "Mein Blut singt Flamenco.", "Mon sang chante du flamenco."))
      ] },
      { p: "Por eso tenía tan poca energía últimamente. ¿Qué suele comer durante la semana?", opts: [
        o("Sinceramente, como mucha pasta y poca verdura. No tengo mucho tiempo para cocinar.", "goed", g("Eerlijk gezegd eet ik veel pasta en weinig groente. Ik heb niet veel tijd om te koken.", "Honestly, I eat a lot of pasta and few vegetables. I don't have much time to cook.", "Ehrlich gesagt esse ich viel Nudeln und wenig Gemüse. Ich habe nicht viel Zeit zum Kochen.", "Honnêtement, je mange beaucoup de pâtes et peu de légumes. Je n'ai pas beaucoup de temps pour cuisiner."), ["Gracias por su sinceridad. Le voy a dar algunas ideas fáciles."]),
        o("Normal.", "matig", g("Gewoon.", "Normal food.", "Normal.", "Normal."), ["Bueno... intente comer más verdura. Cuídese."]),
        o("Como ladrillos con mostaza.", "fout", g("Ik eet bakstenen met mosterd.", "I eat bricks with mustard.", "Ich esse Ziegelsteine mit Senf.", "Je mange des briques à la moutarde."))
      ] },
      { p: "Las lentejas, las espinacas y la carne roja tienen mucho hierro. ¿Le gustan?", opts: [
        o("Las lentejas me encantan, pero no como carne.", "goed", g("Ik ben dol op linzen, maar ik eet geen vlees.", "I love lentils, but I don't eat meat.", "Linsen liebe ich, aber ich esse kein Fleisch.", "J'adore les lentilles, mais je ne mange pas de viande."), ["Entonces lentejas dos veces por semana, con un poco de limón. Ayuda mucho."]),
        o("Más o menos.", "matig", g("Gaat wel.", "So-so.", "Geht so.", "Moyennement."), ["Bueno, haga lo que pueda. Cuídese."]),
        o("Las espinacas tocan la flauta.", "fout", g("De spinazie speelt fluit.", "The spinach plays the flute.", "Der Spinat spielt Flöte.", "Les épinards jouent de la flûte."))
      ] },
      { p: "Le receto unas pastillas de hierro durante dos meses. Y en dos meses repetimos el análisis.", opts: [
        o("Muy bien. ¿Las tomo con la comida o en ayunas?", "goed", g("Goed. Neem ik ze bij het eten of op een nuchtere maag?", "Very well. Do I take them with food or on an empty stomach?", "Sehr gut. Nehme ich sie zum Essen oder auf nüchternen Magen?", "Très bien. Je les prends pendant le repas ou à jeun ?"), ["En ayunas, con un vaso de zumo de naranja. Así se absorbe mejor. ¡Cuídese mucho!"]),
        o("Vale.", "matig", g("Oké.", "OK.", "Okay.", "D'accord."), ["Bueno, que se mejore. Cuídese."]),
        o("Las pastillas viven en Marte.", "fout", g("De tabletten wonen op Mars.", "The tablets live on Mars.", "Die Tabletten wohnen auf dem Mars.", "Les comprimés habitent sur Mars."))
      ] }
      ],
      4: [
      { p: "Buenos días. Los nuevos análisis están perfectos. ¿Cómo se encuentra?", opts: [
        o("Mucho mejor físicamente, gracias. Pero últimamente duermo muy mal.", "goed", g("Lichamelijk veel beter, dank u. Maar de laatste tijd slaap ik heel slecht.", "Much better physically, thank you. But lately I've been sleeping very badly.", "Körperlich viel besser, danke. Aber in letzter Zeit schlafe ich sehr schlecht.", "Beaucoup mieux physiquement, merci. Mais ces derniers temps, je dors très mal."), ["Gracias por contármelo. Vamos a hablar de eso con calma."]),
        o("Bien.", "matig", g("Goed.", "Fine.", "Gut.", "Bien."), ["Me alegro. Entonces nos vemos en la próxima revisión. Cuídese."]),
        o("Me encuentro dentro de un cajón.", "fout", g("Ik bevind me in een la.", "I find myself inside a drawer.", "Ich befinde mich in einer Schublade.", "Je me trouve dans un tiroir."))
      ] },
      { p: "¿Desde cuándo duerme mal? ¿Le preocupa algo?", opts: [
        o("Desde hace un mes. Tengo mucho trabajo y me cuesta desconectar por la noche.", "goed", g("Sinds een maand. Ik heb veel werk en het lukt me 's avonds moeilijk om los te laten.", "For a month. I have a lot of work and I find it hard to switch off at night.", "Seit einem Monat. Ich habe viel Arbeit und kann abends schlecht abschalten.", "Depuis un mois. J'ai beaucoup de travail et j'ai du mal à décrocher le soir."), ["Es muy común. ¿Mira el móvil antes de dormir?"]),
        o("Un poco.", "matig", g("Een beetje.", "A little.", "Ein bisschen.", "Un peu."), ["Bueno, si empeora, vuelva. Cuídese."]),
        o("Me preocupa el color del lunes.", "fout", g("Ik maak me zorgen over de kleur van maandag.", "I'm worried about the colour of Monday.", "Mich beunruhigt die Farbe des Montags.", "La couleur du lundi m'inquiète."))
      ] },
      { p: "Le propongo algo: una hora antes de dormir, nada de pantallas, y un paseo corto después de cenar. ¿Lo intentaría?", opts: [
        o("Sí, lo intentaré. Me vendrá bien también para el estrés.", "goed", g("Ja, ik ga het proberen. Het zal me ook goed doen tegen de stress.", "Yes, I'll try. It'll also be good for the stress.", "Ja, ich versuche es. Das tut mir auch gegen den Stress gut.", "Oui, je vais essayer. Ça me fera aussi du bien pour le stress."), ["Exacto. Y si en un mes no mejora, buscamos otras opciones juntos."]),
        o("No sé.", "matig", g("Weet ik niet.", "I don't know.", "Weiß ich nicht.", "Je ne sais pas."), ["Piénselo. Cuídese."]),
        o("Las pantallas bailan en la cocina.", "fout", g("De schermen dansen in de keuken.", "The screens dance in the kitchen.", "Die Bildschirme tanzen in der Küche.", "Les écrans dansent dans la cuisine."))
      ] },
      { p: "¿Y fuera del trabajo? ¿Tiene a alguien con quien hablar, amigos, familia aquí?", opts: [
        o("Tengo algunos amigos y una vecina muy cariñosa. Hablar con ellos me ayuda.", "goed", g("Ik heb een paar vrienden en een heel lieve buurvrouw. Met hen praten helpt me.", "I have some friends and a very caring neighbour. Talking to them helps me.", "Ich habe ein paar Freunde und eine sehr liebe Nachbarin. Mit ihnen zu reden hilft mir.", "J'ai quelques amis et une voisine très affectueuse. Parler avec eux m'aide."), ["Eso es muy importante. Cuidar de la mente es tan importante como cuidar del cuerpo."]),
        o("Pocos.", "matig", g("Weinig.", "Not many.", "Wenige.", "Peu."), ["Entiendo. Si lo necesita, aquí estamos. Cuídese."]),
        o("Hablo con mi tostadora.", "fout", g("Ik praat met mijn broodrooster.", "I talk to my toaster.", "Ich rede mit meinem Toaster.", "Je parle avec mon grille-pain."))
      ] },
      { p: "Muy bien. Nos vemos en un mes. Y recuerde: descansar también es parte del tratamiento.", opts: [
        o("Lo recordaré. Muchas gracias por escucharme, doctora.", "goed", g("Dat zal ik onthouden. Hartelijk dank dat u naar me luisterde, dokter.", "I'll remember. Thank you very much for listening to me, doctor.", "Das werde ich mir merken. Vielen Dank, dass Sie mir zugehört haben, Frau Doktor.", "Je m'en souviendrai. Merci beaucoup pour votre écoute, docteur."), ["Para eso estoy. Que descanse y cuídese mucho."]),
        o("Vale.", "matig", g("Oké.", "OK.", "Okay.", "D'accord."), ["Hasta el mes que viene. Cuídese."]),
        o("El tratamiento es un pato.", "fout", g("De behandeling is een eend.", "The treatment is a duck.", "Die Behandlung ist eine Ente.", "Le traitement est un canard."))
      ] }
      ]
    },
    sollicitatie: {
      3: [
      { p: "Buenos días. Gracias por volver para esta segunda entrevista. Le presento a Lucía, la jefa del equipo.", opts: [
        o("Mucho gusto. Me alegra mucho estar aquí otra vez.", "goed", g("Aangenaam. Ik ben heel blij dat ik hier weer ben.", "Pleased to meet you. I'm very glad to be here again.", "Sehr erfreut. Ich freue mich sehr, wieder hier zu sein.", "C'est un plaisir de vous rencontrer. Ça me fait très plaisir d'être de nouveau ici."), ["El placer es nuestro. Siéntese, por favor."]),
        o("Hola.", "matig", g("Hoi.", "Hi.", "Hallo.", "Salut."), ["Hola... Bueno, hoy será breve. Gracias por venir, que tenga un buen día."]),
        o("Lucía es una mesa de cocina.", "fout", g("Lucía is een keukentafel.", "Lucía is a kitchen table.", "Lucía ist ein Küchentisch.", "Lucía est une table de cuisine."))
      ] },
      { p: "El puesto es de lunes a viernes, pero a veces hay que trabajar algún sábado. ¿Le supone un problema?", opts: [
        o("No, ningún problema, siempre que me avisen con tiempo.", "goed", g("Nee, geen probleem, zolang u het me op tijd laat weten.", "No, no problem at all, as long as you let me know in time.", "Nein, kein Problem, solange Sie mir rechtzeitig Bescheid geben.", "Non, aucun problème, à condition qu'on me prévienne à temps."), ["Por supuesto, lo planificamos con dos semanas de antelación."]),
        o("No me gusta.", "matig", g("Dat vind ik niet leuk.", "I don't like it.", "Das gefällt mir nicht.", "Ça ne me plaît pas."), ["Entiendo. Bueno, gracias por su sinceridad. Le llamaremos. Que tenga un buen día."]),
        o("Los sábados soy un globo.", "fout", g("Op zaterdag ben ik een ballon.", "On Saturdays I'm a balloon.", "Samstags bin ich ein Luftballon.", "Le samedi, je suis un ballon."))
      ] },
      { p: "¿Cuáles son sus expectativas salariales?", opts: [
        o("He visto que el sueldo medio para este puesto es de unos veintiocho mil euros al año. Algo así me parecería justo.", "goed", g("Ik heb gezien dat het gemiddelde salaris voor deze functie rond de achtentwintigduizend euro per jaar ligt. Zoiets zou ik eerlijk vinden.", "I've seen that the average salary for this job is about twenty-eight thousand euros a year. Something like that would seem fair to me.", "Ich habe gesehen, dass das Durchschnittsgehalt für diese Stelle bei etwa achtundzwanzigtausend Euro im Jahr liegt. So etwas fände ich fair.", "J'ai vu que le salaire moyen pour ce poste est d'environ vingt-huit mille euros par an. Quelque chose comme ça me semblerait juste."), ["Es una respuesta muy razonable. Está dentro de lo que ofrecemos."]),
        o("Mucho dinero.", "matig", g("Veel geld.", "A lot of money.", "Viel Geld.", "Beaucoup d'argent."), ["Ya... Bueno, gracias por venir. Le llamaremos. Que tenga un buen día."]),
        o("Quiero que me paguen en manzanas.", "fout", g("Ik wil in appels betaald worden.", "I want to be paid in apples.", "Ich möchte in Äpfeln bezahlt werden.", "Je veux un salaire en pommes."))
      ] },
      { p: "Perfecto. Le daremos una respuesta antes del viernes. ¿Tiene alguna pregunta más?", opts: [
        o("Solo una: ¿cuándo empezaría la persona seleccionada? Muchas gracias por su tiempo.", "goed", g("Alleen deze: wanneer zou de gekozen kandidaat beginnen? Hartelijk dank voor uw tijd.", "Just one: when would the selected person start? Thank you very much for your time.", "Nur eine: Wann würde die ausgewählte Person anfangen? Vielen Dank für Ihre Zeit.", "Juste une : quand la personne retenue commencerait-elle ? Merci beaucoup pour votre temps."), ["El uno del mes que viene. Gracias a usted. Hasta pronto y que tenga un buen día."]),
        o("No.", "matig", g("Nee.", "No.", "Nein.", "Non."), ["De acuerdo. Gracias por venir. Que tenga un buen día."]),
        o("¿El viernes tiene bigote?", "fout", g("Heeft vrijdag een snor?", "Does Friday have a moustache?", "Hat der Freitag einen Schnurrbart?", "Vendredi a-t-il une moustache ?"))
      ] }
      ],
      4: [
      { p: "Buenas tardes, le llamo de la empresa. Tengo buenas noticias: queremos ofrecerle el puesto.", opts: [
        o("¡Qué alegría! Muchísimas gracias. Acepto con mucho gusto.", "goed", g("Wat geweldig! Heel erg bedankt. Ik neem het met veel plezier aan.", "How wonderful! Thank you so much. I accept with great pleasure.", "Wie schön! Vielen, vielen Dank. Ich nehme sehr gern an.", "Quelle joie ! Merci infiniment. J'accepte avec grand plaisir."), ["¡Estupendo! Todo el equipo está muy contento con la decisión."]),
        o("Ah, vale.", "matig", g("O, oké.", "Oh, OK.", "Ach so.", "Ah, d'accord."), ["Bueno... le mando los detalles por correo. Que tenga una buena tarde."]),
        o("El puesto es una ballena azul.", "fout", g("De functie is een blauwe vinvis.", "The job is a blue whale.", "Die Stelle ist ein Blauwal.", "Le poste est une baleine bleue."))
      ] },
      { p: "El contrato es de seis meses de prueba y después indefinido. ¿Le parece bien?", opts: [
        o("Sí, me parece muy bien. ¿Podría enviarme el contrato para leerlo con calma?", "goed", g("Ja, dat vind ik prima. Zou u me het contract kunnen sturen, zodat ik het rustig kan lezen?", "Yes, that's fine with me. Could you send me the contract so I can read it carefully?", "Ja, das finde ich gut. Könnten Sie mir den Vertrag schicken, damit ich ihn in Ruhe lesen kann?", "Oui, ça me convient très bien. Pourriez-vous m'envoyer le contrat pour que je le lise tranquillement ?"), ["Por supuesto, se lo envío hoy mismo."]),
        o("Vale.", "matig", g("Oké.", "OK.", "Okay.", "D'accord."), ["De acuerdo. Le mando los detalles. Que tenga una buena tarde."]),
        o("El contrato duerme en el sofá.", "fout", g("Het contract slaapt op de bank.", "The contract sleeps on the sofa.", "Der Vertrag schläft auf dem Sofa.", "Le contrat dort sur le canapé."))
      ] },
      { p: "Una cosa más: ¿podría empezar el día uno? Sé que es pronto.", opts: [
        o("Tengo que avisar a mi empresa actual con dos semanas, así que el día uno es posible.", "goed", g("Ik moet mijn huidige werkgever twee weken van tevoren laten weten, dus de eerste is mogelijk.", "I have to give my current employer two weeks' notice, so the first is possible.", "Ich muss meinem jetzigen Arbeitgeber zwei Wochen vorher Bescheid geben, also ist der Erste möglich.", "Je dois prévenir mon employeur actuel deux semaines à l'avance, donc le premier, c'est possible."), ["¡Perfecto! Así coincide con la formación del nuevo equipo."]),
        o("No sé.", "matig", g("Weet ik niet.", "I don't know.", "Weiß ich nicht.", "Je ne sais pas."), ["Bueno, avíseme cuando lo sepa. Que tenga una buena tarde."]),
        o("El día uno es de goma.", "fout", g("De eerste is van rubber.", "The first is made of rubber.", "Der Erste ist aus Gummi.", "Le premier est en caoutchouc."))
      ] },
      { p: "Le confieso algo: en la primera entrevista me impresionó cómo habló de escuchar al cliente.", opts: [
        o("Muchas gracias. Para mí es lo más importante. Estoy deseando empezar con el equipo.", "goed", g("Heel erg bedankt. Voor mij is dat het belangrijkste. Ik kijk ernaar uit om met het team te beginnen.", "Thank you very much. For me it's the most important thing. I'm looking forward to starting with the team.", "Vielen Dank. Für mich ist das das Wichtigste. Ich freue mich darauf, mit dem Team anzufangen.", "Merci beaucoup. Pour moi, c'est le plus important. J'ai hâte de commencer avec l'équipe."), ["Se nota. Estoy seguro de que va a encajar muy bien."]),
        o("Gracias.", "matig", g("Dank u.", "Thank you.", "Danke.", "Merci."), ["De nada. Le mando los detalles. Que tenga una buena tarde."]),
        o("El cliente es un huevo frito.", "fout", g("De klant is een gebakken ei.", "The customer is a fried egg.", "Der Kunde ist ein Spiegelei.", "Le client est un œuf au plat."))
      ] },
      { p: "Le doy la bienvenida al equipo. Nos vemos el día uno a las nueve.", opts: [
        o("Muchas gracias por la confianza, Alejandro. Allí estaré. ¡Hasta el día uno!", "goed", g("Hartelijk dank voor het vertrouwen, Alejandro. Ik zal er zijn. Tot de eerste!", "Thank you very much for your trust, Alejandro. I'll be there. See you on the first!", "Vielen Dank für das Vertrauen, Alejandro. Ich werde da sein. Bis zum Ersten!", "Merci beaucoup pour votre confiance, Alejandro. J'y serai. Rendez-vous le premier !"), ["Hasta el día uno. Enhorabuena y que tenga muy buena tarde."]),
        o("Vale.", "matig", g("Oké.", "OK.", "Okay.", "D'accord."), ["Hasta el día uno. Que tenga una buena tarde."]),
        o("El equipo juega con mis calcetines.", "fout", g("Het team speelt met mijn sokken.", "The team plays with my socks.", "Das Team spielt mit meinen Socken.", "L'équipe joue avec mes chaussettes."))
      ] }
      ]
    },
    station: {
      3: [
      { p: "Buenos días. ¿En qué le puedo ayudar? Hoy tenemos algunos problemas con los trenes.", opts: [
        o("Buenos días. Tenía un billete para el tren de las diez a Toledo, pero en la pantalla pone que está cancelado.", "goed", g("Goedemorgen. Ik had een kaartje voor de trein van tien uur naar Toledo, maar op het scherm staat dat hij is geschrapt.", "Good morning. I had a ticket for the ten o'clock train to Toledo, but the screen says it's cancelled.", "Guten Morgen. Ich hatte eine Fahrkarte für den Zug um zehn nach Toledo, aber auf der Anzeige steht, dass er ausfällt.", "Bonjour. J'avais un billet pour le train de dix heures pour Tolède, mais l'écran indique qu'il est annulé."), ["Sí, lo siento mucho. Ha habido una avería en la vía."]),
        o("Mi tren.", "matig", g("Mijn trein.", "My train.", "Mein Zug.", "Mon train."), ["¿Su tren? Bueno... mire las pantallas, por favor. Que tenga un buen día."]),
        o("Mi billete tiene un gato.", "fout", g("Mijn kaartje heeft een kat.", "My ticket has a cat.", "Meine Fahrkarte hat eine Katze.", "Mon billet a un chat."))
      ] },
      { p: "Puede ir en el autobús que sale a las diez y media, o esperar al tren de la una. ¿Qué prefiere?", opts: [
        o("Prefiero el autobús, porque tengo una cita a las doce. ¿Tengo que pagar algo más?", "goed", g("Liever de bus, want ik heb om twaalf uur een afspraak. Moet ik iets bijbetalen?", "I'd rather take the bus, because I have an appointment at twelve. Do I have to pay anything extra?", "Lieber den Bus, weil ich um zwölf einen Termin habe. Muss ich etwas dazuzahlen?", "Je préfère le bus, parce que j'ai un rendez-vous à midi. Je dois payer quelque chose en plus ?"), ["No, con su billete de tren puede subir al autobús sin pagar nada."]),
        o("No sé.", "matig", g("Weet ik niet.", "I don't know.", "Weiß ich nicht.", "Je ne sais pas."), ["Bueno, piénselo y vuelva cuando lo sepa. Que tenga un buen día."]),
        o("Prefiero una nube de algodón.", "fout", g("Ik heb liever een wolk van katoen.", "I'd prefer a cotton cloud.", "Ich hätte lieber eine Wolke aus Baumwolle.", "Je préfère un nuage en coton."))
      ] },
      { p: "Además, por el retraso tiene derecho a que le devolvamos la mitad del precio. ¿Quiere solicitarlo?", opts: [
        o("Sí, por favor. ¿Qué tengo que rellenar?", "goed", g("Ja, graag. Wat moet ik invullen?", "Yes, please. What do I have to fill in?", "Ja, bitte. Was muss ich ausfüllen?", "Oui, s'il vous plaît. Qu'est-ce que je dois remplir ?"), ["Solo este formulario con su nombre y su número de cuenta. El dinero llega en una semana."]),
        o("No.", "matig", g("Nee.", "No.", "Nein.", "Non."), ["De acuerdo. Aquí tiene el horario del autobús. Que tenga un buen día."]),
        o("El retraso come espaguetis.", "fout", g("De vertraging eet spaghetti.", "The delay eats spaghetti.", "Die Verspätung isst Spaghetti.", "Le retard mange des spaghettis."))
      ] },
      { p: "El autobús sale de la parada número cinco, justo enfrente de la estación. Perdone las molestias.", opts: [
        o("No es culpa suya. Muchas gracias por su ayuda, ha sido muy amable.", "goed", g("Het is niet uw schuld. Hartelijk dank voor uw hulp, u was heel vriendelijk.", "It's not your fault. Thank you very much for your help, you've been very kind.", "Das ist nicht Ihre Schuld. Vielen Dank für Ihre Hilfe, Sie waren sehr freundlich.", "Ce n'est pas votre faute. Merci beaucoup pour votre aide, vous avez été très aimable."), ["Gracias a usted por su paciencia. ¡Buen viaje y que tenga un buen día!"]),
        o("Vale.", "matig", g("Oké.", "OK.", "Okay.", "D'accord."), ["Que tenga un buen día."]),
        o("La parada cinco baila tango.", "fout", g("Halte vijf danst tango.", "Stop five dances the tango.", "Haltestelle fünf tanzt Tango.", "L'arrêt cinq danse le tango."))
      ] }
      ]
    },
    weg: {
      3: [
      { p: "¡Vaya, nos volvemos a ver! ¿Qué tal el museo el otro día?", opts: [
        o("¡Precioso! Pasé allí toda la tarde. Y hoy otra vez necesito su ayuda.", "goed", g("Prachtig! Ik heb er de hele middag doorgebracht. En vandaag heb ik weer uw hulp nodig.", "Beautiful! I spent the whole afternoon there. And today I need your help again.", "Wunderschön! Ich habe den ganzen Nachmittag dort verbracht. Und heute brauche ich wieder Ihre Hilfe.", "Magnifique ! J'y ai passé tout l'après-midi. Et aujourd'hui, j'ai encore besoin de votre aide."), ["¡Con mucho gusto! ¿A dónde va hoy?"]),
        o("Bien.", "matig", g("Goed.", "Fine.", "Gut.", "Bien."), ["Me alegro. Bueno, tengo prisa. Que tenga un buen día."]),
        o("El museo se fue en barco.", "fout", g("Het museum is met de boot vertrokken.", "The museum left by boat.", "Das Museum ist mit dem Schiff weggefahren.", "Le musée est parti en bateau."))
      ] },
      { p: "¿A la estación de Atocha? Normalmente se va por esta calle, pero hoy está cortada por obras.", opts: [
        o("Vaya, qué mala suerte. ¿Hay otro camino o es mejor coger el metro?", "goed", g("Ach, wat een pech. Is er een andere weg, of kan ik beter de metro nemen?", "Oh, what bad luck. Is there another way, or is it better to take the metro?", "Oje, so ein Pech. Gibt es einen anderen Weg, oder nehme ich besser die U-Bahn?", "Mince, pas de chance. Il y a un autre chemin, ou c'est mieux de prendre le métro ?"), ["El metro es más fácil: la línea uno, solo son tres paradas."]),
        o("Ah.", "matig", g("O.", "Oh.", "Ach.", "Ah."), ["Sí... Bueno, pregunte a otra persona. Que tenga un buen día."]),
        o("Las obras cantan en la ducha.", "fout", g("De werkzaamheden zingen onder de douche.", "The roadworks sing in the shower.", "Die Bauarbeiten singen unter der Dusche.", "Les travaux chantent sous la douche."))
      ] },
      { p: "La entrada del metro está ahí, al lado de la farmacia. ¿Tiene ya una tarjeta de transporte?", opts: [
        o("No, todavía no. ¿Se puede comprar en la máquina con tarjeta de crédito?", "goed", g("Nee, nog niet. Kun je die bij de automaat met een creditcard kopen?", "No, not yet. Can you buy it at the machine with a credit card?", "Nein, noch nicht. Kann man die am Automaten mit Kreditkarte kaufen?", "Non, pas encore. On peut l'acheter au distributeur avec une carte de crédit ?"), ["Sí, y si elige la de diez viajes le sale más barato."]),
        o("No.", "matig", g("Nee.", "No.", "Nein.", "Non."), ["Bueno, en la máquina la puede comprar. Que tenga un buen día."]),
        o("Mi tarjeta vive con mi abuela.", "fout", g("Mijn kaart woont bij mijn oma.", "My card lives with my grandmother.", "Meine Karte wohnt bei meiner Oma.", "Ma carte habite chez ma grand-mère."))
      ] },
      { p: "Y cuando salga en Atocha, mire el jardín tropical que hay dentro. Merece la pena.", opts: [
        o("¡No lo sabía! Lo veré seguro. Gracias otra vez, siempre me salva usted.", "goed", g("Dat wist ik niet! Ik ga het zeker bekijken. Nogmaals bedankt, u redt me altijd.", "I didn't know that! I'll definitely see it. Thanks again, you always save me.", "Das wusste ich nicht! Ich schaue ihn mir bestimmt an. Nochmals danke, Sie retten mich immer.", "Je ne le savais pas ! Je vais aller le voir, c'est sûr. Merci encore, vous me sauvez toujours."), ["¡Ja, ja! Un placer. Que tenga buen viaje y hasta la próxima."]),
        o("Vale.", "matig", g("Oké.", "OK.", "Okay.", "D'accord."), ["Que tenga un buen día."]),
        o("El jardín toca el violín.", "fout", g("De tuin speelt viool.", "The garden plays the violin.", "Der Garten spielt Geige.", "Le jardin joue du violon."))
      ] }
      ]
    },
    betalen: {
      3: [
      { p: "¡Hola! ¿Qué tal? Hoy llevas mucho, ¿eh? ¿Una fiesta?", opts: [
        o("Sí, mañana es el cumpleaños de mi compañera de piso y le preparo una cena.", "goed", g("Ja, morgen is mijn huisgenote jarig en ik maak een etentje voor haar.", "Yes, tomorrow is my flatmate's birthday and I'm making her a dinner.", "Ja, morgen hat meine Mitbewohnerin Geburtstag und ich mache ihr ein Abendessen.", "Oui, demain, c'est l'anniversaire de ma colocataire et je lui prépare un dîner."), ["¡Qué detalle! Seguro que le encanta."]),
        o("Sí.", "matig", g("Ja.", "Yes.", "Ja.", "Oui."), ["Vale. Son cuarenta y dos euros. Que te vaya bien."]),
        o("La fiesta es una lechuga.", "fout", g("Het feest is een krop sla.", "The party is a lettuce.", "Die Party ist ein Salatkopf.", "La fête est une laitue."))
      ] },
      { p: "Son cuarenta y dos euros con treinta. ¿Pagas con tarjeta?", opts: [
        o("Perdona, creo que me has cobrado dos veces el vino. Solo llevo una botella.", "goed", g("Sorry, ik denk dat je de wijn twee keer hebt aangeslagen. Ik heb maar één fles.", "Sorry, I think you've charged me twice for the wine. I've only got one bottle.", "Entschuldige, ich glaube, du hast den Wein zweimal berechnet. Ich habe nur eine Flasche.", "Pardon, je crois que tu m'as compté le vin deux fois. Je n'ai qu'une bouteille."), ["¡Uy, tienes razón! Perdona. Lo corrijo ahora mismo."]),
        o("Sí.", "matig", g("Ja.", "Yes.", "Ja.", "Oui."), ["Vale, ahí tienes el datáfono. Hasta luego."]),
        o("Pago con mi sombra.", "fout", g("Ik betaal met mijn schaduw.", "I pay with my shadow.", "Ich zahle mit meinem Schatten.", "Je paie avec mon ombre."))
      ] },
      { p: "Ahora sí: treinta y cinco euros con ochenta. Gracias por avisar, no todo el mundo lo hace.", opts: [
        o("No pasa nada, todos nos equivocamos. Pago con el móvil, por favor.", "goed", g("Geeft niets, iedereen vergist zich weleens. Ik betaal met mijn telefoon, alsjeblieft.", "No problem, everyone makes mistakes. I'll pay with my phone, please.", "Kein Problem, jeder irrt sich mal. Ich zahle mit dem Handy, bitte.", "Pas de souci, tout le monde se trompe. Je paie avec mon téléphone, s'il te plaît."), ["Listo, ya está pagado. ¿Quieres una bolsa más? Llevas mucho."]),
        o("Vale.", "matig", g("Oké.", "OK.", "Okay.", "D'accord."), ["Bueno, hasta luego."]),
        o("Mi móvil come lentejas.", "fout", g("Mijn telefoon eet linzen.", "My phone eats lentils.", "Mein Handy isst Linsen.", "Mon téléphone mange des lentilles."))
      ] },
      { p: "Y toma, esta tarta pequeña te la regalo para la cumpleañera. ¡Felicidades de mi parte!", opts: [
        o("¡Qué amable, Andrés! Se lo diré. Muchas gracias y hasta la semana que viene.", "goed", g("Wat aardig, Andrés! Ik zal het haar zeggen. Heel erg bedankt en tot volgende week.", "How kind, Andrés! I'll tell her. Thank you very much and see you next week.", "Wie nett, Andrés! Ich sage es ihr. Vielen Dank und bis nächste Woche.", "C'est gentil, Andrés ! Je le lui dirai. Merci beaucoup et à la semaine prochaine."), ["¡De nada! Que lo paséis muy bien. ¡Cuídate!"]),
        o("Vale.", "matig", g("Oké.", "OK.", "Okay.", "D'accord."), ["Que te vaya bien."]),
        o("La tarta es mi abogado.", "fout", g("De taart is mijn advocaat.", "The cake is my lawyer.", "Der Kuchen ist mein Anwalt.", "Le gâteau est mon avocat."))
      ] }
      ]
    },
    hotel: {
      3: [
      { p: "Buenas tardes. Perdone que le haga esperar. ¿Tiene una reserva?", opts: [
        o("Sí, a nombre de Anna Jansen. Reservé una habitación tranquila con vistas al mar.", "goed", g("Ja, op naam van Anna Jansen. Ik heb een rustige kamer met uitzicht op zee gereserveerd.", "Yes, in the name of Anna Jansen. I booked a quiet room with a sea view.", "Ja, auf den Namen Anna Jansen. Ich habe ein ruhiges Zimmer mit Meerblick reserviert.", "Oui, au nom d'Anna Jansen. J'ai réservé une chambre calme avec vue sur la mer."), ["A ver... Ay, lo siento mucho. Esa habitación todavía no está lista."]),
        o("Sí.", "matig", g("Ja.", "Yes.", "Ja.", "Oui."), ["¿A qué nombre? Bueno... cuando lo tenga, me avisa. Que tenga una buena tarde."]),
        o("Mi reserva es de mermelada.", "fout", g("Mijn reservering is van jam.", "My reservation is made of jam.", "Meine Reservierung ist aus Marmelade.", "Ma réservation est en confiture."))
      ] },
      { p: "La limpieza va con retraso. Tardará una hora más. ¿Quiere esperar o le doy otra habitación?", opts: [
        o("Prefiero esperar. ¿Puedo dejar las maletas aquí y dar un paseo mientras tanto?", "goed", g("Ik wacht liever. Mag ik mijn koffers hier laten en ondertussen een wandeling maken?", "I'd rather wait. Can I leave my suitcases here and go for a walk in the meantime?", "Ich warte lieber. Kann ich die Koffer hier lassen und in der Zwischenzeit spazieren gehen?", "Je préfère attendre. Je peux laisser mes valises ici et faire une promenade en attendant ?"), ["Por supuesto. Se las guardamos en recepción."]),
        o("No sé.", "matig", g("Weet ik niet.", "I don't know.", "Weiß ich nicht.", "Je ne sais pas."), ["Bueno, avíseme cuando lo decida. Que tenga una buena tarde."]),
        o("Prefiero dormir en el ascensor.", "fout", g("Ik slaap liever in de lift.", "I'd rather sleep in the lift.", "Ich schlafe lieber im Aufzug.", "Je préfère dormir dans l'ascenseur."))
      ] },
      { p: "Como disculpa, le invitamos a una bebida en la terraza. ¿Le apetece?", opts: [
        o("¡Qué detalle! Con mucho gusto. Un zumo de naranja, por favor.", "goed", g("Wat attent! Heel graag. Een sinaasappelsap, alstublieft.", "How thoughtful! With pleasure. An orange juice, please.", "Wie aufmerksam! Sehr gern. Einen Orangensaft, bitte.", "Quelle délicate attention ! Avec plaisir. Un jus d'orange, s'il vous plaît."), ["Ahora se lo llevan. Le aviso en cuanto esté la habitación."]),
        o("Vale.", "matig", g("Oké.", "OK.", "Okay.", "D'accord."), ["Bueno, la terraza está a la derecha. Que tenga una buena tarde."]),
        o("La terraza tiene hipo.", "fout", g("Het terras heeft de hik.", "The terrace has hiccups.", "Die Terrasse hat Schluckauf.", "La terrasse a le hoquet."))
      ] },
      { p: "Ya está lista. Habitación 305, con vistas al mar. Siento mucho la espera.", opts: [
        o("No se preocupe, la espera fue muy agradable. Muchas gracias por todo.", "goed", g("Maakt u zich geen zorgen, het wachten was heel aangenaam. Hartelijk dank voor alles.", "Don't worry, the wait was very pleasant. Thank you very much for everything.", "Keine Sorge, das Warten war sehr angenehm. Vielen Dank für alles.", "Ne vous inquiétez pas, l'attente a été très agréable. Merci beaucoup pour tout."), ["Gracias a usted por su paciencia. ¡Que descanse y que pase una buena noche!"]),
        o("Vale.", "matig", g("Oké.", "OK.", "Okay.", "D'accord."), ["Que pase una buena noche."]),
        o("La habitación 305 sabe silbar.", "fout", g("Kamer 305 kan fluiten.", "Room 305 can whistle.", "Zimmer 305 kann pfeifen.", "La chambre 305 sait siffler."))
      ] }
      ]
    },
    openingstijden: {
      3: [
      { p: "Buenos días, Museo de la Ciudad. Le atiende Pablo. ¿En qué puedo ayudarle?", opts: [
        o("Buenos días, Pablo. Quería reservar una visita guiada para un grupo de doce personas.", "goed", g("Goedemorgen, Pablo. Ik wilde een rondleiding reserveren voor een groep van twaalf personen.", "Good morning, Pablo. I'd like to book a guided tour for a group of twelve people.", "Guten Morgen, Pablo. Ich wollte eine Führung für eine Gruppe von zwölf Personen reservieren.", "Bonjour, Pablo. Je voulais réserver une visite guidée pour un groupe de douze personnes."), ["¡Estupendo! ¿Para qué día sería?"]),
        o("Visita.", "matig", g("Bezoek.", "Visit.", "Besuch.", "Visite."), ["¿Una visita? Bueno... mire nuestra web, por favor. Que tenga un buen día."]),
        o("Mi grupo es un pastel de queso.", "fout", g("Mijn groep is een kaastaart.", "My group is a cheesecake.", "Meine Gruppe ist ein Käsekuchen.", "Mon groupe est un gâteau au fromage."))
      ] },
      { p: "¿El jueves que viene? Lo siento, ese día es festivo y el museo está cerrado.", opts: [
        o("Vaya, no lo sabía. ¿Y el viernes por la mañana? ¿Hay guía en inglés o en español?", "goed", g("Ach, dat wist ik niet. En vrijdagochtend? Is er een gids in het Engels of in het Spaans?", "Oh, I didn't know. And Friday morning? Is there a guide in English or in Spanish?", "Oh, das wusste ich nicht. Und Freitagvormittag? Gibt es eine Führung auf Englisch oder auf Spanisch?", "Ah, je ne savais pas. Et vendredi matin ? Il y a un guide en anglais ou en espagnol ?"), ["El viernes a las once hay guía en español. Es lento y muy claro, perfecto para extranjeros."]),
        o("Ah.", "matig", g("O.", "Oh.", "Ach.", "Ah."), ["Bueno, llame otro día y lo miramos. Que tenga un buen día."]),
        o("El jueves come helado de limón.", "fout", g("Donderdag eet citroenijs.", "Thursday eats lemon ice cream.", "Donnerstag isst Zitroneneis.", "Jeudi mange de la glace au citron."))
      ] },
      { p: "¿El grupo son estudiantes? Para estudiantes la entrada cuesta la mitad.", opts: [
        o("Sí, son alumnos de mi curso de español. ¿Tienen que traer el carné de estudiante?", "goed", g("Ja, het zijn cursisten van mijn cursus Spaans. Moeten ze hun studentenkaart meenemen?", "Yes, they're students from my Spanish course. Do they have to bring their student card?", "Ja, es sind Teilnehmer meines Spanischkurses. Müssen sie ihren Studentenausweis mitbringen?", "Oui, ce sont des élèves de mon cours d'espagnol. Ils doivent apporter leur carte d'étudiant ?"), ["Sí, por favor. Entonces le apunto: viernes a las once, doce personas."]),
        o("No sé.", "matig", g("Weet ik niet.", "I don't know.", "Weiß ich nicht.", "Je ne sais pas."), ["Bueno, pregúntelo y me llama. Que tenga un buen día."]),
        o("Mis estudiantes son de cristal.", "fout", g("Mijn studenten zijn van glas.", "My students are made of glass.", "Meine Studenten sind aus Glas.", "Mes étudiants sont en verre."))
      ] },
      { p: "Perfecto. Le envío la confirmación por correo. ¿Me da su dirección de email?", opts: [
        o("Claro: anna punto jansen arroba gmail punto com. Muchas gracias, Pablo.", "goed", g("Natuurlijk: anna punt jansen apenstaartje gmail punt com. Hartelijk dank, Pablo.", "Of course: anna dot jansen at gmail dot com. Thank you very much, Pablo.", "Natürlich: anna Punkt jansen at gmail Punkt com. Vielen Dank, Pablo.", "Bien sûr : anna point jansen arobase gmail point com. Merci beaucoup, Pablo."), ["Apuntado. Hasta el viernes y que tenga un buen día."]),
        o("No.", "matig", g("Nee.", "No.", "Nein.", "Non."), ["De acuerdo. Hasta el viernes."]),
        o("Mi email vive en una cueva.", "fout", g("Mijn e-mail woont in een grot.", "My email lives in a cave.", "Meine E-Mail wohnt in einer Höhle.", "Mon e-mail habite dans une grotte."))
      ] }
      ]
    },
    afspraak: {
      3: [
      { p: "Clínica dental Sonrisa, buenos días. Le atiende Sofía.", opts: [
        o("Buenos días, Sofía. Soy Anna Jansen. Tengo un dolor de muelas muy fuerte desde anoche.", "goed", g("Goedemorgen, Sofía. Met Anna Jansen. Ik heb sinds gisteravond erge kiespijn.", "Good morning, Sofía. This is Anna Jansen. I've had very bad toothache since last night.", "Guten Morgen, Sofía. Hier ist Anna Jansen. Ich habe seit gestern Abend sehr starke Zahnschmerzen.", "Bonjour, Sofía. C'est Anna Jansen. J'ai très mal aux dents depuis hier soir."), ["Ay, lo siento mucho. ¿Le duele al masticar o también sin hacer nada?"]),
        o("Dolor.", "matig", g("Pijn.", "Pain.", "Schmerzen.", "Mal."), ["¿Dolor? Bueno... llame cuando pueda explicarme más. Que tenga un buen día."]),
        o("Mi muela toca la guitarra.", "fout", g("Mijn kies speelt gitaar.", "My tooth plays the guitar.", "Mein Zahn spielt Gitarre.", "Ma dent joue de la guitare."))
      ] },
      { p: "Entonces es urgente. Tenía usted cita el viernes, pero el doctor puede verle hoy a las cuatro. ¿Le va bien?", opts: [
        o("Sí, perfecto. Tendré que salir antes del trabajo, pero no importa.", "goed", g("Ja, perfect. Ik zal eerder van mijn werk weg moeten, maar dat maakt niet uit.", "Yes, perfect. I'll have to leave work early, but it doesn't matter.", "Ja, perfekt. Ich muss früher von der Arbeit weg, aber das macht nichts.", "Oui, parfait. Je devrai quitter le travail plus tôt, mais ce n'est pas grave."), ["Muy bien. Entonces anulo la cita del viernes, ¿de acuerdo?"]),
        o("Quizás.", "matig", g("Misschien.", "Maybe.", "Vielleicht.", "Peut-être."), ["Bueno, si puede venir, venga. Que tenga un buen día."]),
        o("Las cuatro son una montaña.", "fout", g("Vier uur is een berg.", "Four o'clock is a mountain.", "Vier Uhr ist ein Berg.", "Seize heures, c'est une montagne."))
      ] },
      { p: "Mientras tanto, ¿ha tomado algo para el dolor?", opts: [
        o("Sí, un paracetamol esta mañana. Me ha ayudado un poco.", "goed", g("Ja, een paracetamol vanochtend. Dat hielp een beetje.", "Yes, a paracetamol this morning. It helped a bit.", "Ja, heute Morgen ein Paracetamol. Das hat ein bisschen geholfen.", "Oui, un paracétamol ce matin. Ça m'a un peu aidé."), ["Bien. No coma nada muy frío ni muy caliente hasta la cita."]),
        o("No.", "matig", g("Nee.", "No.", "Nein.", "Non."), ["Bueno, venga a las cuatro. Que tenga un buen día."]),
        o("Tomé una jirafa con agua.", "fout", g("Ik heb een giraf met water ingenomen.", "I took a giraffe with water.", "Ich habe eine Giraffe mit Wasser genommen.", "J'ai pris une girafe avec de l'eau."))
      ] },
      { p: "Muy bien. Hasta las cuatro. Y si el dolor empeora antes, llame enseguida.", opts: [
        o("Lo haré. Muchas gracias por encontrarme un hueco tan rápido, Sofía.", "goed", g("Dat doe ik. Heel erg bedankt dat u zo snel een plekje voor me hebt gevonden, Sofía.", "I will. Thank you so much for finding me a slot so quickly, Sofía.", "Mache ich. Vielen Dank, dass Sie so schnell einen Termin für mich gefunden haben, Sofía.", "Je le ferai. Merci beaucoup de m'avoir trouvé une place si vite, Sofía."), ["De nada. Que se mejore. ¡Hasta luego!"]),
        o("Vale.", "matig", g("Oké.", "OK.", "Okay.", "D'accord."), ["Hasta luego."]),
        o("El dolor es un caramelo.", "fout", g("De pijn is een snoepje.", "The pain is a sweet.", "Der Schmerz ist ein Bonbon.", "La douleur est un bonbon."))
      ] }
      ]
    }
  };
  SCENES.forEach(function (sc) { if (EXTRA[sc.id]) Object.keys(EXTRA[sc.id]).forEach(function (v) { sc.versies[v] = EXTRA[sc.id][v]; }); });
  // ---------- Herstel na een kort (matig) antwoord, aanvulling 30-11-2026 ----------
  // 1e korte antwoord in het gesprek: de partner stelt een passende vraag en je kiest opnieuw (zelfde beurt).
  // 2e korte antwoord in dezelfde beurt: de partner laat merken hoe dat overkomt (emotie) en rondt vriendelijk af.
  // Bij een nieuwe beurt krijg je weer een kans (de teller telt per beurt).
  var HERSTEL = {
    kennismaken: {
      1: ["¡Hola! ¿Y cómo te llamas tú?", "¿Holanda? ¡Qué bien! ¿Y de qué ciudad eres?", "¿Nada especial? Seguro que hay algo que te gusta. ¿Deporte, música, cocinar?"],
      2: ["¡Hola! Perdona, no he oído tu nombre. ¿Cómo te llamas?", "¡Holanda! ¿Y de qué parte? Me encantaría conocerla.", "¿Todo bien? Cuéntame un poco más. ¿Qué sitio te ha gustado más?", "No hay presión, ¿eh? Pero el mercadillo es muy bonito. ¿Te apetece venir el sábado?"],
      3: ["¿Sí? ¿Y cómo viniste, en metro o andando?", "¿Solo bien? ¡Cuéntame del curso! ¿Cuántas clases has tenido ya?", "¿No? Bueno, es normal al principio. ¿Te gustaría probar con un libro fácil?", "¿Vale y ya está? ¡Venga, que es un regalo! ¿Me cuentas qué te parece después?"],
      4: ["¿Solo bien? ¡Venga, cuéntame más! ¿Lo entendiste todo?", "¿A veces? ¿Y qué es lo que más echas de menos?", "Difícil, sí... ¿Qué es lo que más te cuesta?", "¿Quizás? Me haría mucha ilusión, de verdad. ¿Vendrías?", "Lo digo de corazón, ¿eh? ¿Tú cómo te sientes aquí?"]
    },
    station: {
      1: ["¿A Toledo? ¿Quiere un billete?", "Perdone, ¿sí qué? ¿Solo ida o ida y vuelta?", "¿Le queda claro? Andén tres, ¿de acuerdo?"],
      2: ["¿A Toledo? ¿Le preparo un billete?", "¡Qué bien! ¿Y qué quiere ver en Toledo?", "Si quiere, le ayudo a decidir. ¿Cuánto tiempo piensa quedarse?", "De nada. ¿Conoce el mazapán? Es el dulce típico de Toledo."],
      3: ["¿Su tren? ¿A qué hora salía y a dónde?", "¿Tiene prisa? Así le puedo recomendar la mejor opción.", "¿Seguro? Es la mitad del precio y solo hay que rellenar un papel.", "¿Le queda claro dónde está la parada? ¿Necesita algo más?"]
    },
    weg: {
      1: ["¿Un museo? ¿Cuál busca? Hay varios por aquí.", "¿Lo ha entendido? Si quiere, se lo repito.", "¡Buena idea! ¿Le gusta caminar?"],
      2: ["¿Un museo? ¿Busca el Prado, quizás?", "¿Sí? ¡Qué bien! ¿Y cuándo llegó?", "¿A veces? ¿Y qué tipo de libros prefiere?", "De nada. ¿Le apetece pasar a la librería algún día?"],
      3: ["¿Solo bien? ¡Si es precioso! ¿Cuánto tiempo estuvo allí?", "Sí, es un fastidio. ¿Prefiere ir andando por otro camino o en metro?", "¿No? No se preocupe, es muy fácil comprarla. ¿Sabe usar la máquina?", "De verdad, merece la pena. ¿Le gustan las plantas?"]
    },
    taxi: {
      1: ["¿Un hotel? ¿Cuál? Hay muchos en la ciudad.", "¡Mejor así! ¿Quieres saber cuánto tardamos?", "Gracias. ¿Necesitas cambio?"],
      2: ["¿Qué hotel, perdona? Dime la calle y te llevo.", "¿Primera vez? ¿Y qué te parece la ciudad hasta ahora?", "Sí... es duro estar lejos. ¿Tú también tienes la familia lejos?", "Gracias. Oye, ¿te ha gustado la charla?"],
      3: ["¿Sí? ¿A qué hora sale tu vuelo?", "No te preocupes, llegamos a tiempo. ¿Confías en mí?", "¿Familia? ¡Qué bonito! ¿Vas a ver a tus padres?", "Gracias. ¿Has llegado a tiempo, eh? ¿Te ha gustado la ruta?"],
      4: ["¿Solo bien? ¡Cuéntame! ¿Cómo estaban tus padres?", "Sí, después de diez años... ¿Tú qué piensas? ¿Es una buena idea?", "¿Nada? Seguro que algo hiciste. ¿Un curso, un deporte, los vecinos?", "No hace falta decidirlo ahora. Pero a mi madre le encantaría conocerte. ¿Te animas?", "En serio, llámame. ¿Quedamos esta semana?"]
    },
    cafe: {
      1: ["¿Un café? ¿Solo, con leche o cortado?", "¿Aquí? Perfecto. ¿Quieres sentarte en la terraza?", "¿Seguro? Las empanadas están recién hechas. ¿No te apetece probar una?"],
      2: ["¿Un café normal o pruebas el de la casa?", "¿Sí? ¡Me alegro de que hayas venido! ¿Qué te parece el sitio?", "¿Seguro? Las de mi abuela son especiales. ¿Te traigo una pequeña para probar?", "¿Quizás? ¡Colombia es preciosa! ¿Qué te gustaría ver allí?"],
      3: ["¿Sí y nada más? ¿Hoy no quieres probar algo nuevo?", "¿Normal? ¡Venga, cuéntame! ¿Qué te preguntaron?", "¿No? Vaya... ¿Hay algún cajero cerca, o me pagas otro día?", "De verdad, no pasa nada. ¿Cuándo vuelves por aquí?"],
      4: ["¡Ven, ven! ¿No quieres conocerla? Lleva días preguntando por ti.", "¿El trabajo? ¿Y qué te hizo quedarte?", "¿Un poco? ¿Qué fue lo más difícil para ti?", "¡Anímate! Es muy divertido, y comemos todos juntos después. ¿Vienes?", "Lo digo en serio, ¿eh? ¿Qué te parece?"]
    },
    restaurant: {
      1: ["¿Dos personas? ¿Prefieren dentro o en la terraza?", "¿Agua con gas o sin gas? ¿Y algo más, un vino quizás?", "No pasa nada. ¿Les apetece la paella? Hoy está muy buena."],
      2: ["¡Qué alegría! ¿Les gustó la comida aquella vez?", "¿Lo quieren probar? Mi padre se pondría muy contento.", "¿Solo agua? ¿No quieren probar el vino blanco con el arroz?", "¿No? Bueno, cada cena es especial. ¿Qué celebran hoy, aunque sea algo pequeño?"],
      3: ["¡Qué bien! ¿Y hoy vienen solos o con alguien más?", "Es importante saberlo. ¿Pueden preguntar a sus amigos, por favor?", "Sí, lo siento. ¿Quieren que les recomiende otro plato?", "¿Sí? ¿Y el pescado, qué tal estaba? Mi padre quiere saberlo todo."],
      4: ["¡Sesenta años! ¿No quieres felicitarle?", "Sí, mucho tiempo... y mucho trabajo. ¿Tú qué opinas de su historia?", "¿Nunca? ¿Ni un pequeño sueño? Todos tenemos alguno.", "¡Venga, levanta la copa! ¿Por qué quieres brindar?", "¿Ya se van? ¿Volverán pronto?"]
    },
    betalen: {
      1: ["¿Seguro? ¿No necesitas nada más?", "Con tarjeta, vale. ¿Quieres pagar con el móvil o con la tarjeta?", "Vale. ¿Y una bolsa? ¿La necesitas?"],
      2: ["¿Solo bien? ¿Mucho trabajo esta semana?", "¿No? Huele de maravilla, ¿eh? ¿Seguro que no te lo llevas?", "Con tarjeta puede tardar un poco hoy. ¿No pasa nada si esperamos?", "Ya me lo imaginaba. ¿Y de dónde eres?"],
      3: ["¿Sí? ¿Y qué celebras?", "¿Todo bien con la cuenta? Revísala si quieres.", "De verdad, gracias. ¿Cómo quieres pagar?", "¡Es de corazón! ¿No le vas a decir que es de mi parte?"]
    },
    hotel: {
      1: ["¿Tiene una reserva? ¿A qué nombre, por favor?", "Gracias. ¿Me lo puede dar, por favor? Lo necesito para el registro.", "¿Tiene alguna pregunta sobre la habitación o el hotel?"],
      2: ["Sí, se nota. ¿Tiene una reserva con nosotros?", "Gracias. ¿Conoce Ámsterdam? Mi hija dice que es preciosa.", "Es la mejor del hotel, de verdad. ¿Le gusta el mar?", "¿Necesita algo más para esta noche?"],
      3: ["Muy bien. ¿Me dice su nombre, por favor?", "Lo entiendo. Si espera, tiene la habitación con vistas al mar. ¿Qué prefiere?", "¿Qué le apetece tomar? Tenemos zumos, café, refrescos...", "De verdad, perdone. ¿Ha estado bien la espera en la terraza?"]
    },
    dokter: {
      1: ["¿Mal? ¿Qué le duele exactamente?", "No se preocupe. ¿Se ha tomado la temperatura en casa?", "¿Tiene alguna pregunta sobre el jarabe?"],
      2: ["¿Más o menos? ¿Qué es lo que todavía le molesta?", "Sí, ¿qué? ¿Es seca o con flemas? Necesito saberlo para el tratamiento.", "¿Un poco? ¿Ha cambiado algo en su trabajo últimamente?", "¿Le ha quedado todo claro? Si tiene dudas, pregúnteme."],
      3: ["Tranquilidad, se lo explico. ¿Cómo se ha encontrado estas semanas?", "¿Normal? Dígame un ejemplo: ¿qué comió ayer, por ejemplo?", "¿Cuál de ellos le gusta más? Así le doy ideas.", "¿Tiene alguna pregunta sobre cómo tomar las pastillas?"],
      4: ["Me alegro. ¿Y cómo duerme estos días?", "Aquí puede hablar con tranquilidad. ¿Qué es lo que le preocupa?", "Es solo una prueba de un mes. ¿Cree que podría intentarlo?", "¿Pocos? ¿Y hay alguien con quien hable a menudo?", "¿Le ha ayudado hablar hoy?"]
    },
    afspraak: {
      1: ["¿Una cita? ¿Para el dentista o para una limpieza?", "¿No? ¿Qué día le va mejor?", "Anna, muy bien. ¿Y su apellido, por favor?"],
      2: ["¡Me alegro! ¿Para qué es la cita, para la revisión?", "¿No le va bien? ¿Qué día prefiere, entonces?", "¿Solo bien? ¿A dónde fueron al final?", "¿Le parece bien que le mande un mensaje? ¿Es este su número?"],
      3: ["¿Le duele algo? ¿Qué le pasa exactamente?", "Es la única hora libre hoy. ¿Podría venir a las cuatro?", "¿Nada? Puede tomar un paracetamol si le duele mucho. ¿Lo tiene en casa?", "¿Le ha quedado claro? ¿Necesita algo más?"]
    },
    openingstijden: {
      1: ["¿El horario? ¿Quiere saber cuándo abrimos o cuándo cerramos?", "¿Seguro? ¿No quiere saber a qué hora cerramos?", "Es una buena oportunidad, ¿no cree? ¿Piensa venir algún domingo?"],
      2: ["Con mucho gusto se lo digo. ¿Qué día quiere venir?", "¿Viene sin acompañantes, entonces, o con alguien de la familia?", "Sorolla pintaba el mar y la luz. ¿A su madre le gustan esos temas?", "¿Le ha quedado todo claro? Si quiere, le repito el horario."],
      3: ["¿Una visita? ¿Para cuántas personas sería?", "Lo siento. ¿Le va bien otro día de esa semana?", "¿Quiénes son las personas del grupo? Así le digo el mejor precio.", "Sin el email no le puedo mandar la confirmación. ¿Me lo da, por favor?"]
    },
    wonen: {
      1: ["¡Genial! ¿Quieres ver la habitación primero?", "Es el precio normal en este barrio. ¿Quieres saber qué está incluido?", "Más o menos, ¿cuándo te iría bien? ¿El mes que viene?"],
      2: ["¡Encantada! ¿Cómo te llamas tú?", "¿Más o menos? Luna es muy tranquila, de verdad. ¿Has tenido animales alguna vez?", "¿Y en qué trabajas? Lo pregunto por los horarios.", "Claro, piénsalo. ¿Hay algo del piso que no te convenza?"],
      3: ["¿Solo bien? ¿Ya te has acostumbrado al barrio?", "¿No lo has probado? ¿Puedes mirar si la tuya se enciende?", "Me harías un gran favor... ¿Tienes que trabajar mañana?", "¿Te apetece algo en especial? Así compro lo que haga falta."],
      4: ["Perdona, estoy muy cansada... ¿Te importa si hablamos un rato?", "Me afectó mucho, ¿sabes? ¿Tú qué piensas de mi trabajo?", "¿Sí? ¿A quién echas más de menos?", "A mí no me importa, de verdad. ¿Crees que le gustaría venir?", "Lo digo en serio, ¿eh? ¿Tú cómo te sientes viviendo aquí?"]
    },
    uitnodiging: {
      1: ["¡Venga, anímate! Va a ser muy divertido. ¿Puedes venir?", "¿Qué te apetece traer? ¿Algo dulce o algo para beber?", "¿Te lo apunto en un papel? ¿Sabes llegar?"],
      2: ["¡Es mi cumpleaños! Me haría mucha ilusión que vinieras. ¿Vienes?", "Mi madre es un encanto, ya verás. ¿Te hace ilusión conocerla?", "¿Comes carne? ¿Y picante? Así se lo digo a mi madre.", "¿Quieres traer algo? No hace falta, pero si te apetece..."],
      3: ["¿Solo sí? ¡Cuéntame! ¿Qué te pareció la comida?", "¿En una tienda? ¿Cuál? Mi madre quiere ir a comprar más.", "Es solo un partido entre amigos. ¿Te gusta el fútbol?", "¿Te va bien la hora? ¿Vas a ir?"],
      4: ["Por favor, es importante para mí. Solo cinco minutos, ¿vale?", "Para mí no es fácil... ¿Tú qué sientes?", "Necesito tu opinión, de verdad. ¿Aceptarías el trabajo?", "¿Quizás? Me pondría muy triste no volver a verte. ¿Me lo prometes?", "Gracias... ¿Y qué te gustaría preparar tú?"]
    },
    toerist: {
      1: ["¡Gracias! ¿Me la haces con la catedral detrás?", "¿Sí? ¿Y de dónde vienes?", "¿Nada todavía? ¿Y qué te gustaría ver?"],
      2: ["¡Gracias! Es muy especial para mí. ¿Me la haces con la catedral detrás?", "Para mí es muy emocionante. ¿Tú tienes familia de otro país?", "¿Sí? ¿Con quién viajas?", "¡Será muy divertido! Habrá música y baile. ¿Te animas?"],
      3: ["¡Qué bien! ¿Y qué hacen mientras tanto?", "¿Nada especial? Seguro que vieron algo bonito. ¿Fueron a la montaña?", "Sí... no sé cómo voy a volver. ¿Ustedes cómo van a Madrid?", "¿Les va bien a las nueve?"],
      4: ["¿Para ustedes también ha sido un buen viaje?", "Perdona, no sé por qué te cuento esto... ¿A ti te ha pasado algo así?", "Ella era muy especial para mí... ¿Quieres saber cómo era?", "Lo digo en serio. ¿Les gustaría conocer Argentina?", "¿Así, sin más? ¿Me escribirán algún día?"]
    },
    praatjes: {
      1: ["Sí, ¡qué calor! ¿Y tú cómo lo llevas?", "¿Trabajas? ¿Y en qué trabajas, si se puede saber?", "Adiós... ¿Nos vemos otro día?"],
      2: ["¿Bien? ¿Y dónde has estado estos días?", "Me alegro. ¿Y qué tal tu padre? ¿Sigue trabajando?", "No me importó nada, ¿eh? ¿Te gustan las plantas?", "¡Anímate! Hago muchos y sola no me los como. ¿Vienes?"],
      3: ["¿Con mucho azúcar o poco? ¿Te gustan los churros?", "¿No te interesa? Era muy bonito... ¿Quieres que te cuente cómo era?", "Gracias... ¿Me ayudas a limpiarlo? Yo ya no me agacho bien.", "De verdad, me alegras el día. ¿Volverás pronto?"],
      4: ["Es algo importante para mí. ¿Tienes un momento para escucharme?", "Me cuesta mucho, ¿sabes? ¿Tú qué piensas?", "Son muy importantes para mí... ¿Las cuidarías bien?", "¿No lo sabes? ¿Te gusta vivir aquí?", "¿Vendrás a verme algún día, cariño?"]
    },
    sollicitatie: {
      1: ["Hola. Me alegro de que haya podido venir. ¿Qué tal está?", "No se preocupe. ¿Dónde ha trabajado antes, aunque sea poco tiempo?", "Entiendo. ¿Y qué le gusta de este trabajo, aparte del sueldo?"],
      2: ["Me alegro. ¿Ha venido en metro o en coche?", "¿El trabajo? ¿Y qué le hizo quedarse en España?", "Tómese su tiempo. ¿Recuerda algún problema con un cliente?", "¿Ninguna? ¿No quiere saber cómo es el equipo?"],
      3: ["Lucía va a ser su jefa si todo va bien. ¿Quiere saludarla?", "Entiendo. No son muchos sábados, se lo aseguro. ¿Podría trabajar alguno?", "¿Podría darme una cifra más concreta?", "¿Seguro? Es su oportunidad de preguntar lo que quiera."],
      4: ["¿Le sorprende? ¿Acepta el puesto?", "¿Quiere leer el contrato antes de firmar?", "¿Cuánto tiempo tiene que avisar a su empresa actual?", "De nada. ¿Por qué es tan importante para usted escuchar al cliente?", "¿Tiene alguna pregunta antes del primer día?"]
    }
  };
  SCENES.forEach(function (sc) { var h = HERSTEL[sc.id] || {}; Object.keys(sc.versies).forEach(function (v) { sc.versies[v].forEach(function (b, i) { if (h[v] && h[v][i]) b.h = h[v][i]; }); }); });
  var EMOTIE = ["Vaya... parece que hoy no tienes muchas ganas de hablar.", "Ah... me quedo con las ganas de saber más.", "Bueno... se nota que hoy no es un buen día para charlar."];
  var EMOTIE_U = ["Vaya... parece que hoy prefiere no hablar mucho.", "Entiendo... quizá hoy no es buen momento.", "Bueno... veo que tiene prisa."];
  // Volgorde zoals in het situatieboek
  var VOLGORDE = ["kennismaken", "station", "weg", "taxi", "cafe", "restaurant", "betalen", "hotel", "dokter", "afspraak", "openingstijden", "wonen", "uitnodiging", "toerist", "praatjes", "sollicitatie"];
  SCENES.sort(function (x, y) { return VOLGORDE.indexOf(x.id) - VOLGORDE.indexOf(y.id); });


  // ---------- Vertaling van wat de partner zegt (met de hand geschreven, geen automatische vertaling) ----------
  // Op niveau 1 staat de vertaling direct onder de zin; op niveau 2 tik je erop om hem te zien.
  var VERTALING = {
    "¡Hola! Soy Lucía. ¿Y tú cómo te llamas?": g("Hoi! Ik ben Lucía. En hoe heet jij?", "Hi! I'm Lucía. And what's your name?", "Hallo! Ich bin Lucía. Und wie heißt du?", "Salut ! Je suis Lucía. Et toi, comment tu t'appelles ?"),
    "¡Igualmente! Qué bonito nombre.": g("Insgelijks! Wat een mooie naam.", "Likewise! What a lovely name.", "Gleichfalls! Was für ein schöner Name.", "De même ! Quel joli prénom."),
    "¡Mucho gusto! Qué bonito nombre.": g("Aangenaam! Wat een mooie naam.", "Nice to meet you! What a lovely name.", "Freut mich! Was für ein schöner Name.", "Enchantée ! Quel joli prénom."),
    "Ah, vale. Bueno, ya me tengo que ir. ¡Que tengas un buen día!": g("O, oké. Nou, ik moet gaan. Fijne dag!", "Oh, OK. Well, I have to go. Have a nice day!", "Ach so. Na ja, ich muss los. Schönen Tag noch!", "Ah, d'accord. Bon, je dois y aller. Bonne journée !"),
    "¿De dónde eres? Yo soy de Bogotá.": g("Waar kom je vandaan? Ik kom uit Bogotá.", "Where are you from? I'm from Bogotá.", "Woher kommst du? Ich komme aus Bogotá.", "Tu viens d'où ? Moi, je viens de Bogotá."),
    "¡Qué bonito! Yo nunca he estado en Utrecht.": g("Wat mooi! Ik ben nog nooit in Utrecht geweest.", "How lovely! I've never been to Utrecht.", "Wie schön! Ich war noch nie in Utrecht.", "C'est joli ! Je ne suis jamais allée à Utrecht."),
    "Ah, vale. Bueno, me tengo que ir. ¡Hasta luego!": g("O, oké. Nou, ik moet gaan. Tot later!", "Oh, OK. Well, I have to go. See you later!", "Ach so. Na ja, ich muss los. Bis später!", "Ah, d'accord. Bon, je dois y aller. À plus tard !"),
    "¿Y qué te gusta hacer en tu tiempo libre?": g("En wat doe je graag in je vrije tijd?", "And what do you like doing in your free time?", "Und was machst du gern in deiner Freizeit?", "Et qu'est-ce que tu aimes faire pendant ton temps libre ?"),
    "¡Qué chévere! Yo también cocino mucho. Tenemos que hablar más otro día. ¡Cuídate!": g("Wat leuk! Ik kook ook veel. We moeten een andere keer meer praten. Pas goed op jezelf!", "How cool! I cook a lot too. We should talk more another day. Take care!", "Wie toll! Ich koche auch viel. Wir müssen ein andermal mehr reden. Pass auf dich auf!", "Trop bien ! Moi aussi, je cuisine beaucoup. Il faut qu'on parle plus une autre fois. Prends soin de toi !"),
    "Ah, vale... bueno, ya me voy. ¡Que tengas un buen día!": g("O, oké... nou, ik ga. Fijne dag!", "Oh, OK... well, I'm off. Have a nice day!", "Ach so... na ja, ich gehe dann. Schönen Tag noch!", "Ah, d'accord... bon, j'y vais. Bonne journée !"),
    "¡Hola! Soy Lucía. ¿Cómo te llamas? Me alegra conocerte.": g("Hoi! Ik ben Lucía. Hoe heet jij? Leuk je te ontmoeten.", "Hi! I'm Lucía. What's your name? Nice to meet you.", "Hallo! Ich bin Lucía. Wie heißt du? Schön, dich kennenzulernen.", "Salut ! Je suis Lucía. Comment tu t'appelles ? Ravie de te rencontrer."),
    "¿De dónde eres? Yo soy de Bogotá, pero vivo en Madrid desde hace cinco años.": g("Waar kom je vandaan? Ik kom uit Bogotá, maar ik woon al vijf jaar in Madrid.", "Where are you from? I'm from Bogotá, but I've lived in Madrid for five years.", "Woher kommst du? Ich komme aus Bogotá, aber ich wohne seit fünf Jahren in Madrid.", "Tu viens d'où ? Je viens de Bogotá, mais j'habite à Madrid depuis cinq ans."),
    "¡Qué bonito! Madrid es una ciudad increíble.": g("Wat mooi! Madrid is een geweldige stad.", "How lovely! Madrid is an amazing city.", "Wie schön! Madrid ist eine unglaubliche Stadt.", "C'est génial ! Madrid est une ville incroyable."),
    "¿Te gusta Madrid? ¿Qué es lo que más te ha gustado hasta ahora?": g("Vind je Madrid leuk? Wat vond je tot nu toe het mooist?", "Do you like Madrid? What have you liked most so far?", "Gefällt dir Madrid? Was hat dir bisher am besten gefallen?", "Tu aimes Madrid ? Qu'est-ce qui t'a le plus plu jusqu'ici ?"),
    "¡Me alegra mucho oír eso! Yo también adoro los museos.": g("Wat fijn om dat te horen! Ik ben ook dol op musea.", "I'm so glad to hear that! I love museums too.", "Das freut mich sehr! Ich liebe Museen auch.", "Ça me fait très plaisir ! Moi aussi, j'adore les musées."),
    "Qué bien. Bueno, ya me tengo que ir. ¡Cuídate!": g("Leuk. Nou, ik moet gaan. Pas goed op jezelf!", "Nice. Well, I have to go. Take care!", "Schön. Na ja, ich muss los. Pass auf dich auf!", "Super. Bon, je dois y aller. Prends soin de toi !"),
    "¿Tienes planes para el fin de semana? En mi barrio hay un mercadillo, si quieres venir.": g("Heb je plannen voor het weekend? In mijn buurt is een markt, als je mee wilt.", "Do you have plans for the weekend? There's a market in my neighbourhood, if you'd like to come.", "Hast du Pläne fürs Wochenende? In meinem Viertel gibt es einen Flohmarkt, wenn du mitkommen willst.", "Tu as des projets pour le week-end ? Il y a un petit marché dans mon quartier, si tu veux venir."),
    "¡Genial! Te escribo mañana para quedar. ¡Hasta pronto!": g("Super! Ik stuur je morgen een bericht om af te spreken. Tot gauw!", "Great! I'll message you tomorrow to arrange it. See you soon!", "Super! Ich schreibe dir morgen, dann verabreden wir uns. Bis bald!", "Génial ! Je t'écris demain pour qu'on se retrouve. À bientôt !"),
    "Vale, no pasa nada. Bueno, me voy ya. ¡Que tengas un buen día!": g("Oké, geeft niets. Nou, ik ga. Fijne dag!", "OK, no problem. Well, I'm off. Have a nice day!", "Okay, kein Problem. Na ja, ich gehe dann. Schönen Tag noch!", "D'accord, pas de souci. Bon, j'y vais. Bonne journée !"),
    "Buenos días. ¿En qué le puedo ayudar?": g("Goedemorgen. Waarmee kan ik u helpen?", "Good morning. How can I help you?", "Guten Morgen. Wie kann ich Ihnen helfen?", "Bonjour. Comment puis-je vous aider ?"),
    "Claro, a Toledo.": g("Natuurlijk, naar Toledo.", "Of course, to Toledo.", "Natürlich, nach Toledo.", "Bien sûr, pour Tolède."),
    "Ah... vale. Bueno, aquí tiene el horario. Que tenga un buen día.": g("O... oké. Nou, hier is de dienstregeling. Fijne dag.", "Oh... OK. Well, here's the timetable. Have a nice day.", "Ach... okay. Na ja, hier ist der Fahrplan. Schönen Tag noch.", "Ah... d'accord. Bon, voici les horaires. Bonne journée."),
    "¿Solo ida o ida y vuelta?": g("Enkele reis of retour?", "Single or return?", "Einfach oder hin und zurück?", "Aller simple ou aller-retour ?"),
    "Perfecto, ida y vuelta.": g("Prima, retour.", "Perfect, a return.", "Perfekt, hin und zurück.", "Parfait, un aller-retour."),
    "Bueno... cuando lo sepa, vuelva y se lo preparo. Que tenga un buen día.": g("Nou... als u het weet, komt u terug en dan maak ik het klaar. Fijne dag.", "Well... when you know, come back and I'll prepare it. Have a nice day.", "Na ja... wenn Sie es wissen, kommen Sie wieder, dann mache ich es fertig. Schönen Tag noch.", "Bon... quand vous saurez, revenez et je vous le prépare. Bonne journée."),
    "Son veinticuatro euros. El tren sale del andén tres.": g("Dat is vierentwintig euro. De trein vertrekt van spoor drie.", "That's twenty-four euros. The train leaves from platform three.", "Das macht vierundzwanzig Euro. Der Zug fährt von Gleis drei.", "Ça fait vingt-quatre euros. Le train part du quai trois."),
    "Exacto, el andén tres. ¡Buen viaje y que tenga un buen día!": g("Precies, spoor drie. Goede reis en een fijne dag!", "Exactly, platform three. Have a good trip and a nice day!", "Genau, Gleis drei. Gute Reise und einen schönen Tag!", "Exactement, le quai trois. Bon voyage et bonne journée !"),
    "Bueno, aquí tiene su billete. Que tenga un buen día.": g("Nou, hier is uw kaartje. Fijne dag.", "Well, here's your ticket. Have a nice day.", "Na ja, hier ist Ihre Fahrkarte. Schönen Tag noch.", "Bon, voici votre billet. Bonne journée."),
    "Buenos días. ¿En qué le puedo ayudar? Hoy hay mucha gente, perdone la espera.": g("Goedemorgen. Waarmee kan ik u helpen? Het is vandaag erg druk, sorry voor het wachten.", "Good morning. How can I help you? It's very busy today, sorry for the wait.", "Guten Morgen. Wie kann ich Ihnen helfen? Heute ist viel los, entschuldigen Sie die Wartezeit.", "Bonjour. Comment puis-je vous aider ? Il y a beaucoup de monde aujourd'hui, désolée pour l'attente."),
    "Muy amable. A Toledo, claro.": g("Heel vriendelijk. Naar Toledo, natuurlijk.", "Very kind. To Toledo, of course.", "Sehr nett. Nach Toledo, natürlich.", "C'est gentil. Pour Tolède, bien sûr."),
    "Ah, vale. Bueno, aquí tiene el horario. Que tenga un buen día.": g("O, oké. Nou, hier is de dienstregeling. Fijne dag.", "Oh, OK. Well, here's the timetable. Have a nice day.", "Ach so. Na ja, hier ist der Fahrplan. Schönen Tag noch.", "Ah, d'accord. Bon, voici les horaires. Bonne journée."),
    "¿Va de visita? Yo soy de Toledo, ¿sabe? Mi familia vive allí.": g("Gaat u op bezoek? Ik kom zelf uit Toledo, weet u. Mijn familie woont daar.", "Are you visiting? I'm from Toledo myself, you know. My family lives there.", "Fahren Sie zu Besuch? Ich komme aus Toledo, wissen Sie. Meine Familie wohnt dort.", "Vous y allez en visite ? Je suis de Tolède, vous savez. Ma famille habite là-bas."),
    "Pues, la catedral y las vistas desde el otro lado del río. Son preciosas.": g("Nou, de kathedraal en het uitzicht vanaf de andere kant van de rivier. Prachtig.", "Well, the cathedral and the views from the other side of the river. They're beautiful.", "Also, die Kathedrale und die Aussicht von der anderen Flussseite. Wunderschön.", "Eh bien, la cathédrale et la vue depuis l'autre côté du fleuve. C'est magnifique."),
    "Qué bien. Bueno, aquí tiene su billete. Que tenga un buen día.": g("Leuk. Nou, hier is uw kaartje. Fijne dag.", "Nice. Well, here's your ticket. Have a nice day.", "Schön. Na ja, hier ist Ihre Fahrkarte. Schönen Tag noch.", "Très bien. Bon, voici votre billet. Bonne journée."),
    "¿Vuelve hoy mismo o se queda a dormir?": g("Komt u vandaag nog terug, of blijft u slapen?", "Are you coming back today, or staying overnight?", "Kommen Sie heute noch zurück oder übernachten Sie dort?", "Vous revenez aujourd'hui même ou vous restez dormir ?"),
    "Entonces le pongo ida y vuelta, con la vuelta mañana a las cinco.": g("Dan geef ik u een retour, met de terugreis morgen om vijf uur.", "Then I'll give you a return, coming back tomorrow at five.", "Dann gebe ich Ihnen eine Hin- und Rückfahrkarte, mit der Rückfahrt morgen um fünf.", "Alors je vous mets un aller-retour, avec le retour demain à dix-sept heures."),
    "Vale, no pasa nada. Le doy solo la ida y ya verá. Que tenga un buen día.": g("Oké, geeft niets. Ik geef u alleen de heenreis, dan ziet u wel. Fijne dag.", "OK, no problem. I'll just give you a single, and you can decide later. Have a nice day.", "Okay, kein Problem. Ich gebe Ihnen nur die Hinfahrt, dann sehen Sie weiter. Schönen Tag noch.", "D'accord, pas de souci. Je vous donne juste l'aller, vous verrez bien. Bonne journée."),
    "Son treinta y ocho euros. Sale a las diez y cuarto del andén tres. Y si pasa por la plaza, pruebe el mazapán.": g("Dat is achtendertig euro. Hij vertrekt om kwart over tien van spoor drie. En als u langs het plein komt, proef dan de marsepein.", "That's thirty-eight euros. It leaves at a quarter past ten from platform three. And if you pass the square, try the marzipan.", "Das macht achtunddreißig Euro. Er fährt um Viertel nach zehn von Gleis drei. Und wenn Sie am Platz vorbeikommen, probieren Sie das Marzipan.", "Ça fait trente-huit euros. Il part à dix heures et quart du quai trois. Et si vous passez par la place, goûtez la pâte d'amande."),
    "¡Buen viaje! Ya me contará qué tal. Que tenga un buen día.": g("Goede reis! Vertel me later maar hoe het was. Fijne dag.", "Have a good trip! Tell me how it went. Have a nice day.", "Gute Reise! Erzählen Sie mir dann, wie es war. Schönen Tag noch.", "Bon voyage ! Vous me raconterez. Bonne journée."),
    "De nada. Que tenga un buen día.": g("Graag gedaan. Fijne dag.", "You're welcome. Have a nice day.", "Gern geschehen. Schönen Tag noch.", "De rien. Bonne journée."),
    "¿Sí? ¿Le puedo ayudar en algo? Parece que busca algo.": g("Ja? Kan ik u ergens mee helpen? Het lijkt alsof u iets zoekt.", "Yes? Can I help you with something? It looks like you're looking for something.", "Ja? Kann ich Ihnen helfen? Sie scheinen etwas zu suchen.", "Oui ? Je peux vous aider ? On dirait que vous cherchez quelque chose."),
    "Ah, el Prado. Está bastante cerca.": g("Ah, het Prado. Dat is vrij dichtbij.", "Ah, the Prado. It's quite close.", "Ah, der Prado. Das ist ziemlich nah.", "Ah, le Prado. C'est assez près."),
    "¿Museo? Bueno... hay muchos por aquí. Lo siento, tengo prisa. Que tenga un buen día.": g("Museum? Nou... er zijn er hier veel. Sorry, ik heb haast. Fijne dag.", "Museum? Well... there are lots around here. Sorry, I'm in a hurry. Have a nice day.", "Museum? Na ja... hier gibt es viele. Tut mir leid, ich habe es eilig. Schönen Tag noch.", "Un musée ? Bon... il y en a beaucoup par ici. Désolé, je suis pressé. Bonne journée."),
    "Siga todo recto y, en el semáforo, a la izquierda.": g("Ga rechtdoor en bij het stoplicht naar links.", "Go straight on and turn left at the traffic lights.", "Gehen Sie geradeaus und an der Ampel nach links.", "Allez tout droit et, au feu, à gauche."),
    "No, son unos diez minutos andando.": g("Nee, het is ongeveer tien minuten lopen.", "No, it's about ten minutes on foot.", "Nein, das sind etwa zehn Minuten zu Fuß.", "Non, c'est à une dizaine de minutes à pied."),
    "Bueno, pues ya está. Que tenga un buen día.": g("Nou, dat was het. Fijne dag.", "Well, that's it. Have a nice day.", "Na ja, das war's. Schönen Tag noch.", "Bon, voilà. Bonne journée."),
    "¿Va a pie o prefiere coger el autobús?": g("Gaat u lopen of neemt u liever de bus?", "Are you walking or would you rather take the bus?", "Gehen Sie zu Fuß oder nehmen Sie lieber den Bus?", "Vous y allez à pied ou vous préférez prendre le bus ?"),
    "¡De nada! Que disfrute del museo. Hasta luego.": g("Graag gedaan! Veel plezier in het museum. Tot ziens.", "You're welcome! Enjoy the museum. Goodbye.", "Gern geschehen! Viel Spaß im Museum. Auf Wiedersehen.", "De rien ! Profitez bien du musée. Au revoir."),
    "Vale. Pues nada, que tenga un buen día.": g("Oké. Nou ja, fijne dag.", "OK. Well then, have a nice day.", "Okay. Na dann, schönen Tag noch.", "D'accord. Eh bien, bonne journée."),
    "Perdone, ¿busca algo? Le veo mirando el mapa.": g("Pardon, zoekt u iets? Ik zie u op de kaart kijken.", "Excuse me, are you looking for something? I see you looking at the map.", "Entschuldigung, suchen Sie etwas? Ich sehe, Sie schauen auf den Stadtplan.", "Pardon, vous cherchez quelque chose ? Je vous vois regarder le plan."),
    "¡Claro! Justo voy en esa dirección.": g("Natuurlijk! Ik ga precies die kant op.", "Of course! I'm going that way right now.", "Natürlich! Ich gehe gerade in diese Richtung.", "Bien sûr ! Je vais justement dans cette direction."),
    "Si quiere, vamos juntos un trozo. ¿Es su primera vez en Madrid?": g("Als u wilt, lopen we een stukje samen. Is het uw eerste keer in Madrid?", "If you like, we can walk part of the way together. Is it your first time in Madrid?", "Wenn Sie möchten, gehen wir ein Stück zusammen. Sind Sie zum ersten Mal in Madrid?", "Si vous voulez, on fait un bout de chemin ensemble. C'est votre première fois à Madrid ?"),
    "¡Qué bien! Que disfrute mucho de la ciudad.": g("Wat leuk! Geniet maar flink van de stad.", "How nice! Enjoy the city.", "Wie schön! Genießen Sie die Stadt.", "Super ! Profitez bien de la ville."),
    "Ah, vale. Bueno, aquí gira a la izquierda y llega. Que tenga un buen día.": g("O, oké. Nou, hier gaat u naar links en dan bent u er. Fijne dag.", "Oh, OK. Well, turn left here and you're there. Have a nice day.", "Ach so. Na ja, hier links abbiegen, dann sind Sie da. Schönen Tag noch.", "Ah, d'accord. Bon, tournez à gauche ici et vous y êtes. Bonne journée."),
    "Yo trabajo cerca del museo, en una librería. ¿A usted le gusta leer?": g("Ik werk vlak bij het museum, in een boekwinkel. Leest u graag?", "I work near the museum, in a bookshop. Do you like reading?", "Ich arbeite in der Nähe des Museums, in einer Buchhandlung. Lesen Sie gern?", "Je travaille près du musée, dans une librairie. Vous aimez lire ?"),
    "Pues, cualquier libro de García Márquez. Es mi escritor favorito.": g("Nou, elk boek van García Márquez. Hij is mijn favoriete schrijver.", "Well, any book by García Márquez. He's my favourite writer.", "Also, jedes Buch von García Márquez. Er ist mein Lieblingsschriftsteller.", "Eh bien, n'importe quel livre de García Márquez. C'est mon écrivain préféré."),
    "Ah, vale. Bueno, ya casi estamos. Que tenga un buen día.": g("O, oké. Nou, we zijn er bijna. Fijne dag.", "Oh, OK. Well, we're almost there. Have a nice day.", "Ach so. Na ja, wir sind fast da. Schönen Tag noch.", "Ah, d'accord. Bon, on y est presque. Bonne journée."),
    "Mire, el museo está ahí, al final de la calle. Y mi librería es esta, por si quiere pasar otro día.": g("Kijk, daar is het museum, aan het eind van de straat. En dit is mijn boekwinkel, voor als u een andere keer langs wilt komen.", "Look, the museum is there, at the end of the street. And this is my bookshop, in case you want to drop by another day.", "Schauen Sie, da ist das Museum, am Ende der Straße. Und das ist meine Buchhandlung, falls Sie ein andermal vorbeikommen wollen.", "Regardez, le musée est là, au bout de la rue. Et voici ma librairie, si vous voulez passer un autre jour."),
    "¡Un placer! Que disfrute del museo. Hasta pronto.": g("Graag gedaan! Veel plezier in het museum. Tot gauw.", "My pleasure! Enjoy the museum. See you soon.", "Gern geschehen! Viel Spaß im Museum. Bis bald.", "Avec plaisir ! Profitez bien du musée. À bientôt."),
    "Buenas tardes. ¿A dónde vamos?": g("Goedemiddag. Waar gaan we heen?", "Good afternoon. Where are we going?", "Guten Tag. Wohin fahren wir?", "Bonjour. On va où ?"),
    "Perfecto, a la calle Mayor.": g("Prima, naar de calle Mayor.", "Perfect, to calle Mayor.", "Perfekt, zur Calle Mayor.", "Parfait, à la calle Mayor."),
    "¿Hotel? Hay muchos... Mejor pregunta en la parada de al lado. ¡Que te vaya bien!": g("Hotel? Er zijn er zoveel... Vraag het maar bij de standplaats hiernaast. Het ga je goed!", "Hotel? There are lots... Better ask at the rank next door. Take care!", "Hotel? Es gibt viele... Frag lieber am Taxistand nebenan. Alles Gute!", "Un hôtel ? Il y en a plein... Demande plutôt à la station d'à côté. Bonne continuation !"),
    "¿Tienes prisa? A esta hora hay bastante tráfico.": g("Heb je haast? Op dit uur is er veel verkeer.", "Are you in a hurry? There's quite a lot of traffic at this time.", "Hast du es eilig? Um diese Zeit ist viel Verkehr.", "Ça presse ? À cette heure-ci, il y a pas mal de circulation."),
    "Unos veinte minutos, más o menos.": g("Een minuut of twintig, ongeveer.", "About twenty minutes, more or less.", "Ungefähr zwanzig Minuten.", "Une vingtaine de minutes, à peu près."),
    "Vale. Pongo la radio y te aviso cuando lleguemos. ¡Que te vaya bien!": g("Oké. Ik zet de radio aan en zeg het als we er zijn. Het ga je goed!", "OK. I'll put the radio on and tell you when we arrive. Take care!", "Okay. Ich mache das Radio an und sage Bescheid, wenn wir da sind. Alles Gute!", "D'accord. Je mets la radio et je te préviens quand on arrive. Bonne continuation !"),
    "Ya llegamos. Son quince euros.": g("We zijn er. Dat is vijftien euro.", "We're here. That's fifteen euros.", "Wir sind da. Das macht fünfzehn Euro.", "On est arrivés. Ça fait quinze euros."),
    "¡Muchas gracias! Que te vaya muy bien. ¡Hasta luego!": g("Hartelijk dank! Het ga je heel goed. Tot ziens!", "Thank you very much! Cheers. Goodbye!", "Vielen Dank! Alles Gute. Tschüss!", "Merci beaucoup ! Bonne continuation. Au revoir !"),
    "Gracias. Aquí tienes el cambio. Que te vaya bien.": g("Dank je. Hier is je wisselgeld. Het ga je goed.", "Thanks. Here's your change. Cheers.", "Danke. Hier ist dein Wechselgeld. Alles Gute.", "Merci. Voilà ta monnaie. Bonne continuation."),
    "¡Buenas tardes! ¿A dónde te llevo?": g("Goedemiddag! Waar breng ik je heen?", "Good afternoon! Where can I take you?", "Guten Tag! Wohin bringe ich dich?", "Bonjour ! Je t'emmène où ?"),
    "Perfecto, conozco el hotel.": g("Prima, ik ken het hotel.", "Perfect, I know the hotel.", "Perfekt, ich kenne das Hotel.", "Parfait, je connais l'hôtel."),
    "¿Es tu primera vez aquí? Yo llegué de Caracas hace diez años.": g("Is het je eerste keer hier? Ik ben tien jaar geleden uit Caracas gekomen.", "Is it your first time here? I came from Caracas ten years ago.", "Bist du zum ersten Mal hier? Ich bin vor zehn Jahren aus Caracas gekommen.", "C'est ta première fois ici ? Moi, je suis arrivé de Caracas il y a dix ans."),
    "Me encanta, aunque echo de menos a mi familia.": g("Ik vind het geweldig, al mis ik mijn familie.", "I love it, although I miss my family.", "Ich liebe es, auch wenn ich meine Familie vermisse.", "J'adore, même si ma famille me manque."),
    "Ah, vale. Bueno, pongo un poco de música. ¡Que te vaya bien!": g("O, oké. Nou, ik zet wat muziek op. Het ga je goed!", "Oh, OK. Well, I'll put on some music. Take care!", "Ach so. Na ja, ich mache ein bisschen Musik an. Alles Gute!", "Ah, d'accord. Bon, je mets un peu de musique. Bonne continuation !"),
    "Mi madre y mi hermana siguen en Venezuela. Las veo una vez al año.": g("Mijn moeder en mijn zus wonen nog in Venezuela. Ik zie ze één keer per jaar.", "My mother and my sister are still in Venezuela. I see them once a year.", "Meine Mutter und meine Schwester sind noch in Venezuela. Ich sehe sie einmal im Jahr.", "Ma mère et ma sœur sont toujours au Venezuela. Je les vois une fois par an."),
    "Todos los días, por videollamada. Mi madre siempre me pregunta si como bien.": g("Elke dag, via videobellen. Mijn moeder vraagt altijd of ik wel goed eet.", "Every day, by video call. My mother always asks if I'm eating well.", "Jeden Tag, per Videoanruf. Meine Mutter fragt immer, ob ich gut esse.", "Tous les jours, en appel vidéo. Ma mère me demande toujours si je mange bien."),
    "Sí... bueno. Ya casi llegamos. ¡Que te vaya bien!": g("Ja... nou ja. We zijn er bijna. Het ga je goed!", "Yes... well. We're almost there. Take care!", "Ja... na ja. Wir sind fast da. Alles Gute!", "Oui... bon. On est presque arrivés. Bonne continuation !"),
    "Ya llegamos. Son quince euros. Ha sido un placer hablar contigo.": g("We zijn er. Dat is vijftien euro. Het was leuk om met je te praten.", "We're here. That's fifteen euros. It was a pleasure talking to you.", "Wir sind da. Das macht fünfzehn Euro. Es war schön, mit dir zu reden.", "On est arrivés. Ça fait quinze euros. Ça m'a fait plaisir de parler avec toi."),
    "¡Qué amable! Se los daré. Cuídate mucho y disfruta del viaje.": g("Wat aardig! Ik zal ze doorgeven. Pas goed op jezelf en geniet van je reis.", "How kind! I'll pass them on. Take care and enjoy your trip.", "Wie nett! Ich richte sie aus. Pass gut auf dich auf und genieß die Reise.", "C'est gentil ! Je les lui transmettrai. Prends soin de toi et profite du voyage."),
    "¡Hola! ¿Qué te pongo?": g("Hoi! Wat mag het zijn?", "Hi! What can I get you?", "Hallo! Was darf's sein?", "Salut ! Qu'est-ce que je te sers ?"),
    "Marchando.": g("Komt eraan.", "Coming right up.", "Kommt sofort.", "Ça arrive."),
    "Ah, vale. Ahorita te lo traigo. ¡Que disfrutes!": g("O, oké. Ik breng het zo. Geniet ervan!", "Oh, OK. I'll bring it right away. Enjoy!", "Ach so. Ich bringe es gleich. Lass es dir schmecken!", "Ah, d'accord. Je te l'apporte tout de suite. Profite bien !"),
    "¿Lo quieres para llevar o te quedas aquí?": g("Wil je het meenemen of blijf je hier?", "Is it to take away or are you staying here?", "Zum Mitnehmen oder bleibst du hier?", "C'est à emporter ou tu restes ici ?"),
    "Perfecto. Ahorita te lo traigo.": g("Prima. Ik breng het zo.", "Perfect. I'll bring it right away.", "Perfekt. Ich bringe es gleich.", "Parfait. Je te l'apporte tout de suite."),
    "Vale. Bueno, que disfrutes. ¡Hasta luego!": g("Oké. Nou, geniet ervan. Tot ziens!", "OK. Well, enjoy. See you!", "Okay. Na ja, lass es dir schmecken. Tschüss!", "D'accord. Bon, profite bien. À plus !"),
    "¿Quieres algo para comer también? Tenemos empanadas y pan dulce.": g("Wil je ook iets eten? We hebben empanada's en zoete broodjes.", "Would you like something to eat too? We have empanadas and sweet bread.", "Möchtest du auch etwas essen? Wir haben Empanadas und süßes Gebäck.", "Tu veux aussi quelque chose à manger ? On a des empanadas et des petits pains sucrés."),
    "¡Excelente elección! Aquí tienes. ¡Buen provecho, y cuídate!": g("Uitstekende keuze! Alsjeblieft. Eet smakelijk, en pas goed op jezelf!", "Excellent choice! Here you go. Enjoy your meal, and take care!", "Ausgezeichnete Wahl! Bitte schön. Guten Appetit, und pass auf dich auf!", "Excellent choix ! Voilà. Bon appétit, et prends soin de toi !"),
    "Vale. Aquí tienes tu café. ¡Buen provecho!": g("Oké. Hier is je koffie. Eet smakelijk!", "OK. Here's your coffee. Enjoy!", "Okay. Hier ist dein Kaffee. Guten Appetit!", "D'accord. Voilà ton café. Bon appétit !"),
    "¡Buenas! ¿Qué te pongo? Hoy tenemos un café de la casa muy bueno.": g("Hoi! Wat mag het zijn? We hebben vandaag een heerlijke huiskoffie.", "Hi! What can I get you? Today we have a really good house blend.", "Hallo! Was darf's sein? Heute haben wir einen sehr guten Hauskaffee.", "Salut ! Qu'est-ce que je te sers ? Aujourd'hui, on a un très bon café maison."),
    "¡Buena elección! Ahorita te lo traigo.": g("Goede keuze! Ik breng het zo.", "Good choice! I'll bring it right away.", "Gute Wahl! Ich bringe ihn gleich.", "Bon choix ! Je te l'apporte tout de suite."),
    "Vale... ahorita te lo traigo. ¡Que disfrutes!": g("Oké... ik breng het zo. Geniet ervan!", "OK... I'll bring it right away. Enjoy!", "Okay... ich bringe ihn gleich. Lass es dir schmecken!", "D'accord... je te l'apporte tout de suite. Profite bien !"),
    "Aquí tienes. ¿Es tu primera vez en este café? Nunca te había visto por aquí.": g("Alsjeblieft. Is het je eerste keer in dit café? Ik heb je hier nog nooit gezien.", "Here you go. Is it your first time in this café? I've never seen you here before.", "Bitte schön. Bist du zum ersten Mal in diesem Café? Ich habe dich hier noch nie gesehen.", "Voilà. C'est ta première fois dans ce café ? C'est la première fois que je te vois ici."),
    "Pues, las empanadas de queso son lo mejor de aquí.": g("Nou, de kaasempanada's zijn het lekkerste hier.", "Well, the cheese empanadas are the best thing here.", "Also, die Käse-Empanadas sind das Beste hier.", "Eh bien, les empanadas au fromage sont ce qu'il y a de meilleur ici."),
    "Ah, vale. Bueno, que disfrutes del café.": g("O, oké. Nou, geniet van je koffie.", "Oh, OK. Well, enjoy your coffee.", "Ach so. Na ja, genieß deinen Kaffee.", "Ah, d'accord. Bon, profite bien de ton café."),
    "¿Te traigo una? Las hace mi abuela, con su receta de Medellín.": g("Zal ik er een brengen? Mijn oma maakt ze, met haar recept uit Medellín.", "Shall I bring you one? My grandmother makes them, with her recipe from Medellín.", "Soll ich dir eine bringen? Meine Oma macht sie, nach ihrem Rezept aus Medellín.", "Je t'en apporte une ? C'est ma grand-mère qui les fait, avec sa recette de Medellín."),
    "¡Sí! Vive allí con mi tía. Siempre le digo que venga a visitarnos.": g("Ja! Ze woont daar met mijn tante. Ik zeg altijd dat ze bij ons op bezoek moet komen.", "Yes! She lives there with my aunt. I always tell her to come and visit us.", "Ja! Sie wohnt dort mit meiner Tante. Ich sage ihr immer, sie soll uns besuchen.", "Oui ! Elle vit là-bas avec ma tante. Je lui dis toujours de venir nous voir."),
    "Vale. Bueno, que disfrutes del café. ¡Hasta luego!": g("Oké. Nou, geniet van je koffie. Tot ziens!", "OK. Well, enjoy your coffee. See you!", "Okay. Na ja, genieß deinen Kaffee. Tschüss!", "D'accord. Bon, profite bien de ton café. À plus !"),
    "Ella dice que deberías visitar Colombia algún día. ¿Te gustaría?": g("Ze zegt dat je ooit naar Colombia moet gaan. Zou je dat willen?", "She says you should visit Colombia someday. Would you like to?", "Sie sagt, du solltest eines Tages Kolumbien besuchen. Hättest du Lust?", "Elle dit que tu devrais visiter la Colombie un jour. Ça te plairait ?"),
    "¡Qué bonito! Pues, cuando vayas, avísame. ¡Cuídate mucho!": g("Wat mooi! Nou, laat het me weten als je gaat. Pas goed op jezelf!", "How lovely! Well, let me know when you go. Take care!", "Wie schön! Sag mir Bescheid, wenn du hinfährst. Pass gut auf dich auf!", "C'est beau ! Préviens-moi quand tu y vas. Prends bien soin de toi !"),
    "Vale, no pasa nada. Bueno, ya me tengo que ir. ¡Que tengas un buen día!": g("Oké, geeft niets. Nou, ik moet gaan. Fijne dag!", "OK, no problem. Well, I have to go. Have a nice day!", "Okay, kein Problem. Na ja, ich muss los. Schönen Tag noch!", "D'accord, pas de souci. Bon, je dois y aller. Bonne journée !"),
    "¡Hola, bienvenidos! ¿Mesa para cuántas personas?": g("Hallo, welkom! Een tafel voor hoeveel personen?", "Hello, welcome! A table for how many people?", "Hallo, willkommen! Ein Tisch für wie viele Personen?", "Bonjour, bienvenue ! Une table pour combien de personnes ?"),
    "Muy bien, por aquí, por favor.": g("Prima, deze kant op, alstublieft.", "Very good, this way, please.", "Sehr gut, hier entlang, bitte.", "Très bien, par ici, s'il vous plaît."),
    "Vale... Siéntense donde quieran. Ahora les traigo la carta. ¡Que disfruten!": g("Oké... Gaan jullie maar zitten waar jullie willen. Ik breng zo de kaart. Eet smakelijk!", "OK... Sit wherever you like. I'll bring the menu now. Enjoy!", "Okay... Setzt euch, wo ihr wollt. Ich bringe gleich die Karte. Guten Appetit!", "D'accord... Installez-vous où vous voulez. Je vous apporte la carte. Bon appétit !"),
    "Aquí tienen la carta. ¿Qué van a tomar de beber?": g("Hier is de kaart. Wat willen jullie drinken?", "Here's the menu. What would you like to drink?", "Hier ist die Karte. Was möchtet ihr trinken?", "Voici la carte. Qu'est-ce que vous prenez à boire ?"),
    "¡Perfecto! Ahora mismo se lo traigo.": g("Prima! Ik breng het meteen.", "Perfect! I'll bring it right away.", "Perfekt! Ich bringe es sofort.", "Parfait ! Je vous l'apporte tout de suite."),
    "Vale. Ahora la traigo. ¡Que disfruten!": g("Oké. Ik breng het zo. Eet smakelijk!", "OK. I'll bring it now. Enjoy!", "Okay. Ich bringe es gleich. Guten Appetit!", "D'accord. Je l'apporte. Bon appétit !"),
    "¿Y para comer? Hoy el plato del día es paella.": g("En om te eten? Vandaag is de dagschotel paella.", "And to eat? Today's dish of the day is paella.", "Und zum Essen? Heute ist das Tagesgericht Paella.", "Et à manger ? Aujourd'hui, le plat du jour, c'est la paella."),
    "¡Excelente elección! Enseguida sale. ¡Buen provecho!": g("Uitstekende keuze! Het komt eraan. Eet smakelijk!", "Excellent choice! It's coming right up. Enjoy your meal!", "Ausgezeichnete Wahl! Kommt gleich. Guten Appetit!", "Excellent choix ! Ça arrive tout de suite. Bon appétit !"),
    "Vale, miren la carta con calma. ¡Que disfruten!": g("Oké, kijk rustig op de kaart. Eet smakelijk!", "OK, take your time with the menu. Enjoy!", "Okay, schaut in Ruhe in die Karte. Guten Appetit!", "D'accord, regardez la carte tranquillement. Bon appétit !"),
    "¡Hola de nuevo! Me acuerdo de ustedes. Vinieron la semana pasada, ¿verdad?": g("Hallo, daar zijn jullie weer! Ik herinner me jullie. Jullie waren hier vorige week, toch?", "Hello again! I remember you. You came last week, didn't you?", "Hallo, schön, euch wiederzusehen! Ich erinnere mich an euch. Ihr wart letzte Woche hier, oder?", "Re-bonjour ! Je me souviens de vous. Vous êtes venus la semaine dernière, non ?"),
    "¡Claro que sí! Para ustedes, la mejor mesa.": g("Natuurlijk! Voor jullie de beste tafel.", "Of course! For you, the best table.", "Natürlich! Für euch der beste Tisch.", "Bien sûr ! Pour vous, la meilleure table."),
    "Ah, vale. Bueno, siéntense donde quieran. ¡Que disfruten!": g("O, oké. Nou, gaan jullie maar zitten waar jullie willen. Eet smakelijk!", "Oh, OK. Well, sit wherever you like. Enjoy!", "Ach so. Na ja, setzt euch, wo ihr wollt. Guten Appetit!", "Ah, d'accord. Bon, installez-vous où vous voulez. Bon appétit !"),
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
    "Vale. Son dieciocho con cincuenta. Que te vaya bien.": g("Oké. Dat is achttien vijftig. Het ga je goed.", "OK. That's eighteen fifty. Cheers.", "Okay. Das macht achtzehn fünfzig. Alles Gute.", "D'accord. Ça fait dix-huit cinquante. Bonne continuation."),
    "¿Vas a pagar con tarjeta o en efectivo?": g("Betaal je met de kaart of contant?", "Are you paying by card or in cash?", "Zahlst du mit Karte oder bar?", "Tu paies par carte ou en espèces ?"),
    "Sí, claro. Acércalo aquí, por favor.": g("Ja, natuurlijk. Houd hem hier maar tegenaan.", "Yes, of course. Hold it up here, please.", "Ja, klar. Halt es bitte hier dran.", "Oui, bien sûr. Approche-le ici, s'il te plaît."),
    "Vale, ahí tienes el datáfono. Hasta luego.": g("Oké, daar is het pinapparaat. Tot ziens.", "OK, there's the card machine. Bye.", "Okay, da ist das Kartenlesegerät. Tschüss.", "D'accord, voilà le terminal. Au revoir."),
    "Listo, ya está pagado. ¿Quieres el recibo?": g("Klaar, het is betaald. Wil je het bonnetje?", "Done, it's paid. Do you want the receipt?", "Fertig, es ist bezahlt. Möchtest du den Kassenbon?", "C'est bon, c'est payé. Tu veux le ticket ?"),
    "Aquí tienes el recibo y la bolsa. ¡Que tengas un buen día!": g("Hier is je bonnetje en het tasje. Fijne dag!", "Here's your receipt and the bag. Have a nice day!", "Hier sind dein Kassenbon und die Tüte. Schönen Tag noch!", "Voilà ton ticket et le sac. Bonne journée !"),
    "Vale. Hasta luego.": g("Oké. Tot ziens.", "OK. Bye.", "Okay. Tschüss.", "D'accord. Au revoir."),
    "¡Hola! Otra vez por aquí. ¿Qué tal todo?": g("Hoi! Ben je er weer? Hoe gaat het?", "Hi! Back again? How's everything?", "Hallo! Mal wieder hier? Wie geht's?", "Salut ! Encore par ici ? Comment ça va ?"),
    "Uf, bastante. Los sábados viene todo el barrio.": g("Pff, behoorlijk. Op zaterdag komt de hele buurt.", "Phew, quite a lot. On Saturdays the whole neighbourhood comes.", "Puh, ziemlich viel. Samstags kommt das ganze Viertel.", "Ouf, pas mal. Le samedi, tout le quartier vient."),
    "Me alegro. Bueno, son dieciocho con cincuenta. Que te vaya bien.": g("Fijn. Nou, dat is achttien vijftig. Het ga je goed.", "Glad to hear it. Well, that's eighteen fifty. Cheers.", "Das freut mich. Na ja, das macht achtzehn fünfzig. Alles Gute.", "Tant mieux. Bon, ça fait dix-huit cinquante. Bonne continuation."),
    "Son veintidós euros. Ah, ¿te llevas también el pan? Hoy está recién hecho.": g("Dat is tweeëntwintig euro. O, neem je het brood ook mee? Het is vandaag vers gebakken.", "That's twenty-two euros. Oh, are you taking the bread too? It's freshly baked today.", "Das macht zweiundzwanzig Euro. Ach, nimmst du das Brot auch mit? Es ist heute frisch gebacken.", "Ça fait vingt-deux euros. Ah, tu prends aussi le pain ? Il est tout frais aujourd'hui."),
    "Lo hace mi mujer cada mañana. Entonces son veintitrés con veinte.": g("Mijn vrouw bakt het elke ochtend. Dat is dan drieëntwintig twintig.", "My wife makes it every morning. So that's twenty-three twenty.", "Meine Frau backt es jeden Morgen. Dann macht das dreiundzwanzig zwanzig.", "C'est ma femme qui le fait chaque matin. Alors ça fait vingt-trois vingt."),
    "Vale. Son veintidós. Hasta luego.": g("Oké. Dat is tweeëntwintig. Tot ziens.", "OK. That's twenty-two. Bye.", "Okay. Das macht zweiundzwanzig. Tschüss.", "D'accord. Ça fait vingt-deux. Au revoir."),
    "¿Pagas con tarjeta o en efectivo? Hoy el datáfono va un poco lento.": g("Betaal je met de kaart of contant? Het pinapparaat is vandaag een beetje traag.", "Are you paying by card or cash? The card machine is a bit slow today.", "Zahlst du mit Karte oder bar? Das Kartengerät ist heute etwas langsam.", "Tu paies par carte ou en espèces ? Le terminal est un peu lent aujourd'hui."),
    "Perfecto. Aquí tienes el cambio: un euro con ochenta.": g("Prima. Hier is je wisselgeld: een euro tachtig.", "Perfect. Here's your change: one euro eighty.", "Perfekt. Hier ist dein Wechselgeld: ein Euro achtzig.", "Parfait. Voilà ta monnaie : un euro quatre-vingts."),
    "Vale... a ver si funciona. Ya está. Hasta luego.": g("Oké... eens kijken of het werkt. Klaar. Tot ziens.", "OK... let's see if it works. Done. Bye.", "Okay... mal sehen, ob es geht. Fertig. Tschüss.", "D'accord... voyons si ça marche. C'est bon. Au revoir."),
    "Oye, tú no eres de aquí, ¿verdad? Hablas muy bien español.": g("Zeg, jij komt niet van hier, toch? Je spreekt heel goed Spaans.", "Hey, you're not from here, are you? You speak Spanish very well.", "Sag mal, du bist nicht von hier, oder? Du sprichst sehr gut Spanisch.", "Dis, tu n'es pas d'ici, non ? Tu parles très bien espagnol."),
    "¡Pues se nota que practicas! Nos vemos la semana que viene. ¡Cuídate!": g("Nou, je merkt dat je oefent! Tot volgende week. Pas goed op jezelf!", "Well, you can tell you practise! See you next week. Take care!", "Man merkt, dass du übst! Bis nächste Woche. Pass auf dich auf!", "Eh bien, ça se voit que tu t'entraînes ! À la semaine prochaine. Prends soin de toi !"),
    "Ah, vale. Bueno, que tengas un buen día.": g("O, oké. Nou, fijne dag.", "Oh, OK. Well, have a nice day.", "Ach so. Na dann, schönen Tag noch.", "Ah, d'accord. Eh bien, bonne journée."),
    "Buenas noches. ¿En qué puedo ayudarle?": g("Goedenavond. Waarmee kan ik u helpen?", "Good evening. How can I help you?", "Guten Abend. Wie kann ich Ihnen helfen?", "Bonsoir. Comment puis-je vous aider ?"),
    "Un momento, por favor... Sí, aquí está.": g("Een momentje, alstublieft... Ja, hier is het.", "One moment, please... Yes, here it is.", "Einen Moment, bitte... Ja, hier ist sie.", "Un instant, s'il vous plaît... Oui, la voici."),
    "¿Reserva? Bueno... cuando tenga el nombre, me avisa. Que pase una buena noche.": g("Reservering? Nou... als u de naam hebt, laat u het me weten. Prettige avond.", "Reservation? Well... when you have the name, let me know. Have a good evening.", "Reservierung? Na ja... wenn Sie den Namen haben, sagen Sie Bescheid. Schönen Abend noch.", "Une réservation ? Bon... quand vous aurez le nom, dites-le-moi. Bonne soirée."),
    "Una habitación doble. ¿Me deja su pasaporte, por favor?": g("Een tweepersoonskamer. Mag ik uw paspoort, alstublieft?", "A double room. May I have your passport, please?", "Ein Doppelzimmer. Darf ich Ihren Pass sehen, bitte?", "Une chambre double. Vous me donnez votre passeport, s'il vous plaît ?"),
    "Gracias. Ya está.": g("Dank u. Klaar.", "Thank you. All done.", "Danke. Fertig.", "Merci. C'est fait."),
    "Gracias... Aquí tiene la llave. Que pase una buena noche.": g("Dank u... Hier is de sleutel. Prettige avond.", "Thank you... Here's the key. Have a good evening.", "Danke... Hier ist der Schlüssel. Schönen Abend noch.", "Merci... Voici la clé. Bonne soirée."),
    "Habitación 214. El desayuno es de siete a diez.": g("Kamer 214. Het ontbijt is van zeven tot tien.", "Room 214. Breakfast is from seven to ten.", "Zimmer 214. Frühstück gibt es von sieben bis zehn.", "Chambre 214. Le petit-déjeuner est de sept à dix heures."),
    "Sí, la contraseña está en la llave. ¡Que descanse y que pase una buena noche!": g("Ja, het wachtwoord staat op de sleutel. Rust lekker uit en een prettige avond!", "Yes, the password is on the key. Rest well and have a good evening!", "Ja, das Passwort steht auf dem Schlüssel. Ruhen Sie sich gut aus, schönen Abend!", "Oui, le mot de passe est sur la clé. Reposez-vous bien et bonne soirée !"),
    "Bueno, que pase una buena noche.": g("Nou, prettige avond.", "Well, have a good evening.", "Na dann, schönen Abend noch.", "Bon, bonne soirée."),
    "Buenas noches. ¿En qué puedo ayudarle? Llega tarde, ¿ha tenido un viaje largo?": g("Goedenavond. Waarmee kan ik u helpen? U komt laat aan, hebt u een lange reis gehad?", "Good evening. How can I help you? You're arriving late, have you had a long journey?", "Guten Abend. Wie kann ich Ihnen helfen? Sie kommen spät an, hatten Sie eine lange Reise?", "Bonsoir. Comment puis-je vous aider ? Vous arrivez tard, vous avez fait un long voyage ?"),
    "Me alegro de que haya llegado bien. A ver... sí, aquí está.": g("Fijn dat u goed bent aangekomen. Even kijken... ja, hier is het.", "I'm glad you arrived safely. Let's see... yes, here it is.", "Schön, dass Sie gut angekommen sind. Mal sehen... ja, hier ist sie.", "Je suis contente que vous ayez fait bon voyage. Voyons... oui, la voici."),
    "Ah, vale. Bueno, aquí tiene la llave. Que pase una buena noche.": g("O, oké. Nou, hier is de sleutel. Prettige avond.", "Oh, OK. Well, here's the key. Have a good evening.", "Ach so. Na ja, hier ist der Schlüssel. Schönen Abend noch.", "Ah, d'accord. Bon, voici la clé. Bonne soirée."),
    "¿Me deja su pasaporte, por favor? Veo que es de los Países Bajos. Mi hija estudia en Ámsterdam.": g("Mag ik uw paspoort, alstublieft? Ik zie dat u uit Nederland komt. Mijn dochter studeert in Amsterdam.", "May I have your passport, please? I see you're from the Netherlands. My daughter studies in Amsterdam.", "Darf ich Ihren Pass sehen, bitte? Ich sehe, Sie kommen aus den Niederlanden. Meine Tochter studiert in Amsterdam.", "Vous me donnez votre passeport, s'il vous plaît ? Je vois que vous venez des Pays-Bas. Ma fille fait ses études à Amsterdam."),
    "Arquitectura. Está encantada, aunque dice que llueve mucho.": g("Architectuur. Ze vindt het geweldig, al zegt ze dat het veel regent.", "Architecture. She loves it, although she says it rains a lot.", "Architektur. Sie ist begeistert, auch wenn sie sagt, dass es viel regnet.", "L'architecture. Elle adore, même si elle dit qu'il pleut beaucoup."),
    "Gracias. Aquí tiene la llave. Que pase una buena noche.": g("Dank u. Hier is de sleutel. Prettige avond.", "Thank you. Here's the key. Have a good evening.", "Danke. Hier ist der Schlüssel. Schönen Abend noch.", "Merci. Voici la clé. Bonne soirée."),
    "Le he dado una habitación con vistas al mar. Es la más tranquila.": g("Ik heb u een kamer met uitzicht op zee gegeven. Het is de rustigste.", "I've given you a room with a sea view. It's the quietest one.", "Ich habe Ihnen ein Zimmer mit Meerblick gegeben. Es ist das ruhigste.", "Je vous ai donné une chambre avec vue sur la mer. C'est la plus calme."),
    "No hay de qué. El desayuno es de siete a diez, en la terraza.": g("Graag gedaan. Het ontbijt is van zeven tot tien, op het terras.", "You're welcome. Breakfast is from seven to ten, on the terrace.", "Gern geschehen. Frühstück gibt es von sieben bis zehn, auf der Terrasse.", "Je vous en prie. Le petit-déjeuner est de sept à dix heures, sur la terrasse."),
    "Bueno, aquí tiene la llave. Que pase una buena noche.": g("Nou, hier is de sleutel. Prettige avond.", "Well, here's the key. Have a good evening.", "Na ja, hier ist der Schlüssel. Schönen Abend noch.", "Bon, voici la clé. Bonne soirée."),
    "Si necesita algo, llame a recepción. Mañana estoy aquí otra vez.": g("Als u iets nodig hebt, belt u de receptie. Morgen ben ik er weer.", "If you need anything, call reception. I'll be here again tomorrow.", "Wenn Sie etwas brauchen, rufen Sie die Rezeption an. Morgen bin ich wieder da.", "Si vous avez besoin de quelque chose, appelez la réception. Demain, je suis de nouveau là."),
    "Hasta mañana. ¡Que descanse y que pase una buena noche!": g("Tot morgen. Rust lekker uit en een prettige avond!", "See you tomorrow. Rest well and have a good evening!", "Bis morgen. Ruhen Sie sich gut aus, schönen Abend!", "À demain. Reposez-vous bien et bonne soirée !"),
    "Que pase una buena noche.": g("Prettige avond.", "Have a good evening.", "Schönen Abend noch.", "Bonne soirée."),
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
    "¿Una cita? Bueno... llame cuando quiera y lo miramos. Que tenga un buen día.": g("Een afspraak? Nou... belt u maar wanneer u wilt, dan kijken we. Fijne dag.", "An appointment? Well... call whenever you like and we'll look. Have a nice day.", "Einen Termin? Na ja... rufen Sie an, wann Sie möchten, dann schauen wir. Schönen Tag noch.", "Un rendez-vous ? Bon... rappelez quand vous voulez et on regarde. Bonne journée."),
    "¿Le va bien el jueves a las once?": g("Komt donderdag om elf uur u uit?", "Does Thursday at eleven suit you?", "Passt Ihnen Donnerstag um elf?", "Jeudi à onze heures, ça vous va ?"),
    "Sí, el viernes a las diez está libre.": g("Ja, vrijdag om tien uur is vrij.", "Yes, Friday at ten is free.", "Ja, Freitag um zehn ist frei.", "Oui, vendredi à dix heures, c'est libre."),
    "Vale... pues llame otro día y lo miramos. Que tenga un buen día.": g("Oké... belt u dan een andere dag, dan kijken we. Fijne dag.", "OK... call another day then and we'll look. Have a nice day.", "Okay... dann rufen Sie an einem anderen Tag an, dann schauen wir. Schönen Tag noch.", "D'accord... rappelez un autre jour et on regarde. Bonne journée."),
    "El viernes a las diez. ¿Su nombre, por favor?": g("Vrijdag om tien uur. Uw naam, alstublieft?", "Friday at ten. Your name, please?", "Freitag um zehn. Ihr Name, bitte?", "Vendredi à dix heures. Votre nom, s'il vous plaît ?"),
    "Apuntado. Hasta el viernes, que tenga un buen día.": g("Genoteerd. Tot vrijdag, fijne dag.", "Noted. See you on Friday, have a nice day.", "Notiert. Bis Freitag, schönen Tag noch.", "C'est noté. À vendredi, bonne journée."),
    "Vale, Anna. Hasta el viernes.": g("Oké, Anna. Tot vrijdag.", "OK, Anna. See you on Friday.", "Okay, Anna. Bis Freitag.", "D'accord, Anna. À vendredi."),
    "Clínica dental Sonrisa, buenos días. Le atiende Sofía. ¡Ah, es usted, Anna! ¿Qué tal está?": g("Tandartspraktijk Sonrisa, goedemorgen. U spreekt met Sofía. O, bent u het, Anna! Hoe gaat het?", "Sonrisa dental clinic, good morning. Sofía speaking. Oh, it's you, Anna! How are you?", "Zahnarztpraxis Sonrisa, guten Morgen. Sie sprechen mit Sofía. Ach, Sie sind es, Anna! Wie geht es Ihnen?", "Cabinet dentaire Sonrisa, bonjour. Sofía à l'appareil. Ah, c'est vous, Anna ! Comment allez-vous ?"),
    "Claro, ya le toca la revisión de cada seis meses. Miro la agenda.": g("Natuurlijk, het is weer tijd voor de halfjaarlijkse controle. Ik kijk in de agenda.", "Of course, it's time for your six-monthly check-up. I'll look at the diary.", "Natürlich, die halbjährliche Kontrolle ist wieder fällig. Ich schaue in den Kalender.", "Bien sûr, c'est le moment de votre contrôle semestriel. Je regarde l'agenda."),
    "Vale... pues llame cuando quiera y lo miramos. Que tenga un buen día.": g("Oké... belt u maar wanneer u wilt, dan kijken we. Fijne dag.", "OK... call whenever you like and we'll look. Have a nice day.", "Okay... rufen Sie an, wann Sie möchten, dann schauen wir. Schönen Tag noch.", "D'accord... rappelez quand vous voulez et on regarde. Bonne journée."),
    "El doctor Gómez tiene hueco el jueves a las once. ¿Le va bien?": g("Dokter Gómez heeft donderdag om elf uur plek. Komt dat u uit?", "Doctor Gómez has a slot on Thursday at eleven. Does that suit you?", "Doktor Gómez hat am Donnerstag um elf einen Termin frei. Passt Ihnen das?", "Le docteur Gómez a une place jeudi à onze heures. Ça vous va ?"),
    "A ver... el viernes a las cinco y media, ¿qué le parece?": g("Even kijken... vrijdag om half zes, wat vindt u daarvan?", "Let's see... Friday at half past five, how does that sound?", "Mal sehen... Freitag um halb sechs, was meinen Sie?", "Voyons... vendredi à dix-sept heures trente, qu'en pensez-vous ?"),
    "Muy bien. Por cierto, la última vez me contó que se iba de vacaciones. ¿Qué tal fue?": g("Heel goed. Trouwens, de vorige keer vertelde u dat u op vakantie ging. Hoe was het?", "Very good. By the way, last time you told me you were going on holiday. How was it?", "Sehr gut. Übrigens, letztes Mal haben Sie erzählt, dass Sie in Urlaub fahren. Wie war es?", "Très bien. Au fait, la dernière fois, vous m'aviez dit que vous partiez en vacances. C'était comment ?"),
    "¡Qué envidia! Me alegro mucho.": g("Wat jaloersmakend! Wat fijn voor u.", "I'm so jealous! I'm really glad for you.", "Wie beneidenswert! Das freut mich sehr.", "Je vous envie ! Ça me fait très plaisir."),
    "Me alegro. Bueno, le apunto. Que tenga un buen día.": g("Fijn. Nou, dan noteer ik u. Fijne dag.", "Glad to hear it. Well, I'll put you down. Have a nice day.", "Schön. Na ja, ich trage Sie ein. Schönen Tag noch.", "Tant mieux. Bon, je vous inscris. Bonne journée."),
    "Entonces, el viernes a las cinco y media. Le mando un mensaje el día antes para recordárselo.": g("Dan vrijdag om half zes. Ik stuur u de dag ervoor een bericht als herinnering.", "So, Friday at half past five. I'll send you a message the day before to remind you.", "Also Freitag um halb sechs. Ich schicke Ihnen am Tag davor eine Nachricht zur Erinnerung.", "Donc vendredi à dix-sept heures trente. Je vous envoie un message la veille pour vous le rappeler."),
    "¡Hasta el viernes! Que tenga un buen día.": g("Tot vrijdag! Fijne dag.", "See you on Friday! Have a nice day.", "Bis Freitag! Schönen Tag noch.", "À vendredi ! Bonne journée."),
    "Hasta el viernes.": g("Tot vrijdag.", "See you on Friday.", "Bis Freitag.", "À vendredi."),
    "Buenas tardes. Museo de la Ciudad, ¿dígame?": g("Goedemiddag. Stadsmuseum, zegt u het maar.", "Good afternoon. City Museum, how can I help?", "Guten Tag. Stadtmuseum, was kann ich für Sie tun?", "Bonjour. Musée de la Ville, je vous écoute ?"),
    "Mañana abrimos a las diez.": g("Morgen gaan we om tien uur open.", "Tomorrow we open at ten.", "Morgen öffnen wir um zehn.", "Demain, nous ouvrons à dix heures."),
    "El horario está en la puerta del museo. Que tenga una buena tarde.": g("De openingstijden staan op de deur van het museum. Prettige middag.", "The opening hours are on the museum door. Have a good afternoon.", "Die Öffnungszeiten stehen an der Tür des Museums. Schönen Nachmittag noch.", "Les horaires sont sur la porte du musée. Bon après-midi."),
    "¿Quiere saber algo más?": g("Wilt u nog iets weten?", "Would you like to know anything else?", "Möchten Sie noch etwas wissen?", "Vous voulez savoir autre chose ?"),
    "Cerramos a las ocho de la tarde. Los lunes está cerrado.": g("We sluiten om acht uur 's avonds. Op maandag zijn we dicht.", "We close at eight in the evening. We're closed on Mondays.", "Wir schließen um acht Uhr abends. Montags haben wir geschlossen.", "Nous fermons à vingt heures. Le lundi, c'est fermé."),
    "Vale. Que tenga una buena tarde.": g("Oké. Prettige middag.", "OK. Have a good afternoon.", "Okay. Schönen Nachmittag noch.", "D'accord. Bon après-midi."),
    "Los domingos la entrada es gratis desde las cinco.": g("Op zondag is de toegang gratis vanaf vijf uur.", "On Sundays entry is free from five o'clock.", "Sonntags ist der Eintritt ab fünf Uhr frei.", "Le dimanche, l'entrée est gratuite à partir de dix-sept heures."),
    "Perfecto, le esperamos. ¡Que tenga una buena tarde!": g("Prima, we verwachten u. Prettige middag!", "Perfect, we'll expect you. Have a good afternoon!", "Perfekt, wir erwarten Sie. Schönen Nachmittag!", "Parfait, nous vous attendons. Bon après-midi !"),
    "Bueno, que tenga una buena tarde.": g("Nou, prettige middag.", "Well, have a good afternoon.", "Na dann, schönen Nachmittag noch.", "Bon, bon après-midi."),
    "Buenas tardes, Museo de la Ciudad. Soy Pablo, ¿en qué le puedo ayudar?": g("Goedemiddag, Stadsmuseum. U spreekt met Pablo, waarmee kan ik u helpen?", "Good afternoon, City Museum. This is Pablo, how can I help you?", "Guten Tag, Stadtmuseum. Hier ist Pablo, wie kann ich Ihnen helfen?", "Bonjour, Musée de la Ville. Pablo à l'appareil, comment puis-je vous aider ?"),
    "Sí, mañana abrimos a las diez.": g("Ja, morgen gaan we om tien uur open.", "Yes, tomorrow we open at ten.", "Ja, morgen öffnen wir um zehn.", "Oui, demain, nous ouvrons à dix heures."),
    "¿Viene con niños o con un grupo? Lo digo por la entrada.": g("Komt u met kinderen of met een groep? Ik vraag het vanwege de toegangsprijs.", "Are you coming with children or a group? I'm asking because of the ticket price.", "Kommen Sie mit Kindern oder mit einer Gruppe? Ich frage wegen des Eintritts.", "Vous venez avec des enfants ou en groupe ? Je demande pour le prix d'entrée."),
    "Sí, los mayores de sesenta y cinco pagan la mitad.": g("Ja, 65-plussers betalen de helft.", "Yes, people over sixty-five pay half.", "Ja, Personen über fünfundsechzig zahlen die Hälfte.", "Oui, les plus de soixante-cinq ans paient la moitié."),
    "Vale. Pues que tenga una buena tarde.": g("Oké. Nou, prettige middag.", "OK. Well, have a good afternoon.", "Okay. Na dann, schönen Nachmittag noch.", "D'accord. Eh bien, bon après-midi."),
    "¿A su madre le gusta la pintura? Ahora tenemos una exposición de Sorolla.": g("Houdt uw moeder van schilderkunst? We hebben nu een tentoonstelling van Sorolla.", "Does your mother like painting? We have a Sorolla exhibition at the moment.", "Mag Ihre Mutter Malerei? Wir haben gerade eine Ausstellung von Sorolla.", "Votre mère aime la peinture ? Nous avons en ce moment une exposition de Sorolla."),
    "¡Qué bien! Entonces vengan pronto: a primera hora hay menos gente.": g("Wat leuk! Komt u dan vroeg: in het eerste uur is het rustiger.", "How nice! Then come early: there are fewer people first thing.", "Wie schön! Dann kommen Sie früh: In der ersten Stunde ist weniger los.", "Super ! Alors venez tôt : à la première heure, il y a moins de monde."),
    "Bueno, ya verán. Que tenga una buena tarde.": g("Nou, dat ziet u dan wel. Prettige middag.", "Well, you'll see. Have a good afternoon.", "Na ja, Sie werden sehen. Schönen Nachmittag noch.", "Bon, vous verrez. Bon après-midi."),
    "Cerramos a las ocho, pero la exposición cierra media hora antes. ¿Necesita algo más?": g("We sluiten om acht uur, maar de tentoonstelling sluit een half uur eerder. Hebt u nog iets nodig?", "We close at eight, but the exhibition closes half an hour earlier. Do you need anything else?", "Wir schließen um acht, aber die Ausstellung schließt eine halbe Stunde früher. Brauchen Sie noch etwas?", "Nous fermons à vingt heures, mais l'exposition ferme une demi-heure plus tôt. Vous avez besoin d'autre chose ?"),
    "Un placer. Que disfruten mucho de la visita. ¡Que tenga una buena tarde!": g("Graag gedaan. Veel plezier bij het bezoek. Prettige middag!", "My pleasure. Enjoy your visit. Have a good afternoon!", "Gern geschehen. Viel Spaß beim Besuch. Schönen Nachmittag!", "Avec plaisir. Profitez bien de la visite. Bon après-midi !"),
    "¡Hola! Vienes por la habitación, ¿verdad? Pasa, pasa.": g("Hoi! Je komt voor de kamer, toch? Kom binnen, kom binnen.", "Hi! You've come about the room, right? Come in, come in.", "Hallo! Du kommst wegen des Zimmers, oder? Komm rein, komm rein.", "Salut ! Tu viens pour la chambre, c'est ça ? Entre, entre."),
    "Claro, es esta de aquí. Tiene mucha luz.": g("Natuurlijk, het is deze hier. Er is veel licht.", "Of course, it's this one here. It gets lots of light.", "Klar, es ist dieses hier. Es ist sehr hell.", "Bien sûr, c'est celle-ci. Elle a beaucoup de lumière."),
    "Vale... bueno, si te interesa, me escribes. ¡Que te vaya bien!": g("Oké... nou, als je interesse hebt, stuur je me een bericht. Het ga je goed!", "OK... well, if you're interested, send me a message. Take care!", "Okay... na ja, wenn du Interesse hast, schreib mir. Alles Gute!", "D'accord... bon, si ça t'intéresse, écris-moi. Bonne continuation !"),
    "Son cuatrocientos euros al mes, con agua y luz incluidas.": g("Het is vierhonderd euro per maand, inclusief water en stroom.", "It's four hundred euros a month, water and electricity included.", "Es kostet vierhundert Euro im Monat, Wasser und Strom inklusive.", "C'est quatre cents euros par mois, eau et électricité comprises."),
    "Sí, el wifi también está incluido.": g("Ja, de wifi is ook inbegrepen.", "Yes, the wifi is included too.", "Ja, das WLAN ist auch inklusive.", "Oui, le wifi est compris aussi."),
    "Bueno, es el precio. Piénsalo y me dices. ¡Que te vaya bien!": g("Nou, dat is de prijs. Denk erover na en laat het me weten. Het ga je goed!", "Well, that's the price. Think about it and let me know. Take care!", "Na ja, das ist der Preis. Überleg es dir und sag mir Bescheid. Alles Gute!", "Bon, c'est le prix. Réfléchis et dis-moi. Bonne continuation !"),
    "¿Cuándo te gustaría entrar a vivir?": g("Wanneer zou je erin willen trekken?", "When would you like to move in?", "Wann möchtest du einziehen?", "Quand est-ce que tu aimerais emménager ?"),
    "¡Perfecto! El uno de marzo te espero con las llaves. ¡Hasta pronto!": g("Prima! Op één maart sta ik klaar met de sleutels. Tot gauw!", "Perfect! On the first of March I'll be waiting with the keys. See you soon!", "Perfekt! Am ersten März warte ich mit den Schlüsseln auf dich. Bis bald!", "Parfait ! Le premier mars, je t'attends avec les clés. À bientôt !"),
    "Vale, ya me dirás. ¡Que te vaya bien!": g("Oké, laat het me maar weten. Het ga je goed!", "OK, let me know. Take care!", "Okay, sag mir dann Bescheid. Alles Gute!", "D'accord, tu me diras. Bonne continuation !"),
    "¡Hola! Tú me escribiste por la habitación, ¿no? Pasa. Yo soy Martina.": g("Hoi! Jij hebt me geschreven over de kamer, toch? Kom binnen. Ik ben Martina.", "Hi! You wrote to me about the room, didn't you? Come in. I'm Martina.", "Hallo! Du hast mir wegen des Zimmers geschrieben, oder? Komm rein. Ich bin Martina.", "Salut ! C'est toi qui m'as écrit pour la chambre, non ? Entre. Moi, c'est Martina."),
    "Igualmente. Ven, te enseño el piso.": g("Insgelijks. Kom, ik laat je het appartement zien.", "Likewise. Come, I'll show you the flat.", "Gleichfalls. Komm, ich zeige dir die Wohnung.", "De même. Viens, je te fais visiter l'appartement."),
    "Vivo aquí con mi gata, Luna. ¿Te gustan los animales?": g("Ik woon hier met mijn kat, Luna. Hou je van dieren?", "I live here with my cat, Luna. Do you like animals?", "Ich wohne hier mit meiner Katze Luna. Magst du Tiere?", "J'habite ici avec ma chatte, Luna. Tu aimes les animaux ?"),
    "¡Qué bien! Luna es muy tranquila, ya verás.": g("Wat fijn! Luna is heel rustig, je zult het zien.", "Great! Luna is very calm, you'll see.", "Wie schön! Luna ist sehr ruhig, du wirst sehen.", "Super ! Luna est très calme, tu verras."),
    "Ah, vale... Bueno, piénsalo y me dices. ¡Que te vaya bien!": g("O, oké... Nou, denk erover na en laat het me weten. Het ga je goed!", "Oh, OK... Well, think about it and let me know. Take care!", "Ach so... Na ja, überleg es dir und sag mir Bescheid. Alles Gute!", "Ah, d'accord... Bon, réfléchis et dis-moi. Bonne continuation !"),
    "¿Y a qué te dedicas? Yo soy enfermera y a veces trabajo de noche.": g("En wat voor werk doe je? Ik ben verpleegkundige en werk soms 's nachts.", "And what do you do for work? I'm a nurse and sometimes I work nights.", "Und was machst du beruflich? Ich bin Krankenschwester und arbeite manchmal nachts.", "Et tu fais quoi dans la vie ? Moi, je suis infirmière et parfois je travaille de nuit."),
    "¡Perfecto, entonces nos vamos a entender muy bien!": g("Perfect, dan gaan we het heel goed met elkaar vinden!", "Perfect, then we'll get along really well!", "Perfekt, dann werden wir uns sehr gut verstehen!", "Parfait, alors on va très bien s'entendre !"),
    "Ah, vale. Bueno, piénsalo y me escribes. ¡Que te vaya bien!": g("O, oké. Nou, denk erover na en stuur me een bericht. Het ga je goed!", "Oh, OK. Well, think about it and message me. Take care!", "Ach so. Na ja, überleg es dir und schreib mir. Alles Gute!", "Ah, d'accord. Bon, réfléchis et écris-moi. Bonne continuation !"),
    "Son cuatrocientos euros al mes, todo incluido. ¿Qué te parece?": g("Het is vierhonderd euro per maand, alles inbegrepen. Wat vind je ervan?", "It's four hundred euros a month, everything included. What do you think?", "Es kostet vierhundert Euro im Monat, alles inklusive. Was meinst du?", "C'est quatre cents euros par mois, tout compris. Qu'est-ce que tu en penses ?"),
    "¡Claro! Te espero el uno de marzo con las llaves. Hasta pronto, ¡cuídate!": g("Natuurlijk! Op één maart sta ik klaar met de sleutels. Tot gauw, pas goed op jezelf!", "Of course! I'll be waiting with the keys on the first of March. See you soon, take care!", "Klar! Am ersten März warte ich mit den Schlüsseln. Bis bald, pass auf dich auf!", "Bien sûr ! Je t'attends le premier mars avec les clés. À bientôt, prends soin de toi !"),
    "Claro, sin prisa. Ya me dirás. ¡Que te vaya bien!": g("Natuurlijk, geen haast. Laat het me maar weten. Het ga je goed!", "Of course, no rush. Let me know. Take care!", "Klar, keine Eile. Sag mir dann Bescheid. Alles Gute!", "Bien sûr, rien ne presse. Tu me diras. Bonne continuation !"),
    "¡Hola! El sábado hago una cena en casa. ¿Vienes?": g("Hoi! Zaterdag geef ik een etentje bij mij thuis. Kom je?", "Hi! On Saturday I'm having a dinner party at my place. Are you coming?", "Hallo! Am Samstag mache ich ein Abendessen bei mir. Kommst du?", "Salut ! Samedi, je fais un dîner chez moi. Tu viens ?"),
    "¡Genial! A las nueve.": g("Super! Om negen uur.", "Great! At nine.", "Super! Um neun.", "Génial ! À vingt et une heures."),
    "Vale, ya me dirás. ¡Nos vemos!": g("Oké, laat het me maar weten. Tot ziens!", "OK, let me know. See you!", "Okay, sag mir Bescheid. Bis dann!", "D'accord, tu me diras. À plus !"),
    "¿Puedes traer algo? Una bebida o un postre.": g("Kun je iets meenemen? Iets te drinken of een toetje.", "Can you bring something? A drink or a dessert.", "Kannst du etwas mitbringen? Ein Getränk oder einen Nachtisch.", "Tu peux apporter quelque chose ? Une boisson ou un dessert."),
    "¡Me encanta el chocolate!": g("Ik ben dol op chocolade!", "I love chocolate!", "Ich liebe Schokolade!", "J'adore le chocolat !"),
    "Bueno, ya veremos. ¡Nos vemos!": g("Nou, we zien wel. Tot ziens!", "Well, we'll see. See you!", "Na ja, mal sehen. Bis dann!", "Bon, on verra. À plus !"),
    "Vivo en la calle Luna, número doce, tercer piso.": g("Ik woon in de calle Luna, nummer twaalf, derde verdieping.", "I live at calle Luna, number twelve, third floor.", "Ich wohne in der Calle Luna, Nummer zwölf, dritter Stock.", "J'habite calle Luna, numéro douze, au troisième étage."),
    "¡A ti! Hasta el sábado. ¡Cuídate!": g("Jij bedankt! Tot zaterdag. Pas goed op jezelf!", "Thank you! See you on Saturday. Take care!", "Ich danke dir! Bis Samstag. Pass auf dich auf!", "Merci à toi ! À samedi. Prends soin de toi !"),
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
    "¡Qué detalle! Unas flores le van a encantar. Hasta el sábado, ¡cuídate!": g("Wat attent! Bloemen vindt ze vast geweldig. Tot zaterdag, pas goed op jezelf!", "How thoughtful! She'll love some flowers. See you on Saturday, take care!", "Wie aufmerksam! Über Blumen freut sie sich bestimmt. Bis Samstag, pass auf dich auf!", "Quelle délicate attention ! Des fleurs, elle va adorer. À samedi, prends soin de toi !"),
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
    "Mi abuela nació en este pueblo, pero se fue a Argentina de joven. Yo vengo a conocer sus calles.": g("Mijn oma is in dit dorp geboren, maar ging jong naar Argentinië. Ik ben hier om de straten te zien waar zij opgroeide.", "My grandmother was born in this village, but went to Argentina when she was young. I've come to see the streets where she grew up.", "Meine Oma ist in diesem Dorf geboren, aber als junge Frau nach Argentinien gegangen. Ich bin hier, um die Straßen zu sehen, in denen sie aufgewachsen ist.", "Ma grand-mère est née dans ce village, mais elle est partie en Argentine quand elle était jeune. Je viens découvrir les rues de son enfance."),
    "¡Sí, esta mañana! Todavía está la puerta azul de la que me hablaba.": g("Ja, vanochtend! De blauwe deur waar ze me over vertelde is er nog steeds.", "Yes, this morning! The blue door she used to tell me about is still there.", "Ja, heute Morgen! Die blaue Tür, von der sie mir erzählt hat, ist immer noch da.", "Oui, ce matin ! La porte bleue dont elle me parlait est toujours là."),
    "Sí... Bueno, ¡que disfrutes del viaje!": g("Ja... Nou, geniet van je reis!", "Yes... Well, enjoy your trip!", "Ja... Na ja, genieß die Reise!", "Oui... Bon, profite bien du voyage !"),
    "Me emocioné mucho. ¿Y tú viajas con alguien?": g("Ik was erg ontroerd. En reis jij met iemand?", "I was very moved. And are you travelling with someone?", "Ich war sehr gerührt. Und reist du mit jemandem?", "J'étais très ému. Et toi, tu voyages avec quelqu'un ?"),
    "¡Qué bien! Viajar con amigos es lo mejor.": g("Wat leuk! Reizen met vrienden is het allerleukste.", "How nice! Travelling with friends is the best.", "Wie schön! Mit Freunden zu reisen ist das Beste.", "Super ! Voyager avec des amis, c'est ce qu'il y a de mieux."),
    "Oye, esta noche hay música en la plaza. Si quieren, nos vemos allí.": g("Zeg, vanavond is er muziek op het plein. Als jullie willen, zien we elkaar daar.", "Hey, there's music in the square tonight. If you'd like, we can meet there.", "Du, heute Abend gibt es Musik auf dem Platz. Wenn ihr wollt, sehen wir uns dort.", "Dis, ce soir il y a de la musique sur la place. Si vous voulez, on se retrouve là-bas."),
    "A las nueve. ¡Nos vemos allí! Cuídate.": g("Om negen uur. Zie je daar! Pas goed op jezelf.", "At nine. See you there! Take care.", "Um neun. Wir sehen uns dort! Pass auf dich auf.", "À vingt et une heures. On se voit là-bas ! Prends soin de toi."),
    "Vale, sin problema. ¡Que disfrutes del viaje!": g("Oké, geen probleem. Geniet van je reis!", "OK, no problem. Enjoy your trip!", "Okay, kein Problem. Genieß die Reise!", "D'accord, pas de souci. Profite bien du voyage !"),
    "¡Buenos días! Qué calor hace hoy, ¿eh?": g("Goedemorgen! Wat is het warm vandaag, hè?", "Good morning! It's so hot today, isn't it?", "Guten Morgen! Ist das heiß heute, was?", "Bonjour ! Qu'est-ce qu'il fait chaud aujourd'hui, hein ?"),
    "¡Madre mía! Habrá que ir a la playa.": g("Lieve hemel! Dan moeten we maar naar het strand.", "Goodness me! We'll have to go to the beach.", "Meine Güte! Dann muss man wohl an den Strand.", "Mon Dieu ! Il va falloir aller à la plage."),
    "Bueno... ¡que tengas un buen día!": g("Nou... fijne dag!", "Well... have a nice day!", "Na ja... schönen Tag noch!", "Bon... bonne journée !"),
    "¿Vas a trabajar o tienes el día libre?": g("Ga je werken of heb je een vrije dag?", "Are you going to work or do you have the day off?", "Gehst du arbeiten oder hast du frei?", "Tu vas travailler ou tu es en congé aujourd'hui ?"),
    "¡Qué suerte! El parque está precioso ahora.": g("Wat een geluk! Het park is nu prachtig.", "Lucky you! The park is beautiful right now.", "Was für ein Glück! Der Park ist gerade wunderschön.", "Quelle chance ! Le parc est magnifique en ce moment."),
    "Vale. Pues ¡que tengas un buen día!": g("Oké. Nou, fijne dag!", "OK. Well, have a nice day!", "Okay. Na dann, schönen Tag noch!", "D'accord. Eh bien, bonne journée !"),
    "Bueno, este es mi piso. ¡Que tengas un buen día!": g("Nou, dit is mijn verdieping. Fijne dag!", "Well, this is my floor. Have a nice day!", "So, das ist mein Stockwerk. Schönen Tag noch!", "Bon, c'est mon étage. Bonne journée !"),
    "¡Hasta luego! Nos vemos.": g("Tot straks! We zien elkaar.", "See you later! See you around.", "Bis später! Wir sehen uns.", "À plus tard ! On se voit."),
    "Adiós, que te vaya bien.": g("Dag, het ga je goed.", "Bye, all the best.", "Tschüss, alles Gute.", "Au revoir, bonne continuation."),
    "¡Buenos días! ¿Qué tal? Hace días que no te veo.": g("Goedemorgen! Hoe is het? Ik heb je in dagen niet gezien.", "Good morning! How are things? I haven't seen you for days.", "Guten Morgen! Wie geht's? Ich habe dich seit Tagen nicht gesehen.", "Bonjour ! Ça va ? Ça fait des jours que je ne te croise pas."),
    "¡Ah, por eso! Ya decía yo.": g("O, daarom! Dat dacht ik al.", "Oh, that's why! I thought so.", "Ach, deshalb! Hab ich mir schon gedacht.", "Ah, c'est pour ça ! Je me disais bien."),
    "Me alegro. Bueno, ¡que tengas un buen día!": g("Fijn. Nou, fijne dag!", "Glad to hear it. Well, have a nice day!", "Das freut mich. Na ja, schönen Tag noch!", "Tant mieux. Bon, bonne journée !"),
    "¿Y cómo están tus padres? ¿Todo bien por allí?": g("En hoe gaat het met je ouders? Alles goed daar?", "And how are your parents? Everything all right there?", "Und wie geht es deinen Eltern? Alles gut dort?", "Et comment vont tes parents ? Tout va bien là-bas ?"),
    "¡Qué bien! A disfrutar de la vida.": g("Wat fijn! Lekker genieten van het leven.", "How lovely! Time to enjoy life.", "Wie schön! Jetzt das Leben genießen.", "Super ! Place à la belle vie."),
    "Oye, mientras no estabas regué tus plantas del balcón. Espero que no te importe.": g("Zeg, terwijl je weg was heb ik je planten op het balkon water gegeven. Ik hoop dat je dat niet erg vindt.", "Hey, while you were away I watered your balcony plants. I hope you don't mind.", "Du, während du weg warst, habe ich deine Balkonpflanzen gegossen. Ich hoffe, das ist okay.", "Dis, pendant ton absence, j'ai arrosé tes plantes du balcon. J'espère que ça ne te dérange pas."),
    "¡No es nada! Para eso están los vecinos.": g("Het is niets! Daar zijn buren voor.", "It's nothing! That's what neighbours are for.", "Das ist doch nichts! Dafür sind Nachbarn da.", "Ce n'est rien ! C'est à ça que servent les voisins."),
    "Por cierto, el domingo hago churros. Si quieres, pásate a merendar.": g("Trouwens, zondag bak ik churros. Als je zin hebt, kom je langs voor een hapje.", "By the way, on Sunday I'm making churros. If you like, come round for an afternoon snack.", "Übrigens, am Sonntag mache ich Churros. Wenn du willst, komm zum Kaffee vorbei.", "Au fait, dimanche je fais des churros. Si tu veux, passe pour le goûter."),
    "¡Perfecto! Hasta el domingo. ¡Cuídate!": g("Perfect! Tot zondag. Pas goed op jezelf!", "Perfect! See you on Sunday. Take care!", "Perfekt! Bis Sonntag. Pass auf dich auf!", "Parfait ! À dimanche. Prends soin de toi !"),
    "Vale, ya me dirás. ¡Que tengas un buen día!": g("Oké, laat het me maar weten. Fijne dag!", "OK, let me know. Have a nice day!", "Okay, sag mir Bescheid. Schönen Tag noch!", "D'accord, tu me diras. Bonne journée !"),
    "Buenos días. Siéntese, por favor. Gracias por venir.": g("Goedemorgen. Gaat u zitten. Bedankt voor uw komst.", "Good morning. Please sit down. Thank you for coming.", "Guten Morgen. Setzen Sie sich, bitte. Danke, dass Sie gekommen sind.", "Bonjour. Asseyez-vous, je vous en prie. Merci d'être là."),
    "Es un placer.": g("Graag gedaan.", "It's a pleasure.", "Sehr gern.", "C'est un plaisir."),
    "Hola... Bueno, hoy le haré pocas preguntas. Gracias por venir, que tenga un buen día.": g("Hallo... Nou, vandaag stel ik u maar een paar vragen. Bedankt voor uw komst, fijne dag.", "Hello... Well, I'll only ask you a few questions today. Thank you for coming, have a nice day.", "Hallo... Na ja, heute stelle ich Ihnen nur wenige Fragen. Danke, dass Sie gekommen sind, schönen Tag noch.", "Bonjour... Bon, je vous poserai peu de questions aujourd'hui. Merci d'être là, bonne journée."),
    "Hábleme un poco de usted. ¿Qué experiencia tiene?": g("Vertelt u eens iets over uzelf. Welke ervaring hebt u?", "Tell me a little about yourself. What experience do you have?", "Erzählen Sie mir etwas über sich. Welche Erfahrung haben Sie?", "Parlez-moi un peu de vous. Quelle expérience avez-vous ?"),
    "Muy interesante. Eso nos viene muy bien.": g("Heel interessant. Daar hebben we veel aan.", "Very interesting. That's very useful to us.", "Sehr interessant. Das kommt uns sehr gelegen.", "Très intéressant. Ça nous est très utile."),
    "Entiendo. Bueno, gracias por venir. Le llamaremos. Que tenga un buen día.": g("Ik begrijp het. Nou, bedankt voor uw komst. We bellen u. Fijne dag.", "I understand. Well, thank you for coming. We'll call you. Have a nice day.", "Ich verstehe. Na ja, danke, dass Sie gekommen sind. Wir rufen Sie an. Schönen Tag noch.", "Je comprends. Bon, merci d'être là. Nous vous appellerons. Bonne journée."),
    "¿Por qué quiere trabajar con nosotros?": g("Waarom wilt u bij ons werken?", "Why do you want to work with us?", "Warum möchten Sie bei uns arbeiten?", "Pourquoi voulez-vous travailler avec nous ?"),
    "Muy bien. Le llamaremos esta semana. Gracias por venir y que tenga un buen día.": g("Heel goed. We bellen u deze week. Bedankt voor uw komst en een fijne dag.", "Very good. We'll call you this week. Thank you for coming and have a nice day.", "Sehr gut. Wir rufen Sie diese Woche an. Danke, dass Sie gekommen sind, und einen schönen Tag.", "Très bien. Nous vous appellerons cette semaine. Merci d'être là et bonne journée."),
    "Entiendo... Bueno, gracias por venir. Que tenga un buen día.": g("Ik begrijp het... Nou, bedankt voor uw komst. Fijne dag.", "I understand... Well, thank you for coming. Have a nice day.", "Ich verstehe... Na ja, danke, dass Sie gekommen sind. Schönen Tag noch.", "Je comprends... Bon, merci d'être là. Bonne journée."),
    "Buenos días. Siéntese, por favor. ¿Ha encontrado la oficina sin problemas?": g("Goedemorgen. Gaat u zitten. Hebt u het kantoor zonder problemen kunnen vinden?", "Good morning. Please sit down. Did you manage to find the office without any trouble?", "Guten Morgen. Setzen Sie sich, bitte. Haben Sie gut hergefunden?", "Bonjour. Asseyez-vous, je vous en prie. Vous avez trouvé le bureau sans problème ?"),
    "Me alegro. Es un placer conocerle.": g("Fijn. Leuk u te ontmoeten.", "Good. It's a pleasure to meet you.", "Schön. Es freut mich, Sie kennenzulernen.", "Tant mieux. Ravi de vous rencontrer."),
    "Bien... Bueno, hoy le haré pocas preguntas. Gracias por venir, que tenga un buen día.": g("Goed... Nou, vandaag stel ik u maar een paar vragen. Bedankt voor uw komst, fijne dag.", "Right... Well, I'll only ask you a few questions today. Thank you for coming, have a nice day.", "Gut... Na ja, heute stelle ich Ihnen nur wenige Fragen. Danke, dass Sie gekommen sind, schönen Tag noch.", "Bien... Bon, je vous poserai peu de questions aujourd'hui. Merci d'être là, bonne journée."),
    "He leído en su currículum que vivió en los Países Bajos y ahora en España. ¿Qué le trajo aquí?": g("Ik heb in uw cv gelezen dat u in Nederland hebt gewoond en nu in Spanje. Wat bracht u hierheen?", "I read in your CV that you lived in the Netherlands and now in Spain. What brought you here?", "Ich habe in Ihrem Lebenslauf gelesen, dass Sie in den Niederlanden gelebt haben und jetzt in Spanien. Was hat Sie hierhergeführt?", "J'ai lu dans votre CV que vous avez vécu aux Pays-Bas et maintenant en Espagne. Qu'est-ce qui vous a fait venir ici ?"),
    "Le entiendo perfectamente. Yo también me mudé aquí por amor a esta ciudad.": g("Dat begrijp ik helemaal. Ik ben zelf ook hierheen verhuisd uit liefde voor deze stad.", "I understand completely. I also moved here out of love for this city.", "Das verstehe ich vollkommen. Ich bin auch aus Liebe zu dieser Stadt hierhergezogen.", "Je vous comprends parfaitement. Moi aussi, je suis venu ici par amour pour cette ville."),
    "Cuénteme una situación difícil en el trabajo y cómo la resolvió.": g("Vertel me over een moeilijke situatie op het werk en hoe u die hebt opgelost.", "Tell me about a difficult situation at work and how you solved it.", "Erzählen Sie mir von einer schwierigen Situation bei der Arbeit und wie Sie sie gelöst haben.", "Racontez-moi une situation difficile au travail et comment vous l'avez résolue."),
    "Muy bien. Escuchar es lo más importante en este trabajo.": g("Heel goed. Luisteren is het belangrijkste in dit werk.", "Very good. Listening is the most important thing in this job.", "Sehr gut. Zuhören ist das Wichtigste in diesem Job.", "Très bien. Écouter, c'est le plus important dans ce métier."),
    "¿Tiene alguna pregunta para nosotros?": g("Hebt u nog vragen voor ons?", "Do you have any questions for us?", "Haben Sie noch Fragen an uns?", "Avez-vous des questions à nous poser ?"),
    "Buena pregunta. Se lo explico ahora mismo... Le llamaremos el viernes. Gracias por venir y que tenga un buen día.": g("Goede vraag. Ik leg het u meteen uit... We bellen u vrijdag. Bedankt voor uw komst en een fijne dag.", "Good question. I'll explain right away... We'll call you on Friday. Thank you for coming and have a nice day.", "Gute Frage. Ich erkläre es Ihnen gleich... Wir rufen Sie am Freitag an. Danke, dass Sie gekommen sind, und einen schönen Tag.", "Bonne question. Je vous explique tout de suite... Nous vous appellerons vendredi. Merci d'être là et bonne journée."),
    "De acuerdo. Gracias por venir. Que tenga un buen día.": g("Goed. Bedankt voor uw komst. Fijne dag.", "All right. Thank you for coming. Have a nice day.", "In Ordnung. Danke, dass Sie gekommen sind. Schönen Tag noch.", "D'accord. Merci d'être là. Bonne journée."),
    "¿Perdona? ¿Qué quieres decir?": g("Pardon? Wat bedoel je?", "Sorry? What do you mean?", "Wie bitte? Was meinst du?", "Pardon ? Qu'est-ce que tu veux dire ?"),
    "¿Estás bien? ¿Todo bien contigo?": g("Gaat het goed met je? Alles in orde?", "Are you OK? Is everything all right?", "Geht es dir gut? Alles in Ordnung?", "Ça va ? Tout va bien ?"),
    "Bueno, cuídate mucho. Hasta luego.": g("Nou, pas goed op jezelf. Tot ziens.", "Well, take good care. See you.", "Na ja, pass gut auf dich auf. Bis dann.", "Bon, prends bien soin de toi. À plus tard."),
    "¿Perdone? ¿Qué quiere decir?": g("Pardon? Wat bedoelt u?", "Sorry? What do you mean?", "Wie bitte? Was meinen Sie?", "Pardon ? Que voulez-vous dire ?"),
    "¿Se encuentra bien? ¿Todo bien?": g("Gaat het goed met u? Alles in orde?", "Are you all right? Is everything OK?", "Geht es Ihnen gut? Alles in Ordnung?", "Vous allez bien ? Tout va bien ?"),
    "Bueno, cuídese mucho. Que tenga un buen día.": g("Nou, pas goed op uzelf. Fijne dag.", "Well, take good care. Have a nice day.", "Na ja, passen Sie gut auf sich auf. Schönen Tag noch.", "Bon, prenez bien soin de vous. Bonne journée."),
    // niveau 3 en 4
    "¡Hola! ¡Qué bien que viniste al mercadillo! ¿Lo encontraste fácilmente?": g("Hoi! Wat fijn dat je naar de markt bent gekomen! Kon je het makkelijk vinden?", "Hi! So glad you came to the market! Did you find it easily?", "Hallo! Schön, dass du zum Flohmarkt gekommen bist! Hast du ihn leicht gefunden?", "Salut ! Super que tu sois là, au marché ! Tu l'as trouvé facilement ?"),
    "¿Verdad? Los sábados siempre hay música.": g("Toch? Op zaterdag is er altijd muziek.", "Right? There's always music on Saturdays.", "Oder? Samstags gibt es immer Musik.", "Pas vrai ? Le samedi, il y a toujours de la musique."),
    "Ah, vale. Bueno, voy a buscar a unas amigas. ¡Que lo pases bien!": g("O, oké. Nou, ik ga een paar vriendinnen zoeken. Veel plezier!", "Oh, OK. Well, I'm going to find some friends. Have fun!", "Ach so. Na ja, ich suche mal ein paar Freundinnen. Viel Spaß!", "Ah, d'accord. Bon, je vais retrouver des amies. Amuse-toi bien !"),
    "¿Y qué tal tu semana? La última vez me dijiste que empezabas un curso de español.": g("En hoe was je week? Vorige keer zei je dat je aan een cursus Spaans begon.", "And how was your week? Last time you told me you were starting a Spanish course.", "Und wie war deine Woche? Letztes Mal hast du gesagt, dass du einen Spanischkurs anfängst.", "Et ta semaine ? La dernière fois, tu m'as dit que tu commençais un cours d'espagnol."),
    "¡Se nota! Hablas mucho mejor que hace un mes.": g("Dat merk je! Je spreekt veel beter dan een maand geleden.", "You can tell! You speak much better than a month ago.", "Das merkt man! Du sprichst viel besser als vor einem Monat.", "Ça se voit ! Tu parles beaucoup mieux qu'il y a un mois."),
    "Me alegro. Bueno, sigo mirando los puestos. ¡Hasta luego!": g("Fijn. Nou, ik kijk verder bij de kraampjes. Tot ziens!", "Glad to hear it. Well, I'll keep looking at the stalls. See you!", "Freut mich. Na ja, ich schaue mir weiter die Stände an. Bis dann!", "Tant mieux. Bon, je continue à regarder les stands. À plus !"),
    "Mira, este puesto es de mi tía. Vende libros antiguos. ¿Te gusta leer en español?": g("Kijk, dit kraampje is van mijn tante. Ze verkoopt oude boeken. Lees je graag in het Spaans?", "Look, this stall is my aunt's. She sells old books. Do you like reading in Spanish?", "Schau, dieser Stand gehört meiner Tante. Sie verkauft alte Bücher. Liest du gern auf Spanisch?", "Regarde, ce stand est à ma tante. Elle vend des livres anciens. Tu aimes lire en espagnol ?"),
    "¡Claro! Este de cuentos cortos es perfecto para empezar.": g("Natuurlijk! Dit boek met korte verhalen is perfect om mee te beginnen.", "Of course! This book of short stories is perfect to start with.", "Klar! Dieses Buch mit Kurzgeschichten ist perfekt für den Anfang.", "Bien sûr ! Ce recueil de nouvelles est parfait pour commencer."),
    "Ah, vale. Bueno, no pasa nada. ¡Que tengas un buen día!": g("O, oké. Nou, geeft niets. Fijne dag!", "Oh, OK. Well, never mind. Have a nice day!", "Ach so. Na ja, macht nichts. Schönen Tag noch!", "Ah, d'accord. Bon, pas grave. Bonne journée !"),
    "Te lo regalo, pero con una condición: me cuentas qué te pareció.": g("Ik geef het je cadeau, maar op één voorwaarde: je vertelt me wat je ervan vond.", "It's a gift, but on one condition: you tell me what you thought of it.", "Ich schenke es dir, aber unter einer Bedingung: Du erzählst mir, wie du es fandest.", "Je te l'offre, mais à une condition : tu me racontes ce que tu en as pensé."),
    "¡Me encanta la idea! Te escribo. ¡Hasta pronto!": g("Goed idee! Ik stuur je een bericht. Tot gauw!", "I love that idea! I'll message you. See you soon!", "Tolle Idee! Ich schreibe dir. Bis bald!", "J'adore l'idée ! Je t'écris. À bientôt !"),
    "Bueno... ya me dirás. ¡Que tengas un buen día!": g("Nou... laat het me maar weten. Fijne dag!", "Well... let me know. Have a nice day!", "Na ja... sag mir Bescheid. Schönen Tag noch!", "Bon... tu me diras. Bonne journée !"),
    "¡Por fin nuestro café! Cuéntame, ¿qué te pareció el libro?": g("Eindelijk onze koffie! Vertel, wat vond je van het boek?", "Finally our coffee! Tell me, what did you think of the book?", "Endlich unser Kaffee! Erzähl, wie fandest du das Buch?", "Enfin notre café ! Raconte, qu'est-ce que tu as pensé du livre ?"),
    "¡Qué orgullosa estoy de ti! Mi tía se va a poner muy contenta.": g("Wat ben ik trots op je! Mijn tante zal heel blij zijn.", "I'm so proud of you! My aunt will be very happy.", "Ich bin so stolz auf dich! Meine Tante wird sich sehr freuen.", "Je suis tellement fière de toi ! Ma tante va être très contente."),
    "Ah, me alegro. Bueno, tengo que irme pronto. ¡Cuídate!": g("O, fijn. Nou, ik moet zo gaan. Pas goed op jezelf!", "Oh, I'm glad. Well, I have to go soon. Take care!", "Ach, schön. Na ja, ich muss bald los. Pass auf dich auf!", "Ah, tant mieux. Bon, je dois bientôt y aller. Prends soin de toi !"),
    "¿Sabes? A veces echo mucho de menos Colombia. ¿Tú también extrañas tu país?": g("Weet je? Soms mis ik Colombia heel erg. Mis jij je land ook?", "You know? Sometimes I really miss Colombia. Do you miss your country too?", "Weißt du? Manchmal vermisse ich Kolumbien sehr. Vermisst du dein Land auch?", "Tu sais ? Parfois, la Colombie me manque beaucoup. Ton pays te manque aussi ?"),
    "Te entiendo perfectamente. Para mí, los amigos de aquí son como una segunda familia.": g("Ik begrijp je helemaal. Voor mij zijn de vrienden hier een soort tweede familie.", "I understand you completely. For me, the friends here are like a second family.", "Ich verstehe dich total. Für mich sind die Freunde hier wie eine zweite Familie.", "Je te comprends parfaitement. Pour moi, les amis d'ici sont comme une deuxième famille."),
    "Ya... Bueno, se me hace tarde. ¡Que tengas un buen día!": g("Ja... Nou, ik moet er zo vandoor. Fijne dag!", "Yeah... Well, it's getting late. Have a nice day!", "Ja... Na ja, es wird spät. Schönen Tag noch!", "Oui... Bon, il se fait tard. Bonne journée !"),
    "¿Y cómo te sientes con el idioma? Al principio yo también lo pasé mal con el acento de Madrid.": g("En hoe gaat het met de taal? In het begin had ik het ook moeilijk met het accent van Madrid.", "And how are you getting on with the language? At first I also struggled with the Madrid accent.", "Und wie kommst du mit der Sprache klar? Am Anfang hatte ich auch Mühe mit dem Madrider Akzent.", "Et comment tu te sens avec la langue ? Au début, moi aussi, j'ai eu du mal avec l'accent de Madrid."),
    "Eso es lo importante. Si quieres, podemos practicar una vez por semana.": g("Dat is het belangrijkste. Als je wilt, kunnen we samen één keer per week oefenen.", "That's what matters. If you like, we can practise together once a week.", "Das ist das Wichtigste. Wenn du willst, können wir einmal pro Woche zusammen üben.", "C'est ça l'important. Si tu veux, on peut s'entraîner ensemble une fois par semaine."),
    "Ya, es normal. Bueno, tengo que irme. ¡Ánimo y cuídate!": g("Ja, dat is normaal. Nou, ik moet gaan. Zet hem op en pas goed op jezelf!", "Yes, that's normal. Well, I have to go. Keep it up and take care!", "Ja, das ist normal. Na ja, ich muss los. Nur Mut und pass auf dich auf!", "Oui, c'est normal. Bon, je dois y aller. Courage et prends soin de toi !"),
    "Oye, el mes que viene es el cumpleaños de mi madre y viene a Madrid. Me gustaría que la conocieras.": g("Zeg, volgende maand is mijn moeder jarig en ze komt naar Madrid. Ik zou het leuk vinden als je haar leert kennen.", "Hey, next month is my mother's birthday and she's coming to Madrid. I'd love for you to meet her.", "Du, nächsten Monat hat meine Mutter Geburtstag und kommt nach Madrid. Ich würde mich freuen, wenn du sie kennenlernst.", "Dis, le mois prochain, c'est l'anniversaire de ma mère et elle vient à Madrid. J'aimerais que tu la rencontres."),
    "No hace falta nada, de verdad. Pero si traes flores, la conquistas.": g("Dat hoeft echt niet. Maar als je bloemen meeneemt, heb je haar hart gewonnen.", "There's really no need. But if you bring flowers, you'll win her over.", "Das ist wirklich nicht nötig. Aber wenn du Blumen mitbringst, hast du sie erobert.", "Pas besoin, vraiment. Mais si tu apportes des fleurs, tu la conquiers."),
    "Gracias por estar aquí. Cuando llegué a Madrid no conocía a nadie, y ahora te tengo a ti.": g("Bedankt dat je er bent. Toen ik in Madrid aankwam kende ik niemand, en nu heb ik jou.", "Thank you for being here. When I arrived in Madrid I didn't know anyone, and now I have you.", "Danke, dass du da bist. Als ich nach Madrid kam, kannte ich niemanden, und jetzt habe ich dich.", "Merci d'être là. Quand je suis arrivée à Madrid, je ne connaissais personne, et maintenant je t'ai, toi."),
    "¡Ay, qué bonito! Bueno, nos vemos en el cumpleaños. ¡Cuídate mucho!": g("Ah, wat lief! Nou, we zien elkaar op de verjaardag. Pas heel goed op jezelf!", "Aw, how lovely! Well, see you at the birthday. Take good care!", "Ach, wie schön! Na dann, wir sehen uns beim Geburtstag. Pass gut auf dich auf!", "Oh, c'est trop mignon ! Bon, on se voit à l'anniversaire. Prends bien soin de toi !"),
    "Bueno... ¡Que tengas un buen día!": g("Nou... Fijne dag!", "Well... Have a nice day!", "Na ja... Schönen Tag noch!", "Bon... Bonne journée !"),
    "¡Anda, otra vez por aquí! ¿Lo de siempre, café con leche?": g("Hé, ben je er weer! Het gewone, koffie verkeerd?", "Hey, you're back! The usual, a latte?", "Na, mal wieder da! Wie immer, Milchkaffee?", "Tiens, te revoilà ! Comme d'habitude, un café au lait ?"),
    "¡Por fin! Llevas semanas diciéndolo.": g("Eindelijk! Dat zeg je al weken.", "Finally! You've been saying that for weeks.", "Endlich! Das sagst du schon seit Wochen.", "Enfin ! Ça fait des semaines que tu le dis."),
    "Vale, ahorita te lo traigo. ¡Que disfrutes!": g("Oké, ik breng het zo. Geniet ervan!", "OK, I'll bring it right away. Enjoy!", "Okay, ich bringe ihn gleich. Lass es dir schmecken!", "D'accord, je te l'apporte tout de suite. Profite bien !"),
    "Oye, ¿qué tal te fue la entrevista de trabajo? Te preocupaba mucho la semana pasada.": g("Zeg, hoe ging je sollicitatiegesprek? Je maakte je er vorige week veel zorgen over.", "Hey, how did your job interview go? You were really worried about it last week.", "Sag mal, wie lief dein Vorstellungsgespräch? Du hast dir letzte Woche viele Sorgen gemacht.", "Dis, ça s'est passé comment, ton entretien ? Ça t'inquiétait beaucoup la semaine dernière."),
    "¡Qué bueno! Seguro que te llaman.": g("Wat goed! Ze bellen je vast.", "Great! I'm sure they'll call you.", "Wie gut! Bestimmt rufen sie dich an.", "Super ! Ils vont t'appeler, c'est sûr."),
    "Ay, perdona, se me ha roto la máquina de tarjetas. ¿Puedes pagar en efectivo?": g("O, sorry, mijn pinapparaat is kapot. Kun je contant betalen?", "Oh, sorry, my card machine has broken. Can you pay in cash?", "Oh, Entschuldigung, mein Kartengerät ist kaputt. Kannst du bar bezahlen?", "Oh, pardon, mon terminal de carte est cassé. Tu peux payer en espèces ?"),
    "Tranquilo, no hay prisa. Me pagas la próxima vez.": g("Rustig maar, geen haast. Je betaalt de volgende keer maar.", "Don't worry, there's no rush. You can pay me next time.", "Keine Sorge, keine Eile. Du zahlst einfach nächstes Mal.", "T'inquiète, rien ne presse. Tu me paieras la prochaine fois."),
    "Vaya... Bueno, ya me pagas otro día. ¡Hasta luego!": g("Ach... Nou, betaal me maar een andere keer. Tot ziens!", "Oh dear... Well, pay me another day. See you!", "Oje... Na ja, zahl mir einfach ein andermal. Bis dann!", "Mince... Bon, tu me paieras un autre jour. À plus !"),
    "¿Seguro? Siempre pagas, confío en ti.": g("Zeker weten? Je betaalt altijd, ik vertrouw je.", "Are you sure? You always pay, I trust you.", "Sicher? Du zahlst immer, ich vertraue dir.", "C'est sûr ? Tu paies toujours, je te fais confiance."),
    "¡Perfecto! Hasta mañana, y suerte con lo del trabajo. ¡Cuídate!": g("Perfect! Tot morgen, en succes met die baan. Pas goed op jezelf!", "Perfect! See you tomorrow, and good luck with the job. Take care!", "Perfekt! Bis morgen, und viel Glück mit der Stelle. Pass auf dich auf!", "Parfait ! À demain, et bonne chance pour le boulot. Prends soin de toi !"),
    "Bueno, hasta luego.": g("Nou, tot ziens.", "Well, see you.", "Na ja, bis dann.", "Bon, à plus."),
    "¡Tengo una sorpresa! Mi abuela llegó ayer de Medellín y está en la cocina.": g("Ik heb een verrassing! Mijn oma is gisteren uit Medellín aangekomen en ze staat in de keuken.", "I have a surprise! My grandmother arrived from Medellín yesterday and she's in the kitchen.", "Ich habe eine Überraschung! Meine Oma ist gestern aus Medellín gekommen und steht in der Küche.", "J'ai une surprise ! Ma grand-mère est arrivée hier de Medellín et elle est dans la cuisine."),
    "¡Abuela, ven! Esta es la persona de la que te hablé.": g("Oma, kom! Dit is de persoon over wie ik je vertelde.", "Grandma, come here! This is the person I told you about.", "Oma, komm! Das ist die Person, von der ich dir erzählt habe.", "Mamie, viens ! C'est la personne dont je t'ai parlé."),
    "Sí... Bueno, te traigo tu café. ¡Que disfrutes!": g("Ja... Nou, ik breng je koffie. Geniet ervan!", "Yes... Well, I'll bring your coffee. Enjoy!", "Ja... Na ja, ich bringe dir deinen Kaffee. Lass es dir schmecken!", "Oui... Bon, je t'apporte ton café. Profite bien !"),
    "Dice mi abuela que hablas muy bien. Quiere saber qué te trajo a España.": g("Mijn oma zegt dat je de taal heel goed spreekt. Ze wil weten wat je naar Spanje bracht.", "My grandmother says you speak very well. She wants to know what brought you to Spain.", "Meine Oma sagt, du sprichst sehr gut. Sie möchte wissen, was dich nach Spanien gebracht hat.", "Ma grand-mère dit que tu parles très bien. Elle veut savoir ce qui t'a fait venir en Espagne."),
    "Le ha encantado tu respuesta. Dice que eso mismo le pasó a ella en Colombia.": g("Ze vond je antwoord prachtig. Ze zegt dat haar in Colombia precies hetzelfde is overkomen.", "She loved your answer. She says exactly the same thing happened to her in Colombia.", "Deine Antwort hat ihr sehr gefallen. Sie sagt, ihr ist in Kolumbien genau dasselbe passiert.", "Ta réponse lui a beaucoup plu. Elle dit que la même chose lui est arrivée en Colombie."),
    "Ah, vale. Bueno, la abuela tiene que descansar. ¡Que disfrutes!": g("O, oké. Nou, oma moet uitrusten. Geniet ervan!", "Oh, OK. Well, grandma needs to rest. Enjoy!", "Ach so. Na ja, Oma muss sich ausruhen. Lass es dir schmecken!", "Ah, d'accord. Bon, mamie doit se reposer. Profite bien !"),
    "Ella dice que de joven también dejó su pueblo para trabajar en la ciudad. ¿Fue difícil para ti al principio?": g("Ze zegt dat zij als jonge vrouw ook haar dorp verliet om in de stad te werken. Was het in het begin moeilijk voor je?", "She says that when she was young she also left her village to work in the city. Was it hard for you at first?", "Sie sagt, dass sie als junge Frau auch ihr Dorf verlassen hat, um in der Stadt zu arbeiten. War es für dich am Anfang schwer?", "Elle dit que, jeune, elle aussi a quitté son village pour travailler en ville. C'était difficile pour toi au début ?"),
    "Eso me emociona, de verdad. Para eso abrimos este café.": g("Daar word ik echt emotioneel van. Daarom hebben we dit café geopend.", "That really moves me. That's why we opened this café.", "Das berührt mich wirklich. Genau dafür haben wir dieses Café eröffnet.", "Ça me touche, vraiment. C'est pour ça qu'on a ouvert ce café."),
    "Ya... Bueno, que disfrutes del café. ¡Hasta luego!": g("Ja... Nou, geniet van je koffie. Tot ziens!", "Yeah... Well, enjoy your coffee. See you!", "Ja... Na ja, genieß deinen Kaffee. Bis dann!", "Oui... Bon, profite bien de ton café. À plus !"),
    "Mi abuela quiere enseñarte a hacer empanadas el domingo. ¿Te animas?": g("Mijn oma wil je zondag leren empanada's maken. Heb je zin?", "My grandmother wants to teach you how to make empanadas on Sunday. Are you up for it?", "Meine Oma möchte dir am Sonntag zeigen, wie man Empanadas macht. Hast du Lust?", "Ma grand-mère veut t'apprendre à faire des empanadas dimanche. Ça te dit ?"),
    "¡Ja, ja! Dice que con ella aprende cualquiera.": g("Haha! Ze zegt dat iedereen het bij haar leert.", "Ha ha! She says anyone can learn with her.", "Haha! Sie sagt, bei ihr lernt es jeder.", "Ha ha ! Elle dit qu'avec elle, tout le monde apprend."),
    "Vale, no pasa nada. ¡Que tengas un buen día!": g("Oké, geeft niets. Fijne dag!", "OK, no problem. Have a nice day!", "Okay, kein Problem. Schönen Tag noch!", "D'accord, pas de souci. Bonne journée !"),
    "Entonces el domingo a las once. Ya eres parte de la familia, ¿sabes?": g("Dan zondag om elf uur. Je hoort nu bij de familie, weet je?", "Then Sunday at eleven. You're part of the family now, you know?", "Dann Sonntag um elf. Du gehörst jetzt zur Familie, weißt du?", "Alors dimanche à onze heures. Tu fais partie de la famille maintenant, tu sais ?"),
    "¡Genial! Hasta el domingo. ¡Cuídate mucho!": g("Super! Tot zondag. Pas heel goed op jezelf!", "Great! See you on Sunday. Take good care!", "Super! Bis Sonntag. Pass gut auf dich auf!", "Génial ! À dimanche. Prends bien soin de toi !"),
    "Bueno, hasta el domingo.": g("Nou, tot zondag.", "Well, see you on Sunday.", "Na ja, bis Sonntag.", "Bon, à dimanche."),
    "¡Bienvenidos otra vez! ¿Qué tal la paella la última vez? ¿Les gustó?": g("Welkom terug! Hoe was de paella de vorige keer? Vonden jullie hem lekker?", "Welcome back! How was the paella last time? Did you like it?", "Willkommen zurück! Wie war die Paella letztes Mal? Hat sie euch geschmeckt?", "Ravi de vous revoir ! C'était comment, la paella, la dernière fois ? Vous avez aimé ?"),
    "¡Qué alegría! Les preparo una mesa para seis.": g("Wat leuk! Ik maak een tafel voor zes klaar.", "How lovely! I'll set up a table for six.", "Wie schön! Ich mache euch einen Tisch für sechs fertig.", "Quel plaisir ! Je vous prépare une table pour six."),
    "Perfecto. ¿Alguien tiene alguna alergia o algo que no pueda comer?": g("Prima. Heeft iemand een allergie of iets wat hij niet mag eten?", "Perfect. Does anyone have an allergy or something they can't eat?", "Perfekt. Hat jemand eine Allergie oder etwas, das er nicht essen darf?", "Parfait. Quelqu'un a une allergie ou quelque chose qu'il ne peut pas manger ?"),
    "Sí, el arroz y casi todos los pescados. Ahora se lo explico al cocinero.": g("Ja, de rijst en bijna alle visgerechten. Ik leg het zo aan de kok uit.", "Yes, the rice and almost all the fish dishes. I'll explain it to the cook now.", "Ja, der Reis und fast alle Fischgerichte. Ich erkläre es gleich dem Koch.", "Oui, le riz et presque tous les poissons. Je l'explique au cuisinier tout de suite."),
    "Vale, pregúntenlo con calma y me avisan. ¡Que disfruten!": g("Oké, vraag het rustig na en laat het me weten. Eet smakelijk!", "OK, ask them calmly and let me know. Enjoy!", "Okay, fragt in Ruhe nach und sagt mir Bescheid. Guten Appetit!", "D'accord, demandez tranquillement et dites-le-moi. Bon appétit !"),
    "Ay, perdonen. El cocinero dice que hoy se nos ha acabado el arroz negro.": g("O, sorry. De kok zegt dat de zwarte rijst vandaag op is.", "Oh, sorry. The cook says we've run out of black rice today.", "Oh, Entschuldigung. Der Koch sagt, der schwarze Reis ist heute aus.", "Oh, pardon. Le cuisinier dit qu'il n'y a plus de riz noir aujourd'hui."),
    "El pescado a la plancha está riquísimo hoy, y no tiene gluten.": g("De gegrilde vis is vandaag heerlijk, en er zit geen gluten in.", "The grilled fish is delicious today, and it's gluten-free.", "Der gegrillte Fisch ist heute super lecker, und er ist glutenfrei.", "Le poisson grillé est délicieux aujourd'hui, et il est sans gluten."),
    "Sí, lo siento. Bueno, miren la carta con calma. ¡Que disfruten!": g("Ja, het spijt me. Nou, kijk rustig op de kaart. Eet smakelijk!", "Yes, I'm sorry. Well, take your time with the menu. Enjoy!", "Ja, tut mir leid. Na ja, schaut in Ruhe in die Karte. Guten Appetit!", "Oui, désolée. Bon, regardez la carte tranquillement. Bon appétit !"),
    "¿Les ha gustado todo? Mi padre quiere saber qué tal el pescado.": g("Hebben jullie overal van genoten? Mijn vader wil weten hoe de vis was.", "Did you enjoy everything? My father wants to know how the fish was.", "Hat euch alles geschmeckt? Mein Vater will wissen, wie der Fisch war.", "Tout vous a plu ? Mon père veut savoir comment était le poisson."),
    "¡Se lo digo ahora mismo! Gracias a ustedes. ¡Hasta la próxima!": g("Ik zeg het hem meteen! Jullie bedankt. Tot de volgende keer!", "I'll tell him right away! Thank you. Until next time!", "Ich sage es ihm sofort! Danke euch. Bis zum nächsten Mal!", "Je le lui dis tout de suite ! Merci à vous. À la prochaine !"),
    "Vale. Ahora les traigo la cuenta. ¡Que tengan buena noche!": g("Oké. Ik breng zo de rekening. Fijne avond!", "OK. I'll bring the bill now. Have a good evening!", "Okay. Ich bringe gleich die Rechnung. Schönen Abend noch!", "D'accord. Je vous apporte l'addition. Bonne soirée !"),
    "¡Hoy es una noche especial! Mi padre cumple sesenta años y celebramos aquí con los clientes de siempre.": g("Vandaag is een speciale avond! Mijn vader wordt zestig en we vieren het hier met de vaste gasten.", "Tonight is a special night! My father turns sixty and we're celebrating here with our regular customers.", "Heute ist ein besonderer Abend! Mein Vater wird sechzig und wir feiern hier mit den Stammgästen.", "Ce soir, c'est une soirée spéciale ! Mon père a soixante ans et on fête ça ici avec les clients fidèles."),
    "¡Faltaría más! Ustedes son casi de la familia.": g("Dat spreekt vanzelf! Jullie zijn bijna familie.", "Of course! You're almost family.", "Na klar! Ihr gehört ja fast zur Familie.", "Ça va de soi ! Vous faites presque partie de la famille."),
    "Sí... Bueno, siéntense donde quieran. ¡Que disfruten!": g("Ja... Nou, gaan jullie maar zitten waar jullie willen. Eet smakelijk!", "Yes... Well, sit wherever you like. Enjoy!", "Ja... Na ja, setzt euch, wo ihr wollt. Guten Appetit!", "Oui... Bon, installez-vous où vous voulez. Bon appétit !"),
    "Mi padre abrió este restaurante hace treinta años, cuando llegó de Valencia sin nada.": g("Mijn vader opende dit restaurant dertig jaar geleden, toen hij zonder iets uit Valencia kwam.", "My father opened this restaurant thirty years ago, when he came from Valencia with nothing.", "Mein Vater hat dieses Restaurant vor dreißig Jahren eröffnet, als er ohne etwas aus Valencia kam.", "Mon père a ouvert ce restaurant il y a trente ans, quand il est arrivé de Valence sans rien."),
    "Lo está, aunque siempre dice que lo mejor no es el restaurante, sino la gente.": g("Dat is hij, al zegt hij altijd dat niet het restaurant het mooiste is, maar de mensen.", "He is, although he always says the best thing isn't the restaurant, but the people.", "Das ist er, auch wenn er immer sagt, das Beste ist nicht das Restaurant, sondern die Menschen.", "Il l'est, même s'il dit toujours que le meilleur, ce n'est pas le restaurant, mais les gens."),
    "Sí... Bueno, voy a la cocina. ¡Que disfruten!": g("Ja... Nou, ik ga naar de keuken. Eet smakelijk!", "Yes... Well, I'm going to the kitchen. Enjoy!", "Ja... Na ja, ich gehe in die Küche. Guten Appetit!", "Oui... Bon, je vais en cuisine. Bon appétit !"),
    "Y tú, ¿has pensado alguna vez en abrir tu propio negocio?": g("En jij, heb je er ooit aan gedacht om een eigen zaak te beginnen?", "And you, have you ever thought about opening your own business?", "Und du, hast du schon mal daran gedacht, ein eigenes Geschäft zu eröffnen?", "Et toi, tu as déjà pensé à ouvrir ta propre affaire ?"),
    "Él siempre dice: el miedo no se quita pensando, se quita haciendo.": g("Hij zegt altijd: angst verdwijnt niet door na te denken, maar door het te doen.", "He always says: fear doesn't go away by thinking, it goes away by doing.", "Er sagt immer: Angst vergeht nicht durch Nachdenken, sondern durch Machen.", "Il dit toujours : la peur ne part pas en réfléchissant, elle part en agissant."),
    "Ah, vale. Bueno, voy a atender otras mesas. ¡Que disfruten!": g("O, oké. Nou, ik ga naar de andere tafels. Eet smakelijk!", "Oh, OK. Well, I'll see to the other tables. Enjoy!", "Ach so. Na ja, ich kümmere mich um die anderen Tische. Guten Appetit!", "Ah, d'accord. Bon, je vais m'occuper des autres tables. Bon appétit !"),
    "Mi padre quiere decir unas palabras. ¿Te gustaría brindar con nosotros?": g("Mijn vader wil een paar woorden zeggen. Wil je met ons proosten?", "My father wants to say a few words. Would you like to toast with us?", "Mein Vater möchte ein paar Worte sagen. Möchtest du mit uns anstoßen?", "Mon père veut dire quelques mots. Tu veux trinquer avec nous ?"),
    "¡Salud! Le has emocionado, mira cómo sonríe.": g("Proost! Je hebt hem ontroerd, kijk hoe hij lacht.", "Cheers! You've moved him, look how he's smiling.", "Prost! Du hast ihn gerührt, schau, wie er lächelt.", "Santé ! Tu l'as ému, regarde comme il sourit."),
    "Bueno... ¡salud! Que disfruten de la noche.": g("Nou... proost! Geniet van de avond.", "Well... cheers! Enjoy the evening.", "Na ja... Prost! Genießt den Abend.", "Bon... santé ! Profitez bien de la soirée."),
    "Gracias por venir esta noche. Para nosotros, clientes como ustedes son lo más bonito de este trabajo.": g("Bedankt dat jullie vanavond gekomen zijn. Voor ons zijn gasten zoals jullie het mooiste van dit werk.", "Thank you for coming tonight. For us, customers like you are the best part of this job.", "Danke, dass ihr heute Abend gekommen seid. Für uns sind Gäste wie ihr das Schönste an dieser Arbeit.", "Merci d'être venus ce soir. Pour nous, des clients comme vous, c'est ce qu'il y a de plus beau dans ce métier."),
    "¡Hasta muy pronto! Que tengan buena noche y cuídense.": g("Tot heel gauw! Fijne avond en het beste!", "See you very soon! Have a good evening and take care.", "Bis ganz bald! Schönen Abend und passt auf euch auf.", "À très bientôt ! Bonne soirée et prenez soin de vous."),
    "Adiós, que tengan buena noche.": g("Dag, fijne avond.", "Bye, have a good evening.", "Tschüss, schönen Abend noch.", "Au revoir, bonne soirée."),
    "¡Hola otra vez! ¿Al aeropuerto? Te veo con prisa.": g("Hoi, daar ben je weer! Naar het vliegveld? Je lijkt haast te hebben.", "Hi again! To the airport? You look like you're in a hurry.", "Hallo, schon wieder! Zum Flughafen? Du siehst aus, als hättest du es eilig.", "Re-salut ! À l'aéroport ? On dirait que tu as peu de temps."),
    "Tranquilo, vamos a llegar. Conozco un camino más rápido.": g("Rustig maar, we halen het. Ik ken een snellere weg.", "Don't worry, we'll make it. I know a faster way.", "Keine Sorge, wir schaffen das. Ich kenne einen schnelleren Weg.", "T'inquiète, on va y arriver. Je connais un chemin plus rapide."),
    "Uf, hay un accidente en la autopista. Voy a ir por la carretera vieja, ¿te parece bien?": g("Pff, er is een ongeluk op de snelweg. Ik ga over de oude weg, is dat goed?", "Ugh, there's an accident on the motorway. I'll take the old road, is that OK?", "Puh, es gibt einen Unfall auf der Autobahn. Ich fahre über die alte Landstraße, ist das okay?", "Pff, il y a un accident sur l'autoroute. Je vais prendre l'ancienne route, ça te va ?"),
    "Gracias. Por aquí tardamos veinte minutos.": g("Dank je. Langs hier doen we er twintig minuten over.", "Thanks. This way it takes twenty minutes.", "Danke. Hier entlang brauchen wir zwanzig Minuten.", "Merci. Par ici, on met vingt minutes."),
    "Bueno, pues vamos. Ya casi llegamos. ¡Que te vaya bien!": g("Nou, we gaan. We zijn er bijna. Het ga je goed!", "Well, let's go. We're almost there. Take care!", "Na dann los. Wir sind fast da. Alles Gute!", "Bon, on y va. On y est presque. Bonne continuation !"),
    "¿Y a dónde vuelas? ¿Vacaciones o trabajo?": g("En waar vlieg je heen? Vakantie of werk?", "And where are you flying to? Holiday or work?", "Und wohin fliegst du? Urlaub oder Arbeit?", "Et tu vas où ? Vacances ou travail ?"),
    "¡Qué bonito! Te entiendo, yo también cuento los días para ver a mi madre.": g("Wat mooi! Ik begrijp je, ik tel ook de dagen af tot ik mijn moeder zie.", "How lovely! I understand, I'm also counting the days until I see my mother.", "Wie schön! Ich verstehe dich, ich zähle auch die Tage, bis ich meine Mutter sehe.", "C'est beau ! Je te comprends, moi aussi je compte les jours avant de voir ma mère."),
    "Ah, qué bien. Bueno, ya casi llegamos. ¡Que te vaya bien!": g("O, wat fijn. Nou, we zijn er bijna. Het ga je goed!", "Oh, how nice. Well, we're almost there. Take care!", "Ach, wie schön. Na ja, wir sind fast da. Alles Gute!", "Ah, c'est bien. Bon, on y est presque. Bonne continuation !"),
    "¡Llegamos! Y con quince minutos de sobra. Son treinta euros.": g("We zijn er! En met een kwartier over. Dat is dertig euro.", "We're here! And with fifteen minutes to spare. That's thirty euros.", "Wir sind da! Und mit fünfzehn Minuten Puffer. Das macht dreißig Euro.", "On est arrivés ! Et avec un quart d'heure d'avance. Ça fait trente euros."),
    "¡De nada! Buen viaje y saludos a tus padres. ¡Cuídate!": g("Graag gedaan! Goede reis en de groeten aan je ouders. Pas goed op jezelf!", "You're welcome! Have a good trip and say hello to your parents. Take care!", "Gern geschehen! Gute Reise und Grüße an deine Eltern. Pass auf dich auf!", "De rien ! Bon voyage et salue tes parents. Prends soin de toi !"),
    "Gracias. Buen viaje. Que te vaya bien.": g("Dank je. Goede reis. Het ga je goed.", "Thanks. Have a good trip. Cheers.", "Danke. Gute Reise. Alles Gute.", "Merci. Bon voyage. Bonne continuation."),
    "¡No me lo puedo creer, eres tú otra vez! ¿Qué tal el viaje a casa de tus padres?": g("Ik kan het niet geloven, jij weer! Hoe was de reis naar je ouders?", "I can't believe it, it's you again! How was the trip to your parents'?", "Ich glaub's nicht, du schon wieder! Wie war die Reise zu deinen Eltern?", "Je n'y crois pas, c'est encore toi ! C'était comment, le voyage chez tes parents ?"),
    "Ay, qué bonito. Las madres son iguales en todas partes.": g("Ach, wat mooi. Moeders zijn overal hetzelfde.", "Aw, how lovely. Mothers are the same everywhere.", "Ach, wie schön. Mütter sind überall gleich.", "Oh, c'est beau. Les mères sont pareilles partout."),
    "Me alegro. Bueno, pongo un poco de música. ¡Que te vaya bien!": g("Fijn. Nou, ik zet wat muziek op. Het ga je goed!", "Glad to hear it. Well, I'll put some music on. Take care!", "Freut mich. Na ja, ich mache ein bisschen Musik an. Alles Gute!", "Tant mieux. Bon, je mets un peu de musique. Bonne continuation !"),
    "Yo tengo noticias también: mi madre viene a vivir conmigo el mes que viene.": g("Ik heb ook nieuws: mijn moeder komt volgende maand bij me wonen.", "I have news too: my mother is coming to live with me next month.", "Ich habe auch Neuigkeiten: Meine Mutter zieht nächsten Monat zu mir.", "Moi aussi, j'ai des nouvelles : ma mère vient vivre avec moi le mois prochain."),
    "Sí, pero estoy un poco nervioso. Ella no conoce a nadie aquí.": g("Ja, maar ik ben een beetje zenuwachtig. Ze kent hier niemand.", "Yes, but I'm a bit nervous. She doesn't know anyone here.", "Ja, aber ich bin ein bisschen nervös. Sie kennt hier niemanden.", "Oui, mais je suis un peu nerveux. Elle ne connaît personne ici."),
    "¿Tú qué hiciste para hacer amigos cuando llegaste aquí?": g("Wat deed jij om vrienden te maken toen je hier aankwam?", "What did you do to make friends when you arrived here?", "Was hast du gemacht, um Freunde zu finden, als du hier angekommen bist?", "Qu'est-ce que tu as fait pour te faire des amis à ton arrivée ici ?"),
    "Es buena idea. En mi barrio hay un grupo de señoras que se reúnen los jueves.": g("Goed idee. In mijn buurt is een groep vrouwen die op donderdag samenkomt.", "That's a good idea. In my neighbourhood there's a group of ladies who meet on Thursdays.", "Gute Idee. In meinem Viertel gibt es eine Gruppe von Frauen, die sich donnerstags treffen.", "C'est une bonne idée. Dans mon quartier, il y a un groupe de dames qui se réunissent le jeudi."),
    "Ya... Bueno, aquí es. ¡Que te vaya bien!": g("Ja... Nou, hier is het. Het ga je goed!", "Yeah... Well, this is it. Take care!", "Ja... Na ja, hier ist es. Alles Gute!", "Oui... Bon, c'est ici. Bonne continuation !"),
    "Me has dado una idea. Oye, ¿te gustaría venir a comer un día con nosotros? Mi madre cocina arepas buenísimas.": g("Je hebt me op een idee gebracht. Zeg, zou je een keer met ons willen komen eten? Mijn moeder maakt heerlijke arepa's.", "You've given me an idea. Hey, would you like to come and eat with us one day? My mother makes delicious arepas.", "Du hast mich auf eine Idee gebracht. Du, hättest du Lust, mal mit uns zu essen? Meine Mutter macht super leckere Arepas.", "Tu m'as donné une idée. Dis, tu voudrais venir manger un jour avec nous ? Ma mère fait des arepas délicieuses."),
    "¡Exacto! Le va a hacer mucha ilusión.": g("Precies! Daar zal ze heel blij mee zijn.", "Exactly! She'll be really excited.", "Genau! Darüber wird sie sich riesig freuen.", "Exactement ! Ça va lui faire très plaisir."),
    "Vale, sin problema. ¡Que te vaya bien!": g("Oké, geen probleem. Het ga je goed!", "OK, no problem. Take care!", "Okay, kein Problem. Alles Gute!", "D'accord, pas de souci. Bonne continuation !"),
    "Te apunto mi número. Llámame cuando quieras, aunque no necesites un taxi.": g("Ik geef je mijn nummer. Bel me wanneer je wilt, ook als je geen taxi nodig hebt.", "I'll give you my number. Call me whenever you like, even if you don't need a taxi.", "Ich gebe dir meine Nummer. Ruf mich an, wann du willst, auch wenn du kein Taxi brauchst.", "Je te note mon numéro. Appelle-moi quand tu veux, même si tu n'as pas besoin de taxi."),
    "¡Hecho! Hasta pronto. ¡Cuídate mucho!": g("Afgesproken! Tot gauw. Pas heel goed op jezelf!", "Deal! See you soon. Take good care!", "Abgemacht! Bis bald. Pass gut auf dich auf!", "Ça marche ! À bientôt. Prends bien soin de toi !"),
    "Bueno, que te vaya bien.": g("Nou, het ga je goed.", "Well, all the best.", "Na ja, alles Gute.", "Bon, bonne continuation."),
    "¡Buenos días! ¿Qué tal tu primera semana en el piso?": g("Goedemorgen! Hoe was je eerste week in het appartement?", "Good morning! How was your first week in the flat?", "Guten Morgen! Wie war deine erste Woche in der Wohnung?", "Bonjour ! Ta première semaine dans l'appartement, ça s'est passé comment ?"),
    "¡Ja, ja! Ya te ha adoptado.": g("Haha! Ze heeft je al geadopteerd.", "Ha ha! She's already adopted you.", "Haha! Sie hat dich schon adoptiert.", "Ha ha ! Tu as déjà une nouvelle amie."),
    "Me alegro. Bueno, me voy a trabajar. ¡Que te vaya bien!": g("Fijn. Nou, ik ga werken. Het ga je goed!", "Glad to hear it. Well, I'm off to work. Take care!", "Freut mich. Na ja, ich gehe arbeiten. Alles Gute!", "Tant mieux. Bon, je vais travailler. Bonne continuation !"),
    "Oye, ¿te funciona bien la calefacción? Anoche la mía no se encendía.": g("Zeg, werkt de verwarming bij jou goed? Gisteravond ging de mijne niet aan.", "Hey, is your heating working properly? Last night mine wouldn't come on.", "Du, funktioniert deine Heizung gut? Gestern Abend ging meine nicht an.", "Dis, ton chauffage marche bien ? Hier soir, le mien ne s'allumait pas."),
    "Sí, buena idea. Le llamo ahora mismo.": g("Ja, goed idee. Ik bel hem meteen.", "Yes, good idea. I'll call him right now.", "Ja, gute Idee. Ich rufe ihn sofort an.", "Oui, bonne idée. Je l'appelle tout de suite."),
    "Vale, ya lo miro yo luego. ¡Que te vaya bien!": g("Oké, ik kijk er straks zelf naar. Het ga je goed!", "OK, I'll look at it later myself. Take care!", "Okay, ich schaue es mir später selbst an. Alles Gute!", "D'accord, je regarderai moi-même plus tard. Bonne continuation !"),
    "El casero dice que viene el técnico mañana entre las diez y las dos. Yo trabajo. ¿Tú podrías estar en casa?": g("De verhuurder zegt dat de monteur morgen tussen tien en twee komt. Ik moet werken. Zou jij thuis kunnen zijn?", "The landlord says the technician is coming tomorrow between ten and two. I'm working. Could you be at home?", "Der Vermieter sagt, der Techniker kommt morgen zwischen zehn und zwei. Ich arbeite. Könntest du zu Hause sein?", "Le propriétaire dit que le technicien vient demain entre dix et quatorze heures. Je travaille. Tu pourrais être à la maison ?"),
    "¡Genial, me salvas la vida! Te dejo una copia de la factura en la mesa.": g("Super, je redt mijn leven! Ik leg een kopie van de rekening op tafel.", "Great, you're a lifesaver! I'll leave a copy of the bill on the table.", "Super, du rettest mir das Leben! Ich lege dir eine Kopie der Rechnung auf den Tisch.", "Génial, tu me sauves la vie ! Je te laisse une copie de la facture sur la table."),
    "Bueno, ya me dirás. ¡Que te vaya bien!": g("Nou, laat het me maar weten. Het ga je goed!", "Well, let me know. Take care!", "Na ja, sag mir Bescheid. Alles Gute!", "Bon, tu me diras. Bonne continuation !"),
    "Muchas gracias. Esta noche, si quieres, preparo yo la cena.": g("Heel erg bedankt. Vanavond kook ik, als je wilt.", "Thank you so much. Tonight I'll make dinner, if you like.", "Vielen Dank. Heute Abend koche ich, wenn du willst.", "Merci beaucoup. Ce soir, si tu veux, c'est moi qui prépare le dîner."),
    "¡Trato hecho! Hasta luego.": g("Afgesproken! Tot straks.", "Deal! See you later.", "Abgemacht! Bis später.", "Marché conclu ! À plus tard."),
    "Perdona que llegue tan tarde. Ha sido una noche muy dura en el hospital.": g("Sorry dat ik zo laat ben. Het was een heel zware nacht in het ziekenhuis.", "Sorry I'm so late. It's been a very hard night at the hospital.", "Entschuldige, dass ich so spät komme. Es war eine sehr harte Nacht im Krankenhaus.", "Désolée d'arriver si tard. La nuit a été très dure à l'hôpital."),
    "Gracias, de verdad. Me viene muy bien hablar con alguien.": g("Dank je, echt. Het doet me goed om met iemand te praten.", "Thank you, really. It does me good to talk to someone.", "Danke, wirklich. Es tut mir gut, mit jemandem zu reden.", "Merci, vraiment. Ça me fait du bien de parler à quelqu'un."),
    "Bueno... me voy a dormir. ¡Que descanses!": g("Nou... ik ga slapen. Slaap lekker!", "Well... I'm going to sleep. Sleep well!", "Na ja... ich gehe schlafen. Schlaf gut!", "Bon... je vais dormir. Repose-toi bien !"),
    "Esta noche un paciente mayor me cogió la mano y no me la soltó. Estaba muy solo.": g("Vannacht heeft een oudere patiënt mijn hand gepakt en niet meer losgelaten. Hij was erg eenzaam.", "Tonight an elderly patient took my hand and wouldn't let go. He was very lonely.", "Heute Nacht hat ein älterer Patient meine Hand genommen und nicht mehr losgelassen. Er war sehr einsam.", "Cette nuit, un patient âgé m'a pris la main et ne l'a plus lâchée. Il était très seul."),
    "A veces se me olvida. Gracias por recordármelo.": g("Soms vergeet ik dat. Bedankt dat je me eraan herinnert.", "Sometimes I forget that. Thanks for reminding me.", "Manchmal vergesse ich das. Danke, dass du mich daran erinnerst.", "Parfois, je l'oublie. Merci de me le rappeler."),
    "Sí... Bueno, me voy a dormir. ¡Que descanses!": g("Ja... Nou, ik ga slapen. Slaap lekker!", "Yes... Well, I'm going to sleep. Sleep well!", "Ja... Na ja, ich gehe schlafen. Schlaf gut!", "Oui... Bon, je vais dormir. Repose-toi bien !"),
    "¿Y tú? A veces te oigo hablar por teléfono con tu familia. ¿Los echas de menos?": g("En jij? Soms hoor ik je met je familie bellen. Mis je ze?", "And you? Sometimes I hear you on the phone with your family. Do you miss them?", "Und du? Manchmal höre ich dich mit deiner Familie telefonieren. Vermisst du sie?", "Et toi ? Parfois, je t'entends au téléphone avec ta famille. Ils te manquent ?"),
    "¡Qué bonito! A mí también me gusta mucho vivir contigo.": g("Wat lief! Ik vind het ook heel fijn om met jou te wonen.", "How sweet! I really like living with you too.", "Wie lieb! Ich wohne auch sehr gern mit dir zusammen.", "C'est gentil ! Moi aussi, j'aime beaucoup vivre avec toi."),
    "Ya... Bueno, me voy a dormir. ¡Que descanses!": g("Ja... Nou, ik ga slapen. Slaap lekker!", "Yeah... Well, I'm going to sleep. Sleep well!", "Ja... Na ja, ich gehe schlafen. Schlaf gut!", "Oui... Bon, je vais dormir. Repose-toi bien !"),
    "Oye, ¿y si invitamos a tu hermana a pasar unos días aquí? Hay sitio en el salón.": g("Zeg, zullen we je zus uitnodigen om een paar dagen hier te logeren? Er is plek in de woonkamer.", "Hey, what if we invite your sister to stay here for a few days? There's room in the living room.", "Du, was hältst du davon, wenn wir deine Schwester für ein paar Tage einladen? Im Wohnzimmer ist Platz.", "Dis, et si on invitait ta sœur à passer quelques jours ici ? Il y a de la place dans le salon."),
    "¡Perfecto! Así la conozco. Seguro que nos llevamos muy bien.": g("Perfect! Dan leer ik haar kennen. We kunnen vast goed met elkaar overweg.", "Perfect! That way I'll meet her. I'm sure we'll get on very well.", "Perfekt! Dann lerne ich sie kennen. Bestimmt verstehen wir uns sehr gut.", "Parfait ! Comme ça, je la rencontre. Je suis sûre qu'on va très bien s'entendre."),
    "Vale, piénsalo. ¡Que descanses!": g("Oké, denk erover na. Slaap lekker!", "OK, think about it. Sleep well!", "Okay, überleg es dir. Schlaf gut!", "D'accord, réfléchis-y. Repose-toi bien !"),
    "Me alegro mucho de que vinieras a vivir aquí. Al final, Luna y yo ganamos una amistad.": g("Ik ben heel blij dat je hier bent komen wonen. Uiteindelijk hebben Luna en ik er een maatje bij.", "I'm really glad you came to live here. In the end, Luna and I gained a friend.", "Ich freue mich sehr, dass du hier eingezogen bist. Am Ende haben Luna und ich eine neue Freundschaft dazugewonnen.", "Je suis très contente que tu aies emménagé ici. Finalement, Luna et moi, on y a gagné une amitié."),
    "Tienes razón. Buenas noches, y gracias por todo. ¡Hasta mañana!": g("Je hebt gelijk. Welterusten, en bedankt voor alles. Tot morgen!", "You're right. Good night, and thanks for everything. See you tomorrow!", "Du hast recht. Gute Nacht, und danke für alles. Bis morgen!", "Tu as raison. Bonne nuit, et merci pour tout. À demain !"),
    "Bueno, buenas noches. ¡Hasta mañana!": g("Nou, welterusten. Tot morgen!", "Well, good night. See you tomorrow!", "Na ja, gute Nacht. Bis morgen!", "Bon, bonne nuit. À demain !"),
    "¡Hola! Gracias otra vez por venir a mi cumpleaños. ¿Lo pasaste bien?": g("Hoi! Nogmaals bedankt dat je op mijn verjaardag kwam. Heb je het naar je zin gehad?", "Hi! Thanks again for coming to my birthday. Did you have a good time?", "Hallo! Nochmals danke, dass du zu meinem Geburtstag gekommen bist. Hattest du Spaß?", "Salut ! Merci encore pour ta venue à mon anniversaire. C'était bien pour toi ?"),
    "¡Qué bien! Mi madre no para de hablar de ti.": g("Wat fijn! Mijn moeder heeft het steeds over jou.", "Great! My mother keeps talking about you.", "Wie schön! Meine Mutter redet ständig von dir.", "Super ! Ma mère n'arrête pas de parler de toi."),
    "Me alegro. Bueno, te dejo. ¡Nos vemos!": g("Fijn. Nou, ik laat je gaan. Tot ziens!", "Glad to hear it. Well, I'll let you go. See you!", "Freut mich. Na ja, ich will dich nicht aufhalten. Bis dann!", "Tant mieux. Bon, je te laisse. À plus !"),
    "Ella dice que le encantaron tus flores. ¿Dónde las compraste? Eran preciosas.": g("Ze zegt dat ze dol was op je bloemen. Waar heb je ze gekocht? Ze waren prachtig.", "She says she loved your flowers. Where did you buy them? They were beautiful.", "Sie sagt, sie fand deine Blumen wunderbar. Wo hast du sie gekauft? Sie waren wunderschön.", "Elle dit qu'elle a adoré tes fleurs. Tu les as achetées où ? Elles étaient magnifiques."),
    "¡Pues acertó! Eran sus favoritas.": g("Nou, dat was raak! Het waren haar lievelingsbloemen.", "Well, she got it right! They were her favourites.", "Na, da lag sie richtig! Es waren ihre Lieblingsblumen.", "Eh bien, elle a visé juste ! C'étaient ses préférées."),
    "Ah, vale. Bueno, ¡nos vemos!": g("O, oké. Nou, tot ziens!", "Oh, OK. Well, see you!", "Ach so. Na ja, bis dann!", "Ah, d'accord. Bon, à plus !"),
    "Oye, ¿te acuerdas de mi primo Andrés? Le caíste muy bien y quiere jugar al fútbol contigo el domingo.": g("Zeg, weet je mijn neef Andrés nog? Hij vond je erg aardig en wil zondag met je voetballen.", "Hey, do you remember my cousin Andrés? He really liked you and wants to play football with you on Sunday.", "Du, erinnerst du dich an meinen Cousin Andrés? Er mochte dich sehr und will am Sonntag mit dir Fußball spielen.", "Dis, tu te souviens de mon cousin Andrés ? Il t'aime beaucoup et il veut jouer au foot avec toi dimanche."),
    "¡No importa! Es un partido entre amigos, solo para divertirse.": g("Maakt niet uit! Het is een potje onder vrienden, gewoon voor de lol.", "It doesn't matter! It's a friendly match, just for fun.", "Macht nichts! Es ist ein Spiel unter Freunden, nur zum Spaß.", "Peu importe ! C'est un match entre amis, juste pour s'amuser."),
    "Juegan a las diez en el parque del Retiro. Después siempre comen juntos.": g("Ze spelen om tien uur in het Retiro-park. Daarna eten ze altijd samen.", "They play at ten in Retiro Park. Afterwards they always eat together.", "Sie spielen um zehn im Retiro-Park. Danach essen sie immer zusammen.", "Ils jouent à dix heures au parc du Retiro. Après, ils mangent toujours ensemble."),
    "¡Para eso están los amigos! Hasta pronto, ¡cuídate!": g("Daar zijn vrienden voor! Tot gauw, pas goed op jezelf!", "That's what friends are for! See you soon, take care!", "Dafür sind Freunde da! Bis bald, pass auf dich auf!", "C'est à ça que servent les amis ! À bientôt, prends soin de toi !"),
    "Vale. Hasta pronto.": g("Oké. Tot gauw.", "OK. See you soon.", "Okay. Bis bald.", "D'accord. À bientôt."),
    "Hola... ¿Tienes un momento? Necesito contarte algo importante.": g("Hoi... Heb je even? Ik moet je iets belangrijks vertellen.", "Hi... Have you got a moment? I need to tell you something important.", "Hallo... Hast du einen Moment? Ich muss dir etwas Wichtiges erzählen.", "Salut... Tu as un moment ? J'ai besoin de te dire quelque chose d'important."),
    "Gracias. Es que me han ofrecido un trabajo en México, en mi ciudad.": g("Dank je. Het zit zo: ik heb een baan aangeboden gekregen in Mexico, in mijn stad.", "Thanks. The thing is, I've been offered a job in Mexico, in my city.", "Danke. Also, man hat mir eine Stelle in Mexiko angeboten, in meiner Stadt.", "Merci. En fait, on m'a proposé un travail au Mexique, dans ma ville."),
    "Vale, no pasa nada. Ya hablamos otro día. ¡Nos vemos!": g("Oké, geeft niets. We praten een andere keer. Tot ziens!", "OK, no problem. We'll talk another day. See you!", "Okay, kein Problem. Wir reden ein andermal. Bis dann!", "D'accord, pas de souci. On en parlera un autre jour. À plus !"),
    "Es una gran oportunidad, pero me da mucha pena dejar Madrid... y dejarte a ti.": g("Het is een grote kans, maar ik vind het heel jammer om Madrid te verlaten... en jou.", "It's a great opportunity, but I'm very sad to leave Madrid... and to leave you.", "Es ist eine große Chance, aber es tut mir sehr leid, Madrid zu verlassen... und dich.", "C'est une belle opportunité, mais ça me fait beaucoup de peine de quitter Madrid... et de te quitter."),
    "Gracias. Necesitaba oír eso.": g("Dank je. Dat had ik nodig om te horen.", "Thank you. I needed to hear that.", "Danke. Das musste ich hören.", "Merci. J'avais besoin d'entendre ça."),
    "Sí... Bueno, ya hablaremos. ¡Nos vemos!": g("Ja... Nou, we praten nog. Tot ziens!", "Yes... Well, we'll talk. See you!", "Ja... Na ja, wir reden noch. Bis dann!", "Oui... Bon, on en reparlera. À plus !"),
    "¿Tú qué harías en mi lugar?": g("Wat zou jij doen in mijn plaats?", "What would you do in my place?", "Was würdest du an meiner Stelle tun?", "Qu'est-ce que tu ferais à ma place ?"),
    "Tienes razón. Mi madre se pondría tan contenta...": g("Je hebt gelijk. Mijn moeder zou zo blij zijn...", "You're right. My mother would be so happy...", "Du hast recht. Meine Mutter würde sich so freuen...", "Tu as raison. Ma mère serait tellement contente..."),
    "Ya, es difícil. Bueno, lo pensaré. ¡Nos vemos!": g("Ja, het is moeilijk. Nou, ik denk erover na. Tot ziens!", "Yes, it's hard. Well, I'll think about it. See you!", "Ja, es ist schwer. Na ja, ich denke darüber nach. Bis dann!", "Oui, c'est difficile. Bon, je vais y réfléchir. À plus !"),
    "¿Me prometes que vendrás a visitarme? Mi madre ya te considera de la familia.": g("Beloof je dat je bij me op bezoek komt? Mijn moeder ziet je al als familie.", "Do you promise you'll come and visit me? My mother already sees you as family.", "Versprichst du mir, dass du mich besuchen kommst? Meine Mutter sieht dich schon als Familie.", "Tu me promets de venir me voir ? Ma mère te considère déjà comme de la famille."),
    "¡Trato hecho! Te espero con los brazos abiertos.": g("Afgesproken! Ik wacht op je met open armen.", "Deal! I'll be waiting with open arms.", "Abgemacht! Ich erwarte dich mit offenen Armen.", "Marché conclu ! Je t'attends à bras ouverts."),
    "Bueno... ya veremos. ¡Nos vemos!": g("Nou... we zien wel. Tot ziens!", "Well... we'll see. See you!", "Na ja... mal sehen. Bis dann!", "Bon... on verra. À plus !"),
    "Antes de irme, quiero hacer una última cena con todos. ¿Me ayudas a organizarla?": g("Voor ik vertrek, wil ik nog een laatste etentje met iedereen. Help je me het te organiseren?", "Before I leave, I want to have one last dinner with everyone. Will you help me organise it?", "Bevor ich gehe, möchte ich ein letztes Abendessen mit allen machen. Hilfst du mir, es zu organisieren?", "Avant de partir, je veux faire un dernier dîner avec tout le monde. Tu m'aides à l'organiser ?"),
    "¡Eres la mejor persona que conozco! Hasta pronto, ¡cuídate mucho!": g("Jij bent de beste persoon die ik ken! Tot gauw, pas heel goed op jezelf!", "You're the best person I know! See you soon, take good care!", "Du bist der beste Mensch, den ich kenne! Bis bald, pass gut auf dich auf!", "Tu es la meilleure personne que je connaisse ! À bientôt, prends bien soin de toi !"),
    "Bueno, gracias. ¡Nos vemos!": g("Nou, bedankt. Tot ziens!", "Well, thanks. See you!", "Na ja, danke. Bis dann!", "Bon, merci. À plus !"),
    "¡Viniste! Qué bien. La banda empieza en diez minutos. ¿Y tu amiga?": g("Je bent gekomen! Wat leuk. De band begint over tien minuten. En je vriendin?", "You came! Great. The band starts in ten minutes. And your friend?", "Du bist gekommen! Wie schön. Die Band fängt in zehn Minuten an. Und deine Freundin?", "Tu es là ! Super. Le groupe commence dans dix minutes. Et ton amie ?"),
    "Sí, todo el pueblo viene a la fiesta. Es la más importante del año.": g("Ja, het hele dorp komt naar het feest. Het is het belangrijkste van het jaar.", "Yes, the whole village comes to the festival. It's the most important one of the year.", "Ja, das ganze Dorf kommt zum Fest. Es ist das wichtigste des Jahres.", "Oui, tout le village vient à la fête. C'est la plus importante de l'année."),
    "Ah, vale. Bueno, ¡que disfrutes del concierto!": g("O, oké. Nou, geniet van het concert!", "Oh, OK. Well, enjoy the concert!", "Ach so. Na ja, viel Spaß beim Konzert!", "Ah, d'accord. Bon, profite bien du concert !"),
    "¿Qué hicieron hoy? Yo fui al cementerio a llevar flores a la tumba de mi bisabuelo.": g("Wat hebben jullie vandaag gedaan? Ik ben naar de begraafplaats geweest om bloemen te brengen naar het graf van mijn overgrootvader.", "What did you do today? I went to the cemetery to take flowers to my great-grandfather's grave.", "Was habt ihr heute gemacht? Ich war auf dem Friedhof und habe Blumen zum Grab meines Urgroßvaters gebracht.", "Qu'est-ce que vous avez fait aujourd'hui ? Moi, je suis allé au cimetière porter des fleurs sur la tombe de mon arrière-grand-père."),
    "¡Qué envidia! Mi abuela me contaba que de niña subía allí cada domingo.": g("Wat jaloersmakend! Mijn oma vertelde dat ze daar als kind elke zondag naartoe klom.", "I'm so jealous! My grandmother told me she climbed up there every Sunday as a child.", "Wie beneidenswert! Meine Oma hat erzählt, dass sie als Kind jeden Sonntag dort hinaufgestiegen ist.", "Je vous envie ! Ma grand-mère me racontait que, petite, elle y montait chaque dimanche."),
    "Ay, me acaban de decir que han cancelado el autobús de mañana a Madrid. ¡Y yo me iba mañana!": g("O, ze vertelden me net dat de bus van morgen naar Madrid is geschrapt. En ik zou morgen vertrekken!", "Oh, they've just told me tomorrow's bus to Madrid has been cancelled. And I was leaving tomorrow!", "Oh, man hat mir gerade gesagt, dass der Bus morgen nach Madrid gestrichen ist. Und ich wollte morgen abreisen!", "Oh, on vient de me dire que le bus de demain pour Madrid est annulé. Et moi qui partais demain !"),
    "¿En serio? ¡Muchísimas gracias! Pago yo la gasolina.": g("Serieus? Heel erg bedankt! Ik betaal de benzine.", "Really? Thank you so much! I'll pay for the petrol.", "Echt? Vielen, vielen Dank! Ich bezahle das Benzin.", "Sérieux ? Merci infiniment ! Je paie l'essence."),
    "Sí... Bueno, ya buscaré algo. ¡Que disfrutes del concierto!": g("Ja... Nou, ik zoek wel iets. Geniet van het concert!", "Yes... Well, I'll find something. Enjoy the concert!", "Ja... Na ja, ich suche mir etwas. Viel Spaß beim Konzert!", "Oui... Bon, je vais trouver quelque chose. Profite bien du concert !"),
    "Entonces quedamos mañana a las nueve en la plaza. ¡Me han salvado el viaje!": g("Dan spreken we morgen om negen uur af op het plein. Jullie hebben mijn reis gered!", "Then let's meet tomorrow at nine in the square. You've saved my trip!", "Dann treffen wir uns morgen um neun auf dem Platz. Ihr habt meine Reise gerettet!", "Alors on se retrouve demain à neuf heures sur la place. Vous avez sauvé mon voyage !"),
    "¡Eso! Hasta mañana entonces. ¡Que disfrutes de la noche!": g("Zo is het! Tot morgen dan. Geniet van de avond!", "That's it! See you tomorrow then. Enjoy the night!", "Genau! Bis morgen dann. Genieß den Abend!", "Voilà ! À demain alors. Profite bien de la soirée !"),
    "Vale. Hasta mañana.": g("Oké. Tot morgen.", "OK. See you tomorrow.", "Okay. Bis morgen.", "D'accord. À demain."),
    "¡Ya casi llegamos a Madrid! Qué rápido se pasó el viaje con ustedes.": g("We zijn bijna in Madrid! Wat ging de reis snel met jullie.", "We're almost in Madrid! The trip went so fast with you.", "Wir sind fast in Madrid! Wie schnell die Fahrt mit euch vergangen ist.", "On est presque à Madrid ! Le trajet est passé si vite avec vous."),
    "Igualmente. Este viaje ha sido muy especial para mí.": g("Insgelijks. Deze reis was heel bijzonder voor me.", "Likewise. This trip has been very special for me.", "Gleichfalls. Diese Reise war etwas ganz Besonderes für mich.", "Moi de même. Ce voyage a beaucoup compté pour moi."),
    "Ya... Bueno, ¡que disfrutes del viaje!": g("Ja... Nou, geniet van je reis!", "Yeah... Well, enjoy your trip!", "Ja... Na ja, genieß die Reise!", "Oui... Bon, profite bien du voyage !"),
    "¿Saben? Ayer, delante de la puerta azul, lloré por primera vez en años. Sentí a mi abuela muy cerca.": g("Weten jullie? Gisteren, voor de blauwe deur, heb ik voor het eerst in jaren gehuild. Ik voelde mijn oma heel dichtbij.", "You know? Yesterday, in front of the blue door, I cried for the first time in years. I felt my grandmother very close.", "Wisst ihr? Gestern, vor der blauen Tür, habe ich zum ersten Mal seit Jahren geweint. Ich habe meine Oma ganz nah gespürt.", "Vous savez ? Hier, devant la porte bleue, j'ai pleuré pour la première fois depuis des années. J'ai senti ma grand-mère tout près."),
    "Gracias. Ella murió el año pasado y este viaje era por ella.": g("Dank je. Ze is vorig jaar overleden en deze reis was voor haar.", "Thank you. She died last year and this trip was for her.", "Danke. Sie ist letztes Jahr gestorben und diese Reise war für sie.", "Merci. Elle est morte l'année dernière et ce voyage, c'était pour elle."),
    "Ella me enseñó a cocinar y a cantar las canciones de este pueblo, aunque yo nunca había estado aquí.": g("Zij leerde me koken en de liedjes van dit dorp zingen, terwijl ik hier nog nooit was geweest.", "She taught me to cook and to sing the songs of this village, even though I had never been here.", "Sie hat mir beigebracht, zu kochen und die Lieder dieses Dorfes zu singen, obwohl ich nie hier gewesen war.", "Elle m'a appris à cuisiner et à chanter les chansons de ce village, alors que je n'y étais jamais venu."),
    "Alegre y valiente. Cruzó el océano sola con diecinueve años.": g("Vrolijk en dapper. Ze stak op haar negentiende in haar eentje de oceaan over.", "Cheerful and brave. She crossed the ocean alone at nineteen.", "Fröhlich und mutig. Mit neunzehn hat sie allein den Ozean überquert.", "Joyeuse et courageuse. Elle a traversé l'océan seule à dix-neuf ans."),
    "Si algún día van a Argentina, mi casa es su casa. Córdoba es preciosa en primavera.": g("Als jullie ooit naar Argentinië gaan, mijn huis is jullie huis. Córdoba is prachtig in de lente.", "If you ever go to Argentina, my home is your home. Córdoba is beautiful in spring.", "Wenn ihr mal nach Argentinien kommt, mein Haus ist euer Haus. Córdoba ist im Frühling wunderschön.", "Si un jour vous allez en Argentine, ma maison est la vôtre. Córdoba est magnifique au printemps."),
    "¡Entonces no hay más que hablar! Les enseño la ciudad.": g("Dan is het geregeld! Ik laat jullie de stad zien.", "Then it's settled! I'll show you the city.", "Dann ist es abgemacht! Ich zeige euch die Stadt.", "Alors c'est décidé ! Je vous fais visiter la ville."),
    "Bueno, ya veremos. ¡Que disfrutes del viaje!": g("Nou, we zien wel. Geniet van je reis!", "Well, we'll see. Enjoy your trip!", "Na ja, mal sehen. Genieß die Reise!", "Bon, on verra. Profite bien du voyage !"),
    "Bueno, aquí me bajo. Gracias por todo, de verdad. Nunca olvidaré este viaje.": g("Nou, hier stap ik uit. Bedankt voor alles, echt. Ik zal deze reis nooit vergeten.", "Well, I'm getting out here. Thank you for everything, really. I'll never forget this trip.", "So, hier steige ich aus. Danke für alles, wirklich. Ich werde diese Reise nie vergessen.", "Bon, je descends ici. Merci pour tout, vraiment. Je n'oublierai jamais ce voyage."),
    "¡Prometido! Un abrazo enorme. ¡Cuídense mucho!": g("Beloofd! Een dikke knuffel. Pas heel goed op jezelf!", "Promise! A big hug. Take good care!", "Versprochen! Eine dicke Umarmung. Passt gut auf euch auf!", "Promis ! Je vous embrasse fort. Prenez bien soin de vous !"),
    "Adiós. ¡Que disfrutes del viaje!": g("Dag. Geniet van je reis!", "Bye. Enjoy your trip!", "Tschüss. Genieß die Reise!", "Au revoir. Profite bien du voyage !"),
    "¡Pasa, pasa! Los churros están recién hechos. ¿Quieres chocolate?": g("Kom binnen, kom binnen! De churros zijn net klaar. Wil je chocolademelk?", "Come in, come in! The churros are freshly made. Would you like hot chocolate?", "Komm rein, komm rein! Die Churros sind ganz frisch. Möchtest du heiße Schokolade?", "Entre, entre ! Les churros sont tout frais. Tu veux un chocolat chaud ?"),
    "Claro, con la receta de mi madre. Llevo cuarenta años haciéndolos.": g("Natuurlijk, met het recept van mijn moeder. Ik maak ze al veertig jaar.", "Of course, with my mother's recipe. I've been making them for forty years.", "Klar, nach dem Rezept meiner Mutter. Ich mache sie seit vierzig Jahren.", "Bien sûr, avec la recette de ma mère. Ça fait quarante ans que j'en fais."),
    "Vale, aquí tienes. ¡Que aproveche!": g("Oké, alsjeblieft. Eet smakelijk!", "OK, here you go. Enjoy!", "Okay, bitte schön. Guten Appetit!", "D'accord, voilà. Bon appétit !"),
    "¿Sabes? Cuando llegué a este edificio, hace cuarenta años, el barrio era muy diferente.": g("Weet je? Toen ik veertig jaar geleden in dit gebouw kwam wonen, was de buurt heel anders.", "You know? When I came to this building forty years ago, the neighbourhood was very different.", "Weißt du? Als ich vor vierzig Jahren in dieses Haus kam, war das Viertel ganz anders.", "Tu sais ? Quand je suis arrivée dans cet immeuble, il y a quarante ans, le quartier était très différent."),
    "Había un cine en la esquina y todos los vecinos se conocían. Los niños jugaban en la calle.": g("Er was een bioscoop op de hoek en alle buren kenden elkaar. De kinderen speelden op straat.", "There was a cinema on the corner and all the neighbours knew each other. The children played in the street.", "An der Ecke gab es ein Kino und alle Nachbarn kannten sich. Die Kinder spielten auf der Straße.", "Il y avait un cinéma au coin et tous les voisins se connaissaient. Les enfants jouaient dans la rue."),
    "Sí... Bueno, come, que se enfrían. ¡Que tengas un buen día!": g("Ja... Nou, eet maar, ze worden koud. Fijne dag!", "Yes... Well, eat up, they're getting cold. Have a nice day!", "Ja... Na ja, iss, sie werden kalt. Schönen Tag noch!", "Oui... Bon, mange, ils refroidissent. Bonne journée !"),
    "Ay, perdona, se me ha caído el azúcar. ¿Me ayudas a recogerlo? Ya no veo bien.": g("O, sorry, de suiker is gevallen. Help je me het op te ruimen? Ik zie niet meer zo goed.", "Oh, sorry, I've dropped the sugar. Will you help me pick it up? I can't see well any more.", "Oh, Entschuldigung, mir ist der Zucker runtergefallen. Hilfst du mir, ihn aufzuheben? Ich sehe nicht mehr gut.", "Oh, pardon, j'ai fait tomber le sucre. Tu m'aides à le ramasser ? Je ne vois plus très bien."),
    "¡Qué buena persona eres! Gracias.": g("Wat ben je toch een goed mens! Dank je.", "What a good person you are! Thank you.", "Was für ein guter Mensch du bist! Danke.", "Tu es vraiment quelqu'un de bien ! Merci."),
    "Gracias... Bueno, ¡que tengas un buen día!": g("Dank je... Nou, fijne dag!", "Thanks... Well, have a nice day!", "Danke... Na ja, schönen Tag noch!", "Merci... Bon, bonne journée !"),
    "Vuelve cuando quieras. Me hace mucha compañía hablar contigo.": g("Kom terug wanneer je wilt. Het is heel gezellig om met je te praten.", "Come back whenever you like. I really enjoy the company when we talk.", "Komm wieder, wann du willst. Es ist schön, mit dir zu reden.", "Reviens quand tu veux. Parler avec toi me tient compagnie."),
    "¡Qué ilusión! Hasta el domingo, cariño. ¡Cuídate!": g("Wat leuk! Tot zondag, lieverd. Pas goed op jezelf!", "How lovely! See you on Sunday, dear. Take care!", "Wie schön! Bis Sonntag, mein Schatz. Pass auf dich auf!", "Quelle joie ! À dimanche, mon cœur. Prends soin de toi !"),
    "Bueno, hasta pronto.": g("Nou, tot gauw.", "Well, see you soon.", "Na ja, bis bald.", "Bon, à bientôt."),
    "Hola, cariño. Pasa, siéntate. Tengo que contarte una noticia.": g("Hoi, lieverd. Kom binnen, ga zitten. Ik moet je iets vertellen.", "Hi, dear. Come in, sit down. I have some news to tell you.", "Hallo, Schatz. Komm rein, setz dich. Ich muss dir etwas erzählen.", "Bonjour, mon cœur. Entre, assieds-toi. J'ai une nouvelle à t'annoncer."),
    "Sí, sí, estoy bien. Es que me voy a vivir con mi hija a Sevilla.": g("Ja hoor, het gaat goed. Het zit zo: ik ga bij mijn dochter in Sevilla wonen.", "Yes, yes, I'm fine. It's just that I'm going to live with my daughter in Seville.", "Ja, ja, mir geht es gut. Ich ziehe nur zu meiner Tochter nach Sevilla.", "Oui, oui, ça va. C'est que je vais aller vivre chez ma fille à Séville."),
    "Bueno... ya te lo cuento otro día. ¡Que tengas un buen día!": g("Nou... ik vertel het je een andere keer. Fijne dag!", "Well... I'll tell you another day. Have a nice day!", "Na ja... ich erzähle es dir ein andermal. Schönen Tag noch!", "Bon... je te le raconterai un autre jour. Bonne journée !"),
    "Mi hija dice que ya no puedo vivir sola. Tiene razón, pero me da mucha pena dejar mi casa.": g("Mijn dochter zegt dat ik niet meer alleen kan wonen. Ze heeft gelijk, maar ik vind het heel moeilijk om mijn huis te verlaten.", "My daughter says I can't live alone any more. She's right, but it makes me very sad to leave my home.", "Meine Tochter sagt, ich kann nicht mehr allein leben. Sie hat recht, aber es tut mir sehr weh, mein Zuhause zu verlassen.", "Ma fille dit que je ne peux plus vivre seule. Elle a raison, mais ça me fait beaucoup de peine de quitter ma maison."),
    "Eso me consuela. Y en Sevilla están mis nietos.": g("Dat troost me. En in Sevilla wonen mijn kleinkinderen.", "That comforts me. And my grandchildren are in Seville.", "Das tröstet mich. Und in Sevilla sind meine Enkel.", "Ça me console. Et à Séville, il y a mes petits-enfants."),
    "Sí... Bueno, no te entretengo más. ¡Que tengas un buen día!": g("Ja... Nou, ik houd je niet langer op. Fijne dag!", "Yes... Well, I won't keep you any longer. Have a nice day!", "Ja... Na ja, ich halte dich nicht länger auf. Schönen Tag noch!", "Oui... Bon, je ne te retiens pas plus. Bonne journée !"),
    "¿Me harías un favor? ¿Podrías cuidar de mis plantas del balcón cuando me vaya? Se las quiero regalar.": g("Wil je iets voor me doen? Zou jij voor mijn balkonplanten willen zorgen als ik weg ben? Ik wil ze je geven.", "Would you do me a favour? Could you look after my balcony plants when I leave? I'd like to give them to you.", "Würdest du mir einen Gefallen tun? Könntest du dich um meine Balkonpflanzen kümmern, wenn ich weg bin? Ich möchte sie dir schenken.", "Tu me rendrais un service ? Tu pourrais t'occuper de mes plantes du balcon quand je serai partie ? Je voudrais te les offrir."),
    "Ay, me vas a hacer llorar. Gracias, cariño.": g("Ach, je laat me nog huilen. Dank je, lieverd.", "Oh, you're going to make me cry. Thank you, dear.", "Ach, du bringst mich noch zum Weinen. Danke, Schatz.", "Oh, tu vas me faire pleurer. Merci, mon cœur."),
    "Bueno, gracias. ¡Que tengas un buen día!": g("Nou, bedankt. Fijne dag!", "Well, thanks. Have a nice day!", "Na ja, danke. Schönen Tag noch!", "Bon, merci. Bonne journée !"),
    "¿Y tú? ¿Piensas quedarte mucho tiempo en el barrio?": g("En jij? Ben je van plan lang in de buurt te blijven?", "And you? Are you planning to stay in the neighbourhood for long?", "Und du? Hast du vor, lange im Viertel zu bleiben?", "Et toi ? Tu comptes rester longtemps dans le quartier ?"),
    "¡Qué cosas dices! Me alegro mucho, de verdad.": g("Wat zeg je nou! Daar ben ik echt heel blij om.", "What a thing to say! I'm really very glad.", "Was du alles sagst! Das freut mich wirklich sehr.", "Qu'est-ce que tu racontes ! J'en suis vraiment très contente."),
    "Ya... Bueno, ¡que tengas un buen día!": g("Ja... Nou, fijne dag!", "Yeah... Well, have a nice day!", "Ja... Na ja, schönen Tag noch!", "Oui... Bon, bonne journée !"),
    "Te dejo mi dirección de Sevilla. Si algún día pasas por allí, tienes una casa.": g("Ik geef je mijn adres in Sevilla. Als je daar ooit langskomt, heb je een plek om te slapen.", "I'll leave you my address in Seville. If you're ever there, you'll always have a place to stay.", "Ich gebe dir meine Adresse in Sevilla. Wenn du mal dort bist, hast du bei mir immer ein Dach über dem Kopf.", "Je te laisse mon adresse à Séville. Si un jour tu passes par là, tu auras toujours un toit chez moi."),
    "Y yo a ti, cariño. Ven aquí, dame un abrazo. ¡Cuídate mucho!": g("En ik jou, lieverd. Kom hier, geef me een knuffel. Pas heel goed op jezelf!", "And I'll miss you, dear. Come here, give me a hug. Take good care!", "Und ich dich, Schatz. Komm her, lass dich umarmen. Pass gut auf dich auf!", "Et toi aussi, tu vas me manquer, mon cœur. Viens là, fais-moi un câlin. Prends bien soin de toi !"),
    "De nada. ¡Que tengas un buen día!": g("Graag gedaan. Fijne dag!", "You're welcome. Have a nice day!", "Gern geschehen. Schönen Tag noch!", "De rien. Bonne journée !"),
    "Buenos días. Ya tengo los resultados del análisis de sangre que le hicimos.": g("Goedemorgen. Ik heb de uitslag van het bloedonderzoek dat we bij u hebben gedaan.", "Good morning. I have the results of the blood test we did.", "Guten Morgen. Ich habe die Ergebnisse der Blutuntersuchung, die wir bei Ihnen gemacht haben.", "Bonjour. J'ai les résultats de la prise de sang que nous vous avons faite."),
    "No se preocupe, casi todo está bien. Solo tiene el hierro un poco bajo.": g("Maakt u zich geen zorgen, bijna alles is goed. Alleen uw ijzer is een beetje laag.", "Don't worry, almost everything is fine. Your iron is just a little low.", "Keine Sorge, fast alles ist in Ordnung. Nur Ihr Eisenwert ist etwas niedrig.", "Rassurez-vous, presque tout va bien. Vous avez juste le fer un peu bas."),
    "Bueno, se lo explico en la hoja. Léala con calma. Cuídese.": g("Nou, ik leg het uit op het blad. Leest u het rustig door. Pas goed op uzelf.", "Well, I'll explain it on the sheet. Read it calmly. Take care.", "Na ja, ich erkläre es auf dem Blatt. Lesen Sie es in Ruhe. Passen Sie auf sich auf.", "Bon, je vous l'explique sur la feuille. Lisez-la tranquillement. Prenez soin de vous."),
    "Por eso tenía tan poca energía últimamente. ¿Qué suele comer durante la semana?": g("Daarom had u de laatste tijd zo weinig energie. Wat eet u meestal door de week?", "That's why you've had so little energy lately. What do you usually eat during the week?", "Deshalb hatten Sie in letzter Zeit so wenig Energie. Was essen Sie normalerweise unter der Woche?", "C'est pour ça que vous aviez si peu d'énergie ces derniers temps. Qu'est-ce que vous mangez d'habitude en semaine ?"),
    "Gracias por su sinceridad. Le voy a dar algunas ideas fáciles.": g("Bedankt voor uw eerlijkheid. Ik ga u een paar makkelijke ideeën geven.", "Thank you for being honest. I'm going to give you some easy ideas.", "Danke für Ihre Ehrlichkeit. Ich gebe Ihnen ein paar einfache Ideen.", "Merci pour votre franchise. Je vais vous donner quelques idées simples."),
    "Bueno... intente comer más verdura. Cuídese.": g("Nou... probeert u meer groente te eten. Pas goed op uzelf.", "Well... try to eat more vegetables. Take care.", "Na ja... versuchen Sie, mehr Gemüse zu essen. Passen Sie auf sich auf.", "Bon... essayez de manger plus de légumes. Prenez soin de vous."),
    "Las lentejas, las espinacas y la carne roja tienen mucho hierro. ¿Le gustan?": g("Linzen, spinazie en rood vlees bevatten veel ijzer. Houdt u daarvan?", "Lentils, spinach and red meat have a lot of iron. Do you like them?", "Linsen, Spinat und rotes Fleisch haben viel Eisen. Mögen Sie das?", "Les lentilles, les épinards et la viande rouge contiennent beaucoup de fer. Vous aimez ?"),
    "Entonces lentejas dos veces por semana, con un poco de limón. Ayuda mucho.": g("Dan twee keer per week linzen, met een beetje citroen. Dat helpt veel.", "Then lentils twice a week, with a little lemon. It helps a lot.", "Dann zweimal pro Woche Linsen, mit ein bisschen Zitrone. Das hilft sehr.", "Alors des lentilles deux fois par semaine, avec un peu de citron. Ça aide beaucoup."),
    "Bueno, haga lo que pueda. Cuídese.": g("Nou, doet u wat u kunt. Pas goed op uzelf.", "Well, do what you can. Take care.", "Na ja, tun Sie, was Sie können. Passen Sie auf sich auf.", "Bon, faites ce que vous pouvez. Prenez soin de vous."),
    "Le receto unas pastillas de hierro durante dos meses. Y en dos meses repetimos el análisis.": g("Ik schrijf u twee maanden ijzertabletten voor. En over twee maanden herhalen we het onderzoek.", "I'm prescribing you iron tablets for two months. And in two months we'll repeat the test.", "Ich verschreibe Ihnen zwei Monate lang Eisentabletten. Und in zwei Monaten wiederholen wir die Untersuchung.", "Je vous prescris des comprimés de fer pendant deux mois. Et dans deux mois, on refait l'analyse."),
    "En ayunas, con un vaso de zumo de naranja. Así se absorbe mejor. ¡Cuídese mucho!": g("Op een nuchtere maag, met een glas sinaasappelsap. Dan wordt het beter opgenomen. Pas goed op uzelf!", "On an empty stomach, with a glass of orange juice. That way it's absorbed better. Take good care!", "Auf nüchternen Magen, mit einem Glas Orangensaft. So wird es besser aufgenommen. Passen Sie gut auf sich auf!", "À jeun, avec un verre de jus d'orange. Comme ça, il est mieux absorbé. Prenez bien soin de vous !"),
    "Buenos días. Los nuevos análisis están perfectos. ¿Cómo se encuentra?": g("Goedemorgen. De nieuwe uitslagen zijn perfect. Hoe voelt u zich?", "Good morning. The new test results are perfect. How are you feeling?", "Guten Morgen. Die neuen Werte sind perfekt. Wie fühlen Sie sich?", "Bonjour. Les nouvelles analyses sont parfaites. Comment vous sentez-vous ?"),
    "Gracias por contármelo. Vamos a hablar de eso con calma.": g("Bedankt dat u het me vertelt. Laten we daar rustig over praten.", "Thank you for telling me. Let's talk about it calmly.", "Danke, dass Sie mir das erzählen. Sprechen wir in Ruhe darüber.", "Merci de me le dire. Parlons-en tranquillement."),
    "Me alegro. Entonces nos vemos en la próxima revisión. Cuídese.": g("Fijn. Dan zien we elkaar bij de volgende controle. Pas goed op uzelf.", "I'm glad. Then I'll see you at the next check-up. Take care.", "Das freut mich. Dann sehen wir uns bei der nächsten Kontrolle. Passen Sie auf sich auf.", "Tant mieux. Alors à la prochaine visite. Prenez soin de vous."),
    "¿Desde cuándo duerme mal? ¿Le preocupa algo?": g("Sinds wanneer slaapt u slecht? Maakt u zich ergens zorgen over?", "Since when have you been sleeping badly? Is something worrying you?", "Seit wann schlafen Sie schlecht? Macht Ihnen etwas Sorgen?", "Depuis quand dormez-vous mal ? Quelque chose vous inquiète ?"),
    "Es muy común. ¿Mira el móvil antes de dormir?": g("Dat komt heel vaak voor. Kijkt u op uw telefoon voor het slapengaan?", "That's very common. Do you look at your phone before sleeping?", "Das ist sehr häufig. Schauen Sie vor dem Schlafen aufs Handy?", "C'est très courant. Vous regardez votre téléphone avant de dormir ?"),
    "Bueno, si empeora, vuelva. Cuídese.": g("Nou, als het erger wordt, komt u terug. Pas goed op uzelf.", "Well, if it gets worse, come back. Take care.", "Na ja, wenn es schlimmer wird, kommen Sie wieder. Passen Sie auf sich auf.", "Bon, si ça empire, revenez. Prenez soin de vous."),
    "Le propongo algo: una hora antes de dormir, nada de pantallas, y un paseo corto después de cenar. ¿Lo intentaría?": g("Ik stel iets voor: een uur voor het slapengaan geen schermen, en een kort ommetje na het eten. Zou u dat proberen?", "I suggest something: no screens an hour before bed, and a short walk after dinner. Would you try it?", "Ich schlage Ihnen etwas vor: eine Stunde vor dem Schlafen keine Bildschirme und nach dem Abendessen ein kurzer Spaziergang. Würden Sie das versuchen?", "Je vous propose quelque chose : pas d'écran une heure avant de dormir, et une petite promenade après le dîner. Vous essaieriez ?"),
    "Exacto. Y si en un mes no mejora, buscamos otras opciones juntos.": g("Precies. En als het over een maand niet beter is, zoeken we samen naar andere mogelijkheden.", "Exactly. And if it doesn't improve in a month, we'll look for other options together.", "Genau. Und wenn es in einem Monat nicht besser ist, suchen wir gemeinsam andere Möglichkeiten.", "Exactement. Et si ça ne va pas mieux dans un mois, on cherchera d'autres solutions ensemble."),
    "Piénselo. Cuídese.": g("Denkt u erover na. Pas goed op uzelf.", "Think about it. Take care.", "Denken Sie darüber nach. Passen Sie auf sich auf.", "Réfléchissez-y. Prenez soin de vous."),
    "¿Y fuera del trabajo? ¿Tiene a alguien con quien hablar, amigos, familia aquí?": g("En buiten het werk? Hebt u iemand om mee te praten, vrienden, familie hier?", "And outside work? Do you have someone to talk to, friends, family here?", "Und außerhalb der Arbeit? Haben Sie jemanden zum Reden, Freunde, Familie hier?", "Et en dehors du travail ? Vous avez quelqu'un à qui parler, des amis, de la famille ici ?"),
    "Eso es muy importante. Cuidar de la mente es tan importante como cuidar del cuerpo.": g("Dat is heel belangrijk. Zorgen voor je geest is net zo belangrijk als zorgen voor je lichaam.", "That's very important. Looking after your mind is as important as looking after your body.", "Das ist sehr wichtig. Für die Seele zu sorgen ist genauso wichtig wie für den Körper.", "C'est très important. Prendre soin de son esprit est aussi important que de prendre soin de son corps."),
    "Entiendo. Si lo necesita, aquí estamos. Cuídese.": g("Ik begrijp het. Als u het nodig hebt, zijn wij er. Pas goed op uzelf.", "I understand. If you need it, we're here. Take care.", "Ich verstehe. Wenn Sie es brauchen, sind wir da. Passen Sie auf sich auf.", "Je comprends. Si vous en avez besoin, nous sommes là. Prenez soin de vous."),
    "Muy bien. Nos vemos en un mes. Y recuerde: descansar también es parte del tratamiento.": g("Heel goed. We zien elkaar over een maand. En onthoud: rusten hoort ook bij de behandeling.", "Very good. See you in a month. And remember: resting is also part of the treatment.", "Sehr gut. Wir sehen uns in einem Monat. Und denken Sie daran: Ausruhen gehört auch zur Behandlung.", "Très bien. On se revoit dans un mois. Et rappelez-vous : se reposer fait aussi partie du traitement."),
    "Para eso estoy. Que descanse y cuídese mucho.": g("Daar ben ik voor. Rust goed uit en pas goed op uzelf.", "That's what I'm here for. Rest well and take good care.", "Dafür bin ich da. Ruhen Sie sich aus und passen Sie gut auf sich auf.", "C'est mon rôle. Reposez-vous bien et prenez bien soin de vous."),
    "Hasta el mes que viene. Cuídese.": g("Tot volgende maand. Pas goed op uzelf.", "See you next month. Take care.", "Bis nächsten Monat. Passen Sie auf sich auf.", "Au mois prochain. Prenez soin de vous."),
    "Buenos días. Gracias por volver para esta segunda entrevista. Le presento a Lucía, la jefa del equipo.": g("Goedemorgen. Bedankt dat u terug bent gekomen voor dit tweede gesprek. Dit is Lucía, de teamleider.", "Good morning. Thank you for coming back for this second interview. Let me introduce Lucía, the team leader.", "Guten Morgen. Danke, dass Sie zu diesem zweiten Gespräch wiedergekommen sind. Darf ich vorstellen: Lucía, die Teamleiterin.", "Bonjour. Merci de revenir pour ce deuxième entretien. Je vous présente Lucía, la cheffe d'équipe."),
    "El placer es nuestro. Siéntese, por favor.": g("Het genoegen is aan ons. Gaat u zitten.", "The pleasure is ours. Please sit down.", "Die Freude ist ganz auf unserer Seite. Setzen Sie sich, bitte.", "Tout le plaisir est pour nous. Asseyez-vous, je vous en prie."),
    "Hola... Bueno, hoy será breve. Gracias por venir, que tenga un buen día.": g("Hallo... Nou, het wordt vandaag kort. Bedankt voor uw komst, fijne dag.", "Hello... Well, today will be short. Thank you for coming, have a nice day.", "Hallo... Na ja, heute wird es kurz. Danke, dass Sie gekommen sind, schönen Tag noch.", "Bonjour... Bon, ce sera bref aujourd'hui. Merci d'être là, bonne journée."),
    "El puesto es de lunes a viernes, pero a veces hay que trabajar algún sábado. ¿Le supone un problema?": g("De functie is van maandag tot vrijdag, maar soms moet er op zaterdag gewerkt worden. Is dat een probleem voor u?", "The job is Monday to Friday, but sometimes you have to work on a Saturday. Is that a problem for you?", "Die Stelle ist von Montag bis Freitag, aber manchmal muss man samstags arbeiten. Ist das ein Problem für Sie?", "Le poste est du lundi au vendredi, mais il faut parfois travailler un samedi. Ça vous pose un problème ?"),
    "Por supuesto, lo planificamos con dos semanas de antelación.": g("Natuurlijk, we plannen het twee weken van tevoren.", "Of course, we plan it two weeks in advance.", "Natürlich, wir planen es zwei Wochen im Voraus.", "Bien sûr, nous le planifions deux semaines à l'avance."),
    "Entiendo. Bueno, gracias por su sinceridad. Le llamaremos. Que tenga un buen día.": g("Ik begrijp het. Nou, bedankt voor uw eerlijkheid. We bellen u. Fijne dag.", "I understand. Well, thank you for your honesty. We'll call you. Have a nice day.", "Ich verstehe. Na ja, danke für Ihre Ehrlichkeit. Wir rufen Sie an. Schönen Tag noch.", "Je comprends. Bon, merci pour votre franchise. Nous vous appellerons. Bonne journée."),
    "¿Cuáles son sus expectativas salariales?": g("Wat zijn uw salarisverwachtingen?", "What are your salary expectations?", "Was sind Ihre Gehaltsvorstellungen?", "Quelles sont vos prétentions salariales ?"),
    "Es una respuesta muy razonable. Está dentro de lo que ofrecemos.": g("Dat is een heel redelijk antwoord. Het valt binnen wat wij bieden.", "That's a very reasonable answer. It's within our range.", "Das ist eine sehr vernünftige Antwort. Das liegt im Rahmen dessen, was wir bieten.", "C'est une réponse très raisonnable. Ça correspond à ce que nous proposons."),
    "Ya... Bueno, gracias por venir. Le llamaremos. Que tenga un buen día.": g("Juist... Nou, bedankt voor uw komst. We bellen u. Fijne dag.", "I see... Well, thank you for coming. We'll call you. Have a nice day.", "Aha... Na ja, danke, dass Sie gekommen sind. Wir rufen Sie an. Schönen Tag noch.", "Je vois... Bon, merci d'être là. Nous vous appellerons. Bonne journée."),
    "Perfecto. Le daremos una respuesta antes del viernes. ¿Tiene alguna pregunta más?": g("Perfect. We geven u voor vrijdag antwoord. Hebt u nog vragen?", "Perfect. We'll give you an answer before Friday. Do you have any more questions?", "Perfekt. Wir geben Ihnen bis Freitag eine Antwort. Haben Sie noch Fragen?", "Parfait. Nous vous donnerons une réponse avant vendredi. Avez-vous d'autres questions ?"),
    "El uno del mes que viene. Gracias a usted. Hasta pronto y que tenga un buen día.": g("Op de eerste van volgende maand. U bedankt. Tot gauw en een fijne dag.", "On the first of next month. Thank you. See you soon and have a nice day.", "Am Ersten des nächsten Monats. Ich danke Ihnen. Bis bald und einen schönen Tag.", "Le premier du mois prochain. Merci à vous. À bientôt et bonne journée."),
    "Buenas tardes, le llamo de la empresa. Tengo buenas noticias: queremos ofrecerle el puesto.": g("Goedemiddag, ik bel u namens het bedrijf. Ik heb goed nieuws: we willen u de functie aanbieden.", "Good afternoon, I'm calling from the company. I have good news: we'd like to offer you the job.", "Guten Tag, ich rufe von der Firma an. Ich habe gute Nachrichten: Wir möchten Ihnen die Stelle anbieten.", "Bonjour, je vous appelle de la part de l'entreprise. J'ai une bonne nouvelle : nous voulons vous proposer le poste."),
    "¡Estupendo! Todo el equipo está muy contento con la decisión.": g("Geweldig! Het hele team is heel blij met de keuze.", "Excellent! The whole team is very happy with the choice.", "Wunderbar! Das ganze Team freut sich sehr über die Wahl.", "Formidable ! Toute l'équipe est très contente de cette décision."),
    "Bueno... le mando los detalles por correo. Que tenga una buena tarde.": g("Nou... ik stuur u de details per e-mail. Prettige middag.", "Well... I'll send you the details by email. Have a good afternoon.", "Na ja... ich schicke Ihnen die Details per E-Mail. Schönen Nachmittag noch.", "Bon... je vous envoie les détails par e-mail. Bon après-midi."),
    "El contrato es de seis meses de prueba y después indefinido. ¿Le parece bien?": g("Het contract is zes maanden proeftijd en daarna voor onbepaalde tijd. Vindt u dat goed?", "The contract is a six-month trial and then permanent. Is that all right with you?", "Der Vertrag hat sechs Monate Probezeit und ist danach unbefristet. Ist das in Ordnung für Sie?", "Le contrat comprend six mois d'essai, puis il est à durée indéterminée. Ça vous convient ?"),
    "Por supuesto, se lo envío hoy mismo.": g("Natuurlijk, ik stuur het u vandaag nog.", "Of course, I'll send it to you today.", "Natürlich, ich schicke ihn Ihnen noch heute.", "Bien sûr, je vous l'envoie aujourd'hui même."),
    "De acuerdo. Le mando los detalles. Que tenga una buena tarde.": g("Goed. Ik stuur u de details. Prettige middag.", "All right. I'll send you the details. Have a good afternoon.", "In Ordnung. Ich schicke Ihnen die Details. Schönen Nachmittag noch.", "D'accord. Je vous envoie les détails. Bon après-midi."),
    "Una cosa más: ¿podría empezar el día uno? Sé que es pronto.": g("Nog één ding: zou u op de eerste kunnen beginnen? Ik weet dat het snel is.", "One more thing: could you start on the first? I know it's soon.", "Noch etwas: Könnten Sie am Ersten anfangen? Ich weiß, das ist bald.", "Encore une chose : pourriez-vous commencer le premier ? Je sais que c'est tôt."),
    "¡Perfecto! Así coincide con la formación del nuevo equipo.": g("Perfect! Dan valt het samen met de training van het nieuwe team.", "Perfect! That way it coincides with the new team's training.", "Perfekt! Dann fällt es mit der Schulung des neuen Teams zusammen.", "Parfait ! Comme ça, ça coïncide avec la formation de la nouvelle équipe."),
    "Bueno, avíseme cuando lo sepa. Que tenga una buena tarde.": g("Nou, laat u het me weten als u het weet. Prettige middag.", "Well, let me know when you know. Have a good afternoon.", "Na ja, sagen Sie mir Bescheid, wenn Sie es wissen. Schönen Nachmittag noch.", "Bon, prévenez-moi quand vous saurez. Bon après-midi."),
    "Le confieso algo: en la primera entrevista me impresionó cómo habló de escuchar al cliente.": g("Ik moet u iets bekennen: in het eerste gesprek maakte het indruk op me hoe u sprak over luisteren naar de klant.", "I'll confess something: in the first interview I was impressed by how you talked about listening to the customer.", "Ich muss Ihnen etwas gestehen: Im ersten Gespräch hat mich beeindruckt, wie Sie darüber gesprochen haben, dem Kunden zuzuhören.", "Je vous avoue quelque chose : lors du premier entretien, j'ai été impressionné par votre façon de parler de l'écoute du client."),
    "Se nota. Estoy seguro de que va a encajar muy bien.": g("Dat merk je. Ik weet zeker dat u er goed bij past.", "It shows. I'm sure you'll fit in very well.", "Das merkt man. Ich bin sicher, dass Sie sehr gut ins Team passen.", "Ça se voit. Je suis sûr que vous allez très bien vous intégrer."),
    "De nada. Le mando los detalles. Que tenga una buena tarde.": g("Graag gedaan. Ik stuur u de details. Prettige middag.", "You're welcome. I'll send you the details. Have a good afternoon.", "Gern geschehen. Ich schicke Ihnen die Details. Schönen Nachmittag noch.", "De rien. Je vous envoie les détails. Bon après-midi."),
    "Le doy la bienvenida al equipo. Nos vemos el día uno a las nueve.": g("Welkom in het team. We zien elkaar op de eerste om negen uur.", "Welcome to the team. See you on the first at nine.", "Willkommen im Team. Wir sehen uns am Ersten um neun.", "Bienvenue dans l'équipe. Rendez-vous le premier à neuf heures."),
    "Hasta el día uno. Enhorabuena y que tenga muy buena tarde.": g("Tot de eerste. Gefeliciteerd en een hele prettige middag.", "See you on the first. Congratulations and have a very good afternoon.", "Bis zum Ersten. Herzlichen Glückwunsch und einen sehr schönen Nachmittag.", "Rendez-vous le premier. Félicitations et très bon après-midi."),
    "Hasta el día uno. Que tenga una buena tarde.": g("Tot de eerste. Prettige middag.", "See you on the first. Have a good afternoon.", "Bis zum Ersten. Schönen Nachmittag noch.", "Rendez-vous le premier. Bon après-midi."),
    "Buenos días. ¿En qué le puedo ayudar? Hoy tenemos algunos problemas con los trenes.": g("Goedemorgen. Waarmee kan ik u helpen? Vandaag zijn er wat problemen met de treinen.", "Good morning. How can I help you? We're having some problems with the trains today.", "Guten Morgen. Wie kann ich Ihnen helfen? Heute gibt es einige Probleme mit den Zügen.", "Bonjour. Comment puis-je vous aider ? Aujourd'hui, nous avons quelques problèmes avec les trains."),
    "Sí, lo siento mucho. Ha habido una avería en la vía.": g("Ja, het spijt me heel erg. Er is een storing op het spoor.", "Yes, I'm very sorry. There's been a fault on the line.", "Ja, das tut mir sehr leid. Es gab eine Störung auf der Strecke.", "Oui, je suis vraiment désolée. Il y a eu une panne sur la voie."),
    "¿Su tren? Bueno... mire las pantallas, por favor. Que tenga un buen día.": g("Uw trein? Nou... kijkt u op de schermen. Fijne dag.", "Your train? Well... please look at the screens. Have a nice day.", "Ihr Zug? Na ja... schauen Sie bitte auf die Anzeigen. Schönen Tag noch.", "Votre train ? Bon... regardez les écrans, s'il vous plaît. Bonne journée."),
    "Puede ir en el autobús que sale a las diez y media, o esperar al tren de la una. ¿Qué prefiere?": g("U kunt met de bus van half elf, of wachten op de trein van één uur. Wat hebt u liever?", "You can take the bus that leaves at half past ten, or wait for the one o'clock train. Which do you prefer?", "Sie können den Bus um halb elf nehmen oder auf den Zug um eins warten. Was ist Ihnen lieber?", "Vous pouvez prendre le bus de dix heures et demie, ou attendre le train de treize heures. Que préférez-vous ?"),
    "No, con su billete de tren puede subir al autobús sin pagar nada.": g("Nee, met uw treinkaartje kunt u zonder iets te betalen in de bus stappen.", "No, with your train ticket you can get on the bus without paying anything.", "Nein, mit Ihrer Zugfahrkarte können Sie ohne Aufpreis in den Bus steigen.", "Non, avec votre billet de train, vous pouvez monter dans le bus sans rien payer."),
    "Bueno, piénselo y vuelva cuando lo sepa. Que tenga un buen día.": g("Nou, denkt u erover na en kom terug als u het weet. Fijne dag.", "Well, think about it and come back when you know. Have a nice day.", "Na ja, überlegen Sie es sich und kommen Sie wieder, wenn Sie es wissen. Schönen Tag noch.", "Bon, réfléchissez et revenez quand vous saurez. Bonne journée."),
    "Además, por el retraso tiene derecho a que le devolvamos la mitad del precio. ¿Quiere solicitarlo?": g("Bovendien hebt u door de vertraging recht op terugbetaling van de helft van de prijs. Wilt u dat aanvragen?", "Also, because of the delay you're entitled to a refund of half the price. Would you like to apply for it?", "Außerdem haben Sie wegen der Verspätung Anspruch auf Erstattung des halben Preises. Möchten Sie das beantragen?", "De plus, à cause du retard, vous avez droit au remboursement de la moitié du prix. Voulez-vous le demander ?"),
    "Solo este formulario con su nombre y su número de cuenta. El dinero llega en una semana.": g("Alleen dit formulier met uw naam en rekeningnummer. Het geld komt binnen een week.", "Just this form with your name and account number. The money arrives within a week.", "Nur dieses Formular mit Ihrem Namen und Ihrer Kontonummer. Das Geld kommt innerhalb einer Woche.", "Juste ce formulaire avec votre nom et votre numéro de compte. L'argent arrive en une semaine."),
    "De acuerdo. Aquí tiene el horario del autobús. Que tenga un buen día.": g("Goed. Hier is de dienstregeling van de bus. Fijne dag.", "All right. Here's the bus timetable. Have a nice day.", "In Ordnung. Hier ist der Busfahrplan. Schönen Tag noch.", "D'accord. Voici les horaires du bus. Bonne journée."),
    "El autobús sale de la parada número cinco, justo enfrente de la estación. Perdone las molestias.": g("De bus vertrekt van halte nummer vijf, recht tegenover het station. Excuses voor het ongemak.", "The bus leaves from stop number five, right opposite the station. Sorry for the inconvenience.", "Der Bus fährt von Haltestelle Nummer fünf ab, direkt gegenüber vom Bahnhof. Entschuldigen Sie die Unannehmlichkeiten.", "Le bus part de l'arrêt numéro cinq, juste en face de la gare. Excusez-nous pour le désagrément."),
    "Gracias a usted por su paciencia. ¡Buen viaje y que tenga un buen día!": g("U bedankt voor uw geduld. Goede reis en een fijne dag!", "Thank you for your patience. Have a good trip and a nice day!", "Danke Ihnen für Ihre Geduld. Gute Reise und einen schönen Tag!", "Merci à vous pour votre patience. Bon voyage et bonne journée !"),
    "Que tenga un buen día.": g("Fijne dag.", "Have a nice day.", "Schönen Tag noch.", "Bonne journée."),
    "¡Vaya, nos volvemos a ver! ¿Qué tal el museo el otro día?": g("Kijk eens aan, we zien elkaar weer! Hoe was het museum laatst?", "Well, we meet again! How was the museum the other day?", "Na so was, wir sehen uns wieder! Wie war das Museum neulich?", "Tiens, on se revoit ! C'était comment, le musée, l'autre jour ?"),
    "¡Con mucho gusto! ¿A dónde va hoy?": g("Met plezier! Waar gaat u vandaag heen?", "With pleasure! Where are you going today?", "Sehr gern! Wohin wollen Sie heute?", "Avec plaisir ! Où allez-vous aujourd'hui ?"),
    "Me alegro. Bueno, tengo prisa. Que tenga un buen día.": g("Fijn. Nou, ik heb haast. Fijne dag.", "I'm glad. Well, I'm in a hurry. Have a nice day.", "Freut mich. Na ja, ich habe es eilig. Schönen Tag noch.", "Tant mieux. Bon, je suis pressé. Bonne journée."),
    "¿A la estación de Atocha? Normalmente se va por esta calle, pero hoy está cortada por obras.": g("Naar station Atocha? Normaal gaat u door deze straat, maar vandaag is hij afgesloten vanwege werkzaamheden.", "To Atocha station? Normally you go along this street, but today it's closed for roadworks.", "Zum Bahnhof Atocha? Normalerweise geht man durch diese Straße, aber heute ist sie wegen Bauarbeiten gesperrt.", "À la gare d'Atocha ? Normalement, on passe par cette rue, mais aujourd'hui elle est fermée pour travaux."),
    "El metro es más fácil: la línea uno, solo son tres paradas.": g("De metro is makkelijker: lijn één, het zijn maar drie haltes.", "The metro is easier: line one, it's only three stops.", "Die U-Bahn ist einfacher: Linie eins, es sind nur drei Stationen.", "Le métro, c'est plus simple : la ligne un, ce n'est que trois arrêts."),
    "Sí... Bueno, pregunte a otra persona. Que tenga un buen día.": g("Ja... Nou, vraagt u het aan iemand anders. Fijne dag.", "Yes... Well, ask someone else. Have a nice day.", "Ja... Na ja, fragen Sie jemand anderen. Schönen Tag noch.", "Oui... Bon, demandez à quelqu'un d'autre. Bonne journée."),
    "La entrada del metro está ahí, al lado de la farmacia. ¿Tiene ya una tarjeta de transporte?": g("De ingang van de metro is daar, naast de apotheek. Hebt u al een vervoerskaart?", "The metro entrance is there, next to the pharmacy. Do you already have a transport card?", "Der U-Bahn-Eingang ist dort, neben der Apotheke. Haben Sie schon eine Fahrkarte?", "L'entrée du métro est là, à côté de la pharmacie. Vous avez déjà une carte de transport ?"),
    "Sí, y si elige la de diez viajes le sale más barato.": g("Ja, en als u die van tien ritten kiest, is het goedkoper.", "Yes, and if you choose the ten-trip ticket, it's cheaper.", "Ja, und wenn Sie die Zehnerkarte nehmen, ist es billiger.", "Oui, et si vous choisissez celle de dix trajets, ça vous revient moins cher."),
    "Bueno, en la máquina la puede comprar. Que tenga un buen día.": g("Nou, bij de automaat kunt u er een kopen. Fijne dag.", "Well, you can buy one at the machine. Have a nice day.", "Na ja, am Automaten können Sie eine kaufen. Schönen Tag noch.", "Bon, vous pouvez en acheter une au distributeur. Bonne journée."),
    "Y cuando salga en Atocha, mire el jardín tropical que hay dentro. Merece la pena.": g("En als u in Atocha uitstapt, kijk dan naar de tropische tuin binnen. Die is de moeite waard.", "And when you get out at Atocha, look at the tropical garden inside. It's worth it.", "Und wenn Sie in Atocha aussteigen, schauen Sie sich den tropischen Garten drinnen an. Es lohnt sich.", "Et quand vous sortez à Atocha, regardez le jardin tropical à l'intérieur. Ça vaut le coup."),
    "¡Ja, ja! Un placer. Que tenga buen viaje y hasta la próxima.": g("Haha! Graag gedaan. Goede reis en tot de volgende keer.", "Ha ha! My pleasure. Have a good trip and until next time.", "Haha! Gern geschehen. Gute Reise und bis zum nächsten Mal.", "Ha ha ! Avec plaisir. Bon voyage et à la prochaine."),
    "¡Hola! ¿Qué tal? Hoy llevas mucho, ¿eh? ¿Una fiesta?": g("Hoi! Hoe gaat het? Je hebt vandaag veel bij je, hè? Een feestje?", "Hi! How are you? You've got a lot today, eh? A party?", "Hallo! Wie geht's? Du hast heute viel dabei, was? Eine Party?", "Salut ! Ça va ? Tu en prends beaucoup aujourd'hui, hein ? Une fête ?"),
    "¡Qué detalle! Seguro que le encanta.": g("Wat attent! Ze vindt het vast geweldig.", "How thoughtful! I'm sure she'll love it.", "Wie aufmerksam! Das gefällt ihr bestimmt.", "Quelle délicate attention ! Ça va sûrement lui plaire."),
    "Vale. Son cuarenta y dos euros. Que te vaya bien.": g("Oké. Dat is tweeënveertig euro. Het ga je goed.", "OK. That's forty-two euros. Cheers.", "Okay. Das macht zweiundvierzig Euro. Alles Gute.", "D'accord. Ça fait quarante-deux euros. Bonne continuation."),
    "Son cuarenta y dos euros con treinta. ¿Pagas con tarjeta?": g("Dat is tweeënveertig euro dertig. Betaal je met de kaart?", "That's forty-two euros thirty. Are you paying by card?", "Das macht zweiundvierzig Euro dreißig. Zahlst du mit Karte?", "Ça fait quarante-deux euros trente. Tu paies par carte ?"),
    "¡Uy, tienes razón! Perdona. Lo corrijo ahora mismo.": g("Oei, je hebt gelijk! Sorry. Ik verbeter het meteen.", "Oops, you're right! Sorry. I'll correct it right now.", "Hoppla, du hast recht! Entschuldige. Ich korrigiere es sofort.", "Oups, tu as raison ! Pardon. Je corrige tout de suite."),
    "Ahora sí: treinta y cinco euros con ochenta. Gracias por avisar, no todo el mundo lo hace.": g("Nu klopt het: vijfendertig euro tachtig. Bedankt dat je het zei, niet iedereen doet dat.", "Now it's right: thirty-five euros eighty. Thanks for saying, not everyone does.", "Jetzt stimmt's: fünfunddreißig Euro achtzig. Danke, dass du es gesagt hast, das macht nicht jeder.", "Maintenant, c'est bon : trente-cinq euros quatre-vingts. Merci de l'avoir dit, tout le monde ne le fait pas."),
    "Listo, ya está pagado. ¿Quieres una bolsa más? Llevas mucho.": g("Klaar, het is betaald. Wil je nog een tasje? Je hebt veel bij je.", "Done, it's paid. Do you want another bag? You've got a lot.", "Fertig, es ist bezahlt. Möchtest du noch eine Tüte? Du hast viel.", "C'est bon, c'est payé. Tu veux un sac de plus ? Tu en as beaucoup."),
    "Y toma, esta tarta pequeña te la regalo para la cumpleañera. ¡Felicidades de mi parte!": g("En hier, dit taartje krijg je van mij voor de jarige. Gefeliciteerd namens mij!", "And here, this little cake is a gift from me for the birthday girl. Happy birthday from me!", "Und hier, diesen kleinen Kuchen schenke ich dir für das Geburtstagskind. Herzlichen Glückwunsch von mir!", "Et tiens, ce petit gâteau, je te l'offre pour la reine de la fête. Joyeux anniversaire de ma part !"),
    "¡De nada! Que lo paséis muy bien. ¡Cuídate!": g("Graag gedaan! Veel plezier samen. Pas goed op jezelf!", "You're welcome! Have a great time. Take care!", "Gern geschehen! Viel Spaß euch. Pass auf dich auf!", "De rien ! Amusez-vous bien. Prends soin de toi !"),
    "Que te vaya bien.": g("Het ga je goed.", "Cheers.", "Alles Gute.", "Bonne continuation."),
    "Buenas tardes. Perdone que le haga esperar. ¿Tiene una reserva?": g("Goedemiddag. Sorry dat u moest wachten. Hebt u een reservering?", "Good afternoon. Sorry to keep you waiting. Do you have a reservation?", "Guten Tag. Entschuldigen Sie, dass Sie warten mussten. Haben Sie eine Reservierung?", "Bonjour. Excusez-moi de vous avoir fait attendre. Vous avez une réservation ?"),
    "A ver... Ay, lo siento mucho. Esa habitación todavía no está lista.": g("Even kijken... O, het spijt me heel erg. Die kamer is nog niet klaar.", "Let's see... Oh, I'm very sorry. That room isn't ready yet.", "Mal sehen... Oh, das tut mir sehr leid. Das Zimmer ist noch nicht fertig.", "Voyons... Oh, je suis vraiment désolée. Cette chambre n'est pas encore prête."),
    "¿A qué nombre? Bueno... cuando lo tenga, me avisa. Que tenga una buena tarde.": g("Op welke naam? Nou... als u het weet, laat u het me weten. Prettige middag.", "In what name? Well... when you have it, let me know. Have a good afternoon.", "Auf welchen Namen? Na ja... wenn Sie ihn haben, sagen Sie Bescheid. Schönen Nachmittag noch.", "À quel nom ? Bon... quand vous l'aurez, dites-le-moi. Bon après-midi."),
    "La limpieza va con retraso. Tardará una hora más. ¿Quiere esperar o le doy otra habitación?": g("De schoonmaak loopt achter. Het duurt nog een uur. Wilt u wachten of geef ik u een andere kamer?", "The cleaning is running late. It'll take another hour. Would you like to wait or shall I give you another room?", "Die Reinigung ist im Verzug. Es dauert noch eine Stunde. Möchten Sie warten oder soll ich Ihnen ein anderes Zimmer geben?", "Le ménage a du retard. Ça prendra encore une heure. Voulez-vous attendre ou je vous donne une autre chambre ?"),
    "Por supuesto. Se las guardamos en recepción.": g("Natuurlijk. We bewaren ze bij de receptie.", "Of course. We'll keep them at reception.", "Natürlich. Wir bewahren sie an der Rezeption auf.", "Bien sûr. Nous les gardons à la réception."),
    "Bueno, avíseme cuando lo decida. Que tenga una buena tarde.": g("Nou, laat u het me weten als u het besloten hebt. Prettige middag.", "Well, let me know when you decide. Have a good afternoon.", "Na ja, sagen Sie mir Bescheid, wenn Sie sich entschieden haben. Schönen Nachmittag noch.", "Bon, dites-le-moi quand vous aurez décidé. Bon après-midi."),
    "Como disculpa, le invitamos a una bebida en la terraza. ¿Le apetece?": g("Als excuus bieden we u een drankje aan op het terras. Hebt u daar zin in?", "As an apology, we'd like to offer you a drink on the terrace. Would you like that?", "Als Entschuldigung laden wir Sie zu einem Getränk auf der Terrasse ein. Hätten Sie Lust?", "Pour nous excuser, nous vous offrons une boisson sur la terrasse. Ça vous dit ?"),
    "Ahora se lo llevan. Le aviso en cuanto esté la habitación.": g("Het wordt zo gebracht. Ik laat het u weten zodra de kamer klaar is.", "It'll be brought to you now. I'll let you know as soon as the room is ready.", "Er wird Ihnen gleich gebracht. Ich sage Ihnen Bescheid, sobald das Zimmer fertig ist.", "On vous l'apporte. Je vous préviens dès que la chambre est prête."),
    "Bueno, la terraza está a la derecha. Que tenga una buena tarde.": g("Nou, het terras is rechts. Prettige middag.", "Well, the terrace is on the right. Have a good afternoon.", "Na ja, die Terrasse ist rechts. Schönen Nachmittag noch.", "Bon, la terrasse est à droite. Bon après-midi."),
    "Ya está lista. Habitación 305, con vistas al mar. Siento mucho la espera.": g("Hij is klaar. Kamer 305, met uitzicht op zee. Het spijt me heel erg van het wachten.", "It's ready. Room 305, with a sea view. I'm very sorry about the wait.", "Es ist fertig. Zimmer 305, mit Meerblick. Die Wartezeit tut mir sehr leid.", "Elle est prête. Chambre 305, avec vue sur la mer. Je suis vraiment désolée pour l'attente."),
    "Gracias a usted por su paciencia. ¡Que descanse y que pase una buena noche!": g("U bedankt voor uw geduld. Rust lekker uit en een prettige avond!", "Thank you for your patience. Rest well and have a good evening!", "Danke Ihnen für Ihre Geduld. Ruhen Sie sich gut aus, schönen Abend!", "Merci à vous pour votre patience. Reposez-vous bien et bonne soirée !"),
    "Buenos días, Museo de la Ciudad. Le atiende Pablo. ¿En qué puedo ayudarle?": g("Goedemorgen, Stadsmuseum. U spreekt met Pablo. Waarmee kan ik u helpen?", "Good morning, City Museum. Pablo speaking. How can I help you?", "Guten Morgen, Stadtmuseum. Sie sprechen mit Pablo. Wie kann ich Ihnen helfen?", "Bonjour, Musée de la Ville. Pablo à l'appareil. Comment puis-je vous aider ?"),
    "¡Estupendo! ¿Para qué día sería?": g("Geweldig! Voor welke dag zou dat zijn?", "Great! For which day would that be?", "Wunderbar! Für welchen Tag wäre das?", "Formidable ! Ce serait pour quel jour ?"),
    "¿Una visita? Bueno... mire nuestra web, por favor. Que tenga un buen día.": g("Een bezoek? Nou... kijkt u op onze website. Fijne dag.", "A visit? Well... please look at our website. Have a nice day.", "Ein Besuch? Na ja... schauen Sie bitte auf unsere Website. Schönen Tag noch.", "Une visite ? Bon... regardez notre site, s'il vous plaît. Bonne journée."),
    "¿El jueves que viene? Lo siento, ese día es festivo y el museo está cerrado.": g("Volgende donderdag? Het spijt me, dat is een feestdag en dan is het museum dicht.", "Next Thursday? I'm sorry, that day is a public holiday and the museum is closed.", "Nächsten Donnerstag? Tut mir leid, das ist ein Feiertag und das Museum ist geschlossen.", "Jeudi prochain ? Désolé, c'est un jour férié et le musée est fermé."),
    "El viernes a las once hay guía en español. Es lento y muy claro, perfecto para extranjeros.": g("Vrijdag om elf uur is er een gids in het Spaans. Hij praat langzaam en heel duidelijk, perfect voor buitenlanders.", "On Friday at eleven there's a guide in Spanish. He speaks slowly and very clearly, perfect for foreigners.", "Am Freitag um elf gibt es eine Führung auf Spanisch. Der Führer spricht langsam und sehr deutlich, perfekt für Ausländer.", "Vendredi à onze heures, il y a un guide en espagnol. Il parle lentement et très clairement, parfait pour les étrangers."),
    "Bueno, llame otro día y lo miramos. Que tenga un buen día.": g("Nou, belt u een andere dag, dan kijken we. Fijne dag.", "Well, call another day and we'll look. Have a nice day.", "Na ja, rufen Sie an einem anderen Tag an, dann schauen wir. Schönen Tag noch.", "Bon, rappelez un autre jour et on regarde. Bonne journée."),
    "¿El grupo son estudiantes? Para estudiantes la entrada cuesta la mitad.": g("Bestaat de groep uit studenten? Voor studenten kost de toegang de helft.", "Are they students? Students get in for half price.", "Sind es Studenten in der Gruppe? Für Studenten kostet der Eintritt die Hälfte.", "Le groupe, ce sont des étudiants ? Pour les étudiants, l'entrée coûte moitié prix."),
    "Sí, por favor. Entonces le apunto: viernes a las once, doce personas.": g("Ja, graag. Dan noteer ik: vrijdag om elf uur, twaalf personen.", "Yes, please. Then I'll write it down: Friday at eleven, twelve people.", "Ja, bitte. Dann notiere ich: Freitag um elf, zwölf Personen.", "Oui, s'il vous plaît. Alors je note : vendredi à onze heures, douze personnes."),
    "Bueno, pregúntelo y me llama. Que tenga un buen día.": g("Nou, vraagt u het na en belt u me. Fijne dag.", "Well, ask and call me back. Have a nice day.", "Na ja, fragen Sie nach und rufen Sie mich an. Schönen Tag noch.", "Bon, renseignez-vous et rappelez-moi. Bonne journée."),
    "Perfecto. Le envío la confirmación por correo. ¿Me da su dirección de email?": g("Perfect. Ik stuur u de bevestiging per e-mail. Mag ik uw e-mailadres?", "Perfect. I'll send you the confirmation by email. Could you give me your email address?", "Perfekt. Ich schicke Ihnen die Bestätigung per E-Mail. Würden Sie mir Ihre E-Mail-Adresse geben?", "Parfait. Je vous envoie la confirmation par e-mail. Vous me donnez votre adresse e-mail ?"),
    "Apuntado. Hasta el viernes y que tenga un buen día.": g("Genoteerd. Tot vrijdag en een fijne dag.", "Noted. See you on Friday and have a nice day.", "Notiert. Bis Freitag und einen schönen Tag.", "C'est noté. À vendredi et bonne journée."),
    "De acuerdo. Hasta el viernes.": g("Goed. Tot vrijdag.", "All right. See you on Friday.", "In Ordnung. Bis Freitag.", "D'accord. À vendredi."),
    "Ay, lo siento mucho. ¿Le duele al masticar o también sin hacer nada?": g("O, wat vervelend. Doet het pijn bij het kauwen of ook als u niets doet?", "Oh, I'm so sorry. Does it hurt when you chew or also when you're not doing anything?", "Oh, das tut mir leid. Tut es beim Kauen weh oder auch, wenn Sie nichts machen?", "Oh, je suis désolée. Ça vous fait mal quand vous mâchez ou aussi sans rien faire ?"),
    "¿Dolor? Bueno... llame cuando pueda explicarme más. Que tenga un buen día.": g("Pijn? Nou... belt u als u het beter kunt uitleggen. Fijne dag.", "Pain? Well... call when you can explain more. Have a nice day.", "Schmerzen? Na ja... rufen Sie an, wenn Sie mehr erklären können. Schönen Tag noch.", "Mal ? Bon... rappelez quand vous pourrez m'en dire plus. Bonne journée."),
    "Entonces es urgente. Tenía usted cita el viernes, pero el doctor puede verle hoy a las cuatro. ¿Le va bien?": g("Dan is het dringend. U had vrijdag een afspraak, maar de dokter kan u vandaag om vier uur zien. Komt dat u uit?", "Then it's urgent. You had an appointment on Friday, but the doctor can see you today at four. Does that suit you?", "Dann ist es dringend. Sie hatten am Freitag einen Termin, aber der Arzt kann Sie heute um vier sehen. Passt Ihnen das?", "Alors c'est urgent. Vous aviez rendez-vous vendredi, mais le docteur peut vous voir aujourd'hui à seize heures. Ça vous va ?"),
    "Muy bien. Entonces anulo la cita del viernes, ¿de acuerdo?": g("Heel goed. Dan zeg ik de afspraak van vrijdag af, goed?", "Very well. Then I'll cancel Friday's appointment, OK?", "Sehr gut. Dann sage ich den Termin am Freitag ab, einverstanden?", "Très bien. Alors j'annule le rendez-vous de vendredi, d'accord ?"),
    "Bueno, si puede venir, venga. Que tenga un buen día.": g("Nou, als u kunt komen, komt u maar. Fijne dag.", "Well, if you can come, come. Have a nice day.", "Na ja, wenn Sie kommen können, kommen Sie. Schönen Tag noch.", "Bon, si vous pouvez venir, venez. Bonne journée."),
    "Mientras tanto, ¿ha tomado algo para el dolor?": g("Hebt u in de tussentijd iets tegen de pijn genomen?", "In the meantime, have you taken anything for the pain?", "Haben Sie in der Zwischenzeit etwas gegen die Schmerzen genommen?", "En attendant, vous avez pris quelque chose contre la douleur ?"),
    "Bien. No coma nada muy frío ni muy caliente hasta la cita.": g("Goed. Eet tot de afspraak niets wat heel koud of heel warm is.", "Good. Don't eat anything very cold or very hot until the appointment.", "Gut. Essen Sie bis zum Termin nichts sehr Kaltes oder sehr Heißes.", "Bien. Ne mangez rien de très froid ni de très chaud avant le rendez-vous."),
    "Bueno, venga a las cuatro. Que tenga un buen día.": g("Nou, komt u om vier uur. Fijne dag.", "Well, come at four. Have a nice day.", "Na ja, kommen Sie um vier. Schönen Tag noch.", "Bon, venez à seize heures. Bonne journée."),
    "Muy bien. Hasta las cuatro. Y si el dolor empeora antes, llame enseguida.": g("Goed. Tot vier uur. En als de pijn eerder erger wordt, belt u meteen.", "Very well. See you at four. And if the pain gets worse before then, call straight away.", "Sehr gut. Bis um vier. Und wenn die Schmerzen vorher schlimmer werden, rufen Sie sofort an.", "Très bien. À seize heures. Et si la douleur empire avant, appelez tout de suite."),
    "De nada. Que se mejore. ¡Hasta luego!": g("Graag gedaan. Beterschap. Tot straks!", "You're welcome. Get well soon. See you later!", "Gern geschehen. Gute Besserung. Bis später!", "De rien. Bon rétablissement. À tout à l'heure !"),
    "Hasta luego.": g("Tot straks.", "See you later.", "Bis später.", "À tout à l'heure."),
    // herstelvragen en emotie
    "¡Hola! ¿Y cómo te llamas tú?": g("Hoi! En hoe heet jij?", "Hi! And what's your name?", "Hallo! Und wie heißt du?", "Salut ! Et toi, comment tu t'appelles ?"),
    "¿Holanda? ¡Qué bien! ¿Y de qué ciudad eres?": g("Nederland? Leuk! En uit welke stad kom je?", "The Netherlands? Nice! And which city are you from?", "Holland? Schön! Und aus welcher Stadt kommst du?", "Les Pays-Bas ? Super ! Et tu viens de quelle ville ?"),
    "¿Nada especial? Seguro que hay algo que te gusta. ¿Deporte, música, cocinar?": g("Niets bijzonders? Er is vast iets wat je leuk vindt. Sport, muziek, koken?", "Nothing special? There must be something you like. Sport, music, cooking?", "Nichts Besonderes? Bestimmt gibt es etwas, das du magst. Sport, Musik, Kochen?", "Rien de spécial ? Il y a sûrement quelque chose que tu aimes. Le sport, la musique, la cuisine ?"),
    "¡Hola! Perdona, no he oído tu nombre. ¿Cómo te llamas?": g("Hoi! Sorry, ik heb je naam niet gehoord. Hoe heet je?", "Hi! Sorry, I didn't catch your name. What's your name?", "Hallo! Entschuldige, ich habe deinen Namen nicht gehört. Wie heißt du?", "Salut ! Pardon, je n'ai pas entendu ton prénom. Comment tu t'appelles ?"),
    "¡Holanda! ¿Y de qué parte? Me encantaría conocerla.": g("Nederland! En uit welk deel? Ik zou het graag eens zien.", "The Netherlands! And which part? I'd love to visit.", "Holland! Und aus welcher Gegend? Ich würde es gern kennenlernen.", "Les Pays-Bas ! Et de quelle région ? J'adorerais les découvrir."),
    "¿Todo bien? Cuéntame un poco más. ¿Qué sitio te ha gustado más?": g("Alles goed? Vertel eens wat meer. Welke plek vond je het mooist?", "All good? Tell me a bit more. Which place have you liked most?", "Alles gut? Erzähl ein bisschen mehr. Welcher Ort hat dir am besten gefallen?", "Tout va bien ? Raconte-moi un peu plus. Quel endroit t'a le plus plu ?"),
    "No hay presión, ¿eh? Pero el mercadillo es muy bonito. ¿Te apetece venir el sábado?": g("Geen druk hoor! Maar de markt is heel leuk. Heb je zin om zaterdag te komen?", "No pressure! But the market is really nice. Do you fancy coming on Saturday?", "Kein Druck, ja? Aber der Flohmarkt ist sehr schön. Hast du Lust, am Samstag zu kommen?", "Pas de pression, hein ? Mais le marché est très joli. Ça te dit de venir samedi ?"),
    "¿Sí? ¿Y cómo viniste, en metro o andando?": g("Ja? En hoe ben je gekomen, met de metro of lopend?", "Yes? And how did you get here, by metro or on foot?", "Ja? Und wie bist du gekommen, mit der U-Bahn oder zu Fuß?", "Oui ? Et tu as pris le métro ou tu as marché ?"),
    "¿Solo bien? ¡Cuéntame del curso! ¿Cuántas clases has tenido ya?": g("Alleen maar goed? Vertel over de cursus! Hoeveel lessen heb je al gehad?", "Just fine? Tell me about the course! How many classes have you had already?", "Nur gut? Erzähl vom Kurs! Wie viele Stunden hattest du schon?", "Juste bien ? Parle-moi du cours ! Tu as déjà eu combien de leçons ?"),
    "¿No? Bueno, es normal al principio. ¿Te gustaría probar con un libro fácil?": g("Nee? Nou, dat is normaal in het begin. Zou je het met een makkelijk boek willen proberen?", "No? Well, that's normal at first. Would you like to try an easy book?", "Nein? Na ja, das ist am Anfang normal. Möchtest du es mit einem leichten Buch versuchen?", "Non ? Bon, c'est normal au début. Tu aimerais essayer avec un livre facile ?"),
    "¿Vale y ya está? ¡Venga, que es un regalo! ¿Me cuentas qué te parece después?": g("Oké en dat is het? Kom op, het is een cadeau! Vertel je me daarna wat je ervan vindt?", "OK and that's it? Come on, it's a present! Will you tell me what you think afterwards?", "Okay und das war's? Komm schon, das ist ein Geschenk! Erzählst du mir danach, wie du es findest?", "D'accord et c'est tout ? Allez, c'est un cadeau ! Tu me diras ce que tu en penses après ?"),
    "¿Solo bien? ¡Venga, cuéntame más! ¿Lo entendiste todo?": g("Alleen maar goed? Kom op, vertel meer! Begreep je alles?", "Just fine? Come on, tell me more! Did you understand everything?", "Nur gut? Komm, erzähl mehr! Hast du alles verstanden?", "Juste bien ? Allez, raconte-moi ! Tu as tout compris ?"),
    "¿A veces? ¿Y qué es lo que más echas de menos?": g("Soms? En wat mis je het meest?", "Sometimes? And what do you miss most?", "Manchmal? Und was vermisst du am meisten?", "Parfois ? Et qu'est-ce qui te manque le plus ?"),
    "Difícil, sí... ¿Qué es lo que más te cuesta?": g("Moeilijk, ja... Wat vind je het lastigst?", "Hard, yes... What do you find hardest?", "Schwierig, ja... Was fällt dir am schwersten?", "Difficile, oui... Qu'est-ce qui est le plus dur pour toi ?"),
    "¿Quizás? Me haría mucha ilusión, de verdad. ¿Vendrías?": g("Misschien? Ik zou het echt heel leuk vinden. Zou je komen?", "Maybe? I'd really love it, honestly. Would you come?", "Vielleicht? Ich würde mich wirklich sehr freuen. Würdest du kommen?", "Peut-être ? Ça me ferait vraiment plaisir. Tu viendrais ?"),
    "Lo digo de corazón, ¿eh? ¿Tú cómo te sientes aquí?": g("Ik meen het echt, hoor! Hoe voel jij je hier?", "I really mean it! How do you feel here?", "Ich meine das von Herzen! Wie fühlst du dich hier?", "Je le dis du fond du cœur, hein ! Et toi, comment tu te sens ici ?"),
    "¿A Toledo? ¿Quiere un billete?": g("Naar Toledo? Wilt u een kaartje?", "To Toledo? Would you like a ticket?", "Nach Toledo? Möchten Sie eine Fahrkarte?", "Pour Tolède ? Vous voulez un billet ?"),
    "Perdone, ¿sí qué? ¿Solo ida o ida y vuelta?": g("Pardon, ja... wat bedoelt u? Enkele reis of retour?", "Sorry, yes to what? Single or return?", "Entschuldigung, ja – was denn? Einfach oder hin und zurück?", "Pardon, oui... mais quoi ? Aller simple ou aller-retour ?"),
    "¿Le queda claro? Andén tres, ¿de acuerdo?": g("Is het duidelijk? Spoor drie, goed?", "Is that clear? Platform three, OK?", "Ist das klar? Gleis drei, in Ordnung?", "C'est clair ? Quai trois, d'accord ?"),
    "¿A Toledo? ¿Le preparo un billete?": g("Naar Toledo? Zal ik een kaartje voor u klaarmaken?", "To Toledo? Shall I prepare a ticket for you?", "Nach Toledo? Soll ich Ihnen eine Fahrkarte fertig machen?", "Pour Tolède ? Je vous prépare un billet ?"),
    "¡Qué bien! ¿Y qué quiere ver en Toledo?": g("Wat leuk! En wat wilt u in Toledo zien?", "How nice! And what do you want to see in Toledo?", "Wie schön! Und was möchten Sie in Toledo sehen?", "Super ! Et qu'est-ce que vous voulez voir à Tolède ?"),
    "Si quiere, le ayudo a decidir. ¿Cuánto tiempo piensa quedarse?": g("Als u wilt, help ik u kiezen. Hoe lang denkt u te blijven?", "If you like, I'll help you decide. How long are you thinking of staying?", "Wenn Sie wollen, helfe ich Ihnen bei der Entscheidung. Wie lange möchten Sie bleiben?", "Si vous voulez, je vous aide à décider. Vous pensez rester combien de temps ?"),
    "De nada. ¿Conoce el mazapán? Es el dulce típico de Toledo.": g("Graag gedaan. Kent u marsepein? Dat is het typische snoepgoed van Toledo.", "You're welcome. Do you know marzipan? It's Toledo's typical sweet.", "Gern geschehen. Kennen Sie Marzipan? Das ist die typische Süßigkeit aus Toledo.", "De rien. Vous connaissez la pâte d'amande ? C'est la douceur typique de Tolède."),
    "¿Su tren? ¿A qué hora salía y a dónde?": g("Uw trein? Hoe laat zou hij vertrekken en waarheen?", "Your train? What time was it leaving and where to?", "Ihr Zug? Um wie viel Uhr sollte er fahren und wohin?", "Votre train ? Il partait à quelle heure et pour où ?"),
    "¿Tiene prisa? Así le puedo recomendar la mejor opción.": g("Hebt u haast? Dan kan ik u de beste mogelijkheid aanraden.", "Are you in a hurry? Then I can recommend the best option.", "Haben Sie es eilig? Dann kann ich Ihnen die beste Möglichkeit empfehlen.", "Vous avez peu de temps ? Comme ça, je peux vous conseiller la meilleure option."),
    "¿Seguro? Es la mitad del precio y solo hay que rellenar un papel.": g("Zeker weten? Het is de helft van de prijs en u hoeft maar één formulier in te vullen.", "Are you sure? It's half the price and you only have to fill in one form.", "Sind Sie sicher? Es ist der halbe Preis und Sie müssen nur ein Formular ausfüllen.", "Vraiment ? C'est la moitié du prix et il suffit de remplir un papier."),
    "¿Le queda claro dónde está la parada? ¿Necesita algo más?": g("Is het duidelijk waar de halte is? Hebt u nog iets nodig?", "Is it clear where the stop is? Do you need anything else?", "Ist klar, wo die Haltestelle ist? Brauchen Sie noch etwas?", "Vous voyez où est l'arrêt ? Vous avez besoin d'autre chose ?"),
    "¿Un museo? ¿Cuál busca? Hay varios por aquí.": g("Een museum? Welk zoekt u? Er zijn er hier verschillende.", "A museum? Which one are you looking for? There are several around here.", "Ein Museum? Welches suchen Sie? Hier gibt es mehrere.", "Un musée ? Lequel cherchez-vous ? Il y en a plusieurs par ici."),
    "¿Lo ha entendido? Si quiere, se lo repito.": g("Hebt u het begrepen? Als u wilt, herhaal ik het.", "Did you understand? If you like, I'll repeat it.", "Haben Sie es verstanden? Wenn Sie wollen, wiederhole ich es.", "Vous avez compris ? Si vous voulez, je vous le répète."),
    "¡Buena idea! ¿Le gusta caminar?": g("Goed idee! Loopt u graag?", "Good idea! Do you like walking?", "Gute Idee! Gehen Sie gern zu Fuß?", "Bonne idée ! Vous aimez marcher ?"),
    "¿Un museo? ¿Busca el Prado, quizás?": g("Een museum? Zoekt u misschien het Prado?", "A museum? Are you looking for the Prado, perhaps?", "Ein Museum? Suchen Sie vielleicht den Prado?", "Un musée ? Vous cherchez le Prado, peut-être ?"),
    "¿Sí? ¡Qué bien! ¿Y cuándo llegó?": g("Ja? Wat leuk! En wanneer bent u aangekomen?", "Yes? How nice! And when did you arrive?", "Ja? Wie schön! Und wann sind Sie angekommen?", "Oui ? Super ! Et vous êtes là depuis quand ?"),
    "¿A veces? ¿Y qué tipo de libros prefiere?": g("Soms? En wat voor boeken leest u het liefst?", "Sometimes? And what kind of books do you prefer?", "Manchmal? Und welche Art von Büchern lesen Sie am liebsten?", "Parfois ? Et quel genre de livres préférez-vous ?"),
    "De nada. ¿Le apetece pasar a la librería algún día?": g("Graag gedaan. Hebt u zin om een keer langs te komen in de boekwinkel?", "You're welcome. Would you like to drop by the bookshop some day?", "Gern geschehen. Hätten Sie Lust, mal in der Buchhandlung vorbeizukommen?", "De rien. Ça vous dirait de passer à la librairie un de ces jours ?"),
    "¿Solo bien? ¡Si es precioso! ¿Cuánto tiempo estuvo allí?": g("Alleen maar goed? Het is prachtig! Hoe lang bent u er geweest?", "Just fine? It's beautiful! How long were you there?", "Nur gut? Es ist doch wunderschön! Wie lange waren Sie dort?", "Juste bien ? C'est magnifique ! Vous y avez passé combien de temps ?"),
    "Sí, es un fastidio. ¿Prefiere ir andando por otro camino o en metro?": g("Ja, het is vervelend. Gaat u liever lopend via een andere weg, of met de metro?", "Yes, it's a nuisance. Would you rather walk another way or take the metro?", "Ja, das ist ärgerlich. Gehen Sie lieber einen anderen Weg zu Fuß oder nehmen Sie die U-Bahn?", "Oui, c'est embêtant. Vous préférez y aller à pied par un autre chemin ou en métro ?"),
    "¿No? No se preocupe, es muy fácil comprarla. ¿Sabe usar la máquina?": g("Nee? Maakt u zich geen zorgen, hij is heel makkelijk te kopen. Weet u hoe de automaat werkt?", "No? Don't worry, it's very easy to buy. Do you know how to use the machine?", "Nein? Keine Sorge, die kann man ganz leicht kaufen. Wissen Sie, wie der Automat funktioniert?", "Non ? Ne vous inquiétez pas, c'est très facile à acheter. Vous savez utiliser le distributeur ?"),
    "De verdad, merece la pena. ¿Le gustan las plantas?": g("Echt, het is de moeite waard. Houdt u van planten?", "Really, it's worth it. Do you like plants?", "Wirklich, es lohnt sich. Mögen Sie Pflanzen?", "Vraiment, ça vaut le coup. Vous aimez les plantes ?"),
    "¿Un hotel? ¿Cuál? Hay muchos en la ciudad.": g("Een hotel? Welk? Er zijn er veel in de stad.", "A hotel? Which one? There are lots in the city.", "Ein Hotel? Welches? In der Stadt gibt es viele.", "Un hôtel ? Lequel ? Il y en a beaucoup en ville."),
    "¡Mejor así! ¿Quieres saber cuánto tardamos?": g("Des te beter! Wil je weten hoe lang we erover doen?", "All the better! Do you want to know how long it'll take?", "Umso besser! Willst du wissen, wie lange wir brauchen?", "Tant mieux ! Tu veux savoir combien de temps on met ?"),
    "Gracias. ¿Necesitas cambio?": g("Dank je. Heb je wisselgeld nodig?", "Thanks. Do you need change?", "Danke. Brauchst du Wechselgeld?", "Merci. Tu as besoin de monnaie ?"),
    "¿Qué hotel, perdona? Dime la calle y te llevo.": g("Welk hotel, sorry? Zeg me de straat en ik breng je.", "Which hotel, sorry? Tell me the street and I'll take you.", "Welches Hotel, entschuldige? Sag mir die Straße und ich bringe dich hin.", "Quel hôtel, pardon ? Dis-moi la rue et je t'emmène."),
    "¿Primera vez? ¿Y qué te parece la ciudad hasta ahora?": g("Eerste keer? En wat vind je tot nu toe van de stad?", "First time? And what do you think of the city so far?", "Zum ersten Mal? Und wie findest du die Stadt bis jetzt?", "Première fois ? Et qu'est-ce que tu penses de la ville jusqu'ici ?"),
    "Sí... es duro estar lejos. ¿Tú también tienes la familia lejos?": g("Ja... het is zwaar om ver weg te zijn. Woont jouw familie ook ver weg?", "Yes... it's hard being far away. Is your family far away too?", "Ja... es ist hart, weit weg zu sein. Ist deine Familie auch weit weg?", "Oui... c'est dur d'être loin. Ta famille aussi est loin ?"),
    "Gracias. Oye, ¿te ha gustado la charla?": g("Dank je. Zeg, vond je het een leuk gesprek?", "Thanks. Hey, did you enjoy the chat?", "Danke. Du, hat dir das Gespräch gefallen?", "Merci. Dis, ça t'a plu, notre discussion ?"),
    "¿Sí? ¿A qué hora sale tu vuelo?": g("Ja? Hoe laat vertrekt je vlucht?", "Yes? What time does your flight leave?", "Ja? Um wie viel Uhr geht dein Flug?", "Oui ? Ton vol part à quelle heure ?"),
    "No te preocupes, llegamos a tiempo. ¿Confías en mí?": g("Rustig maar, we zijn op tijd. Vertrouw je me?", "Don't worry, we'll make it on time. Do you trust me?", "Keine Sorge, wir sind rechtzeitig da. Vertraust du mir?", "T'inquiète, on arrive à l'heure. Tu me fais confiance ?"),
    "¿Familia? ¡Qué bonito! ¿Vas a ver a tus padres?": g("Familie? Wat mooi! Ga je naar je ouders?", "Family? How lovely! Are you going to see your parents?", "Familie? Wie schön! Besuchst du deine Eltern?", "La famille ? C'est beau ! Tu vas voir tes parents ?"),
    "Gracias. ¿Has llegado a tiempo, eh? ¿Te ha gustado la ruta?": g("Dank je. Je bent op tijd, hè? Vond je het een goede route?", "Thanks. You made it on time, eh? Did you like the route?", "Danke. Rechtzeitig angekommen, was? Hat dir die Strecke gefallen?", "Merci. Tu es à l'heure, hein ? L'itinéraire t'a plu ?"),
    "¿Solo bien? ¡Cuéntame! ¿Cómo estaban tus padres?": g("Alleen maar goed? Vertel! Hoe was het met je ouders?", "Just fine? Tell me! How were your parents?", "Nur gut? Erzähl! Wie ging es deinen Eltern?", "Juste bien ? Raconte ! Comment allaient tes parents ?"),
    "Sí, después de diez años... ¿Tú qué piensas? ¿Es una buena idea?": g("Ja, na tien jaar... Wat denk jij? Is het een goed idee?", "Yes, after ten years... What do you think? Is it a good idea?", "Ja, nach zehn Jahren... Was meinst du? Ist das eine gute Idee?", "Oui, après dix ans... Qu'est-ce que tu en penses ? C'est une bonne idée ?"),
    "¿Nada? Seguro que algo hiciste. ¿Un curso, un deporte, los vecinos?": g("Niets? Je hebt vast iets gedaan. Een cursus, een sport, de buren?", "Nothing? You must have done something. A course, a sport, the neighbours?", "Nichts? Bestimmt hast du etwas gemacht. Einen Kurs, einen Sport, die Nachbarn?", "Rien ? Tu as sûrement fait quelque chose. Un cours, un sport, les voisins ?"),
    "No hace falta decidirlo ahora. Pero a mi madre le encantaría conocerte. ¿Te animas?": g("Je hoeft het nu niet te beslissen. Maar mijn moeder zou je graag ontmoeten. Heb je zin?", "You don't have to decide now. But my mother would love to meet you. Are you up for it?", "Du musst es nicht jetzt entscheiden. Aber meine Mutter würde dich gern kennenlernen. Hast du Lust?", "Pas besoin de décider maintenant. Mais ma mère adorerait te rencontrer. Ça te dit ?"),
    "En serio, llámame. ¿Quedamos esta semana?": g("Echt, bel me. Spreken we deze week af?", "Seriously, call me. Shall we meet this week?", "Im Ernst, ruf mich an. Treffen wir uns diese Woche?", "Sérieusement, appelle-moi. On se voit cette semaine ?"),
    "¿Un café? ¿Solo, con leche o cortado?": g("Een koffie? Zwart, met melk of met een scheutje melk?", "A coffee? Black, with milk or with a dash of milk?", "Einen Kaffee? Schwarz, mit Milch oder mit einem Schuss Milch?", "Un café ? Noir, au lait ou noisette ?"),
    "¿Aquí? Perfecto. ¿Quieres sentarte en la terraza?": g("Hier? Prima. Wil je op het terras zitten?", "Here? Perfect. Would you like to sit on the terrace?", "Hier? Perfekt. Möchtest du auf der Terrasse sitzen?", "Ici ? Parfait. Tu veux t'asseoir en terrasse ?"),
    "¿Seguro? Las empanadas están recién hechas. ¿No te apetece probar una?": g("Zeker weten? De empanada's zijn net gemaakt. Heb je geen zin om er een te proberen?", "Are you sure? The empanadas are freshly made. Don't you fancy trying one?", "Sicher? Die Empanadas sind ganz frisch. Hast du keine Lust, eine zu probieren?", "Vraiment ? Les empanadas sont toutes fraîches. Tu n'as pas envie d'en goûter une ?"),
    "¿Un café normal o pruebas el de la casa?": g("Een gewone koffie, of probeer je onze huiskoffie?", "A normal coffee, or will you try our house blend?", "Einen normalen Kaffee oder probierst du den Hauskaffee?", "Un café normal ou tu goûtes celui de la maison ?"),
    "¿Sí? ¡Me alegro de que hayas venido! ¿Qué te parece el sitio?": g("Ja? Leuk dat je gekomen bent! Wat vind je van de zaak?", "Yes? I'm glad you came! What do you think of the place?", "Ja? Schön, dass du gekommen bist! Wie findest du den Laden?", "Oui ? Ça me fait plaisir que tu sois là ! Qu'est-ce que tu penses de l'endroit ?"),
    "¿Seguro? Las de mi abuela son especiales. ¿Te traigo una pequeña para probar?": g("Zeker weten? Die van mijn oma zijn bijzonder. Zal ik een kleintje brengen om te proeven?", "Are you sure? My grandmother's are special. Shall I bring you a small one to try?", "Sicher? Die von meiner Oma sind etwas Besonderes. Soll ich dir eine kleine zum Probieren bringen?", "Vraiment ? Celles de ma grand-mère sont spéciales. Je t'en apporte une petite pour goûter ?"),
    "¿Quizás? ¡Colombia es preciosa! ¿Qué te gustaría ver allí?": g("Misschien? Colombia is prachtig! Wat zou je daar willen zien?", "Maybe? Colombia is beautiful! What would you like to see there?", "Vielleicht? Kolumbien ist wunderschön! Was würdest du dort gern sehen?", "Peut-être ? La Colombie est magnifique ! Qu'est-ce que tu aimerais y voir ?"),
    "¿Sí y nada más? ¿Hoy no quieres probar algo nuevo?": g("Ja en verder niets? Wil je vandaag niet iets nieuws proberen?", "Yes and nothing else? Don't you want to try something new today?", "Ja und sonst nichts? Möchtest du heute nichts Neues probieren?", "Oui et rien d'autre ? Tu ne veux pas goûter quelque chose de nouveau aujourd'hui ?"),
    "¿Normal? ¡Venga, cuéntame! ¿Qué te preguntaron?": g("Gewoon? Kom op, vertel! Wat vroegen ze?", "Just OK? Come on, tell me! What did they ask you?", "Normal? Komm, erzähl! Was haben sie dich gefragt?", "Normal ? Allez, raconte ! Qu'est-ce qu'on t'a demandé ?"),
    "¿No? Vaya... ¿Hay algún cajero cerca, o me pagas otro día?": g("Nee? Ach... Is er een geldautomaat in de buurt, of betaal je me een andere keer?", "No? Oh dear... Is there a cash machine nearby, or will you pay me another day?", "Nein? Oje... Gibt es einen Geldautomaten in der Nähe, oder zahlst du ein andermal?", "Non ? Mince... Il y a un distributeur près d'ici, ou tu me paies un autre jour ?"),
    "De verdad, no pasa nada. ¿Cuándo vuelves por aquí?": g("Echt, geen probleem. Wanneer kom je weer langs?", "Really, no problem. When will you be back?", "Wirklich, kein Problem. Wann kommst du wieder vorbei?", "Vraiment, pas de souci. Tu repasses quand ?"),
    "¡Ven, ven! ¿No quieres conocerla? Lleva días preguntando por ti.": g("Kom, kom! Wil je haar niet ontmoeten? Ze vraagt al dagen naar je.", "Come, come! Don't you want to meet her? She's been asking about you for days.", "Komm, komm! Willst du sie nicht kennenlernen? Sie fragt seit Tagen nach dir.", "Viens, viens ! Tu ne veux pas la rencontrer ? Ça fait des jours qu'elle demande après toi."),
    "¿El trabajo? ¿Y qué te hizo quedarte?": g("Het werk? En waarom ben je gebleven?", "Work? And what made you stay?", "Die Arbeit? Und was hat dich bleiben lassen?", "Le travail ? Et qu'est-ce qui t'a fait rester ?"),
    "¿Un poco? ¿Qué fue lo más difícil para ti?": g("Een beetje? Wat was het moeilijkste voor je?", "A little? What was the hardest thing for you?", "Ein bisschen? Was war für dich das Schwierigste?", "Un peu ? Qu'est-ce qui a été le plus dur pour toi ?"),
    "¡Anímate! Es muy divertido, y comemos todos juntos después. ¿Vienes?": g("Kom op! Het is heel leuk, en daarna eten we allemaal samen. Kom je?", "Go on! It's lots of fun, and we all eat together afterwards. Are you coming?", "Komm schon! Es macht viel Spaß, und danach essen wir alle zusammen. Kommst du?", "Allez ! C'est très sympa, et on mange tous ensemble après. Tu viens ?"),
    "Lo digo en serio, ¿eh? ¿Qué te parece?": g("Ik meen het, hoor! Wat vind je ervan?", "I mean it! What do you think?", "Das meine ich ernst! Was sagst du dazu?", "Je suis sérieux, hein ! Qu'est-ce que tu en dis ?"),
    "¿Dos personas? ¿Prefieren dentro o en la terraza?": g("Twee personen? Zitten jullie liever binnen of op het terras?", "Two people? Would you prefer inside or on the terrace?", "Zwei Personen? Lieber drinnen oder auf der Terrasse?", "Deux personnes ? Vous préférez à l'intérieur ou en terrasse ?"),
    "¿Agua con gas o sin gas? ¿Y algo más, un vino quizás?": g("Water met of zonder prik? En nog iets anders, misschien een wijn?", "Sparkling or still water? And anything else, a wine perhaps?", "Wasser mit oder ohne Kohlensäure? Und noch etwas, vielleicht einen Wein?", "De l'eau gazeuse ou plate ? Et autre chose, un vin peut-être ?"),
    "No pasa nada. ¿Les apetece la paella? Hoy está muy buena.": g("Geeft niets. Hebben jullie zin in de paella? Die is vandaag heel lekker.", "No problem. Do you fancy the paella? It's very good today.", "Kein Problem. Habt ihr Lust auf die Paella? Die ist heute sehr gut.", "Pas de souci. La paella vous tente ? Elle est très bonne aujourd'hui."),
    "¡Qué alegría! ¿Les gustó la comida aquella vez?": g("Wat leuk! Vonden jullie het eten toen lekker?", "How lovely! Did you like the food that time?", "Wie schön! Hat euch das Essen damals geschmeckt?", "Quel plaisir ! Vous aviez aimé le repas cette fois-là ?"),
    "¿Lo quieren probar? Mi padre se pondría muy contento.": g("Willen jullie het proeven? Mijn vader zou heel blij zijn.", "Would you like to try it? My father would be very happy.", "Wollt ihr ihn probieren? Mein Vater würde sich sehr freuen.", "Vous voulez y goûter ? Mon père serait très content."),
    "¿Solo agua? ¿No quieren probar el vino blanco con el arroz?": g("Alleen water? Willen jullie de witte wijn niet proberen bij de rijst?", "Just water? Don't you want to try the white wine with the rice?", "Nur Wasser? Wollt ihr den Weißwein nicht zum Reis probieren?", "Juste de l'eau ? Vous ne voulez pas goûter le vin blanc avec le riz ?"),
    "¿No? Bueno, cada cena es especial. ¿Qué celebran hoy, aunque sea algo pequeño?": g("Nee? Nou, elk diner is speciaal. Wat vieren jullie vandaag, al is het iets kleins?", "No? Well, every dinner is special. What are you celebrating today, even something small?", "Nein? Na ja, jedes Essen ist besonders. Was feiert ihr heute, und sei es etwas Kleines?", "Non ? Bon, chaque dîner est spécial. Vous fêtez quoi aujourd'hui, même quelque chose de petit ?"),
    "¡Qué bien! ¿Y hoy vienen solos o con alguien más?": g("Wat fijn! En komen jullie vandaag alleen of met nog iemand?", "Great! And are you on your own today or with someone else?", "Wie schön! Und kommt ihr heute allein oder mit jemandem?", "Super ! Et aujourd'hui, vous venez seuls ou avec quelqu'un ?"),
    "Es importante saberlo. ¿Pueden preguntar a sus amigos, por favor?": g("Het is belangrijk om dat te weten. Kunnen jullie het je vrienden even vragen?", "It's important to know. Could you ask your friends, please?", "Das ist wichtig zu wissen. Könnt ihr bitte eure Freunde fragen?", "C'est important de le savoir. Vous pouvez demander à vos amis, s'il vous plaît ?"),
    "Sí, lo siento. ¿Quieren que les recomiende otro plato?": g("Ja, het spijt me. Zal ik jullie een ander gerecht aanraden?", "Yes, I'm sorry. Would you like me to recommend another dish?", "Ja, tut mir leid. Soll ich euch ein anderes Gericht empfehlen?", "Oui, je suis désolée. Vous voulez que je vous conseille un autre plat ?"),
    "¿Sí? ¿Y el pescado, qué tal estaba? Mi padre quiere saberlo todo.": g("Ja? En de vis, hoe was die? Mijn vader wil alles weten.", "Yes? And the fish, how was it? My father wants to know everything.", "Ja? Und der Fisch, wie war er? Mein Vater will alles wissen.", "Oui ? Et le poisson, il était comment ? Mon père veut tout savoir."),
    "¡Sesenta años! ¿No quieres felicitarle?": g("Zestig jaar! Wil je hem niet feliciteren?", "Sixty years! Don't you want to congratulate him?", "Sechzig Jahre! Willst du ihm nicht gratulieren?", "Soixante ans ! Tu ne veux pas le féliciter ?"),
    "Sí, mucho tiempo... y mucho trabajo. ¿Tú qué opinas de su historia?": g("Ja, lange tijd... en veel werk. Wat vind jij van zijn verhaal?", "Yes, a long time... and a lot of work. What do you think of his story?", "Ja, lange Zeit... und viel Arbeit. Was hältst du von seiner Geschichte?", "Oui, longtemps... et beaucoup de travail. Qu'est-ce que tu penses de son histoire ?"),
    "¿Nunca? ¿Ni un pequeño sueño? Todos tenemos alguno.": g("Nooit? Zelfs geen kleine droom? Iedereen heeft er wel een.", "Never? Not even a little dream? We all have one.", "Nie? Nicht mal einen kleinen Traum? Jeder hat einen.", "Jamais ? Même pas un petit rêve ? On en a tous un."),
    "¡Venga, levanta la copa! ¿Por qué quieres brindar?": g("Kom op, hef je glas! Waar wil je op proosten?", "Come on, raise your glass! What would you like to toast to?", "Komm, heb dein Glas! Worauf möchtest du anstoßen?", "Allez, lève ton verre ! À quoi veux-tu trinquer ?"),
    "¿Ya se van? ¿Volverán pronto?": g("Gaan jullie al? Komen jullie snel terug?", "Leaving already? Will you be back soon?", "Geht ihr schon? Kommt ihr bald wieder?", "Vous partez déjà ? Vous reviendrez bientôt ?"),
    "¿Seguro? ¿No necesitas nada más?": g("Zeker weten? Heb je verder niets nodig?", "Are you sure? You don't need anything else?", "Sicher? Brauchst du sonst nichts?", "Vraiment ? Tu n'as besoin de rien d'autre ?"),
    "Con tarjeta, vale. ¿Quieres pagar con el móvil o con la tarjeta?": g("Met de kaart, oké. Wil je met je telefoon betalen of met de kaart?", "By card, OK. Do you want to pay with your phone or the card?", "Mit Karte, okay. Willst du mit dem Handy oder mit der Karte zahlen?", "Par carte, d'accord. Tu veux payer avec ton téléphone ou avec la carte ?"),
    "Vale. ¿Y una bolsa? ¿La necesitas?": g("Oké. En een tasje? Heb je dat nodig?", "OK. And a bag? Do you need one?", "Okay. Und eine Tüte? Brauchst du eine?", "D'accord. Et un sac ? Tu en as besoin ?"),
    "¿Solo bien? ¿Mucho trabajo esta semana?": g("Alleen maar goed? Veel werk deze week?", "Just fine? Lots of work this week?", "Nur gut? Viel Arbeit diese Woche?", "Juste bien ? Beaucoup de travail cette semaine ?"),
    "¿No? Huele de maravilla, ¿eh? ¿Seguro que no te lo llevas?": g("Nee? Het ruikt heerlijk, hè? Weet je zeker dat je het niet meeneemt?", "No? It smells wonderful, eh? Are you sure you won't take it?", "Nein? Es riecht wunderbar, oder? Willst du es wirklich nicht mitnehmen?", "Non ? Il sent merveilleusement bon, hein ? Tu ne le prends vraiment pas ?"),
    "Con tarjeta puede tardar un poco hoy. ¿No pasa nada si esperamos?": g("Met de kaart kan het vandaag even duren. Is het goed als we even wachten?", "By card it might take a while today. Is it OK if we wait?", "Mit Karte kann es heute etwas dauern. Ist es okay, wenn wir warten?", "Par carte, ça peut prendre un peu de temps aujourd'hui. Ça ne te dérange pas d'attendre ?"),
    "Ya me lo imaginaba. ¿Y de dónde eres?": g("Dat dacht ik al. En waar kom je vandaan?", "I thought so. And where are you from?", "Das dachte ich mir. Und woher kommst du?", "C'est ce que je pensais. Et tu viens d'où ?"),
    "¿Sí? ¿Y qué celebras?": g("Ja? En wat vier je?", "Yes? And what are you celebrating?", "Ja? Und was feierst du?", "Oui ? Et tu fêtes quoi ?"),
    "¿Todo bien con la cuenta? Revísala si quieres.": g("Klopt de rekening? Controleer hem maar als je wilt.", "Is the bill all right? Check it if you like.", "Stimmt die Rechnung? Schau sie dir ruhig an.", "L'addition est bonne ? Vérifie-la si tu veux."),
    "De verdad, gracias. ¿Cómo quieres pagar?": g("Echt, bedankt. Hoe wil je betalen?", "Really, thank you. How would you like to pay?", "Wirklich, danke. Wie möchtest du zahlen?", "Vraiment, merci. Tu veux payer comment ?"),
    "¡Es de corazón! ¿No le vas a decir que es de mi parte?": g("Het komt uit mijn hart! Zeg je haar dat het van mij is?", "It's from the heart! Will you tell her it's from me?", "Von Herzen! Sagst du ihr, dass er von mir ist?", "C'est de bon cœur ! Tu lui diras que c'est de ma part ?"),
    "¿Tiene una reserva? ¿A qué nombre, por favor?": g("Hebt u een reservering? Op welke naam, alstublieft?", "Do you have a reservation? In what name, please?", "Haben Sie eine Reservierung? Auf welchen Namen, bitte?", "Vous avez une réservation ? À quel nom, s'il vous plaît ?"),
    "Gracias. ¿Me lo puede dar, por favor? Lo necesito para el registro.": g("Dank u. Kunt u het me geven, alstublieft? Ik heb het nodig voor de inschrijving.", "Thank you. Could you give it to me, please? I need it for the registration.", "Danke. Können Sie ihn mir bitte geben? Ich brauche ihn für die Anmeldung.", "Merci. Vous pouvez me le donner, s'il vous plaît ? J'en ai besoin pour l'enregistrement."),
    "¿Tiene alguna pregunta sobre la habitación o el hotel?": g("Hebt u nog een vraag over de kamer of het hotel?", "Do you have any questions about the room or the hotel?", "Haben Sie eine Frage zum Zimmer oder zum Hotel?", "Vous avez une question sur la chambre ou l'hôtel ?"),
    "Sí, se nota. ¿Tiene una reserva con nosotros?": g("Ja, dat zie ik. Hebt u een reservering bij ons?", "Yes, I can tell. Do you have a reservation with us?", "Ja, das sieht man. Haben Sie bei uns reserviert?", "Oui, ça se voit. Vous avez une réservation chez nous ?"),
    "Gracias. ¿Conoce Ámsterdam? Mi hija dice que es preciosa.": g("Dank u. Kent u Amsterdam? Mijn dochter zegt dat het prachtig is.", "Thank you. Do you know Amsterdam? My daughter says it's beautiful.", "Danke. Kennen Sie Amsterdam? Meine Tochter sagt, es ist wunderschön.", "Merci. Vous connaissez Amsterdam ? Ma fille dit que c'est magnifique."),
    "Es la mejor del hotel, de verdad. ¿Le gusta el mar?": g("Het is echt de beste van het hotel. Houdt u van de zee?", "It's the best one in the hotel, really. Do you like the sea?", "Es ist wirklich das beste im Hotel. Mögen Sie das Meer?", "C'est la meilleure de l'hôtel, vraiment. Vous aimez la mer ?"),
    "¿Necesita algo más para esta noche?": g("Hebt u nog iets nodig voor vannacht?", "Do you need anything else for tonight?", "Brauchen Sie noch etwas für heute Nacht?", "Vous avez besoin d'autre chose pour cette nuit ?"),
    "Muy bien. ¿Me dice su nombre, por favor?": g("Heel goed. Wilt u me uw naam zeggen?", "Very good. Could you tell me your name, please?", "Sehr gut. Sagen Sie mir bitte Ihren Namen?", "Très bien. Vous me donnez votre nom, s'il vous plaît ?"),
    "Lo entiendo. Si espera, tiene la habitación con vistas al mar. ¿Qué prefiere?": g("Dat begrijp ik. Als u wacht, krijgt u de kamer met uitzicht op zee. Wat hebt u liever?", "I understand. If you wait, you get the room with the sea view. What do you prefer?", "Das verstehe ich. Wenn Sie warten, bekommen Sie das Zimmer mit Meerblick. Was ist Ihnen lieber?", "Je comprends. Si vous attendez, vous avez la chambre avec vue sur la mer. Que préférez-vous ?"),
    "¿Qué le apetece tomar? Tenemos zumos, café, refrescos...": g("Wat wilt u drinken? We hebben sap, koffie, frisdrank...", "What would you like to drink? We have juices, coffee, soft drinks...", "Was möchten Sie trinken? Wir haben Säfte, Kaffee, Erfrischungsgetränke...", "Que voulez-vous boire ? Nous avons des jus, du café, des sodas..."),
    "De verdad, perdone. ¿Ha estado bien la espera en la terraza?": g("Echt, het spijt me. Was het wachten op het terras goed?", "Really, I'm sorry. Was the wait on the terrace all right?", "Wirklich, entschuldigen Sie. War das Warten auf der Terrasse angenehm?", "Vraiment, excusez-nous. L'attente sur la terrasse s'est bien passée ?"),
    "¿Mal? ¿Qué le duele exactamente?": g("Slecht? Wat doet er precies pijn?", "Bad? What exactly hurts?", "Schlecht? Was tut Ihnen genau weh?", "Mal ? Qu'est-ce qui vous fait mal exactement ?"),
    "No se preocupe. ¿Se ha tomado la temperatura en casa?": g("Maakt u zich geen zorgen. Hebt u thuis uw temperatuur gemeten?", "Don't worry. Have you taken your temperature at home?", "Keine Sorge. Haben Sie zu Hause Fieber gemessen?", "Ne vous inquiétez pas. Vous avez pris votre température à la maison ?"),
    "¿Tiene alguna pregunta sobre el jarabe?": g("Hebt u nog een vraag over de siroop?", "Do you have any questions about the syrup?", "Haben Sie eine Frage zum Sirup?", "Vous avez une question sur le sirop ?"),
    "¿Más o menos? ¿Qué es lo que todavía le molesta?": g("Gaat wel? Waar hebt u nog last van?", "So-so? What is still bothering you?", "Geht so? Was stört Sie noch?", "Comme ci, comme ça ? Qu'est-ce qui vous gêne encore ?"),
    "Sí, ¿qué? ¿Es seca o con flemas? Necesito saberlo para el tratamiento.": g("Ja, maar welke? Is het een droge of een vastzittende hoest? Dat moet ik weten voor de behandeling.", "Yes, which? Is it dry or chesty? I need to know for the treatment.", "Ja, aber welcher? Ist er trocken oder mit Schleim? Das muss ich für die Behandlung wissen.", "Oui, mais laquelle ? Elle est sèche ou grasse ? J'ai besoin de le savoir pour le traitement."),
    "¿Un poco? ¿Ha cambiado algo en su trabajo últimamente?": g("Een beetje? Is er de laatste tijd iets veranderd in uw werk?", "A little? Has anything changed at your work lately?", "Ein bisschen? Hat sich in letzter Zeit etwas bei Ihrer Arbeit verändert?", "Un peu ? Quelque chose a changé dans votre travail ces derniers temps ?"),
    "¿Le ha quedado todo claro? Si tiene dudas, pregúnteme.": g("Is alles duidelijk? Als u vragen hebt, stel ze gerust.", "Is everything clear? If you have any questions, just ask.", "Ist alles klar? Wenn Sie Fragen haben, fragen Sie mich.", "Tout est clair ? Si vous avez des doutes, demandez-moi."),
    "Tranquilidad, se lo explico. ¿Cómo se ha encontrado estas semanas?": g("Maakt u zich geen zorgen, ik leg het uit. Hoe voelde u zich de afgelopen weken?", "Don't worry, I'll explain. How have you felt these weeks?", "Keine Sorge, ich erkläre es Ihnen. Wie haben Sie sich in den letzten Wochen gefühlt?", "Pas d'inquiétude, je vous explique. Comment se sont passées ces dernières semaines pour vous ?"),
    "¿Normal? Dígame un ejemplo: ¿qué comió ayer, por ejemplo?": g("Gewoon? Geeft u eens een voorbeeld: wat hebt u gisteren bijvoorbeeld gegeten?", "Normal? Give me an example: what did you eat yesterday, for instance?", "Normal? Geben Sie mir ein Beispiel: Was haben Sie zum Beispiel gestern gegessen?", "Normal ? Donnez-moi un exemple : qu'avez-vous mangé hier, par exemple ?"),
    "¿Cuál de ellos le gusta más? Así le doy ideas.": g("Welke vindt u het lekkerst? Dan geef ik u ideeën.", "Which of them do you like most? Then I can give you ideas.", "Welches davon mögen Sie am liebsten? Dann gebe ich Ihnen Ideen.", "Lequel préférez-vous ? Comme ça, je vous donne des idées."),
    "¿Tiene alguna pregunta sobre cómo tomar las pastillas?": g("Hebt u een vraag over hoe u de tabletten moet innemen?", "Do you have any questions about how to take the tablets?", "Haben Sie eine Frage dazu, wie Sie die Tabletten einnehmen?", "Vous avez une question sur la façon de prendre les comprimés ?"),
    "Me alegro. ¿Y cómo duerme estos días?": g("Fijn. En hoe slaapt u de laatste tijd?", "I'm glad. And how are you sleeping these days?", "Das freut mich. Und wie schlafen Sie in letzter Zeit?", "Tant mieux. Et comment dormez-vous ces temps-ci ?"),
    "Aquí puede hablar con tranquilidad. ¿Qué es lo que le preocupa?": g("Hier kunt u rustig praten. Waar maakt u zich zorgen over?", "You can talk calmly here. What is worrying you?", "Hier können Sie in Ruhe sprechen. Was macht Ihnen Sorgen?", "Ici, vous pouvez parler tranquillement. Qu'est-ce qui vous inquiète ?"),
    "Es solo una prueba de un mes. ¿Cree que podría intentarlo?": g("Het is maar een proef van een maand. Denkt u dat u het kunt proberen?", "It's just a one-month trial. Do you think you could try it?", "Es ist nur ein Versuch für einen Monat. Glauben Sie, Sie könnten es versuchen?", "C'est juste un essai d'un mois. Vous pensez pouvoir essayer ?"),
    "¿Pocos? ¿Y hay alguien con quien hable a menudo?": g("Weinig? En is er iemand met wie u vaak praat?", "Not many? And is there someone you talk to often?", "Wenige? Und gibt es jemanden, mit dem Sie oft reden?", "Peu ? Et il y a quelqu'un à qui vous parlez souvent ?"),
    "¿Le ha ayudado hablar hoy?": g("Heeft het u geholpen om vandaag te praten?", "Has it helped you to talk today?", "Hat es Ihnen geholfen, heute darüber zu sprechen?", "Ça vous a aidé de parler aujourd'hui ?"),
    "¿Una cita? ¿Para el dentista o para una limpieza?": g("Een afspraak? Voor de tandarts of voor een gebitsreiniging?", "An appointment? With the dentist or for a cleaning?", "Einen Termin? Beim Zahnarzt oder für eine Zahnreinigung?", "Un rendez-vous ? Chez le dentiste ou pour un détartrage ?"),
    "¿No? ¿Qué día le va mejor?": g("Nee? Welke dag komt u beter uit?", "No? Which day suits you better?", "Nein? Welcher Tag passt Ihnen besser?", "Non ? Quel jour vous convient mieux ?"),
    "Anna, muy bien. ¿Y su apellido, por favor?": g("Anna, heel goed. En uw achternaam, alstublieft?", "Anna, very good. And your surname, please?", "Anna, sehr gut. Und Ihr Nachname, bitte?", "Anna, très bien. Et votre nom de famille, s'il vous plaît ?"),
    "¡Me alegro! ¿Para qué es la cita, para la revisión?": g("Fijn! Waar is de afspraak voor, voor de controle?", "Glad to hear it! What's the appointment for, the check-up?", "Das freut mich! Wofür ist der Termin, für die Kontrolle?", "Tant mieux ! Le rendez-vous, c'est pour quoi, le contrôle ?"),
    "¿No le va bien? ¿Qué día prefiere, entonces?": g("Komt het u niet uit? Welke dag hebt u dan liever?", "Doesn't that suit you? Which day do you prefer, then?", "Passt es Ihnen nicht? Welcher Tag ist Ihnen dann lieber?", "Ça ne vous va pas ? Quel jour préférez-vous, alors ?"),
    "¿Solo bien? ¿A dónde fueron al final?": g("Alleen maar goed? Waar zijn jullie uiteindelijk naartoe gegaan?", "Just fine? Where did you go in the end?", "Nur gut? Wohin sind Sie am Ende gefahren?", "Juste bien ? Vous êtes allés où, finalement ?"),
    "¿Le parece bien que le mande un mensaje? ¿Es este su número?": g("Vindt u het goed dat ik u een bericht stuur? Is dit uw nummer?", "Is it OK if I send you a message? Is this your number?", "Ist es in Ordnung, wenn ich Ihnen eine Nachricht schicke? Ist das Ihre Nummer?", "Ça vous va si je vous envoie un message ? C'est bien votre numéro ?"),
    "¿Le duele algo? ¿Qué le pasa exactamente?": g("Hebt u ergens pijn? Wat is er precies aan de hand?", "Are you in pain? What exactly is the matter?", "Haben Sie Schmerzen? Was ist denn genau los?", "Vous avez mal quelque part ? Qu'est-ce qui se passe exactement ?"),
    "Es la única hora libre hoy. ¿Podría venir a las cuatro?": g("Het is het enige vrije tijdstip vandaag. Zou u om vier uur kunnen komen?", "It's the only free time today. Could you come at four?", "Das ist der einzige freie Termin heute. Könnten Sie um vier kommen?", "C'est le seul créneau libre aujourd'hui. Vous pourriez venir à seize heures ?"),
    "¿Nada? Puede tomar un paracetamol si le duele mucho. ¿Lo tiene en casa?": g("Niets? U kunt een paracetamol nemen als het erg pijn doet. Hebt u dat thuis?", "Nothing? You can take a paracetamol if it hurts a lot. Do you have some at home?", "Nichts? Sie können ein Paracetamol nehmen, wenn es sehr wehtut. Haben Sie das zu Hause?", "Rien ? Vous pouvez prendre un paracétamol si ça fait très mal. Vous en avez à la maison ?"),
    "¿Le ha quedado claro? ¿Necesita algo más?": g("Is het duidelijk? Hebt u nog iets nodig?", "Is that clear? Do you need anything else?", "Ist das klar? Brauchen Sie noch etwas?", "C'est clair ? Vous avez besoin d'autre chose ?"),
    "¿El horario? ¿Quiere saber cuándo abrimos o cuándo cerramos?": g("De openingstijden? Wilt u weten wanneer we opengaan of wanneer we sluiten?", "The opening hours? Do you want to know when we open or when we close?", "Die Öffnungszeiten? Möchten Sie wissen, wann wir öffnen oder wann wir schließen?", "Les horaires ? Vous voulez savoir quand nous ouvrons ou quand nous fermons ?"),
    "¿Seguro? ¿No quiere saber a qué hora cerramos?": g("Zeker weten? Wilt u niet weten hoe laat we sluiten?", "Are you sure? Don't you want to know what time we close?", "Sicher? Möchten Sie nicht wissen, wann wir schließen?", "Vraiment ? Vous ne voulez pas savoir à quelle heure nous fermons ?"),
    "Es una buena oportunidad, ¿no cree? ¿Piensa venir algún domingo?": g("Dat is een mooie kans, vindt u niet? Bent u van plan op een zondag te komen?", "It's a good opportunity, don't you think? Are you thinking of coming on a Sunday?", "Das ist eine gute Gelegenheit, finden Sie nicht? Haben Sie vor, an einem Sonntag zu kommen?", "C'est une belle occasion, vous ne trouvez pas ? Vous pensez venir un dimanche ?"),
    "Con mucho gusto se lo digo. ¿Qué día quiere venir?": g("Dat vertel ik u graag. Op welke dag wilt u komen?", "I'll gladly tell you. Which day do you want to come?", "Das sage ich Ihnen gern. An welchem Tag möchten Sie kommen?", "Je vous le dis avec plaisir. Quel jour voulez-vous venir ?"),
    "¿Viene sin acompañantes, entonces, o con alguien de la familia?": g("Komt u dan alleen, of met iemand van de familie?", "Are you coming on your own, then, or with a family member?", "Kommen Sie also ohne Begleitung oder mit jemandem aus der Familie?", "Vous venez sans accompagnateur, alors, ou avec quelqu'un de la famille ?"),
    "Sorolla pintaba el mar y la luz. ¿A su madre le gustan esos temas?": g("Sorolla schilderde de zee en het licht. Houdt uw moeder van zulke onderwerpen?", "Sorolla painted the sea and the light. Does your mother like those subjects?", "Sorolla malte das Meer und das Licht. Mag Ihre Mutter solche Motive?", "Sorolla peignait la mer et la lumière. Votre mère aime ces sujets ?"),
    "¿Le ha quedado todo claro? Si quiere, le repito el horario.": g("Is alles duidelijk? Als u wilt, herhaal ik de openingstijden.", "Is everything clear? If you like, I'll repeat the opening hours.", "Ist alles klar? Wenn Sie möchten, wiederhole ich die Öffnungszeiten.", "Tout est clair ? Si vous voulez, je vous répète les horaires."),
    "¿Una visita? ¿Para cuántas personas sería?": g("Een bezoek? Voor hoeveel personen zou het zijn?", "A visit? For how many people would it be?", "Ein Besuch? Für wie viele Personen wäre das?", "Une visite ? Ce serait pour combien de personnes ?"),
    "Lo siento. ¿Le va bien otro día de esa semana?": g("Het spijt me. Komt een andere dag in die week u uit?", "I'm sorry. Does another day that week suit you?", "Tut mir leid. Passt Ihnen ein anderer Tag in dieser Woche?", "Je suis désolé. Un autre jour de cette semaine vous convient ?"),
    "¿Quiénes son las personas del grupo? Así le digo el mejor precio.": g("Wie zitten er in de groep? Dan noem ik u de beste prijs.", "Who's in the group? Then I can tell you the best price.", "Wer ist in der Gruppe? Dann nenne ich Ihnen den besten Preis.", "Qui fait partie du groupe ? Comme ça, je vous donne le meilleur prix."),
    "Sin el email no le puedo mandar la confirmación. ¿Me lo da, por favor?": g("Zonder e-mailadres kan ik u de bevestiging niet sturen. Wilt u het me geven?", "Without the email I can't send you the confirmation. Could you give it to me, please?", "Ohne E-Mail kann ich Ihnen die Bestätigung nicht schicken. Könnten Sie sie mir bitte geben?", "Sans l'e-mail, je ne peux pas vous envoyer la confirmation. Vous me le donnez, s'il vous plaît ?"),
    "¡Genial! ¿Quieres ver la habitación primero?": g("Super! Wil je eerst de kamer zien?", "Great! Do you want to see the room first?", "Super! Möchtest du zuerst das Zimmer sehen?", "Génial ! Tu veux d'abord voir la chambre ?"),
    "Es el precio normal en este barrio. ¿Quieres saber qué está incluido?": g("Dat is de normale prijs in deze buurt. Wil je weten wat er inbegrepen is?", "That's the normal price in this neighbourhood. Do you want to know what's included?", "Das ist der normale Preis in diesem Viertel. Möchtest du wissen, was inklusive ist?", "C'est le prix normal dans ce quartier. Tu veux savoir ce qui est compris ?"),
    "Más o menos, ¿cuándo te iría bien? ¿El mes que viene?": g("Ongeveer, wanneer zou het jou uitkomen? Volgende maand?", "Roughly, when would suit you? Next month?", "Ungefähr, wann würde es dir passen? Nächsten Monat?", "À peu près, quand est-ce que ça t'arrangerait ? Le mois prochain ?"),
    "¡Encantada! ¿Cómo te llamas tú?": g("Aangenaam! Hoe heet jij?", "Nice to meet you! What's your name?", "Freut mich! Wie heißt du?", "Enchantée ! Et toi, comment tu t'appelles ?"),
    "¿Más o menos? Luna es muy tranquila, de verdad. ¿Has tenido animales alguna vez?": g("Gaat wel? Luna is echt heel rustig. Heb je ooit huisdieren gehad?", "So-so? Luna is really very calm. Have you ever had pets?", "Geht so? Luna ist wirklich sehr ruhig. Hattest du schon mal Haustiere?", "Moyennement ? Luna est vraiment très calme. Tu as déjà eu des animaux ?"),
    "¿Y en qué trabajas? Lo pregunto por los horarios.": g("En wat voor werk doe je? Ik vraag het vanwege de werktijden.", "And what do you do? I'm asking because of the hours.", "Und was arbeitest du? Ich frage wegen der Arbeitszeiten.", "Et tu travailles dans quoi ? Je demande pour les horaires."),
    "Claro, piénsalo. ¿Hay algo del piso que no te convenza?": g("Natuurlijk, denk erover na. Is er iets aan het appartement waar je niet zeker van bent?", "Of course, think about it. Is there anything about the flat you're unsure of?", "Klar, überleg es dir. Gibt es etwas an der Wohnung, das dich nicht überzeugt?", "Bien sûr, réfléchis. Il y a quelque chose dans l'appartement qui ne te convainc pas ?"),
    "¿Solo bien? ¿Ya te has acostumbrado al barrio?": g("Alleen maar goed? Ben je al gewend aan de buurt?", "Just fine? Have you got used to the neighbourhood yet?", "Nur gut? Hast du dich schon an das Viertel gewöhnt?", "Juste bien ? Le quartier, tu commences à t'y faire ?"),
    "¿No lo has probado? ¿Puedes mirar si la tuya se enciende?": g("Heb je het niet geprobeerd? Kun je kijken of de jouwe aangaat?", "Haven't you tried it? Can you check if yours comes on?", "Hast du es nicht ausprobiert? Kannst du schauen, ob deine angeht?", "Tu n'as pas essayé ? Tu peux regarder si le tien s'allume ?"),
    "Me harías un gran favor... ¿Tienes que trabajar mañana?": g("Je zou me echt helpen... Moet je morgen werken?", "You'd be doing me a big favour... Do you have to work tomorrow?", "Du würdest mir einen großen Gefallen tun... Musst du morgen arbeiten?", "Tu me rendrais un grand service... Tu dois travailler demain ?"),
    "¿Te apetece algo en especial? Así compro lo que haga falta.": g("Heb je ergens speciaal zin in? Dan koop ik wat nodig is.", "Do you fancy anything in particular? Then I'll buy what's needed.", "Hast du auf etwas Bestimmtes Lust? Dann kaufe ich, was nötig ist.", "Tu as envie de quelque chose en particulier ? Comme ça, j'achète ce qu'il faut."),
    "Perdona, estoy muy cansada... ¿Te importa si hablamos un rato?": g("Sorry, ik ben heel moe... Vind je het goed als we even praten?", "Sorry, I'm very tired... Do you mind if we talk for a while?", "Entschuldige, ich bin sehr müde... Macht es dir etwas aus, wenn wir ein bisschen reden?", "Pardon, je suis très fatiguée... Ça te dérange si on parle un moment ?"),
    "Me afectó mucho, ¿sabes? ¿Tú qué piensas de mi trabajo?": g("Het raakte me heel erg, weet je? Wat vind jij van mijn werk?", "It really affected me, you know? What do you think of my job?", "Das hat mich sehr mitgenommen, weißt du? Was hältst du von meiner Arbeit?", "Ça m'a beaucoup touchée, tu sais ? Qu'est-ce que tu penses de mon travail ?"),
    "¿Sí? ¿A quién echas más de menos?": g("Ja? Wie mis je het meest?", "Yes? Who do you miss most?", "Ja? Wen vermisst du am meisten?", "Oui ? Qui te manque le plus ?"),
    "A mí no me importa, de verdad. ¿Crees que le gustaría venir?": g("Ik vind het echt geen probleem. Denk je dat ze graag zou komen?", "I really don't mind. Do you think she'd like to come?", "Mir macht das wirklich nichts aus. Glaubst du, sie würde gern kommen?", "Ça ne me dérange vraiment pas. Tu crois qu'elle aimerait venir ?"),
    "Lo digo en serio, ¿eh? ¿Tú cómo te sientes viviendo aquí?": g("Ik meen het, hoor! Hoe bevalt het jou om hier te wonen?", "I mean it! How do you like living here?", "Ich meine das ernst! Wie fühlst du dich hier?", "Je suis sérieuse, hein ! Et toi, comment tu te sens ici ?"),
    "¡Venga, anímate! Va a ser muy divertido. ¿Puedes venir?": g("Kom op! Het wordt heel gezellig. Kun je komen?", "Come on! It's going to be great fun. Can you come?", "Komm schon! Es wird richtig lustig. Kannst du kommen?", "Allez ! Ça va être très sympa. Tu peux venir ?"),
    "¿Qué te apetece traer? ¿Algo dulce o algo para beber?": g("Wat wil je meenemen? Iets zoets of iets te drinken?", "What would you like to bring? Something sweet or something to drink?", "Was möchtest du mitbringen? Etwas Süßes oder etwas zu trinken?", "Qu'est-ce que tu veux apporter ? Quelque chose de sucré ou à boire ?"),
    "¿Te lo apunto en un papel? ¿Sabes llegar?": g("Zal ik het voor je opschrijven? Weet je hoe je er komt?", "Shall I write it down for you? Do you know how to get there?", "Soll ich es dir aufschreiben? Weißt du, wie du hinkommst?", "Je te l'écris sur un papier ? Tu sais comment y aller ?"),
    "¡Es mi cumpleaños! Me haría mucha ilusión que vinieras. ¿Vienes?": g("Ik ben jarig! Ik zou het heel leuk vinden als je komt. Kom je?", "It's my birthday! I'd love it if you came. Are you coming?", "Es ist mein Geburtstag! Ich würde mich sehr freuen, wenn du kommst. Kommst du?", "C'est mon anniversaire ! Ça me ferait très plaisir que tu viennes. Tu viens ?"),
    "Mi madre es un encanto, ya verás. ¿Te hace ilusión conocerla?": g("Mijn moeder is een schat, je zult het zien. Vind je het leuk om haar te ontmoeten?", "My mother is lovely, you'll see. Are you looking forward to meeting her?", "Meine Mutter ist ein Schatz, du wirst sehen. Freust du dich, sie kennenzulernen?", "Ma mère est adorable, tu verras. Ça te fait plaisir de la rencontrer ?"),
    "¿Comes carne? ¿Y picante? Así se lo digo a mi madre.": g("Eet je vlees? En pittig? Dan zeg ik het tegen mijn moeder.", "Do you eat meat? And spicy food? Then I'll tell my mother.", "Isst du Fleisch? Und Scharfes? Dann sage ich es meiner Mutter.", "Tu manges de la viande ? Et épicé ? Comme ça, je le dis à ma mère."),
    "¿Quieres traer algo? No hace falta, pero si te apetece...": g("Wil je iets meenemen? Het hoeft niet, maar als je zin hebt...", "Do you want to bring something? There's no need, but if you like...", "Möchtest du etwas mitbringen? Das musst du nicht, aber wenn du Lust hast...", "Tu veux apporter quelque chose ? Pas besoin, mais si ça te dit..."),
    "¿Solo sí? ¡Cuéntame! ¿Qué te pareció la comida?": g("Alleen maar ja? Vertel! Wat vond je van het eten?", "Just yes? Tell me! What did you think of the food?", "Nur ja? Erzähl! Wie fandest du das Essen?", "Juste oui ? Raconte ! Qu'est-ce que tu as pensé du repas ?"),
    "¿En una tienda? ¿Cuál? Mi madre quiere ir a comprar más.": g("In een winkel? Welke? Mijn moeder wil er meer gaan kopen.", "In a shop? Which one? My mother wants to go and buy more.", "In einem Laden? In welchem? Meine Mutter will noch mehr kaufen.", "Dans un magasin ? Lequel ? Ma mère veut aller en acheter d'autres."),
    "Es solo un partido entre amigos. ¿Te gusta el fútbol?": g("Het is maar een potje onder vrienden. Hou je van voetbal?", "It's just a match between friends. Do you like football?", "Es ist nur ein Spiel unter Freunden. Magst du Fußball?", "C'est juste un match entre amis. Tu aimes le foot ?"),
    "¿Te va bien la hora? ¿Vas a ir?": g("Komt het tijdstip je uit? Ga je?", "Does the time suit you? Are you going?", "Passt dir die Uhrzeit? Gehst du hin?", "L'heure te va ? Tu vas y aller ?"),
    "Por favor, es importante para mí. Solo cinco minutos, ¿vale?": g("Alsjeblieft, het is belangrijk voor me. Maar vijf minuutjes, goed?", "Please, it's important to me. Just five minutes, OK?", "Bitte, es ist mir wichtig. Nur fünf Minuten, okay?", "S'il te plaît, c'est important pour moi. Juste cinq minutes, d'accord ?"),
    "Para mí no es fácil... ¿Tú qué sientes?": g("Voor mij is het niet makkelijk... Wat voel jij?", "It's not easy for me... How do you feel?", "Für mich ist das nicht leicht... Was fühlst du?", "Ce n'est pas facile pour moi... Et toi, qu'est-ce que tu ressens ?"),
    "Necesito tu opinión, de verdad. ¿Aceptarías el trabajo?": g("Ik heb echt je mening nodig. Zou je de baan aannemen?", "I really need your opinion. Would you accept the job?", "Ich brauche wirklich deine Meinung. Würdest du die Stelle annehmen?", "J'ai vraiment besoin de ton avis. Tu accepterais le travail ?"),
    "¿Quizás? Me pondría muy triste no volver a verte. ¿Me lo prometes?": g("Misschien? Ik zou heel verdrietig zijn als ik je niet meer zag. Beloof je het?", "Maybe? I'd be very sad not to see you again. Do you promise?", "Vielleicht? Ich wäre sehr traurig, dich nicht wiederzusehen. Versprichst du es mir?", "Peut-être ? Je serais très triste de ne plus te revoir. Tu me le promets ?"),
    "Gracias... ¿Y qué te gustaría preparar tú?": g("Dank je... En wat zou jij willen verzorgen?", "Thanks... And what would you like to take care of?", "Danke... Und was möchtest du übernehmen?", "Merci... Et toi, qu'est-ce que tu aimerais préparer ?"),
    "¡Gracias! ¿Me la haces con la catedral detrás?": g("Dank je! Wil je hem maken met de kathedraal erachter?", "Thanks! Will you take it with the cathedral behind me?", "Danke! Machst du es mit der Kathedrale im Hintergrund?", "Merci ! Tu la prends avec la cathédrale derrière ?"),
    "¿Sí? ¿Y de dónde vienes?": g("Ja? En waar kom je vandaan?", "Yes? And where are you from?", "Ja? Und woher kommst du?", "Oui ? Et tu viens d'où ?"),
    "¿Nada todavía? ¿Y qué te gustaría ver?": g("Nog niets? En wat zou je willen zien?", "Nothing yet? And what would you like to see?", "Noch nichts? Und was würdest du gern sehen?", "Rien encore ? Et qu'est-ce que tu aimerais voir ?"),
    "¡Gracias! Es muy especial para mí. ¿Me la haces con la catedral detrás?": g("Dank je! Het is heel bijzonder voor me. Wil je hem maken met de kathedraal erachter?", "Thanks! It's very special to me. Will you take it with the cathedral behind me?", "Danke! Das ist mir sehr wichtig. Machst du es mit der Kathedrale im Hintergrund?", "Merci ! Ça compte beaucoup pour moi. Tu la prends avec la cathédrale derrière ?"),
    "Para mí es muy emocionante. ¿Tú tienes familia de otro país?": g("Voor mij is het heel ontroerend. Heb jij familie uit een ander land?", "For me it's very moving. Do you have family from another country?", "Für mich ist das sehr bewegend. Hast du Familie aus einem anderen Land?", "Pour moi, c'est très émouvant. Toi, tu as de la famille d'un autre pays ?"),
    "¿Sí? ¿Con quién viajas?": g("Ja? Met wie reis je?", "Yes? Who are you travelling with?", "Ja? Mit wem reist du?", "Oui ? Avec qui tu voyages ?"),
    "¡Será muy divertido! Habrá música y baile. ¿Te animas?": g("Het wordt heel leuk! Er is muziek en dans. Heb je zin?", "It'll be great fun! There'll be music and dancing. Are you up for it?", "Das wird richtig lustig! Es gibt Musik und Tanz. Hast du Lust?", "Ça va être très sympa ! Il y aura de la musique et de la danse. Ça te dit ?"),
    "¡Qué bien! ¿Y qué hacen mientras tanto?": g("Wat leuk! En wat doen jullie in de tussentijd?", "Great! And what are you doing in the meantime?", "Wie schön! Und was macht ihr in der Zwischenzeit?", "Super ! Et qu'est-ce que vous faites en attendant ?"),
    "¿Nada especial? Seguro que vieron algo bonito. ¿Fueron a la montaña?": g("Niets bijzonders? Jullie hebben vast iets moois gezien. Zijn jullie de berg op geweest?", "Nothing special? You must have seen something nice. Did you go up the mountain?", "Nichts Besonderes? Ihr habt bestimmt etwas Schönes gesehen. Wart ihr auf dem Berg?", "Rien de spécial ? Vous avez sûrement vu quelque chose de beau. Vous êtes allés à la montagne ?"),
    "Sí... no sé cómo voy a volver. ¿Ustedes cómo van a Madrid?": g("Ja... ik weet niet hoe ik terug moet. Hoe gaan jullie naar Madrid?", "Yes... I don't know how I'll get back. How are you getting to Madrid?", "Ja... ich weiß nicht, wie ich zurückkomme. Wie fahrt ihr nach Madrid?", "Oui... je ne sais pas comment je vais rentrer. Et vous, vous allez à Madrid comment ?"),
    "¿Les va bien a las nueve?": g("Komt negen uur jullie uit?", "Does nine o'clock suit you?", "Passt euch neun Uhr?", "Neuf heures, ça vous va ?"),
    "¿Para ustedes también ha sido un buen viaje?": g("Was het voor jullie ook een goede reis?", "Has it been a good trip for you too?", "War es für euch auch eine schöne Reise?", "Pour vous aussi, ça a été un bon voyage ?"),
    "Perdona, no sé por qué te cuento esto... ¿A ti te ha pasado algo así?": g("Sorry, ik weet niet waarom ik je dit vertel... Heb jij zoiets ook meegemaakt?", "Sorry, I don't know why I'm telling you this... Has something like that happened to you?", "Entschuldige, ich weiß nicht, warum ich dir das erzähle... Ist dir so etwas auch passiert?", "Pardon, je ne sais pas pourquoi je te raconte ça... Ça t'est déjà arrivé, quelque chose comme ça ?"),
    "Ella era muy especial para mí... ¿Quieres saber cómo era?": g("Ze was heel bijzonder voor me... Wil je weten hoe ze was?", "She was very special to me... Do you want to know what she was like?", "Sie war etwas ganz Besonderes für mich... Willst du wissen, wie sie war?", "Elle comptait énormément pour moi... Tu veux savoir comment elle était ?"),
    "Lo digo en serio. ¿Les gustaría conocer Argentina?": g("Ik meen het. Zouden jullie Argentinië willen zien?", "I mean it. Would you like to see Argentina?", "Ich meine das ernst. Würdet ihr Argentinien gern kennenlernen?", "Je suis sérieux. Vous aimeriez découvrir l'Argentine ?"),
    "¿Así, sin más? ¿Me escribirán algún día?": g("Zomaar? Sturen jullie me ooit een bericht?", "Just like that? Will you write to me some day?", "Einfach so? Schreibt ihr mir irgendwann?", "Comme ça ? Vous m'écrirez un jour ?"),
    "Sí, ¡qué calor! ¿Y tú cómo lo llevas?": g("Ja, wat een hitte! En hoe hou jij het vol?", "Yes, so hot! And how are you coping?", "Ja, so eine Hitze! Und wie kommst du damit klar?", "Oui, quelle chaleur ! Et toi, tu supportes comment ?"),
    "¿Trabajas? ¿Y en qué trabajas, si se puede saber?": g("Je werkt? En wat voor werk doe je, als ik vragen mag?", "Working? And what do you do, if I may ask?", "Du arbeitest? Und was arbeitest du, wenn ich fragen darf?", "Tu travailles ? Et tu fais quoi, si ce n'est pas indiscret ?"),
    "Adiós... ¿Nos vemos otro día?": g("Dag... Zien we elkaar een andere keer?", "Bye... See you another day?", "Tschüss... Sehen wir uns ein andermal?", "Au revoir... On se voit un autre jour ?"),
    "¿Bien? ¿Y dónde has estado estos días?": g("Goed? En waar ben je de afgelopen dagen geweest?", "Fine? And where have you been the last few days?", "Gut? Und wo warst du die letzten Tage?", "Bien ? Et où étais-tu ces derniers jours ?"),
    "Me alegro. ¿Y qué tal tu padre? ¿Sigue trabajando?": g("Fijn. En hoe gaat het met je vader? Werkt hij nog?", "I'm glad. And how's your father? Is he still working?", "Das freut mich. Und wie geht es deinem Vater? Arbeitet er noch?", "Tant mieux. Et ton père, ça va ? Il travaille toujours ?"),
    "No me importó nada, ¿eh? ¿Te gustan las plantas?": g("Ik vond het helemaal niet erg, hoor! Hou je van planten?", "I didn't mind at all! Do you like plants?", "Das hat mir gar nichts ausgemacht! Magst du Pflanzen?", "Ça ne m'a pas du tout dérangée, hein ! Tu aimes les plantes ?"),
    "¡Anímate! Hago muchos y sola no me los como. ¿Vienes?": g("Kom op! Ik maak er veel en alleen eet ik ze niet op. Kom je?", "Go on! I make lots and I can't eat them all alone. Are you coming?", "Komm schon! Ich mache viele und allein esse ich sie nicht auf. Kommst du?", "Allez ! J'en fais beaucoup et toute seule, je ne les mange pas. Tu viens ?"),
    "¿Con mucho azúcar o poco? ¿Te gustan los churros?": g("Met veel of weinig suiker? Hou je van churros?", "With lots of sugar or a little? Do you like churros?", "Mit viel oder wenig Zucker? Magst du Churros?", "Avec beaucoup de sucre ou peu ? Tu aimes les churros ?"),
    "¿No te interesa? Era muy bonito... ¿Quieres que te cuente cómo era?": g("Interesseert het je niet? Het was heel mooi... Zal ik je vertellen hoe het was?", "Aren't you interested? It was very nice... Shall I tell you what it was like?", "Interessiert es dich nicht? Es war sehr schön... Soll ich dir erzählen, wie es war?", "Ça ne t'intéresse pas ? C'était très joli... Tu veux que je te raconte comment c'était ?"),
    "Gracias... ¿Me ayudas a limpiarlo? Yo ya no me agacho bien.": g("Dank je... Help je me het op te ruimen? Ik kan zelf niet goed meer bukken.", "Thanks... Will you help me clean it up? I can't bend down well any more.", "Danke... Hilfst du mir beim Aufwischen? Ich kann mich nicht mehr gut bücken.", "Merci... Tu m'aides à nettoyer ? Je n'arrive plus bien à me baisser."),
    "De verdad, me alegras el día. ¿Volverás pronto?": g("Echt, je maakt mijn dag goed. Kom je snel terug?", "Really, you make my day. Will you come back soon?", "Wirklich, du machst mir den Tag schöner. Kommst du bald wieder?", "Vraiment, tu illumines ma journée. Tu reviendras bientôt ?"),
    "Es algo importante para mí. ¿Tienes un momento para escucharme?": g("Het is iets belangrijks voor me. Heb je even tijd om naar me te luisteren?", "It's something important to me. Have you got a moment to listen to me?", "Es ist mir wichtig. Hast du einen Moment Zeit, mir zuzuhören?", "C'est quelque chose d'important pour moi. Tu as un moment pour m'écouter ?"),
    "Me cuesta mucho, ¿sabes? ¿Tú qué piensas?": g("Het valt me heel zwaar, weet je? Wat denk jij?", "It's very hard for me, you know? What do you think?", "Es fällt mir sehr schwer, weißt du? Was meinst du?", "C'est très dur pour moi, tu sais ? Qu'est-ce que tu en penses ?"),
    "Son muy importantes para mí... ¿Las cuidarías bien?": g("Ze zijn heel belangrijk voor me... Zou je er goed voor zorgen?", "They're very important to me... Would you look after them well?", "Sie sind mir sehr wichtig... Würdest du dich gut um sie kümmern?", "Elles comptent beaucoup pour moi... Tu en prendrais bien soin ?"),
    "¿No lo sabes? ¿Te gusta vivir aquí?": g("Weet je het niet? Woon je hier graag?", "You don't know? Do you like living here?", "Du weißt es nicht? Wohnst du gern hier?", "Tu ne sais pas ? Tu aimes vivre ici ?"),
    "¿Vendrás a verme algún día, cariño?": g("Kom je me ooit opzoeken, lieverd?", "Will you come and see me some day, dear?", "Kommst du mich mal besuchen, Schatz?", "Tu viendras me voir un jour, mon cœur ?"),
    "Hola. Me alegro de que haya podido venir. ¿Qué tal está?": g("Hallo. Fijn dat u kon komen. Hoe gaat het met u?", "Hello. I'm glad you could make it. How are you?", "Hallo. Schön, dass Sie kommen konnten. Wie geht es Ihnen?", "Bonjour. Je suis content que vous ayez pu venir. Comment allez-vous ?"),
    "No se preocupe. ¿Dónde ha trabajado antes, aunque sea poco tiempo?": g("Maakt u zich geen zorgen. Waar hebt u eerder gewerkt, al was het maar kort?", "Don't worry. Where have you worked before, even if only briefly?", "Keine Sorge. Wo haben Sie vorher gearbeitet, auch wenn es nur kurz war?", "Ne vous inquiétez pas. Où avez-vous travaillé avant, même peu de temps ?"),
    "Entiendo. ¿Y qué le gusta de este trabajo, aparte del sueldo?": g("Ik begrijp het. En wat spreekt u aan in dit werk, behalve het salaris?", "I understand. And what do you like about this job, apart from the salary?", "Ich verstehe. Und was gefällt Ihnen an dieser Arbeit, abgesehen vom Gehalt?", "Je comprends. Et qu'est-ce qui vous plaît dans ce travail, à part le salaire ?"),
    "Me alegro. ¿Ha venido en metro o en coche?": g("Fijn. Bent u met de metro of met de auto gekomen?", "I'm glad. Did you come by metro or by car?", "Das freut mich. Sind Sie mit der U-Bahn oder mit dem Auto gekommen?", "Tant mieux. Vous avez pris le métro ou la voiture ?"),
    "¿El trabajo? ¿Y qué le hizo quedarse en España?": g("Het werk? En waarom bent u in Spanje gebleven?", "Work? And what made you stay in Spain?", "Die Arbeit? Und was hat Sie in Spanien bleiben lassen?", "Le travail ? Et qu'est-ce qui vous a fait rester en Espagne ?"),
    "Tómese su tiempo. ¿Recuerda algún problema con un cliente?": g("Neemt u rustig de tijd. Herinnert u zich een probleem met een klant?", "Take your time. Do you remember a problem with a customer?", "Lassen Sie sich Zeit. Erinnern Sie sich an ein Problem mit einem Kunden?", "Prenez votre temps. Vous vous souvenez d'un problème avec un client ?"),
    "¿Ninguna? ¿No quiere saber cómo es el equipo?": g("Geen enkele? Wilt u niet weten hoe het team is?", "None at all? Don't you want to know what the team is like?", "Keine? Möchten Sie nicht wissen, wie das Team ist?", "Aucune ? Vous ne voulez pas savoir comment est l'équipe ?"),
    "Lucía va a ser su jefa si todo va bien. ¿Quiere saludarla?": g("Lucía wordt uw leidinggevende als alles goed gaat. Wilt u haar begroeten?", "Lucía will be your manager if all goes well. Would you like to say hello?", "Lucía wird Ihre Vorgesetzte, wenn alles gut geht. Möchten Sie sie begrüßen?", "Lucía sera votre responsable si tout va bien. Vous voulez la saluer ?"),
    "Entiendo. No son muchos sábados, se lo aseguro. ¿Podría trabajar alguno?": g("Ik begrijp het. Het zijn niet veel zaterdagen, dat beloof ik. Zou u er af en toe een kunnen werken?", "I understand. It's not many Saturdays, I assure you. Could you work the odd one?", "Ich verstehe. Es sind nicht viele Samstage, das versichere ich Ihnen. Könnten Sie ab und zu einen arbeiten?", "Je comprends. Ce ne sont pas beaucoup de samedis, je vous l'assure. Vous pourriez en faire quelques-uns ?"),
    "¿Podría darme una cifra más concreta?": g("Kunt u me een concreter bedrag noemen?", "Could you give me a more specific figure?", "Könnten Sie mir eine konkretere Zahl nennen?", "Pourriez-vous me donner un chiffre plus précis ?"),
    "¿Seguro? Es su oportunidad de preguntar lo que quiera.": g("Zeker weten? Dit is uw kans om te vragen wat u wilt.", "Are you sure? This is your chance to ask whatever you like.", "Sicher? Das ist Ihre Gelegenheit, alles zu fragen, was Sie möchten.", "Vraiment ? C'est l'occasion de poser toutes les questions que vous voulez."),
    "¿Le sorprende? ¿Acepta el puesto?": g("Bent u verrast? Neemt u de functie aan?", "Are you surprised? Do you accept the job?", "Überrascht Sie das? Nehmen Sie die Stelle an?", "Ça vous surprend ? Vous acceptez le poste ?"),
    "¿Quiere leer el contrato antes de firmar?": g("Wilt u het contract lezen voordat u tekent?", "Would you like to read the contract before signing?", "Möchten Sie den Vertrag vor der Unterschrift lesen?", "Voulez-vous lire le contrat avant de signer ?"),
    "¿Cuánto tiempo tiene que avisar a su empresa actual?": g("Hoe lang van tevoren moet u uw huidige werkgever laten weten dat u weggaat?", "How much notice do you have to give your current employer?", "Wie lange müssen Sie Ihrem jetzigen Arbeitgeber vorher Bescheid geben?", "Combien de temps à l'avance devez-vous prévenir votre employeur actuel ?"),
    "De nada. ¿Por qué es tan importante para usted escuchar al cliente?": g("Graag gedaan. Waarom is luisteren naar de klant zo belangrijk voor u?", "You're welcome. Why is listening to the customer so important to you?", "Gern geschehen. Warum ist es Ihnen so wichtig, dem Kunden zuzuhören?", "De rien. Pourquoi est-ce si important pour vous d'écouter le client ?"),
    "¿Tiene alguna pregunta antes del primer día?": g("Hebt u nog vragen voordat u begint?", "Do you have any questions before the first day?", "Haben Sie vor dem ersten Tag noch eine Frage?", "Vous avez une question avant le premier jour ?"),
    "Vaya... parece que hoy no tienes muchas ganas de hablar.": g("Hm... het lijkt erop dat je vandaag niet zo'n zin hebt om te praten.", "Oh... it seems you don't really feel like talking today.", "Hm... du hast heute anscheinend nicht viel Lust zu reden.", "Bon... on dirait que tu n'as pas trop envie de parler aujourd'hui."),
    "Ah... me quedo con las ganas de saber más.": g("Ah... jammer, ik had graag meer gehoord.", "Ah... shame, I'd have liked to hear more.", "Ach... schade, ich hätte gern mehr gehört.", "Ah... dommage, j'aurais aimé en savoir plus."),
    "Bueno... se nota que hoy no es un buen día para charlar.": g("Nou... je merkt dat het vandaag geen goede dag is om te kletsen.", "Well... you can tell today isn't a good day for a chat.", "Na ja... man merkt, dass heute kein guter Tag zum Plaudern ist.", "Bon... on voit bien qu'aujourd'hui, ce n'est pas le jour pour bavarder."),
    "Vaya... parece que hoy prefiere no hablar mucho.": g("Hm... het lijkt erop dat u vandaag liever niet veel praat.", "Oh... it seems you'd rather not talk much today.", "Hm... Sie möchten heute anscheinend nicht viel reden.", "Bon... on dirait que vous préférez ne pas trop parler aujourd'hui."),
    "Entiendo... quizá hoy no es buen momento.": g("Ik begrijp het... misschien is het vandaag geen goed moment.", "I understand... perhaps today isn't a good time.", "Ich verstehe... vielleicht ist heute kein guter Moment.", "Je comprends... ce n'est peut-être pas le bon moment aujourd'hui."),
    "Bueno... veo que tiene prisa.": g("Nou... ik zie dat u haast hebt.", "Well... I can see you're in a hurry.", "Na ja... ich sehe, Sie haben es eilig.", "Bon... je vois que vous n'avez pas beaucoup de temps.")
  };
  function vertaling(es) { return Object.prototype.hasOwnProperty.call(VERTALING, es) ? VERTALING[es] : null; }

  // ---------- Hulpfuncties (los te testen) ----------
  // ---------- Echte fouten ----------
  // De foute reactie is de goede reactie met één fout die taalleerders echt maken: een verkeerd lidwoord, een verkeerde
  // werkwoordsvorm, de verkeerde woordvolgorde, je en u door elkaar, of een losse constructiefout ("Could you to help").
  // Betekenis en vertaling eronder zijn gelijk aan de goede reactie: je moet de fout zelf zien.
  // De partner herhaalt dan de goede zin ("Bedoel je: …?") en de app legt in je eigen taal uit wat er misging.
  // Lukt geen enkele regel, dan blijft de oude foute reactie staan.
  var FOUT_UITLEG = {
    lidwoord: { nl: "Let op het lidwoord: {j}, niet {f}.", en: "Watch the article: {j}, not {f}.", de: "Achte auf den Artikel: {j}, nicht {f}.", fr: "Attention à l'article : {j}, pas {f}.", es: "Ojo con el artículo: {j}, no {f}." },
    werkwoord: { nl: "Let op de werkwoordsvorm: {j}, niet {f}.", en: "Watch the verb form: {j}, not {f}.", de: "Achte auf die Verbform: {j}, nicht {f}.", fr: "Attention à la forme du verbe : {j}, pas {f}.", es: "Ojo con la forma del verbo: {j}, no {f}." },
    volgorde: { nl: "Let op de woordvolgorde: {j}, niet {f}.", en: "Watch the word order: {j}, not {f}.", de: "Achte auf die Wortstellung: {j}, nicht {f}.", fr: "Attention à l'ordre des mots : {j}, pas {f}.", es: "Ojo con el orden de las palabras: {j}, no {f}." },
    aanspreek: { nl: "In deze situatie spreek je de ander beleefd aan: {j}, niet {f}.", en: "In this situation you speak politely: {j}, not {f}.", de: "In dieser Situation sprichst du höflich (Sie): {j}, nicht {f}.", fr: "Dans cette situation, on vouvoie : {j}, pas {f}.", es: "En esta situación se habla de usted: {j}, no {f}." },
    bijvoeglijk: { nl: "Let op de vorm van het bijvoeglijk naamwoord: {j}, niet {f}.", en: "Watch the adjective form: {j}, not {f}.", de: "Achte auf die Form des Adjektivs: {j}, nicht {f}.", fr: "Attention à la forme de l'adjectif : {j}, pas {f}.", es: "Ojo con la forma del adjetivo: {j}, no {f}." },
    mis: { nl: "Dit antwoord hoort bij een andere vraag. Lees nog eens wat de ander zegt.", en: "This answer belongs to a different question. Read again what the other person says.", de: "Diese Antwort gehört zu einer anderen Frage. Lies noch einmal, was der andere sagt.", fr: "Cette réponse correspond à une autre question. Relis ce que dit l'autre.", es: "Esta respuesta es para otra pregunta. Vuelve a leer lo que te dicen." },
    zinsbouw: { nl: "Let op de zinsbouw: {j}, niet {f}.", en: "Watch the sentence structure: {j}, not {f}.", de: "Achte auf den Satzbau: {j}, nicht {f}.", fr: "Attention à la construction : {j}, pas {f}.", es: "Ojo con la construcción: {j}, no {f}." }
  };
  // De partner herhaalt de goede zin, in de taal van het gesprek (je / u)
  var HERHAAL = {
    es: ["¿Quieres decir: «{z}»?", "¿Quiere decir: «{z}»?"], de: ["Meinst du: „{z}“?", "Meinen Sie: „{z}“?"],
    fr: ["Tu veux dire : « {z} » ?", "Vous voulez dire : « {z} » ?"], en: ["Do you mean: “{z}”?", "Do you mean: “{z}”?"],
    nl: ["Bedoel je: ‘{z}’?", "Bedoelt u: ‘{z}’?"]
  };
  // Elke regel: [soort, patroon, vervanging]. De vervanging mag een functie zijn. Alleen de eerste plek die past verandert.
  var LT = "\\p{L}";
  function w(p) { return new RegExp(p, "gu"); }
  var FOUT_REGELS = {
    es: [
      ["aanspreek", w("(^|[\\s¿¡])(Puede|puede|Sabe|sabe|Tiene|tiene|Podría|podría|Perdone|Disculpe|usted)(?![" + LT + "])"), function (m, a, b, i, z) { if (/^(puede|sabe|tiene|podría)$/.test(b) && !/[¿]\s*(me |le |nos )?$/.test(z.slice(0, i + a.length))) return m; return a + { Puede: "Puedes", puede: "puedes", Sabe: "Sabes", sabe: "sabes", Tiene: "Tienes", tiene: "tienes", "Podría": "Podrías", "podría": "podrías", Perdone: "Perdona", Disculpe: "Disculpa", usted: "tú" }[b]; }, true],
      ["werkwoord", w("(^|[\\s¿¡])(Dónde está|dónde está|Dónde hay|dónde hay)(?![" + LT + "])"), function (m, a, b) { return a + { "Dónde está": "Dónde hay", "dónde está": "dónde hay", "Dónde hay": "Dónde está", "dónde hay": "dónde está" }[b]; }],
      ["werkwoord", w("(^|[\\s¿¡])(me gusta|me encanta|me interesa)(?![" + LT + "])"), function (m, a, b) { return a + b.replace(/a$/, "o"); }],
      ["werkwoord", w("(^|[\\s¿¡])(estoy) (bien|cansad[oa]|content[oa]|nervios[oa]|enferm[oa]|perdid[oa]|ocupad[oa]|list[oa])(?![" + LT + "])"), function (m, a, b, c) { return a + "soy " + c; }],
      ["werkwoord", w("(^|[\\s¿¡,])(soy|tengo|quiero|puedo|voy|hago|prefiero|necesito|vivo|busco|llamo|trabajo en|estudio|hablo)(?![" + LT + "])"), function (m, a, b) { return a + { soy: "es", tengo: "tiene", quiero: "quiere", puedo: "puede", voy: "va", hago: "hace", prefiero: "prefiere", necesito: "necesita", vivo: "vive", busco: "busca", llamo: "llama", "trabajo en": "trabaja en", estudio: "estudia", hablo: "habla" }[b]; }],
      ["lidwoord", w("(^|[\\s¿¡])(El|el|La|la|Un|un|Una|una|Los|los|Las|las) (" + LT + "{3,})"), function (m, a, b, c, i, z) { if (/(?:^|\s)(me|te|se|nos|os|le|les|lo|no|ya|que|yo|tú|él|ella|usted|ustedes|nosotros)\s*$/i.test(z.slice(0, i + a.length)) || /^(la|las|los|lo|La|Las|Los)$/.test(b) && /(é|ó|aste|aron|amos|o)$/.test(c) && !/^(caf|beb|men)/.test(c)) return m; var s = { El: "La", el: "la", La: "El", la: "el", Un: "Una", un: "una", Una: "Un", una: "un", Los: "Las", los: "las", Las: "Los", las: "los" }; return a + s[b] + " " + c; }],
      ["lidwoord", w("(^|\\s)(del|al) (" + LT + "{3,})"), function (m, a, b, c) { return a + (b === "del" ? "de la" : "a la") + " " + c; }]
    ],
    de: [
      ["aanspreek", w("(^|\\s)(Können Sie|Haben Sie|Sind Sie|Wissen Sie|Entschuldigen Sie|Möchten Sie|Kommen Sie)(?![" + LT + "])"), function (m, a, b) { return a + { "Können Sie": "Kannst du", "Haben Sie": "Hast du", "Sind Sie": "Bist du", "Wissen Sie": "Weißt du", "Entschuldigen Sie": "Entschuldige", "Möchten Sie": "Möchtest du", "Kommen Sie": "Kommst du" }[b]; }, true],
      ["volgorde", w("^(Heute|Morgen|Gestern|Jetzt|Dann|Hier|Danach|Normalerweise|Am Wochenende|Am Abend) (" + LT + "+) (ich|wir)(?![" + LT + "])"), function (m, a, b, c) { return a + " " + c + " " + b; }],
      ["werkwoord", w("(^|\\s)([Ii]ch) (bin|habe|kann|will|möchte|muss|darf|weiß)(?![" + LT + "])"), function (m, a, i, b) { return a + i + " " + { bin: "ist", habe: "hat", kann: "kannst", will: "willst", "möchte": "möchtest", muss: "musst", darf: "darfst", "weiß": "weißt" }[b]; }],
      ["werkwoord", w("(^|[.!?]\\s|,\\s|\\baber\\s|\\bund\\s)([Ii]ch) (" + LT + "{2,}e)(?![" + LT + "])"), function (m, a, i, b) { return /^(gerne|eine|keine|meine|deine|seine|ihre|unsere|eure|schon|sehr|sie|die|diese|jede|alle|beide|mehrere|einige|ganze|hier|ohne|bitte|habe|bin)$/i.test(b) ? m : a + i + " " + b.slice(0, -1) + "t"; }],
      ["lidwoord", w("(^|\\s)(mit|von|bei|zu|aus|nach|seit) (der|dem) (\\p{Lu}" + LT + "{2,})"), function (m, a, v, b, c) { return a + v + " " + (b === "der" ? "die" : "den") + " " + c; }],
      ["lidwoord", w("(^|\\s)(der|die|das|Der|Die|Das|ein|eine|einen|Ein|Eine|Einen) (\\p{Lu}" + LT + "{2,})"), function (m, a, b, c) { var s = { der: "die", die: "der", das: "die", Der: "Die", Die: "Der", Das: "Die", ein: "eine", eine: "ein", einen: "eine", Ein: "Eine", Eine: "Ein", Einen: "Eine" }; return a + s[b] + " " + c; }]
    ],
    fr: [
      ["aanspreek", w("(^|\\s)(Pouvez-vous|Avez-vous|Êtes-vous|Savez-vous|Excusez-moi|Voulez-vous|vous pouvez|vous avez|vous êtes|s'il vous plaît)(?![" + LT + "])"), function (m, a, b) { return a + { "Pouvez-vous": "Peux-tu", "Avez-vous": "As-tu", "Êtes-vous": "Es-tu", "Savez-vous": "Sais-tu", "Excusez-moi": "Excuse-moi", "Voulez-vous": "Veux-tu", "vous pouvez": "tu peux", "vous avez": "tu as", "vous êtes": "tu es", "s'il vous plaît": "s'il te plaît" }[b]; }, true],
      ["werkwoord", w("(^|\\s)([Jj]e) (suis|peux|veux|vais|fais|voudrais|dois|sais|viens|prends)(?![" + LT + "])"), function (m, a, j, b) { return a + j + " " + { suis: "est", peux: "peut", veux: "veut", vais: "va", fais: "fait", voudrais: "voudrait", dois: "doit", sais: "sait", viens: "vient", prends: "prend" }[b]; }],
      ["zinsbouw", w("(^|\\s)([Jj])'(ai|aime|habite|adore|arrive|attends|appelle|étudie|espère)(?![" + LT + "])"), function (m, a, j, b) { return a + j + "e " + b; }],
      ["lidwoord", w("(^|\\s)(Le|le|La|la|Un|un|Une|une) (" + LT + "{3,})"), function (m, a, b, c, i, z) { if (/(?:^|\s)(je|j'|tu|il|elle|on|nous|vous|ils|elles|ne|me|te|se|ça)\s*$/i.test(z.slice(0, i + a.length)) || /^(le|la|Le|La)$/.test(b) && /(er|ir|re|oir)$/.test(c)) return m; var s = { Le: "La", le: "la", La: "Le", la: "le", Un: "Une", un: "une", Une: "Un", une: "un" }; return a + s[b] + " " + c; }],
      ["lidwoord", w("(^|\\s)(beaucoup|peu|trop|assez) de (" + LT + "{3,})"), function (m, a, b, c) { return a + b + " des " + c; }],
      ["lidwoord", w("(^|\\s)(du|au) (" + LT + "{3,})"), function (m, a, b, c) { return a + (b === "du" ? "de la" : "à la") + " " + c; }]
    ],
    en: [
      ["werkwoord", w("(^|[\\s,])I (arrived|came|went|saw|bought|met|visited|started|moved) (yesterday|last week|last month|last year|two days ago|a week ago)(?![" + LT + "])"), function (m, a, b, c) { return a + "I have " + ({ came: "come", went: "gone", saw: "seen" }[b] || b) + " " + c; }],
      ["zinsbouw", w("(^|\\s)by (metro|bus|train|car|taxi|bike|plane|tube|underground)(?![" + LT + "])"), function (m, a, b) { return a + "with the " + b; }],
      ["werkwoord", w("(^|\\s)(people|children|police) are(?![" + LT + "])"), function (m, a, b) { return a + b + " is"; }],
      ["volgorde", w("(^|[.!?]\\s|, but\\s|, and\\s)(Today|today|Tomorrow|tomorrow|Every day|every day|Now|now|Then|then|Yesterday|yesterday) (I|we) (" + LT + "+)"), function (m, a, t, i, v) { return /^(can|will|would|could|must|also|always|never|really|just|am|was|have|had)$/.test(v) ? m : a + t + " " + v + " " + i; }],
      ["volgorde", w("(^|[.!?]\\s)(Do|do) you (know|have|want|like|need|speak|live|work|think|remember)(?![" + LT + "])"), function (m, a, d, b) { return a + (d === "Do" ? b.charAt(0).toUpperCase() + b.slice(1) : b) + " you"; }],
      ["zinsbouw", w("(^|\\s)(Thank you|thank you)(?![" + LT + "])"), function (m, a, b) { return a + (b === "Thank you" ? "Thanks you" : "thanks you"); }],
      ["werkwoord", w("(^|\\s)(There are|there are|We're|we're|They're|they're)(?![" + LT + "])"), function (m, a, b) { return a + { "There are": "There is", "there are": "there is", "We're": "We is", "we're": "we is", "They're": "They is", "they're": "they is" }[b]; }],
      ["werkwoord", w("(^|\\s)(doesn't|isn't)(?![" + LT + "])"), function (m, a, b) { return a + (b === "doesn't" ? "don't" : "aren't"); }],
      ["zinsbouw", w("(^|\\s)([Cc]ould you|[Cc]an you|[Ww]ould you|[Cc]an I|[Cc]ould I|I can|I could|I must|I will|I'll|we can|you can) (" + LT + "+)"), function (m, a, b, c) { return /^(not|to|please|also|just|really|still|only|always|never)$/.test(c) ? m : a + b + " to " + c; }],
      ["werkwoord", w("(^|\\s)I (am|have|want|need|like|love|live|work|think|know|speak|study|come|go|prefer)(?![" + LT + "'])"), function (m, a, b) { return a + "I " + ({ am: "is", have: "has", go: "goes" }[b] || b + "s"); }],
      ["werkwoord", w("(^|\\s)I'm(?![" + LT + "])"), function (m, a) { return a + "I is"; }],
      ["werkwoord", w("(^|\\s)(Do you|do you)(?![" + LT + "])"), function (m, a, b) { return a + (b === "Do you" ? "Does you" : "does you"); }],
      ["lidwoord", w("(^|\\s)(an|An) (" + LT + "{2,})"), function (m, a, b, c) { return a + (b === "An" ? "A" : "a") + " " + c; }],
      ["lidwoord", w("(^|\\s)(a|A) ([aeiou]" + LT + "+)"), function (m, a, b, c) { return a + (b === "A" ? "An" : "an") + " " + c; }]
    ],
    nl: [
      ["aanspreek", w("(^|\\s)(Dank u|dank u|uw|u)(?![" + LT + "])"), function (m, a, b) { return a + { "Dank u": "Dank je", "dank u": "dank je", uw: "jouw", u: "je" }[b]; }, true],
      ["zinsbouw", w("(^|\\s)([Ii]k) heet (" + LT + "+)"), function (m, a, i, n) { return a + i + " heet mij " + n; }],
      ["volgorde", w("(^|\\s)([Ii]k) (" + LT + "+) graag(?![" + LT + "])"), function (m, a, i, v) { return /^(wil|zou|heb|ben|doe|ga|kom)$/.test(v) ? m : a + i + " graag " + v; }],
      ["zinsbouw", w("(^|\\s)(moet|kan|kun|kunt|wil|wilt|mag|zal|ga|gaat) (ik|je|jij|u|we|wij)( [^.?!,]*?)? (" + LT + "{3,}en)([?.!])"), function (m, a, h, wie, mid, inf, p) { return /^(even|eten|open|morgen|tien|zeven|negen|binnen|buiten|boven|beneden|samen|alleen|graag)$/.test(inf) ? m : a + h + " " + wie + (mid || "") + " te " + inf + p; }],
      ["lidwoord", w("(^|[.!?]\\s)(De|Het) (\\p{Ll}{3,})"), function (m, a, b, c) { return /^(is|was|wordt|gaat|kost|lijkt|regent|spijt|klinkt|duurt|ligt|staat|zit|kan|moet|mag|zal|wil|heeft|geeft|valt|past|smaakt|werkt|komt|doet|maakt|hangt|blijft|wordt|ene|andere|eerste|laatste|beste|volgende)$/.test(c) || /(t|de|te|den|ten)$/.test(c) ? m : a + (b === "De" ? "Het" : "De") + " " + c; }],
      ["aanspreek", w("(^|\\s)(Kunt u|Heeft u|Wilt u|Bent u|Weet u|Kent u|Zou u|Mag ik u)(?![" + LT + "])"), function (m, a, b) { return a + { "Kunt u": "Kun je", "Heeft u": "Heb je", "Wilt u": "Wil je", "Bent u": "Ben je", "Weet u": "Weet je", "Kent u": "Ken je", "Zou u": "Zou je", "Mag ik u": "Mag ik je" }[b]; }, true],
      ["volgorde", w("^(Morgen|Vandaag|Gisteren|Nu|Dan|Daarna|Straks|Vanavond|Meestal|In het weekend) (" + LT + "+) (ik|we|wij)(?![" + LT + "])"), function (m, a, b, c) { return a + " " + c + " " + b; }],
      ["werkwoord", w("(^|[\\s¿])(Woon|Werk|Heb|Wil|Kun|Ga|Kom|Ken|Spreek|Drink|Eet|Wacht|Zoek) (jij|je)(?![" + LT + "])"), function (m, a, b, c) { return a + ({ Heb: "Hebt", Wil: "Wilt", Kun: "Kunt", Ga: "Gaat", Kom: "Komt" }[b] || b + "t") + " " + c; }],
      ["werkwoord", w("(^|\\s)([Ii]k) (ben|heb|wil|kan|ga|kom|woon|werk|zoek|spreek|denk|vind|hoop|leer|drink|neem)(?![" + LT + "])"), function (m, a, i, b) { return a + i + " " + ({ ben: "is", heb: "heeft", wil: "wilt", kan: "kunt", ga: "gaat", kom: "komt", vind: "vindt" }[b] || b + "t"); }],
      ["bijvoeglijk", w("(^|\\s)(een|de|het|mijn|je|uw|onze|die|deze|dit|dat|zo'n) (" + LT + "{3,}[^i\\s])e (" + LT + "{3,})"), function (m, a, d, b, c) { if (/^(heel|erg|echt|zeer|best|veel)$/.test(b)) return m; return a + d + " " + b.replace(/(.)\1$/, "$1").replace(/([^aeiou])([aeiou])([^aeiou])$/, function (m0, x, y, z0) { return (b.match(/[aeiou]+/g) || []).length === 1 ? x + y + y + z0 : m0; }).replace(/v$/, "f").replace(/z$/, "s") + " " + c; }],
      ["zinsbouw", w("(^|\\s)(" + LT + "+er) dan(?![" + LT + "])"), function (m, a, b) { return a + b + " als"; }],
      ["lidwoord", w("(\\b(?:in|op|naar|van|bij|met|voor|uit|aan|om|door|over|tot|achter|naast|tegenover) )(de|het) (" + LT + "{3,})"), function (m, a, b, c) { return a + (b === "de" ? "het" : "de") + " " + c; }]
    ]
  };
  // Het stuk dat veranderd is (voor de uitleg): de woorden rond het verschil
  function foutStuk(goed, fout, soort) {
    var a = goed.split(/\s+/), b = fout.split(/\s+/), i = 0;
    while (i < a.length && i < b.length && a[i] === b[i]) i++;
    var ea = a.length - 1, eb = b.length - 1;
    while (ea >= i && eb >= i && a[ea] === b[eb]) { ea--; eb--; }
    var s = i;
    if (ea < s || eb < s) { s = Math.max(0, s - 1); ea = Math.min(a.length - 1, Math.max(ea, s) + 1); eb = Math.min(b.length - 1, Math.max(eb, s) + 1); }
    if (soort === "lidwoord" || soort === "bijvoeglijk") { ea = Math.min(a.length - 1, ea + 1); eb = Math.min(b.length - 1, eb + 1); }
    if (soort === "werkwoord" && s > 0 && ea === s && eb === s && !/[.!?]$/.test(a[s - 1])) s--;
    var schoon = function (x) { return x.join(" ").replace(/^[¿¡"“„«‘]+|[.,!?:;"”»’]+$/g, ""); };
    return { juist: schoon(a.slice(s, ea + 1)), fout: schoon(b.slice(s, eb + 1)) };
  }
  // Maak van een goede zin een zin met één echte fout. nr kiest tussen de regels die passen (afwisseling per beurt).
  function maakFout(zin, taal, formeel, nr) {
    var regels = FOUT_REGELS[taal]; if (!regels || !zin) return null;
    var kandidaten = [];
    regels.forEach(function (r) {
      if (r[3] && !formeel) return;   // je/u door elkaar alleen in een gesprek waarin je u zegt
      var klaar = false;
      var uit = zin.replace(r[1], function () {
        if (klaar) return arguments[0];
        var x = typeof r[2] === "function" ? r[2].apply(null, arguments) : r[2];
        if (x !== arguments[0]) klaar = true;
        return x;
      });
      if (uit !== zin && kandidaten.every(function (k) { return k.es !== uit; })) kandidaten.push({ es: uit, soort: r[0] });
    });
    if (!kandidaten.length) return null;
    // je/u-fout gaat voor in een formeel gesprek (dat is daar de echte valkuil), anders afwisselen
    var k = kandidaten[0].soort === "aanspreek" && (nr || 0) % 2 === 0 ? kandidaten[0] : kandidaten[(nr || 0) % kandidaten.length];
    var st = foutStuk(zin, k.es, k.soort);
    return { es: k.es, soort: k.soort, juist: st.juist, fout: st.fout };
  }
  // Uitleg bij een foute reactie, in de taal van de gebruiker
  function foutUitleg(info) {
    if (!info || !FOUT_UITLEG[info.soort]) return null;
    var u = {}, t = FOUT_UITLEG[info.soort];
    Object.keys(t).forEach(function (l) { u[l] = info.soort === "mis" ? t[l] : t[l].replace("{j}", "«" + info.juist + "»").replace("{f}", "«" + info.fout + "»"); });
    return u;
  }
  function herhaal(zin, formeel) { var h = HERHAAL[TAAL] || HERHAAL.es; return h[formeel ? 1 : 0].replace("{z}", zin); }
  // Zet in elk gesprek de foute reactie om naar een echte fout (bij het laden, één keer)
  function echteFouten() {
    var n = 0;
    SCENES.forEach(function (sc) {
      Object.keys(sc.versies).forEach(function (v) {
        sc.versies[v].forEach(function (b, bi) {
          var goed = null; b.opts.forEach(function (o) { if (o.k === "goed" && !goed) goed = o; });
          if (!goed) return;
          b.opts.forEach(function (o) {
            if (o.k !== "fout" || o.echt) return;
            var f = maakFout(goed.es, TAAL, !!sc.u, bi + n);
            o.onzin = o.es; o.onzinGl = o.gl;
            if (f) { o.es = f.es; o.gl = goed.gl; o.echt = { soort: f.soort, juist: f.juist, fout: f.fout, goed: goed.es }; return; }
            // geen regel past: een echt antwoord dat bij een andere vraag in dit gesprek hoort (je hebt de vraag verkeerd begrepen)
            var lijst = sc.versies[v], ander = null;
            for (var d = 1; d < lijst.length && !ander; d++) {
              [lijst[(bi + d) % lijst.length]].forEach(function (b2) { b2.opts.forEach(function (o2) { if (!ander && o2.k === "goed" && o2.es !== goed.es) ander = o2; }); });
            }
            if (!ander) { delete o.onzin; delete o.onzinGl; return; }
            o.es = ander.es; o.gl = ander.gl; o.echt = { soort: "mis", juist: "", fout: "", goed: goed.es };
          });
        });
        n++;
      });
    });
  }
  function scene(id) { for (var i = 0; i < SCENES.length; i++) if (SCENES[i].id === id) return SCENES[i]; return null; }
  function volgendeScene(id) { for (var i = 0; i < SCENES.length; i++) if (SCENES[i].id === id) return SCENES[(i + 1) % SCENES.length]; return SCENES[0]; }

  // ---------- Niveaus en voortgang ----------
  // Elk gesprek heeft 3 of 4 niveaus (zoveel als er versies zijn): 1 Basis (eenvoudig, met vertaling),
  // 2 Verdieping (persoonlijker), 3 Gevorderd (langer, verleden tijd, een kleine complicatie), 4 Vloeiend (diep en persoonlijk).
  // Op niveau 2 en hoger zie je de vertaling pas na een tik.
  // Gehaald (75% goed en tot het eind) = volgende keer een niveau hoger. Niet gehaald = één niveau terug (niet lager dan Basis).
  // Haal je het hoogste niveau, dan is het gesprek voltooid.
  var NIVEAUS = [
    { n: 1, naam: { nl: "Basis", en: "Basic", de: "Grundstufe", fr: "Base" } },
    { n: 2, naam: { nl: "Verdieping", en: "Deeper", de: "Vertiefung", fr: "Approfondissement" } },
    { n: 3, naam: { nl: "Gevorderd", en: "Advanced", de: "Fortgeschritten", fr: "Avancé" } },
    { n: 4, naam: { nl: "Vloeiend", en: "Fluent", de: "Fließend", fr: "Courant" } }
  ];
  function leeg() { return { keer: 0, beste: 0, gehaald: false }; }
  // Aantal niveaus van een gesprek
  function aantal(id) { var sc = typeof id === "string" ? scene(id) : id; return sc ? Object.keys(sc.versies).length : MAX_VERS; }
  // Stand van één gesprek. Leest ook de oudere opslag (versie, behaald, score, keer) van vóór de niveaus.
  function stand(opslag, id) {
    var r = opslag && opslag[id], max = aantal(id), st = { niveau: MIN_VERS, max: max, voltooid: false, keer: 0 }, k;
    for (k = 1; k <= max; k++) st["n" + k] = leeg();
    if (!r) return st;
    if (r.n1 || r.n2) {
      for (k = 1; k <= max; k++) if (r["n" + k]) st["n" + k] = r["n" + k];
    } else {
      // opslag van vóór de niveaus: alleen het laatste resultaat
      var oud = { keer: r.keer || 0, beste: r.score || 0, gehaald: !!r.behaald };
      if (r.versie === 2) { st.n1 = { keer: 0, beste: 100, gehaald: true }; st.n2 = oud; }
      else st.n1 = oud;
    }
    for (k = 1; k <= max; k++) st.keer += st["n" + k].keer;
    // Het niveau volgt het laatste gesprek: gehaald = een niveau hoger, niet gehaald = een niveau terug
    var v = Math.min(Math.max(r.versie || MIN_VERS, MIN_VERS), max);
    st.niveau = r.behaald ? Math.min(v + 1, max) : Math.max(v - 1, MIN_VERS);
    st.voltooid = !!st["n" + max].gehaald;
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
    var st = stand(opslag, id), pct = Math.round(res.score * 100), max = st.max;
    var nv = "n" + Math.min(Math.max(vers, 1), max), oud = st[nv];
    st[nv] = { keer: oud.keer + 1, beste: Math.max(oud.beste, pct), gehaald: oud.gehaald || res.behaald };
    var rec = { versie: vers, behaald: res.behaald, score: pct, keer: 0 };
    for (var k = 1; k <= max; k++) { rec["n" + k] = st["n" + k]; rec.keer += st["n" + k].keer; }
    nw[id] = rec;
    return nw;
  }

  // Eén gesprek wissen: je begint weer op Basis
  function reset(opslag, id) {
    var nw = {};
    Object.keys(opslag || {}).forEach(function (k) { if (k !== id) nw[k] = opslag[k]; });
    return nw;
  }

  // Totale voortgang: elk niveau van elk gesprek telt als één stap
  function voortgang(opslag) {
    var v = { stappen: 0, totaal: 0, voltooid: 0, gestart: 0, verdieping: 0 };
    SCENES.forEach(function (sc) {
      var st = stand(opslag, sc.id);
      v.totaal += st.max;
      for (var k = 1; k <= st.max; k++) if (st["n" + k].gehaald) v.stappen++;
      if (st.voltooid) v.voltooid++;
      if (st.keer) v.gestart++;
      if (st.niveau > MIN_VERS) v.verdieping++;
    });
    return v;
  }

  // Wat de partner na jouw reactie zegt. verder = er volgt nog een beurt (alleen bij een goede reactie)
  // Bij een fout antwoord krijg je een nieuwe kans: de partner reageert met één zin en je kiest opnieuw (zelfde beurt).
  // fouten = het aantal foute antwoorden in dit gesprek, deze meegeteld. 1e: "Wat bedoel je?", 2e: "Gaat het goed?",
  // 3e: de partner sluit het gesprek respectvol af.
  var MAX_FOUT = 3, MAX_MATIG = 2;
  function reactie(sc, vers, beurt, opt, fouten, matigen) {
    if (opt.k === "fout") {
      var n = Math.min(Math.max(fouten || 1, 1), MAX_FOUT), sl = sc.u ? SLUIT_FOUT_U : SLUIT_FOUT;
      // echte fout: de partner herhaalt de goede zin, de app legt de fout uit; bij de derde fout sluit de partner af
      // antwoord op een andere vraag: de partner vraagt wat je bedoelt (zoals vroeger), met de uitleg erbij
      if (opt.echt && opt.echt.soort === "mis") return { lijnen: [sl[n - 1]], verder: false, opnieuw: n < MAX_FOUT, uitleg: foutUitleg(opt.echt) };
      if (opt.echt) return { lijnen: [n < MAX_FOUT ? herhaal(opt.echt.goed, sc.u) : sl[MAX_FOUT - 1]], verder: false, opnieuw: n < MAX_FOUT, uitleg: foutUitleg(opt.echt) };
      return { lijnen: [sl[n - 1]], verder: false, opnieuw: n < MAX_FOUT };
    }
    if (opt.k === "matig") {
      var b = sc.versies[vers][beurt], m = Math.max(matigen || 1, 1);
      var em = sc.u ? EMOTIE_U : EMOTIE;
      // (matigen telt per beurt: de app zet de teller terug op 0 als het gesprek naar de volgende beurt gaat)
      // eerste korte antwoord in deze beurt: een passende vraag, zodat je het gesprek weer op gang kunt brengen
      if (m < MAX_MATIG && b && b.h) return { lijnen: [b.h], verder: false, opnieuw: true };
      // tweede korte antwoord in dezelfde beurt: de partner laat merken hoe dat overkomt en rondt af
      return { lijnen: [em[beurt % em.length]].concat(opt.r || []), verder: false, opnieuw: false };
    }
    var volgende = opt.k === "goed" && beurt + 1 < sc.versies[vers].length;
    return { lijnen: (opt.r || []).slice(), verder: volgende, opnieuw: false };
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

  // De gebruiker in de gesprekken. De app vervangt dit door de naam uit het noodformulier (Nood), of kiest bij een leeg
  // formulier een willekeurige naam. mail*: zoals de naam in een uitgespeld e-mailadres staat (anna punto jansen ...).
  var GEBRUIKER = { voor: "Anna", achter: "Jansen", mailVoor: "anna", mailAchter: "jansen",
    voornamen: ["Anna", "Sara", "Noa", "Eva", "Lucas", "Daniel", "Mila", "Sam", "Robin", "Julia", "Emma", "Thomas"],
    achternamen: ["Jansen", "de Vries", "Visser", "Smit", "Meijer", "de Boer", "Mulder", "de Groot"] };

  echteFouten();

  return {
    SCENES: SCENES, SLUIT_FOUT: SLUIT_FOUT, SLUIT_FOUT_U: SLUIT_FOUT_U, DREMPEL: DREMPEL,
    scene: scene, volgendeScene: volgendeScene, versie: versie, resultaat: resultaat, bijwerken: bijwerken,
    MAX_FOUT: MAX_FOUT, MAX_MATIG: MAX_MATIG, HERSTEL: HERSTEL, EMOTIE: EMOTIE, EMOTIE_U: EMOTIE_U, NIVEAUS: NIVEAUS, aantal: aantal, stand: stand, voortgang: voortgang, reset: reset, vertaling: vertaling, VERTALING: VERTALING,
    reactie: reactie, vertraging: vertraging, schud: schud, GEBRUIKER: GEBRUIKER, maakFout: maakFout, foutUitleg: foutUitleg, herhaal: herhaal, TAAL: TAAL
  };
})();
if (typeof module !== "undefined") module.exports = OEFEN;
