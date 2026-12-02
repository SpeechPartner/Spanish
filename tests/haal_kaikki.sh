# Haalt de Wiktionary-uittreksels (kaikki.org, CC BY-SA 4.0) op die tests/maak_lex_groot.js gebruikt.
# Alleen woorden uit de woordenlijsten van de app blijven over (filter: tests/kaikki_filter.py).
# Gebruik: sh tests/haal_kaikki.sh <werkmap>   (de werkmap moet woorden-<taal>.txt bevatten)
set -e
W=${1:-/tmp/kaikki}; mkdir -p "$W/uit"; cd "$W"
haal() { curl -sL "https://kaikki.org/dictionary/$1/pos-$3/kaikki.org-dictionary-$1-by-pos-$3.jsonl" | python3 "$(dirname "$0")/kaikki_filter.py" $2 $3 "$W"; }
for t in "Spanish es" "German de" "French fr" "Dutch nl" "English en"; do set -- $t
  for pos in verb noun adj; do haal $1 $2 $pos; done; done
