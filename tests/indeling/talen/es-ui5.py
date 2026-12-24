#!/usr/bin/env python3
# Spaanse schermteksten voor ronde 2 (24-12-2026). Gebruik: es-ui5.py <map>
import json,sys
p=sys.argv[1]+"/js/i18n-es.js"; s=open(p,encoding="utf8").read()
if "ES_UI5" in s: sys.exit(0)
E={"Dit kan ik nu":"Lo que ya sé hacer","tijd om op te frissen":"toca repasar","nog niet geoefend":"todavía sin practicar","geoefend":"practicado","zelf gezegd zonder hulp":"dicho sin ayuda","na een week nog steeds gelukt":"sigue saliendo una semana después","doelen gelukt":"objetivos logrados",
"Wat zou jij zeggen?":"¿Qué dirías tú?","Probeer het gewoon. Het hoeft niet goed te zijn: na de les doe je het nog eens en zie je het verschil.":"Inténtalo sin más. No tiene que estar bien: después de la lección lo haces otra vez y ves la diferencia.",
"Weet ik nog niet":"Todavía no lo sé","Bewaar":"Guardar","Dezelfde situatie als aan het begin. Wat zeg je nu?":"La misma situación que al principio. ¿Qué dices ahora?","Bekijk":"Ver","Eerst":"Antes","Nu":"Ahora","wist je het nog niet":"todavía no lo sabías","Zo kan het ook":"Una forma de decirlo",
"Dit gaat vaker mis":"Esto falla a menudo","Twee minuten oefenen":"Practicar dos minutos","Later":"Más tarde","Nog niet genoeg goed. Lees de uitleg nog eens of probeer het opnieuw.":"Todavía no hay suficientes correctas. Lee otra vez la explicación o inténtalo de nuevo.",
"Wat zou jij zeggen?: voordat je aan een onderwerp begint, probeer je één situatie zelf. Goed of fout maakt niet uit. Na de les doe je dezelfde situatie nog eens en zie je beide antwoorden onder elkaar.":"¿Qué dirías tú?: antes de empezar un tema, pruebas una situación. No importa si está bien o mal. Después de la lección repites la misma situación y ves las dos respuestas juntas.",
"Dit kan ik nu: per onderwerp drie doelen. 🌱 is geoefend, 🌿 is zelf gezegd zonder hulp, 🌳 lukte na een week nog steeds. Lukt het later niet meer, dan staat er: tijd om op te frissen.":"Lo que ya sé hacer: tres objetivos por tema. 🌱 es practicado, 🌿 es dicho sin ayuda, 🌳 seguía saliendo una semana después. Si más tarde ya no sale, pone: toca repasar.",
"Dit gaat vaker mis (bij Vandaag): maak je drie keer een fout met dezelfde taalregel, dan stelt de app voor om die regel twee minuten te oefenen. Met Later verdwijnt de kaart tot je de fout weer maakt.":"Esto falla a menudo (en Hoy): si cometes tres errores con la misma regla, la app propone practicarla dos minutos. Con Más tarde la tarjeta desaparece hasta que vuelvas a cometer el error."}
u=lambda x:json.dumps(x,ensure_ascii=False)
open(p,"w",encoding="utf8").write(s.rstrip("\n")+"\n// ES_UI5: ronde 2 (24-12-2026)\n"+"".join("if (ES_UI[%s] === undefined) ES_UI[%s] = %s;\n"%(u(k),u(k),u(v)) for k,v in E.items())); print("es-ui5: klaar")
