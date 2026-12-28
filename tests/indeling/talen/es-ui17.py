#!/usr/bin/env python3
# Spaanse schermteksten voor ronde 15 (28-12-2026). Gebruik: es-ui17.py <map>
import json,sys,os
p=sys.argv[1]+"/js/i18n-es.js"; s=open(p,encoding="utf8").read()
if "ES_UI17" in s: sys.exit(0)
u=lambda x:json.dumps(x,ensure_ascii=False)
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","ronde15")); import teksten as t
E={getattr(t,k)[0]:getattr(t,k)[4] for k in("KORT","WAT","MIC","TYP","IKZ","TIK","LEES","OND","OEF","KOPJE","TEGEL")}
E.update({"Voorlezen":"Leer en voz alta","Omdraaien":"Girar","Vertaling van de ander voorlezen":"Leer en voz alta la traducción de la otra persona","Omdraaien voor de ander":"Girar para la otra persona","Verkeerd verstaan? Tik op de zin om hem te verbeteren of te verwijderen.":"¿Se ha entendido mal? Toca la frase para corregirla o eliminarla.","Onderwerp kiezen":"Elegir un tema","Verbeter de zin":"Corregir la frase","Verbeteren":"Corregir","Opnieuw inspreken":"Grabar otra vez","Verwijderen":"Eliminar",
"Spraakmodel: wat de app verstaat in Gesprek":"Modelo de voz: lo que entiende la aplicación en Conversación","Staat dit model nog niet op je telefoon, dan downloadt de app het bij de volgende opname. Gebruik bij voorkeur wifi.":"Si este modelo aún no está en tu teléfono, la aplicación lo descarga en la próxima grabación. Usa wifi si puedes."})
open(p,"w",encoding="utf8").write(s.rstrip("\n")+"\n// ES_UI17: ronde 15 (28-12-2026)\n"+"".join("ES_UI[%s] = %s;\n"%(u(k),u(v)) for k,v in E.items())); print("es-ui17:",len(E))
