#!/usr/bin/env bash
# Installe Photos de Noël sous Linux, pour ce seul compte et sans droits particuliers :
#
#   curl -fsSL https://github.com/jls42/photo-noel/releases/latest/download/installer.sh | bash
#
# La même ligne met à jour. Sans Internet : extraire PhotoNoel-linux.tar.gz, puis lancer ce fichier depuis son dossier.
set -euo pipefail

# Tout dans une fonction : un téléchargement coupé en route n'exécute pas la moitié du fichier.
# Son argument : ce fichier, s'il est sur le disque. Reçu par « curl | bash », il n'en a pas, et rien de ce qui traîne
# dans le dossier courant ne doit être pris pour le programme.
principal() {
  local publiee="${PHOTONOEL_SOURCE:-https://github.com/jls42/photo-noel/releases/latest/download}"
  local partage="${XDG_DATA_HOME:-$HOME/.local/share}"
  local cible="$partage/photo-noel" ici="" kit
  [ ! -f "$1" ] || ici=$(dirname "$(readlink -f "$1")")

  [ "$(uname -s) $(uname -m)" = "Linux x86_64" ] || {
    echo "Cette installation est pour Linux, sur un PC 64 bits. Ailleurs : Node.js 24, puis « npm start » dans le dépôt." >&2
    exit 1
  }
  echo "Photos de Noël"
  if [ -n "$ici" ] && [ -x "$ici/programme/node" ] && [ "$ici" != "$cible" ]; then
    kit="$ici" # déjà extrait : rien à télécharger
  else
    TEMPORAIRE=$(mktemp -d)
    trap 'rm -rf "$TEMPORAIRE"' EXIT
    echo "1/3  Téléchargement…"
    curl --fail --location --retry 3 --progress-bar -o "$TEMPORAIRE/kit.tar.gz" "$publiee/PhotoNoel-linux.tar.gz"
    tar -xzf "$TEMPORAIRE/kit.tar.gz" -C "$TEMPORAIRE"
    kit="$TEMPORAIRE/PhotoNoel"
  fi

  echo "2/3  Installation dans $cible…"
  [ ! -x "$cible/photo-noel" ] || "$cible/photo-noel" --arreter
  mkdir -p "$cible"
  rm -rf "$cible/programme"
  cp -r "$kit/." "$cible/"

  echo "3/3  Icônes du menu…"
  mkdir -p "$partage/applications" "$partage/icons" "$HOME/.local/bin"
  cp "$cible/programme/icone.png" "$partage/icons/photo-noel.png"
  ln -sf "$cible/photo-noel" "$HOME/.local/bin/photo-noel"
  icone photo-noel "Photos de Noël" false
  icone photo-noel-dossier "Dossier des photos de Noël" false --dossier
  icone photo-noel-mise-a-jour "Mettre à jour Photos de Noël" true --mettre-a-jour
  icone photo-noel-desinstaller "Désinstaller Photos de Noël" true --desinstaller

  echo
  echo "C'est prêt : « Photos de Noël », dans le menu des applications."
  if command -v ufw > /dev/null || command -v firewall-cmd > /dev/null; then
    echo "Si les téléphones n'ouvrent pas la page, le pare-feu les bloque. Avec ufw, pour ton réseau local :"
    echo "  sudo ufw allow from $(reseau) to any port 8420,8421 proto tcp"
  fi
}

# icone <fichier> <nom> <dans un terminal : true ou false> [option]
icone() {
  local partage="${XDG_DATA_HOME:-$HOME/.local/share}"
  printf '%s\n' "[Desktop Entry]" "Type=Application" "Name=$2" "Exec=\"$partage/photo-noel/photo-noel\" ${4:-}" \
    "Icon=$partage/icons/photo-noel.png" "Terminal=$3" "Categories=Graphics;Photography;" \
    > "$partage/applications/$1.desktop"
}

# Le réseau de la carte qui mène vers la box, comme 192.168.1.0/24.
reseau() { ip -o -4 route show scope link 2> /dev/null | awk '$1 ~ /\// && $1 !~ /^169/ { print $1; exit }'; }

principal "${BASH_SOURCE[0]:-}"
