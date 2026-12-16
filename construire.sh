#!/usr/bin/env bash
# Assemble tout ce qui se publie, dans dist/ :
#
#   Installer-Trombine.exe        pour Windows, à ouvrir d'un double-clic
#   Trombine/, Trombine.zip       pour Windows aussi ; le dossier se copie sur une clé USB
#   Trombine-linux.tar.gz         pour Linux
#   installer.ps1, installer.sh   l'installation en une ligne, pour l'un et pour l'autre
#
# La première fois, télécharge Node.js, cloudflared (le passage par Internet) et NSIS, qui fabrique l'installeur, et vérifie
# leurs empreintes.
set -euo pipefail

cd "$(dirname "$0")"
VERSION=$(sed -n 's/^  "version": "\(.*\)",$/\1/p' package.json)
NODE="v24.24.0"
TUNNEL="2026.12.1"
# Celui de Debian, et non celui de ce système : avant la 3.11, un installeur se laissait piéger (CVE-2025-43715).
NSIS="3.13-1"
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
  48d1892809ac34d21aed7b21b3fbf6d6a4273b34a6637215e02f2d8fcefcb38e
telecharger "https://nodejs.org/dist/$NODE/node-$NODE-linux-x64.tar.xz" "$NODE/linux.tar.xz" \
  e18f625c59096773a08eabc889e41a9b44a265478ca3ad36441b66f8216dde17
CLOUDFLARED="https://github.com/cloudflare/cloudflared/releases/download/$TUNNEL/cloudflared"
telecharger "$CLOUDFLARED-windows-amd64.exe" "cloudflared-$TUNNEL.exe" \
  a2d069c637a199e208a83fc38247ae7cccd128d90d2335ed74f31224cb83db3b
telecharger "$CLOUDFLARED-linux-amd64" "cloudflared-$TUNNEL-linux" \
  0b11d07d65a43a66da5f9a883a8defe8aa5da0d69b4cfcf461601cd32cbf7657

DEBIAN="https://snapshot.debian.org/archive/debian/20261215T000000Z/pool/main/n/nsis"
telecharger "$DEBIAN/nsis_${NSIS}_amd64.deb" "nsis-$NSIS/programme.deb" \
  12a93aea3d2ee7f54c6c6449cc0b72ed7fbf7de8f53b639974a0a983175c5f06
telecharger "$DEBIAN/nsis-common_${NSIS}_all.deb" "nsis-$NSIS/commun.deb" \
  5d66cf54a09214dd7874a038a94af42894066d1fb136d662619528b0c7ed1c8c
ATELIER="$CACHE/nsis-$NSIS"
for paquet in programme commun; do dpkg-deb -x "$ATELIER/$paquet.deb" "$ATELIER"; done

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
# L'image de côté : nos amis de l'hiver, qui ne font peur à personne.
convert \( themes/_fonds/foret-aux-lanternes.webp -resize x628 -gravity center -extent 328x628 \) \
  \( public/images/amis.webp -resize 316x \) -gravity south -geometry +0+14 -composite BMP3:"$ATELIER/cote.bmp"
NSISDIR="$ATELIER/usr/share/nsis" "$ATELIER/usr/bin/makensis" -V2 -WX -INPUTCHARSET UTF8 \
  -DVERSION="$VERSION" -DKIT="$PWD/$WINDOWS" -DIMAGE="$ATELIER/cote.bmp" \
  -DSORTIE="$PWD/dist/Installer-Trombine.exe" windows/installeur.nsi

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
du -sh "$WINDOWS" dist/Trombine.zip dist/Installer-Trombine.exe dist/Trombine-linux.tar.gz
