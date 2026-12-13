// Les QR codes de l'accueil : le Wi-Fi d'abord, quand c'est ce PC qui le crée, puis la page du téléphone.

import { $ } from '../../commun/dom.mjs';

import { dessinerQR, texteWifi } from '../qr.mjs';

export function montrerCodes({ url, wifi }) {
  const deux = Boolean(url && wifi);
  $('carte-page').hidden = !url;
  $('carte-wifi').hidden = !deux;
  $('relier').classList.toggle('deux-codes', deux);
  $('titre-page').textContent = deux ? '2. Ouvre la page' : '';
  if (url) dessinerQR($('qr'), url);
  if (!deux) return;
  dessinerQR($('qr-borne'), texteWifi(wifi.nom, wifi.cle));
  $('acces-wifi').textContent = `${wifi.nom} · ${wifi.cle}`;
}
