#!/usr/bin/env bash
# Fait tourner le programme, et le relance tout seul en cas d'arrêt. Le seul argument : où ranger photos et réglages.
cd "$(dirname "$(readlink -f "$0")")" || exit 1
echo $$ > en-cours # voir « photo-noel --arreter »
trap 'rm -f en-cours' EXIT
while [ -x programme/node ]; do
  # Le gardien lance le programme enfermé, et ouvre pour lui le Wi-Fi ou le passage par Internet.
  code=0
  (cd programme && ./node --disable-sigusr1 gardien.mjs --dossier "$1") || code=$?
  [ "$code" -eq 3 ] && exit 0 # quitté depuis l'écran, ou déjà ouvert
  sleep 2
done
