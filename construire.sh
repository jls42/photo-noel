#!/usr/bin/env bash
# Assemble tout ce qui se publie, dans dist/ :
#
#   Trombine/, Trombine.zip       pour Windows ; le dossier se copie aussi sur une clé USB
#   Trombine-linux.tar.gz         pour Linux
#   installer.ps1, installer.sh   l'installation en une ligne, pour l'un et pour l'autre
#
# La première fois, télécharge Node.js et cloudflared (le passage par Internet), et vérifie leurs empreintes.
set -euo pipefail

cd "$(dirname "$0")"
VERSION=$(sed -n 's/^  "version": "\(.*\)",$/\1/p' package.json)
NODE="v24.23.0"
TUNNEL="2026.12.0"
CACHE="${XDG_CACHE_HOME:-$HOME/.cache}/trombine"
WINDOWS="dist/Trombine"
LINUX="dist/linux/Trombine"

# telecharger <adresse> <fichier du cache> <empreinte sha256>
telecharger() {
  local adresse=$1 nom=$2 empreinte=$3
  local fichier="$CACHE/$nom"
  [[ -f "$fichier" ]] && return
  echo "Téléchargement de $nom…"
  mkdir -p "$(dirname "$fichier")"
  curl --proto '=https' -fsSL -o "$fichier.tmp" "$adresse"
  echo "$empreinte  $fichier.tmp" | sha256sum -c --quiet || { echo "Empreinte incorrecte : $adresse" >&2; exit 1; }
  mv "$fichier.tmp" "$fichier"
}

# Ce que les deux systèmes ont en commun.
copier_le_programme() {
  local vers=$1
  mkdir -p "$vers/borne"
  cp gardien.mjs serveur.mjs "$vers/"
  cp -r lib public themes "$vers/"
  cp windows/LICENCE-Node.txt windows/LICENCE-cloudflared.txt "$vers/"
  echo "$VERSION" > "$vers/version.txt"
}

telecharger "https://nodejs.org/dist/$NODE/win-x64/node.exe" "$NODE/node.exe" \
  1a86b01b32f129527aaf4226c334a8f75a0d318fd021c9f05112f3b8bac08c25
telecharger "https://nodejs.org/dist/$NODE/node-$NODE-linux-x64.tar.xz" "$NODE/linux.tar.xz" \
  2fc22187ff0f84142061112bb34fa8e1f5161172f0735b8aa98ba45917fa2369
CLOUDFLARED="https://github.com/cloudflare/cloudflared/releases/download/$TUNNEL/cloudflared"
telecharger "$CLOUDFLARED-windows-amd64.exe" "cloudflared-$TUNNEL.exe" \
  d0e5ea55d46d0d28e5b55029f5a960b08751594634eb75e43652aeeb0082bcba
telecharger "$CLOUDFLARED-linux-amd64" "cloudflared-$TUNNEL-linux" \
  55a73f40dfac9bee4a3bde83d8e8ff9364ba35816c4921adca949dc4fb9ba3ef

rm -rf dist

# --- Windows : des fins de ligne CRLF
en_crlf() {
  local de=$1 vers=$2
  sed 's/$/\r/' "$de" > "$vers"
}
PROGRAMME="$WINDOWS/programme"
copier_le_programme "$PROGRAMME"
cp "$CACHE/$NODE/node.exe" "$PROGRAMME/"
cp "$CACHE/cloudflared-$TUNNEL.exe" "$PROGRAMME/cloudflared.exe"
convert themes/atelier-des-lutins/bonnet-lutin.webp -background none -gravity center -extent 900x900 \
  -define icon:auto-resize=256,64,48,32,16 "$PROGRAMME/icone.ico"
for fichier in INSTALLER DEMARRER DOSSIER METTRE-A-JOUR DESINSTALLER; do
  en_crlf "windows/$fichier.cmd" "$WINDOWS/$fichier.cmd"
done
for fichier in lancer.cmd dire.ps1 commun.ps1 installation.ps1 desinstallation.ps1 mise-a-jour.ps1; do
  en_crlf "windows/$fichier" "$PROGRAMME/$fichier"
done
# Les scripts d'essai n'y vont pas : ils coupent, relancent et désinstallent, et un antivirus les prend pour un virus.
for fichier in borne.ps1 borne.cs; do en_crlf "borne/$fichier" "$PROGRAMME/borne/$fichier"; done
cp windows/CLAUDE.md GUIDE.pdf AFFICHETTE.pdf "$WINDOWS/"
(cd dist && zip -qr Trombine.zip Trombine)

# --- Linux
PROGRAMME="$LINUX/programme"
copier_le_programme "$PROGRAMME"
tar -xJf "$CACHE/$NODE/linux.tar.xz" -C "$PROGRAMME" --strip-components=2 "node-$NODE-linux-x64/bin/node"
install -m 755 "$CACHE/cloudflared-$TUNNEL-linux" "$PROGRAMME/cloudflared"
cp borne/borne.sh "$PROGRAMME/borne/"
convert themes/atelier-des-lutins/bonnet-lutin.webp -background none -gravity center -extent 900x900 \
  -resize 256x256 "$PROGRAMME/icone.png"
install -m 755 linux/trombine linux/lancer.sh linux/desinstaller.sh linux/installer.sh "$LINUX/"
cp GUIDE.pdf AFFICHETTE.pdf "$LINUX/"
tar -czf dist/Trombine-linux.tar.gz -C dist/linux Trombine
rm -r dist/linux

# --- À publier à côté des deux
en_crlf windows/installer.ps1 dist/installer.ps1
cp linux/installer.sh GUIDE.pdf AFFICHETTE.pdf dist/
echo "$VERSION" > dist/version.txt
du -sh "$WINDOWS" dist/Trombine.zip dist/Trombine-linux.tar.gz
