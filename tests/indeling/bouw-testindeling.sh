#!/bin/sh
# Bouwt de testversie "nieuwe indeling" uit de Spaanse app: kopie zonder hub/tests, eigen opslag (ti_) en eigen cache.
# Gebruik: sh bouw-testindeling.sh <nr>   (verhoog nr bij elke push)
set -e
NR=${1:-1}; BRON=/home/claude/basis610; rm -rf $BRON; mkdir -p $BRON; git -C /home/claude/spanish archive 20b3e41 | tar xf - -C $BRON; DOEL=/home/claude/testindeling
rm -rf $DOEL; mkdir -p $DOEL
(cd $BRON && tar cf - --exclude=.git --exclude=tests --exclude=hub --exclude=hubtest --exclude=testversie --exclude=vertaaltest --exclude=testindeling --exclude=ocr --exclude=ocr_testset --exclude='*.orig' .) | (cd $DOEL && tar xf -)
cd $DOEL
sed -i 's/gg_/ti_/g' index.html webshop.html js/app.js js/speels.js js/berg.js
sed -i "s/const CACHE_VERSION = \"gespreksgids-v[0-9.]*\";/const CACHE_VERSION = \"sp-testindeling-v$NR\";/" sw.js
sed -i 's/"name": "\([^"]*\)"/"name": "\1 (test indeling)"/; s/"short_name": "\([^"]*\)"/"short_name": "Test indeling"/' manifest.webmanifest
# Sinds 6.0 zit de nieuwe indeling in de echte app; de patches alleen nog op een oudere bron
if ! grep -q "function viewLeerpad" js/app.js; then
python3 /home/claude/werk/patch-indeling.py js/app.js
python3 /home/claude/werk/patch-indeling2.py js/app.js index.html
python3 /home/claude/werk/patch-indeling-css.py css/app.css
fi
grep -q "sp-testindeling-v$NR" sw.js && echo "gebouwd: $DOEL (cache sp-testindeling-v$NR)"
# Testversie 6: stap 0 Eerst de basis en Oefen dit gesprek (alleen in de testversie)
python3 /home/claude/werk/basis/patch-basis.py $DOEL
# Foto vertalen: lijst met kopjes en op de foto (testversie)
# (sinds 6.2 zit dit in de echte app; dan niet nog eens)
grep -q "function camRij" js/app.js || python3 /home/claude/werk/camera2/patch-camera2.py $DOEL
# Foto vertalen: woorden van menukaarten, bonnen en etiketten, en herstel van leesfouten (testversie)
python3 /home/claude/werk/fotowoorden/patch-fotowoorden.py $DOEL
# Leestekens bij herkende spraak: zinsoort (testversie)
python3 /home/claude/werk/zinsoort/patch-zinsoort.py $DOEL
# Teamreview 22-12-2026: overzicht, tikvlakken, nood, leren, taal (alleen testversie)
python3 /home/claude/werk/teamreview/patch-teamreview.py $DOEL
# Samen vertalen (eigen vertaler en vertaalmodel vergelijken)
python3 /home/claude/werk/samen/patch-samen.py $DOEL
# Titel in twee regels
python3 /home/claude/werk/titel/patch-titel.py $DOEL
# Rustige knoppen in de banner en eigen niveau (alleen testversie)
python3 /home/claude/werk/banner/patch-banner.py $DOEL
python3 /home/claude/werk/niveau/patch-niveau.py $DOEL
# Leerlijn: elke stap op je eigen niveau, leerpad in rondes, eerlijkere niveaukeuze (alleen testversie)
python3 /home/claude/werk/leerlijn/patch-leerlijn.py $DOEL
# Niveau 1 eenvoudiger, korte antwoorden, taalfouten, Vlot (alleen testversie)
python3 /home/claude/werk/niveau1/patch-niveau1.py $DOEL
# Instellingen als menu (alleen testversie)
python3 /home/claude/werk/instellingen/patch-instellingen.py $DOEL
# Startblok en icoon Ik loop vast (alleen testversie)
python3 /home/claude/werk/startblok/patch-startblok.py $DOEL
# Inhoud: handgeschreven fouten, losse berichten op niveau 2, woorden (alleen testversie)
python3 /home/claude/werk/inhoud/patch-inhoud.py $DOEL
# Taalregels in leervolgorde met nieuwe regels (alleen testversie)
python3 /home/claude/werk/regels/patch-regels.py $DOEL
# Stijve zinnen herschrijven; Zeg het zelf, eigen fouten, lastige punten, Let op (alleen testversie)
python3 /home/claude/werk/stijf/patch-stijf.py $DOEL
python3 /home/claude/werk/kern/patch-kern.py $DOEL
# Ronde 1: klaar betekent gekund, automatisch herhalen, hulp in treden (alleen testversie)
python3 /home/claude/werk/ronde1/patch-ronde1.py $DOEL
# Ronde 2: Wat zou jij zeggen?, Dit kan ik nu, patronen in fouten (alleen testversie)
python3 /home/claude/werk/ronde2/patch-ronde2.py $DOEL
# Ronde 3: onverwachte wending, echt lezen, Mijn taaloverzicht (alleen testversie)
python3 /home/claude/werk/ronde3/patch-ronde3.py $DOEL
# Ronde 4: over jezelf, meebewegend niveau, meer goede antwoorden, hoor je vooruitgang, uitspraaktip (alleen testversie)
python3 /home/claude/werk/ronde4/patch-ronde4.py $DOEL
# Ronde 5: Zeg het zelf nauwkeuriger beoordelen (alleen testversie)
python3 /home/claude/werk/ronde5/patch-ronde5.py $DOEL
# Ronde 6: kiezen tussen goede zin en bekende fout bij Zeg het zelf (alleen testversie)
python3 /home/claude/werk/ronde6/patch-ronde6.py $DOEL
# Ronde 7: Zinnen > Per werkwoord in plaats van Wat zeg ik terug? (alleen testversie)
python3 /home/claude/werk/ronde7/patch-ronde7.py $DOEL
# Ronde 8: rustige knoppen op alle kaarten (alleen testversie)
python3 /home/claude/werk/ronde8/patch-ronde8.py $DOEL
# Ronde 9: Praten betrouwbaar (alleen testversie)
python3 /home/claude/werk/ronde9/patch-ronde9.py $DOEL
python3 /home/claude/werk/ronde10/patch-ronde10.py $DOEL
python3 /home/claude/werk/ronde11/patch-ronde11.py $DOEL
python3 /home/claude/werk/ronde12/patch-ronde12.py $DOEL
python3 /home/claude/werk/ronde13/patch-ronde13.py $DOEL
python3 /home/claude/werk/ronde14/patch-ronde14.py $DOEL
python3 /home/claude/werk/ronde15/patch-ronde15.py $DOEL
python3 /home/claude/werk/ronde16/patch-ronde16.py $DOEL
python3 /home/claude/werk/ronde17/patch-ronde17.py $DOEL
python3 /home/claude/werk/ronde18/patch-ronde18.py $DOEL
python3 /home/claude/werk/ronde19/patch-ronde19.py $DOEL
python3 /home/claude/werk/ronde20/patch-ronde20.py $DOEL
python3 /home/claude/werk/ronde21/patch-ronde21.py $DOEL
python3 /home/claude/werk/ronde22/patch-ronde22.py $DOEL
python3 /home/claude/werk/ronde23/patch-ronde23.py $DOEL
