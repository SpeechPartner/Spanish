  // ---------- Niveau 1 eenvoudiger en korte antwoorden die wél goed zijn (23-12-2026) ----------
  // KORT: [gesprek, niveau, beurt, kort antwoord, vertaling, reactie(s)]. Op een vraag met een duidelijk antwoord is kort heel gewoon:
  // het gesprek gaat dan gewoon verder (o.ok). Wie de vraag niet beantwoordt, krijgt nog steeds "te kort".
  var KORT = [
    ["kennismaken", 1, 2, "De Holanda.", g("Uit Nederland.", "From Holland.", "Aus Holland.", "De Hollande."), ["¡Qué bien! Yo nunca he estado en Holanda."]],
    ["station", 1, 1, "A Toledo, por favor.", g("Naar Toledo, alstublieft.", "To Toledo, please.", "Nach Toledo, bitte.", "Pour Tolède, s'il vous plaît."), ["Claro, a Toledo."]],
    ["station", 1, 3, "Vale, gracias.", g("Oké, bedankt.", "OK, thanks.", "Okay, danke.", "D'accord, merci."), ["De nada. ¡Buen viaje!"]],
    ["station", 2, 4, "Vale, gracias.", g("Oké, bedankt.", "OK, thanks.", "Okay, danke.", "D'accord, merci."), ["De nada. ¡Buen viaje!"]],
    ["station", 3, 3, "No, gracias.", g("Nee, bedankt.", "No, thanks.", "Nein, danke.", "Non, merci."), ["De acuerdo."]],
    ["station", 3, 4, "Vale, gracias.", g("Oké, bedankt.", "OK, thanks.", "Okay, danke.", "D'accord, merci."), ["De nada. ¡Buen viaje!"]],
    ["weg", 1, 2, "Vale, gracias.", g("Oké, bedankt.", "OK, thanks.", "Okay, danke.", "D'accord, merci."), ["De nada. Son unos diez minutos andando."]],
    ["weg", 1, 3, "A pie, gracias.", g("Lopend, bedankt.", "On foot, thanks.", "Zu Fuß, danke.", "À pied, merci."), ["¡De nada! Que disfrute del museo. Hasta luego."]],
    ["weg", 2, 4, "Vale, gracias.", g("Oké, bedankt.", "OK, thanks.", "Okay, danke.", "D'accord, merci."), ["¡De nada! Que disfrute del museo. Hasta luego."]],
    ["weg", 3, 3, "No, todavía no.", g("Nee, nog niet.", "No, not yet.", "Nein, noch nicht.", "Non, pas encore."), ["La puede comprar en la máquina. Es muy fácil."]],
    ["taxi", 1, 2, "No.", g("Nee.", "No.", "Nein.", "Non."), ["Perfecto. Son unos veinte minutos."]],
    ["taxi", 1, 3, "Aquí tienes. Gracias.", g("Hier, alsjeblieft. Bedankt.", "Here you are. Thanks.", "Hier, bitte. Danke.", "Tiens. Merci."), ["¡Gracias a ti! ¡Hasta luego!"]],
    ["taxi", 2, 4, "Aquí tienes. Gracias.", g("Hier, alsjeblieft. Bedankt.", "Here you are. Thanks.", "Hier, bitte. Danke.", "Tiens. Merci."), ["¡Gracias a ti! ¡Hasta luego!"]],
    ["taxi", 3, 1, "Sí, por favor.", g("Ja, graag.", "Yes, please.", "Ja, bitte.", "Oui, s'il te plaît."), ["Muy bien, vamos."]],
    ["taxi", 3, 2, "Sí, claro.", g("Ja, natuurlijk.", "Yes, of course.", "Ja, klar.", "Oui, bien sûr."), ["Perfecto. Son unos veinte minutos."]],
    ["taxi", 3, 4, "Aquí tienes. Gracias.", g("Hier, alsjeblieft. Bedankt.", "Here you are. Thanks.", "Hier, bitte. Danke.", "Tiens. Merci."), ["¡Gracias a ti! ¡Hasta luego!"]],
    ["cafe", 1, 1, "Un café, por favor.", g("Een koffie, alsjeblieft.", "A coffee, please.", "Einen Kaffee, bitte.", "Un café, s'il te plaît."), ["Marchando."]],
    ["cafe", 1, 2, "Aquí, gracias.", g("Hier, bedankt.", "Here, thanks.", "Hier, danke.", "Ici, merci."), ["Perfecto. Enseguida te lo traigo."]],
    ["cafe", 1, 3, "No, gracias.", g("Nee, bedankt.", "No, thanks.", "Nein, danke.", "Non, merci."), ["Vale. Aquí tienes tu café. ¡Buen provecho!"]],
    ["cafe", 2, 1, "Un café, por favor.", g("Een koffie, alsjeblieft.", "A coffee, please.", "Einen Kaffee, bitte.", "Un café, s'il te plaît."), ["Perfecto. Enseguida te lo traigo."]],
    ["cafe", 2, 3, "No, gracias.", g("Nee, bedankt.", "No, thanks.", "Nein, danke.", "Non, merci."), ["Vale, otro día. Mi abuela todavía vive en Medellín."]],
    ["cafe", 3, 1, "Sí, por favor.", g("Ja, graag.", "Yes, please.", "Ja, bitte.", "Oui, s'il te plaît."), ["Perfecto. Enseguida te lo traigo."]],
    ["restaurant", 1, 1, "Dos, por favor.", g("Twee, alstublieft.", "Two, please.", "Zwei, bitte.", "Deux, s'il vous plaît."), ["Muy bien, por aquí, por favor."]],
    ["restaurant", 1, 2, "Agua, por favor.", g("Water, alstublieft.", "Water, please.", "Wasser, bitte.", "De l'eau, s'il vous plaît."), ["Perfecto. Ahora la traigo."]],
    ["restaurant", 2, 3, "Agua, por favor.", g("Water, alstublieft.", "Water, please.", "Wasser, bitte.", "De l'eau, s'il vous plaît."), ["Perfecto. Ahora la traigo."]],
    ["restaurant", 2, 4, "No, hoy no.", g("Nee, vandaag niet.", "No, not today.", "Nein, heute nicht.", "Non, pas aujourd'hui."), ["Muy bien. ¡Buen provecho!"]],
    ["restaurant", 3, 1, "Sí, mucho.", g("Ja, heel lekker.", "Yes, very much.", "Ja, sehr.", "Oui, beaucoup."), ["¡Qué alegría! Siéntense, por favor."]],
    ["restaurant", 3, 4, "Sí, mucho.", g("Ja, heel lekker.", "Yes, very much.", "Ja, sehr.", "Oui, beaucoup."), ["¡Qué bien! Se lo digo a mi padre. ¡Hasta la próxima!"]],
    ["betalen", 1, 1, "Sí.", g("Ja.", "Yes.", "Ja.", "Oui."), ["A ver... son dieciocho euros con cincuenta."]],
    ["betalen", 1, 2, "Con tarjeta.", g("Met de kaart.", "By card.", "Mit Karte.", "Par carte."), ["Muy bien. Acerca la tarjeta aquí, por favor."]],
    ["betalen", 1, 3, "No, gracias.", g("Nee, bedankt.", "No, thanks.", "Nein, danke.", "Non, merci."), ["Vale. ¡Hasta luego!"]],
    ["betalen", 2, 3, "Con tarjeta.", g("Met de kaart.", "By card.", "Mit Karte.", "Par carte."), ["Muy bien. Acerca la tarjeta aquí, por favor."]],
    ["hotel", 1, 2, "Aquí tiene.", g("Alstublieft.", "Here you are.", "Hier, bitte.", "Tenez."), ["Gracias. Ya está."]],
    ["hotel", 1, 3, "Vale, gracias.", g("Oké, bedankt.", "OK, thanks.", "Okay, danke.", "D'accord, merci."), ["De nada. ¡Buenas noches!"]],
    ["hotel", 2, 2, "Aquí tiene.", g("Alstublieft.", "Here you are.", "Hier, bitte.", "Tenez."), ["Gracias. Ya está."]],
    ["hotel", 2, 4, "Gracias. Buenas noches.", g("Dank u. Welterusten.", "Thank you. Good night.", "Danke. Gute Nacht.", "Merci. Bonne nuit."), ["De nada. ¡Buenas noches!"]],
    ["hotel", 3, 3, "Sí, gracias.", g("Ja, graag.", "Yes, thank you.", "Ja, danke.", "Oui, merci."), ["Muy bien. La terraza está a la derecha."]],
    ["dokter", 1, 3, "Vale, gracias.", g("Oké, dank u.", "OK, thank you.", "Okay, danke.", "D'accord, merci."), ["De nada. ¡Cuídese!"]],
    ["afspraak", 1, 3, "Anna Jansen.", g("Anna Jansen.", "Anna Jansen.", "Anna Jansen.", "Anna Jansen."), ["Apuntado. Hasta el viernes, que tenga un buen día."]],
    ["afspraak", 2, 4, "Perfecto, gracias.", g("Prima, bedankt.", "Perfect, thanks.", "Perfekt, danke.", "Parfait, merci."), ["¡Hasta el viernes! Que tenga un buen día."]],
    ["afspraak", 3, 3, "No, nada.", g("Nee, niets.", "No, nothing.", "Nein, nichts.", "Non, rien."), ["Bien. No coma nada muy frío ni muy caliente hasta la cita."]],
    ["openingstijden", 1, 2, "No, gracias.", g("Nee, dank u.", "No, thank you.", "Nein, danke.", "Non, merci."), ["Muy bien. Ah, una cosa más."]],
    ["openingstijden", 2, 4, "No, gracias.", g("Nee, dank u.", "No, thank you.", "Nein, danke.", "Non, merci."), ["Muy bien. ¡Hasta luego!"]],
    ["wonen", 1, 1, "Sí, hola.", g("Ja, hoi.", "Yes, hi.", "Ja, hallo.", "Oui, salut."), ["Mira, la habitación es esta. Tiene mucha luz."]],
    ["uitnodiging", 1, 3, "Vale, gracias.", g("Oké, bedankt.", "OK, thanks.", "Okay, danke.", "D'accord, merci."), ["¡A ti! Hasta el sábado. ¡Cuídate!"]],
    ["toerist", 1, 1, "Sí, claro.", g("Ja, natuurlijk.", "Yes, of course.", "Ja, klar.", "Oui, bien sûr."), ["¡Muchas gracias!"]],
    ["toerist", 2, 1, "Sí, claro.", g("Ja, natuurlijk.", "Yes, of course.", "Ja, klar.", "Oui, bien sûr."), ["¡Muchas gracias!"]],
    ["praatjes", 1, 1, "Sí, mucho.", g("Ja, heel erg.", "Yes, very.", "Ja, sehr.", "Oui, très."), ["Yo voy a la playa esta tarde."]],
    ["praatjes", 1, 2, "Voy a trabajar.", g("Ik ga werken.", "I'm going to work.", "Ich gehe arbeiten.", "Je vais travailler."), ["¡Ánimo con el trabajo!"]],
    ["praatjes", 1, 3, "¡Hasta luego!", g("Tot ziens!", "See you!", "Bis dann!", "À plus tard !"), ["¡Hasta luego! Nos vemos."]],
    ["praatjes", 3, 1, "Sí, por favor.", g("Ja, graag.", "Yes, please.", "Ja, bitte.", "Oui, s'il te plaît."), ["Aquí tienes. ¡Que aproveche!"]],
    ["sollicitatie", 3, 4, "No, gracias.", g("Nee, dank u.", "No, thank you.", "Nein, danke.", "Non, merci."), ["Muy bien. Gracias por venir. ¡Hasta pronto!"]]
  ];
  // LICHT: te moeilijke zinnen op niveau 1. [gesprek, beurt, wat ("p", "h", "goed", "matig"), nieuwe zin, vertaling, reactie(s)]
  var LICHT = [
    ["kennismaken", 3, "goed", null, null, ["¡Qué bien! Yo también cocino mucho. ¡Hasta otro día!"]],
    ["weg", 1, "p", "Hola. ¿Le puedo ayudar? ¿Busca algo?", g("Hallo. Kan ik u helpen? Zoekt u iets?", "Hello. Can I help you? Are you looking for something?", "Hallo. Kann ich Ihnen helfen? Suchen Sie etwas?", "Bonjour. Je peux vous aider ? Vous cherchez quelque chose ?")],
    ["weg", 3, "p", "¿Va a pie o en autobús?", g("Gaat u lopend of met de bus?", "Are you going on foot or by bus?", "Gehen Sie zu Fuß oder fahren Sie mit dem Bus?", "Vous y allez à pied ou en bus ?")],
    ["taxi", 2, "p", "¿Tienes prisa? Hay mucho tráfico.", g("Heb je haast? Er is veel verkeer.", "Are you in a hurry? There's a lot of traffic.", "Hast du es eilig? Es ist viel Verkehr.", "Tu es pressé ? Il y a beaucoup de circulation.")],
    ["cafe", 3, "p", "¿Quieres comer algo? Tenemos empanadas.", g("Wil je iets eten? We hebben empanada's.", "Would you like something to eat? We have empanadas.", "Möchtest du etwas essen? Wir haben Empanadas.", "Tu veux manger quelque chose ? On a des empanadas.")],
    ["dokter", 1, "goed", "Me duele mucho la garganta.", g("Ik heb erge keelpijn.", "I have a very sore throat.", "Ich habe starke Halsschmerzen.", "J'ai très mal à la gorge.")],
    ["dokter", 2, "goed", "Sí, tengo un poco de fiebre. No tomo nada.", g("Ja, ik heb een beetje koorts. Ik gebruik niets.", "Yes, I have a slight fever. I'm not taking anything.", "Ja, ich habe etwas Fieber. Ich nehme nichts.", "Oui, j'ai un peu de fièvre. Je ne prends rien.")],
    ["wonen", 3, "p", "¿Cuándo quieres entrar?", g("Wanneer wil je erin?", "When do you want to move in?", "Wann möchtest du einziehen?", "Quand veux-tu emménager ?")],
    ["wonen", 3, "h", "¿Quieres entrar el mes que viene?", g("Wil je er volgende maand in?", "Do you want to move in next month?", "Möchtest du nächsten Monat einziehen?", "Tu veux emménager le mois prochain ?")],
    ["uitnodiging", 1, "h", "¡Va a ser divertido! ¿Puedes venir?", g("Het wordt leuk! Kun je komen?", "It's going to be fun! Can you come?", "Es wird lustig! Kannst du kommen?", "Ça va être sympa ! Tu peux venir ?")],
    ["uitnodiging", 3, "goed", "Calle Luna, doce, tercero. ¡Gracias por la invitación!", g("Calle Luna, twaalf, derde verdieping. Bedankt voor de uitnodiging!", "Calle Luna, twelve, third floor. Thanks for the invitation!", "Calle Luna, zwölf, dritter Stock. Danke für die Einladung!", "Calle Luna, douze, troisième étage. Merci pour l'invitation !")],
    ["toerist", 3, "p", "¿Qué me recomiendas en la ciudad?", g("Wat raad je me aan in de stad?", "What do you recommend in the city?", "Was empfiehlst du mir in der Stadt?", "Qu'est-ce que tu me conseilles en ville ?")],
    ["toerist", 3, "h", "¿Nada? ¿Qué te gusta de la ciudad?", g("Niets? Wat vind je leuk aan de stad?", "Nothing? What do you like about the city?", "Nichts? Was gefällt dir an der Stadt?", "Rien ? Qu'est-ce que tu aimes dans la ville ?")],
    ["praatjes", 1, "goed", "¡Buenos días! Sí, hoy hace mucho calor.", g("Goedemorgen! Ja, het is erg warm vandaag.", "Good morning! Yes, it's very hot today.", "Guten Morgen! Ja, heute ist es sehr heiß.", "Bonjour ! Oui, il fait très chaud aujourd'hui."), ["Yo voy a la playa esta tarde."]],
    ["sollicitatie", 1, "h", "Hola. ¿Qué tal está?", g("Hallo. Hoe gaat het met u?", "Hello. How are you?", "Hallo. Wie geht es Ihnen?", "Bonjour. Comment allez-vous ?")],
    ["sollicitatie", 2, "h", "No se preocupe. ¿Dónde ha trabajado antes?", g("Geen probleem. Waar hebt u eerder gewerkt?", "Don't worry. Where have you worked before?", "Kein Problem. Wo haben Sie vorher gearbeitet?", "Ne vous inquiétez pas. Où avez-vous travaillé avant ?")],
    ["openingstijden", 3, "h", "¿Quiere venir el domingo?", g("Wilt u zondag komen?", "Would you like to come on Sunday?", "Möchten Sie am Sonntag kommen?", "Vous voulez venir dimanche ?")]
  ];
  var NIEUW = {
    "¡Qué bien! Yo nunca he estado en Holanda.": g("Wat leuk! Ik ben nog nooit in Nederland geweest.", "How nice! I've never been to Holland.", "Wie schön! Ich war noch nie in Holland.", "Super ! Je ne suis jamais allée en Hollande."),
    "De nada. ¡Buen viaje!": g("Graag gedaan. Goede reis!", "You're welcome. Have a good trip!", "Gern geschehen. Gute Reise!", "De rien. Bon voyage !"),
    "De nada. Son unos diez minutos andando.": g("Graag gedaan. Het is ongeveer tien minuten lopen.", "You're welcome. It's about a ten-minute walk.", "Gern geschehen. Es sind etwa zehn Minuten zu Fuß.", "De rien. C'est à dix minutes à pied environ."),
    "La puede comprar en la máquina. Es muy fácil.": g("Die kunt u bij de automaat kopen. Het is heel makkelijk.", "You can buy it at the machine. It's very easy.", "Sie können sie am Automaten kaufen. Es ist ganz einfach.", "Vous pouvez l'acheter au distributeur. C'est très facile."),
    "Perfecto. Son unos veinte minutos.": g("Prima. Het is ongeveer twintig minuten.", "Perfect. It's about twenty minutes.", "Perfekt. Es sind etwa zwanzig Minuten.", "Parfait. C'est environ vingt minutes."),
    "¡Gracias a ti! ¡Hasta luego!": g("Jij bedankt! Tot ziens!", "Thank you! Goodbye!", "Ich danke dir! Tschüss!", "Merci à toi ! Au revoir !"),
    "Muy bien, vamos.": g("Goed, daar gaan we.", "Very well, let's go.", "Sehr gut, los geht's.", "Très bien, on y va."),
    "Vale, otro día. Mi abuela todavía vive en Medellín.": g("Oké, een andere keer. Mijn oma woont nog in Medellín.", "OK, another day. My grandmother still lives in Medellín.", "Okay, ein andermal. Meine Oma wohnt noch in Medellín.", "D'accord, un autre jour. Ma grand-mère vit toujours à Medellín."),
    "Perfecto. Enseguida te lo traigo.": g("Prima. Ik breng het zo.", "Perfect. I'll bring it right away.", "Perfekt. Kommt gleich.", "Parfait. Je te l'apporte tout de suite."),
    "Perfecto. Ahora la traigo.": g("Prima. Ik breng het zo.", "Perfect. I'll bring it now.", "Perfekt. Ich bringe es gleich.", "Parfait. Je l'apporte tout de suite."),
    "Muy bien. ¡Buen provecho!": g("Goed. Eet smakelijk!", "Very well. Enjoy your meal!", "Sehr gut. Guten Appetit!", "Très bien. Bon appétit !"),
    "¡Qué alegría! Siéntense, por favor.": g("Wat fijn! Gaat u zitten.", "How lovely! Please sit down.", "Wie schön! Setzen Sie sich, bitte.", "Quel plaisir ! Asseyez-vous, je vous en prie."),
    "¡Qué bien! Se lo digo a mi padre. ¡Hasta la próxima!": g("Wat fijn! Ik zeg het tegen mijn vader. Tot de volgende keer!", "Great! I'll tell my father. See you next time!", "Wie schön! Ich sage es meinem Vater. Bis zum nächsten Mal!", "Super ! Je le dis à mon père. À la prochaine !"),
    "Muy bien. Acerca la tarjeta aquí, por favor.": g("Goed. Houd je kaart hier maar tegenaan.", "Very well. Hold your card here, please.", "Sehr gut. Halt die Karte bitte hier dran.", "Très bien. Approche la carte ici, s'il te plaît."),
    "Vale. ¡Hasta luego!": g("Oké. Tot ziens!", "OK. Goodbye!", "Okay. Tschüss!", "D'accord. Au revoir !"),
    "De nada. ¡Buenas noches!": g("Graag gedaan. Welterusten!", "You're welcome. Good night!", "Gern geschehen. Gute Nacht!", "Je vous en prie. Bonne nuit !"),
    "Muy bien. La terraza está a la derecha.": g("Goed. Het terras is rechts.", "Very well. The terrace is on the right.", "Sehr gut. Die Terrasse ist rechts.", "Très bien. La terrasse est à droite."),
    "De nada. ¡Cuídese!": g("Graag gedaan. Pas goed op uzelf!", "You're welcome. Take care!", "Gern geschehen. Passen Sie auf sich auf!", "De rien. Prenez soin de vous !"),
    "Muy bien. Ah, una cosa más.": g("Goed. O, nog één ding.", "Very well. Oh, one more thing.", "Sehr gut. Ach, noch etwas.", "Très bien. Ah, encore une chose."),
    "Muy bien. ¡Hasta luego!": g("Goed. Tot ziens!", "Very well. Goodbye!", "Sehr gut. Auf Wiedersehen!", "Très bien. Au revoir !"),
    "Mira, la habitación es esta. Tiene mucha luz.": g("Kijk, dit is de kamer. Er is veel licht.", "Look, this is the room. It gets a lot of light.", "Schau, das ist das Zimmer. Es ist sehr hell.", "Regarde, voici la chambre. Elle est très lumineuse."),
    "¡Muchas gracias!": g("Heel erg bedankt!", "Thank you very much!", "Vielen Dank!", "Merci beaucoup !"),
    "Yo voy a la playa esta tarde.": g("Ik ga vanmiddag naar het strand.", "I'm going to the beach this afternoon.", "Ich gehe heute Nachmittag an den Strand.", "Moi, je vais à la plage cet après-midi."),
    "¡Ánimo con el trabajo!": g("Succes met het werk!", "Good luck at work!", "Viel Erfolg bei der Arbeit!", "Bon courage pour le travail !"),
    "Aquí tienes. ¡Que aproveche!": g("Alsjeblieft. Eet smakelijk!", "Here you are. Enjoy!", "Bitte schön. Guten Appetit!", "Tiens. Bon appétit !"),
    "Muy bien. Gracias por venir. ¡Hasta pronto!": g("Goed. Bedankt voor uw komst. Tot gauw!", "Very well. Thank you for coming. See you soon!", "Sehr gut. Danke fürs Kommen. Bis bald!", "Très bien. Merci de votre venue. À bientôt !"),
    "De acuerdo.": g("Akkoord.", "All right.", "In Ordnung.", "D'accord."),
    "¡Qué bien! Yo también cocino mucho. ¡Hasta otro día!": g("Wat leuk! Ik kook ook veel. Tot een andere keer!", "How nice! I cook a lot too. See you another day!", "Wie schön! Ich koche auch viel. Bis zum nächsten Mal!", "Super ! Moi aussi, je cuisine beaucoup. À une prochaine fois !")
  };
  Object.keys(NIEUW).forEach(function (k) { if (!VERTALING[k]) VERTALING[k] = NIEUW[k]; });
  function optie(b, k) { for (var i = 0; i < b.opts.length; i++) if (b.opts[i].k === k) return b.opts[i]; return null; }
  function beurtVan(id, v, n) { for (var i = 0; i < SCENES.length; i++) if (SCENES[i].id === id) return SCENES[i].versies[v][n - 1]; return null; }
  function zinnen() { var u = {}; SCENES.forEach(function (sc) { Object.keys(sc.versies).forEach(function (v) { sc.versies[v].forEach(function (b) { [b.p, b.h].forEach(function (z) { if (z) u[z] = 1; }); b.opts.forEach(function (o) { (o.r || []).forEach(function (z) { u[z] = 1; }); }); }); }); }); return u; }
  var VOORAF = zinnen();
  LICHT.forEach(function (x) {
    var b = beurtVan(x[0], 1, x[1]);
    if (x[2] === "p" || x[2] === "h") { b[x[2]] = x[3]; VERTALING[x[3]] = x[4]; return; }
    var op = optie(b, x[2]); if (x[3]) { op.es = x[3]; op.gl = x[4]; } if (x[5]) op.r = x[5];
  });
  KORT.forEach(function (x) { var op = optie(beurtVan(x[0], x[1], x[2]), "matig"); op.es = x[3]; op.gl = x[4]; op.r = x[5]; op.ok = true; });
  var NU = zinnen(); Object.keys(VOORAF).forEach(function (z) { if (!NU[z]) delete VERTALING[z]; });   // zinnen die niet meer voorkomen
