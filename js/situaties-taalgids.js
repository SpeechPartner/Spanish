// Taalgids: 101 zinnen in vijf talen (standaard en spreektaal) als korte situaties in het situatieboek.
// Gemaakt met tests/indeling/taalgids/maak-taalgids.py uit de drie csv-bestanden; niet met de hand aanpassen.
// Laden na situaties.js en vóór sit.js: sit.js maakt de index voor vertalen en antwoordvoorstellen.
// ZELF_EXTRA: mannelijke zin -> vrouwelijke zin; zelf.js zet ze om als "Mijn geslacht" vrouw is (zinnen over jezelf
// en zinnen waarin de ander jou aanspreekt).
var ZELF_EXTRA = {
"Hola, entiendo que estás cansado. ¿Puedo hacer algo por ti?": "Hola, entiendo que estás cansada. ¿Puedo hacer algo por ti?",
"Hola, veo que estás cansado. ¿Puedo hacer algo por ti?": "Hola, veo que estás cansada. ¿Puedo hacer algo por ti?",
"Bonjour, je comprends que tu es fatigué. Puis-je faire quelque chose pour toi ?": "Bonjour, je comprends que tu es fatiguée. Puis-je faire quelque chose pour toi ?",
"Salut, je vois que t'es fatigué. Je peux faire quelque chose pour toi ?": "Salut, je vois que t'es fatiguée. Je peux faire quelque chose pour toi ?",
"Se le ve muy cansado. ¿Puedo ayudarle con algo?": "Se le ve muy cansada. ¿Puedo ayudarle con algo?",
"Se le ve muy cansado. ¿Le puedo echar una mano con algo?": "Se le ve muy cansada. ¿Le puedo echar una mano con algo?",
"Vous avez l'air très fatigué. Puis-je vous aider en quoi que ce soit ?": "Vous avez l'air très fatiguée. Puis-je vous aider en quoi que ce soit ?",
"Vous avez l'air vraiment fatigué. Je peux vous donner un coup de main ?": "Vous avez l'air vraiment fatiguée. Je peux vous donner un coup de main ?",
"Encantado de conocerle. Acabo de mudarme aquí para empezar de nuevo.": "Encantada de conocerle. Acabo de mudarme aquí para empezar de nuevo.",
"¡Encantado! Me acabo de mudar aquí para empezar de cero.": "¡Encantada! Me acabo de mudar aquí para empezar de cero.",
"Enchanté de vous rencontrer. Je viens tout juste de m'installer ici pour un nouveau départ.": "Enchantée de vous rencontrer. Je viens tout juste de m'installer ici pour un nouveau départ.",
"Enchanté ! Je viens juste d'emménager ici pour prendre un nouveau départ.": "Enchantée ! Je viens juste d'emménager ici pour prendre un nouveau départ.",
"Soy bastante curioso y me gusta conocer a gente nueva.": "Soy bastante curiosa y me gusta conocer a gente nueva.",
"Soy bastante curioso y me encanta conocer gente nueva.": "Soy bastante curiosa y me encanta conocer gente nueva.",
"Je suis assez curieux et j'aime rencontrer de nouvelles personnes.": "Je suis assez curieuse et j'aime rencontrer de nouvelles personnes.",
"Je suis plutôt curieux et j'adore rencontrer de nouvelles personnes.": "Je suis plutôt curieuse et j'adore rencontrer de nouvelles personnes.",
"¿Estás aquí solo o con tu familia?": "¿Estás aquí sola o con tu familia?",
"Es-tu ici seul ou avec ta famille ?": "Es-tu ici seule ou avec ta famille ?",
"T'es ici tout seul ou avec ta famille ?": "T'es ici toute seule ou avec ta famille ?",
"¿Tienes hermanos o eres hijo único?": "¿Tienes hermanos o eres hija única?",
"Estoy soltero y mis padres aún viven en mi país de origen.": "Estoy soltera y mis padres aún viven en mi país de origen.",
"Estoy soltero y mis padres siguen viviendo en mi país.": "Estoy soltera y mis padres siguen viviendo en mi país.",
"Goedendag, ik ben uw nieuwe buurman. Gaat alles goed?": "Goedendag, ik ben uw nieuwe buurvrouw. Gaat alles goed?",
"Hoi, ik ben jullie nieuwe buurman. Alles goed?": "Hoi, ik ben jullie nieuwe buurvrouw. Alles goed?",
"Buenos días, soy su nuevo vecino. ¿Va todo bien?": "Buenos días, soy su nueva vecina. ¿Va todo bien?",
"Hola, soy vuestro nuevo vecino. ¿Qué tal?": "Hola, soy vuestra nueva vecina. ¿Qué tal?",
"Guten Tag, ich bin Ihr neuer Nachbar. Geht es Ihnen gut?": "Guten Tag, ich bin Ihre neue Nachbarin. Geht es Ihnen gut?",
"Hallo, ich bin euer neuer Nachbar. Alles gut?": "Hallo, ich bin eure neue Nachbarin. Alles gut?",
"Bonjour, je suis votre nouveau voisin. Tout va bien ?": "Bonjour, je suis votre nouvelle voisine. Tout va bien ?",
"Bonjour, je suis votre nouveau voisin. Ça va bien ?": "Bonjour, je suis votre nouvelle voisine. Ça va bien ?",
"¡Bienvenido a la calle! Llame a la puerta con confianza si necesita algo.": "¡Bienvenida a la calle! Llame a la puerta con confianza si necesita algo.",
"¡Bienvenido a la calle! Llama sin problema si necesitas algo.": "¡Bienvenida a la calle! Llama sin problema si necesitas algo.",
"Trabajo como autónomo, así que puedo organizar mis propios horarios.": "Trabajo como autónoma, así que puedo organizar mis propios horarios.",
"Ich arbeite als Selbstständiger, daher kann ich meine Arbeitszeiten frei einteilen.": "Ich arbeite als Selbstständige, daher kann ich meine Arbeitszeiten frei einteilen.",
"Je travaille en tant qu'indépendant, je peux donc organiser mes propres horaires.": "Je travaille en tant qu'indépendante, je peux donc organiser mes propres horaires.",
"Merci beaucoup pour cet agréable entretien, nous vous tiendrons informé avant vendredi.": "Merci beaucoup pour cet agréable entretien, nous vous tiendrons informée avant vendredi.",
"Desde ayer tengo fiebre alta, dolor de barriga y estoy muy mareado.": "Desde ayer tengo fiebre alta, dolor de barriga y estoy muy mareada.",
"J'ai été piqué par un insecte et la zone est enflée et rouge ; avez-vous une pommade pour cela ?": "J'ai été piquée par un insecte et la zone est enflée et rouge ; avez-vous une pommade pour cela ?",
"J'ai mal aux dents et un plombage est tombé ; puis-je être reçu aujourd'hui ?": "J'ai mal aux dents et un plombage est tombé ; puis-je être reçue aujourd'hui ?"
};
(function () {
  if (typeof SITUATIES === "undefined") return;
  var T = [
{
"n": 1000,
"t": "Taalgids: Vermoeidheid en hulp",
"tt": {
"de": "Müdigkeit und Hilfe",
"nl": "Vermoeidheid en hulp",
"en": "Tiredness and help",
"fr": "Fatigue et aide",
"es": "Cansancio y ayuda"
},
"taalgids": 1,
"r": [
[
"a",
"Hallo, ich verstehe, dass du müde bist. Kann ich etwas für dich tun?",
"Hallo, ik begrijp dat je moe bent. Kan ik iets voor je doen?",
"Hello, I understand that you are tired. Can I do something for you?",
"Bonjour, je comprends que tu es fatigué. Puis-je faire quelque chose pour toi ?",
"Hola, entiendo que estás cansado. ¿Puedo hacer algo por ti?"
],
[
"j",
"Vielen Dank der Nachfrage, aber es geht mir gut.",
"Hartelijk dank voor het vragen, maar het gaat goed.",
"Thank you very much for asking, but I am fine.",
"Merci beaucoup de demander, mais je vais bien.",
"Muchas gracias por preguntar, pero estoy bien."
]
],
"v": {
"0": [
[
"Hallo, ich sehe, dass du müde bist. Kann ich was für dich tun?",
"Hoi, ik zie dat je moe bent. Kan ik iets voor je doen?",
"Hey, I can see you're tired. Is there anything I can do for you?",
"Salut, je vois que t'es fatigué. Je peux faire quelque chose pour toi ?",
"Hola, veo que estás cansado. ¿Puedo hacer algo por ti?"
]
],
"1": [
[
"Danke, das ist sehr freundlich. Ich muss mich nur einen Moment ausruhen.",
"Bedankt, dat is erg vriendelijk. Ik moet alleen even uitrusten.",
"Thank you, that is very kind. I just need to rest for a moment.",
"Merci, c'est très aimable. J'ai juste besoin de me reposer un instant.",
"Gracias, qué amable. Solo necesito descansar un momento."
],
[
"Ja gerne, das wäre sehr angenehm.",
"Ja graag, dat zou erg prettig zijn.",
"Yes please, that would be very nice.",
"Oui s'il vous plaît, ce serait très agréable.",
"Sí, por favor, eso sería muy agradable."
],
[
"Könnten Sie bitte einen kurzen Moment auf meine Tasche achten?",
"Zou u misschien heel even op mijn tas kunnen letten?",
"Could you possibly watch my bag for a brief moment?",
"Pourriez-vous surveiller mon sac un bref instant, s'il vous plaît ?",
"¿Podría vigilar mi bolso un breve momento, por favor?"
],
[
"Voll lieb, dass du fragst, aber es geht schon.",
"Superlief dat je het vraagt, maar het gaat wel hoor.",
"That's so nice of you to ask, but I'm fine, really.",
"C'est super gentil de demander, mais ça va, vraiment.",
"Qué amable por preguntar, pero estoy bien, de verdad."
]
]
}
},
{
"n": 1001,
"t": "Taalgids: Vermoeidheid en hulp",
"tt": {
"de": "Müdigkeit und Hilfe",
"nl": "Vermoeidheid en hulp",
"en": "Tiredness and help",
"fr": "Fatigue et aide",
"es": "Cansancio y ayuda"
},
"taalgids": 2,
"r": [
[
"a",
"Sie sehen sehr müde aus. Kann ich Ihnen irgendwie behilflich sein?",
"U ziet er erg vermoeid uit. Kan ik u ergens mee helpen?",
"You look very tired. May I assist you with anything?",
"Vous avez l'air très fatigué. Puis-je vous aider en quoi que ce soit ?",
"Se le ve muy cansado. ¿Puedo ayudarle con algo?"
],
[
"j",
"Vielen Dank der Nachfrage, aber es geht mir gut.",
"Hartelijk dank voor het vragen, maar het gaat goed.",
"Thank you very much for asking, but I am fine.",
"Merci beaucoup de demander, mais je vais bien.",
"Muchas gracias por preguntar, pero estoy bien."
]
],
"v": {
"0": [
[
"Sie sehen echt müde aus. Kann ich Ihnen irgendwo helfen?",
"U ziet er echt moe uit. Kan ik u ergens mee helpen?",
"You look really tired. Can I give you a hand with anything?",
"Vous avez l'air vraiment fatigué. Je peux vous donner un coup de main ?",
"Se le ve muy cansado. ¿Le puedo echar una mano con algo?"
]
],
"1": [
[
"Danke, das ist sehr freundlich. Ich muss mich nur einen Moment ausruhen.",
"Bedankt, dat is erg vriendelijk. Ik moet alleen even uitrusten.",
"Thank you, that is very kind. I just need to rest for a moment.",
"Merci, c'est très aimable. J'ai juste besoin de me reposer un instant.",
"Gracias, qué amable. Solo necesito descansar un momento."
],
[
"Ja gerne, das wäre sehr angenehm.",
"Ja graag, dat zou erg prettig zijn.",
"Yes please, that would be very nice.",
"Oui s'il vous plaît, ce serait très agréable.",
"Sí, por favor, eso sería muy agradable."
],
[
"Könnten Sie bitte einen kurzen Moment auf meine Tasche achten?",
"Zou u misschien heel even op mijn tas kunnen letten?",
"Could you possibly watch my bag for a brief moment?",
"Pourriez-vous surveiller mon sac un bref instant, s'il vous plaît ?",
"¿Podría vigilar mi bolso un breve momento, por favor?"
],
[
"Voll lieb, dass du fragst, aber es geht schon.",
"Superlief dat je het vraagt, maar het gaat wel hoor.",
"That's so nice of you to ask, but I'm fine, really.",
"C'est super gentil de demander, mais ça va, vraiment.",
"Qué amable por preguntar, pero estoy bien, de verdad."
]
]
}
},
{
"n": 1002,
"t": "Taalgids: Vermoeidheid en hulp",
"tt": {
"de": "Müdigkeit und Hilfe",
"nl": "Vermoeidheid en hulp",
"en": "Tiredness and help",
"fr": "Fatigue et aide",
"es": "Cansancio y ayuda"
},
"taalgids": 3,
"r": [
[
"a",
"Brauchst du bei etwas Hilfe?",
"Heb je ergens hulp bij nodig?",
"Do you need help with anything?",
"As-tu besoin d'aide pour quelque chose ?",
"¿Necesitas ayuda con algo?"
],
[
"j",
"Vielen Dank der Nachfrage, aber es geht mir gut.",
"Hartelijk dank voor het vragen, maar het gaat goed.",
"Thank you very much for asking, but I am fine.",
"Merci beaucoup de demander, mais je vais bien.",
"Muchas gracias por preguntar, pero estoy bien."
]
],
"v": {
"0": [
[
"Alles okay? Brauchst du irgendwo Hilfe?",
"Alles goed? Heb je ergens hulp bij nodig?",
"You alright? Need a hand with anything?",
"Ça va ? T'as besoin d'un coup de main pour quelque chose ?",
"¿Todo bien? ¿Necesitas una mano con algo?"
]
],
"1": [
[
"Danke, das ist sehr freundlich. Ich muss mich nur einen Moment ausruhen.",
"Bedankt, dat is erg vriendelijk. Ik moet alleen even uitrusten.",
"Thank you, that is very kind. I just need to rest for a moment.",
"Merci, c'est très aimable. J'ai juste besoin de me reposer un instant.",
"Gracias, qué amable. Solo necesito descansar un momento."
],
[
"Ja gerne, das wäre sehr angenehm.",
"Ja graag, dat zou erg prettig zijn.",
"Yes please, that would be very nice.",
"Oui s'il vous plaît, ce serait très agréable.",
"Sí, por favor, eso sería muy agradable."
],
[
"Könnten Sie bitte einen kurzen Moment auf meine Tasche achten?",
"Zou u misschien heel even op mijn tas kunnen letten?",
"Could you possibly watch my bag for a brief moment?",
"Pourriez-vous surveiller mon sac un bref instant, s'il vous plaît ?",
"¿Podría vigilar mi bolso un breve momento, por favor?"
],
[
"Voll lieb, dass du fragst, aber es geht schon.",
"Superlief dat je het vraagt, maar het gaat wel hoor.",
"That's so nice of you to ask, but I'm fine, really.",
"C'est super gentil de demander, mais ça va, vraiment.",
"Qué amable por preguntar, pero estoy bien, de verdad."
]
]
}
},
{
"n": 1003,
"t": "Taalgids: Begroeten en hoe gaat het",
"tt": {
"de": "Begrüßen und Wie geht's",
"nl": "Begroeten en hoe gaat het",
"en": "Greeting and how are you",
"fr": "Saluer et demander des nouvelles",
"es": "Saludar y preguntar qué tal"
},
"taalgids": 8,
"r": [
[
"a",
"Hallo, wie geht es dir?",
"Hallo, hoe gaat het met je?",
"Hello, how are you?",
"Bonjour, comment vas-tu ?",
"Hola, ¿cómo estás?"
],
[
"j",
"Mir geht es gut, danke. Und dir?",
"Het gaat goed met mij, dank je. En met jou?",
"I am doing well, thank you. And you?",
"Je vais bien, merci. Et toi ?",
"Estoy bien, gracias. ¿Y tú?"
]
],
"v": {
"0": [
[
"Hi, wie geht's dir?",
"Hoi, hoe gaat het met je?",
"Hi, how are you doing?",
"Salut, comment ça va ?",
"Hola, ¿qué tal estás?"
]
],
"1": [
[
"Es geht mir ganz gut, ich habe eine arbeitsreiche Woche hinter mir.",
"Het gaat redelijk, ik heb een drukke week achter de rug.",
"I am doing alright, I have had a busy week.",
"Je vais assez bien, j'ai eu une semaine chargée.",
"Estoy bien, he tenido una semana bastante ocupada."
],
[
"Gut, danke! Und selbst?",
"Goed hoor, dank je! En met jou?",
"I'm good, thanks! How about you?",
"Ça va bien, merci ! Et toi ?",
"Muy bien, ¡gracias! ¿Y tú?"
],
[
"Geht so, ich hatte eine etwas stressige Woche.",
"Het gaat wel, een beetje een drukke week achter de rug.",
"Not too bad, just had a bit of a busy week.",
"Pas trop mal, j'ai juste eu une semaine un peu chargée.",
"Ahí vamos, vengo de una semana un poco liada."
]
]
}
},
{
"n": 1004,
"t": "Taalgids: Begroeten en hoe gaat het",
"tt": {
"de": "Begrüßen und Wie geht's",
"nl": "Begroeten en hoe gaat het",
"en": "Greeting and how are you",
"fr": "Saluer et demander des nouvelles",
"es": "Saludar y preguntar qué tal"
},
"taalgids": 9,
"r": [
[
"a",
"Hallo, läuft alles gut bei dir?",
"Hallo, gaat alles goed met je?",
"Hello, is everything going well with you?",
"Bonjour, est-ce que tout va bien pour toi ?",
"Hola, ¿te va todo bien?"
],
[
"j",
"Mir geht es gut, danke. Und dir?",
"Het gaat goed met mij, dank je. En met jou?",
"I am doing well, thank you. And you?",
"Je vais bien, merci. Et toi ?",
"Estoy bien, gracias. ¿Y tú?"
]
],
"v": {
"0": [
[
"Hey, alles klar bei dir?",
"Hé, alles goed?",
"Hey, how's it going?",
"Coucou, ça roule ?",
"Buenas, ¿todo bien?"
]
],
"1": [
[
"Es geht mir ganz gut, ich habe eine arbeitsreiche Woche hinter mir.",
"Het gaat redelijk, ik heb een drukke week achter de rug.",
"I am doing alright, I have had a busy week.",
"Je vais assez bien, j'ai eu une semaine chargée.",
"Estoy bien, he tenido una semana bastante ocupada."
],
[
"Gut, danke! Und selbst?",
"Goed hoor, dank je! En met jou?",
"I'm good, thanks! How about you?",
"Ça va bien, merci ! Et toi ?",
"Muy bien, ¡gracias! ¿Y tú?"
],
[
"Geht so, ich hatte eine etwas stressige Woche.",
"Het gaat wel, een beetje een drukke week achter de rug.",
"Not too bad, just had a bit of a busy week.",
"Pas trop mal, j'ai juste eu une semaine un peu chargée.",
"Ahí vamos, vengo de una semana un poco liada."
]
]
}
},
{
"n": 1005,
"t": "Taalgids: Begroeten en hoe gaat het",
"tt": {
"de": "Begrüßen und Wie geht's",
"nl": "Begroeten en hoe gaat het",
"en": "Greeting and how are you",
"fr": "Saluer et demander des nouvelles",
"es": "Saludar y preguntar qué tal"
},
"taalgids": 10,
"r": [
[
"a",
"Guten Tag, wie geht es Ihnen?",
"Goedendag, hoe maakt u het?",
"Good day, how do you do?",
"Bonjour, comment allez-vous ?",
"Buenos días, ¿cómo está usted?"
],
[
"j",
"Mir geht es gut, danke. Und dir?",
"Het gaat goed met mij, dank je. En met jou?",
"I am doing well, thank you. And you?",
"Je vais bien, merci. Et toi ?",
"Estoy bien, gracias. ¿Y tú?"
]
],
"v": {
"0": [
[
"Guten Tag, wie läuft's bei Ihnen?",
"Goedendag, hoe gaat het met u?",
"Good afternoon, how are you?",
"Bonjour, comment vous allez ?",
"Buenos días, ¿qué tal está usted?"
]
],
"1": [
[
"Es geht mir ganz gut, ich habe eine arbeitsreiche Woche hinter mir.",
"Het gaat redelijk, ik heb een drukke week achter de rug.",
"I am doing alright, I have had a busy week.",
"Je vais assez bien, j'ai eu une semaine chargée.",
"Estoy bien, he tenido una semana bastante ocupada."
],
[
"Gut, danke! Und selbst?",
"Goed hoor, dank je! En met jou?",
"I'm good, thanks! How about you?",
"Ça va bien, merci ! Et toi ?",
"Muy bien, ¡gracias! ¿Y tú?"
],
[
"Geht so, ich hatte eine etwas stressige Woche.",
"Het gaat wel, een beetje een drukke week achter de rug.",
"Not too bad, just had a bit of a busy week.",
"Pas trop mal, j'ai juste eu une semaine un peu chargée.",
"Ahí vamos, vengo de una semana un poco liada."
]
]
}
},
{
"n": 1006,
"t": "Taalgids: Jezelf voorstellen",
"tt": {
"de": "Sich vorstellen",
"nl": "Jezelf voorstellen",
"en": "Introducing yourself",
"fr": "Se présenter",
"es": "Presentarse"
},
"taalgids": 13,
"r": [
[
"a",
"Mein Name ist übrigens Sam. Wie heißt du?",
"Mijn naam is overigens Sam. Hoe heet jij?",
"My name is Sam, by the way. What is your name?",
"Au fait, je m'appelle Sam. Comment t'appelles-tu ?",
"Por cierto, me llamo Sam. ¿Cómo te llamas?"
],
[
"j",
"Freut mich, Sie kennenzulernen. Ich bin gerade erst für einen Neuanfang hierhergezogen.",
"Aangenaam kennis te maken. Ik ben hier net komen wonen voor een nieuwe start.",
"Pleased to meet you. I have just moved here for a fresh start.",
"Enchanté de vous rencontrer. Je viens tout juste de m'installer ici pour un nouveau départ.",
"Encantado de conocerle. Acabo de mudarme aquí para empezar de nuevo."
]
],
"v": {
"0": [
[
"Ich bin übrigens Sam, wie heißt du?",
"Ik ben trouwens Sam, hoe heet jij?",
"I'm Sam by the way, what's your name?",
"Au fait, moi c'est Sam, tu t'appelles comment ?",
"Por cierto, soy Sam, ¿tú cómo te llamas?"
]
],
"1": [
[
"Ich reise einige Monate umher und das Land gefällt mir ausgezeichnet.",
"Ik reis enkele maanden rond en het land bevalt mij uitstekend.",
"I am traveling around for a few months and enjoying the country very much.",
"Je voyage pendant quelques mois et le pays me plaît énormément.",
"Estoy viajando durante unos meses y el país me está gustando mucho."
],
[
"Freut mich! Ich bin gerade erst für einen Neuanfang hergezogen.",
"Aangenaam! Ik ben net hierheen verhuisd voor een nieuwe start.",
"Nice to meet you! I just moved here for a fresh start.",
"Enchanté ! Je viens juste d'emménager ici pour prendre un nouveau départ.",
"¡Encantado! Me acabo de mudar aquí para empezar de cero."
],
[
"Ich reise ein paar Monate herum und genieße das Land total.",
"Ik reis een paar maanden rond en geniet enorm van het land.",
"I'm traveling around for a few months and really enjoying the country.",
"Je voyage pendant quelques mois et je profite à fond du pays.",
"Estoy viajando unos meses y disfrutando muchísimo del país."
]
]
}
},
{
"n": 1007,
"t": "Taalgids: Jezelf voorstellen",
"tt": {
"de": "Sich vorstellen",
"nl": "Jezelf voorstellen",
"en": "Introducing yourself",
"fr": "Se présenter",
"es": "Presentarse"
},
"taalgids": 14,
"r": [
[
"a",
"Woher kommst du und warum bist du hier?",
"Waar kom je vandaan en waarom ben je hier?",
"Where are you from and why are you here?",
"D'où viens-tu et pourquoi es-tu ici ?",
"¿De dónde eres y por qué estás aquí?"
],
[
"j",
"Freut mich, Sie kennenzulernen. Ich bin gerade erst für einen Neuanfang hierhergezogen.",
"Aangenaam kennis te maken. Ik ben hier net komen wonen voor een nieuwe start.",
"Pleased to meet you. I have just moved here for a fresh start.",
"Enchanté de vous rencontrer. Je viens tout juste de m'installer ici pour un nouveau départ.",
"Encantado de conocerle. Acabo de mudarme aquí para empezar de nuevo."
]
],
"v": {
"0": [
[
"Woher kommst du und was führt dich hierher?",
"Waar kom je vandaan en wat brengt je hier?",
"Where are you from and what brings you here?",
"Tu viens d'où et qu'est-ce qui t'amène ici ?",
"¿De dónde eres y qué te trae por aquí?"
]
],
"1": [
[
"Ich reise einige Monate umher und das Land gefällt mir ausgezeichnet.",
"Ik reis enkele maanden rond en het land bevalt mij uitstekend.",
"I am traveling around for a few months and enjoying the country very much.",
"Je voyage pendant quelques mois et le pays me plaît énormément.",
"Estoy viajando durante unos meses y el país me está gustando mucho."
],
[
"Ich bin Ende zwanzig und versuche, mich hier einzuleben.",
"Ik ben achter in de twintig en probeer hier mijn plek te vinden.",
"I am in my late twenties and trying to settle in here.",
"J'ai presque trente ans et j'essaie de trouver mes repères ici.",
"Tengo casi treinta años e intento encontrar mi sitio aquí."
],
[
"Ich bin recht neugierig und lerne gerne neue Menschen kennen.",
"Ik ben vrij nieuwsgierig en ontmoet graag nieuwe mensen.",
"I am quite curious and enjoy meeting new people.",
"Je suis assez curieux et j'aime rencontrer de nouvelles personnes.",
"Soy bastante curioso y me gusta conocer a gente nueva."
],
[
"Freut mich! Ich bin gerade erst für einen Neuanfang hergezogen.",
"Aangenaam! Ik ben net hierheen verhuisd voor een nieuwe start.",
"Nice to meet you! I just moved here for a fresh start.",
"Enchanté ! Je viens juste d'emménager ici pour prendre un nouveau départ.",
"¡Encantado! Me acabo de mudar aquí para empezar de cero."
]
]
}
},
{
"n": 1008,
"t": "Taalgids: Jezelf voorstellen",
"tt": {
"de": "Sich vorstellen",
"nl": "Jezelf voorstellen",
"en": "Introducing yourself",
"fr": "Se présenter",
"es": "Presentarse"
},
"taalgids": 15,
"r": [
[
"a",
"Wie lange hältst du dich schon in diesem Land auf?",
"Hoe lang verblijf je al in dit land?",
"How long have you been staying in this country?",
"Depuis combien de temps séjournes-tu dans ce pays ?",
"¿Cuánto tiempo llevas en este país?"
],
[
"j",
"Ich wohne jetzt seit ungefähr drei Monaten hier und es gefällt mir gut.",
"Ik woon hier nu ongeveer drie maanden en het bevalt goed.",
"I have lived here for approximately three months and I like it.",
"J'habite ici depuis environ trois mois et cela me plaît beaucoup.",
"Vivo aquí desde hace aproximadamente tres meses y me gusta mucho."
]
],
"v": {
"0": [
[
"Wie lange bist du schon hier im Land?",
"Hoelang ben je al hier in het land?",
"How long have you been in the country?",
"Ça fait combien de temps que t'es dans le pays ?",
"¿Cuánto tiempo llevas aquí en el país?"
]
],
"1": [
[
"Ich reise einige Monate umher und das Land gefällt mir ausgezeichnet.",
"Ik reis enkele maanden rond en het land bevalt mij uitstekend.",
"I am traveling around for a few months and enjoying the country very much.",
"Je voyage pendant quelques mois et le pays me plaît énormément.",
"Estoy viajando durante unos meses y el país me está gustando mucho."
],
[
"Ich wohne jetzt seit ungefähr drei Monaten hier und es gefällt mir sehr gut.",
"Ik woon hier nu ongeveer drie maanden en het bevalt heel goed.",
"I've been living here for about three months now and I really like it.",
"J'habite ici depuis à peu près trois mois et ça me plaît vraiment.",
"Llevo viviendo aquí unos tres meses y me gusta mucho."
],
[
"Ich reise ein paar Monate herum und genieße das Land total.",
"Ik reis een paar maanden rond en geniet enorm van het land.",
"I'm traveling around for a few months and really enjoying the country.",
"Je voyage pendant quelques mois et je profite à fond du pays.",
"Estoy viajando unos meses y disfrutando muchísimo del país."
]
]
}
},
{
"n": 1009,
"t": "Taalgids: Gezin en thuisfront",
"tt": {
"de": "Familie und Zuhause",
"nl": "Gezin en thuisfront",
"en": "Family and home",
"fr": "Famille et proches",
"es": "Familia y hogar"
},
"taalgids": 21,
"r": [
[
"a",
"Bist du allein hier oder zusammen mit deiner Familie?",
"Ben je hier alleen of samen met je gezin?",
"Are you here alone or together with your family?",
"Es-tu ici seul ou avec ta famille ?",
"¿Estás aquí solo o con tu familia?"
],
[
"j",
"Ich lebe mit meinem Partner zusammen und wir haben zwei kleine Kinder.",
"Ik woon samen met mijn partner en wij hebben twee jonge kinderen.",
"I live together with my partner and we have two young children.",
"Je vis avec mon partenaire et nous avons deux jeunes enfants.",
"Vivo con mi pareja y tenemos dos hijos pequeños."
]
],
"v": {
"0": [
[
"Bist du allein hier oder mit deiner Familie?",
"Ben je hier alleen of met je gezin?",
"Are you here on your own or with your family?",
"T'es ici tout seul ou avec ta famille ?",
"¿Estás aquí solo o con tu familia?"
]
],
"1": [
[
"Ich bin alleinstehend und meine Eltern leben noch in meinem Heimatland.",
"Ik ben alleenstaand en mijn ouders wonen nog in mijn geboorteland.",
"I am single and my parents still live in my home country.",
"Je suis célibataire et mes parents vivent encore dans mon pays d'origine.",
"Estoy soltero y mis padres aún viven en mi país de origen."
],
[
"Meine Schwester wohnt schon seit Jahren hier, deshalb besuche ich sie.",
"Mijn zus woont hier al jaren, dus ik kom haar opzoeken.",
"My sister has lived here for years, so I am visiting her.",
"Ma sœur vit ici depuis des années, donc je lui rends visite.",
"Mi hermana vive aquí desde hace años, así que vengo a visitarla."
],
[
"Wir haben keine Kinder, aber wir haben einen Hund mitgebracht.",
"Wij hebben geen kinderen, maar we hebben wel een hond meegenomen.",
"We do not have children, but we did bring a dog.",
"Nous n'avons pas d'enfants, mais nous avons amené notre chien.",
"No tenemos hijos, pero hemos traído a nuestro perro."
],
[
"Ich wohne mit meinem Partner zusammen und wir haben zwei kleine Kinder.",
"Ik woon samen met mijn partner en we hebben twee jonge kinderen.",
"I live with my partner and we have two young kids.",
"Je vis avec mon partenaire et on a deux jeunes enfants.",
"Vivo con mi pareja y tenemos dos niños pequeños."
]
]
}
},
{
"n": 1010,
"t": "Taalgids: Gezin en thuisfront",
"tt": {
"de": "Familie und Zuhause",
"nl": "Gezin en thuisfront",
"en": "Family and home",
"fr": "Famille et proches",
"es": "Familia y hogar"
},
"taalgids": 22,
"r": [
[
"a",
"Hast du Geschwister oder bist du ein Einzelkind?",
"Heb je broers of zussen, of ben je enig kind?",
"Do you have brothers or sisters, or are you an only child?",
"As-tu des frères et sœurs, ou es-tu enfant unique ?",
"¿Tienes hermanos o eres hijo único?"
],
[
"j",
"Meine Schwester wohnt schon seit Jahren hier, deshalb besuche ich sie.",
"Mijn zus woont hier al jaren, dus ik kom haar opzoeken.",
"My sister has lived here for years, so I am visiting her.",
"Ma sœur vit ici depuis des années, donc je lui rends visite.",
"Mi hermana vive aquí desde hace años, así que vengo a visitarla."
]
],
"v": {
"0": [
[
"Hast du Geschwister oder bist du Einzelkind?",
"Heb je broers of zussen, of ben je enig kind?",
"Do you have any siblings, or are you an only child?",
"T'as des frères et sœurs, ou t'es enfant unique ?",
"¿Tienes hermanos o eres hijo único?"
]
],
"1": [
[
"Meine Schwester wohnt schon seit Jahren hier, also besuche ich sie.",
"Mijn zus woont hier al jaren, dus ik kom haar opzoeken.",
"My sister has lived here for years, so I'm visiting her.",
"Ma sœur vit ici depuis des années, du coup je viens la voir.",
"Mi hermana vive aquí desde hace años, así que vengo a visitarla."
]
]
}
},
{
"n": 1011,
"t": "Taalgids: Gezin en thuisfront",
"tt": {
"de": "Familie und Zuhause",
"nl": "Gezin en thuisfront",
"en": "Family and home",
"fr": "Famille et proches",
"es": "Familia y hogar"
},
"taalgids": 23,
"r": [
[
"a",
"Hast du Kinder?",
"Heb je kinderen?",
"Do you have children?",
"As-tu des enfants ?",
"¿Tienes hijos?"
],
[
"j",
"Ich lebe mit meinem Partner zusammen und wir haben zwei kleine Kinder.",
"Ik woon samen met mijn partner en wij hebben twee jonge kinderen.",
"I live together with my partner and we have two young children.",
"Je vis avec mon partenaire et nous avons deux jeunes enfants.",
"Vivo con mi pareja y tenemos dos hijos pequeños."
]
],
"v": {
"0": [
[
"Hast du Kinder?",
"Heb je kinderen?",
"Do you have any kids?",
"T'as des enfants ?",
"¿Tienes hijos?"
]
],
"1": [
[
"Wir haben keine Kinder, aber wir haben einen Hund mitgebracht.",
"Wij hebben geen kinderen, maar we hebben wel een hond meegenomen.",
"We do not have children, but we did bring a dog.",
"Nous n'avons pas d'enfants, mais nous avons amené notre chien.",
"No tenemos hijos, pero hemos traído a nuestro perro."
],
[
"Ich wohne mit meinem Partner zusammen und wir haben zwei kleine Kinder.",
"Ik woon samen met mijn partner en we hebben twee jonge kinderen.",
"I live with my partner and we have two young kids.",
"Je vis avec mon partenaire et on a deux jeunes enfants.",
"Vivo con mi pareja y tenemos dos niños pequeños."
],
[
"Keine Kinder, aber unseren Hund haben wir mitgebracht.",
"Geen kinderen, maar we hebben wel een hond meegenomen.",
"No kids, though we did bring our dog along.",
"Pas d'enfants, mais on a amené notre chien.",
"Hijos no, pero nos hemos traído a nuestro perro."
]
]
}
},
{
"n": 1012,
"t": "Taalgids: Gezin en thuisfront",
"tt": {
"de": "Familie und Zuhause",
"nl": "Gezin en thuisfront",
"en": "Family and home",
"fr": "Famille et proches",
"es": "Familia y hogar"
},
"taalgids": 24,
"r": [
[
"a",
"Vermisst du deine Familie nicht sehr, jetzt da du hier wohnst?",
"Mis je jouw familie niet enorm nu je hier woont?",
"Do you not miss your family very much now that you live here?",
"Ta famille ne te manque-t-elle pas beaucoup maintenant que tu vis ici ?",
"¿No echas mucho de menos a tu familia ahora que vives aquí?"
],
[
"j",
"Selbstverständlich, aber wir führen fast jeden Sonntag einen Videoanruf miteinander.",
"Zeker, maar wij videobellen vrijwel elke zondag met elkaar.",
"Certainly, however we video call each other almost every Sunday.",
"Bien sûr, mais nous nous appelons en vidéo presque chaque dimanche.",
"Por supuesto, pero hacemos videollamada casi todos los domingos."
]
],
"v": {
"0": [
[
"Vermisst du deine Familie nicht total, jetzt wo du hier wohnst?",
"Mis je je familie niet heel erg nu je hier woont?",
"Don't you miss your family a lot now that you live here?",
"Ta famille te manque pas trop maintenant que tu vis ici ?",
"¿No echas mucho de menos a tu familia ahora que vives aquí?"
]
],
"1": [
[
"Ich bin alleinstehend und meine Eltern leben noch in meinem Heimatland.",
"Ik ben alleenstaand en mijn ouders wonen nog in mijn geboorteland.",
"I am single and my parents still live in my home country.",
"Je suis célibataire et mes parents vivent encore dans mon pays d'origine.",
"Estoy soltero y mis padres aún viven en mi país de origen."
],
[
"Auf jeden Fall, aber wir machen fast jeden Sonntag einen Videoanruf.",
"Zeker, maar we videobellen bijna elke zondag samen.",
"Definitely, though we video call together almost every Sunday.",
"Carrément, mais on s'appelle en visio presque tous les dimanches.",
"Claro, pero hacemos videollamada casi todos los domingos."
],
[
"Ich bin Single und meine Eltern leben noch in meiner Heimat.",
"Ik ben alleenstaand en mijn ouders wonen nog in mijn geboorteland.",
"I'm single and my parents still live back in my home country.",
"Je suis célibataire et mes parents vivent toujours dans mon pays.",
"Estoy soltero y mis padres siguen viviendo en mi país."
]
]
}
},
{
"n": 1013,
"t": "Taalgids: Interesses en sport",
"tt": {
"de": "Interessen und Sport",
"nl": "Interesses en sport",
"en": "Interests and sport",
"fr": "Centres d'intérêt et sport",
"es": "Intereses y deporte"
},
"taalgids": 30,
"r": [
[
"a",
"Was machst du gerne in deiner Freizeit?",
"Wat doe je graag in je vrije tijd?",
"What do you enjoy doing in your free time?",
"Qu'aimes-tu faire pendant ton temps libre ?",
"¿Qué te gusta hacer en tu tiempo libre?"
],
[
"j",
"Ich wandere sehr gerne in der Natur und fotografiere.",
"Ik houd er erg van om in de natuur te wandelen en te fotograferen.",
"I greatly enjoy hiking in nature and taking photographs.",
"J'aime beaucoup faire de la randonnée dans la nature et prendre des photographies.",
"Me gusta mucho hacer senderismo en la naturaleza y hacer fotografías."
]
],
"v": {
"0": [
[
"Was machst du gerne in deiner Freizeit?",
"Wat doe je graag in je vrije tijd?",
"What do you like doing in your free time?",
"Qu'est-ce que t'aimes faire pendant ton temps libre ?",
"¿Qué te gusta hacer en tu tiempo libre?"
]
],
"1": [
[
"Ich gehe dreimal pro Woche laufen und spiele gerne Fußball.",
"Ik ga driemaal per week hardlopen en ik voetbal graag.",
"I go running three times a week and I enjoy playing football.",
"Je vais courir trois fois par semaine et j'aime jouer au football.",
"Salgo a correr tres veces por semana y me gusta jugar al fútbol."
],
[
"Ich entdecke gerne neue Restaurants, Museen und Livemusik.",
"Ik ontdek graag nieuwe restaurants, musea en livemuziek.",
"I like discovering new restaurants, museums, and live music.",
"J'aime découvrir de nouveaux restaurants, des musées et de la musique en direct.",
"Me gusta descubrir nuevos restaurantes, museos y música en directo."
],
[
"Ich lese viele Bücher, koche gerne und schaue Serien zur Entspannung.",
"Ik lees veel boeken, kook graag en kijk series om te ontspannen.",
"I read many books, enjoy cooking, and watch series to relax.",
"Je lis beaucoup de livres, j'aime cuisiner et je regarde des séries pour me détendre.",
"Leo muchos libros, me gusta cocinar y veo series para relajarme."
],
[
"Ich treffe mich gerne mit Freunden auf ein Getränk oder ein Gesellschaftsspiel.",
"Ik spreek graag met vrienden af voor een drankje of een gezelschapsspel.",
"I enjoy meeting with friends for a drink or a board game.",
"J'aime retrouver des amis autour d'un verre ou d'un jeu de société.",
"Me gusta quedar con amigos para tomar algo o jugar a juegos de mesa."
]
]
}
},
{
"n": 1014,
"t": "Taalgids: Interesses en sport",
"tt": {
"de": "Interessen und Sport",
"nl": "Interesses en sport",
"en": "Interests and sport",
"fr": "Centres d'intérêt et sport",
"es": "Intereses y deporte"
},
"taalgids": 31,
"r": [
[
"a",
"Wie sieht ein ideales Wochenende für dich aus?",
"Hoe ziet een ideaal weekend er voor jou uit?",
"What does an ideal weekend look like for you?",
"À quoi ressemble un week-end idéal pour toi ?",
"¿Cómo es un fin de semana ideal para ti?"
],
[
"j",
"Ich wandere sehr gerne in der Natur und fotografiere.",
"Ik houd er erg van om in de natuur te wandelen en te fotograferen.",
"I greatly enjoy hiking in nature and taking photographs.",
"J'aime beaucoup faire de la randonnée dans la nature et prendre des photographies.",
"Me gusta mucho hacer senderismo en la naturaleza y hacer fotografías."
]
],
"v": {
"0": [
[
"Wie sieht ein ideales Wochenende für dich aus?",
"Hoe ziet een ideaal weekend er voor jou uit?",
"What does an ideal weekend look like for you?",
"C'est quoi un week-end idéal pour toi ?",
"¿Cómo es un fin de semana ideal para ti?"
]
],
"1": [
[
"Ich entdecke gerne neue Restaurants, Museen und Livemusik.",
"Ik ontdek graag nieuwe restaurants, musea en livemuziek.",
"I like discovering new restaurants, museums, and live music.",
"J'aime découvrir de nouveaux restaurants, des musées et de la musique en direct.",
"Me gusta descubrir nuevos restaurantes, museos y música en directo."
],
[
"Ich lese viele Bücher, koche gerne und schaue Serien zur Entspannung.",
"Ik lees veel boeken, kook graag en kijk series om te ontspannen.",
"I read many books, enjoy cooking, and watch series to relax.",
"Je lis beaucoup de livres, j'aime cuisiner et je regarde des séries pour me détendre.",
"Leo muchos libros, me gusta cocinar y veo series para relajarme."
],
[
"Ich treffe mich gerne mit Freunden auf ein Getränk oder ein Gesellschaftsspiel.",
"Ik spreek graag met vrienden af voor een drankje of een gezelschapsspel.",
"I enjoy meeting with friends for a drink or a board game.",
"J'aime retrouver des amis autour d'un verre ou d'un jeu de société.",
"Me gusta quedar con amigos para tomar algo o jugar a juegos de mesa."
],
[
"Ich gehe total gerne in der Natur wandern und mache Fotos.",
"Ik houd enorm van wandelen in de natuur en fotograferen.",
"I really love hiking in nature and taking photos.",
"J'adore faire de la rando dans la nature et prendre des photos.",
"Me encanta hacer senderismo en la naturaleza y sacar fotos."
]
]
}
},
{
"n": 1015,
"t": "Taalgids: Interesses en sport",
"tt": {
"de": "Interessen und Sport",
"nl": "Interesses en sport",
"en": "Interests and sport",
"fr": "Centres d'intérêt et sport",
"es": "Intereses y deporte"
},
"taalgids": 32,
"r": [
[
"a",
"Bist du hier Mitglied in einem Sportverein oder einer Interessengruppe?",
"Ben je hier lid van een sportvereniging of hobbyclub?",
"Are you a member of a sports club or local group here?",
"Es-tu membre d'un club de sport ou d'une association ici ?",
"¿Eres socio de algún club deportivo o asociación aquí?"
],
[
"j",
"Ich gehe dreimal pro Woche laufen und spiele gerne Fußball.",
"Ik ga driemaal per week hardlopen en ik voetbal graag.",
"I go running three times a week and I enjoy playing football.",
"Je vais courir trois fois par semaine et j'aime jouer au football.",
"Salgo a correr tres veces por semana y me gusta jugar al fútbol."
]
],
"v": {
"0": [
[
"Bist du hier in einem Sportverein oder einer Gruppe?",
"Zit je hier bij een sportclub of hobbyvereniging?",
"Have you joined a sports club or local group here?",
"T'es inscrit dans un club de sport ou un groupe par ici ?",
"¿Te has apuntado a algún club deportivo o grupo por aquí?"
]
],
"1": [
[
"Ich gehe dreimal die Woche joggen und spiele gerne Fußball.",
"Ik ga drie keer per week hardlopen en ik speel graag voetbal.",
"I go running three times a week and I love playing soccer.",
"Je vais courir trois fois par semaine et j'adore jouer au foot.",
"Salgo a correr tres veces por semana y me gusta jugar al fútbol."
]
]
}
},
{
"n": 1016,
"t": "Taalgids: Interesses en sport",
"tt": {
"de": "Interessen und Sport",
"nl": "Interesses en sport",
"en": "Interests and sport",
"fr": "Centres d'intérêt et sport",
"es": "Intereses y deporte"
},
"taalgids": 33,
"r": [
[
"a",
"Welche Art von Musik oder Filmen magst du?",
"Van wat voor soort muziek of films houd je?",
"What type of music or films do you like?",
"Quel genre de musique ou de films aimes-tu ?",
"¿Qué tipo de música o películas te gustan?"
],
[
"j",
"Ich entdecke gerne neue Restaurants, Museen und Livemusik.",
"Ik ontdek graag nieuwe restaurants, musea en livemuziek.",
"I like discovering new restaurants, museums, and live music.",
"J'aime découvrir de nouveaux restaurants, des musées et de la musique en direct.",
"Me gusta descubrir nuevos restaurantes, museos y música en directo."
]
],
"v": {
"0": [
[
"Was für Musik oder Filme magst du?",
"Van wat voor muziek of films houd je?",
"What kind of music or movies are you into?",
"T'aimes quoi comme musique ou comme films ?",
"¿Qué tipo de música o películas te gustan?"
]
],
"1": [
[
"Ich lese viele Bücher, koche gerne und schaue Serien zur Entspannung.",
"Ik lees veel boeken, kook graag en kijk series om te ontspannen.",
"I read many books, enjoy cooking, and watch series to relax.",
"Je lis beaucoup de livres, j'aime cuisiner et je regarde des séries pour me détendre.",
"Leo muchos libros, me gusta cocinar y veo series para relajarme."
],
[
"Ich entdecke gerne neue Restaurants, Museen und Livemusik.",
"Ik ontdek graag nieuwe restaurantjes, musea en livemuziek.",
"I enjoy discovering new little restaurants, museums, and live music.",
"J'aime bien découvrir des petits restos, des musées et des concerts.",
"Me gusta descubrir restaurantes nuevos, museos y música en directo."
],
[
"Ich lese viel, koche gerne und schaue Serien zum Entspannen.",
"Ik lees veel boeken, kook graag en kijk series om te ontspannen.",
"I read a lot of books, love cooking, and watch shows to unwind.",
"Je lis pas mal, j'adore cuisiner et je regarde des séries pour décompresser.",
"Leo muchos libros, me gusta cocinar y veo series para relajarme."
]
]
}
},
{
"n": 1017,
"t": "Taalgids: De buurt en plekken",
"tt": {
"de": "Die Gegend und Orte",
"nl": "De buurt en plekken",
"en": "The area and places",
"fr": "Le quartier et les lieux",
"es": "El barrio y los sitios"
},
"taalgids": 39,
"r": [
[
"a",
"Wie gefällt es dir bisher hier?",
"Hoe bevalt het je hier tot op heden?",
"How do you like it here so far?",
"Comment trouves-tu cet endroit jusqu'à présent ?",
"¿Qué te parece este lugar hasta ahora?"
],
[
"j",
"Es ist hier sehr ruhig und grün, aber dennoch nahe am Stadtzentrum.",
"Het is hier erg rustig en groen, maar toch dicht bij het centrum.",
"It is very quiet and green here, yet close to the city center.",
"C'est très calme et verdoyant ici, tout en étant proche du centre-ville.",
"Aquí es muy tranquilo y verde, pero está cerca del centro."
]
],
"v": {
"0": [
[
"Wie gefällt es dir hier bis jetzt?",
"Hoe vind je het hier tot nu toe?",
"How are you liking it here so far?",
"Ça te plaît ici jusqu'à maintenant ?",
"¿Qué te parece esto hasta ahora?"
]
],
"1": [
[
"Es ist hier wirklich sehr belebt im Vergleich zu meinem Herkunftsort.",
"Het is hier wel erg druk in vergelijking met waar ik vandaan kom.",
"It is certainly very busy here compared to where I come from.",
"C'est vraiment très animé ici par rapport à d'où je viens.",
"Aquí hay mucha actividad en comparación con mi lugar de origen."
],
[
"Es ist herrlich ruhig und grün hier, aber trotzdem nah am Zentrum.",
"Het is hier heerlijk rustig en groen, maar toch dicht bij het centrum.",
"It's wonderfully quiet and green here, yet close to downtown.",
"C'est super calme et vert ici, tout en restant proche du centre.",
"Aquí es súper tranquilo y verde, pero está cerca del centro."
],
[
"Es ist schon ganz schön trubelig hier im Vergleich zu meiner Heimat!",
"Het is hier wel erg druk vergeleken met waar ik vandaan kom!",
"It sure is busy here compared to where I'm from!",
"C'est clair que ça bouge beaucoup ici par rapport à chez moi !",
"¡La verdad es que hay mucho movimiento comparado con de donde vengo!"
]
]
}
},
{
"n": 1018,
"t": "Taalgids: De buurt en plekken",
"tt": {
"de": "Die Gegend und Orte",
"nl": "De buurt en plekken",
"en": "The area and places",
"fr": "Le quartier et les lieux",
"es": "El barrio y los sitios"
},
"taalgids": 40,
"r": [
[
"j",
"Welche angenehmen Orte gibt es hier in der Umgebung zu besuchen?",
"Wat zijn aangename plekken om te bezoeken hier in de omgeving?",
"What are some pleasant places to visit in this area?",
"Quels sont les endroits agréables à visiter dans les environs ?",
"¿Qué lugares agradables hay para visitar por esta zona?"
],
[
"a",
"Um die Ecke befindet sich eine ausgezeichnete Bäckerei und weiter vorne liegt ein großer Stadtpark.",
"Om de hoek is een uitstekende bakkerij en verderop ligt een groot stadspark.",
"Around the corner is an excellent bakery and further down is a large city park.",
"Au coin de la rue se trouve une excellente boulangerie et plus loin il y a un grand parc.",
"A la vuelta de la esquina hay una panadería excelente y más adelante hay un gran parque."
]
],
"v": {
"0": [
[
"Was sind richtig schöne Ecken hier in der Gegend?",
"Wat zijn echt leuke plekken hier in de buurt?",
"What are some really cool spots around here?",
"C'est quoi les coins vraiment sympas dans le quartier ?",
"¿Qué sitios chulos hay por aquí cerca?"
]
],
"1": [
[
"Gleich um die Ecke ist ein toller Bäcker und weiter vorne ein großer Stadtpark.",
"Om de hoek zit een geweldige bakker en verderop is een groot stadspark.",
"There's an amazing bakery right around the corner and a big park further down.",
"Juste au coin y a une super boulangerie et plus loin un grand parc.",
"A la vuelta hay una panadería buenísima y más allá un parque grande."
]
]
}
},
{
"n": 1019,
"t": "Taalgids: De buurt en plekken",
"tt": {
"de": "Die Gegend und Orte",
"nl": "De buurt en plekken",
"en": "The area and places",
"fr": "Le quartier et les lieux",
"es": "El barrio y los sitios"
},
"taalgids": 41,
"r": [
[
"j",
"Befindet sich ein preiswerter Supermarkt oder ein Park in der Nähe?",
"Bevindt zich hier een voordelige supermarkt of een park in de nabijheid?",
"Is there an affordable supermarket or a park nearby?",
"Y a-t-il un supermarché abordable ou un parc à proximité ?",
"¿Hay algún supermercado económico o un parque cerca de aquí?"
],
[
"a",
"Um die Ecke befindet sich eine ausgezeichnete Bäckerei und weiter vorne liegt ein großer Stadtpark.",
"Om de hoek is een uitstekende bakkerij en verderop ligt een groot stadspark.",
"Around the corner is an excellent bakery and further down is a large city park.",
"Au coin de la rue se trouve une excellente boulangerie et plus loin il y a un grand parc.",
"A la vuelta de la esquina hay una panadería excelente y más adelante hay un gran parque."
]
],
"v": {
"0": [
[
"Gibt es hier in der Nähe einen günstigen Supermarkt oder einen Park?",
"Is er hier een goedkoop supermarktje of een park vlakbij?",
"Is there a cheap supermarket or a park right around here?",
"Y a un supermarché pas cher ou un parc tout près ?",
"¿Hay algún supermercado barato o un parque cerca de aquí?"
]
],
"1": [
[
"Gleich um die Ecke ist ein toller Bäcker und weiter vorne ein großer Stadtpark.",
"Om de hoek zit een geweldige bakker en verderop is een groot stadspark.",
"There's an amazing bakery right around the corner and a big park further down.",
"Juste au coin y a une super boulangerie et plus loin un grand parc.",
"A la vuelta hay una panadería buenísima y más allá un parque grande."
]
]
}
},
{
"n": 1020,
"t": "Taalgids: De buurt en plekken",
"tt": {
"de": "Die Gegend und Orte",
"nl": "De buurt en plekken",
"en": "The area and places",
"fr": "Le quartier et les lieux",
"es": "El barrio y los sitios"
},
"taalgids": 42,
"r": [
[
"j",
"Ist dies eine angenehme und sichere Wohngegend, um abends spazieren zu gehen?",
"Is dit een prettige en veilige wijk om 's avonds te wandelen?",
"Is this a pleasant and safe neighborhood to walk in at night?",
"Est-ce un quartier agréable et sûr pour se promener le soir ?",
"¿Es este un barrio agradable y seguro para caminar por la noche?"
],
[
"a",
"Es ist hier sehr ruhig und grün, aber dennoch nahe am Stadtzentrum.",
"Het is hier erg rustig en groen, maar toch dicht bij het centrum.",
"It is very quiet and green here, yet close to the city center.",
"C'est très calme et verdoyant ici, tout en étant proche du centre-ville.",
"Aquí es muy tranquilo y verde, pero está cerca del centro."
]
],
"v": {
"0": [
[
"Ist das hier eine angenehme und sichere Gegend, um abends zu laufen?",
"Is dit een fijne en veilige buurt om 's avonds te lopen?",
"Is this a nice and safe neighborhood to walk around at night?",
"C'est un quartier sympa et sûr pour marcher le soir ?",
"¿Es un barrio agradable y seguro para caminar por la noche?"
]
],
"1": [
[
"Es ist herrlich ruhig und grün hier, aber trotzdem nah am Zentrum.",
"Het is hier heerlijk rustig en groen, maar toch dicht bij het centrum.",
"It's wonderfully quiet and green here, yet close to downtown.",
"C'est super calme et vert ici, tout en restant proche du centre.",
"Aquí es súper tranquilo y verde, pero está cerca del centro."
]
]
}
},
{
"n": 1021,
"t": "Taalgids: De weg vragen en ov",
"tt": {
"de": "Nach dem Weg fragen und Nahverkehr",
"nl": "De weg vragen en ov",
"en": "Asking the way and public transport",
"fr": "Demander son chemin et transports",
"es": "Preguntar el camino y transporte público"
},
"taalgids": 46,
"r": [
[
"j",
"Entschuldigen Sie, wissen Sie, wie ich zum Hauptbahnhof gelange?",
"Neemt u mij niet kwalijk, weet u hoe ik bij het centraal station kom?",
"Excuse me, do you know how I can get to the central station?",
"Excusez-moi, savez-vous comment je peux me rendre à la gare centrale ?",
"Disculpe, ¿sabe cómo puedo llegar a la estación central?"
],
[
"a",
"Gehen Sie geradeaus bis zur Ampel und biegen Sie dann links ab.",
"Loopt u hier rechtdoor tot aan de verkeerslichten en slaat u dan linksaf.",
"Walk straight ahead to the traffic lights and then turn left.",
"Marchez tout droit jusqu'au feu tricolore, puis tournez à gauche.",
"Siga todo recto hasta el semáforo y después gire a la izquierda."
]
],
"v": {
"0": [
[
"Entschuldigung, wissen Sie, wie ich zum Hauptbahnhof komme?",
"Pardon, weet u hoe ik bij het centraal station kom?",
"Excuse me, do you know how to get to the central station?",
"Pardon, vous savez comment aller à la gare centrale ?",
"Perdone, ¿sabe cómo llegar a la estación central?"
]
],
"1": [
[
"Geh hier geradeaus bis zur Ampel und dann links.",
"Loop hier rechtdoor tot de stoplichten en ga dan linksaf.",
"Walk straight ahead to the traffic lights and then hang a left.",
"Va tout droit jusqu'au feu et tourne à gauche.",
"Sigue todo recto hasta el semáforo y luego gira a la izquierda."
]
]
}
},
{
"n": 1022,
"t": "Taalgids: De weg vragen en ov",
"tt": {
"de": "Nach dem Weg fragen und Nahverkehr",
"nl": "De weg vragen en ov",
"en": "Asking the way and public transport",
"fr": "Demander son chemin et transports",
"es": "Preguntar el camino y transporte público"
},
"taalgids": 47,
"r": [
[
"j",
"Weißt du, ob dieser Zug Verspätung hat oder ausfällt?",
"Weet jij of deze trein vertraging heeft of is uitgevallen?",
"Do you know if this train is delayed or canceled?",
"Sais-tu si ce train a du retard ou s'il est supprimé ?",
"¿Sabes si este tren lleva retraso o ha sido cancelado?"
],
[
"a",
"Laut der App kommt der Zug in fünf Minuten auf Gleis zwei an.",
"Volgens de applicatie arriveert de trein over vijf minuten op spoor twee.",
"According to the application, it arrives in five minutes on platform two.",
"Selon l'application, le train arrive dans cinq minutes sur le quai numéro deux.",
"Según la aplicación, el tren llega en cinco minutos al andén dos."
]
],
"v": {
"0": [
[
"Weißt du, ob dieser Zug Verspätung hat oder ausfällt?",
"Weet jij of deze trein vertraging heeft of uitvalt?",
"Do you know if this train is running late or canceled?",
"Tu sais si ce train a du retard ou s'il est annulé ?",
"¿Sabes si este tren lleva retraso o se ha cancelado?"
]
],
"1": [
[
"Laut App kommt er in fünf Minuten auf Gleis zwei.",
"Volgens de app komt hij over vijf minuten op spoor twee.",
"According to the app, it's getting here in five minutes on platform two.",
"D'après l'appli, il arrive dans cinq minutes voie deux.",
"Según la app llega en cinco minutos al andén dos."
]
]
}
},
{
"n": 1023,
"t": "Taalgids: De weg vragen en ov",
"tt": {
"de": "Nach dem Weg fragen und Nahverkehr",
"nl": "De weg vragen en ov",
"en": "Asking the way and public transport",
"fr": "Demander son chemin et transports",
"es": "Preguntar el camino y transporte público"
},
"taalgids": 48,
"r": [
[
"j",
"Könnten Sie mir bitte Bescheid geben, wenn wir am Museum ankommen?",
"Zou u mij willen waarschuwen wanneer wij bij het museum aankomen?",
"Could you please let me know when we arrive at the museum?",
"Pourriez-vous me prévenir lorsque nous arriverons au musée, s'il vous plaît ?",
"¿Podría avisarme cuando lleguemos al museo, por favor?"
]
],
"v": {
"0": [
[
"Könntest du mir kurz Bescheid sagen, wenn wir am Museum sind?",
"Zou je me een seintje kunnen geven als we bij het museum zijn?",
"Could you give me a heads-up when we get to the museum?",
"Tu pourrais me faire signe quand on arrive au musée ?",
"¿Me podrías avisar cuando lleguemos al museo?"
]
]
}
},
{
"n": 1024,
"t": "Taalgids: Woonsituatie en zoeken",
"tt": {
"de": "Wohnsituation und Wohnungssuche",
"nl": "Woonsituatie en zoeken",
"en": "Housing and house hunting",
"fr": "Logement et recherche",
"es": "Vivienda y búsqueda"
},
"taalgids": 51,
"r": [
[
"a",
"In welchem Stadtteil wohnst du derzeit?",
"In welke wijk ben je momenteel woonachtig?",
"In which neighborhood do you currently reside?",
"Dans quel quartier résides-tu actuellement ?",
"¿En qué barrio resides actualmente?"
],
[
"j",
"Ich miete eine kleine möblierte Wohnung im zweiten Stock.",
"Ik huur een klein gemeubileerd appartement op de tweede verdieping.",
"I rent a small furnished apartment on the second floor.",
"Je loue un petit appartement meublé au deuxième étage.",
"Alquilo un pequeño apartamento amueblado en la segunda planta."
]
],
"v": {
"0": [
[
"In welchem Viertel wohnst du jetzt?",
"In welke wijk woon je nu?",
"What neighborhood do you live in now?",
"T'habites dans quel quartier en ce moment ?",
"¿En qué barrio vives ahora?"
]
],
"1": [
[
"Ich teile mir eine Wohnung mit zwei Mitbewohnern, das ist gesellig und günstiger.",
"Ik deel een woning met twee huisgenoten, dat is gezellig en voordeliger.",
"I share a house with two housemates, which is sociable and more affordable.",
"Je partage un logement avec deux colocataires, c'est convivial et plus économique.",
"Comparto vivienda con dos compañeros de piso, es agradable y más económico."
],
[
"Ich wohne derzeit in einer Übergangsunterkunft, während ich etwas Festes suche.",
"Ik verblijf momenteel in tijdelijke woonruimte terwijl ik iets vasts zoek.",
"I am currently staying in temporary housing while looking for a permanent place.",
"Je réside actuellement dans un logement temporaire en attendant de trouver quelque chose de fixe.",
"Actualmente resido en un alojamiento temporal mientras busco algo fijo."
],
[
"Ich miete eine kleine möblierte Wohnung im zweiten Stock.",
"Ik huur een klein gemeubileerd appartement op de tweede verdieping.",
"I rent a small furnished apartment on the second floor.",
"Je loue un petit appart meublé au deuxième étage.",
"Alquilo un piso pequeño amueblado en la segunda planta."
],
[
"Ich wohne in einer Dreier-WG, das ist gesellig und günstiger.",
"Ik deel een huis met twee huisgenoten, dat is gezellig en goedkoper.",
"I share a house with two roommates, which is fun and cheaper.",
"Je suis en coloc avec deux personnes, c'est sympa et moins cher.",
"Comparto piso con dos compañeros, es divertido y más barato."
]
]
}
},
{
"n": 1025,
"t": "Taalgids: Woonsituatie en zoeken",
"tt": {
"de": "Wohnsituation und Wohnungssuche",
"nl": "Woonsituatie en zoeken",
"en": "Housing and house hunting",
"fr": "Logement et recherche",
"es": "Vivienda y búsqueda"
},
"taalgids": 52,
"r": [
[
"j",
"Beinhaltet die Miete Gas, Wasser, Strom und Internet?",
"Is de huurprijs inclusief gas, water, elektriciteit en internet?",
"Does the rental price include gas, water, electricity, and internet?",
"Le loyer comprend-il le gaz, l'eau, l'électricité et internet ?",
"¿El precio del alquiler incluye gas, agua, electricidad e internet?"
]
],
"v": {
"0": [
[
"Sind Nebenkosten und Internet in der Miete drin?",
"Is de huur inclusief gas, water, licht en internet?",
"Does the rent include utilities and internet?",
"Les charges et internet sont compris dans le loyer ?",
"¿El alquiler incluye los gastos de luz, agua e internet?"
]
]
}
},
{
"n": 1026,
"t": "Taalgids: Woonsituatie en zoeken",
"tt": {
"de": "Wohnsituation und Wohnungssuche",
"nl": "Woonsituatie en zoeken",
"en": "Housing and house hunting",
"fr": "Logement et recherche",
"es": "Vivienda y búsqueda"
},
"taalgids": 53,
"r": [
[
"j",
"Kann ich mich unter dieser Adresse bei der Gemeinde anmelden?",
"Kan ik mij op dit adres laten inschrijven bij de gemeente?",
"Can I register myself at this address with the municipality?",
"Puis-je m'inscrire à cette adresse auprès de la mairie ?",
"¿Puedo empadronarme en este domicilio ante el ayuntamiento?"
]
],
"v": {
"0": [
[
"Kann ich mich unter dieser Adresse anmelden?",
"Kan ik me op dit adres inschrijven bij de gemeente?",
"Can I register at this address with the city?",
"Je peux me domicilier à cette adresse ?",
"¿Me puedo empadronar en esta dirección?"
]
]
}
},
{
"n": 1027,
"t": "Taalgids: Woonsituatie en zoeken",
"tt": {
"de": "Wohnsituation und Wohnungssuche",
"nl": "Woonsituatie en zoeken",
"en": "Housing and house hunting",
"fr": "Logement et recherche",
"es": "Vivienda y búsqueda"
},
"taalgids": 54,
"r": [
[
"j",
"An welchem Wochentag wird hier der Müll abgeholt?",
"Op welke dag van de week wordt hier het huisvuil opgehaald?",
"On which day of the week is the garbage collected here?",
"Quel jour de la semaine les ordures ménagères sont-elles ramassées ici ?",
"¿Qué día de la semana se recoge la basura aquí?"
]
],
"v": {
"0": [
[
"An welchem Tag wird hier der Müll abgeholt?",
"Op welke dag wordt hier het vuilnis opgehaald?",
"What day do they pick up the trash here?",
"Ils ramassent les poubelles quel jour ici ?",
"¿Qué día recogen la basura por aquí?"
]
]
}
},
{
"n": 1028,
"t": "Taalgids: Woonsituatie en zoeken",
"tt": {
"de": "Wohnsituation und Wohnungssuche",
"nl": "Woonsituatie en zoeken",
"en": "Housing and house hunting",
"fr": "Logement et recherche",
"es": "Vivienda y búsqueda"
},
"taalgids": 58,
"r": [
[
"j",
"Guten Tag, ich bin Ihr neuer Nachbar. Geht es Ihnen gut?",
"Goedendag, ik ben uw nieuwe buurman. Gaat alles goed?",
"Good day, I am your new neighbor. Is everything going well?",
"Bonjour, je suis votre nouveau voisin. Tout va bien ?",
"Buenos días, soy su nuevo vecino. ¿Va todo bien?"
],
[
"a",
"Willkommen in der Straße! Klopfen Sie gerne an, falls Sie etwas benötigen.",
"Welkom in de straat! Klopt u gerust aan indien u iets nodig heeft.",
"Welcome to the street! Feel free to knock if you need anything.",
"Bienvenue dans la rue ! N'hésitez pas à frapper si vous avez besoin de quoi que ce soit.",
"¡Bienvenido a la calle! Llame a la puerta con confianza si necesita algo."
]
],
"v": {
"0": [
[
"Hallo, ich bin euer neuer Nachbar. Alles gut?",
"Hoi, ik ben jullie nieuwe buurman. Alles goed?",
"Hi, I'm your new neighbor. How's it going?",
"Bonjour, je suis votre nouveau voisin. Ça va bien ?",
"Hola, soy vuestro nuevo vecino. ¿Qué tal?"
]
],
"1": [
[
"Willkommen in der Straße! Klopf einfach an, wenn du was brauchst.",
"Welkom in de straat! Klop gerust aan als je iets nodig hebt.",
"Welcome to the street! Feel free to knock if you need anything.",
"Bienvenue dans la rue ! N'hésite pas à frapper si t'as besoin de quelque chose.",
"¡Bienvenido a la calle! Llama sin problema si necesitas algo."
]
]
}
},
{
"n": 1029,
"t": "Taalgids: Beroep en werkplek",
"tt": {
"de": "Beruf und Arbeitsplatz",
"nl": "Beroep en werkplek",
"en": "Job and workplace",
"fr": "Métier et lieu de travail",
"es": "Profesión y lugar de trabajo"
},
"taalgids": 60,
"r": [
[
"a",
"Welchen Beruf üben Sie aus?",
"Wat voor beroep oefent u uit?",
"What is your profession?",
"Quelle est votre profession ?",
"¿Cuál es su profesión?"
],
[
"j",
"Ich bin in der IT tätig und arbeite drei Tage pro Woche im Homeoffice.",
"Ik ben werkzaam in de IT en werk drie dagen per week vanuit huis.",
"I work in IT and work from home three days a week.",
"Je travaille dans l'informatique et je fais du télétravail trois jours par semaine.",
"Trabajo en informática y teletrabajo tres días a la semana."
]
],
"v": {
"0": [
[
"Was machst du beruflich?",
"Wat voor werk doe je?",
"What do you do for a living?",
"Tu fais quoi dans la vie ?",
"¿A qué te dedicas?"
]
],
"1": [
[
"Ich arbeite derzeit in einem Café, um die Sprache schneller zu üben.",
"Ik werk momenteel in een café om de taal sneller te oefenen.",
"I am currently working in a cafe to practice the language faster.",
"Je travaille actuellement dans un café afin de pratiquer la langue plus rapidement.",
"Actualmente trabajo en una cafetería para practicar el idioma más rápido."
],
[
"Ich arbeite als Selbstständiger, daher kann ich meine Arbeitszeiten frei einteilen.",
"Ik werk als zelfstandig ondernemer, dus ik kan mijn eigen uren indelen.",
"I work as a self-employed freelancer, so I can set my own hours.",
"Je travaille en tant qu'indépendant, je peux donc organiser mes propres horaires.",
"Trabajo como autónomo, así que puedo organizar mis propios horarios."
],
[
"Ich arbeite in der IT und mache drei Tage die Woche Homeoffice.",
"Ik werk in de IT en werk drie dagen per week vanuit huis.",
"I work in IT and work from home three days a week.",
"Je bosse dans l'informatique et je suis en télétravail trois jours par semaine.",
"Trabajo en informática y teletrabajo tres días a la semana."
],
[
"Ich jobbe gerade in einem Café, um die Sprache schneller zu lernen.",
"Ik werk nu in een café om de taal sneller te oefenen.",
"I'm working at a cafe right now to practice the language faster.",
"Je bosse dans un café en ce moment pour pratiquer la langue plus vite.",
"Ahora trabajo en una cafetería para practicar el idioma más rápido."
]
]
}
},
{
"n": 1030,
"t": "Taalgids: Beroep en werkplek",
"tt": {
"de": "Beruf und Arbeitsplatz",
"nl": "Beroep en werkplek",
"en": "Job and workplace",
"fr": "Métier et lieu de travail",
"es": "Profesión y lugar de trabajo"
},
"taalgids": 61,
"r": [
[
"a",
"Hast du schon eine Arbeit gefunden oder suchst du noch?",
"Heb je al werk gevonden of ben je nog op zoek?",
"Have you found work yet or are you still searching?",
"As-tu déjà trouvé un emploi ou cherches-tu encore ?",
"¿Ya has encontrado trabajo o sigues buscando?"
],
[
"j",
"Ich arbeite derzeit in einem Café, um die Sprache schneller zu üben.",
"Ik werk momenteel in een café om de taal sneller te oefenen.",
"I am currently working in a cafe to practice the language faster.",
"Je travaille actuellement dans un café afin de pratiquer la langue plus rapidement.",
"Actualmente trabajo en una cafetería para practicar el idioma más rápido."
]
],
"v": {
"0": [
[
"Arbeitest du schon oder suchst du noch?",
"Ben je al aan het werk of ben je nog op zoek?",
"Have you started working yet or are you still looking?",
"T'as déjà trouvé du boulot ou tu cherches encore ?",
"¿Ya estás trabajando o sigues buscando?"
]
],
"1": [
[
"Ich arbeite als Selbstständiger, daher kann ich meine Arbeitszeiten frei einteilen.",
"Ik werk als zelfstandig ondernemer, dus ik kan mijn eigen uren indelen.",
"I work as a self-employed freelancer, so I can set my own hours.",
"Je travaille en tant qu'indépendant, je peux donc organiser mes propres horaires.",
"Trabajo como autónomo, así que puedo organizar mis propios horarios."
],
[
"Ich bin in der IT tätig und arbeite drei Tage pro Woche im Homeoffice.",
"Ik ben werkzaam in de IT en werk drie dagen per week vanuit huis.",
"I work in IT and work from home three days a week.",
"Je travaille dans l'informatique et je fais du télétravail trois jours par semaine.",
"Trabajo en informática y teletrabajo tres días a la semana."
],
[
"Ich jobbe gerade in einem Café, um die Sprache schneller zu lernen.",
"Ik werk nu in een café om de taal sneller te oefenen.",
"I'm working at a cafe right now to practice the language faster.",
"Je bosse dans un café en ce moment pour pratiquer la langue plus vite.",
"Ahora trabajo en una cafetería para practicar el idioma más rápido."
],
[
"Ich arbeite freiberuflich, kann mir meine Zeit also frei einteilen.",
"Ik werk als freelancer, dus ik kan mijn eigen uren indelen.",
"I work as a freelancer, so I can set my own hours.",
"Je suis à mon compte, du coup je gère mes horaires comme je veux.",
"Trabajo por cuenta propia, así que me organizo mis propios horarios."
]
]
}
},
{
"n": 1031,
"t": "Taalgids: Beroep en werkplek",
"tt": {
"de": "Beruf und Arbeitsplatz",
"nl": "Beroep en werkplek",
"en": "Job and workplace",
"fr": "Métier et lieu de travail",
"es": "Profesión y lugar de trabajo"
},
"taalgids": 62,
"r": [
[
"a",
"Wann fängst du üblicherweise an und wie viele Stunden arbeitest du pro Woche?",
"Hoe laat begin je doorgaans en hoeveel uur per week werk je?",
"What time do you usually start and how many hours a week do you work?",
"À quelle heure commences-tu habituellement et combien d'heures travailles-tu par semaine ?",
"¿A qué hora sueles empezar y cuántas horas trabajas a la semana?"
],
[
"j",
"Ich bin in der IT tätig und arbeite drei Tage pro Woche im Homeoffice.",
"Ik ben werkzaam in de IT en werk drie dagen per week vanuit huis.",
"I work in IT and work from home three days a week.",
"Je travaille dans l'informatique et je fais du télétravail trois jours par semaine.",
"Trabajo en informática y teletrabajo tres días a la semana."
]
],
"v": {
"0": [
[
"Wann fängst du normalerweise an und wie viele Stunden arbeitest du?",
"Hoe laat begin je meestal en hoeveel uur werk je?",
"What time do you usually start and how many hours do you work?",
"Tu commences à quelle heure en général et tu fais combien d'heures ?",
"¿A qué hora sueles empezar y cuántas horas trabajas?"
]
],
"1": [
[
"Ich arbeite als Selbstständiger, daher kann ich meine Arbeitszeiten frei einteilen.",
"Ik werk als zelfstandig ondernemer, dus ik kan mijn eigen uren indelen.",
"I work as a self-employed freelancer, so I can set my own hours.",
"Je travaille en tant qu'indépendant, je peux donc organiser mes propres horaires.",
"Trabajo como autónomo, así que puedo organizar mis propios horarios."
],
[
"Ich arbeite in der IT und mache drei Tage die Woche Homeoffice.",
"Ik werk in de IT en werk drie dagen per week vanuit huis.",
"I work in IT and work from home three days a week.",
"Je bosse dans l'informatique et je suis en télétravail trois jours par semaine.",
"Trabajo en informática y teletrabajo tres días a la semana."
],
[
"Ich arbeite freiberuflich, kann mir meine Zeit also frei einteilen.",
"Ik werk als freelancer, dus ik kan mijn eigen uren indelen.",
"I work as a freelancer, so I can set my own hours.",
"Je suis à mon compte, du coup je gère mes horaires comme je veux.",
"Trabajo por cuenta propia, así que me organizo mis propios horarios."
]
]
}
},
{
"n": 1032,
"t": "Taalgids: Sollicitatiegesprek",
"tt": {
"de": "Vorstellungsgespräch",
"nl": "Sollicitatiegesprek",
"en": "Job interview",
"fr": "Entretien d'embauche",
"es": "Entrevista de trabajo"
},
"taalgids": 66,
"r": [
[
"a",
"Könnten Sie uns etwas über Ihre Berufserfahrung und Ihre Motivation erzählen, hier zu arbeiten?",
"Kunt u iets vertellen over uw werkervaring en uw motivatie om hier te werken?",
"Could you tell us about your work experience and why you want to work here?",
"Pourriez-vous nous parler de votre expérience professionnelle et de votre motivation pour travailler ici ?",
"¿Podría hablarnos sobre su experiencia laboral y su motivación para trabajar aquí?"
],
[
"j",
"Ich verfüge über fünf Jahre Berufserfahrung in meinem Bereich und lerne sehr schnell.",
"Ik beschik over vijf jaar ervaring in mijn vakgebied en leer erg snel.",
"I have five years of experience in my field and learn very quickly.",
"Je dispose de cinq ans d'expérience dans mon domaine et j'apprends très vite.",
"Cuento con cinco años de experiencia en mi sector y aprendo muy rápido."
]
],
"v": {
"0": [
[
"Können Sie etwas über Ihre Berufserfahrung erzählen und warum Sie hier arbeiten möchten?",
"Kunt u iets vertellen over uw werkervaring en waarom u hier wilt werken?",
"Could you tell us a bit about your work experience and why you want to work here?",
"Vous pouvez nous parler un peu de votre parcours et pourquoi vous voulez bosser ici ?",
"¿Nos puede contar un poco su experiencia y por qué quiere trabajar aquí?"
]
],
"1": [
[
"Ich stehe ab sofort sowohl für Vollzeit- als auch für Teilzeitschichten zur Verfügung.",
"Ik ben per direct beschikbaar voor zowel voltijd- als deeltijddiensten.",
"I am available immediately for both full-time and part-time shifts.",
"Je suis disponible immédiatement aussi bien à temps plein qu'à temps partiel.",
"Tengo disponibilidad inmediata tanto para jornada completa como a tiempo parcial."
],
[
"Ich habe fünf Jahre Erfahrung in meinem Bereich und lerne sehr schnell.",
"Ik heb vijf jaar ervaring in mijn vakgebied en leer heel snel bij.",
"I have five years of experience in my field and I pick things up very quickly.",
"J'ai cinq ans d'expérience dans mon domaine et j'apprends super vite.",
"Tengo cinco años de experiencia en mi sector y aprendo muy rápido."
],
[
"Ich bin ab sofort sowohl für Vollzeit- als auch für Teilzeitschichten verfügbar.",
"Ik ben per direct beschikbaar voor zowel fulltime als parttime diensten.",
"I'm available right away for both full-time and part-time shifts.",
"Je suis dispo tout de suite à temps plein comme à temps partiel.",
"Tengo disponibilidad inmediata tanto a jornada completa como parcial."
]
]
}
},
{
"n": 1033,
"t": "Taalgids: Sollicitatiegesprek",
"tt": {
"de": "Vorstellungsgespräch",
"nl": "Sollicitatiegesprek",
"en": "Job interview",
"fr": "Entretien d'embauche",
"es": "Entrevista de trabajo"
},
"taalgids": 67,
"r": [
[
"j",
"Wie hoch ist das Einstiegsgehalt und wie gestaltet sich die Einarbeitungsphase?",
"Wat is het startsalaris en hoe ziet het inwerktraject eruit?",
"What is the starting salary and what does the onboarding process look like?",
"Quel est le salaire de départ et comment se déroule la période d'intégration ?",
"¿Cuál es el salario inicial y cómo es el proceso de incorporación?"
]
],
"v": {
"0": [
[
"Wie hoch ist das Einstiegsgehalt und wie läuft die Einarbeitung ab?",
"Wat is het startsalaris en hoe ziet het inwerktraject eruit?",
"What is the starting salary and how does training work at the start?",
"C'est quoi le salaire de départ et comment se passe la formation au début ?",
"¿Cuál es el salario inicial y cómo es el proceso de formación?"
]
]
}
},
{
"n": 1034,
"t": "Taalgids: Sollicitatiegesprek",
"tt": {
"de": "Vorstellungsgespräch",
"nl": "Sollicitatiegesprek",
"en": "Job interview",
"fr": "Entretien d'embauche",
"es": "Entrevista de trabajo"
},
"taalgids": 68,
"r": [
[
"j",
"Ist eine Arbeitserlaubnis erforderlich, oder genügt mein EU-Reisepass?",
"Is er een tewerkstellingsvergunning vereist, of volstaat mijn EU-paspoort?",
"Is a work permit required, or is my EU passport sufficient?",
"Un permis de travail est-il requis, ou mon passeport européen suffit-il ?",
"¿Se requiere un permiso de trabajo o es suficiente con mi pasaporte europeo?"
]
],
"v": {
"0": [
[
"Brauchen Sie eine Arbeitserlaubnis oder reicht mein EU-Pass?",
"Hebben jullie een werkvergunning nodig, of is mijn EU-paspoort voldoende?",
"Do you need a work permit, or is my EU passport enough?",
"Il faut un permis de travail ou mon passeport européen suffit ?",
"¿Necesitáis permiso de trabajo o basta con mi pasaporte europeo?"
]
]
}
},
{
"n": 1035,
"t": "Taalgids: Sollicitatiegesprek",
"tt": {
"de": "Vorstellungsgespräch",
"nl": "Sollicitatiegesprek",
"en": "Job interview",
"fr": "Entretien d'embauche",
"es": "Entrevista de trabajo"
},
"taalgids": 71,
"r": [
[
"a",
"Vielen Dank für das angenehme Gespräch, wir benachrichtigen Sie vor Freitag.",
"Hartelijk dank voor het prettige gesprek, wij berichten u voor vrijdag.",
"Thank you for the pleasant conversation, we will inform you before Friday.",
"Merci beaucoup pour cet agréable entretien, nous vous tiendrons informé avant vendredi.",
"Muchas gracias por esta agradable entrevista, le informaremos antes del viernes."
]
],
"v": {
"0": [
[
"Danke für das nette Gespräch, wir melden uns bis Freitag bei Ihnen.",
"Bedankt voor het fijne gesprek, we laten u voor vrijdag iets weten.",
"Thanks for the great chat, we'll get back to you before Friday.",
"Merci pour cet échange sympa, on vous tient au courant avant vendredi.",
"Gracias por la charla, le decimos algo antes del viernes."
]
]
}
},
{
"n": 1036,
"t": "Taalgids: Kledingwinkel en pasvorm",
"tt": {
"de": "Bekleidungsgeschäft und Passform",
"nl": "Kledingwinkel en pasvorm",
"en": "Clothes shop and fit",
"fr": "Magasin de vêtements et taille",
"es": "Tienda de ropa y talla"
},
"taalgids": 72,
"r": [
[
"j",
"Haben Sie diese Hose auch in Größe M oder Größe 38?",
"Heeft u deze broek ook in maat M of maat 38?",
"Do you also have these trousers in size M or size 38?",
"Avez-vous également ce pantalon en taille M ou en taille 38 ?",
"¿Tiene este pantalón también en la talla M o en la talla 38?"
],
[
"a",
"Ich sehe im Lager für Sie nach, einen Augenblick bitte.",
"Ik kijk even in het magazijn voor u, een ogenblik geduld alstublieft.",
"I will check in the stockroom for you, one moment please.",
"Je vais vérifier en réserve pour vous, un instant s'il vous plaît.",
"Voy a comprobarlo en el almacén para usted, un momento por favor."
]
],
"v": {
"0": [
[
"Haben Sie diese Hose auch in Größe M oder 38?",
"Heeft u deze broek ook in maat M of maat 38?",
"Do you have these pants in a medium or size 38?",
"Vous avez aussi ce pantalon en M ou en 38 ?",
"¿Tenéis este pantalón también en la talla M o en la 38?"
]
],
"1": [
[
"Ich schaue kurz hinten nach, einen Moment!",
"Ik kijk even achter voor je, momentje!",
"Let me check in the back for you, one sec!",
"Je vais regarder en réserve, deux secondes !",
"Voy a mirar un segundo en el almacén, ¡ahora vuelvo!"
]
]
}
},
{
"n": 1037,
"t": "Taalgids: Kledingwinkel en pasvorm",
"tt": {
"de": "Bekleidungsgeschäft und Passform",
"nl": "Kledingwinkel en pasvorm",
"en": "Clothes shop and fit",
"fr": "Magasin de vêtements et taille",
"es": "Tienda de ropa y talla"
},
"taalgids": 73,
"r": [
[
"j",
"Dieses Kleidungsstück sitzt an den Schultern etwas zu eng, darf ich eine Nummer größer anprobieren?",
"Dit kledingstuk zit iets te strak bij de schouders, mag ik een maat groter passen?",
"This is slightly too tight at the shoulders, may I try a larger size?",
"Ce vêtement est un peu trop serré aux épaules, puis-je essayer la taille au-dessus ?",
"Esta prenda me queda un poco estrecha de hombros, ¿puedo probarme una talla más?"
],
[
"a",
"Ich sehe im Lager für Sie nach, einen Augenblick bitte.",
"Ik kijk even in het magazijn voor u, een ogenblik geduld alstublieft.",
"I will check in the stockroom for you, one moment please.",
"Je vais vérifier en réserve pour vous, un instant s'il vous plaît.",
"Voy a comprobarlo en el almacén para usted, un momento por favor."
]
],
"v": {
"0": [
[
"Das spannt etwas an den Schultern, kann ich eine Nummer größer anprobieren?",
"Deze zit iets te strak bij de schouders, mag ik een maatje groter passen?",
"This is a bit tight on the shoulders, could I try a size up?",
"Ça serre un peu aux épaules, je peux essayer la taille au-dessus ?",
"Me queda un poco estrecho de hombros, ¿puedo probarme una talla más?"
]
],
"1": [
[
"Ich schaue kurz hinten nach, einen Moment!",
"Ik kijk even achter voor je, momentje!",
"Let me check in the back for you, one sec!",
"Je vais regarder en réserve, deux secondes !",
"Voy a mirar un segundo en el almacén, ¡ahora vuelvo!"
]
]
}
},
{
"n": 1038,
"t": "Taalgids: Kledingwinkel en pasvorm",
"tt": {
"de": "Bekleidungsgeschäft und Passform",
"nl": "Kledingwinkel en pasvorm",
"en": "Clothes shop and fit",
"fr": "Magasin de vêtements et taille",
"es": "Tienda de ropa y talla"
},
"taalgids": 74,
"r": [
[
"j",
"Dieses Modell fällt recht groß aus, führen Sie auch die Größe S?",
"Dit model valt nogal ruim uit, heeft u ook een maat S?",
"This item runs rather large, do you also have a size S?",
"Ce modèle taille assez grand, avez-vous également une taille S ?",
"Este modelo talla bastante amplio, ¿tiene también una talla S?"
],
[
"a",
"Ich sehe im Lager für Sie nach, einen Augenblick bitte.",
"Ik kijk even in het magazijn voor u, een ogenblik geduld alstublieft.",
"I will check in the stockroom for you, one moment please.",
"Je vais vérifier en réserve pour vous, un instant s'il vous plaît.",
"Voy a comprobarlo en el almacén para usted, un momento por favor."
]
],
"v": {
"0": [
[
"Der fällt ziemlich groß aus, haben Sie auch eine S?",
"Hij valt nogal groot uit, heeft u ook een S?",
"It runs pretty big, do you have a small too?",
"Il taille plutôt grand, vous avez du S aussi ?",
"Da bastante talla, ¿tenéis una S?"
]
],
"1": [
[
"Ich schaue kurz hinten nach, einen Moment!",
"Ik kijk even achter voor je, momentje!",
"Let me check in the back for you, one sec!",
"Je vais regarder en réserve, deux secondes !",
"Voy a mirar un segundo en el almacén, ¡ahora vuelvo!"
]
]
}
},
{
"n": 1039,
"t": "Taalgids: Kledingwinkel en pasvorm",
"tt": {
"de": "Bekleidungsgeschäft und Passform",
"nl": "Kledingwinkel en pasvorm",
"en": "Clothes shop and fit",
"fr": "Magasin de vêtements et taille",
"es": "Tienda de ropa y talla"
},
"taalgids": 75,
"r": [
[
"j",
"Haben Sie diesen Pullover auch in Dunkelblau? Und wo befinden sich die Umkleidekabinen?",
"Heeft u deze trui ook in het donkerblauw? En waar bevinden zich de paskamers?",
"Do you also have this sweater in dark blue? And where are the fitting rooms?",
"Avez-vous aussi ce pull en bleu marine ? Et où se trouvent les cabines d'essayage ?",
"¿Tiene este jersey también en azul marino? ¿Y dónde se encuentran los probadores?"
],
[
"a",
"Ich sehe im Lager für Sie nach, einen Augenblick bitte.",
"Ik kijk even in het magazijn voor u, een ogenblik geduld alstublieft.",
"I will check in the stockroom for you, one moment please.",
"Je vais vérifier en réserve pour vous, un instant s'il vous plaît.",
"Voy a comprobarlo en el almacén para usted, un momento por favor."
]
],
"v": {
"0": [
[
"Habt ihr diesen Pulli auch in Dunkelblau? Und wo sind die Umkleidekabinen?",
"Hebben jullie deze trui ook in het donkerblauw? En waar zijn de paskamers?",
"Do you have this sweater in navy blue too? And where are the fitting rooms?",
"Vous avez ce pull en bleu marine aussi ? Et elles sont où les cabines ?",
"¿Tenéis este jersey también en azul marino? ¿Y dónde están los probadores?"
]
],
"1": [
[
"Ich schaue kurz hinten nach, einen Moment!",
"Ik kijk even achter voor je, momentje!",
"Let me check in the back for you, one sec!",
"Je vais regarder en réserve, deux secondes !",
"Voy a mirar un segundo en el almacén, ¡ahora vuelvo!"
]
]
}
},
{
"n": 1040,
"t": "Taalgids: Kledingwinkel en pasvorm",
"tt": {
"de": "Bekleidungsgeschäft und Passform",
"nl": "Kledingwinkel en pasvorm",
"en": "Clothes shop and fit",
"fr": "Magasin de vêtements et taille",
"es": "Tienda de ropa y talla"
},
"taalgids": 76,
"r": [
[
"j",
"Ich habe Schuhgröße 42, könnten Sie prüfen, ob diese noch vorrätig sind?",
"Ik heb schoenmaat 42, kunt u controleren of deze nog op voorraad zijn?",
"I have shoe size 42, could you check whether these are still in stock?",
"Je chausse du 42, pourriez-vous vérifier s'il en reste en stock ?",
"Calzo un número 42, ¿podría comprobar si quedan en existencias?"
],
[
"a",
"Ich sehe im Lager für Sie nach, einen Augenblick bitte.",
"Ik kijk even in het magazijn voor u, een ogenblik geduld alstublieft.",
"I will check in the stockroom for you, one moment please.",
"Je vais vérifier en réserve pour vous, un instant s'il vous plaît.",
"Voy a comprobarlo en el almacén para usted, un momento por favor."
]
],
"v": {
"0": [
[
"Ich habe Schuhgröße 42, können Sie schauen, ob die noch da sind?",
"Ik heb schoenmaat 42, kunt u kijken of deze nog op voorraad zijn?",
"I'm a shoe size 42, could you check if these are still in stock?",
"Je fais du 42, vous pouvez regarder s'il vous en reste en réserve ?",
"Uso un 42 de pie, ¿puede mirar si quedan en el almacén?"
]
],
"1": [
[
"Ich schaue kurz hinten nach, einen Moment!",
"Ik kijk even achter voor je, momentje!",
"Let me check in the back for you, one sec!",
"Je vais regarder en réserve, deux secondes !",
"Voy a mirar un segundo en el almacén, ¡ahora vuelvo!"
]
]
}
},
{
"n": 1041,
"t": "Taalgids: Kledingwinkel en pasvorm",
"tt": {
"de": "Bekleidungsgeschäft und Passform",
"nl": "Kledingwinkel en pasvorm",
"en": "Clothes shop and fit",
"fr": "Magasin de vêtements et taille",
"es": "Tienda de ropa y talla"
},
"taalgids": 78,
"r": [
[
"j",
"Diese Jacke passt ausgezeichnet und hält bei diesem Wetter angenehm warm.",
"Deze jas past uitstekend en is aangenaam warm voor dit weer.",
"This fits excellently and is pleasantly warm for this weather.",
"Ce manteau me va parfaitement et tient agréablement chaud par ce temps.",
"Este abrigo me sienta muy bien y es agradablemente cálido para este tiempo."
]
],
"v": {
"0": [
[
"Der sitzt wie angegossen und hält bei dem Wetter schön warm.",
"Deze zit echt als gegoten en is lekker warm voor dit weer.",
"This fits like a glove and is nice and warm for this weather.",
"Il me va comme un gant et il tient bien chaud pour ce temps.",
"Este me queda como un guante y abriga muy bien para este tiempo."
]
]
}
},
{
"n": 1042,
"t": "Taalgids: Kledingwinkel en pasvorm",
"tt": {
"de": "Bekleidungsgeschäft und Passform",
"nl": "Kledingwinkel en pasvorm",
"en": "Clothes shop and fit",
"fr": "Magasin de vêtements et taille",
"es": "Tienda de ropa y talla"
},
"taalgids": 79,
"r": [
[
"j",
"Falls es nicht passt, darf ich es innerhalb von vierzehn Tagen umtauschen?",
"Indien het niet past, mag ik het dan binnen veertien dagen ruilen?",
"If it does not fit, may I exchange it within fourteen days?",
"S'il ne convient pas, puis-je l'échanger sous quatorze jours ?",
"En caso de que no me quede bien, ¿puedo cambiarlo en un plazo de catorce días?"
]
],
"v": {
"0": [
[
"Falls es nicht passt, kann ich es innerhalb von zwei Wochen umtauschen?",
"Als het niet past, mag ik het dan binnen twee weken ruilen?",
"If it doesn't fit, can I exchange it within two weeks?",
"Si ça va pas, je peux l'échanger sous deux semaines ?",
"Si no me vale, ¿lo puedo cambiar en un plazo de dos semanas?"
]
]
}
},
{
"n": 1043,
"t": "Taalgids: Taal checken en oefenen",
"tt": {
"de": "Sprache klären und üben",
"nl": "Taal checken en oefenen",
"en": "Checking the language and practising",
"fr": "Vérifier la langue et pratiquer",
"es": "Comprobar el idioma y practicar"
},
"taalgids": 80,
"r": [
[
"j",
"Sprechen Sie zufällig Englisch, oder sollen wir es auf Spanisch versuchen?",
"Spreekt u toevallig Engels, of zullen wij het in het Spaans proberen?",
"Do you happen to speak English, or shall we try in Spanish?",
"Parlez-vous anglais par hasard, ou essayons-nous en espagnol ?",
"¿Habla usted inglés por casualidad, o lo intentamos en español?"
],
[
"a",
"Das ist überhaupt kein Problem. Ich werde langsamer sprechen.",
"Dat is geen enkel probleem. Ik zal wat rustiger spreken.",
"That is no problem at all. I will speak more slowly.",
"Il n'y a aucun problème. Je vais parler plus lentement.",
"No hay ningún problema. Hablaré más despacio."
]
],
"v": {
"0": [
[
"Sprichst du zufällig Englisch, oder sollen wir es auf Spanisch versuchen?",
"Spreek je toevallig Engels, of zullen we het in het Spaans proberen?",
"Do you happen to speak English, or shall we try in Spanish?",
"Tu parles anglais par hasard, ou on essaie en espagnol ?",
"¿Hablas inglés por casualidad, o lo intentamos en español?"
]
],
"1": [
[
"Kein Problem! Ich rede einfach etwas langsamer.",
"Geen probleem hoor! Ik praat wel wat rustiger.",
"No worries at all! I'll slow down a bit.",
"Pas de souci ! Je vais parler un peu plus doucement.",
"¡No pasa nada! Hablo un poco más despacio."
]
]
}
},
{
"n": 1044,
"t": "Taalgids: Taal checken en oefenen",
"tt": {
"de": "Sprache klären und üben",
"nl": "Taal checken en oefenen",
"en": "Checking the language and practising",
"fr": "Vérifier la langue et pratiquer",
"es": "Comprobar el idioma y practicar"
},
"taalgids": 81,
"r": [
[
"j",
"Könnten Sie bitte etwas langsamer sprechen? Ich lerne die Sprache noch.",
"Zou u iets langzamer kunnen spreken? Ik ben de taal nog aan het leren.",
"Could you please speak a bit more slowly? I am still learning the language.",
"Pourriez-vous parler un peu plus lentement, s'il vous plaît ? J'apprends encore la langue.",
"¿Podría hablar un poco más despacio, por favor? Todavía estoy aprendiendo el idioma."
],
[
"a",
"Das ist überhaupt kein Problem. Ich werde langsamer sprechen.",
"Dat is geen enkel probleem. Ik zal wat rustiger spreken.",
"That is no problem at all. I will speak more slowly.",
"Il n'y a aucun problème. Je vais parler plus lentement.",
"No hay ningún problema. Hablaré más despacio."
]
],
"v": {
"0": [
[
"Könntest du etwas langsamer sprechen? Ich lerne die Sprache noch.",
"Zou je iets langzamer kunnen praten? Ik ben de taal nog aan het leren.",
"Could you speak a bit slower? I'm still learning the language.",
"Tu pourrais parler un peu moins vite ? J'apprends encore la langue.",
"¿Podrías hablar un poco más despacio? Todavía estoy aprendiendo el idioma."
]
],
"1": [
[
"Kein Problem! Ich rede einfach etwas langsamer.",
"Geen probleem hoor! Ik praat wel wat rustiger.",
"No worries at all! I'll slow down a bit.",
"Pas de souci ! Je vais parler un peu plus doucement.",
"¡No pasa nada! Hablo un poco más despacio."
]
]
}
},
{
"n": 1045,
"t": "Taalgids: Taal checken en oefenen",
"tt": {
"de": "Sprache klären und üben",
"nl": "Taal checken en oefenen",
"en": "Checking the language and practising",
"fr": "Vérifier la langue et pratiquer",
"es": "Comprobar el idioma y practicar"
},
"taalgids": 83,
"r": [
[
"a",
"Sie sprechen die Sprache schon sehr gut dafür, dass Sie erst seit Kurzem hier sind.",
"U spreekt de taal al erg goed voor iemand die hier pas net woont.",
"You already speak the language very well for someone who just arrived here.",
"Vous parlez déjà très bien la langue pour quelqu'un qui vient d'arriver ici.",
"Habla usted el idioma muy bien para llevar tan poco tiempo viviendo aquí."
]
],
"v": {
"0": [
[
"Du sprichst die Sprache echt schon richtig gut dafür, dass du erst kurz hier bist!",
"Je spreekt de taal echt al heel goed voor iemand die hier net is!",
"You actually speak the language really well for someone who just got here!",
"Tu parles déjà super bien la langue pour quelqu'un qui vient d'arriver !",
"¡Hablas el idioma súper bien para llevar tan poco tiempo aquí!"
]
]
}
},
{
"n": 1046,
"t": "Taalgids: Supermarkt en markt",
"tt": {
"de": "Supermarkt und Markt",
"nl": "Supermarkt en markt",
"en": "Supermarket and market",
"fr": "Supermarché et marché",
"es": "Supermercado y mercado"
},
"taalgids": 84,
"r": [
[
"j",
"Entschuldigen Sie, in welchem Gang befinden sich das Olivenöl und das Brot?",
"Neemt u mij niet kwalijk, in welk gangpad liggen de olijfolie en het brood?",
"Excuse me, in which aisle are the olive oil and the bread located?",
"Excusez-moi, dans quel rayon se trouvent l'huile d'olive et le pain ?",
"Disculpe, ¿en qué pasillo se encuentran el aceite de oliva y el pan?"
]
],
"v": {
"0": [
[
"Entschuldigung, in welchem Gang sind das Olivenöl und das Brot?",
"Pardon, in welk gangpad ligt de olijfolie en het brood?",
"Excuse me, which aisle is the olive oil and bread in?",
"Pardon, ils sont dans quel rayon l'huile d'olive et le pain ?",
"Perdone, ¿en qué pasillo están el aceite de oliva y el pan?"
]
]
}
},
{
"n": 1047,
"t": "Taalgids: Supermarkt en markt",
"tt": {
"de": "Supermarkt und Markt",
"nl": "Supermarkt en markt",
"en": "Supermarket and market",
"fr": "Supermarché et marché",
"es": "Supermercado y mercado"
},
"taalgids": 85,
"r": [
[
"j",
"Dürfte ich bitte ein halbes Kilogramm Erdbeeren und ein Stück alten Käse haben?",
"Mag ik van u een halve kilo aardbeien en een stuk belegen kaas?",
"May I have half a kilogram of strawberries and a piece of aged cheese?",
"Pourrais-je avoir un demi-kilogramme de fraises et un morceau de fromage affiné ?",
"¿Me pone medio kilogramo de fresas y un trozo de queso curado, por favor?"
]
],
"v": {
"0": [
[
"Ich hätte gerne ein halbes Kilo Erdbeeren und ein Stück alten Käse.",
"Mag ik een halve kilo aardbeien en een stuk belegen kaas?",
"Could I get half a kilo of strawberries and a piece of aged cheese?",
"Je voudrais un demi-kilo de fraises et un morceau de vieux fromage, s'il vous plaît.",
"¿Me pones medio kilo de fresas y un trozo de queso curado?"
]
]
}
},
{
"n": 1048,
"t": "Taalgids: Supermarkt en markt",
"tt": {
"de": "Supermarkt und Markt",
"nl": "Supermarkt en markt",
"en": "Supermarket and market",
"fr": "Supermarché et marché",
"es": "Supermercado y mercado"
},
"taalgids": 86,
"r": [
[
"j",
"Akzeptiert diese Selbstbedienungskasse auch Bargeld oder ausschließlich Kartenzahlung?",
"Accepteert deze zelfscankassa ook contant geld of uitsluitend pinbetalingen?",
"Does this self-checkout accept cash as well or card payments only?",
"Cette caisse automatique accepte-t-elle aussi les espèces ou uniquement la carte bancaire ?",
"¿Esta caja de autocobro acepta efectivo o únicamente pago con tarjeta?"
]
],
"v": {
"0": [
[
"Nimmt diese Selbstbedienungskasse auch Bargeld oder nur Karte?",
"Doet deze zelfscankassa het ook met contant geld of alleen pin?",
"Does this self-checkout take cash too or card only?",
"Elle prend aussi les espèces cette caisse automatique ou juste la carte ?",
"¿Esta caja de autocobro acepta efectivo o solo tarjeta?"
]
]
}
},
{
"n": 1049,
"t": "Taalgids: Supermarkt en markt",
"tt": {
"de": "Supermarkt und Markt",
"nl": "Supermarkt en markt",
"en": "Supermarket and market",
"fr": "Supermarché et marché",
"es": "Supermercado y mercado"
},
"taalgids": 87,
"r": [
[
"a",
"Das macht zwanzig Euro und fünfzig Cent. Möchten Sie den Kassenbon mitnehmen?",
"Dat is dan twintig euro vijftig. Wenst u de kassabon mee te nemen?",
"That comes to twenty euros and fifty cents. Would you like the receipt?",
"Cela fait vingt euros et cinquante centimes. Souhaitez-vous le ticket de caisse ?",
"Son veinte euros con cincuenta céntimos. ¿Desea llevarse el recibo?"
]
],
"v": {
"0": [
[
"Das macht dann zwanzig Euro fünfzig. Brauchen Sie den Bon und sammeln Sie Punkte?",
"Dat is dan twintig euro vijftig. Wilt u de bon mee en spaart u zegels?",
"That'll be twenty-fifty. Would you like the receipt and do you collect stamps?",
"Ça fait vingt euros cinquante. Vous voulez le ticket et vous avez la carte de fidélité ?",
"Son veinte euros con cincuenta. ¿Quiere el ticket y junta puntos?"
]
]
}
},
{
"n": 1050,
"t": "Taalgids: Restaurant en terras",
"tt": {
"de": "Restaurant und Terrasse",
"nl": "Restaurant en terras",
"en": "Restaurant and terrace",
"fr": "Restaurant et terrasse",
"es": "Restaurante y terraza"
},
"taalgids": 88,
"r": [
[
"j",
"Guten Tag, haben Sie auf der Terrasse noch einen Tisch für zwei Personen frei?",
"Goedendag, heeft u nog een tafel voor twee personen vrij op het terras?",
"Good day, do you still have a table for two available on the terrace?",
"Bonjour, avez-vous encore une table libre pour deux personnes en terrasse ?",
"Buenos días, ¿disponen de una mesa libre para dos personas en la terraza?"
]
],
"v": {
"0": [
[
"Hallo, habt ihr draußen noch einen Tisch für zwei frei?",
"Hoi, hebben jullie nog een plekje vrij voor twee op het terras?",
"Hi, do you have a table for two free on the patio?",
"Bonjour, vous avez encore une table pour deux en terrasse ?",
"Hola, ¿tenéis mesa libre para dos en la terraza?"
]
]
}
},
{
"n": 1051,
"t": "Taalgids: Restaurant en terras",
"tt": {
"de": "Restaurant und Terrasse",
"nl": "Restaurant en terras",
"en": "Restaurant and terrace",
"fr": "Restaurant et terrasse",
"es": "Restaurante y terraza"
},
"taalgids": 89,
"r": [
[
"j",
"Könnten wir bitte bezahlen? Wir möchten gerne getrennt zahlen.",
"Zouden wij mogen afrekenen alstublieft? Wij willen graag gescheiden betalen.",
"Could we pay the bill, please? We would like to pay separately.",
"Pourrions-nous régler l'addition, s'il vous plaît ? Nous souhaitons payer séparément.",
"¿Nos podría traer la cuenta, por favor? Deseamos pagar por separado."
]
],
"v": {
"0": [
[
"Können wir bitte zahlen? Wir möchten gerne getrennt zahlen.",
"Mogen we afrekenen alstublieft? We willen graag apart betalen.",
"Could we get the check, please? We'd like to split it.",
"On peut avoir l'addition, s'il vous plaît ? On aimerait payer séparément.",
"¿Nos cobras, por favor? Queremos pagar por separado."
]
]
}
},
{
"n": 1052,
"t": "Taalgids: Restaurant en terras",
"tt": {
"de": "Restaurant und Terrasse",
"nl": "Restaurant en terras",
"en": "Restaurant and terrace",
"fr": "Restaurant et terrasse",
"es": "Restaurante y terraza"
},
"taalgids": 90,
"r": [
[
"j",
"Für mich bitte einen Kaffee und eine regionale Spezialität aus dieser Gegend.",
"Voor mij graag een kop koffie en een streekgerecht uit deze regio.",
"I would like a coffee and a regional specialty from this area, please.",
"Je prendrai un café et une spécialité régionale de ce coin, s'il vous plaît.",
"Para mí un café y una especialidad típica de esta región, por favor."
]
],
"v": {
"0": [
[
"Für mich bitte einen Kaffee und etwas Typisches aus der Region.",
"Voor mij graag een koffie en iets typisch uit deze streek.",
"I'll have a coffee and something typical from this region, please.",
"Je vais prendre un café et un truc typique de la région, s'il vous plaît.",
"Para mí un café y algo típico de esta zona, por favor."
]
]
}
},
{
"n": 1053,
"t": "Taalgids: Gemeente en bank",
"tt": {
"de": "Gemeinde und Bank",
"nl": "Gemeente en bank",
"en": "Town hall and bank",
"fr": "Mairie et banque",
"es": "Ayuntamiento y banco"
},
"taalgids": 91,
"r": [
[
"j",
"Guten Morgen, ich habe einen Termin für meine Anmeldung und Steuernummer.",
"Goedemorgen, ik heb een afspraak voor mijn inschrijving en belastingnummer.",
"Good morning, I have an appointment for my registration and tax number.",
"Bonjour, j'ai rendez-vous pour mon inscription et mon numéro fiscal.",
"Buenos días, tengo cita previa para mi empadronamiento y el número de identificación fiscal."
],
[
"a",
"Wir benötigen Ihren Reisepass und Ihren Mietvertrag für die Anmeldung.",
"Wij hebben uw paspoort en uw huurcontract nodig voor de registratie.",
"We require your passport and your rental contract for registration.",
"Nous avons besoin de votre passeport et de votre contrat de location pour l'inscription.",
"Necesitamos su pasaporte y su contrato de alquiler para realizar el registro."
]
],
"v": {
"0": [
[
"Guten Morgen, ich habe einen Termin für meine Anmeldung und Steuernummer.",
"Goedemorgen, ik heb een afspraak voor mijn inschrijving en belastingnummer.",
"Good morning, I have an appointment for my registration and tax number.",
"Bonjour, j'ai rendez-vous pour mon inscription et mon numéro fiscal.",
"Buenos días, tengo cita para el empadronamiento y el número fiscal."
]
],
"1": [
[
"Wir brauchen Ihren Reisepass und Ihren Mietvertrag.",
"We hebben uw paspoort en uw huurcontract nodig.",
"We need your passport and your rental contract.",
"Il nous faut votre passeport et votre bail.",
"Necesitamos su pasaporte y su contrato de alquiler."
]
]
}
},
{
"n": 1054,
"t": "Taalgids: Dokter en klachten",
"tt": {
"de": "Arzt und Beschwerden",
"nl": "Dokter en klachten",
"en": "Doctor and symptoms",
"fr": "Médecin et symptômes",
"es": "Médico y síntomas"
},
"taalgids": 93,
"r": [
[
"j",
"Ich habe seit gestern hohes Fieber, Bauchschmerzen und starken Schwindel.",
"Ik heb sinds gisteren hoge koorts, buikpijn en ben erg duizelig.",
"I have had a high fever, abdominal pain, and severe dizziness since yesterday.",
"J'ai une forte fièvre, des douleurs abdominales et de gros vertiges depuis hier.",
"Tengo fiebre alta, dolor abdominal y muchos mareos desde ayer."
],
[
"a",
"Ich stelle Ihnen ein Rezept für Antibiotika aus; trinken Sie viel Wasser und ruhen Sie sich gut aus.",
"Ik schrijf u een recept voor antibiotica voor; drink veel water en rust goed uit.",
"I will write you a prescription for antibiotics; drink plenty of water and rest well.",
"Je vais vous prescrire des antibiotiques ; buvez beaucoup d'eau et reposez-vous bien.",
"Le voy a recetar antibióticos; beba abundante agua y guarde reposo."
]
],
"v": {
"0": [
[
"Ich habe seit gestern hohes Fieber, Bauchschmerzen und mir ist sehr schwindelig.",
"Ik heb sinds gisteren hoge koorts, buikpijn en ben erg duizelig.",
"I've had a high fever, stomach ache, and felt really dizzy since yesterday.",
"J'ai de la fièvre, mal au ventre et beaucoup de vertiges depuis hier.",
"Desde ayer tengo fiebre alta, dolor de barriga y estoy muy mareado."
]
],
"1": [
[
"Ich schreibe Ihnen ein Rezept für Antibiotika auf; viel Wasser trinken und auskurieren.",
"Ik schrijf een recept voor antibiotica uit; veel water drinken en goed uitzieken.",
"I'll write you a prescription for antibiotics; drink plenty of water and rest up.",
"Je vous fais une ordonnance pour des antibiotiques ; buvez beaucoup d'eau et reposez-vous bien.",
"Le receto antibióticos; beba mucha agua y guarde reposo."
]
]
}
},
{
"n": 1055,
"t": "Taalgids: Dokter en klachten",
"tt": {
"de": "Arzt und Beschwerden",
"nl": "Dokter en klachten",
"en": "Doctor and symptoms",
"fr": "Médecin et symptômes",
"es": "Médico y síntomas"
},
"taalgids": 94,
"r": [
[
"j",
"Ich wurde von einem Insekt gestochen und die Stelle ist geschwollen und gerötet; haben Sie eine Salbe dagegen?",
"Ik ben gestoken door een insect en de plek is gezwollen en rood; heeft u hier zalf voor?",
"I was stung by an insect and the area is swollen and red; do you have ointment for this?",
"J'ai été piqué par un insecte et la zone est enflée et rouge ; avez-vous une pommade pour cela ?",
"Me ha picado un insecto y la zona está inflamada y enrojecida; ¿tiene alguna pomada para esto?"
]
],
"v": {
"0": [
[
"Mich hat ein Insekt gestochen und es ist ganz dick und rot, haben Sie eine Salbe dafür?",
"Ik ben gestoken door een insect en het is helemaal dik en rood, heeft u hier zalf voor?",
"I got stung by an insect and it's all swollen and red, do you have cream for this?",
"Je me suis fait piquer par un insecte et c'est tout gonflé et rouge, vous avez une crème pour ça ?",
"Me ha picado un insecto y está muy hinchado y rojo, ¿tiene alguna crema para esto?"
]
]
}
},
{
"n": 1056,
"t": "Taalgids: Dokter en klachten",
"tt": {
"de": "Arzt und Beschwerden",
"nl": "Dokter en klachten",
"en": "Doctor and symptoms",
"fr": "Médecin et symptômes",
"es": "Médico y síntomas"
},
"taalgids": 95,
"r": [
[
"j",
"Ich habe Zahnschmerzen und eine Füllung ist herausgefallen; kann ich heute noch behandelt werden?",
"Ik heb kiespijn en er is een vulling uitgevallen; kan ik vandaag nog terecht?",
"I have a toothache and a filling has fallen out; can I be seen today?",
"J'ai mal aux dents et un plombage est tombé ; puis-je être reçu aujourd'hui ?",
"Tengo dolor de muelas y se me ha caído un empaste; ¿podrían atenderme hoy mismo?"
]
],
"v": {
"0": [
[
"Ich habe Zahnschmerzen und eine Füllung ist rausgefallen, kann ich heute noch vorbeikommen?",
"Ik heb kiespijn en er is een vulling uitgevallen, kan ik vandaag nog langskomen?",
"I have a toothache and a filling fell out, can I come in today?",
"J'ai mal aux dents et j'ai un plombage qui est tombé, je peux passer aujourd'hui ?",
"Tengo dolor de muelas y se me ha caído un empaste, ¿puedo pasar hoy?"
]
]
}
},
{
"n": 1057,
"t": "Taalgids: Dokter en klachten",
"tt": {
"de": "Arzt und Beschwerden",
"nl": "Dokter en klachten",
"en": "Doctor and symptoms",
"fr": "Médecin et symptômes",
"es": "Médico y síntomas"
},
"taalgids": 97,
"r": [
[
"j",
"Ich besitze eine Europäische Krankenversicherungskarte und eine Reiseversicherung; hier sind meine Daten.",
"Ik ben in het bezit van een Europese zorgpas en een reisverzekering; hier zijn mijn gegevens.",
"I hold a European health insurance card and travel insurance; here are my details.",
"Je possède une carte européenne d'assurance maladie et une assurance voyage ; voici mes coordonnées.",
"Dispongo de la tarjeta sanitaria europea y de un seguro de viaje; aquí tiene mis datos."
]
],
"v": {
"0": [
[
"Ich habe eine europäische Krankenversicherungskarte und Reiseversicherung, hier sind meine Daten.",
"Ik heb een Europese zorgpas en een reisverzekering, hier zijn mijn gegevens.",
"I have a European health insurance card and travel insurance, here are my details.",
"J'ai la carte européenne d'assurance maladie et une assurance voyage, voici mes infos.",
"Tengo la tarjeta sanitaria europea y seguro de viaje, aquí tiene mis datos."
]
]
}
},
{
"n": 1058,
"t": "Taalgids: Inschrijving en taalcursus",
"tt": {
"de": "Anmeldung und Sprachkurs",
"nl": "Inschrijving en taalcursus",
"en": "Registration and language course",
"fr": "Inscription et cours de langue",
"es": "Inscripción y curso de idiomas"
},
"taalgids": 98,
"r": [
[
"j",
"Wie verläuft die Anmeldung für die Grundschule oder Kinderbetreuung hier?",
"Hoe verloopt de inschrijving voor de basisschool of kinderopvang hier?",
"How does the registration process for primary school or childcare work here?",
"Comment se déroule l'inscription à l'école primaire ou à la crèche ici ?",
"¿Cómo se realiza el proceso de matriculación para el colegio o la guardería aquí?"
],
[
"a",
"Sie müssen sich rechtzeitig bei der Gemeinde anmelden, da es oft eine Warteliste gibt.",
"U dient zich tijdig aan te melden bij de gemeente, aangezien er vaak een wachtlijst is.",
"You must register with the municipality in good time, as there is often a waiting list.",
"Vous devez vous inscrire à temps auprès de la mairie, car il y a souvent une liste d'attente.",
"Debe inscribirse con antelación en el ayuntamiento, ya que suele haber lista de espera."
]
],
"v": {
"0": [
[
"Wie läuft hier die Anmeldung für die Grundschule oder Kita?",
"Hoe werkt het inschrijven voor de basisschool of kinderopvang hier?",
"How does registering for elementary school or daycare work here?",
"Ça marche comment l'inscription pour l'école primaire ou la crèche ici ?",
"¿Cómo funciona la inscripción para el colegio o la guardería aquí?"
]
],
"1": [
[
"Man muss sich frühzeitig bei der Gemeinde anmelden, weil es oft eine Warteliste gibt.",
"Je moet je op tijd aanmelden bij de gemeente, want er is vaak een wachtlijst.",
"You need to sign up early with the municipality, because there's often a waitlist.",
"Il faut s'inscrire à l'avance à la mairie, parce qu'il y a souvent une liste d'attente.",
"Hay que apuntarse con tiempo en el ayuntamiento, porque suele haber lista de espera."
]
]
}
},
{
"n": 1059,
"t": "Taalgids: Inschrijving en taalcursus",
"tt": {
"de": "Anmeldung und Sprachkurs",
"nl": "Inschrijving en taalcursus",
"en": "Registration and language course",
"fr": "Inscription et cours de langue",
"es": "Inscripción y curso de idiomas"
},
"taalgids": 99,
"r": [
[
"j",
"Werden hier in der Nähe Abendkurse zum Erlernen der Sprache angeboten?",
"Worden er hier in de buurt avondlessen aangeboden om de taal te leren?",
"Are there evening classes offered in this area to learn the language?",
"Des cours du soir sont-ils proposés dans ce quartier pour apprendre la langue ?",
"¿Se imparten clases nocturnas por esta zona para aprender el idioma?"
],
[
"a",
"In der Stadtbibliothek findet jeden Mittwoch ein kostenloses Sprachcafé zum Üben statt.",
"In de bibliotheek vindt elke woensdag een gratis taalcafé plaats om te oefenen.",
"At the library, a free language cafe takes place every Wednesday to practice.",
"À la bibliothèque, un café linguistique gratuit a lieu chaque mercredi pour pratiquer.",
"En la biblioteca se celebra todos los miércoles un café de idiomas gratuito para practicar."
]
],
"v": {
"0": [
[
"Gibt es hier in der Nähe Abendkurse, um die Sprache zu lernen?",
"Zijn er hier in de buurt avondlessen om de taal te leren?",
"Are there evening classes around here to learn the language?",
"Y a des cours du soir dans le coin pour apprendre la langue ?",
"¿Hay clases por la tarde por aquí para aprender el idioma?"
]
],
"1": [
[
"In der Bibliothek gibt es jeden Mittwoch ein kostenloses Sprachcafé zum Üben.",
"In de bibliotheek is elke woensdag een gratis taalcafé om te oefenen.",
"At the library there's a free language cafe every Wednesday to practice.",
"À la bibliothèque, y a un café langues gratuit tous les mercredis pour pratiquer.",
"En la biblioteca hay un café de idiomas gratis todos los miércoles para practicar."
]
]
}
}
];
  T.forEach(function (s) { SITUATIES.push(s); });
})();
