#!/usr/bin/env bash
# Installe Trombine sous Linux, pour ce seul compte et sans droits particuliers :
#
#   curl -fsSL https://github.com/jls42/trombine/releases/latest/download/installer.sh | bash
#
# Ubuntu n'a pas « curl », mais il a « wget » : wget -qO- <la même adresse> | bash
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
    telecharger "$publiee/Trombine-linux.tar.gz" "$TEMPORAIRE/kit.tar.gz"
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
}

# Avec ce que ce système a déjà : rien à ajouter, donc aucun mot de passe à donner.
telecharger() {
  local adresse=$1 fichier=$2
  if command -v curl > /dev/null; then
    curl --fail --location --retry 3 --progress-bar -o "$fichier" "$adresse"
  else
    wget --quiet --show-progress --tries=3 -O "$fichier" "$adresse"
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

principal "${BASH_SOURCE[0]:-}"
