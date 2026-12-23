#!/usr/bin/env python3
# Instellingen als menu (23-12-2026): zes groepen, elk op een eigen pagina, met terugknop. Alle velden houden hun id en werking.
import sys,os,re
D=sys.argv[1]; F=dict(A=("js","app.js"),H=("index.html",),C=("css","app.css"),I=("js","content.js")); F={k:os.path.join(D,*v) for k,v in F.items()}
T={k:open(p,encoding="utf8").read() for k,p in F.items()}
if "set-blad" in T["H"]: sys.exit("patch-instellingen: al gedaan")
def v(k,a,b,n=1):
    c=T[k].count(a)
    if c!=n: sys.exit("patch-instellingen: %s: %d keer (verwacht %d): %r"%(F[k],c,n,a[:100]))
    T[k]=T[k].replace(a,b)
h=T["H"]; i=h.index('<div id="settings"'); e=h.index("\n  </div>\n</header>",i); blok=h[i:e]
kop=blok[blok.index("    <div class=\"set-kop\">"):]; kop=kop[:kop.index("</div>")+6]
rijen=re.findall(r'    <div class="setrow">.*?\n    </div>',blok,re.S)
zoek=lambda *ids:[next(r for r in rijen if 'id="%s"'%x in r) for x in ids]
G=[("taal",[(None,["langSel"])]),("leren",[(None,["nivSel","genSel","ownGenSel"] if 'id="nivSel"' in blok else ["genSel","ownGenSel"])]),
   ("stem",[(None,["rate","voiceSel","piperOk"])]),("toegang",[(None,["tikGebaren","papRust","papPraat"])]),
   ("offline",[(None,["offlineAlles","bergOk"])]),("gegevens",[("meld",["meldStatus"]),("mijn",["exportData"]),("opnieuw",["resetUnd"])])]
# wissen hoort bij opnieuw beginnen, niet naast exporteren
wis='      <button id="wipeAll" class="btn" type="button" data-i18n="Wis alle gegevens">Wis alle gegevens</button>\n'
bron='      <p class="note" data-i18n="Woordenlijst: Wiktionary, CC BY-SA 4.0, via kaikki.org">Woordenlijst: Wiktionary, CC BY-SA 4.0, via kaikki.org</p>\n'
assert blok.count(wis)==1; heeftbron=blok.count(bron)==1
gebruikt=[]; uit='<div id="settings" class="settings" aria-hidden="true">\n    <div id="setMenu">\n'+kop+'\n    <div id="setLijst" class="set-lijst"></div>\n    </div>\n'
for naam,delen in G:
    uit+='    <section class="set-blad" data-set="%s" hidden>\n    <button class="btn small set-terug" type="button"></button>\n    <h2 class="set-titel" tabindex="-1"></h2>\n'%naam
    for sub,ids in delen:
        if sub: uit+='    <div class="set-sub" data-sub="%s"></div>\n'%sub
        for r in zoek(*ids):
            gebruikt.append(r); uit+=r.replace(wis,"").replace(bron,"")+"\n"
        if sub=="opnieuw": uit+='    <div class="setrow">\n'+wis+'    </div>\n'
    if naam=="gegevens" and heeftbron: uit+='    <div class="setrow">\n'+bron+'    </div>\n'
    uit+='    </section>\n'
assert set(gebruikt)==set(rijen) and len(gebruikt)==len(rijen),(len(gebruikt),len(rijen))
ids=lambda x:sorted(re.findall(r'id="(\w+)"',x)); assert ids(uit)==sorted(ids(blok)+["setMenu","setLijst"])
T["H"]=h[:i]+uit.rstrip("\n")+h[e:]
v("A","    function toggleSettings() {",'''    setTeken(); setNaar(null);
    function toggleSettings() {''')
v("A",'''      p.classList.toggle("open", open);
      p.setAttribute("aria-hidden", open ? "false" : "true");''','''      if (open) { setTeken(); setNaar(null); }          // altijd beginnen bij het menu
      p.classList.toggle("open", open);
      p.setAttribute("aria-hidden", open ? "false" : "true");''')
