#!/usr/bin/env bash
# Enlève le programme de ce compte. Les photos restent, sauf si on demande de les effacer.
set -euo pipefail

ICI=$(dirname "$(readlink -f "$0")")
DONNEES="$HOME/PhotosNoel"
MENU="${XDG_DATA_HOME:-$HOME/.local/share}"
[ -f "$ICI/programme/version.txt" ] || { echo "Ce dossier n'est pas celui du programme : $ICI" >&2; exit 1; }

reponse=""
nombre=$(find "$DONNEES/photos" -type f 2> /dev/null | wc -l)
if [ "$nombre" -gt 0 ] && [ -t 0 ]; then
  echo "Les photos de tes soirées ($nombre) sont dans $DONNEES."
  read -rp "Pour les effacer aussi, écris EFFACER. Pour les garder, appuie seulement sur Entrée : " reponse
fi

"$ICI/photo-noel" --arreter
sleep 1
rm -f "$HOME/.local/bin/photo-noel" "$MENU/icons/photo-noel.png" "$MENU"/applications/photo-noel{,-dossier,-mise-a-jour,-desinstaller}.desktop
rm -rf "$ICI"
[ "$reponse" = "EFFACER" ] && rm -rf "$DONNEES"
echo "C'est fait. Il ne reste rien du programme."
[ -d "$DONNEES" ] && echo "Les photos et les réglages sont gardés dans $DONNEES."
exit 0
