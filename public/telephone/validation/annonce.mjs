// Le bouton « photos d'invités à valider ». Il est à l'accueil et aussi après chaque envoi : la personne
// qui enchaîne les photos ne repasse pas par l'accueil.

import { compter } from '../../commun/texte.mjs';

import { ecouter, etat } from '../etat.mjs';

const boutons = document.querySelectorAll('.valider');

function annoncer() {
  const { aValider = 0 } = etat.pc;
  for (const bouton of boutons) {
    bouton.hidden = aValider === 0;
    bouton.textContent = `${compter(aValider, 'photo')} d'invités à valider`;
  }
}

/** @param {() => void} ouvrir ce que le bouton déclenche */
export function brancherAnnonce(ouvrir) {
  ecouter('liaison', annoncer);
  for (const bouton of boutons) bouton.addEventListener('click', ouvrir);
}
