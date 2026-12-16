"""Teksten in app.js (uitleg, knoppen) die nog naar de oude indeling verwezen. Werkt ook ES_UI bij.
Gebruik: python3 nav-teksten.py <app-map>"""
import sys, json, re, os
d = sys.argv[1]; H = os.path.dirname(os.path.abspath(__file__))
W = json.load(open(os.path.join(H, "hulp-indeling.json")))
SUB = [
 (("herhalen bij Oefenen > Vandaag.", "practise them in Practise > Today.", "bei Üben > Heute wiederholen.", "les réviser dans S'entraîner > Aujourd'hui.", "repasarlas en Practicar > Hoy."),
  ("herhalen bij Vandaag > Herhalen.", "practise them in Today > Review.", "bei Heute > Wiederholen üben.", "les réviser dans Aujourd'hui > Réviser.", "repasarlas en Hoy > Repasar.")),
 (("Oefenen: kies een gesprek uit de lijst en antwoord", "Practise: choose a conversation from the list and answer", "Üben: Wähle ein Gespräch aus der Liste und antworte", "S'entraîner : choisis une conversation dans la liste et réponds", "Practicar: elige una conversación de la lista y responde"),
  ("Oefengesprek (de vijfde stap bij Leren): antwoord", "Practice conversation (the fifth step in Learn): answer", "Übungsgespräch (der fünfte Schritt unter Lernen): Antworte", "Conversation d'entraînement (la cinquième étape dans Apprendre) : réponds", "Conversación de práctica (el quinto paso en Aprender): responde")),
 (("In de lijst zie je je niveau en kun je een gesprek resetten; je voortgang staat bij Leren > Voortgang.", "The list shows your level and lets you reset a conversation; your progress is under Learn > Progress.", "In der Liste siehst du deine Stufe und kannst ein Gespräch zurücksetzen; deinen Fortschritt findest du unter Lernen > Fortschritt.", "La liste montre ton niveau et permet de réinitialiser une conversation ; ta progression est dans Apprendre > Progression.", "En la lista ves tu nivel y puedes reiniciar una conversación; tu progreso está en Aprender > Progreso."),
  ("Je niveau en je voortgang zie je bij Vandaag > Voortgang; daar kun je een gesprek ook resetten.", "Your level and progress are under Today > Progress; you can also reset a conversation there.", "Deine Stufe und deinen Fortschritt findest du unter Heute > Fortschritt; dort kannst du ein Gespräch auch zurücksetzen.", "Ton niveau et ta progression sont dans Aujourd'hui > Progression ; tu peux aussi y réinitialiser une conversation.", "Tu nivel y tu progreso están en Hoy > Progreso; allí también puedes reiniciar una conversación.")),
 (("De onderste balk met de drie delen", "The bottom bar with the three parts", "Die untere Leiste mit den drei Teilen", "La barre du bas avec les trois parties", "La barra de abajo con las tres partes"),
  ("De onderste balk met de vier delen", "The bottom bar with the four parts", "Die untere Leiste mit den vier Teilen", "La barre du bas avec les quatre parties", "La barra de abajo con las cuatro partes")),
 (("bij Herhalen (Oefenen > Vandaag).", "in Review (Practise > Today).", "beim Wiederholen wieder (Üben > Heute).", "dans Réviser (S'entraîner > Aujourd'hui).", "en Repasar (Practicar > Hoy)."),
  ("bij Vandaag > Herhalen.", "in Today > Review.", "bei Heute > Wiederholen wieder.", "dans Aujourd'hui > Réviser.", "en Hoy > Repasar.")),
 (("Oefen deze fouten bij Leren > Opdrachten", "Practise these mistakes in Learn > Tasks", "Übe diese Fehler unter Lernen > Aufgaben", "Entraîne-toi sur ces erreurs dans Apprendre > Exercices", "Practica estos errores en Aprender > Ejercicios"),
  ("Oefen deze fouten bij Leren", "Practise these mistakes in Learn", "Übe diese Fehler unter Lernen", "Entraîne-toi sur ces erreurs dans Apprendre", "Practica estos errores en Aprender")),
 (("Oefen dit in een gesprek (Gesprek > Oefenen)", "Practise this in a conversation (Talk > Practise)", "Übe das in einem Gespräch (Gespräch > Üben)", "Entraîne-toi dans une conversation (Conversation > S'entraîner)", "Practica esto en una conversación (Conversación > Practicar)"),
  ("Oefen dit in een gesprek (Leren > Oefengesprek)", "Practise this in a conversation (Learn > Practice conversation)", "Übe das in einem Gespräch (Lernen > Übungsgespräch)", "Entraîne-toi dans une conversation (Apprendre > Conversation d'entraînement)", "Practica esto en una conversación (Aprender > Conversación de práctica)")),
 (("In Gesprek > Oefenen zit in elke beurt", "In Talk > Practise every turn", "Unter Gespräch > Üben hat jede Runde", "Dans Conversation > S'entraîner, chaque tour", "En Conversación > Practicar, en cada turno"),
  ("In een oefengesprek zit in elke beurt", "In a practice conversation every turn", "Im Übungsgespräch hat jede Runde", "Dans une conversation d'entraînement, chaque tour", "En una conversación de práctica, en cada turno")),
 (("De opdrachten horen bij de gesprekken van Gesprek > Oefenen.", "The tasks belong to the conversations in Talk > Practise.", "Die Aufgaben gehören zu den Gesprächen unter Gespräch > Üben.", "Les exercices vont avec les conversations de Conversation > S'entraîner.", "Los ejercicios van con las conversaciones de Conversación > Practicar."),
  ("De opdrachten horen bij het oefengesprek van hetzelfde onderwerp.", "The tasks go with the practice conversation of the same topic.", "Die Aufgaben gehören zum Übungsgespräch desselben Themas.", "Les exercices vont avec la conversation d'entraînement du même thème.", "Los ejercicios van con la conversación de práctica del mismo tema.")),
]
S = r'"((?:[^"\\]|\\.)*)"'
q = lambda x: json.dumps(x, ensure_ascii=False)
pa = os.path.join(d, "js", "app.js"); src = open(pa, encoding="utf8").read()
pe = os.path.join(d, "js", "i18n-es.js"); es = open(pe, encoding="utf8").read() if os.path.exists(pe) else None
n = 0
pat = re.compile(r'\bm\(\s*' + S + r'\s*,\s*' + S + r'\s*,\s*' + S + r'\s*,\s*' + S + r'\s*\)')
def mfix(mm):
    global n
    g = list(mm.groups()); o = list(g)
    for oud, nl, en, de, fr, sp in W:
        if g[0] == oud: g = [nl, en, de, fr]
    for oud, nieuw in SUB:
        for i in range(4): g[i] = g[i].replace(oud[i], nieuw[i])
    if g == o: return mm.group(0)
    n += 1
    if es is not None:
        esmap[o[0]] = g[0]
    return "m(%s, %s, %s, %s)" % tuple(q(x) for x in g)
