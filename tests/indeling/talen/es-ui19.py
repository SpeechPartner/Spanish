#!/usr/bin/env python3
# Spaanse schermteksten voor ronde 19 (29-12-2026). Gebruik: es-ui19.py <map>
import json,sys,os
p=sys.argv[1]+"/js/i18n-es.js"; s=open(p,encoding="utf8").read()
if "ES_UI19" in s: sys.exit(0)
u=lambda x:json.dumps(x,ensure_ascii=False)
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","ronde19")); import teksten as t
R=t.ALLE
open(p,"w",encoding="utf8").write(s.rstrip("\n")+"\n// ES_UI19: ronde 19 (29-12-2026)\n"+"".join("ES_UI[%s] = %s;\n"%(u(x[0]),u(x[4])) for x in R))
