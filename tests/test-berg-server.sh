#!/bin/sh
# Lokale testwortel voor tests/test-berg.py: Spanish/vertaaltest plus koppelingen naar de builds, op poort 8840.
# Gebruik: sh tests/test-berg-server.sh <map met vertaaltest/> <map met de builds>
set -e
VT="$1"; BUILDS="$2"; W=/tmp/berg-wortel
rm -rf "$W"; mkdir -p "$W/Spanish"
ln -s "$VT/vertaaltest" "$W/Spanish/vertaaltest"
for a in spaans duits frans engels nederlands; do ln -s "$BUILDS/$a" "$W/$a"; done
pkill -f "http.server 8840" 2>/dev/null || true
cd "$W" && nohup python3 -m http.server 8840 >/tmp/berg-wortel.log 2>&1 &
sleep 1; echo "testwortel op http://127.0.0.1:8840"
