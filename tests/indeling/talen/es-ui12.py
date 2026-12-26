#!/usr/bin/env python3
# Spaanse schermteksten voor ronde 10 (26-12-2026). Gebruik: es-ui12.py <map>
import json,sys,os
p=sys.argv[1]+"/js/i18n-es.js"; s=open(p,encoding="utf8").read()
if "ES_UI12" in s: sys.exit(0)
X=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","ronde10","tekst.json"),encoding="utf8")); u=lambda x:json.dumps(x,ensure_ascii=False)
E={X["h1"][0]:X["h1"][4],X["h2"][0]:X["h2"][4],"Jouw werkwoorden":"Tus verbos","Meest gebruikt":"Más usados"}
open(p,"w",encoding="utf8").write(s.rstrip("\n")+"\n// ES_UI12: ronde 10 (26-12-2026)\n"+"".join("ES_UI[%s] = %s;\n"%(u(k),u(v)) for k,v in E.items())); print("es-ui12:",len(E))