v("A",'  // ---------- Instellingen en vertaalvak koppelen ----------','''  // ---------- Instellingen als menu: zes groepen, elk op een eigen pagina ----------
  // Nieuwe instelling? Zet de rij in index.html in de juiste <section class="set-blad">.
  var SET_GROEP = {
    taal: ["🌐", m("Taal en weergave", "Language and display", "Sprache und Anzeige", "Langue et affichage")],
    leren: ["🎓", m("Leren en gesprekken", "Learning and conversations", "Lernen und Gespräche", "Apprentissage et conversations")],
    stem: ["🔊", m("Geluid en stem", "Sound and voice", "Ton und Stimme", "Son et voix")],
    toegang: ["♿", m("Toegankelijkheid", "Accessibility", "Bedienungshilfen", "Accessibilité")],
    offline: ["📥", m("Offline en downloads", "Offline and downloads", "Offline und Downloads", "Hors ligne et téléchargements")],
    gegevens: ["🔒", m("Gegevens en privacy", "Data and privacy", "Daten und Datenschutz", "Données et confidentialité")]
  };
  var SET_SUB = { meld: m("Foutmeldingen", "Error reports", "Fehlermeldungen", "Signalements"), mijn: m("Mijn gegevens", "My data", "Meine Daten", "Mes données"), opnieuw: m("Opnieuw beginnen", "Start over", "Neu anfangen", "Recommencer") };
  // Onder elke groep: wat er nu gekozen is, of wat je er vindt
  function setNu(id) {
    function gekozen(x) { var s = document.getElementById(x), o = s && s.options[s.selectedIndex]; return o ? o.textContent : ""; }
    function aan(x) { var c = document.getElementById(x); return !!(c && c.checked); }
    var ja = L(m("aan", "on", "an", "activé")), nee = L(m("uit", "off", "aus", "désactivé"));
    if (id === "taal") return gekozen("langSel") + " · " + gekozen("themeSel");
    if (id === "leren") return L(m("Niveau, gesprekspartner, geslacht", "Level, conversation partner, gender", "Niveau, Gesprächspartner, Geschlecht", "Niveau, interlocuteur, genre"));
    if (id === "stem") return L(m("Snelheid", "Speed", "Tempo", "Vitesse")) + " " + document.getElementById("rate").value + "x · " + L(m("natuurlijke stem", "natural voice", "natürliche Stimme", "voix naturelle")) + " " + (aan("piperOk") ? ja : nee);
    if (id === "toegang") return L(m("Gebaren", "Gestures", "Gesten", "Gestes")) + " " + (aan("tikGebaren") ? ja : nee) + " · " + L(m("papegaai", "parrot", "Papagei", "perroquet")) + " " + (aan("papRust") || aan("papPraat") ? ja : nee);
    if (id === "offline") return L(m("Alles downloaden, automatische vertaling", "Download everything, automatic translation", "Alles herunterladen, automatische Übersetzung", "Tout télécharger, traduction automatique"));
    var n = meldLijst().length;
    return L(m("Foutmeldingen", "Error reports", "Fehlermeldungen", "Signalements")) + (n ? " (" + n + ")" : "") + ", " + L(m("exporteren, wissen", "export, delete", "exportieren, löschen", "exporter, effacer"));
  }
  function setTeken() {
    var l = document.getElementById("setLijst"); if (!l) return;
    l.innerHTML = "";
    Object.keys(SET_GROEP).forEach(function (id) {
      var g = SET_GROEP[id], blad = document.querySelector('.set-blad[data-set="' + id + '"]'), b = el("button", "set-item"); b.type = "button"; b.setAttribute("data-naar", id);
      var ic = el("span", "set-ico", g[0]); ic.setAttribute("aria-hidden", "true"); b.appendChild(ic);
      var t = el("span", "set-tx"); t.appendChild(el("b", "", L(g[1]))); t.appendChild(el("span", "set-nu", setNu(id))); b.appendChild(t);
      var p = el("span", "set-pijl", "›"); p.setAttribute("aria-hidden", "true"); b.appendChild(p);
      b.onclick = function () { setNaar(id, true); };
      l.appendChild(b);
      blad.querySelector(".set-titel").textContent = g[0] + " " + L(g[1]);
      var tr = blad.querySelector(".set-terug"); tr.textContent = "← " + T("Instellingen"); tr.onclick = function () { setTeken(); setNaar(null, id); };
    });
    document.querySelectorAll(".set-sub").forEach(function (s) { s.textContent = L(SET_SUB[s.getAttribute("data-sub")]); });
  }
  // Naar een groep, of terug naar het menu (null). focus: na een tik gaat de focus mee (schermlezer en toetsenbord)
  function setNaar(id, focus) {
    var p = document.getElementById("settings"), menu = document.getElementById("setMenu"); if (!menu) return;
    menu.hidden = !!id;
    document.querySelectorAll(".set-blad").forEach(function (b) { b.hidden = b.getAttribute("data-set") !== id; });
    p.scrollTop = 0;
    var f = !focus ? null : id ? p.querySelector('.set-blad[data-set="' + id + '"] .set-titel') : p.querySelector('[data-naar="' + focus + '"]');
    if (f) f.focus({ preventScroll: true });
  }

  // ---------- Instellingen en vertaalvak koppelen ----------''')
