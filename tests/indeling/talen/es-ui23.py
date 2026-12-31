#!/usr/bin/env python3
# Spaanse schermteksten voor ronde 23 (31-12-2026). Gebruik: es-ui23.py <map>
import json,sys,os
p=sys.argv[1]+"/js/i18n-es.js"; s=open(p,encoding="utf8").read()
if "ES_UI23" in s: sys.exit(0)
u=lambda x:json.dumps(x,ensure_ascii=False)
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","ronde23")); import teksten as t
open(p,"w",encoding="utf8").write(s.rstrip("\n")+"\n// ES_UI23: ronde 23 (31-12-2026)\n"+"".join("ES_UI[%s] = %s;\n"%(u(x[0]),u(x[4])) for x in t.ALLE)+r'''Object.keys(ES_UI).forEach(function (k) {
  var n = k, e = ES_UI[k]; if (typeof e !== "string") return;
  if (/^(Voortgang|Prestaties|Mijn taaloverzicht|Hoor je vooruitgang) \(bij Leren\)/.test(k)) {
    n = k.replace("(bij Leren)", "(bij Leren > Mijn voortgang)").replace(/^Voortgang/, "Oefengesprekken");
    e = e.replace("(en Aprender)", "(en Aprender > Mi progreso)").replace(/^Progreso/, "Conversaciones de práctica");
  }
  n = n.replace("Leren > Voortgang", "Leren > Mijn voortgang"); e = e.replace("Aprender > Progreso", "Aprender > Mi progreso");
  if (n !== k) ES_UI[n] = e;
});
''')
