#!/usr/bin/env python3
# Spaanse schermteksten voor niveaus, leerlijn, instellingenmenu, startblok en regels (23-12-2026). Gebruik: es-ui2.py <map>
import json,re,sys
p=sys.argv[1]+"/js/i18n-es.js"; s=open(p,encoding="utf8").read()
if "ES_UI2" in s: sys.exit(0)
m=re.search(r'var TAAL = "(\w\w)"',open(sys.argv[1]+"/js/oefenen.js",encoding="utf8").read()); L=m.group(1)
VB={"de":"Zwei, bitte.","fr":"Deux, s'il vous plaît.","en":"Two, please.","nl":"Twee, alstublieft."}[L]
E={
"Ik heb het nog nooit gesproken":"Nunca lo he hablado","Nog nooit gesproken":"Nunca hablado","Je begint met de kortste zinnen, woord voor woord uitgelegd.":"Empiezas con las frases más cortas, explicadas palabra por palabra.",
"Beginner":"Principiante","Ik ken wat woorden en zinnen. Je begint met korte gesprekken.":"Conozco algunas palabras y frases. Empiezas con conversaciones cortas.",
"Halfgevorderd":"Intermedio","Ik red me met eenvoudige zinnen. Je begint met langere gesprekken; de vertaling zie je na een tik.":"Me defiendo con frases sencillas. Empiezas con conversaciones más largas; toca para ver la traducción.",
"Gevorderd":"Avanzado","Ik voer al gewone gesprekken. Je luistert eerst en leest daarna; de fouten zijn beter verstopt.":"Ya mantengo conversaciones normales. Primero escuchas y luego lees; los errores están mejor escondidos.",
"Hoeveel Spaans spreek je al?":"¿Cuánto hablas ya?","Hoe goed spreek je deze taal al?":"¿Qué tal hablas ya este idioma?",
"Dit bepaalt alleen waar je begint. Alles blijft beschikbaar en je voortgang blijft staan.":"Esto solo decide dónde empiezas. Todo sigue disponible y tu progreso se conserva.",
"Sla over":"Saltar","Sluiten":"Cerrar","Je niveau is nog niet gekozen":"Aún no has elegido tu nivel","Jouw niveau":"Tu nivel","Kies":"Elegir","Wijzig":"Cambiar","Mijn niveau":"Mi nivel","Nog niet gekozen":"Sin elegir",
"Begin hier":"Empieza aquí","Weet ik niet":"No lo sé","Je kunt dit later wijzigen bij Leren of Instellingen.":"Puedes cambiarlo más tarde en Aprender o Ajustes.",
"Kies bovenaan je niveau, van nog nooit gesproken tot gevorderd. Dat bepaalt waar je begint; alles blijft beschikbaar. Wijzigen kan altijd, ook bij Instellingen.":"Elige tu nivel arriba, de nunca hablado a avanzado. Decide dónde empiezas; todo sigue disponible. Puedes cambiarlo siempre, también en Ajustes.",
"Mijn niveau: kies bij Leren of Instellingen hoe goed je de taal al spreekt. Wie de taal nog nooit sprak, begint met Eerst de basis; halfgevorderd begint met langere gesprekken; gevorderd luistert eerst en ziet de tekst na een tik. Haal je een gesprek niet, dan ga je vanzelf een niveau terug.":"Mi nivel: elige en Aprender o Ajustes qué tal hablas ya el idioma. Quien nunca lo ha hablado empieza con Primero lo básico; intermedio empieza con conversaciones más largas; avanzado escucha primero y ve el texto al tocar. Si no superas una conversación, bajas un nivel automáticamente.",
"Het leerpad gaat in rondes: eerst alle onderwerpen op niveau 1, daarna op niveau 2, 3 en soms 4. Elke stap gebruikt zinnen van dat niveau. Met de knoppen 1, 2, 3 boven de stappen kies je zelf een ander niveau.":"La ruta va por rondas: primero todos los temas en el nivel 1, luego en el 2, el 3 y a veces el 4. Cada paso usa frases de ese nivel. Con los botones 1, 2, 3 encima de los pasos eliges otro nivel.",
"Zo gaat het gesprek verder":"Así continúa la conversación","Luister eerst":"Escucha primero","Toon tekst":"Mostrar texto",
"Kort mag hier. Langer kan ook:":"Aquí vale algo corto. Más largo:","Kort, maar goed":"Corto, pero bien","Goed! Kort mag hier.":"¡Bien! Aquí vale algo corto.",
"Op deze vraag is een kort antwoord heel gewoon. Met het langere antwoord oefen je meer.":"Para esta pregunta, una respuesta corta es muy normal. Con la larga practicas más.",
"Een goed antwoord past bij de vraag en vertelt liefst iets meer. Op een duidelijke vraag (hoeveel personen, contant of met de kaart) mag het kort: "+VB+" Een antwoord is te kort als de ander nog niet weet wat je bedoelt of het gesprek stilvalt. Een antwoord dat niet past, begrijpt de ander niet.":"Una buena respuesta encaja con la pregunta y, mejor, cuenta algo más. A una pregunta clara (cuántas personas, efectivo o tarjeta) puede ser corta: "+VB+" Es demasiado corta si la otra persona aún no sabe qué quieres decir o la conversación se para. Una respuesta que no encaja no se entiende.",
"Taal en weergave":"Idioma y pantalla","Leren en gesprekken":"Aprendizaje y conversaciones","Geluid en stem":"Sonido y voz","Toegankelijkheid":"Accesibilidad","Offline en downloads":"Sin conexión y descargas","Gegevens en privacy":"Datos y privacidad",
"Foutmeldingen":"Avisos de errores","Mijn gegevens":"Mis datos","Opnieuw beginnen":"Empezar de nuevo","aan":"activado","uit":"desactivado","Niveau, gesprekspartner, geslacht":"Nivel, interlocutor, género","Snelheid":"Velocidad","natuurlijke stem":"voz natural","Gebaren":"Gestos","papegaai":"loro",
"Alles downloaden, automatische vertaling":"Descargar todo, traducción automática","exporteren, wissen":"exportar, borrar",
"Instellingen (⚙) is een menu met zes groepen: Taal en weergave, Leren en gesprekken, Geluid en stem, Toegankelijkheid (gebaren en papegaai), Offline en downloads, en Gegevens en privacy. Onder elke groep zie je wat er nu gekozen is.":"Ajustes (⚙) es un menú con seis grupos: Idioma y pantalla, Aprendizaje y conversaciones, Sonido y voz, Accesibilidad (gestos y loro), Sin conexión y descargas, y Datos y privacidad. Debajo de cada grupo ves lo que está elegido.",
"Getallen, dagen en tijd":"Números, días y hora","Vijf korte lessen die je in bijna elk gesprek nodig hebt.":"Cinco lecciones cortas que necesitas en casi todas las conversaciones.","lessen":"lecciones",
"Tik op een vakje om het te horen en zeg het hardop na.":"Toca una casilla para oírla y repítela en voz alta.","In een zin":"En una frase","Oefenen":"Practicar","goed":"correctas","Deze les is klaar.":"Esta lección está terminada.",
"Nog niet genoeg: zes goed is klaar. Bekijk de les nog eens of probeer het opnieuw.":"Aún no es suficiente: con seis correctas terminas. Mira otra vez la lección o inténtalo de nuevo.","Bekijk de les":"Ver la lección","Vraag":"Pregunta","Luister. Wat hoor je?":"Escucha. ¿Qué oyes?","Luister":"Escuchar",
"Wat komt hierna?":"¿Qué viene después?","Hoe zeg je dit?":"¿Cómo se dice esto?","Volgende":"Siguiente","Daarna":"Después",
"Bij Getallen, dagen en tijd leer je in vijf korte lessen tellen, prijzen verstaan, de dagen, de klok en de maanden. Een les is klaar met zes van de acht vragen goed; de vragen zijn elke keer anders.":"En Números, días y hora aprendes en cinco lecciones cortas a contar, entender precios, los días, la hora y los meses. Una lección está terminada con seis de ocho preguntas correctas; las preguntas cambian cada vez.",
"Getallen, dagen en tijd: vijf korte lessen bovenaan bij Leren. Tik op een vakje om een getal, prijs, dag of kloktijd te horen, lees de tip en doe de acht vragen. Met zes goed is de les klaar.":"Números, días y hora: cinco lecciones cortas arriba en Aprender. Toca una casilla para oír un número, un precio, un día o una hora, lee el consejo y haz las ocho preguntas. Con seis correctas terminas la lección.",
}
# teksten die iets veranderd zijn: de oude Spaanse vertaling meenemen
D={}
ES=dict(json.loads("["+a+","+b+"]") for a,b in re.findall(r'(?m)^(?:ES_UI\[)?("(?:[^"\\]|\\.)*")\]?\s*[:=]\s*("(?:[^"\\]|\\.)*")\s*[,;]?\s*$',s))
W=[("Verdieping (persoonlijker)","Verdieping (persoonlijker, de ander praat zin voor zin)","(más personal)","(más personal, la otra persona habla frase por frase)"),("en Vloeiend (diep","en Vlot (diep",None,None),("tot Vloeiend.","tot Vlot.",None,None),("🆘 Ik loop vast","🤔 Ik loop vast","🆘","🤔"),
 ("Geef je een te kort antwoord, dan","Op een duidelijke vraag mag het kort: "+VB+" Geef je een te kort antwoord, dan",None,"VOOR"),
 ("Na elke stap kies je zelf: verder, of nog eens met een ander voorbeeld.","Na elke stap kies je zelf: verder, of nog eens met een ander voorbeeld. Zijn alle onderwerpen op niveau 1 klaar, dan gaat Ga verder door met niveau 2, en zo omhoog.",None,"ACHTER"),
 ("je zet ze aan bij Instellingen.","je zet ze aan bij Instellingen > Toegankelijkheid.","Ajustes","Ajustes > Accesibilidad"),
 ("Bij Instellingen tik je op Bekijk je meldingen","Bij Instellingen > Gegevens en privacy tik je op Bekijk je meldingen","Ajustes","Ajustes > Datos y privacidad")]
