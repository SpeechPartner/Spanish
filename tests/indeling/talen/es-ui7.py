#!/usr/bin/env python3
# Spaanse schermteksten voor ronde 4 (24-12-2026). Gebruik: es-ui7.py <map>
import json,sys,os
p=sys.argv[1]+"/js/i18n-es.js"; s=open(p,encoding="utf8").read()
if "ES_UI7" in s: sys.exit(0)
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","ronde4"); E=json.load(open(R+"/es.json",encoding="utf8"))
for r in json.load(open(R+"/hulp.json",encoding="utf8")): E[r[0]]=r[4]
E.update({"Ik kom er niet uit":"No me sale","Goed! Zo kan het ook.":"¡Bien! Así también se puede decir.","Jouw eigen zin past hier ook:":"Tu propia frase también encaja aquí:"})
u=lambda x:json.dumps(x,ensure_ascii=False)
open(p,"w",encoding="utf8").write(s.rstrip("\n")+"\n// ES_UI7: ronde 4 (24-12-2026)\n"+"".join("if (ES_UI[%s] === undefined) ES_UI[%s] = %s;\n"%(u(k),u(k),u(v)) for k,v in E.items())); print("es-ui7:",len(E))
