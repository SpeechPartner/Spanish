#!/usr/bin/env python3
# Versie 6.10: de taalgids-situaties (intern n >= 1000) krijgen een zichtbaar nummer per onderwerp, doorlopend na het
# situatieboek: 37, 37.1, 37.2, 38, 38.1 ... (zelfde onderwerp = zelfde hoofdnummer). Het interne nummer n blijft gelijk.
import sys, os
A = os.path.join(sys.argv[1], "js", "app.js"); t = open(A, encoding="utf8").read()
if "function sitNr" in t: sys.exit("patch-sitnr: al gedaan")
def v(oud, nieuw):
    global t
    if t.count(oud) != 1: sys.exit("patch-sitnr: %d keer: %r" % (t.count(oud), oud[:70]))
    t = t.replace(oud, nieuw)
v('''  function sitTitel(s) { return (s.tt && (s.tt[lang] || s.tt.nl)) || s.t; }''',
'''  function sitTitel(s) { return (s.tt && (s.tt[lang] || s.tt.nl)) || s.t; }
  // Zichtbaar nummer: het situatieboek houdt zijn eigen nummers; de taalgids (n >= 1000) telt door per onderwerp:
  // 37, 37.1, 37.2, 38, 38.1 ...
  var SIT_NR = null;
  function sitNr(s) {
    if (!SIT_NR) {
      SIT_NR = {}; var max = 0, hoofd = {}, sub = {};
      SITUATIES.forEach(function (x) { if (x.n < 1000 && x.n > max) max = x.n; });
      SITUATIES.forEach(function (x) {
        if (x.n < 1000) return;
        var k = x.t || x.n;
        if (!(k in hoofd)) { hoofd[k] = ++max; sub[k] = 0; SIT_NR[x.n] = String(hoofd[k]); }
        else SIT_NR[x.n] = hoofd[k] + "." + (++sub[k]);
      });
    }
    return SIT_NR[s.n] || String(s.n);
  }''')
v('''titel: st.n + ". " + sitTitel(st)''', '''titel: sitNr(st) + ". " + sitTitel(st)''')
v('''o.textContent = s.n + ". " + sitTitel(s);''', '''o.textContent = sitNr(s) + ". " + sitTitel(s);''')
v('''w.appendChild(el("h2", "", s.n + ". " + sitTitel(s)));''', '''w.appendChild(el("h2", "", sitNr(s) + ". " + sitTitel(s)));''')
open(A, "w", encoding="utf8").write(t); print("patch-sitnr: klaar")
