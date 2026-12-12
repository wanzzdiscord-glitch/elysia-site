#!/data/data/com.termux/files/usr/bin/bash
# Menyusun ulang data.json dari site.json + releases/*.json
set -e
cd "$(dirname "$0")"
{
  printf '{\n"site": '; cat site.json; printf ',\n"releases": [\n'
  FIRST=1
  for v in $(ls releases | sed 's/\.json$//' | sort -V -r); do
    [ "$FIRST" = 1 ] || printf ',\n'
    cat "releases/$v.json"; FIRST=0
  done
  printf '\n]\n}\n'
} > data.json
