#!/usr/bin/env python3
import json,os,re
H=os.path.dirname(os.path.abspath(__file__)); ES={}; S=r'"((?:[^"\\]|\\.)*)"'
def om(b): ES[json.loads('"'+b[1]+'"')]=json.loads('"'+b[5]+'"'); return 'm("%s", "%s", "%s", "%s")'%b.groups()[:4]
t,n=re.subn(r"M5\("+", ".join([S]*5)+r"\)",om,open(H+"/app-ronde5.bron.js",encoding="utf8").read()); assert "M5(" not in t
open(H+"/app-ronde5.js","w",encoding="utf8").write(t)
HULP=["Streng op kleine fouten: typ je bij Zeg het zelf een zin, dan moet elk woord kloppen. Is er iets anders dan in de goede zinnen, dan staat er Bijna goed en komt de zin terug. Bij inspreken vraagt de app je een bekende fout eerst nog eens te zeggen, want de herkenning kan zich vergissen.",
"Strict on small mistakes: if you type a sentence in Say it yourself, every word has to be right. If something differs from the correct sentences, you see Almost right and the sentence comes back. When you speak, the app first asks you to repeat a common mistake, because the recognition can be wrong.",
"Genau bei kleinen Fehlern: Tippst du bei Sag es selbst einen Satz, muss jedes Wort stimmen. Weicht etwas von den richtigen Sätzen ab, steht dort Fast richtig und der Satz kommt zurück. Beim Sprechen bittet dich die App, einen bekannten Fehler erst noch einmal zu sagen, denn die Erkennung kann sich irren.",
"Précis sur les petites fautes : si tu écris une phrase dans Dis-le toi-même, chaque mot doit être juste. Si quelque chose diffère des phrases correctes, tu vois Presque juste et la phrase revient. À l'oral, l'application te demande d'abord de répéter une erreur fréquente, car la reconnaissance peut se tromper.",
"Atento a los pequeños errores: si escribes una frase en Dilo tú, cada palabra tiene que ser correcta. Si algo es distinto de las frases correctas, verás Casi bien y la frase volverá. Al hablar, la app te pide primero que repitas un error frecuente, porque el reconocimiento puede equivocarse."]
ES[HULP[0]]=HULP[4]; ES["Bijna goed. Dit is anders dan in het voorbeeld:"]="Casi bien. Esto es distinto del ejemplo:"; ES["Hier gaat het mis:"]="Aquí está el error:"
json.dump(dict(es=ES,hulp=HULP),open(H+"/tekst.json","w",encoding="utf8"),ensure_ascii=False,indent=0); print("ronde5:",n)
