#!/usr/bin/env python3
# Spaanse schermteksten voor ronde 3 (24-12-2026). Gebruik: es-ui6.py <map>
import json,sys
p=sys.argv[1]+"/js/i18n-es.js"; s=open(p,encoding="utf8").read()
if "ES_UI6" in s: sys.exit(0)
E={"Onverwachte wending":"Giro inesperado","Echt lezen":"Leer de verdad","Je kent het gesprek, maar nu loopt het anders. Red je je ook dan?":"Conoces la conversación, pero ahora pasa algo distinto. ¿También te las arreglas?",
"Een bord, kaart of bericht zoals je het onderweg tegenkomt, met twee vragen.":"Un cartel, una carta o un mensaje como los que ves por ahí, con dos preguntas.","Komt vrij als je het oefengesprek haalt.":"Se abre cuando superas la conversación de práctica.",
"Vertaling":"Traducción","Zo begint het, dat ken je al:":"Así empieza, ya lo conoces:","En dan:":"Y entonces:","Wat zeg je?":"¿Qué dices?",
"Dat zeg je normaal in dit gesprek, maar nu is er iets anders aan de hand.":"Eso es lo que dices normalmente aquí, pero ahora pasa otra cosa.","Dat past niet bij wat de ander zegt.":"Eso no encaja con lo que dice la otra persona.",
"Klaar":"Listo","Het liep anders en je redde je toch.":"Pasó algo distinto y te las arreglaste.","Nog niet helemaal. Probeer het gerust nog eens.":"Todavía no del todo. Inténtalo otra vez.",
"Je begreep het allebei.":"Has entendido las dos.","Kijk met de vertaling erbij waar het antwoord staat.":"Mira con la traducción dónde está la respuesta.","Niet helemaal.":"No del todo.",
"Oefengesprek gehaald op niveau":"Conversación de práctica superada en el nivel","Een echte tekst begrepen":"Ha entendido un texto real","Gereageerd op een onverwachte wending":"Ha reaccionado a un giro inesperado",
"Mijn taaloverzicht":"Mi resumen de idioma","Naam":"Nombre","Taal":"Idioma","Datum":"Fecha","waarvan na een week nog steeds":"de ellos, una semana después",
"De doelen passen bij ERK-niveau A1 tot A2. Dat is een inschatting van de makers van de app.":"Los objetivos corresponden al nivel A1 a A2 del MCER. Es una estimación de los creadores de la app.",
"Eigen oefenresultaat, automatisch beoordeeld door de app. Geen officieel examen of diploma.":"Resultados de práctica propios, evaluados automáticamente por la app. No es un examen oficial ni un diploma.",
"Hier staat alleen wat je zelf zonder hulp zei of haalde. Jij bepaalt of je het deelt; de app stuurt niets op.":"Aquí solo aparece lo que dijiste sin ayuda o superaste. Tú decides si lo compartes; la app no envía nada.",
"Nog niets om te laten zien. Doe bij een onderwerp de stap Zeg het zelf.":"Todavía no hay nada que mostrar. Haz el paso Dilo tú en un tema.",
"Naam op het overzicht (mag leeg blijven)":"Nombre en el resumen (puede quedar vacío)","De pdf kent alleen Latijnse letters. Schrijf je naam zoals in je paspoort onderaan.":"El PDF solo admite letras latinas. Escribe tu nombre como en las líneas de abajo de tu pasaporte.","Bewaar of deel als pdf":"Guardar o compartir en PDF",
"De pdf maken lukte niet. Maak een schermafdruk of probeer het opnieuw.":"No se pudo crear el PDF. Haz una captura de pantalla o inténtalo de nuevo.",
"Onverwachte wending: heb je het oefengesprek van een onderwerp gehaald, dan kun je het nog eens doen terwijl er iets anders loopt: je kamer is niet klaar of je kaart wordt geweigerd. Je kiest eerst een antwoord en zegt daarna zelf iets.":"Giro inesperado: cuando superas la conversación de un tema, puedes repetirla mientras pasa algo distinto: tu habitación no está lista o rechazan tu tarjeta. Primero eliges una respuesta y después dices algo tú.",
"Echt lezen: bij elk onderwerp een bord, menukaart, bericht of etiket met twee vragen. Na de vragen zie je de vertaling.":"Leer de verdad: en cada tema hay un cartel, una carta, un mensaje o una etiqueta con dos preguntas. Después de las preguntas ves la traducción.",
"Mijn taaloverzicht (bij Leren): een pagina met wat je zelf zonder hulp zei en wat je haalde, met de datum. Je bewaart of deelt hem als pdf. De app maakt de pdf op je toestel en stuurt niets op.":"Mi resumen de idioma (en Aprender): una página con lo que dijiste sin ayuda y lo que superaste, con la fecha. La guardas o compartes en PDF. La app crea el PDF en tu dispositivo y no envía nada."}
u=lambda x:json.dumps(x,ensure_ascii=False)
open(p,"w",encoding="utf8").write(s.rstrip("\n")+"\n// ES_UI6: ronde 3 (24-12-2026)\n"+"".join("if (ES_UI[%s] === undefined) ES_UI[%s] = %s;\n"%(u(k),u(k),u(v)) for k,v in E.items())); print("es-ui6: klaar")
