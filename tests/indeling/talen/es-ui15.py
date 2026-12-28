#!/usr/bin/env python3
# Spaanse schermteksten voor ronde 13 (28-12-2026). Gebruik: es-ui15.py <map>
import json,sys,os
p=sys.argv[1]+"/js/i18n-es.js"; s=open(p,encoding="utf8").read()
if "ES_UI15" in s: sys.exit(0)
u=lambda x:json.dumps(x,ensure_ascii=False)
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","ronde13")); from teksten import HULP
E={HULP[0]:HULP[4],"Bedoelde de ander…?":"¿La otra persona quería decir…?","Nee, dit is gezegd:":"No, se ha dicho esto:","Opnieuw inspreken":"Grabar otra vez","Spraakmodel":"Modelo de voz",
"Snel, ongeveer 40 MB":"Rápido, unos 40 MB","Nauwkeuriger, ongeveer 80 MB. Langzamer en vraagt meer geheugen.":"Más preciso, unos 80 MB. Más lento y necesita más memoria."}
open(p,"w",encoding="utf8").write(s.rstrip("\n")+"\n// ES_UI15: ronde 13 (28-12-2026)\n"+"".join("ES_UI[%s] = %s;\n"%(u(k),u(v)) for k,v in E.items())); print("es-ui15:",len(E))
