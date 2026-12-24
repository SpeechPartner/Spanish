#!/usr/bin/env python3
# Spaanse schermteksten voor ronde 1 (24-12-2026). Gebruik: es-ui4.py <map>
import json,re,sys
p=sys.argv[1]+"/js/i18n-es.js"; s=open(p,encoding="utf8").read()
if "ES_UI4" in s: sys.exit(0)
E={"Nog oefenen":"Practicar más","nog niet gedaan":"todavía sin hacer","Meer hulp":"Más ayuda","Toon de zin":"Ver la frase","woorden":"palabras","Ik zei het goed":"Lo dije bien",
"Zei je het met andere woorden, of verstond de app je verkeerd? Dan mag je zelf zeggen dat het goed was.":"¿Lo dijiste con otras palabras o la app te entendió mal? Entonces puedes decir tú que estaba bien.",
"Deze zin komt snel terug bij Vandaag.":"Esta frase vuelve pronto en Hoy.","Lukt het nog?":"¿Todavía te sale?",
"Klaar voor vandaag. Zinnen uit Zeg het zelf komen hier vanzelf terug.":"Listo por hoy. Las frases de Dilo tú vuelven aquí solas.",
"Dit kun je nog oefenen. Doorgaan naar het gesprek mag ook.":"Esto lo puedes practicar más. También puedes pasar a la conversación.",
"Zeg het zelf: je ziet wat je wilt zeggen, spreekt of typt de zin en vergelijkt hem met het voorbeeld. Groen is goed, oranje bijna, rood nog niet. Hulp gaat in drie treden: een tip, het begin van de zin, en dan de hele zin. Verstond de app je verkeerd, tik dan op Ik zei het goed.":"Dilo tú: ves lo que quieres decir, dices o escribes la frase y la comparas con el ejemplo. Verde es correcto, naranja casi, rojo todavía no. La ayuda va en tres pasos: una pista, el principio de la frase y después la frase entera. Si la app te entendió mal, toca Lo dije bien.",
"Een stap bij Leren krijgt een vinkje als je hoogstens één fout maakt. Anders staat er ↻ Nog oefenen. Je mag altijd doorgaan en het later nog eens doen. Wat je al gedaan had, blijft staan.":"Un paso en Aprender recibe una marca si cometes un error como máximo. Si no, pone ↻ Practicar más. Siempre puedes seguir y repetirlo después. Lo que ya habías hecho se conserva.",
"Lukt het nog? (bij Vandaag): zinnen uit Zeg het zelf komen vanzelf terug na 1, 2, 4, 8 en 16 dagen, hoogstens acht per dag. Goed: een stap verder. Met hulp goed: nog eens met dezelfde tussentijd. Fout: morgen weer.":"¿Todavía te sale? (en Hoy): las frases de Dilo tú vuelven solas después de 1, 2, 4, 8 y 16 días, ocho al día como máximo. Bien: un paso más. Bien con ayuda: otra vez con el mismo intervalo. Mal: mañana de nuevo."}
for k,x in re.findall(r'"((?:[^"\\]|\\.)*de vijfde stap(?:[^"\\]|\\.)*)"\]? ?[:=] ?"((?:[^"\\]|\\.)*)"',s): E[json.loads('"'+k+'"').replace('de vijfde stap','de zesde stap')]=json.loads('"'+x+'"').replace('quinto paso','sexto paso')
u=lambda x:json.dumps(x,ensure_ascii=False)
# "Nog oefenen" bestond al als knoptekst; de losse stand krijgt alleen een vertaling als die er nog niet is
open(p,"w",encoding="utf8").write(s.rstrip("\n")+"\n// ES_UI4: ronde 1 (24-12-2026)\n"+"".join("if (ES_UI[%s] === undefined) ES_UI[%s] = %s;\n"%(u(k),u(k),u(v)) for k,v in E.items())); print("es-ui4: klaar")