esmap = {}
src = pat.sub(mfix, src)
open(pa, "w", encoding="utf8").write(src)
if es is not None:
    spw = {w[0]: w[5] for w in W}
    def efix(mm):
        k, v = mm.group(1), mm.group(2)
        if k not in esmap: return mm.group(0)
        v2 = spw.get(k, v)
        for oud, nieuw in SUB: v2 = v2.replace(oud[4], nieuw[4])
        return mm.group(0).replace(q(k), q(esmap[k]), 1).replace(q(v), q(v2))
    es = re.sub(S + r'(?:\]\s*=|\s*:)\s*' + S, efix, es)
    open(pe, "w", encoding="utf8").write(es)
# hele tekstletterlijken (sleutel van T() en hun vertalingen) in app.js, i18n.js en i18n-es.js
LIT = [
 ("Klaar met dit onderwerp! Oefen het nu in een echt gesprek bij Gesprek > Oefenen.", "Klaar met dit onderwerp! Oefen het nu in een echt gesprek: de stap Oefengesprek."),
 ("You've finished this topic! Now practise it in a real conversation under Talk > Practise.", "You've finished this topic! Now practise it in a real conversation: the Practice conversation step."),
 ("Dieses Thema ist geschafft! Übe es jetzt in einem echten Gespräch unter Gespräch > Üben.", "Dieses Thema ist geschafft! Übe es jetzt in einem echten Gespräch: im Schritt Übungsgespräch."),
 ("Ce thème est terminé ! Entraîne-toi maintenant dans une vraie conversation dans Conversation > S'entraîner.", "Ce thème est terminé ! Entraîne-toi maintenant dans une vraie conversation : l'étape Conversation d'entraînement."),
 ("¡Has terminado este tema! Ahora practícalo en una conversación de verdad en Conversación > Practicar.", "¡Has terminado este tema! Ahora practícalo en una conversación de verdad: el paso Conversación de práctica."),
 ("Je voortgang per gesprek zie je bij Leren > Voortgang.", "Je voortgang per gesprek zie je bij Vandaag > Voortgang."),
 ("You can see your progress per conversation under Learn > Progress.", "You can see your progress per conversation under Today > Progress."),
 ("Deinen Fortschritt pro Gespräch siehst du unter Lernen > Fortschritt.", "Deinen Fortschritt pro Gespräch siehst du unter Heute > Fortschritt."),
 ("Ta progression par conversation se trouve dans Apprendre > Progression.", "Ta progression par conversation se trouve dans Aujourd'hui > Progression."),
 ("Tu progreso por conversación está en Aprender > Progreso.", "Tu progreso por conversación está en Hoy > Progreso."),
 ("✈️ Volgens je reisplan ga je naar {land}. Dit pas je aan bij Oefenen > Vandaag > Op reis.", "✈️ Volgens je reisplan ga je naar {land}. Dit pas je aan bij Vandaag > Op reis."),
 ("✈️ According to your travel plan, you are going to {land}. You can change this under Practise > Today > Travelling.", "✈️ According to your travel plan, you are going to {land}. You can change this under Today > Travelling."),
 ("✈️ Laut deinem Reiseplan fährst du nach: {land}. Das änderst du unter Üben > Heute > Auf Reisen.", "✈️ Laut deinem Reiseplan fährst du nach: {land}. Das änderst du unter Heute > Auf Reisen."),
 ("✈️ D'après ton plan de voyage, tu vas en : {land}. Tu peux le changer dans S'entraîner > Aujourd'hui > En voyage.", "✈️ D'après ton plan de voyage, tu vas en : {land}. Tu peux le changer dans Aujourd'hui > En voyage."),
 ("✈️ Según tu plan de viaje, vas a: {land}. Puedes cambiarlo en Practicar > Hoy > De viaje.", "✈️ Según tu plan de viaje, vas a: {land}. Puedes cambiarlo en Hoy > De viaje."),
]
for f in ["app.js", "i18n.js", "i18n-es.js", "nood.js"]:
    p = os.path.join(d, "js", f)
    if not os.path.exists(p): continue
    t = open(p, encoding="utf8").read(); o = t
    for a, b in LIT: t = t.replace(q(a), q(b))
    if t != o: open(p, "w", encoding="utf8").write(t); n += 1
print("nav-teksten:", n, "in", d)
