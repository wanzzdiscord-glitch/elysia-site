#!/data/data/com.termux/files/usr/bin/bash
# Pemakaian: bash rilis.sh VERSI /path/ke/file.apk "catatan 1|catatan 2" [YYYY-MM-DD] [VERSIONCODE]
set -e
V="$1"; APK="$2"; NOTES="$3"
if [ -z "$V" ] || [ ! -f "$APK" ]; then
  echo "Pemakaian: bash rilis.sh 1.0.1 ~/storage/downloads/Elysia/app.apk \"catatan 1|catatan 2\""
  exit 1
fi
APK="$(cd "$(dirname "$APK")" && pwd)/$(basename "$APK")"
cd "$(dirname "$0")"
mkdir -p download releases
DATE="${4:-}"
if [ -z "$DATE" ] && [ -f "releases/$V.json" ]; then
  DATE=$(grep -o '"date": *"[^"]*"' "releases/$V.json" | sed 's/.*"\([^"]*\)"$/\1/' || true)
fi
DATE="${DATE:-$(date +%F)}"
F="Elysia-$V.apk"
cp "$APK" "download/$F"
SIZE=$(stat -c%s "download/$F")
SHA=$(sha256sum "download/$F" | cut -d' ' -f1)

notes_json() {
  local out="" l
  while IFS= read -r l; do
    [ -z "$l" ] && continue
    l=${l//\\/\\\\}; l=${l//\"/\\\"}
    if [ -z "$out" ]; then out="\"$l\""; else out="$out, \"$l\""; fi
  done
  printf '%s' "$out"
}
if [ -n "$NOTES" ]; then
  NLINE="  \"notes\": [$(printf '%s\n' "$NOTES" | tr '|' '\n' | notes_json)],"
elif [ -f "releases/$V.json" ]; then
  NLINE=$(grep '"notes"' "releases/$V.json")
else
  NLINE='  "notes": [],'
fi
cat > "releases/$V.json" <<EOF
{
  "version": "$V",
  "date": "$DATE",
$NLINE
  "file": "$F",
  "size": $SIZE,
  "sha256": "$SHA"
}
EOF

# version.json: dibaca aplikasi untuk cek pembaruan (versionCode harus sama dengan APK)
CODE="${5:-}"
if [ -z "$CODE" ] && [ -f version.json ]; then
  CODE=$(grep -o '"versionCode": *[0-9]*' version.json | grep -o '[0-9]*$' || true)
fi
CODE="${CODE:-353}"
CHANGELOG=$(grep '"notes"' "releases/$V.json" | sed 's/^ *"notes": *\[//; s/\], *$//; s/", "/\\n/g; s/^"//; s/"$//')
cat > version.json <<EOF
{
  "versionCode": $CODE,
  "versionName": "$V",
  "url": "https://elysia.by-wanzz.my.id/download/$F",
  "forceAfterDays": ${FORCE_AFTER_DAYS:-3},
  "changelog": "$CHANGELOG"
}
EOF

# simpan hanya 3 rilis terbaru yang punya file APK
IDX=0
for v in $(ls releases | sed 's/\.json$//' | sort -V -r); do
  IDX=$((IDX+1))
  if [ "$IDX" -gt 3 ]; then
    OLD=$(grep -o '"file": *"[^"]*"' "releases/$v.json" | sed 's/.*"\([^"]*\)"$/\1/' || true)
    [ -n "$OLD" ] && rm -f "download/$OLD"
    sed -i -e 's/"file": .*/"file": null,/' -e 's/"size": .*/"size": null,/' -e 's/"sha256": .*/"sha256": null/' "releases/$v.json"
  fi
done

bash ./bangun.sh

echo "OK: v$V  ($((SIZE/1024/1024)) MB)  sha256 $SHA"
if [ -d .git ] && git remote | grep -q origin; then
  git add -A
  if git commit -qm "Rilis v$V"; then
    git push origin main
    echo "Terupload. Tunggu 1-2 menit sampai situs ikut berubah."
  else
    echo "Tidak ada perubahan untuk diunggah."
  fi
else
  echo "Belum ada git remote. Jalankan langkah upload pertama dulu."
fi
