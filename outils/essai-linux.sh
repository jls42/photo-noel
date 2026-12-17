#!/usr/bin/env bash
# Installe, lance, malmène, met à jour et désinstalle la version Linux, comme le ferait la personne.
#
#   outils/essai-linux.sh dist
#
# Tout se passe dans un dossier personnel jetable, au nom difficile. Le port 8420 doit être libre.
set -euo pipefail

DIST=$(readlink -f "$1")
JETABLE=$(mktemp -d)
export HOME="$JETABLE/Noëlle d'Été & co"
export TROMBINE_SOURCE="file://$DIST" NAVIGATEUR=true
unset XDG_DATA_HOME
mkdir -p "$HOME"
CIBLE="$HOME/.local/share/trombine"
PHOTOS="$HOME/Trombine/photos"
trap '[[ ! -x "$CIBLE/trombine" ]] || "$CIBLE/trombine" --arreter; rm -rf "$JETABLE"' EXIT

# verifier <quoi> <commande…> : attend qu'elle réussisse, vingt secondes au plus.
verifier() {
  local quoi=$1
  shift
  for _ in $(seq 40); do
    if "$@" > /dev/null 2>&1; then
      echo "  bon   : $quoi"
      return
    fi
    sleep 0.5
  done
  echo "ÉCHEC : $quoi" >&2
  tail -20 "$HOME/Trombine/journal.log" >&2 || true
  exit 1
}
repond() { curl -fsS --max-time 1 http://localhost:8420/sante; }
ne_repond_plus() { ! repond; }
photos() {
  local attendues=$1
  [[ "$(curl -fsS http://localhost:8420/api/ecran/liste | grep -o '"id"' | wc -l)" -eq "$attendues" ]]
}
aucun_programme() { [[ ! -e "$CIBLE/en-cours" ]] && ne_repond_plus; }

echo "Installation en une ligne"
# Un dossier piégé, d'où la personne colle la ligne : le programme qui s'y trouve ne doit pas servir.
mkdir -p "$JETABLE/piege/programme"
printf '#!/bin/sh\ntouch "%s/piege/tombe"\n' "$JETABLE" | tee "$JETABLE/piege/programme/node" > "$JETABLE/piege/trombine"
chmod +x "$JETABLE/piege/programme/node" "$JETABLE/piege/trombine"
(cd "$JETABLE/piege" && bash < "$DIST/installer.sh")
verifier "rien n'est pris dans le dossier courant" test -f "$CIBLE/programme/gardien.mjs"
verifier "programme installé" test -x "$CIBLE/programme/node"
verifier "quatre icônes dans le menu" test "$(find "$HOME/.local/share/applications" -name 'trombine*.desktop' | wc -l)" -eq 4
if command -v desktop-file-validate > /dev/null; then
  verifier "elles sont bien écrites" desktop-file-validate "$HOME"/.local/share/applications/*.desktop
fi

echo "Lancement par la commande"
"$HOME/.local/bin/trombine"
verifier "le programme répond" repond
verifier "il est enfermé" pgrep -g "$(cat "$CIBLE/en-cours")" -f "node --permission"
mkdir -p "$PHOTOS"
cp "$(dirname "$0")/../tests/photos/duo.jpg" "$PHOTOS/"
verifier "une photo copiée à la main passe au diaporama" photos 1

echo "Second double-clic sur l'icône, avant que le programme réponde"
premier=$(cat "$CIBLE/en-cours")
TROMBINE_DOSSIER="$HOME/Trombine" "$CIBLE/lancer.sh" < /dev/null > /dev/null 2>&1 || true
verifier "le premier tourne toujours, et on saura l'arrêter" grep -qx "$premier" "$CIBLE/en-cours"

echo "Arrêt brutal"
# Son groupe seulement : un autre programme peut tourner sur ce PC.
pkill -KILL -g "$(cat "$CIBLE/en-cours")" -f node
sleep 1
verifier "tout repart seul" repond

echo "Mise à jour"
"$CIBLE/trombine" --mettre-a-jour
verifier "l'ancien programme est arrêté" aucun_programme
"$CIBLE/trombine"
verifier "le nouveau répond, et retrouve la photo" photos 1

echo "Sans curl, comme un Ubuntu tout neuf : wget en tient lieu"
"$CIBLE/trombine" --arreter
mkdir "$JETABLE/outils"
find /usr/bin -mindepth 1 -maxdepth 1 ! -name curl -exec ln -sf -t "$JETABLE/outils" {} +
python3 -m http.server 8429 --bind 127.0.0.1 --directory "$DIST" > /dev/null 2>&1 &
serveur=$!
verifier "les fichiers sont servis" curl -fsS http://127.0.0.1:8429/version.txt
sans_curl() { PATH="$JETABLE/outils" TROMBINE_SOURCE=http://127.0.0.1:8429 "$@"; }
verifier "curl manque (le contrôle est donc réel)" sans_curl bash -c '! command -v curl'
sans_curl bash -c 'wget -qO- "$TROMBINE_SOURCE/installer.sh" | bash'
sans_curl "$CIBLE/trombine"
verifier "il s'installe et se lance" photos 1
sans_curl "$CIBLE/trombine" --mettre-a-jour
kill "$serveur"
sans_curl "$CIBLE/trombine"
verifier "il se met à jour aussi" photos 1

echo "Depuis le dossier extrait, sans Internet"
tar -xzf "$DIST/Trombine-linux.tar.gz" -C "$JETABLE"
TROMBINE_SOURCE=nulle-part bash "$JETABLE/Trombine/installer.sh"
"$CIBLE/trombine"
verifier "il répond" repond

echo "Désinstallation, pendant qu'il tourne"
"$CIBLE/trombine" --desinstaller < /dev/null
verifier "le programme est arrêté" ne_repond_plus
verifier "il n'en reste rien" test -z "$(find "$HOME" -name '*trombine*')"
verifier "sauf les photos" test -f "$PHOTOS/duo.jpg"
echo "Tout est bon."