for k,e in ES.items():
    n,x=k,e
    for a,b,c,d in W:
        if a not in n or (b in n): continue
        n=n.replace(a,b)
        if d=="VOOR":
            q=re.search(r'(?<=\. )Si (?:tu respuesta es|das una respuesta|respondes)',x); x=(x[:q.start()]+"A una pregunta clara puedes contestar corto: "+VB+" "+x[q.start():]) if q else x
        elif d=="ACHTER": x=x.rstrip()+" Cuando todos los temas del nivel 1 están terminados, Continuar pasa al nivel 2, y así sucesivamente."
        elif c is None: x=re.sub(r'\bFluido\b',"Con soltura",x)
        else: x=x.replace(c,d,1)
    if n!=k: D[n]=x
D.update(E)
open(p,"w",encoding="utf8").write(s.rstrip("\n")+"\n// ES_UI2: niveaus, leerlijn, instellingen, startblok (23-12-2026)\n"+"".join("if (ES_UI[%s] === undefined) ES_UI[%s] = %s;\n"%(json.dumps(k,ensure_ascii=False),json.dumps(k,ensure_ascii=False),json.dumps(v,ensure_ascii=False)) for k,v in D.items()))
print("es-ui2: klaar (%d, waarvan %d aangepast)"%(len(D),len(D)-len(E)))
