// La vue de départ : comment relier le téléphone principal, et son QR code.

import { $ } from '../../commun/dom.mjs';

import { ecouter, etat } from '../etat.mjs';
import { agir, lire } from '../pc.mjs';
import { demanderQR } from '../vues.mjs';
import { montrerChoix, voieChoisie } from './choix.mjs';
import { montrerCodes } from './codes.mjs';
import { expliquer } from './consignes.mjs';
import { brancherRapides } from './rapides.mjs';
import { brancherSansCode, montrerRelance, montrerSansCode } from './sans-code.mjs';

const INTERVALLE = 2000;

function afficher(adresse) {
  montrerCodes(adresse);
  montrerSansCode(adresse);
  expliquer(adresse);
  montrerChoix(adresse, (voie) => (voie ? changer(voie) : actualiser()));
}

async function changer(voie, accord = false) {
  const adresse = await agir('voie', { corps: { voie, accord } }).catch(() => null);
  if (!adresse?.voie) return;
  afficher(adresse);
}

async function actualiser() {
  if ($('relier').hidden) return;
  // Pendant un redémarrage du programme, on garde l'ancien code : le prochain passage corrigera.
  const adresse = await lire('adresse').catch(() => null);
  if (adresse) afficher(adresse);
  else montrerRelance();
}

export function brancherRelier() {
  $('fermer-qr').addEventListener('click', () => {
    $('fermer-qr').blur(); // sinon Espace, la pause, l'actionnerait de nouveau
    demanderQR(false);
  });
  $('adresse-suivante').addEventListener('click', async () => afficher(await agir('adresse-suivante')));
  brancherSansCode((voie, accord) => changer(voie ?? voieChoisie(), accord));
  brancherRapides();
  ecouter('vue', actualiser);
  setInterval(actualiser, INTERVALLE);
  return actualiser();
}

export const basculerQR = () => demanderQR(!etat.qrDemande);
