#!/bin/sh
# Bouwt de testversie van de Spaanse app (map testversie/ in de Spanish-repo) uit de gewone build.
# Gebruik: sh tests/bouw-testversie.sh <build-map van de Spaanse app> <doelmap> [testnummer]
# - eigen cachenaam (sp-testversie-...), zodat de gewone app en de test elkaars cache niet wissen;
# - de motor en modellen in ../vertaaltest/ gaan buiten de app-cache om (die staan al in de cache van de vertaaltest);
# - eigen naam op het beginscherm.
set -e
BRON="$1"; DOEL="$2"; NR="${3:-1}"
[ -d "$BRON" ] && [ -n "$DOEL" ] || { echo "gebruik: bouw-testversie.sh <build> <doel> [nr]"; exit 1; }
rm -rf "$DOEL"; mkdir -p "$DOEL"
(cd "$BRON" && tar cf - --exclude=.git --exclude=tests --exclude=README.md .) | (cd "$DOEL" && tar xf -)
VER=$(sed -n 's/^const CACHE_VERSION = "gespreksgids-v\([0-9.]*\)";/\1/p' "$DOEL/sw.js")
[ -n "$VER" ] || { echo "CACHE_VERSION niet gevonden"; exit 1; }
python3 - "$DOEL" "$VER" "$NR" <<'PY'
import sys, re, json
d, ver, nr = sys.argv[1:4]
p = d + "/sw.js"; s = open(p).read()
s = s.replace('const CACHE_VERSION = "gespreksgids-v%s";' % ver, 'const CACHE_VERSION = "sp-testversie-v%s.%s";' % (ver, nr))
a = '  if (new URL(event.request.url).origin !== self.location.origin) return;\n'
assert s.count(a) == 1
s = s.replace(a, a + '  // Testversie: motor en modellen van de vertaaltest uit hun eigen cache, niet nog eens in de app-cache\n'
  '  if (new URL(event.request.url).pathname.indexOf("/vertaaltest/") >= 0) { event.respondWith(caches.match(event.request).then((c) => c || fetch(event.request))); return; }\n')
open(p, "w").write(s)
p = d + "/manifest.webmanifest"; m = json.load(open(p))
m["name"] = m["name"] + " (test)"; m["short_name"] = "SP test"
json.dump(m, open(p, "w"), ensure_ascii=False, indent=2)
p = d + "/index.html"; s = open(p).read()
s = re.sub(r"<title>(.*?)</title>", r"<title>\1 (test)</title>", s, count=1)
s = re.sub(r'(<meta name="apple-mobile-web-app-title" content=")[^"]*', r'\1SP test', s, count=1)
open(p, "w").write(s)
PY
echo "Testversie gebouwd in $DOEL (cache sp-testversie-v$VER.$NR)"
