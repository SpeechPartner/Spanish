#!/bin/sh
# Bouwt de volgende live versie van alle vijf apps in /home/claude/nieuw/<app>. Gebruik: sh bouw-live.sh
set -e
python3 /home/claude/werk/talen/bouw.py >/dev/null
for a in ${*:-spanish german french english dutch}; do
  N=/home/claude/nieuw/$a; rm -rf $N; mkdir -p $N
  # Uitgangspunt is altijd versie 6.10 (vóór de patches); de live map zelf is al gepatcht.
  case $a in spanish) B=20b3e41;; german) B=a70af3e;; french) B=d79df66;; english) B=f529625;; dutch) B=8ae1f18;; esac
  git -C /home/claude/$a archive $B | tar xf - -C $N; (cd $N && rm -rf tests testindeling testversie vertaaltest ocr ocr_testset)
  echo "== $a"
  python3 /home/claude/werk/teamreview/patch-teamreview.py $N
  python3 /home/claude/werk/samen/patch-samen.py $N
  python3 /home/claude/werk/titel/patch-titel.py $N
  [ -f $N/js/i18n-es.js ] && python3 /home/claude/werk/talen/es-ui.py $N
  V=${VERSIE:-7.2}
  sed -i "s/var APP_VERSION = \"[0-9.]*\"/var APP_VERSION = \"$V\"/" $N/js/app.js
  sed -i "s/^\(const CACHE_VERSION = \"[a-z-]*-v\)[0-9.]*\"/\1$V\"/" $N/sw.js
  sed -i "s/versie [0-9.]* · laatst bijgewerkt/versie $V · laatst bijgewerkt/" $N/privacy.html
  for f in $N/js/*.js; do node --check $f; done
done
