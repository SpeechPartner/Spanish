#!/bin/sh
# Testversies van de vier andere apps in /home/claude/testtalen/<app>. Gebruik: sh bouw-test-talen.sh <nr> [apps]
set -e
NR=$1; shift; W=/home/claude/werk; [ -d /home/claude/basis610 ] || { echo "eerst bouw-testindeling.sh"; exit 1; }
python3 $W/talen/bouw.py >/dev/null
for a in ${*:-german french english dutch}; do
  N=/home/claude/testtalen/$a; rm -rf $N; mkdir -p $N
  case $a in german) B=a70af3e;P=spde;; french) B=d79df66;P=spfr;; english) B=f529625;P=spen;; dutch) B=8ae1f18;P=spnl;; esac
  git -C /home/claude/$a archive $B | tar xf - -C $N; (cd $N && rm -rf tests testindeling testversie vertaaltest ocr ocr_testset hub hubtest)
  echo "== $a"
  for p in teamreview samen titel banner niveau leerlijn niveau1 instellingen startblok inhoud regels stijf kern ronde1 ronde2 ronde3 ronde4 ronde5 ronde6 ronde7 ronde8 ronde9 ronde10 ronde11 ronde12 ronde13 ronde14 ronde15 ronde16 ronde17 ronde18 ronde19 ronde20 ronde21 ronde22 ronde23; do [ -f $W/$p/patch-$p.py ] && python3 $W/$p/patch-$p.py $N; done
  python3 $W/talen/es-ui.py $N; [ -f $W/talen/es-ui2.py ] && python3 $W/talen/es-ui2.py $N ; python3 $W/talen/es-ui3.py $N ; python3 $W/talen/es-ui4.py $N ; python3 $W/talen/es-ui5.py $N ; python3 $W/talen/es-ui6.py $N ; python3 $W/talen/es-ui7.py $N ; python3 $W/talen/es-ui8.py $N ; python3 $W/talen/es-ui9.py $N ; python3 $W/talen/es-ui10.py $N ; python3 $W/talen/es-ui11.py $N ; python3 $W/talen/es-ui12.py $N ; python3 $W/talen/es-ui13.py $N ; python3 $W/talen/es-ui14.py $N ; python3 $W/talen/es-ui15.py $N ; python3 $W/talen/es-ui16.py $N ; python3 $W/talen/es-ui17.py $N ; python3 $W/talen/es-ui18.py $N ; python3 $W/talen/es-ui19.py $N ; python3 $W/talen/es-ui20.py $N ; python3 $W/talen/es-ui21.py $N ; python3 $W/talen/es-ui22.py $N ; python3 $W/talen/es-ui23.py $N
  (cd $N && sed -i "s/${P}_/ti${P}_/g" index.html webshop.html js/*.js)
  sed -i 's/IS_ES ? "gg_" : "sp" + DOELC + "_"/IS_ES ? "gg_" : "tisp" + DOELC + "_"/' $N/js/app.js; grep -q '"tisp" + DOELC' $N/js/app.js || { echo "opslagprefix niet aangepast"; exit 1; }
  sed -i "s/^const CACHE_VERSION = \".*\"/const CACHE_VERSION = \"sp-testindeling-$P-v$NR\"/" $N/sw.js
  sed -i 's/"name": "\([^"]*\)"/"name": "\1 (test)"/; s/"short_name": "\([^"]*\)"/"short_name": "Test \1"/' $N/manifest.webmanifest
  for f in $N/js/*.js; do node --check $f; done
done
