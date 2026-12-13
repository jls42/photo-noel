#!/usr/bin/env bash
# Fait tourner le programme, et le relance tout seul en cas d'arrêt. TROMBINE_DOSSIER dit où ranger photos et réglages.
cd "$(dirname "$(readlink -f "$0")")" || exit 1
# Un double-clic de trop ne doit pas faire oublier le premier programme : voir « trombine --arreter ».
numero=$(cat en-cours 2> /dev/null) && grep -qs lancer.sh "/proc/$numero/cmdline" && exit 0
echo $$ > en-cours
trap 'rm -f en-cours' EXIT
while [[ -x programme/node ]]; do
  # Le gardien lance le programme enfermé, et ouvre pour lui le Wi-Fi ou le passage par Internet.
  code=0
  (cd programme && ./node --disable-sigusr1 gardien.mjs) || code=$?
  [[ "$code" -eq 3 ]] && exit 0 # quitté depuis l'écran, ou déjà ouvert
  sleep 2
done
