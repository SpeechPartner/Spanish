// Gespreksonderwerpen naast de chat en de tolkmodus (Gesprek). Tik op een onderwerp: drie zinnen om het gesprek
// voort te zetten (een vraag, iets over jezelf, een doorvraag). Na het antwoord van de ander: een reactie, de volgende
// vraag over hetzelfde onderwerp en een wedervraag. Zo loopt een gesprek door in plaats van snel te eindigen.
// Een zin staat er in vijf talen, informeel en formeel (tú/usted, je/u, du/Sie, tu/vous):
//   "es_tu|es_usted|nl_je|nl_u|en|de_du|de_Sie|fr_tu|fr_vous"   (= betekent: gelijk aan de informele vorm)
//   "es|nl|en|de|fr"                                           (zinnen over jezelf: geen aanspreekvorm)
// Werkt in alle vijf apps: de app kiest de zin in haar eigen taal (DOELTAAL) en toont de vertaling in jouw taal.
var GESPREK_ONDERWERPEN = (function () {
  function P(s) {
    var d = s.split("|"), t, u;
    if (d.length === 5) { t = { es: d[0], nl: d[1], en: d[2], de: d[3], fr: d[4] }; return { t: t, u: t }; }
    if (d.length !== 9) throw new Error("gesprek-onderwerpen: " + s);
    var z = function (i, j) { return d[j] === "=" ? d[i] : d[j]; };
    t = { es: d[0], nl: d[2], en: d[4], de: d[5], fr: d[7] };
    u = { es: z(0, 1), nl: z(2, 3), en: d[4], de: z(5, 6), fr: z(7, 8) };
    return { t: t, u: u };
  }
  function N(nl, en, de, fr, es) { return { nl: nl, en: en, de: de, fr: fr, es: es }; }
  var O = [
    { id: "jij", ico: "🙂", naam: N("Jij", "You", "Du", "Toi", "Tú"),
      vragen: [
        "¿Cómo te llamas?|¿Cómo se llama usted?|Hoe heet je?|Hoe heet u?|What's your name?|Wie heißt du?|Wie heißen Sie?|Comment tu t'appelles ?|Comment vous appelez-vous ?",
        "¿De dónde eres?|¿De dónde es usted?|Waar kom je vandaan?|Waar komt u vandaan?|Where are you from?|Woher kommst du?|Woher kommen Sie?|Tu viens d'où ?|D'où venez-vous ?",
        "¿Hablas otros idiomas?|¿Habla usted otros idiomas?|Spreek je nog andere talen?|Spreekt u nog andere talen?|Do you speak any other languages?|Sprichst du noch andere Sprachen?|Sprechen Sie noch andere Sprachen?|Tu parles d'autres langues ?|Vous parlez d'autres langues ?",
        "¿Cómo es un día normal para ti?|¿Cómo es un día normal para usted?|Hoe ziet een gewone dag er voor jou uit?|Hoe ziet een gewone dag er voor u uit?|What's a normal day like for you?|Wie sieht ein normaler Tag für dich aus?|Wie sieht ein normaler Tag für Sie aus?|Comment se passe une journée normale pour toi ?|Comment se passe une journée normale pour vous ?"],
      over: [
        "Me llamo …|Ik heet …|My name is …|Ich heiße …|Je m'appelle …",
        "Estoy aquí de vacaciones.|Ik ben hier op vakantie.|I'm here on holiday.|Ich bin hier im Urlaub.|Je suis ici en vacances.",
        "Es mi primera vez aquí.|Het is mijn eerste keer hier.|It's my first time here.|Ich bin zum ersten Mal hier.|C'est ma première fois ici."],
      door: [
        "¡Qué interesante! Cuéntame más.|¡Qué interesante! Cuénteme más.|Wat interessant! Vertel eens meer.|Wat interessant! Vertelt u eens meer.|How interesting! Tell me more.|Wie interessant! Erzähl mir mehr.|Wie interessant! Erzählen Sie mir mehr.|C'est intéressant ! Raconte-moi.|C'est intéressant ! Racontez-moi.",
        "¿Te gusta vivir aquí?|¿Le gusta vivir aquí?|Woon je hier graag?|Woont u hier graag?|Do you like living here?|Wohnst du gern hier?|Wohnen Sie gern hier?|Tu aimes vivre ici ?|Vous aimez vivre ici ?",
        "¿Y eso por qué?|=|Hoe komt dat?|=|Why is that?|Wie kommt das?|=|Pourquoi ça ?|="] },
    { id: "wonen", ico: "🏠", naam: N("Wonen", "Home", "Wohnen", "Logement", "Vivienda"),
      vragen: [
        "¿Vives por aquí?|¿Vive usted por aquí?|Woon je hier in de buurt?|Woont u hier in de buurt?|Do you live around here?|Wohnst du hier in der Nähe?|Wohnen Sie hier in der Nähe?|Tu habites dans le coin ?|Vous habitez dans le coin ?",
        "¿Hace mucho que vives aquí?|¿Hace mucho que vive aquí?|Woon je hier al lang?|Woont u hier al lang?|Have you lived here long?|Wohnst du schon lange hier?|Wohnen Sie schon lange hier?|Tu habites ici depuis longtemps ?|Vous habitez ici depuis longtemps ?",
        "¿Vives en una casa o en un piso?|¿Vive en una casa o en un piso?|Woon je in een huis of in een appartement?|Woont u in een huis of in een appartement?|Do you live in a house or a flat?|Wohnst du in einem Haus oder in einer Wohnung?|Wohnen Sie in einem Haus oder in einer Wohnung?|Tu habites dans une maison ou dans un appartement ?|Vous habitez dans une maison ou dans un appartement ?",
        "¿Qué es lo que más te gusta de vivir aquí?|¿Qué es lo que más le gusta de vivir aquí?|Wat vind je het fijnst aan wonen hier?|Wat vindt u het fijnst aan wonen hier?|What do you like most about living here?|Was gefällt dir am meisten am Leben hier?|Was gefällt Ihnen am meisten am Leben hier?|Qu'est-ce que tu préfères dans la vie ici ?|Qu'est-ce que vous préférez dans la vie ici ?"],
      over: [
        "Yo vivo en …|Ik woon in …|I live in …|Ich wohne in …|J'habite à …",
        "Vivo en un piso pequeño.|Ik woon in een klein appartement.|I live in a small flat.|Ich wohne in einer kleinen Wohnung.|J'habite dans un petit appartement.",
        "Vivo en un pueblo tranquilo.|Ik woon in een rustig dorp.|I live in a quiet village.|Ich wohne in einem ruhigen Dorf.|J'habite dans un village tranquille."],
      door: [
        "¿Y es un barrio tranquilo?|=|En is het een rustige buurt?|=|And is it a quiet area?|Und ist es eine ruhige Gegend?|=|Et c'est un quartier calme ?|=",
        "¿Con quién vives?|¿Con quién vive?|Met wie woon je?|Met wie woont u?|Who do you live with?|Mit wem wohnst du?|Mit wem wohnen Sie?|Tu habites avec qui ?|Vous habitez avec qui ?",
        "¿Es caro vivir aquí?|=|Is het duur om hier te wonen?|=|Is it expensive to live here?|Ist es teuer, hier zu wohnen?|=|C'est cher de vivre ici ?|="] },
    { id: "werk", ico: "💼", naam: N("Werk", "Work", "Arbeit", "Travail", "Trabajo"),
      vragen: [
        "¿Trabajas o estudias?|¿Trabaja o estudia?|Werk je of studeer je?|Werkt u of studeert u?|Do you work or study?|Arbeitest du oder studierst du?|Arbeiten Sie oder studieren Sie?|Tu travailles ou tu fais des études ?|Vous travaillez ou vous faites des études ?",
        "¿A qué te dedicas?|¿A qué se dedica usted?|Wat doe je voor werk?|Wat doet u voor werk?|What do you do for a living?|Was machst du beruflich?|Was machen Sie beruflich?|Qu'est-ce que tu fais dans la vie ?|Qu'est-ce que vous faites dans la vie ?",
        "¿Te gusta tu trabajo?|¿Le gusta su trabajo?|Vind je je werk leuk?|Vindt u uw werk leuk?|Do you like your job?|Magst du deine Arbeit?|Mögen Sie Ihre Arbeit?|Tu aimes ton travail ?|Vous aimez votre travail ?",
        "¿Qué es lo más bonito de tu trabajo?|¿Qué es lo más bonito de su trabajo?|Wat is het mooiste aan je werk?|Wat is het mooiste aan uw werk?|What's the best part of your job?|Was ist das Schönste an deiner Arbeit?|Was ist das Schönste an Ihrer Arbeit?|Qu'est-ce qui te plaît le plus dans ton travail ?|Qu'est-ce qui vous plaît le plus dans votre travail ?"],
      over: [
        "Trabajo en …|Ik werk bij …|I work at …|Ich arbeite bei …|Je travaille chez …",
        "Estudio y trabajo a la vez.|Ik studeer en werk tegelijk.|I study and work at the same time.|Ich studiere und arbeite gleichzeitig.|J'étudie et je travaille en même temps.",
        "Me gusta mucho mi trabajo.|Ik vind mijn werk erg leuk.|I really like my job.|Meine Arbeit gefällt mir sehr.|J'aime beaucoup mon travail."],
      door: [
        "¿Desde cuándo haces eso?|¿Desde cuándo hace eso?|Hoe lang doe je dat al?|Hoe lang doet u dat al?|How long have you been doing that?|Seit wann machst du das?|Seit wann machen Sie das?|Tu fais ça depuis quand ?|Vous faites ça depuis quand ?",
        "¿Cuántas horas trabajas?|¿Cuántas horas trabaja?|Hoeveel uur werk je?|Hoeveel uur werkt u?|How many hours do you work?|Wie viele Stunden arbeitest du?|Wie viele Stunden arbeiten Sie?|Tu travailles combien d'heures ?|Vous travaillez combien d'heures ?",
        "¿Es un trabajo difícil?|=|Is het zwaar werk?|=|Is it a hard job?|Ist das eine schwere Arbeit?|=|C'est un travail difficile ?|="] },
    { id: "familie", ico: "👪", naam: N("Familie", "Family", "Familie", "Famille", "Familia"),
      vragen: [
        "¿Tienes familia aquí?|¿Tiene familia aquí?|Heb je hier familie?|Heeft u hier familie?|Do you have family here?|Hast du hier Familie?|Haben Sie hier Familie?|Tu as de la famille ici ?|Vous avez de la famille ici ?",
        "¿Tienes hermanos?|¿Tiene hermanos?|Heb je broers of zussen?|Heeft u broers of zussen?|Do you have brothers or sisters?|Hast du Geschwister?|Haben Sie Geschwister?|Tu as des frères et sœurs ?|Vous avez des frères et sœurs ?",
        "¿Tienes hijos?|¿Tiene hijos?|Heb je kinderen?|Heeft u kinderen?|Do you have children?|Hast du Kinder?|Haben Sie Kinder?|Tu as des enfants ?|Vous avez des enfants ?",
        "¿Ves a menudo a tu familia?|¿Ve a menudo a su familia?|Zie je je familie vaak?|Ziet u uw familie vaak?|Do you see your family often?|Siehst du deine Familie oft?|Sehen Sie Ihre Familie oft?|Tu vois souvent ta famille ?|Vous voyez souvent votre famille ?"],
      over: [
        "Tengo un hermano y una hermana.|Ik heb een broer en een zus.|I have a brother and a sister.|Ich habe einen Bruder und eine Schwester.|J'ai un frère et une sœur.",
        "Mi familia vive lejos.|Mijn familie woont ver weg.|My family lives far away.|Meine Familie wohnt weit weg.|Ma famille habite loin.",
        "Hablo mucho con mis padres.|Ik praat veel met mijn ouders.|I talk to my parents a lot.|Ich spreche viel mit meinen Eltern.|Je parle beaucoup avec mes parents."],
      door: [
        "¿Cuántos años tienen?|=|Hoe oud zijn ze?|=|How old are they?|Wie alt sind sie?|=|Ils ont quel âge ?|=",
        "¿Viven cerca?|=|Wonen ze dichtbij?|=|Do they live nearby?|Wohnen sie in der Nähe?|=|Ils habitent près d'ici ?|=",
        "¿Os veis mucho?|¿Se ven mucho?|Zien jullie elkaar veel?|Ziet u elkaar veel?|Do you see each other a lot?|Seht ihr euch oft?|Sehen Sie sich oft?|Vous vous voyez souvent ?|="] },
    { id: "hobby", ico: "⚽", naam: N("Hobby", "Hobbies", "Hobbys", "Loisirs", "Aficiones"),
      vragen: [
        "¿Qué haces en tu tiempo libre?|¿Qué hace en su tiempo libre?|Wat doe je in je vrije tijd?|Wat doet u in uw vrije tijd?|What do you do in your free time?|Was machst du in deiner Freizeit?|Was machen Sie in Ihrer Freizeit?|Qu'est-ce que tu fais pendant ton temps libre ?|Qu'est-ce que vous faites pendant votre temps libre ?",
        "¿Haces deporte?|¿Hace deporte?|Doe je aan sport?|Doet u aan sport?|Do you do any sport?|Machst du Sport?|Machen Sie Sport?|Tu fais du sport ?|Vous faites du sport ?",
        "¿Te gusta la música?|¿Le gusta la música?|Hou je van muziek?|Houdt u van muziek?|Do you like music?|Magst du Musik?|Mögen Sie Musik?|Tu aimes la musique ?|Vous aimez la musique ?",
        "¿Qué te gusta hacer los fines de semana?|¿Qué le gusta hacer los fines de semana?|Wat doe je graag in het weekend?|Wat doet u graag in het weekend?|What do you like doing at the weekend?|Was machst du gern am Wochenende?|Was machen Sie gern am Wochenende?|Qu'est-ce que tu aimes faire le week-end ?|Qu'est-ce que vous aimez faire le week-end ?"],
      over: [
        "Me gusta mucho la música.|Ik hou erg van muziek.|I really like music.|Ich mag Musik sehr.|J'aime beaucoup la musique.",
        "Los fines de semana salgo a caminar.|In het weekend ga ik wandelen.|At the weekend I go for walks.|Am Wochenende gehe ich spazieren.|Le week-end, je vais me promener.",
        "Me gusta cocinar.|Ik kook graag.|I like cooking.|Ich koche gern.|J'aime cuisiner."],
      door: [
        "¿Con quién lo haces?|¿Con quién lo hace?|Met wie doe je dat?|Met wie doet u dat?|Who do you do it with?|Mit wem machst du das?|Mit wem machen Sie das?|Tu fais ça avec qui ?|Vous faites ça avec qui ?",
        "¿Qué música te gusta?|¿Qué música le gusta?|Van wat voor muziek hou je?|Van wat voor muziek houdt u?|What kind of music do you like?|Welche Musik magst du?|Welche Musik mögen Sie?|Tu aimes quelle musique ?|Vous aimez quelle musique ?",
        "¿Es difícil?|=|Is dat moeilijk?|=|Is it difficult?|Ist das schwer?|=|C'est difficile ?|="] },
    { id: "reizen", ico: "✈️", naam: N("Reizen", "Travel", "Reisen", "Voyages", "Viajes"),
      vragen: [
        "¿Te gusta viajar?|¿Le gusta viajar?|Reis je graag?|Reist u graag?|Do you like travelling?|Reist du gern?|Reisen Sie gern?|Tu aimes voyager ?|Vous aimez voyager ?",
        "¿Adónde te gusta ir de vacaciones?|¿Adónde le gusta ir de vacaciones?|Waar ga je graag op vakantie?|Waar gaat u graag op vakantie?|Where do you like to go on holiday?|Wohin fährst du gern in den Urlaub?|Wohin fahren Sie gern in den Urlaub?|Où est-ce que tu aimes partir en vacances ?|Où est-ce que vous aimez partir en vacances ?",
        "¿Cuál es el país más bonito que conoces?|¿Cuál es el país más bonito que conoce?|Wat is het mooiste land dat je kent?|Wat is het mooiste land dat u kent?|What's the most beautiful country you know?|Welches ist das schönste Land, das du kennst?|Welches ist das schönste Land, das Sie kennen?|Quel est le plus beau pays que tu connais ?|Quel est le plus beau pays que vous connaissez ?",
        "¿Adónde te gustaría viajar algún día?|¿Adónde le gustaría viajar algún día?|Waar zou je ooit nog naartoe willen?|Waar zou u ooit nog naartoe willen?|Where would you like to travel one day?|Wohin möchtest du eines Tages reisen?|Wohin möchten Sie eines Tages reisen?|Où est-ce que tu aimerais voyager un jour ?|Où est-ce que vous aimeriez voyager un jour ?"],
      over: [
        "Me encanta viajar.|Ik reis heel graag.|I love travelling.|Ich reise sehr gern.|J'adore voyager.",
        "Llevo una semana aquí.|Ik ben hier sinds een week.|I've been here for a week.|Ich bin seit einer Woche hier.|Je suis ici depuis une semaine.",
        "Mañana voy a …|Morgen ga ik naar …|Tomorrow I'm going to …|Morgen fahre ich nach …|Demain, je vais à …"],
      door: [
        "¿Qué me recomiendas visitar?|¿Qué me recomienda visitar?|Wat raad je me aan om te bezoeken?|Wat raadt u me aan om te bezoeken?|What do you recommend I visit?|Was sollte ich mir unbedingt ansehen?|=|Qu'est-ce que tu me conseilles de visiter ?|Qu'est-ce que vous me conseillez de visiter ?",
        "¿Con quién viajas?|¿Con quién viaja?|Met wie reis je?|Met wie reist u?|Who do you travel with?|Mit wem reist du?|Mit wem reisen Sie?|Tu voyages avec qui ?|Vous voyagez avec qui ?",
        "¿Cómo fue el viaje?|=|Hoe was de reis?|=|How was the trip?|Wie war die Reise?|=|C'était comment, le voyage ?|="] },
    { id: "eten", ico: "🍽️", naam: N("Eten", "Food", "Essen", "Cuisine", "Comida"),
      vragen: [
        "¿Qué te gusta comer?|¿Qué le gusta comer?|Wat eet je graag?|Wat eet u graag?|What do you like to eat?|Was isst du gern?|Was essen Sie gern?|Qu'est-ce que tu aimes manger ?|Qu'est-ce que vous aimez manger ?",
        "¿Cuál es un plato típico de aquí?|=|Wat is een typisch gerecht van hier?|=|What's a typical dish from here?|Was ist ein typisches Gericht von hier?|=|Quel est un plat typique d'ici ?|=",
        "¿Te gusta cocinar?|¿Le gusta cocinar?|Kook je graag?|Kookt u graag?|Do you like cooking?|Kochst du gern?|Kochen Sie gern?|Tu aimes cuisiner ?|Vous aimez cuisiner ?",
        "¿Me recomiendas un buen restaurante?|¿Me recomienda un buen restaurante?|Kun je me een goed restaurant aanraden?|Kunt u me een goed restaurant aanraden?|Can you recommend a good restaurant?|Kannst du mir ein gutes Restaurant empfehlen?|Können Sie mir ein gutes Restaurant empfehlen?|Tu peux me conseiller un bon restaurant ?|Vous pouvez me conseiller un bon restaurant ?"],
      over: [
        "Me encanta la comida de aquí.|Ik vind het eten hier heerlijk.|I love the food here.|Ich liebe das Essen hier.|J'adore la cuisine d'ici.",
        "No como carne.|Ik eet geen vlees.|I don't eat meat.|Ich esse kein Fleisch.|Je ne mange pas de viande.",
        "Me gusta probar cosas nuevas.|Ik probeer graag nieuwe dingen.|I like trying new things.|Ich probiere gern neue Sachen.|J'aime goûter de nouvelles choses."],
      door: [
        "¿Cómo se prepara?|=|Hoe wordt het gemaakt?|=|How is it made?|Wie wird das zubereitet?|=|Comment ça se prépare ?|=",
        "¿Dónde se come bien por aquí?|=|Waar kan ik hier lekker eten?|=|Where can you eat well around here?|Wo kann man hier gut essen?|=|Où est-ce qu'on mange bien par ici ?|=",
        "¿Es picante?|=|Is het pittig?|=|Is it spicy?|Ist es scharf?|=|C'est épicé ?|="] },
    { id: "hier", ico: "📍", naam: N("Hier", "Here", "Hier", "Ici", "Aquí"),
      vragen: [
        "¿Qué tal el tiempo estos días?|=|Hoe is het weer de laatste tijd?|=|How has the weather been lately?|Wie ist das Wetter in letzter Zeit?|=|Il fait quel temps ces jours-ci ?|=",
        "¿Qué se puede hacer aquí?|=|Wat is er hier te doen?|=|What is there to do here?|Was kann man hier machen?|=|Qu'est-ce qu'on peut faire ici ?|=",
        "¿Hay algún sitio que no me deba perder?|=|Is er een plek die ik niet mag missen?|=|Is there anywhere I shouldn't miss?|Gibt es einen Ort, den ich nicht verpassen sollte?|=|Il y a un endroit à ne pas manquer ?|=",
        "¿Qué te gusta más de esta ciudad?|¿Qué le gusta más de esta ciudad?|Wat vind je het mooiste aan deze stad?|Wat vindt u het mooiste aan deze stad?|What do you like best about this city?|Was gefällt dir an dieser Stadt am besten?|Was gefällt Ihnen an dieser Stadt am besten?|Qu'est-ce que tu préfères dans cette ville ?|Qu'est-ce que vous préférez dans cette ville ?"],
      over: [
        "Hace muy buen tiempo hoy.|Het is heel mooi weer vandaag.|The weather's really nice today.|Heute ist sehr schönes Wetter.|Il fait très beau aujourd'hui.",
        "Me gusta mucho esta ciudad.|Ik vind deze stad erg mooi.|I really like this city.|Diese Stadt gefällt mir sehr.|J'aime beaucoup cette ville.",
        "Ayer visité el centro.|Gisteren heb ik het centrum bezocht.|Yesterday I visited the centre.|Gestern habe ich das Zentrum besucht.|Hier, j'ai visité le centre."],
      door: [
        "¿Siempre hace tanto calor?|=|Is het altijd zo warm?|=|Is it always this hot?|Ist es immer so warm?|=|Il fait toujours aussi chaud ?|=",
        "¿Está lejos de aquí?|=|Is dat ver van hier?|=|Is it far from here?|Ist das weit von hier?|=|C'est loin d'ici ?|=",
        "¿Cómo llego allí?|=|Hoe kom ik daar?|=|How do I get there?|Wie komme ich dorthin?|=|Comment est-ce que j'y vais ?|="] },
    { id: "bedanken", ico: "🙏", naam: N("Bedanken", "Thanks", "Danken", "Merci", "Gracias"),
      vragen: [
        "¿Puedo ayudarte en algo?|¿Puedo ayudarle en algo?|Kan ik je ergens mee helpen?|Kan ik u ergens mee helpen?|Can I help you with anything?|Kann ich dir irgendwie helfen?|Kann ich Ihnen irgendwie helfen?|Je peux t'aider ?|Je peux vous aider ?",
        "¿Te ha gustado?|¿Le ha gustado?|Vond je het leuk?|Vond u het leuk?|Did you enjoy it?|Hat es dir gefallen?|Hat es Ihnen gefallen?|Ça t'a plu ?|Ça vous a plu ?",
        "¿Te invito a un café?|¿Le invito a un café?|Mag ik je op een kop koffie trakteren?|Mag ik u op een kop koffie trakteren?|Can I buy you a coffee?|Darf ich dich auf einen Kaffee einladen?|Darf ich Sie auf einen Kaffee einladen?|Je peux t'offrir un café ?|Je peux vous offrir un café ?",
        "¿Cómo puedo devolverte el favor?|¿Cómo puedo devolverle el favor?|Hoe kan ik iets voor je terugdoen?|Hoe kan ik iets voor u terugdoen?|How can I return the favour?|Wie kann ich mich bei dir revanchieren?|Wie kann ich mich bei Ihnen revanchieren?|Comment est-ce que je peux te remercier ?|Comment est-ce que je peux vous remercier ?"],
      over: [
        "Muchas gracias.|Heel erg bedankt.|Thank you very much.|Vielen Dank.|Merci beaucoup.",
        "Gracias por tu ayuda.|Gracias por su ayuda.|Bedankt voor je hulp.|Bedankt voor uw hulp.|Thanks for your help.|Danke für deine Hilfe.|Danke für Ihre Hilfe.|Merci pour ton aide.|Merci pour votre aide.",
        "Eres muy amable.|Es usted muy amable.|Wat aardig van je.|Wat vriendelijk van u.|That's very kind of you.|Das ist sehr nett von dir.|Das ist sehr nett von Ihnen.|C'est très gentil de ta part.|C'est très gentil de votre part."],
      door: [
        "¿Necesitas algo más?|¿Necesita algo más?|Heb je nog iets nodig?|Heeft u nog iets nodig?|Do you need anything else?|Brauchst du noch etwas?|Brauchen Sie noch etwas?|Tu as besoin d'autre chose ?|Vous avez besoin d'autre chose ?",
        "¿No es molestia?|=|Is het geen moeite?|=|Is it no trouble?|Macht es dir keine Mühe?|Macht es Ihnen keine Mühe?|Ça ne te dérange pas ?|Ça ne vous dérange pas ?",
        "¿Te puedo escribir?|¿Le puedo escribir?|Mag ik je een berichtje sturen?|Mag ik u een bericht sturen?|Can I message you?|Darf ich dir schreiben?|Darf ich Ihnen schreiben?|Je peux t'écrire ?|Je peux vous écrire ?"] },
    { id: "afscheid", ico: "👋", naam: N("Afscheid", "Goodbye", "Abschied", "Au revoir", "Despedida"), afscheid: true,
      vragen: [
        "Bueno, tengo que irme.|=|Nou, ik moet gaan.|=|Well, I have to go.|So, ich muss jetzt gehen.|=|Bon, je dois y aller.|=",
        "¡Ha sido un placer hablar contigo!|¡Ha sido un placer hablar con usted!|Leuk je gesproken te hebben!|Leuk u gesproken te hebben!|It was nice talking to you!|Es war schön, mit dir zu reden!|Es war schön, mit Ihnen zu sprechen!|C'était un plaisir de parler avec toi !|C'était un plaisir de parler avec vous !",
        "¿Nos vemos otro día?|=|Zien we elkaar nog eens?|=|Shall we meet again another day?|Sehen wir uns ein anderes Mal?|=|On se revoit un autre jour ?|=",
        "¡Que te vaya bien!|¡Que le vaya bien!|Het ga je goed!|Het ga u goed!|All the best!|Mach's gut!|Alles Gute!|Bonne continuation !|="],
      over: [
        "Muchas gracias por todo.|Heel erg bedankt voor alles.|Thank you very much for everything.|Vielen Dank für alles.|Merci beaucoup pour tout.",
        "¡Hasta luego!|Tot ziens!|See you later!|Bis später!|À plus tard !",
        "¡Adiós!|=|Dag!|=|Goodbye!|Tschüss!|Auf Wiedersehen!|Salut !|Au revoir !"],
      door: [
        "¿Me das tu número?|¿Me da su número?|Mag ik je nummer?|Mag ik uw nummer?|Can I have your number?|Gibst du mir deine Nummer?|Geben Sie mir Ihre Nummer?|Tu me donnes ton numéro ?|Vous me donnez votre numéro ?",
        "¡Que tengas un buen día!|¡Que tenga un buen día!|Nog een fijne dag!|=|Have a nice day!|Schönen Tag noch!|Einen schönen Tag noch!|Bonne journée !|=",
        "¡Saludos a tu familia!|¡Saludos a su familia!|De groeten aan je familie!|De groeten aan uw familie!|Say hello to your family!|Grüß deine Familie!|Grüßen Sie Ihre Familie!|Salue ta famille !|Saluez votre famille !"] }
  ];
  O.forEach(function (o) { ["vragen", "over", "door"].forEach(function (k) { o[k] = o[k].map(P); }); });
  // Reacties op het antwoord van de ander, en de wedervraag
  var R = {
    goed: [P("¡Qué bien!|Wat fijn!|That's great!|Wie schön!|C'est bien !"), P("¡Qué interesante!|Wat interessant!|How interesting!|Wie interessant!|C'est intéressant !")],
    neutraal: [P("Ah, vale.|Ah, oké.|Ah, okay.|Ah, okay.|Ah, d'accord."), P("Ah, ¿sí?|O ja?|Oh, really?|Ach ja?|Ah bon ?")],
    ook: P("Yo también.|Ik ook.|Me too.|Ich auch.|Moi aussi."),
    weder: P("¿Y tú?|¿Y usted?|En jij?|En u?|And you?|Und du?|Und Sie?|Et toi ?|Et vous ?"),
    hoe: P("¿Y qué tal te va?|¿Y qué tal le va?|En hoe gaat het met jou?|En hoe gaat het met u?|And how are you doing?|Und wie geht es dir?|Und wie geht es Ihnen?|Et toi, ça va ?|Et vous, comment allez-vous ?")
  };
  // Afscheid, nee-woorden en de formele aanspreekvorm herkennen in de taal van de gesprekspartner
  var AFSCHEID = {
    es: /\b(adi[oó]s|hasta luego|hasta pronto|hasta mañana|hasta la vista|nos vemos|chao|me voy|tengo que irme)\b/i,
    de: /\b(tsch[üu]ss|auf wiedersehen|bis bald|bis später|bis morgen|ich muss los|ich muss gehen|mach'?s gut)\b/i,
    fr: /\b(au revoir|à bientôt|à plus|à demain|je dois y aller|bonne journée)\b/i,
    nl: /\b(tot ziens|doei|tot straks|tot morgen|tot later|ik moet gaan|ik moet weg)\b|^\s*dag[!.]?\s*$/i,
    en: /\b(goodbye|bye|see you|i have to go|i must go|take care)\b/i
  };
  var NEE = {
    es: /\b(no|nunca|nada|ninguno|ninguna|tampoco)\b/i, de: /\b(nein|nicht|nie|kein|keine|keinen)\b/i,
    fr: /\b(non|pas|jamais|aucun|aucune)\b/i, nl: /\b(nee|niet|nooit|geen)\b/i, en: /\b(no|not|never|don't|haven't)\b/i
  };
  var FORMEEL = {
    es: /\b(usted|ustedes|verle|ayudarle|le gusta|perdone|disculpe|oiga|dígame)\b/i, de: /(^|[^.!?]\s)(Sie|Ihnen|Ihr|Ihre)\b/,
    fr: /\b(vous|votre|vos)\b/i, nl: /\b(u|uw)\b/i, en: /$^/
  };
  var INFORMEEL = { es: /\b(tú|te gusta|eres|estás|tienes|quieres)\b/i, de: /\b(du|dir|dich|dein|deine)\b/i, fr: /\b(tu|toi|ton|ta|tes)\b/i, nl: /\b(je|jij|jou|jouw)\b/i, en: /$^/ };
  return { O: O, R: R, AFSCHEID: AFSCHEID, NEE: NEE, FORMEEL: FORMEEL, INFORMEEL: INFORMEEL };
})();
