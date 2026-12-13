#!/usr/bin/env bash
# Fait de ce PC Linux un point d'accès Wi-Fi, avec NetworkManager et sans droits particuliers.
# Parle et s'arrête comme borne.ps1 : voir lib/gardien/borne.mjs.
set -euo pipefail

PREFIXE="trombine-borne"
PROFIL="$PREFIXE-$$"
TABLE=8420
CARTE=$(nmcli -t -f DEVICE,TYPE device | awk -F: '$2 == "wifi" { print $1; exit }')
[[ -n "$CARTE" ]] || { echo "echec SansWifi"; exit 1; }

# Un profil porte le numéro du script qui l'a créé : celui d'un autre, encore en marche, ne doit pas être coupé.
while read -r ancien; do
  kill -0 "${ancien##*-}" 2> /dev/null && { echo "echec ResourceInUse"; exit 1; }
  nmcli connection delete "$ancien" > /dev/null 2>&1 || true
done < <(nmcli -t -f NAME connection show | grep "^$PREFIXE-[0-9]*$" || true)

fermer() { nmcli connection delete "$PROFIL" > /dev/null 2>&1 || true; }
trap fermer EXIT
trap 'exit 0' TERM INT

securite=(
  # WPA2 seul : si WPA3 est aussi annoncé, certains téléphones le choisissent et n'arrivent pas à se relier.
  wifi-sec.key-mgmt wpa-psk wifi-sec.proto rsn wifi-sec.pairwise ccmp wifi-sec.group ccmp wifi-sec.pmf disable
  # Le mot de passe n'est gardé nulle part : il est donné à l'ouverture.
  wifi-sec.psk-flags 2
)
reseau=(
  ipv4.method shared ipv6.method disabled
  # Les téléphones ne voient que ce PC : ce qu'ils enverraient plus loin, vers la maison ou Internet, est refusé.
  ipv4.routes "0.0.0.0/0 type=unreachable table=$TABLE"
  ipv4.routing-rules "priority $TABLE from 0.0.0.0/0 iif $CARTE table $TABLE"
)
nmcli connection add save no type wifi con-name "$PROFIL" ifname "$CARTE" autoconnect no ssid "$BORNE_NOM" \
  802-11-wireless.mode ap 802-11-wireless.band bg "${securite[@]}" "${reseau[@]}" > /dev/null \
  || { echo "echec Refus"; exit 1; }

# Par un tuyau et non dans la commande, que tous les comptes du PC peuvent lire.
nmcli --wait 20 connection up "$PROFIL" passwd-file \
  <(printf '802-11-wireless-security.psk:%s\n' "$BORNE_CLE") > /dev/null || { echo "echec Refus"; exit 1; }
echo "ouverte $(nmcli -g IP4.ADDRESS device show "$CARTE" | head -1 | cut -d/ -f1)"

# Jusqu'à ce qu'on ferme notre entrée. Toutes les trois secondes : le Wi-Fi est-il toujours là ?
while true; do
  code=0
  read -r -t 3 _ || code=$?
  [[ "$code" -le 128 ]] && [[ "$code" -ne 0 ]] && break
  nmcli -t -f NAME connection show --active | grep -qx "$PROFIL" || { echo "echec Coupee"; exit 1; }
done
