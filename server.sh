#!/data/data/com.termux/files/usr/bin/bash
# Pemakaian: bash server.sh ws://104.64.217.53:1505   (atau wss://domain)
set -e
cd "$(dirname "$0")"
U="$1"
case "$U" in ws://*|wss://*) ;; *) echo "Pemakaian: bash server.sh ws://104.64.217.53:1505"; exit 1;; esac
printf '{"url":"%s"}\n' "$U" > listen.json
git add listen.json
git commit -m "Ganti server Dengarkan Bersama" || echo "(tidak ada perubahan)"
git pull --rebase --autostash origin main
git push origin main
echo "Selesai. Semua HP memakai server baru dalam beberapa menit."
