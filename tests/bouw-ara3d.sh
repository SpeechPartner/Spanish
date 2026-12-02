#!/bin/sh
# Bouwt js/ara3d.js (de 3D-ara) uit tests/ara3d-bron.js, met alleen de nodige delen van three.js (MIT-licentie).
# Eenmalig: npm i three@0.170.0 esbuild@0.24.0 in een map (bijv. /tmp/three) en zet NODE_PATH daarop.
# Gebruik (vanuit de app-map):  NODE_PATH=/tmp/three/node_modules sh tests/bouw-ara3d.sh
set -e
( printf '/* Speech Partner: ara in 3D. Bevat delen van three.js r170 (https://threejs.org), MIT-licentie, (c) 2010-2024 three.js authors */\n'
  "${ESBUILD:-/tmp/three/node_modules/.bin/esbuild}" tests/ara3d-bron.js --bundle --minify --format=iife --target=es2018 --legal-comments=none ) > js/ara3d.js
echo "js/ara3d.js: $(wc -c < js/ara3d.js) bytes"
