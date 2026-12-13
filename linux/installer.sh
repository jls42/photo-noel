#!/usr/bin/env bash
# Installe Trombine sous Linux, pour ce seul compte et sans droits particuliers :
#
#   curl -fsSL https://github.com/jls42/trombine/releases/latest/download/installer.sh | bash
#
# La même ligne met à jour. Sans Internet : extraire Trombine-linux.tar.gz, puis lancer ce fichier depuis son dossier.
set -euo pipefail

# Tout dans une fonction : un téléchargement coupé en route n'exécute pas la moitié du fichier.
# Son argument : ce fichier, s'il est sur le disque. Reçu par « curl | bash », il n'en a pas, et rien de ce qui traîne
# dans le dossier courant ne doit être pris pour le programme.
principal() {
  local moi=$1
  local publiee="${TROMBINE_SOURCE:-https://github.com/jls42/trombine/releases/latest/download}"
  local partage="${XDG_DATA_HOME:-$HOME/.local/share}"
  local cible="$partage/trombine" ici="" kit
  [[ ! -f "$moi" ]] || ici=$(dirname "$(readlink -f "$moi")")

  [[ "$(uname -s) $(uname -m)" = "Linux x86_64" ]] || {
    echo "Cette installation est pour Linux, sur un PC 64 bits. Ailleurs : Node.js 24, puis « npm start » dans le dépôt." >&2
    exit 1
  }
  echo "Trombine"
  if [[ -n "$ici" ]] && [[ -x "$ici/programme/node" ]] && [[ "$ici" != "$cible" ]]; then
    kit="$ici" # déjà extrait : rien à télécharger
  else
    TEMPORAIRE=$(mktemp -d)
    trap 'rm -rf "$TEMPORAIRE"' EXIT
    echo "1/3  Téléchargement…"
    curl --fail --location --retry 3 --progress-bar -o "$TEMPORAIRE/kit.tar.gz" "$publiee/Trombine-linux.tar.gz"
    tar -xzf "$TEMPORAIRE/kit.tar.gz" -C "$TEMPORAIRE"
    kit="$TEMPORAIRE/Trombine"
  fi

  echo "2/3  Installation dans $cible…"
  [[ ! -x "$cible/trombine" ]] || "$cible/trombine" --arreter
  mkdir -p "$cible"
  rm -rf "$cible/programme"
  cp -r "$kit/." "$cible/"

  echo "3/3  Icônes du menu…"
  mkdir -p "$partage/applications" "$partage/icons" "$HOME/.local/bin"
  cp "$cible/programme/icone.png" "$partage/icons/trombine.png"
  ln -sf "$cible/trombine" "$HOME/.local/bin/trombine"
  icone trombine "Trombine" false
  icone trombine-dossier "Photos de Trombine" false --dossier
  icone trombine-mise-a-jour "Mettre à jour Trombine" true --mettre-a-jour
  icone trombine-desinstaller "Désinstaller Trombine" true --desinstaller

  echo
  echo "C'est prêt : « Trombine », dans le menu des applications."
  if command -v ufw > /dev/null || command -v firewall-cmd > /dev/null; then
    echo "Si les téléphones n'ouvrent pas la page, le pare-feu les bloque. Avec ufw, pour ton réseau local :"
    echo "  sudo ufw allow from $(reseau) to any port 8420,8421 proto tcp"
  fi
}

# icone <fichier> <nom> <dans un terminal : true ou false> [option]
icone() {
  local fichier=$1 nom=$2 terminal=$3 option=${4:-}
  local partage="${XDG_DATA_HOME:-$HOME/.local/share}"
  printf '%s\n' "[Desktop Entry]" "Type=Application" "Name=$nom" "Exec=\"$partage/trombine/trombine\" $option" \
    "Icon=$partage/icons/trombine.png" "Terminal=$terminal" "Categories=Graphics;Photography;" \
    > "$partage/applications/$fichier.desktop"
}

# Le réseau de la carte qui mène vers la box, comme 192.168.1.0/24.
reseau() { ip -o -4 route show scope link 2> /dev/null | awk '$1 ~ /\// && $1 !~ /^169/ { print $1; exit }'; }

principal "${BASH_SOURCE[0]:-}"
