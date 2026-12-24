#!/usr/bin/env python3
# Spaanse schermteksten voor Zeg het zelf, lastige punten, eigen fouten en Let op (24-12-2026). Gebruik: es-ui3.py <map>
import json,re,sys
p=sys.argv[1]+"/js/i18n-es.js"; s=open(p,encoding="utf8").read()
if "ES_UI3" in s: sys.exit(0)
E={"Zeg het zelf":"Dilo tú","Je ziet wat je wilt zeggen. Zeg of typ de zin en vergelijk met het voorbeeld.":"Ves lo que quieres decir. Di o escribe la frase y compárala con el ejemplo.",
"Lastige punten":"Puntos difíciles","De regels waar de meeste mensen in deze taal over struikelen.":"Las reglas en las que casi todos tropiezan en este idioma.","punten":"puntos",
"geen extra klank":"ningún sonido extra","je hoort een":"se oye una","Wat hoort op de open plek?":"¿Qué va en el hueco?",
"Zes goed is klaar. Lees de uitleg nog eens of probeer het opnieuw.":"Con seis correctas terminas. Lee otra vez la explicación o inténtalo de nuevo.",
"Welke klank hoor je tussen de woorden?":"¿Qué sonido oyes entre las palabras?","Jouw fouten":"Tus errores",
"Klaar voor vandaag. Fouten die je maakt, komen hier de volgende dag terug met een andere zin.":"Listo por hoy. Los errores que cometes vuelven aquí al día siguiente con otra frase.",
"Let op":"Ojo","betekent":"significa","niet":"no","Zeg":"Di","Zeg of typ dit zelf:":"Di o escribe esto tú:","Zeg het":"Dilo","Of typ je zin":"O escribe tu frase","Vergelijk":"Comparar",
"Bijna. Kijk naar de gekleurde woorden.":"Casi. Mira las palabras en color.","Nog niet. Vergelijk met het voorbeeld en zeg het nog eens.":"Todavía no. Compara con el ejemplo y dilo otra vez.",
"Zei je het met andere woorden? Dat kan ook goed zijn; de app vergelijkt alleen met dit voorbeeld.":"¿Lo dijiste con otras palabras? También puede estar bien; la app solo compara con este ejemplo.",
"Probeer opnieuw":"Inténtalo otra vez","Volgende zin":"Frase siguiente",
"Zeg het zelf: je ziet wat je wilt zeggen, spreekt of typt de zin en vergelijkt hem met het voorbeeld. Groen is goed, oranje bijna, rood nog niet. Met Hulp zie je het begin van de zin.":"Dilo tú: ves lo que quieres decir, dices o escribes la frase y la comparas con el ejemplo. Verde es correcto, naranja casi, rojo todavía no. Con Ayuda ves el principio de la frase.",
"Lastige punten: per taalregel een korte uitleg en acht zinnen met een open plek. Met zes goed is het punt klaar. Bij elk onderwerp staat ook een kaart Let op met woorden die in jouw taal iets anders lijken te betekenen.":"Puntos difíciles: para cada regla, una explicación corta y ocho frases con un hueco. Con seis correctas terminas el punto. Cada tema tiene también una tarjeta Ojo con palabras que parecen significar otra cosa en tu idioma.",
"Jouw fouten: een fout uit een gesprek of opdracht komt bij Vandaag terug na 1, 2, 4, 8 en 16 dagen, zo mogelijk met een andere zin over dezelfde regel. Vijf keer goed, dan is hij weg.":"Tus errores: un error de una conversación o un ejercicio vuelve en Hoy después de 1, 2, 4, 8 y 16 días, si es posible con otra frase sobre la misma regla. Con cinco aciertos desaparece."}
R=re.findall(r'ES_UI\["((?:[^"\\]|\\.)*)"\] = "((?:[^"\\]|\\.)*)";',s); D={}
for k,x in R:
    n=k.replace("in vijf korte stappen","in zes korte stappen").replace("in vijf stappen","in zes stappen").replace("de vijf stappen","de zes stappen").replace("Woordvolgorde en het Oefengesprek","Woordvolgorde, Zeg het zelf en het Oefengesprek")
    if n!=k: D[n]=x.replace("cinco pasos","seis pasos").replace("Orden de las palabras y la","Orden de las palabras, Dilo tú y la")
assert len(D)>=4,len(D)
u=lambda x:json.dumps(x,ensure_ascii=False)
open(p,"w",encoding="utf8").write(s.rstrip("\n")+"\n// ES_UI3: zeg het zelf, lastige punten, eigen fouten, let op (24-12-2026)\n"+"".join('ES_UI["%s"] = "%s";\n'%(k,v) for k,v in D.items())+"".join("if (ES_UI[%s] === undefined) ES_UI[%s] = %s;\n"%(u(k),u(k),u(v)) for k,v in E.items()))
print("es-ui3: klaar",len(D),len(E))
