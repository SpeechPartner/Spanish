#!/usr/bin/env python3
# Spaanse schermteksten voor ronde 6 (25-12-2026). Gebruik: es-ui9.py <map>
import json,sys,os
p=sys.argv[1]+"/js/i18n-es.js"; s=open(p,encoding="utf8").read()
if "ES_UI9" in s: sys.exit(0)
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","ronde6"); E=json.load(open(R+"/tekst.json",encoding="utf8"))["es"]
u=lambda x:json.dumps(x,ensure_ascii=False)
open(p,"w",encoding="utf8").write(s.rstrip("\n")+"\n// ES_UI9: ronde 6 (25-12-2026)\n"+"".join("if (ES_UI[%s] === undefined) ES_UI[%s] = %s;\n"%(u(k),u(k),u(v)) for k,v in E.items())); print("es-ui9:",len(E))
