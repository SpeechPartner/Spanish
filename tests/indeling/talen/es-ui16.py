#!/usr/bin/env python3
# Spaanse schermteksten voor ronde 14 (28-12-2026). Gebruik: es-ui16.py <map>
import json,sys,os
p=sys.argv[1]+"/js/i18n-es.js"; s=open(p,encoding="utf8").read()
if "ES_UI16" in s: sys.exit(0)
u=lambda x:json.dumps(x,ensure_ascii=False)
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","ronde14")); from teksten import HULP
open(p,"w",encoding="utf8").write(s.rstrip("\n")+"\n// ES_UI16: ronde 14 (28-12-2026)\nES_UI[%s] = %s;\n"%(u(HULP[0]),u(HULP[4]))); print("es-ui16: 1")