v("A",'    document.getElementById("themeSel").value = theme;','    document.getElementById("themeSel").value = theme;\n    setTeken();')
for a,b in (("je zet ze aan bij Instellingen.","je zet ze aan bij Instellingen > Toegankelijkheid."),): v("I",a,b)
s=T["I"]; q=s.index("je zet ze aan bij Instellingen > Toegankelijkheid."); r=s.index("\n",q); regel=s[q:r]; n=regel
for a,b in (("in Settings","in Settings > Accessibility"),("unter Einstellungen ein","unter Einstellungen > Bedienungshilfen ein"),("dans Réglages.","dans Réglages > Accessibilité.")):
    if n.count(a)<1: print("  let op, niet gevonden:",a,"|",regel[:900])
    n=n.replace(a,b,1)
T["I"]=s[:q]+n+s[r:]
# uitleg over het menu, vooraan bij Bij Instellingen tik je op Bekijk je meldingen
v("I",'    m("Bij Instellingen tik je op Bekijk je meldingen:','    m("Instellingen (⚙) is een menu met zes groepen: Taal en weergave, Leren en gesprekken, Geluid en stem, Toegankelijkheid (gebaren en papegaai), Offline en downloads, en Gegevens en privacy. Onder elke groep zie je wat er nu gekozen is.", "Settings (⚙) is a menu with six groups: Language and display, Learning and conversations, Sound and voice, Accessibility (gestures and parrot), Offline and downloads, and Data and privacy. Below each group you see what is chosen now.", "Einstellungen (⚙) ist ein Menü mit sechs Gruppen: Sprache und Anzeige, Lernen und Gespräche, Ton und Stimme, Bedienungshilfen (Gesten und Papagei), Offline und Downloads sowie Daten und Datenschutz. Unter jeder Gruppe siehst du, was gerade gewählt ist.", "Réglages (⚙) est un menu avec six groupes : Langue et affichage, Apprentissage et conversations, Son et voix, Accessibilité (gestes et perroquet), Hors ligne et téléchargements, et Données et confidentialité. Sous chaque groupe, tu vois ce qui est choisi."),\n    m("Bij Instellingen > Gegevens en privacy tik je op Bekijk je meldingen:')
T["C"]+='''
/* Instellingen als menu */
.set-lijst { display: flex; flex-direction: column; margin-top: 6px; }
.set-item { display: flex; align-items: center; gap: 12px; width: 100%; min-height: 60px; padding: 8px 4px; border: 0; border-bottom: 1px solid var(--line); background: none; color: inherit; font: inherit; text-align: left; cursor: pointer; }
.set-item:last-child { border-bottom: 0; }
.set-ico { flex: 0 0 30px; font-size: 22px; text-align: center; }
.set-tx { flex: 1; min-width: 0; }
.set-tx b { display: block; font-size: 16px; }
.set-nu { display: block; font-size: 13px; opacity: .78; }
.set-pijl { font-size: 24px; opacity: .7; }
.settings .set-titel { margin: 12px 0 8px; font-size: 19px; color: inherit; outline: none; }
.settings .set-terug { min-height: 44px; }
.set-sub { margin: 16px 0 4px; font-weight: 800; font-size: 15px; }
.set-titel + .set-sub { margin-top: 0; }
.set-item:focus-visible { outline: 3px solid var(--accent, #1b6fd8); outline-offset: -2px; }
/* leesbaar in elk thema: dezelfde kleur als het paneel zelf */
.settings .set-titel { color: inherit !important; }
.settings .set-blad .setrow label { color: inherit !important; }
.sub-seg .sub-tab.vast-knop:not(.active) { background: #fff3cd !important; color: #7a4b00 !important; }
.set-blad[hidden], #setMenu[hidden] { display: none; }
'''
for k,p in F.items(): open(p,"w",encoding="utf8").write(T[k])
print("patch-instellingen: klaar")
