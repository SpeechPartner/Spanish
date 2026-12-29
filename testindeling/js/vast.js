// Ronde 19: Ik loop vast, per situatie. Zin: [es, nl, en, de, fr]; "a|b" = jij-vorm|u-vorm.
// {D} = de taal van de app, {E} = je eigen taal; in het Frans {LD} met lidwoord. "S0" t/m "S4" = de zinnen uit STUCK (content.js).
var VAST = [
  { id: "begrijp", i: "🐢", z: [
    ["Perdón, no he entendido.", "Sorry, dat heb ik niet begrepen.", "Sorry, I didn't understand.", "Entschuldigung, das habe ich nicht verstanden.", "Pardon, je n'ai pas compris."],
    ["¿Puedes repetirlo?|¿Puede repetirlo?", "Kun je dat herhalen?|Kunt u dat herhalen?", "Can you repeat that?", "Kannst du das wiederholen?|Können Sie das wiederholen?", "Tu peux répéter ?|Vous pouvez répéter ?"],
    ["¿Puedes hablar más despacio?|¿Puede hablar más despacio?", "Kun je langzamer praten?|Kunt u langzamer praten?", "Can you speak more slowly?", "Kannst du langsamer sprechen?|Können Sie langsamer sprechen?", "Tu peux parler plus lentement ?|Vous pouvez parler plus lentement ?"],
    ["¿Qué significa esa palabra?", "Wat betekent dat woord?", "What does that word mean?", "Was bedeutet das Wort?", "Que veut dire ce mot ?"],
    ["¿Puedes decirlo de otra manera?|¿Puede decirlo de otra manera?", "Kun je het anders zeggen?|Kunt u het anders zeggen?", "Can you say it another way?", "Kannst du es anders sagen?|Können Sie es anders sagen?", "Tu peux le dire autrement ?|Vous pouvez le dire autrement ?"],
    ["¿Me lo puedes escribir?|¿Me lo puede escribir?", "Kun je het voor me opschrijven?|Kunt u het voor me opschrijven?", "Can you write it down for me?", "Kannst du es mir aufschreiben?|Können Sie es mir aufschreiben?", "Tu peux me l'écrire ?|Vous pouvez me l'écrire ?"],
    ["¿Me lo puedes enseñar?|¿Me lo puede enseñar?", "Kun je het me laten zien?|Kunt u het me laten zien?", "Can you show me?", "Kannst du es mir zeigen?|Können Sie es mir zeigen?", "Tu peux me le montrer ?|Vous pouvez me le montrer ?"],
    ["He entendido el principio, pero no el final.", "Ik heb het begin begrepen, maar het einde niet.", "I understood the beginning, but not the end.", "Den Anfang habe ich verstanden, aber das Ende nicht.", "J'ai compris le début, mais pas la fin."]] },
  { id: "woord", i: "💭", z: ["S0", "S1", "S2", "S3", "S4",
    ["¿Me explicas esa palabra?|¿Me explica esa palabra?", "Kun je dat woord uitleggen?|Kunt u dat woord uitleggen?", "Can you explain that word?", "Kannst du mir das Wort erklären?|Können Sie mir das Wort erklären?", "Tu peux m'expliquer ce mot ?|Vous pouvez m'expliquer ce mot ?"],
    ["Lo busco un momento.", "Ik zoek het even op.", "Let me look it up.", "Ich schaue kurz nach.", "Je cherche le mot un instant."]] },
  { id: "tijd", i: "⏳", z: [
    ["Un momento, por favor.", "Een momentje, alsjeblieft.|Een momentje, alstublieft.", "One moment, please.", "Einen Moment, bitte.", "Un instant, s'il te plaît.|Un instant, s'il vous plaît."],
    ["Déjame pensar.|Déjeme pensar.", "Laat me even nadenken.", "Let me think for a moment.", "Lass mich kurz überlegen.|Lassen Sie mich kurz überlegen.", "Laisse-moi réfléchir.|Laissez-moi réfléchir."],
    ["Todavía estoy aprendiendo {D}.", "Ik leer nog {D}.", "I'm still learning {D}.", "Ich lerne noch {D}.", "J'apprends encore {LD}."],
    ["He perdido el hilo.", "Ik ben de draad kwijt.", "I've lost the thread.", "Ich habe den Faden verloren.", "J'ai perdu le fil."],
    ["Ahora mismo no lo sé.", "Dat weet ik nu even niet.", "I don't know right now.", "Das weiß ich gerade nicht.", "Je ne sais pas pour le moment."],
    ["¿Podemos empezar de nuevo?", "Kunnen we opnieuw beginnen?", "Can we start again?", "Können wir noch einmal von vorn anfangen?", "On peut recommencer ?"]] },
  { id: "fout", i: "🔁", z: [
    ["No quería decir eso.", "Dat bedoelde ik niet.", "That's not what I meant.", "Das habe ich nicht gemeint.", "Ce n'est pas ce que je voulais dire."],
    ["Perdón, lo he dicho mal.", "Sorry, ik zei het verkeerd.", "Sorry, I said that wrong.", "Entschuldigung, das habe ich falsch gesagt.", "Pardon, je l'ai mal dit."],
    ["Lo intento otra vez.", "Ik probeer het nog een keer.", "I'll try again.", "Ich versuche es noch einmal.", "Je réessaie."],
    ["¿Quieres decir que...?|¿Quiere decir que...?", "Bedoel je dat ...?|Bedoelt u dat ...?", "Do you mean that ...?", "Meinst du, dass ...?|Meinen Sie, dass ...?", "Tu veux dire que... ?|Vous voulez dire que... ?"],
    ["¿Lo he entendido bien?", "Heb ik het goed begrepen?", "Did I understand that correctly?", "Habe ich das richtig verstanden?", "J'ai bien compris ?"],
    ["¿Entiendes lo que quiero decir?|¿Entiende lo que quiero decir?", "Begrijp je wat ik bedoel?|Begrijpt u wat ik bedoel?", "Do you understand what I mean?", "Verstehst du, was ich meine?|Verstehen Sie, was ich meine?", "Tu comprends ce que je veux dire ?|Vous comprenez ce que je veux dire ?"]] },
  { id: "gevoel", i: "💛", z: [
    ["Ahora mismo es demasiado para mí.", "Het wordt me even te veel.", "It's too much for me right now.", "Das wird mir gerade zu viel.", "C'est trop pour moi en ce moment."],
    ["Necesito un momento para calmarme.", "Ik moet even tot rust komen.", "I need a moment to calm down.", "Ich brauche einen Moment, um mich zu beruhigen.", "J'ai besoin d'un moment pour me calmer."],
    ["Son los nervios.", "Het komt door de zenuwen.", "It's just nerves.", "Das sind die Nerven.", "C'est le stress."],
    ["Esto me emociona.", "Dit raakt me.", "This is emotional for me.", "Das berührt mich.", "Ça me touche."],
    ["Eso me molesta.", "Dat vind ik vervelend.", "That bothers me.", "Das stört mich.", "Ça me dérange."],
    ["Me cuesta hablar de esto.", "Ik vind het moeilijk om hierover te praten.", "I find it hard to talk about this.", "Es fällt mir schwer, darüber zu sprechen.", "J'ai du mal à en parler."],
    ["Prefiero no hablar de eso ahora.", "Daar praat ik nu liever niet over.", "I'd rather not talk about that now.", "Darüber möchte ich jetzt lieber nicht sprechen.", "Je préfère ne pas en parler maintenant."],
    ["¿Te puedes quedar un momento conmigo?|¿Se puede quedar un momento conmigo?", "Kun je even bij me blijven?|Kunt u even bij me blijven?", "Can you stay with me for a moment?", "Kannst du kurz bei mir bleiben?|Können Sie kurz bei mir bleiben?", "Tu peux rester un moment avec moi ?|Vous pouvez rester un moment avec moi ?"]] },
  { id: "stop", i: "👋", z: [
    ["¿Podemos hacer una pausa?", "Kunnen we even pauze nemen?", "Can we take a break?", "Können wir kurz eine Pause machen?", "On peut faire une pause ?"],
    ["¿Hay alguien que hable {E}?", "Is er iemand die {E} spreekt?", "Is there anyone who speaks {E}?", "Gibt es hier jemanden, der {E} spricht?", "Il y a quelqu'un qui parle {E} ?"],
    ["Voy a usar una aplicación para traducir.", "Ik gebruik even een app om te vertalen.", "I'm going to use an app to translate.", "Ich benutze kurz eine App zum Übersetzen.", "Je vais utiliser une appli pour traduire."],
    ["¿Seguimos hablando más tarde?", "Zullen we later verder praten?", "Shall we talk more later?", "Wollen wir später weiterreden?", "On en reparle plus tard ?"],
    ["Gracias por tu paciencia.|Gracias por su paciencia.", "Bedankt voor je geduld.|Bedankt voor uw geduld.", "Thank you for your patience.", "Danke für deine Geduld.|Danke für Ihre Geduld.", "Merci pour ta patience.|Merci pour votre patience."],
    ["Tengo que irme ahora.", "Ik moet nu gaan.", "I have to go now.", "Ich muss jetzt gehen.", "Je dois partir maintenant."]] }
];
var VASTLOPEN = (function () {
  var T5 = ["es", "nl", "en", "de", "fr"], N = {   // naam van taal (rij) in taal (kolom), volgorde T5
    es: ["español", "Spaans", "Spanish", "Spanisch", "espagnol"], nl: ["neerlandés", "Nederlands", "Dutch", "Niederländisch", "néerlandais"], en: ["inglés", "Engels", "English", "Englisch", "anglais"],
    de: ["alemán", "Duits", "German", "Deutsch", "allemand"], fr: ["francés", "Frans", "French", "Französisch", "français"] };
  // Eén zin in taal t; d = taal van de app, e = eigen taal, u = beleefde vorm
  function tekst(z, t, d, e, u) {
    var k = T5.indexOf(t), v = z[k].split("|"), nd = N[d][k];
    return (u && v[1] ? v[1] : v[0]).replace("{D}", nd).replace("{E}", N[e][k]).replace("{LD}", /^[ae]/.test(nd) ? "l'" + nd : "le " + nd);
  }
  function zinnen(g, d, e, u, L) {
    return g.z.map(function (z) { if (typeof z === "string") { var s = STUCK[+z.slice(1)]; return [s.es, L(s.m)]; } return [tekst(z, d, d, e, u), tekst(z, e, d, e, u)]; });
  }
  function heeftU(g, d) { return g.z.some(function (z) { return typeof z !== "string" && z[T5.indexOf(d)].indexOf("|") > 0; }); }
  return { zinnen: zinnen, heeftU: heeftU, tekst: tekst };
})();
