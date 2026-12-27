#!/usr/bin/env python3
# Spaanse schermteksten voor ronde 12 (27-12-2026). Gebruik: es-ui14.py <map>
import json,sys,os
p=sys.argv[1]+"/js/i18n-es.js"; s=open(p,encoding="utf8").read()
if "ES_UI14" in s: sys.exit(0)
u=lambda x:json.dumps(x,ensure_ascii=False)
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","ronde12")); from teksten import LABEL,HULP
E={LABEL[0]:LABEL[4],HULP[0]:HULP[4],
"Het spraakmodel is niet op je telefoon bewaard. Waarschijnlijk is de opslag vol. Maak ruimte vrij, anders downloadt de app het elke keer opnieuw.":"El modelo de voz no se ha guardado en tu teléfono. Probablemente el almacenamiento está lleno. Libera espacio; si no, la aplicación lo descarga cada vez.",
"Je iPhone heeft de app opnieuw gestart":"Tu iPhone ha reiniciado la aplicación",
"Waarschijnlijk was het werkgeheugen vol. Je gesprek staat er nog, maar je laatste opname niet.":"Probablemente la memoria estaba llena. Tu conversación sigue aquí, pero tu última grabación no.",
"Waarschijnlijk was het werkgeheugen vol. Je laatste opname is niet bewaard.":"Probablemente la memoria estaba llena. Tu última grabación no se ha guardado.",
"Sluit andere apps en probeer het nog eens. Gebeurt het weer, kopieer dan het foutrapport en stuur het op.":"Cierra otras aplicaciones e inténtalo otra vez. Si vuelve a pasar, copia el informe de error y envíalo.",
"De app gebruikt vanaf nu minder geheugen. Probeer het nog eens. Je kunt dit wijzigen bij Instellingen > Geluid en stem.":"A partir de ahora la aplicación usa menos memoria. Inténtalo otra vez. Puedes cambiarlo en Ajustes > Sonido y voz.",
"Kies het kleine spraakmodel (40 MB)":"Elegir el modelo de voz pequeño (40 MB)",
"Sluit de app en open hem opnieuw. Dan geldt het helemaal.":"Cierra la aplicación y ábrela de nuevo. Entonces se aplica del todo."}
open(p,"w",encoding="utf8").write(s.rstrip("\n")+"\n// ES_UI14: ronde 12 (27-12-2026)\n"+"".join("ES_UI[%s] = %s;\n"%(u(k),u(v)) for k,v in E.items())); print("es-ui14:",len(E))
